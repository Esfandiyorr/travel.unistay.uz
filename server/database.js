// The part of Cloudflare's D1 and R2 that worker/ uses, on a SQLite file and a folder, so that
// the same site code runs on an ordinary server.
import { randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, rename, rm, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { Readable } from 'node:stream';
import { migrations } from 'unistay:migrations';

function argument(value) {
  if (value === undefined) throw new TypeError('undefined cannot be bound');
  if (typeof value === 'boolean') return value ? 1 : 0;
  return value;
}

class Statement {
  constructor(db, sql, args = []) {
    this.db = db;
    this.sql = sql;
    this.args = args;
  }

  bind(...args) {
    return new Statement(this.db, this.sql, args.map(argument));
  }

  execute() {
    const statement = this.db.prepare(this.sql);
    if (statement.columns().length) {
      return { success: true, results: statement.all(...this.args).map((row) => ({ ...row })), meta: { changes: 0 } };
    }
    const { changes, lastInsertRowid } = statement.run(...this.args);
    return { success: true, results: [], meta: { changes: Number(changes), last_row_id: Number(lastInsertRowid) } };
  }

  async all() {
    return this.execute();
  }

  async run() {
    return this.execute();
  }

  async first(column) {
    const [row] = this.execute().results;
    if (!row) return null;
    return column === undefined ? row : row[column];
  }
}

export class SqliteD1 {
  constructor(file) {
    this.db = new DatabaseSync(file);
    this.db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = FULL; PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON;');
  }

  prepare(sql) {
    return new Statement(this.db, sql);
  }

  // One transaction: everything is saved or nothing is.
  transaction(work) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const result = work();
      this.db.exec('COMMIT');
      return result;
    } catch (error) {
      if (this.db.isTransaction) this.db.exec('ROLLBACK');
      throw error;
    }
  }

  async batch(statements) {
    return this.transaction(() => statements.map((statement) => statement.execute()));
  }

  // Applies the files of drizzle/ that this database does not have yet, each in one
  // transaction, and notes them in the same table that Wrangler uses.
  migrate() {
    this.db.exec(`CREATE TABLE IF NOT EXISTS d1_migrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE, applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL)`);
    const applied = new Set(this.db.prepare('SELECT name FROM d1_migrations').all().map(({ name }) => name));
    for (const { name, sql } of migrations) {
      if (applied.has(name)) continue;
      this.transaction(() => {
        for (const statement of sql.split('--> statement-breakpoint')) this.db.exec(statement);
        this.db.prepare('INSERT INTO d1_migrations (name) VALUES (?)').run(name);
      });
    }
  }

  close() {
    this.db.close();
  }
}

// `bytes=0-99`, `bytes=100-` and `bytes=-50`; one range only.
function byteRange(header, size) {
  const [, from, to] = header?.match(/^bytes=(\d*)-(\d*)$/) ?? [];
  if (!from && !to) return null;
  const offset = from ? Number(from) : Math.max(0, size - Number(to));
  const end = from && to ? Math.min(Number(to), size - 1) : size - 1;
  if (offset > end) throw new RangeError('The requested range is not satisfiable');
  return { offset, length: end - offset + 1 };
}

const KEY = /^[a-f0-9-]{36}\.(?:jpg|png|webp|mp3)$/;

export class FileBucket {
  constructor(folder) {
    this.folder = folder;
  }

  path(key) {
    if (!KEY.test(key)) throw new TypeError('Unexpected file name');
    return join(this.folder, key);
  }

  async head(key) {
    const info = await stat(this.path(key)).catch((error) => (error.code === 'ENOENT' ? null : Promise.reject(error)));
    return info ? { key, size: info.size } : null;
  }

  async get(key, options) {
    const object = await this.head(key);
    if (!object) return null;
    const range = byteRange(options?.range?.get('Range'), object.size);
    const stream = createReadStream(this.path(key), range ? { start: range.offset, end: range.offset + range.length - 1 } : {});
    return { ...object, ...(range && { range }), body: Readable.toWeb(stream) };
  }

  // Written beside its place and then renamed, so a half-written file is never served.
  async put(key, data) {
    await mkdir(this.folder, { recursive: true });
    const temporary = join(this.folder, `${randomUUID()}.tmp`);
    await writeFile(temporary, new Uint8Array(data), { flush: true });
    await rename(temporary, this.path(key));
  }

  async delete(keys) {
    await Promise.all([keys].flat().map((key) => rm(this.path(key), { force: true })));
  }
}
