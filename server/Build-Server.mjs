// Builds the private WinterBound dedicated-server bundle from the exact candidate lock (mods.lock.json).
//
// The bundle never contains a third-party JAR. It carries a download plan with exact SHA-256 hashes, the
// server-targeted authored overrides, the Ubuntu installer and deployment tools, systemd units and documentation.
// Four server-required JARs whose CurseForge third-party distribution flag is off are "manual" artifacts: the
// installer only accepts copies the owner obtained from CurseForge, and checks their hashes before installing.
//
// Usage: node server/Build-Server.mjs [--release] [--check] [--out dist/WinterBound-<version>-server.zip]
//   --release  refuse a dirty Git tree (tracked files) so the recorded source commit describes the bundle exactly
//   --check    only verify that server/server-manifest.json is current (no ZIP written)
// Outputs: dist/WinterBound-<version>-server.zip, dist/WinterBound-<version>-artifacts.tsv (client/server comparison
// list) and server/server-manifest.json (committed, so selection changes show up in review).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { buildZip, sortEntries } from '../tools/lib/zip.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = p => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const sha = buf => crypto.createHash('sha256').update(buf).digest('hex');
const args = process.argv.slice(2);
const flag = f => args.includes(f);
const pack = read('pack.json');
const lockFile = pack.releaseLock || 'mods.lock.json';
const lockBytes = fs.readFileSync(path.join(root, lockFile));
const lock = JSON.parse(lockBytes);
const inventory = read('mods.current.json');
const overrides = read('release-overrides.json');
const nested = read('docs/inventory/nested-libraries.json').libraries;
const forge = read('server/forge-installer.json');
const errors = [];

// ---- Source revision ---------------------------------------------------------------------------------------
const git = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8' }).trim();
const commit = git('rev-parse', 'HEAD');
const dirty = git('status', '--porcelain', '--untracked-files=no') !== '';
if (flag('--release') && dirty) errors.push('tracked files differ from HEAD: commit first (a release bundle records its exact source commit)');

// ---- Lock must describe the current inventory and overrides ------------------------------------------------
if (lock.packVersion !== pack.version) errors.push(`lock is for ${lock.packVersion}, pack.json is ${pack.version}: run node tools/Build-ReleaseLock.mjs`);
if (lock.inventorySha256 !== sha(fs.readFileSync(path.join(root, 'mods.current.json')))) errors.push('mods.current.json changed since the lock was built: run node tools/Build-ReleaseLock.mjs');
const invByName = new Map(inventory.mods.map(m => [m.filename, m]));
const lockOverrides = new Map(lock.overrides.map(o => [o.path, o]));
for (const f of overrides.files) if (!lockOverrides.has(f.path) || lockOverrides.get(f.path).sha256 !== f.sha256) errors.push(`override not in lock or hash differs: ${f.path}`);
if (lockOverrides.size !== overrides.files.length) errors.push('lock lists overrides that release-overrides.json does not');

// ---- Server artifact selection -------------------------------------------------------------------------------
const PLATFORM = new Set(['minecraft', 'forge', 'javafml', 'lowcodefml']);
const DEV_ONLY = /(^|\/)(9\d_[a-z_]*(probe|dev|autodump)[a-z_]*\.js|demos\/|m\d+_[a-z_]+\.mcfunction)$/i;
const hostOk = u => /^https:\/\/(edge\.forgecdn\.net|mediafilez\.forgecdn\.net|cdn\.modrinth\.com)\//.test(u || '');
const server = lock.artifacts.filter(a => a.targets.includes('server'));
const serverNames = new Set(server.map(a => a.filename));
const excluded = lock.artifacts.filter(a => !a.targets.includes('server'));
for (const a of server) {
  if (a.kind === 'shaderpack' || a.kind === 'resourcepack') errors.push(`${a.filename}: ${a.kind} must never be a server artifact`);
  if (path.posix.basename(a.filename) !== a.filename || /[\\:]/.test(a.filename)) errors.push(`${a.filename}: unsafe file name`);
  const inv = invByName.get(a.filename);
  if (!inv || inv.sha256 !== a.sha256) errors.push(`${a.filename}: inventory bytes differ from the lock`);
}
// Every required dependency of a server mod (except client-side ones) must be met on the server: by Minecraft/Forge,
// by another server artifact, or by a library nested inside a server artifact (Forge jar-in-jar).
const nestedOnServer = new Set(nested.filter(n => serverNames.has(n.owner))
  .map(n => String(n.artifact || '').toLowerCase().replace(/-(forge|neoforge|fabric)(-1\.20\.1)?$/, '')));
const dependencyReport = [];
for (const a of server) for (const d of a.dependencies) {
  if (!d.required || d.side === 'client' || PLATFORM.has(d.modId)) continue;
  if (d.resolvedArtifact) {
    if (!serverNames.has(d.resolvedArtifact)) errors.push(`${a.filename} requires ${d.modId} (${d.side}) but ${d.resolvedArtifact} is not a server artifact`);
  } else if (nestedOnServer.has(d.modId.toLowerCase())) dependencyReport.push(`${a.filename}: ${d.modId} provided by a nested library`);
  else errors.push(`${a.filename} requires ${d.modId} (${d.side}) and nothing on the server provides it`);
}

const restricted = a => /flag is off/.test(a.rights.evidence);
const mods = server.map(a => {
  const inv = invByName.get(a.filename) || {};
  const cf = inv.curseforge || {};
  const manual = restricted(a);
  const url = manual ? null : (inv.additionalSource && hostOk(inv.additionalSource.downloadUrl) ? inv.additionalSource.downloadUrl : cf.downloadUrl);
  if (!manual && !hostOk(url)) errors.push(`${a.filename}: no reviewed download URL`);
  return {
    filename: a.filename, sha256: a.sha256, bytes: a.bytes, modIds: a.modIds,
    projectId: a.source.projectId, fileId: a.source.fileId,
    delivery: manual ? 'manual' : 'download',
    ...(manual ? { officialPage: `${cf.sourceUrl || a.source.url}/files/${a.source.fileId}` } : { downloadUrl: url }),
    sideEvidence: a.sideEvidence[0]
  };
}).sort((x, y) => x.filename.localeCompare(y.filename));

const serverOverrides = lock.overrides.filter(o => o.targets.includes('server')).map(o => ({ path: o.path, sha256: o.sha256 }));
for (const o of serverOverrides) {
  if (o.path.includes('..') || path.isAbsolute(o.path) || /[\\:]/.test(o.path) || /^(mods|libraries|world|logs)\//.test(o.path)) errors.push(`unsafe override path ${o.path}`);
  if (DEV_ONLY.test(o.path)) errors.push(`developer file in server overrides: ${o.path}`);
}
const versionFile = serverOverrides.find(o => o.path === 'config/winterbound/pack.json');
if (!versionFile) errors.push('config/winterbound/pack.json (pack version marker) is missing from the server overrides');
else if (read('config/winterbound/pack.json').version !== pack.version) errors.push('config/winterbound/pack.json version differs from pack.json');

// ---- Server defaults (seeded once into /srv/winterbound/data; never overwrite a host's settings) ---------------
const serverProperties = [
  '# WinterBound ' + pack.version + ' initial server settings. Seeded into the data directory on first install only;',
  '# edit /srv/winterbound/data/server.properties afterwards. These are proposed starting values, not benchmarks.',
  'motd=WinterBound ' + pack.version + ' (private beta)',
  'server-port=25567', 'online-mode=true', 'white-list=true', 'enforce-whitelist=true', 'max-players=10',
  'difficulty=normal', 'gamemode=survival', 'pvp=true', 'allow-flight=true', 'spawn-protection=0',
  'view-distance=8', 'simulation-distance=6', 'enable-rcon=false', 'enable-query=false', 'enable-command-block=false',
  'level-name=world', 'sync-chunk-writes=true', 'max-tick-time=180000', 'enforce-secure-profile=true', ''
].join('\n');
const jvmArgs = [
  '# WinterBound ' + pack.version + ' proposed initial heap (owner brief): measure with spark before changing.',
  '-Xms4G', '-Xmx10G', '-XX:+UseG1GC', '-XX:+ParallelRefProcEnabled', '-XX:MaxGCPauseMillis=200',
  '-XX:+UnlockExperimentalVMOptions', '-XX:+DisableExplicitGC', '-XX:G1NewSizePercent=30', '-XX:G1MaxNewSizePercent=40',
  '-XX:G1HeapRegionSize=8M', '-XX:G1ReservePercent=20', '-XX:InitiatingHeapOccupancyPercent=15', ''
].join('\n');

// ---- Manifest ---------------------------------------------------------------------------------------------------
const manifest = {
  schemaVersion: 2,
  name: pack.name,
  packVersion: pack.version,
  status: 'private-beta-server-candidate',
  note: 'Built from the exact candidate lock. Install sides of the twelve JARs reviewed in Batch G stay provisional until a dedicated-server boot and a real client join confirm them. No third-party JAR is bundled.',
  source: { repository: 'https://github.com/chogothigon/winterbound', commit, dirty, lock: lockFile, lockSha256: sha(lockBytes), lockStatus: lock.status },
  platform: { minecraft: pack.minecraft, forge: pack.forge, java: 17 },
  forge,
  counts: {
    serverMods: mods.length, downloads: mods.filter(m => m.delivery === 'download').length,
    manual: mods.filter(m => m.delivery === 'manual').length, excludedClientArtifacts: excluded.length, overrides: serverOverrides.length
  },
  mods,
  excludedClientArtifacts: excluded.map(a => ({ filename: a.filename, kind: a.kind, sha256: a.sha256, reason: a.sideEvidence[0] })).sort((x, y) => x.filename.localeCompare(y.filename)),
  overrides: serverOverrides,
  dependencyNotes: dependencyReport.sort()
};
if (errors.length) { console.error(errors.map(e => 'FAIL: ' + e).join('\n')); process.exit(1); }

const manifestText = JSON.stringify(manifest, null, 2) + '\n';
// The committed copy omits the commit (it would always be one behind) so --check stays stable.
const committed = JSON.stringify({ ...manifest, source: { ...manifest.source, commit: '(recorded in the built bundle)', dirty: undefined } }, null, 2) + '\n';
const committedPath = path.join(root, 'server/server-manifest.json');
if (flag('--check')) {
  const cur = fs.existsSync(committedPath) ? fs.readFileSync(committedPath, 'utf8') : '';
  if (cur !== committed) { console.error('FAIL: server/server-manifest.json is out of date; run node server/Build-Server.mjs'); process.exit(1); }
  console.log(`server/server-manifest.json current: ${mods.length} server mods (${manifest.counts.manual} manual), ${serverOverrides.length} overrides.`);
  process.exit(0);
}
fs.writeFileSync(committedPath, committed);

// ---- Bundle -----------------------------------------------------------------------------------------------------
const top = `WinterBound-${pack.version}-server/`;
const entries = [];
const add = (name, data, mode) => entries.push({ name: top + name, data: Buffer.isBuffer(data) ? data : Buffer.from(data), ...(mode ? { mode } : {}) });
add('server-manifest.json', manifestText);
add('defaults/server.properties', serverProperties);
add('defaults/user_jvm_args.txt', jvmArgs);
for (const [file, mode] of [['install.py', 0o755], ['wbctl', 0o755], ['README.md'],
  ['systemd/winterbound.service'], ['systemd/winterbound.socket'], ['systemd/winterbound-backup.service'],
  ['systemd/winterbound-backup.timer'], ['defaults/winterbound.conf']]) {
  const src = path.join(root, 'server', file);
  if (!fs.existsSync(src)) { console.error('FAIL: missing server/' + file); process.exit(1); }
  const text = fs.readFileSync(src, 'utf8').replace(/\r\n/g, '\n');
  add(file, text.replaceAll('@PACK_VERSION@', pack.version), mode);
}
const manual = mods.filter(m => m.delivery === 'manual');
add('RESTRICTED-ARTIFACTS.md', [
  `# Manually obtained server JARs for WinterBound ${pack.version}`, '',
  `These ${manual.length} server-required mods have CurseForge's third-party distribution switched off by their authors. The`,
  'installer never downloads them and this bundle never contains them. Download each exact file yourself from its official',
  'CurseForge page while signed in (the "Download" button on the file page), then copy them into one folder on the server,',
  'by default `/srv/winterbound/manual/`. `install.py preflight` and `wbctl install` check every hash before anything is',
  'installed and refuse any other JAR in that folder. Do not share these JARs or put them in a public server pack.', '',
  '| File | Official page | Bytes | SHA-256 |', '|---|---|---|---|',
  ...manual.map(m => `| ${m.filename} | ${m.officialPage} | ${m.bytes} | \`${m.sha256}\` |`), '',
  'The CurseForge app also installs these files for players from the client pack, so your own WinterBound profile has them',
  'in its `mods` folder (CurseForge > WinterBound > ... > Open Folder). You may copy your own copies to your own server',
  'instead of downloading them again; the hash check confirms they are the locked versions. Never pass them to anyone else.', ''
].join('\n'));
for (const o of serverOverrides) {
  const bytes = fs.readFileSync(path.join(root, o.path));
  if (sha(bytes) !== o.sha256) { console.error(`FAIL: override hash differs: ${o.path} (run node tools/Update-Overrides.mjs)`); process.exit(1); }
  add('overrides/' + o.path, bytes);
}
const list = ['# WinterBound ' + pack.version + ' server artifact list (kind, sha256, bytes or -, path)',
  `forge-installer\t${forge.sha256}\t-\t${forge.filename}`,
  ...mods.map(m => `mod-${m.delivery}\t${m.sha256}\t${m.bytes}\tmods/${m.filename}`),
  ...serverOverrides.map(o => `override\t${o.sha256}\t-\t${o.path}`)].join('\n') + '\n';
add('server-artifacts.tsv', list);
sortEntries(entries);
const zip = buildZip(entries);
const outArg = args.indexOf('--out');
const out = path.resolve(root, outArg >= 0 ? args[outArg + 1] : `dist/WinterBound-${pack.version}-server.zip`);
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, zip);

// Client/server comparison list for the whole lock: one line per artifact and override with both targets.
const cmp = ['kind\tpath\tsha256\tclient\tserver\tdelivery',
  ...lock.artifacts.map(a => `${a.kind}\t${a.kind === 'shaderpack' ? 'shaderpacks/' : 'mods/'}${a.filename}\t${a.sha256 || '-'}\t${a.targets.includes('client') ? 'yes' : 'no'}\t${a.targets.includes('server') ? (restricted(a) ? 'manual' : 'yes') : 'no'}\t${restricted(a) ? 'curseforge-app-or-manual' : 'manifest-reference'}`),
  ...lock.overrides.map(o => `override\t${o.path}\t${o.sha256}\t${o.targets.includes('client') ? 'yes' : 'no'}\t${o.targets.includes('server') ? 'yes' : 'no'}\toverride`)].join('\n') + '\n';
const cmpOut = out.replace(/-server\.zip$/, '-artifacts.tsv');
fs.writeFileSync(cmpOut, cmp);
console.log(JSON.stringify({
  bundle: path.relative(root, out), sha256: sha(zip), bytes: zip.length, comparison: path.relative(root, cmpOut),
  commit, dirty, ...manifest.counts
}, null, 1));
