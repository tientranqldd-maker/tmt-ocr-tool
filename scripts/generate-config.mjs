import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const root = new URL('../', import.meta.url);
const read = async (path) => JSON.parse(await readFile(new URL(path, root), 'utf8'));
const config = await read('config.json');
if (!/^[a-z0-9][a-z0-9-]{0,62}$/.test(config.workerName) || !/^\d{4}-\d{2}-\d{2}$/.test(config.compatibilityDate) || config.assetsDirectory !== './dist' || config.workersDev !== true || config.previewUrls !== false) throw Error('Invalid config.json: check workerName, compatibilityDate, assetsDirectory, workersDev and previewUrls');
const output = JSON.stringify({ name: config.workerName, compatibility_date: config.compatibilityDate, workers_dev: config.workersDev, preview_urls: config.previewUrls, assets: { directory: config.assetsDirectory } }, null, 2) + '\n';
const target = fileURLToPath(new URL('wrangler.json', root));
if (process.argv.includes('--check')) {
  if (await readFile(target, 'utf8') !== output) throw Error('wrangler.json is stale: run npm run config');
} else {
  await writeFile(target, output);
}
console.log('Worker configuration: '+config.workerName+'; assets: '+config.assetsDirectory);
