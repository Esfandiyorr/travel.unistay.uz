// The site as a plain Node.js server: the same worker/ code on SQLite and a folder of pictures.
// Caddy stands in front of it and adds HTTPS.
import { createServer } from 'node:http';
import { mkdirSync } from 'node:fs';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import site from '../worker/index.js';
import { site as siteAddress } from '../worker/search.js';
import { adminTools } from '../worker/views.js';
import { AdminAuth } from './auth.js';
import { startBackups } from './backup.js';
import { paths } from './config.js';
import { FileBucket, SqliteD1 } from './database.js';

const origin = new URL(process.env.UNISTAY_PUBLIC_URL ?? '').origin;
const port = Number(process.env.PORT || 3000);
const MAX_UPLOAD = 28 * 1024 * 1024;
const MAX_BODY = 64 * 1024;
// worker/ recognises its admin by these headers. Only this file sets them, after the password.
const ADMIN = 'admin@unistay.internal';

mkdirSync(paths.media, { recursive: true });
const database = new SqliteD1(paths.database);
database.migrate();
const env = { DB: database, BUCKET: new FileBucket(paths.media), UNISTAY_ADMIN_EMAIL: ADMIN };
const auth = new AdminAuth(paths.password, origin);
siteAddress.origin = origin;
adminTools.signOut = '/admin/chiqish';
adminTools.security = '/admin/himoya';

// Ends the request when the body is larger than the page it is sent to accepts.
async function* limited(stream, limit) {
  let size = 0;
  for await (const chunk of stream) {
    size += chunk.length;
    if (size > limit) throw new RangeError('The request body is too large');
    yield chunk;
  }
}

function toRequest(message) {
  // The address is always the configured one: the Host header is not trusted.
  const url = new URL(origin + (message.url.startsWith('/') ? message.url : '/'));
  const headers = new Headers();
  for (const [name, value] of Object.entries(message.headers)) {
    if (!name.startsWith('oai-') && !name.startsWith('cf-')) headers.set(name, Array.isArray(value) ? value.join(', ') : value);
  }
  const init = { method: message.method, headers };
  if (!['GET', 'HEAD'].includes(message.method)) {
    const limit = /^\/admin\/(turlar|bosh)\//.test(url.pathname) ? MAX_UPLOAD : MAX_BODY;
    init.body = Readable.toWeb(Readable.from(limited(message, limit)));
    init.duplex = 'half';
  }
  return { request: new Request(url, init), url };
}

async function answer(message) {
  const { request, url } = toRequest(message);
  if (url.pathname === '/api/health') {
    await env.DB.prepare('SELECT 1').first();
    return Response.json({ status: 'ok' }, { headers: { 'Cache-Control': 'no-store' } });
  }
  if (/^\/+admin(\/|$)/i.test(url.pathname)) {
    // Caddy puts the visitor's address last.
    const address = String(message.headers['x-forwarded-for'] ?? message.socket.remoteAddress).split(',').at(-1).trim();
    const stop = await auth.check(request, url.pathname.replace(/\/$/, ''), address);
    if (stop) return stop;
    request.headers.set('oai-authenticated-user-id', 'admin');
    request.headers.set('oai-authenticated-user-email', ADMIN);
  }
  return site.fetch(request, env, {});
}

const server = createServer(async (message, response) => {
  try {
    const result = await answer(message);
    const cookies = result.headers.getSetCookie();
    response.writeHead(result.status, { ...Object.fromEntries(result.headers), ...(cookies.length && { 'set-cookie': cookies }) });
    if (result.body && message.method !== 'HEAD') await pipeline(Readable.fromWeb(result.body), response);
    else response.end();
  } catch (error) {
    // A visitor who leaves early is not a fault.
    if (error.code !== 'ERR_STREAM_PREMATURE_CLOSE' && error.code !== 'ECONNRESET') console.error('Request failed:', error.message);
    if (!response.headersSent) response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end();
  }
  if (!message.complete) message.destroy();
});

const stopBackups = startBackups(database, paths.backups);
server.listen(port, () => console.log(`UniStay turfirma sayti ishga tushdi: ${origin}`));

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => {
    stopBackups();
    server.close(() => {
      database.close();
      process.exit(0);
    });
    server.closeIdleConnections();
    setTimeout(() => process.exit(0), 8000).unref();
  });
}
