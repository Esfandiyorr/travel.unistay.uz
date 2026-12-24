// The one admin account, kept in a file only the server can read: the scrypt hash of the
// password, the key that signs sessions and the second step of the sign-in.
import { createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { readFile, rename, writeFile } from 'node:fs/promises';
import { promisify } from 'node:util';
import { matchingStep, newRecoveryCodes, newSecret, recoveryHash } from './totp.js';

export const MIN_PASSWORD = 12;

const derive = promisify(scrypt);
const hash = (password, salt) => derive(password.normalize('NFKC'), Buffer.from(salt, 'base64url'), 32, { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
const random = (size) => randomBytes(size).toString('base64url');
const sameBytes = (a, b) => a.length === b.length && timingSafeEqual(a, b);

export class Account {
  constructor(file) {
    this.file = file;
    this.queue = Promise.resolve();
  }

  async read() {
    try {
      return JSON.parse(await readFile(this.file, 'utf8'));
    } catch (error) {
      if (error.code === 'ENOENT') return null;
      throw error;
    }
  }

  // Changes the record one request at a time, so that one code cannot be used twice at once.
  update(change) {
    const result = this.queue.then(async () => {
      const record = await this.read() ?? {};
      const answer = await change(record);
      await writeFile(`${this.file}.tmp`, JSON.stringify(record), { mode: 0o600 });
      await rename(`${this.file}.tmp`, this.file);
      return answer;
    });
    this.queue = result.catch(() => {});
    return result;
  }

  // A new password ends every session; the authenticator app stays as it is.
  async setPassword(password) {
    const salt = random(16);
    const passwordHash = (await hash(password, salt)).toString('base64url');
    await this.update((record) => Object.assign(record, { salt, hash: passwordHash, secret: random(32) }));
  }

  async passwordIsRight(record, password) {
    return sameBytes(await hash(password.slice(0, 200), record.salt), Buffer.from(record.hash, 'base64url'));
  }

  // The key to add to the app. It stays the same until the first code confirms it.
  setupKey() {
    return this.update((record) => {
      if (record.mfa) return null;
      record.setup ??= newSecret();
      return record.setup;
    });
  }

  // Turns the second step on. Returns the recovery codes, or null when the code is wrong.
  enable(code) {
    return this.update((record) => {
      const step = !record.mfa && record.setup ? matchingStep(record.setup, code) : null;
      if (!step) return null;
      const codes = newRecoveryCodes();
      record.mfa = { secret: record.setup, lastStep: step, recovery: codes.map(recoveryHash) };
      delete record.setup;
      return codes;
    });
  }

  // A code from the app or a recovery code. Each works once.
  confirm(code) {
    return this.update((record) => this.spend(record, code));
  }

  spend(record, code) {
    if (!record.mfa) return null;
    const step = matchingStep(record.mfa.secret, code, record.mfa.lastStep);
    if (step) {
      record.mfa.lastStep = step;
      return 'app';
    }
    const used = record.mfa.recovery.indexOf(recoveryHash(code));
    if (used < 0) return null;
    record.mfa.recovery.splice(used, 1);
    return 'recovery';
  }

  renewRecoveryCodes(code) {
    return this.update((record) => {
      if (!this.spend(record, code)) return null;
      const codes = newRecoveryCodes();
      record.mfa.recovery = codes.map(recoveryHash);
      return codes;
    });
  }

  // For a new phone: the next sign-in sets the app up again. Ends every session.
  disable(code) {
    return this.update((record) => {
      if (!this.spend(record, code)) return false;
      this.forget(record);
      return true;
    });
  }

  forget(record) {
    delete record.mfa;
    delete record.setup;
    record.secret = random(32);
  }

  // Used on the server when the phone and the recovery codes are both lost.
  reset() {
    return this.update((record) => this.forget(record));
  }
}

// Signed cookies: `<expiry>.<signature>`, where the signature also covers what the cookie is for.
const signature = (record, purpose, expires) => createHmac('sha256', record.secret).update(`${purpose} ${expires}`).digest();

export function seal(record, purpose, seconds) {
  const expires = Math.floor(Date.now() / 1000) + seconds;
  return `${expires}.${signature(record, purpose, expires).toString('base64url')}`;
}

export function isSealed(record, purpose, value) {
  const [, expires, given] = value?.match(/^(\d{10})\.([A-Za-z0-9_-]{43})$/) ?? [];
  if (!expires || Number(expires) * 1000 < Date.now()) return false;
  return sameBytes(Buffer.from(given, 'base64url'), signature(record, purpose, expires));
}
