// Copies the tours, texts, bookings, messages and pictures of the Cloudflare site to this server:
//   docker compose exec turfirma node kochirish.mjs https://ESKI-MANZIL
// The Cloudflare site hands the data out only to the holder of its UNISTAY_EXPORT_KEY.
// It can be run again until the new site has bookings or messages of its own.
import { exportTables } from '../worker/export.js';
import { paths } from './config.js';
import { FileBucket, SqliteD1 } from './database.js';
import { openPrompt } from './prompt.js';

const fail = (message) => {
  console.error(message);
  process.exit(1);
};

const source = URL.parse(process.argv[2] ?? '');
if (source?.protocol !== 'https:' && source?.hostname !== '127.0.0.1') fail('Eski sayt manzilini yozing. Masalan: node kochirish.mjs https://unistay-uz.HISOB.workers.dev');
const prompt = openPrompt();
const key = await prompt.ask('Ko‘chirish kaliti (UNISTAY_EXPORT_KEY, yozganda ko‘rinmaydi): ');
prompt.close();

const answer = await fetch(new URL('/eksport', source), { headers: { Authorization: `Bearer ${key}` }, redirect: 'error' })
  .catch((error) => fail(`Eski saytga ulanib bo‘lmadi: ${error.cause?.message ?? error.message}`));
if (!answer.ok) fail(`Eski sayt ma’lumot bermadi (${answer.status}). Manzil va kalitni tekshiring.`);
const { tables } = await answer.json();

const files = [...new Set(JSON.stringify([tables.tours, tables.site_settings]).match(/\/media\/[a-f0-9-]{36}\.(?:jpg|png|webp|mp3)/g) ?? [])];
const bucket = new FileBucket(paths.media);
const missing = [];
for (const [index, path] of files.entries()) {
  const name = path.split('/').at(-1);
  const response = await fetch(new URL(path, source), { redirect: 'error' }).catch(() => null);
  const data = response?.ok ? await response.arrayBuffer() : null;
  if (!data?.byteLength || (response.headers.has('Content-Length') && !response.headers.has('Content-Encoding')
    && data.byteLength !== Number(response.headers.get('Content-Length')))) missing.push(path);
  else await bucket.put(name, data);
  process.stdout.write(`\rRasm va musiqa: ${index + 1} / ${files.length}`);
}
process.stdout.write('\n');
if (missing.length) fail(`Bu fayllar olinmadi, bazaga tegilmadi. Buyruqni qayta bering:\n${missing.join('\n')}`);

const database = new SqliteD1(paths.database);
database.migrate();
const { db } = database;
database.transaction(() => {
  for (const [table, id] of [['bookings', 'code'], ['contact_messages', 'id']]) {
    const known = new Set(tables[table].map((row) => row[id]));
    if (db.prepare(`SELECT ${id} AS id FROM ${table}`).all().some((row) => !known.has(row.id))) {
      fail('Yangi saytda allaqachon yangi bron yoki xabar bor. Ular o‘chib ketmasligi uchun ko‘chirish to‘xtatildi.');
    }
  }
  for (const table of [...exportTables].reverse()) db.exec(`DELETE FROM ${table}`);
  for (const table of exportTables) {
    const columns = db.prepare(`PRAGMA table_info(${table})`).all().map(({ name }) => name);
    for (const row of tables[table]) {
      const names = Object.keys(row);
      const unknown = names.find((name) => !columns.includes(name));
      if (unknown) throw new Error(`Unknown column ${table}.${unknown}`);
      db.prepare(`INSERT INTO ${table} (${names.join(', ')}) VALUES (${names.map(() => '?').join(', ')})`).run(...Object.values(row));
    }
  }
});
database.close();
console.log(`Ko‘chirildi: ${tables.tours.length} ta turpaket, ${tables.bookings.length} ta bron, ${tables.contact_messages.length} ta xabar, ${files.length} ta fayl.`);
