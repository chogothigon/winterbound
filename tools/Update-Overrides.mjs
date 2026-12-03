// Refresh release-overrides.json hashes after editing authored files, and optionally add new entries.
// Usage: node tools/Update-Overrides.mjs [--add <path> --targets client,server --rights "<evidence>"] ... [--drop <path>] ...
// --drop removes an entry whose file was deliberately deleted; a missing file without --drop is still an error.
// Text files are normalized to LF with one trailing newline before hashing (mods rewrite configs with CRLF).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.join(root, 'release-overrides.json');
const overrides = JSON.parse(fs.readFileSync(file, 'utf8'));
const isText = p => /\.(toml|json|js|snbt|mcfunction|txt|cfg|properties|json5)$/i.test(p);
const normalize = p => {
  const full = path.join(root, p);
  if (isText(p)) fs.writeFileSync(full, fs.readFileSync(full, 'utf8').replace(/\r\n/g, '\n').replace(/\n+$/, '\n'));
  return crypto.createHash('sha256').update(fs.readFileSync(full)).digest('hex');
};
const args = process.argv.slice(2);
for (let i = 0; i < args.length; i++) {
  if (args[i] !== '--add') continue;
  const p = args[i + 1];
  const t = args.indexOf('--targets', i) === i + 2 ? args[i + 3].split(',') : ['client', 'server'];
  const r = args.indexOf('--rights', i) > i && args.indexOf('--rights', i) < (args.indexOf('--add', i + 1) > 0 ? args.indexOf('--add', i + 1) : 1e9) ? args[args.indexOf('--rights', i) + 1] : 'Original WinterBound authored content';
  if (!fs.existsSync(path.join(root, p))) throw Error('Missing file ' + p);
  overrides.files = overrides.files.filter(f => f.path !== p);
  overrides.files.push({ path: p, sha256: '', targets: t, authoredOrLicensed: true, rightsEvidence: r });
}
for (let i = 0; i < args.length; i++) if (args[i] === '--drop') overrides.files = overrides.files.filter(f => f.path !== args[i + 1]);
let changed = 0;
for (const f of overrides.files) {
  const h = normalize(f.path);
  if (h !== f.sha256) { f.sha256 = h; changed++; }
}
fs.writeFileSync(file, JSON.stringify(overrides, null, 2) + '\n');
console.log(`release-overrides.json: ${overrides.files.length} entries, ${changed} hash(es) updated.`);
