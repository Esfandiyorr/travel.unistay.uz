// Six-digit sign-in codes (TOTP, RFC 6238: HMAC-SHA1, 30 seconds) for Google Authenticator and
// similar apps, and single-use recovery codes. The student platform uses the same scheme.
import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const RECOVERY_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';
const STEP = 30 * 1000;

function base32Encode(bytes) {
  const bits = Array.from(bytes, (byte) => byte.toString(2).padStart(8, '0')).join('');
  return bits.match(/.{1,5}/g).map((five) => ALPHABET[Number.parseInt(five.padEnd(5, '0'), 2)]).join('');
}

function base32Decode(text) {
  const bits = Array.from(text, (letter) => ALPHABET.indexOf(letter).toString(2).padStart(5, '0')).join('');
  return Buffer.from((bits.match(/.{8}/g) ?? []).map((eight) => Number.parseInt(eight, 2)));
}

export const newSecret = () => base32Encode(randomBytes(20));

function codeAt(secret, step) {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const digest = createHmac('sha1', base32Decode(secret)).update(counter).digest();
  const number = digest.readUInt32BE(digest.at(-1) & 15) & 0x7fffffff;
  return String(number % 1_000_000).padStart(6, '0');
}

// The step the code belongs to, one step early or late included, or null. The step must be
// newer than `lastStep`, so a code works once.
export function matchingStep(secret, code, lastStep = 0, now = Date.now()) {
  const digits = code.replace(/\s/g, '');
  if (!/^\d{6}$/.test(digits)) return null;
  const current = Math.floor(now / STEP);
  for (const step of [current - 1, current, current + 1]) {
    if (step > lastStep && timingSafeEqual(Buffer.from(codeAt(secret, step)), Buffer.from(digits))) return step;
  }
  return null;
}

export const authenticatorLink = (secret) => (
  `otpauth://totp/${encodeURIComponent('UniStay Travel')}:admin?secret=${secret}&issuer=${encodeURIComponent('UniStay Travel')}&algorithm=SHA1&digits=6&period=30`);

export const recoveryHash = (code) => createHash('sha256')
  .update(`unistay-recovery:${code.toLowerCase().replace(/[^a-z0-9]/g, '')}`).digest('hex');

// Ten codes such as `abcde-fghij`. Only their hashes are kept.
export const newRecoveryCodes = () => Array.from({ length: 10 }, () => {
  const letters = Array.from({ length: 10 }, () => RECOVERY_ALPHABET[randomInt(RECOVERY_ALPHABET.length)]).join('');
  return `${letters.slice(0, 5)}-${letters.slice(5)}`;
});
