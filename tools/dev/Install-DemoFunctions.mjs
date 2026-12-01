// Copy tools/demos/*.mcfunction into a disposable world's "winterbound-demo" datapack.
// Usage: node tools/dev/Install-DemoFunctions.mjs <save folder> [--from <existing save to copy>] [--autorun fn1,fn2]
// --autorun runs each listed function once (guarded by a wb_dev score) when the world first loads.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const world = args[0];
if (!world || !/^WB-(Dev|Demo)-[A-Za-z0-9-]+$/.test(world)) throw Error('World name must look like WB-Dev-<name>; only disposable developer worlds are supported.');
const saves = path.join(root, 'saves');
const dest = path.join(saves, world);
if (!dest.startsWith(saves + path.sep)) throw Error('Unsafe world path');
const from = opt('--from');
if (from) {
  if (fs.existsSync(dest)) throw Error('Destination world already exists: ' + world);
  const src = path.join(saves, from);
  if (!src.startsWith(saves + path.sep) || !fs.existsSync(path.join(src, 'level.dat'))) throw Error('Unknown source world: ' + from);
  fs.cpSync(src, dest, { recursive: true, filter: s => path.basename(s) !== 'session.lock' });
}
if (!fs.existsSync(path.join(dest, 'level.dat'))) throw Error('Unknown world: ' + world);
const pack = path.join(dest, 'datapacks/winterbound-demo');
const fnDir = path.join(pack, 'data/winterbound/functions');
fs.mkdirSync(fnDir, { recursive: true });
fs.writeFileSync(path.join(pack, 'pack.mcmeta'), JSON.stringify({ pack: { pack_format: 15, description: 'Original WinterBound disposable developer fixtures' } }) + '\n');
const demos = path.join(root, 'tools/demos');
const names = fs.readdirSync(demos).filter(f => f.endsWith('.mcfunction'));
for (const f of names) fs.copyFileSync(path.join(demos, f), path.join(fnDir, f));
const autorun = (opt('--autorun') || '').split(',').filter(Boolean);
const tagDir = path.join(pack, 'data/minecraft/tags/functions');
if (autorun.length) {
  for (const fn of autorun) if (!names.includes(fn + '.mcfunction')) throw Error('Unknown demo function: ' + fn);
  const lines = ['scoreboard objectives add wb_dev dummy'];
  autorun.forEach((fn, i) => lines.push(`execute unless score #autorun_${i} wb_dev matches 1 run function winterbound:${fn}`, `scoreboard players set #autorun_${i} wb_dev 1`));
  fs.writeFileSync(path.join(fnDir, 'dev_autorun.mcfunction'), lines.join('\n') + '\n');
  fs.mkdirSync(tagDir, { recursive: true });
  fs.writeFileSync(path.join(tagDir, 'load.json'), JSON.stringify({ values: ['winterbound:dev_autorun'] }) + '\n');
}
console.log(`Installed ${names.length} demo functions into ${world}${autorun.length ? '; autorun ' + autorun.join(',') : ''}`);
