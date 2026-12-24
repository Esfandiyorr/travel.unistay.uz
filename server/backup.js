// One copy of the database a day, at the first check after 03:00 in Tashkent; the last 14 stay.
import { existsSync, mkdirSync, readdirSync, renameSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const KEEP = 14;
const HOUR = 60 * 60 * 1000;
const FILE = /^turfirma-\d{4}-\d{2}-\d{2}\.sqlite$/;

export function backUp(database, folder, now = new Date()) {
  mkdirSync(folder, { recursive: true, mode: 0o700 });
  // Tashkent is UTC+5; taking off three hours makes the day begin at 03:00.
  const day = new Date(now.getTime() + 2 * HOUR).toISOString().slice(0, 10);
  const file = join(folder, `turfirma-${day}.sqlite`);
  if (existsSync(file)) return null;
  rmSync(`${file}.tmp`, { force: true });
  database.db.prepare('VACUUM INTO ?').run(`${file}.tmp`);
  renameSync(`${file}.tmp`, file);
  for (const old of readdirSync(folder).filter((name) => FILE.test(name)).sort().slice(0, -KEEP)) rmSync(join(folder, old));
  return file;
}

export function startBackups(database, folder) {
  const attempt = () => {
    try {
      const file = backUp(database, folder);
      if (file) console.log(`Zaxira nusxa: ${file}`);
    } catch (error) {
      console.error('Backup failed:', error.message);
    }
  };
  attempt();
  const timer = setInterval(attempt, 10 * 60 * 1000);
  return () => clearInterval(timer);
}
