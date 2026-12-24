// Hands all of the site's data to its new server (server/import.js). It works only while the
// secret UNISTAY_EXPORT_KEY is set, and answers like any missing page to everyone else.

// In the order in which rows can be inserted: a booking refers to its tour.
export const exportTables = ['tours', 'site_settings', 'bookings', 'contact_messages'];

const digest = async (text) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));

export async function mayExport(request, env) {
  const key = String(env.UNISTAY_EXPORT_KEY ?? '');
  if (key.length < 32) return false;
  const [given, expected] = await Promise.all([digest(request.headers.get('Authorization') ?? ''), digest(`Bearer ${key}`)]);
  return given.reduce((difference, byte, index) => difference | (byte ^ expected[index]), 0) === 0;
}

export async function exportData(db) {
  const results = await db.batch(exportTables.map((table) => db.prepare(`SELECT * FROM ${table} ORDER BY rowid`)));
  return { tables: Object.fromEntries(exportTables.map((table, index) => [table, results[index].results])) };
}
