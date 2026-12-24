// What every build of the site shares: the files served from web/ and termiz-xarita/ and the
// D1 migrations, given to the bundle as the modules `unistay:assets` and `unistay:migrations`.
import { readFile, readdir } from 'node:fs/promises';
import { extname } from 'node:path';

const types = {
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.html': 'text/html; charset=utf-8',
};

// [source directory, URL prefix, allowed extensions]
const siteAssetTypes = ['.css', '.js', '.svg', '.woff2', '.webp', '.png'];
const assetSources = [
  ['web', '/assets/', siteAssetTypes],
  ['web/fonts', '/assets/', siteAssetTypes],
  ['web/images', '/assets/', siteAssetTypes],
  // Interactive Termez map: a standalone page plus the photos placed next to it.
  ['termiz-xarita', '/termiz-xarita/', ['.html']],
  ['termiz-xarita/images', '/termiz-xarita/images/', ['.jpg', '.jpeg', '.png', '.webp']],
];

export async function readAssets() {
  const assets = {};
  for (const [directory, prefix, allowed] of assetSources) {
    const files = await readdir(directory).catch((error) => (error.code === 'ENOENT' ? [] : Promise.reject(error)));
    for (const file of files) {
      const extension = extname(file).toLowerCase();
      if (!allowed.includes(extension)) continue;
      const type = types[extension];
      const data = await readFile(`${directory}/${file}`);
      const payload = type.startsWith('text/') || type === 'image/svg+xml'
        ? { text: data.toString('utf8') }
        : { base64: data.toString('base64') };
      assets[`${prefix}${file}`] = { type, size: data.byteLength, ...payload };
    }
  }
  return assets;
}

export async function readMigrations() {
  const files = (await readdir('drizzle')).filter((file) => file.endsWith('.sql')).sort();
  return Promise.all(files.map(async (name) => ({ name, sql: await readFile(`drizzle/${name}`, 'utf8') })));
}

// An esbuild plugin that serves `modules` ({ assets: value }) as `unistay:assets`.
export const siteModules = (modules) => ({
  name: 'unistay-modules',
  setup(builder) {
    builder.onResolve({ filter: /^unistay:/ }, ({ path }) => ({ path: path.slice('unistay:'.length), namespace: 'unistay' }));
    builder.onLoad({ filter: /.*/, namespace: 'unistay' }, ({ path }) => ({
      contents: `export const ${path} = ${JSON.stringify(modules[path])};`,
      loader: 'js',
    }));
  },
});
