// Node port of Update-Inventory.ps1 (same outputs) for machines without PowerShell 7.
// Refreshes mods.current.json, current-mods.csv, assets.json and current-reconciliation.json from local bytes.
// Read-only toward mods/, resourcepacks/ and shaderpacks/. Node 22+, no packages.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = p => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8').replace(/^﻿/, ''));
const meta = read('minecraftinstance.json');
const manifest = read('manifest.json');
const additions = read('docs/inventory/additions.json').mods;
const removed = read('docs/inventory/removals.json').mods;
const curation = read('docs/inventory/curation.json').mods;
const sideReviews = read('docs/inventory/server-sides.json').mods;
const out = path.join(root, 'docs/inventory');
const hash = (alg, buf) => crypto.createHash(alg).update(buf).digest('hex');

function openZip(buf) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw Error('Not a zip');
  let count = buf.readUInt16LE(eocd + 10), offset = buf.readUInt32LE(eocd + 16);
  const entries = new Map();
  for (let i = 0, p = offset; i < count; i++) {
    const method = buf.readUInt16LE(p + 10), csize = buf.readUInt32LE(p + 20);
    const nlen = buf.readUInt16LE(p + 28), xlen = buf.readUInt16LE(p + 30), clen = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    entries.set(buf.toString('utf8', p + 46, p + 46 + nlen), { method, csize, local });
    p += 46 + nlen + xlen + clen;
  }
  return {
    has: name => entries.has(name),
    text(name) {
      const e = entries.get(name);
      if (!e) return null;
      const start = e.local + 30 + buf.readUInt16LE(e.local + 26) + buf.readUInt16LE(e.local + 28);
      const raw = buf.subarray(start, start + e.csize);
      const data = e.method === 0 ? raw : zlib.inflateRawSync(raw);
      return data.toString('utf8').replace(/^﻿/, '');
    }
  };
}
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function matchValue(text, key, inline = false) {
  if (text == null) return null;
  const prefix = inline ? '(?:^|[,{])\\s*' : '^\\s*';
  const m = new RegExp(prefix + esc(key) + '\\s*=\\s*(?:"((?:\\\\.|[^"\\\\\\r\\n])*)"|\'([^\'\\r\\n]*)\')', inline ? '' : 'm').exec(text);
  return m ? (m[1] !== undefined ? m[1] : m[2]) : null;
}

const files = fs.readdirSync(path.join(root, 'mods'), { withFileTypes: true })
  .filter(f => f.isFile() && f.name.toLowerCase().endsWith('.jar')).map(f => f.name)
  .sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase(), 'en'));
const mods = files.map(name => {
  const matches = meta.installedAddons.filter(a => a.installedFile?.fileName === name || a.fileNameOnDisk === name);
  if (matches.length > 1) throw Error('Ambiguous CurseForge match for ' + name);
  let addon = matches[0] || null;
  const addMatches = additions.filter(a => a.filename === name);
  if (addMatches.length > 1) throw Error('Ambiguous additional source: ' + name);
  const addition = addMatches[0] || null;
  const reviewed = curation.find(m => m.filename === name);
  const targetReview = sideReviews.find(m => m.filename === name);
  if (!addon && addition) addon = {
    addonID: addition.projectId, name: addition.name, webSiteURL: addition.sourceUrl, allowModDistribution: null,
    installedFile: { id: addition.fileId, downloadUrl: addition.downloadUrl, gameVersion: ['1.20.1', 'Forge'], dependencies: [], hashes: [{ type: 1, value: addition.sha1 }] }
  };
  const buf = fs.readFileSync(path.join(root, 'mods', name));
  const zip = openZip(buf);
  const toml = zip.text('META-INF/mods.toml');
  const mf = zip.text('META-INF/MANIFEST.MF');
  const nested = zip.text('META-INF/jarjar/metadata.json');
  let entries = [...String(toml ?? '').matchAll(/^\s*\[\[mods\]\]([\s\S]*?)(?=^\s*\[|(?![\s\S]))/gm)].map(m => {
    const body = m[1];
    const version = matchValue(body, 'version');
    let resolved = version;
    if (version === '${file.jarVersion}') { const vm = /^Implementation-Version: (.+)/m.exec(String(mf ?? '')); resolved = vm ? vm[1].trim() : null; }
    return { modId: matchValue(body, 'modId'), displayName: matchValue(body, 'displayName'), declaredVersion: version, resolvedVersion: resolved };
  });
  if (!entries.length && toml && /^mods\s*=\s*\[/im.test(toml)) {
    entries = [...toml.matchAll(/^\s*\{\s*modId\s*=.*$/gim)].map(m => {
      const version = matchValue(m[0], 'version', true);
      return { modId: matchValue(m[0], 'modId', true), displayName: matchValue(m[0], 'displayName', true), declaredVersion: version, resolvedVersion: version };
    });
  }
  const sha1 = hash('sha1', buf), sha256 = hash('sha256', buf);
  if (targetReview && targetReview.sha256 !== sha256) throw Error('Side review targets different bytes: ' + name);
  if (addition && sha256 !== addition.sha256) throw Error('New artifact differs from reviewed download pin: ' + name);
  const expected = (addon?.installedFile?.hashes || []).filter(h => h.type === 1).map(h => h.value);
  return {
    filename: name, bytes: buf.length, sha256, sha1,
    metadataSha1: expected.length ? expected[0] : null,
    metadataHashMatches: expected.length ? sha1 === expected[0] : null,
    mods: entries,
    additionalSource: addition,
    curseforge: addon ? {
      projectId: addon.addonID, fileId: addon.installedFile.id, name: addon.name,
      sourceUrl: addon.webSiteURL, downloadUrl: addon.installedFile.downloadUrl,
      versionLabels: [...(addon.installedFile.gameVersion || [])], dependencies: [...(addon.installedFile.dependencies || [])],
      manifestEntryPresent: manifest.files.some(f => f.projectID === addon.addonID && f.fileID === addon.installedFile.id),
      distributionFlag: addon.allowModDistribution
    } : null,
    embedded: {
      license: matchValue(toml, 'license'), modLoader: matchValue(toml, 'modLoader'), loaderVersion: matchValue(toml, 'loaderVersion'),
      modsToml: toml, jarjarMetadata: nested, languageProvider: zip.has('META-INF/services/net.minecraftforge.forgespi.language.IModLanguageProvider')
    },
    installSide: targetReview ? {
      client: targetReview.clientDistribution, server: targetReview.dedicatedServer, remoteClientRequired: targetReview.remoteClientRequired,
      status: targetReview.status, upstreamSideVerified: targetReview.upstreamSideVerified, evidence: targetReview.evidence, serverBootEvidence: targetReview.serverBootEvidence
    } : addition ? addition.installSide : reviewed ? {
      client: true, server: reviewed.installationSide.serverDistribution, status: reviewed.installationSide.status, evidence: reviewed.installationSide.evidence
    } : { client: null, server: null, status: 'unreviewed', evidence: [] },
    review: {
      status: addition ? 'candidate' : 'inherited',
      decision: addition ? addition.decision : reviewed ? reviewed.decision : 'TEST',
      redistribution: addition ? 'reference-only' : 'unreviewed',
      runtimeTested: Boolean(addition?.clientTestEvidence),
      runtimeScope: addition?.clientTestEvidence ? 'integrated-client' : 'none',
      testEvidence: addition?.clientTestEvidence ?? null
    }
  };
});
const old = read('mods.current.json');
const inventory = {
  schemaVersion: 1, status: 'candidate-not-approved',
  platform: { minecraft: meta.gameVersion, forge: meta.baseModLoader.forgeVersion, java: 17 },
  provenance: old.provenance, extractionLimits: old.extractionLimits, mods
};
fs.writeFileSync(path.join(root, 'mods.current.json'), JSON.stringify(inventory, null, 2) + '\n');
const csv = v => '"' + (v == null ? '' : typeof v === 'boolean' ? (v ? 'True' : 'False') : String(v)).replace(/"/g, '""') + '"';
const rows = [['filename', 'modIds', 'versions', 'name', 'projectId', 'fileId', 'sha256', 'metadataHashMatches', 'sideReview'].map(csv).join(',')];
for (const m of mods) rows.push([m.filename, m.mods.map(x => x.modId).join(';'), m.mods.map(x => x.resolvedVersion).join(';'), m.curseforge?.name, m.curseforge?.projectId, m.curseforge?.fileId, m.sha256, m.metadataHashMatches, m.installSide.status].map(csv).join(','));
fs.writeFileSync(path.join(out, 'current-mods.csv'), rows.join('\r\n') + '\r\n');
const assets = [];
for (const folder of ['resourcepacks', 'shaderpacks']) {
  for (const f of fs.readdirSync(path.join(root, folder), { withFileTypes: true }).filter(f => f.isFile()).map(f => f.name).sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase(), 'en'))) {
    const addon = meta.installedAddons.find(a => a.installedFile?.fileName === f);
    assets.push({ path: `${folder}/${f}`, bytes: fs.statSync(path.join(root, folder, f)).size, sha256: hash('sha256', fs.readFileSync(path.join(root, folder, f))), projectId: addon?.addonID ?? null, fileId: addon?.installedFile.id ?? null, sourceUrl: addon?.webSiteURL ?? null, redistribution: 'unreviewed' });
  }
}
fs.writeFileSync(path.join(out, 'assets.json'), JSON.stringify(assets, null, 2) + '\n');
const names = new Set(mods.map(m => m.filename)), removedNames = new Set(removed.map(m => m.filename));
const unmatched = meta.installedAddons.filter(a => a.installedFile?.fileName?.endsWith('.jar') && !names.has(a.installedFile.fileName) && !removedNames.has(a.installedFile.fileName))
  .map(a => ({ name: a.name, filename: a.installedFile.fileName, projectId: a.addonID, fileId: a.installedFile.id }));
fs.writeFileSync(path.join(out, 'current-reconciliation.json'), JSON.stringify({
  jarCount: mods.length, addonRecords: meta.installedAddons.length, registeredAdditions: additions.length,
  unmatchedJars: mods.filter(m => !m.curseforge).map(m => m.filename), hashMismatches: mods.filter(m => m.metadataHashMatches === false).map(m => m.filename), missingAddonJars: unmatched
}, null, 2) + '\n');
console.log(`Inventoried ${mods.length} JARs and ${assets.length} asset archives; release compatibility remains unapproved.`);
