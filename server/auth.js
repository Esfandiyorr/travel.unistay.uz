// Admin sign-in with one password. The password is set on the server (server/password.js);
// only its scrypt hash is kept. A signed cookie holds the session for a week, and a new
// password ends every session.
import { createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { readFile, rename, writeFile } from 'node:fs/promises';
import { promisify } from 'node:util';
import { alert, icon, layout } from '../worker/views.js';

const COOKIE = '__Host-unistay_admin';
const SESSION_SECONDS = 7 * 24 * 60 * 60;
const WINDOW = 15 * 60 * 1000;
const TRIES_PER_ADDRESS = 8;
const TRIES_IN_ALL = 60;
export const MIN_PASSWORD = 12;

const derive = promisify(scrypt);
const hash = (password, salt) => derive(password.normalize('NFKC'), salt, 32, { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });

export async function savePassword(file, password) {
  const salt = randomBytes(16);
  const record = {
    salt: salt.toString('base64url'),
    hash: (await hash(password, salt)).toString('base64url'),
    secret: randomBytes(32).toString('base64url'),
  };
  await writeFile(`${file}.tmp`, JSON.stringify(record), { mode: 0o600 });
  await rename(`${file}.tmp`, file);
}

async function readRecord(file) {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

const sign = (record, expires) => createHmac('sha256', record.secret).update(`admin ${expires}`).digest();

function hasSession(record, cookies) {
  const value = cookies?.split(/;\s*/).find((cookie) => cookie.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
  const [, expires, signature] = value?.match(/^(\d{10})\.([A-Za-z0-9_-]{43})$/) ?? [];
  if (!expires || Number(expires) * 1000 < Date.now()) return false;
  return timingSafeEqual(Buffer.from(signature, 'base64url'), sign(record, expires));
}

const cookie = (value, age) => `${COOKIE}=${value}; Max-Age=${age}; Path=/; HttpOnly; Secure; SameSite=Lax`;

const headers = {
  'Cache-Control': 'no-store',
  'Content-Type': 'text/html; charset=utf-8',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-Robots-Tag': 'noindex, nofollow',
  'Content-Security-Policy': "default-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
};

const page = (body, status) => new Response(layout('Admin panelga kirish — UniStay', `
  <section class="wrap narrow inside"><article class="result-card">${body}</article></section>`, { admin: true }), { status, headers });

const loginPage = (error, status = 200) => page(`
  <span class="result-icon">${icon('lock')}</span>
  <h1>Admin panelga kirish</h1>
  ${alert(error)}
  <form class="login-form" method="post" action="/admin/kirish">
    <label>Parol<input type="password" name="password" required autofocus autocomplete="current-password" maxlength="200"></label>
    <button class="button button--primary full-width" type="submit">Kirish ${icon('arrow')}</button>
  </form>`, status);

const redirect = (location, setCookie) => new Response(null, {
  status: 303, headers: { Location: location, 'Cache-Control': 'no-store', ...(setCookie && { 'Set-Cookie': setCookie }) },
});

export class AdminAuth {
  constructor(file, origin) {
    this.file = file;
    this.origin = origin;
    this.tries = new Map();
  }

  // Counts this try. Returns false when the address, or everyone together, has used up theirs.
  allowTry(address) {
    const since = Date.now() - WINDOW;
    let all = 0;
    for (const [key, times] of this.tries) {
      const recent = times.filter((time) => time > since);
      if (recent.length) this.tries.set(key, recent);
      else this.tries.delete(key);
      all += recent.length;
    }
    const own = this.tries.get(address) ?? [];
    if (own.length >= TRIES_PER_ADDRESS || all >= TRIES_IN_ALL) return false;
    this.tries.set(address, [...own, Date.now()]);
    return true;
  }

  // Returns a response to send, or null when the request may go on to the admin panel.
  async check(request, path, address) {
    const record = await readRecord(this.file);
    if (!record) return page('<h1>Admin parol hali o‘rnatilmagan</h1><p>Serverda parol o‘rnatish buyrug‘ini bajaring: docs/uzcloud.md.</p>', 503);
    const post = request.method === 'POST';
    const signedIn = hasSession(record, request.headers.get('Cookie'));
    if (post && request.headers.get('Origin') !== this.origin
      && !(request.headers.get('Origin') === 'null' && request.headers.get('Sec-Fetch-Site') === 'same-origin')) {
      return loginPage('Formani shu sahifadan qayta yuboring.', 403);
    }
    if (path === '/admin/chiqish' && post) return redirect('/', cookie('', 0));
    if (path === '/admin/kirish') {
      if (!post) return signedIn ? redirect('/admin') : loginPage();
      if (!this.allowTry(address)) return loginPage('Urinishlar ko‘p bo‘ldi. 15 daqiqadan keyin qayta urinib ko‘ring.', 429);
      const form = await request.formData().catch(() => null);
      const given = await hash(String(form?.get('password') ?? '').slice(0, 200), Buffer.from(record.salt, 'base64url'));
      if (!timingSafeEqual(given, Buffer.from(record.hash, 'base64url'))) return loginPage('Parol noto‘g‘ri.', 401);
      this.tries.delete(address);
      const expires = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
      return redirect('/admin', cookie(`${expires}.${sign(record, expires).toString('base64url')}`, SESSION_SECONDS));
    }
    if (signedIn) return null;
    return post ? loginPage('Kirish muddati tugagan. Qayta kiring.', 401) : redirect('/admin/kirish');
  }
}
