// Development-only offline client launcher for disposable singleplayer tests.
// Uses the local CurseForge Install folder read-only; never reads or writes launcher credentials.
// Usage: node tools/dev/Launch-DevClient.mjs [--world "<save folder>"] [--name WBTester] [--xmx 8G] [--dry-run]
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const install = path.resolve(arg('--install', path.join(root, '../../Install')));
const forgeId = 'forge-47.4.6';
const read = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const forge = read(path.join(install, 'versions', forgeId, forgeId + '.json'));
const vanilla = read(path.join(install, 'versions', forge.inheritsFrom, forge.inheritsFrom + '.json'));
const libDir = path.join(install, 'libraries');
const java = path.join(install, 'java/java-runtime-gamma/bin/' + (process.argv.includes('--console') ? 'java.exe' : 'javaw.exe'));
const name = arg('--name', 'WBTester');
if (!/^[A-Za-z0-9_]{3,16}$/.test(name)) throw Error('Offline test name must be 3-16 word characters.');

const md5 = crypto.createHash('md5').update('OfflinePlayer:' + name).digest();
md5[6] = (md5[6] & 0x0f) | 0x30; md5[8] = (md5[8] & 0x3f) | 0x80;
const offlineUuid = md5.toString('hex');
const osName = { win32: 'windows', darwin: 'osx', linux: 'linux' }[process.platform];
const allowed = rules => {
  if (!rules) return true;
  let ok = false;
  for (const r of rules) {
    const match = (!r.os || ((!r.os.name || r.os.name === osName) && (!r.os.arch || r.os.arch === (os.arch() === 'x64' ? 'x86_64' : os.arch())))) && !r.features;
    if (match) ok = r.action === 'allow';
  }
  return ok;
};
const cp = [];
const seen = new Set();
for (const lib of [...forge.libraries, ...vanilla.libraries]) {
  if (!allowed(lib.rules) || !lib.downloads?.artifact?.path) continue;
  const key = lib.name.split(':').slice(0, 2).join(':') + ':' + (lib.name.split(':')[3] || '');
  if (seen.has(key)) continue;
  seen.add(key);
  const p = path.join(libDir, lib.downloads.artifact.path);
  if (!fs.existsSync(p)) throw Error('Missing library ' + p);
  cp.push(p);
}
cp.push(path.join(install, 'versions', forgeId, forgeId + '.jar')); // launcher copy of the client jar; matches Forge's ignoreList
const natives = path.join(root, '.winterbound/dev-natives');
fs.mkdirSync(natives, { recursive: true });
const vars = {
  library_directory: libDir, classpath_separator: path.delimiter, version_name: forgeId,
  natives_directory: natives, launcher_name: 'winterbound-dev', launcher_version: '1', classpath: cp.join(path.delimiter)
};
const sub = s => s.replace(/\$\{(\w+)\}/g, (_, k) => vars[k] ?? `\${${k}}`);
const flat = list => list.flatMap(a => typeof a === 'string' ? [a] : (allowed(a.rules) ? [].concat(a.value) : []));
const jvm = [`-Xmx${arg('--xmx', '8G')}`, '-Xms2G', ...flat(vanilla.arguments.jvm).map(sub), ...flat(forge.arguments.jvm).map(sub)];
const game = ['--username', name, '--version', forgeId, '--gameDir', root, '--assetsDir', path.join(install, 'assets'),
  '--assetIndex', vanilla.assetIndex.id, '--uuid', offlineUuid,
  '--accessToken', '0', '--userType', 'legacy', '--versionType', 'release', '--width', arg('--width', '1600'), '--height', arg('--height', '900'),
  ...flat(forge.arguments.game)];
const world = arg('--world');
if (world) {
  if (!fs.existsSync(path.join(root, 'saves', world))) throw Error('Unknown save: ' + world);
  game.push('--quickPlaySingleplayer', world);
}
if (process.argv.includes('--dry-run')) { console.log(JSON.stringify({ java, jvm: jvm.length, cp: cp.length, game }, null, 1)); process.exit(0); }
const child = spawn(java, [...jvm, forge.mainClass, ...game], { cwd: root, detached: true, stdio: process.argv.includes('--console') ? ['ignore', fs.openSync(path.join(root, 'logs/dev-console.txt'), 'w'), fs.openSync(path.join(root, 'logs/dev-console.txt'), 'a')] : 'ignore' });
child.unref();
console.log(`Started offline dev client pid=${child.pid} name=${name}${world ? ' world=' + world : ''}`);
