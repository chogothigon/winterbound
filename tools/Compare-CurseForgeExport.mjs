// Compare a modpack ZIP (the CurseForge app's own export, or any client export) with the exact candidate lock.
// Reports manifest file references missing from or extra to the lock, Minecraft/Forge differences, and override files
// that are missing, extra or different by SHA-256. Never modifies the ZIP: differences are fixed in the profile and
// re-exported, because CurseForge moderation expects the app-generated manifest unchanged.
// Usage: node tools/Compare-CurseForgeExport.mjs <export.zip> [--json]
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = process.argv[2];
if (!file) { console.error('usage: node tools/Compare-CurseForgeExport.mjs <export.zip> [--json]'); process.exit(2); }
const pack = JSON.parse(fs.readFileSync(path.join(root, 'pack.json'), 'utf8'));
const lock = JSON.parse(fs.readFileSync(path.join(root, pack.releaseLock || 'mods.lock.json'), 'utf8'));
const buf = fs.readFileSync(file);

// Minimal ZIP reader: central directory, stored or deflated entries.
const eocd = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
if (eocd < 0) throw Error('not a ZIP file');
const count = buf.readUInt16LE(eocd + 10);
let p = buf.readUInt32LE(eocd + 16);
const entries = new Map();
for (let i = 0; i < count; i++) {
  const method = buf.readUInt16LE(p + 10), csize = buf.readUInt32LE(p + 20), nlen = buf.readUInt16LE(p + 28);
  const xlen = buf.readUInt16LE(p + 30), clen = buf.readUInt16LE(p + 32), off = buf.readUInt32LE(p + 42);
  const name = buf.toString('utf8', p + 46, p + 46 + nlen);
  p += 46 + nlen + xlen + clen;
  if (name.endsWith('/')) continue;
  const data0 = off + 30 + buf.readUInt16LE(off + 26) + buf.readUInt16LE(off + 28);
  const raw = buf.subarray(data0, data0 + csize);
  entries.set(name, () => method === 0 ? raw : zlib.inflateRawSync(raw));
}
const get = n => { const f = entries.get(n); if (!f) throw Error(`${n} not in ZIP`); return f(); };
const manifest = JSON.parse(get('manifest.json').toString('utf8'));
const out = { zip: path.basename(file), sha256: crypto.createHash('sha256').update(buf).digest('hex'), problems: [], notes: [] };

if (manifest.minecraft?.version !== pack.minecraft) out.problems.push(`Minecraft ${manifest.minecraft?.version} (lock ${pack.minecraft})`);
const loader = (manifest.minecraft?.modLoaders || []).find(l => l.primary)?.id;
if (loader !== `forge-${pack.forge}`) out.problems.push(`loader ${loader} (lock forge-${pack.forge})`);
if (manifest.version !== pack.version) out.notes.push(`manifest version ${manifest.version}, pack.json ${pack.version}`);

const key = (pid, fid) => `${pid}/${fid}`;
const want = new Map(lock.artifacts.filter(a => a.targets.includes('client')).map(a => [key(a.source.projectId, a.source.fileId), a.filename]));
const have = new Set((manifest.files || []).map(f => key(f.projectID, f.fileID)));
for (const [k, name] of want) if (!have.has(k)) out.problems.push(`missing file reference ${k} (${name})`);
for (const k of have) if (!want.has(k)) out.problems.push(`extra file reference ${k} (not in the lock)`);
for (const f of manifest.files || []) if (f.required === false) out.problems.push(`reference ${key(f.projectID, f.fileID)} is optional`);

const ov = (manifest.overrides || 'overrides') + '/';
const lockOv = new Map(lock.overrides.filter(o => o.targets.includes('client')).map(o => [o.path, o.sha256]));
const zipOv = [...entries.keys()].filter(n => n.startsWith(ov)).map(n => n.slice(ov.length));
const normalize = (n, b) => /\.(toml|json|js|snbt|mcfunction|txt|cfg|properties|json5)$/i.test(n)
  ? Buffer.from(b.toString('utf8').replace(/\r\n/g, '\n').replace(/\n+$/, '\n')) : b;
for (const [p2, h] of lockOv) {
  if (!entries.has(ov + p2)) { out.problems.push(`override missing: ${p2}`); continue; }
  const got = crypto.createHash('sha256').update(normalize(p2, get(ov + p2))).digest('hex');
  if (got !== h) out.problems.push(`override differs: ${p2}`);
}
for (const n of zipOv) if (!lockOv.has(n)) {
  if (/\.(jar|zip)$/i.test(n)) out.problems.push(`binary artifact in overrides (not allowed without review): ${n}`);
  else out.notes.push(`extra override (review: launcher-generated or unreviewed): ${n}`);
}
if (process.argv.includes('--json')) console.log(JSON.stringify(out, null, 2));
else {
  console.log(`${out.zip} sha256 ${out.sha256}`);
  console.log(`references ${have.size}/${want.size}, overrides ${zipOv.length} in ZIP / ${lockOv.size} in lock`);
  for (const n of out.notes) console.log('note: ' + n);
  for (const x of out.problems) console.log('DIFF: ' + x);
  console.log(out.problems.length ? `${out.problems.length} difference(s) from the lock` : 'matches the lock');
}
process.exit(out.problems.length ? 1 : 0);
