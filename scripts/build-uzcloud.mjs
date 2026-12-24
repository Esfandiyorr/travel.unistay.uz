// Builds the site as Node.js programs for the UzCloud server (deploy/uzcloud):
// the web server, the import of the Cloudflare data and the admin password command.
import { rm } from 'node:fs/promises';
import { build } from 'esbuild';
import { readAssets, readMigrations, siteModules } from './site-bundle.mjs';

const assets = await readAssets();
await rm('dist/uzcloud', { recursive: true, force: true });
await build({
  entryPoints: { sayt: 'server/main.js', kochirish: 'server/import.js', parol: 'server/password.js' },
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: 'node22',
  outdir: 'dist/uzcloud',
  outExtension: { '.js': '.mjs' },
  loader: { '.sql': 'text' },
  plugins: [siteModules({ assets, migrations: await readMigrations() })],
});
console.log(`UzCloud server built with ${Object.keys(assets).length} assets.`);
