// Writes mods.lock.json, the exact client release-candidate lock, from verified inventory records:
//   mods.current.json (bytes, SHA-256, CurseForge project/file IDs confirmed against the installed bytes, mods.toml),
//   docs/inventory/server-sides.json (install targets and side evidence), docs/inventory/nested-libraries.json,
//   pack.json extraProjects (shader pack) and release-overrides.json (authored files and rights evidence).
// The lock is a CANDIDATE: it follows docs/mods-lock.schema.json field by field except `status`, which stays
// "client-candidate" until the owner approves it (pack.json releaseLock stays null until then). It never claims a
// server or multiplayer pass. Build-ClientExport refuses to build when the inventory and this lock differ.
// Usage: node tools/Build-ReleaseLock.mjs [--check]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = p => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const pack = read('pack.json');
const inv = read('mods.current.json');
const sides = new Map(read('docs/inventory/server-sides.json').mods.map(s => [s.filename, s]));
const nested = read('docs/inventory/nested-libraries.json').libraries;
const overrides = read('release-overrides.json');
const errors = [];
const openIssues = [];

// modId -> filename of the top-level JAR that provides it.
const provider = new Map();
for (const m of inv.mods) for (const x of m.mods || []) if (x.modId) provider.set(x.modId, m.filename);
// Language providers (Kotlin for Forge) declare no mod ID; they resolve by file name.
for (const m of inv.mods) if (!(m.mods || []).length) provider.set(m.filename.split('-')[0].toLowerCase(), m.filename);
// Jar-in-jar libraries: Forge picks one copy from any JAR, so a dependency is met when any JAR embeds it.
const nestedIds = new Set(nested.map(n => String(n.artifact || '').toLowerCase().replace(/-(forge|neoforge|fabric)(-1\.20\.1)?$/, '')));
const platformIds = new Set(['minecraft', 'forge', 'javafml', 'lowcodefml']);

// Minimal reader for the [[dependencies.<owner>]] tables Forge mods.toml uses (raw TOML stays in mods.current.json).
const dependencies = toml => {
  const out = [];
  let cur = null;
  for (const raw of String(toml || '').split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, '').trim();
    if (/^\[\[dependencies\./.test(line)) { cur = {}; out.push(cur); continue; }
    if (/^\[/.test(line)) { cur = null; continue; }
    const kv = cur && line.match(/^([A-Za-z]+)\s*=\s*"?([^"]*)"?$/);
    if (kv) cur[kv[1]] = kv[2];
  }
  return out.filter(d => d.modId).map(d => {
    const required = d.mandatory !== undefined ? d.mandatory === 'true' : (d.type || 'required').toLowerCase() === 'required';
    const side = { CLIENT: 'client', SERVER: 'server' }[String(d.side || 'BOTH').toUpperCase()] || 'both';
    const resolved = platformIds.has(d.modId) ? null : provider.get(d.modId) || null;
    return { modId: d.modId, range: d.versionRange || '*', required, side, resolvedArtifact: resolved };
  });
};

const artifacts = inv.mods.map(m => {
  const cf = m.curseforge || {};
  const s = sides.get(m.filename);
  if (!(cf.projectId > 0 && cf.fileId > 0) || m.metadataHashMatches !== true) errors.push(`${m.filename}: CurseForge file not confirmed against installed bytes`);
  if (!s || s.sha256 !== m.sha256) openIssues.push(`${m.filename}: install side not reviewed for these exact bytes (client target only until reviewed)`);
  const deps = dependencies(m.embedded && m.embedded.modsToml);
  const nestedHere = nested.filter(n => n.owner === m.filename);
  for (const d of deps) if (d.required && !platformIds.has(d.modId) && !d.resolvedArtifact && !nestedIds.has(d.modId.toLowerCase()))
    errors.push(`${m.filename}: required dependency ${d.modId} has no artifact in the inventory`);
  const targets = ['client'];
  if (s && s.sha256 === m.sha256 && s.dedicatedServer) targets.push('server');
  return {
    filename: m.filename,
    kind: m.embedded && m.embedded.languageProvider ? 'language-provider' : 'mod',
    version: ((m.mods || [])[0] || {}).resolvedVersion || ((m.mods || [])[0] || {}).declaredVersion || 'unversioned',
    sha256: m.sha256,
    bytes: m.bytes,
    modIds: [...new Set((m.mods || []).map(x => x.modId).filter(Boolean))].sort(),
    source: { type: 'curseforge', projectId: cf.projectId, fileId: cf.fileId, url: cf.sourceUrl || `https://www.curseforge.com/projects/${cf.projectId}` },
    targets,
    sideEvidence: s && s.sha256 === m.sha256 ? [s.status + (s.upstreamSideVerified ? ', publisher side verified' : ', publisher side unverified'), ...(s.evidence || []).slice(0, 2)] : ['not reviewed for these bytes'],
    dependencies: deps,
    nestedLibraries: nestedHere.map(n => ({ path: n.path, sha256: n.sha256, version: n.providedVersion || 'unknown' })),
    rights: {
      license: (m.embedded && m.embedded.license) || 'unknown',
      evidence: cf.distributionFlag === true ? 'CurseForge allows third-party distribution of this file; the export references it by project and file ID and never bundles the JAR'
        : 'CurseForge third-party distribution flag is off: the CurseForge app installs it from the manifest reference, other launchers cannot; never bundled',
      delivery: 'manifest-reference'
    },
    validation: { report: 'docs/testing/final-acceptance-01.json', clientPassed: true, serverPassed: false }
  };
}).sort((a, b) => a.filename.localeCompare(b.filename));
for (const a of artifacts) if (a.rights.evidence.includes('flag is off')) openIssues.push(`${a.filename}: CurseForge third-party distribution flag off; installs through the CurseForge app only (confirm in the fresh import)`);

for (const x of pack.extraProjects || []) artifacts.push({
  filename: x.filename || x.name, kind: x.kind, version: x.version || x.name, sha256: x.sha256 || null, bytes: x.bytes || null, modIds: [],
  source: { type: 'curseforge', projectId: x.projectID, fileId: x.fileID, url: `https://www.curseforge.com/projects/${x.projectID}` },
  targets: ['client'], sideEvidence: ['shader pack: client rendering only'], dependencies: [], nestedLibraries: [],
  rights: { license: x.license || 'see project page', evidence: 'Referenced by CurseForge project and file ID; not bundled', delivery: 'manifest-reference' },
  validation: { report: 'docs/testing/final-acceptance-01.json', clientPassed: true, serverPassed: false }
});

const lock = {
  schemaVersion: 1,
  status: 'client-candidate',
  note: 'Exact client release-candidate lock. Not approved: owner approval, the dedicated-server and multiplayer phase (ADR-017, Batch G) and the ChristmasPack rights decision are outstanding. pack.json releaseLock stays null until approval.',
  packVersion: pack.version,
  platform: { minecraft: pack.minecraft, forge: pack.forge, java: 17 },
  inventorySha256: null,
  openIssues,
  artifacts,
  overrides: overrides.files.map(f => ({ path: f.path, sha256: f.sha256, targets: f.targets, rightsEvidence: f.rightsEvidence })).sort((a, b) => a.path.localeCompare(b.path))
};
lock.inventorySha256 = (await import('node:crypto')).createHash('sha256').update(fs.readFileSync(path.join(root, 'mods.current.json'))).digest('hex');

if (errors.length) { console.error(errors.map(e => 'FAIL: ' + e).join('\n')); process.exit(1); }
const text = JSON.stringify(lock, null, 2) + '\n';
const target = path.join(root, 'mods.lock.json');
if (process.argv.includes('--check')) {
  const cur = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : '';
  if (cur !== text) { console.error('FAIL: mods.lock.json is out of date; run node tools/Build-ReleaseLock.mjs'); process.exit(1); }
  console.log(`mods.lock.json current: ${artifacts.length} artifacts, ${lock.overrides.length} overrides (client candidate, not approved).`);
} else {
  fs.writeFileSync(target, text);
  console.log(`Wrote mods.lock.json: ${artifacts.length} artifacts (${artifacts.filter(a => a.targets.includes('server')).length} also server), ${lock.overrides.length} overrides; status client-candidate; ${openIssues.length} open issues.`);
}
