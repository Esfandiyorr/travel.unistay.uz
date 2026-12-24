import { cp, rm, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { readAssets, siteModules } from './site-bundle.mjs';

const assets = await readAssets();

await build({
  entryPoints: ['worker/index.js'],
  bundle: true,
  format: 'esm',
  outfile: 'dist/server/index.js',
  target: 'es2023',
  // Migration files are bundled as text so the Worker can upgrade an older database itself.
  loader: { '.sql': 'text' },
  plugins: [siteModules({ assets })],
});

// Start clean so a migration file removed from drizzle/ is not left behind in dist/.
await rm('dist/drizzle', { recursive: true, force: true });
await cp('drizzle', 'dist/drizzle', { recursive: true });
await writeFile('dist/server/wrangler.json', JSON.stringify({
  name: 'unistay',
  main: 'index.js',
  compatibility_date: '2025-09-01',
  d1_databases: [{ binding: 'DB', database_name: 'unistay-local', database_id: 'unistay-local', migrations_dir: '../drizzle' }],
  r2_buckets: [{ binding: 'BUCKET', bucket_name: 'unistay-local-media' }],
}, null, 2) + '\n');

const module = await import('../dist/server/index.js');
if (typeof module.default?.fetch !== 'function') throw new Error('The build must export a Worker fetch handler.');
console.log(`Worker built with ${Object.keys(assets).length} assets and D1 migrations.`);
