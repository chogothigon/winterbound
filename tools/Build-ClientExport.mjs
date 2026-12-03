// Builds a CurseForge client export ZIP (experimental, not a release) from the repository's records:
//   manifest.json  - every JAR in mods.current.json as a CurseForge project/file reference (no JARs bundled)
//   modlist.html   - human-readable list
//   overrides/     - only release-overrides.json entries that target the client (reviewed, hash-checked files)
// The archive is byte-reproducible: sorted entries, fixed timestamps, no extra fields.
// Usage: node tools/Build-ClientExport.mjs [--out dist/WinterBound-<version>.zip]
// Known limits (docs/PACKAGING.md): inherited configuration that was never reviewed is not included, so mods start
// from their own defaults there; ChristmasPack is not redistributed until its rights are settled.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = p => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const pack = read('pack.json');
const inventory = read('mods.current.json');
const overrides = read('release-overrides.json');
const outArg = process.argv.indexOf('--out');
const out = path.resolve(root, outArg > 0 ? process.argv[outArg + 1] : `dist/WinterBound-${pack.version}.zip`);

const errors = [];
// 0.10 final: the export must equal the exact candidate lock (tools/Build-ReleaseLock.mjs): same JARs, bytes, CurseForge
// files, shader pack and override hashes. An approved lock (pack.json releaseLock) will replace the candidate later.
const lockPath = path.join(root, pack.releaseLock || 'mods.lock.json');
if (!fs.existsSync(lockPath)) errors.push('mods.lock.json missing: run node tools/Build-ReleaseLock.mjs');
else {
  const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
  const key = a => `${a.filename}|${a.sha256}|${a.source.projectId}|${a.source.fileId}`;
  const want = new Set(lock.artifacts.filter(a => a.kind !== 'shaderpack').map(key));
  const have = new Set(inventory.mods.map(m => `${m.filename}|${m.sha256}|${(m.curseforge || {}).projectId}|${(m.curseforge || {}).fileId}`));
  for (const k of have) if (!want.has(k)) errors.push(`not in lock: ${k.split('|')[0]}`);
  for (const k of want) if (!have.has(k)) errors.push(`in lock but not in inventory: ${k.split('|')[0]}`);
  for (const x of pack.extraProjects || []) if (!lock.artifacts.some(a => a.source.projectId === x.projectID && a.source.fileId === x.fileID)) errors.push(`shader pack ${x.name} not in lock`);
  const lockOv = new Map(lock.overrides.map(o => [o.path, o.sha256]));
  for (const f of overrides.files) if (lockOv.get(f.path) !== f.sha256) errors.push(`override not in lock or hash differs: ${f.path}`);
  if (lockOv.size !== overrides.files.length) errors.push('lock lists overrides that release-overrides.json does not');
  if (lock.packVersion !== pack.version) errors.push(`lock is for ${lock.packVersion}, pack is ${pack.version}`);
}
if (!(pack.recommendedRamMb >= 4096)) errors.push('pack.json: recommendedRamMb missing (CurseForge would fall back to the launcher default, 4 GB on a stock install)');
const files = inventory.mods.map(m => {
  const cf = m.curseforge || {};
  if (!(cf.projectId > 0 && cf.fileId > 0)) errors.push(`${m.filename}: no CurseForge project/file id`);
  if (m.metadataHashMatches !== true) errors.push(`${m.filename}: CurseForge file hash not confirmed against the installed bytes`);
  return { projectID: cf.projectId, fileID: cf.fileId, required: true, name: cf.name || m.filename };
}).sort((a, b) => a.projectID - b.projectID);
// Non-mod CurseForge projects (shader packs) the launcher installs alongside the mods; pack.json extraProjects.
for (const x of pack.extraProjects || []) {
  if (!(x.projectID > 0 && x.fileID > 0) || x.kind !== 'shaderpack') errors.push(`pack.json extraProjects: invalid entry ${x.name}`);
  files.push({ projectID: x.projectID, fileID: x.fileID, required: true, name: x.name });
}
const seen = new Set();
for (const f of files) { if (seen.has(f.projectID)) errors.push(`duplicate project ${f.projectID}`); seen.add(f.projectID); }

const entries = [];
for (const f of overrides.files) {
  if (!f.targets.includes('client')) continue;
  const full = path.join(root, f.path);
  if (!fs.existsSync(full)) { errors.push(`missing override ${f.path}`); continue; }
  const bytes = fs.readFileSync(full);
  if (crypto.createHash('sha256').update(bytes).digest('hex') !== f.sha256) errors.push(`override hash differs: ${f.path} (run tools/Update-Overrides.mjs)`);
  entries.push({ name: 'overrides/' + f.path, data: bytes });
}
if (errors.length) { console.error(errors.map(e => 'FAIL: ' + e).join('\n')); process.exit(1); }

const manifest = {
  minecraft: { version: pack.minecraft, modLoaders: [{ id: `forge-${pack.forge}`, primary: true }], recommendedRam: pack.recommendedRamMb },
  manifestType: 'minecraftModpack', manifestVersion: 1, name: pack.name, version: pack.version, author: 'WinterBound',
  files: files.map(({ projectID, fileID, required }) => ({ projectID, fileID, required })), overrides: 'overrides'
};
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const modlist = '<ul>\n' + files.map(f => `<li><a href="https://www.curseforge.com/projects/${f.projectID}">${esc(f.name)}</a></li>`).join('\n') + '\n</ul>\n';
entries.push({ name: 'manifest.json', data: Buffer.from(JSON.stringify(manifest, null, 2) + '\n') });
entries.push({ name: 'modlist.html', data: Buffer.from(modlist) });
entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));

// Minimal ZIP writer (deflate, DOS time 1980-01-01 00:00).
const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = buf => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const parts = [], central = [];
let offset = 0;
for (const e of entries) {
  const name = Buffer.from(e.name, 'utf8');
  const comp = zlib.deflateRawSync(e.data, { level: 9 });
  const crc = crc32(e.data);
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(0x0800, 6); local.writeUInt16LE(8, 8);
  local.writeUInt16LE(0, 10); local.writeUInt16LE(0x21, 12); local.writeUInt32LE(crc, 14);
  local.writeUInt32LE(comp.length, 18); local.writeUInt32LE(e.data.length, 22); local.writeUInt16LE(name.length, 26); local.writeUInt16LE(0, 28);
  parts.push(local, name, comp);
  const c = Buffer.alloc(46);
  c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(0x0800, 8); c.writeUInt16LE(8, 10);
  c.writeUInt16LE(0, 12); c.writeUInt16LE(0x21, 14); c.writeUInt32LE(crc, 16); c.writeUInt32LE(comp.length, 20); c.writeUInt32LE(e.data.length, 24);
  c.writeUInt16LE(name.length, 28); c.writeUInt32LE(offset, 42);
  central.push(c, name);
  offset += 30 + name.length + comp.length;
}
const cdSize = central.reduce((s, b) => s + b.length, 0);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10);
end.writeUInt32LE(cdSize, 12); end.writeUInt32LE(offset, 16);
fs.mkdirSync(path.dirname(out), { recursive: true });
const zip = Buffer.concat([...parts, ...central, end]);
fs.writeFileSync(out, zip);
console.log(`Wrote ${path.relative(root, out)}: ${files.length} mod references, ${entries.length - 2} override files, ${zip.length} bytes, sha256 ${crypto.createHash('sha256').update(zip).digest('hex')}`);
