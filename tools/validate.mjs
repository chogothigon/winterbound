#!/usr/bin/env node
// Node 22+, no third-party dependencies. Static validation is not a launch test.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { nestedConsts } from './lib/rhino-scope.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const check = (ok, message) => { if (!ok) errors.push(message); };
const read = p => fs.readFileSync(path.join(root, p), 'utf8').replace(/^\uFEFF/, '');
const json = p => JSON.parse(read(p));
const hash = (p, algorithm = 'sha256') => crypto.createHash(algorithm).update(fs.readFileSync(path.join(root, p))).digest('hex');
// Mods re-save authored text configs with CRLF and an extra trailing newline on every launch; compare normalized text.
const textHash = p => /\.(toml|json|js|snbt|mcfunction|txt|cfg|properties)$/i.test(p)
  ? crypto.createHash('sha256').update(fs.readFileSync(path.join(root, p), 'utf8').replace(/\r\n/g, '\n').replace(/\n+$/, '\n')).digest('hex')
  : hash(p);
const safePath = p => typeof p === 'string' && !p.includes('\\') && !p.includes(':') && !p.startsWith('/') && !p.split('/').some(x => x === '..' || x === '.' || x === '');

try {
  const pack = json('pack.json');
  const originalInventory = json('mods.observed.json');
  const inventory = json(pack.currentInventory || pack.observedInventory);
  const changes = json('docs/inventory/development-changes.json');
  const additions = json('docs/inventory/additions.json');
  const removals = json('docs/inventory/removals.json');
  const curation = json('docs/inventory/curation.json');
  const overrides = json('release-overrides.json');
  json('docs/mods-lock.schema.json');
  json('docs/inventory/assets.json');
  const reconciliation = json('docs/inventory/current-reconciliation.json');
  check(pack.minecraft === '1.20.1' && pack.forge === '47.4.6' && pack.java === 17, 'Platform changed: update decisions and validator together.');
  check(pack.releaseLock === null && ['winter-candidate-runtime-pending','winter-client-server-candidate-open-issues','alpha5-client-candidate-runtime-pending','alpha5-client-candidate-open-issues','rebuilding-north-client-candidate-open-issues','longest-night-client-candidate-open-issues','christmas-reborn-static-candidate-longest-night-acceptance-open','christmas-edition-static-candidate-client-acceptance-blocked','northern-chronicle-slice-static-validated','northern-chronicle-final-static-validated','northern-chronicle-client-candidate-rc1','northern-chronicle-client-candidate-rc2','northern-chronicle-client-candidate-rc3','northern-chronicle-client-candidate-rc4','private-beta-1-candidate','private-beta-2-candidate'].includes(pack.status), 'This checkpoint validator does not certify a release lock.');
  check(originalInventory.status === 'observed-not-approved' && inventory.status === 'candidate-not-approved', 'Original and candidate inventories must not be presented as approved release locks.');
  check(additions.mods.length > 0 && new Set(additions.mods.map(m=>m.filename)).size === additions.mods.length && inventory.mods.length === originalInventory.mods.length + additions.mods.length - removals.mods.length, 'Current list differs from recorded additions/removals.');
  check(curation.mods.length === originalInventory.mods.length && new Set(curation.mods.map(m=>m.filename)).size === originalInventory.mods.length, 'Every original JAR requires exactly one curation decision.');
  const removedNames = new Set(removals.mods.map(m=>m.filename));
  check(removedNames.size === removals.mods.length, 'Duplicate removal records.');
  for (const removed of removals.mods) {
    check(originalInventory.mods.some(m=>m.filename===removed.filename && m.sha256===removed.sha256), `Removal not tied to original bytes: ${removed.filename}`);
    check(curation.mods.some(m=>m.filename===removed.filename && m.decision==='REMOVE' && m.requiredBy.length===0), `Removal lacks a reviewed dependency-safe decision: ${removed.filename}`);
    check(!inventory.mods.some(m=>m.filename===removed.filename), `Quarantined JAR still active: ${removed.filename}`);
  }
  for (const old of originalInventory.mods) if(!removedNames.has(old.filename)) check(inventory.mods.some(m => m.filename === old.filename && m.sha256 === old.sha256), `Inherited mod changed outside the recorded batch: ${old.filename}`);
  for (const m of additions.mods) {
    check(inventory.mods.some(x => x.filename === m.filename && x.sha256 === m.sha256), `Addition inventory differs: ${m.filename}`);
    check(/^[a-f0-9]{64}$/.test(m.sha256) && ['metadata-reviewed-client-smoke-passed','metadata-reviewed-runtime-pending'].includes(m.installSide.status) && ['m2-framework-01','m2-engineering-01','m2-winter-01','m5-arsenal-01','m5-arsenal-02','m5-magic-01','m5-magic-02','m4-economy-01','m4-skills-01'].includes(m.batch), `Addition pin/side/batch review missing: ${m.filename}`);
    check((m.installSide.status==='metadata-reviewed-client-smoke-passed') === Boolean(m.clientTestEvidence), `Addition runtime status and evidence disagree: ${m.filename}`);
  }
  check(inventory.platform.minecraft === pack.minecraft && inventory.platform.forge === pack.forge && inventory.platform.java === pack.java, 'Platform differs between pack and inventory.');
  check(inventory.mods.length > 0, 'Inventory is empty.');
  check(new Set(inventory.mods.map(m => m.filename.toLowerCase())).size === inventory.mods.length, 'Duplicate JAR filenames.');
  for (const m of inventory.mods) {
    check(safePath(m.filename) && !m.filename.includes('/') && m.filename.endsWith('.jar'), `Unsafe JAR filename: ${m.filename}`);
    check(/^[a-f0-9]{64}$/.test(m.sha256) && /^[a-f0-9]{40}$/.test(m.sha1), `Invalid hash: ${m.filename}`);
    check(m.bytes > 0, `Empty JAR: ${m.filename}`);
    check(Number.isInteger(m.curseforge?.projectId) && Number.isInteger(m.curseforge?.fileId), `Missing source IDs: ${m.filename}`);
    check(m.metadataHashMatches === true, `Missing/mismatched CurseForge SHA-1: ${m.filename}`);
    check(['unreviewed','metadata-reviewed-client-smoke-passed','metadata-reviewed-runtime-pending','publisher-metadata-candidate','unresolved','reviewed-install-targets'].includes(m.installSide.status), `Unknown side review state: ${m.filename}`);
    if(m.review.runtimeTested) {
      const evidence=m.review.testEvidence;
      check(m.review.runtimeScope==='integrated-client' && safePath(evidence) && /^docs\/testing\/[a-z0-9-]+\.json$/.test(evidence), `Runtime claim needs scoped evidence: ${m.filename}`);
      if(safePath(evidence) && fs.existsSync(path.join(root,evidence))) {
        const report=json(evidence);
        check(['passed-client-smoke-tests','passed-limited-client-regression-open-issues'].includes(report.result) && (report.artifactPins?.some(p=>p.filename===m.filename && p.sha256===m.sha256) || evidence==='docs/testing/framework-01.json'), `Runtime report lacks passing evidence for exact artifact: ${m.filename}`);
      } else check(false,`Missing runtime report: ${m.filename}`);
    }
  }
  check(reconciliation.jarCount === inventory.mods.length && reconciliation.hashMismatches.length === 0 && reconciliation.unmatchedJars.length === 0 && reconciliation.missingAddonJars.length === 0, 'Inventory reconciliation has unresolved file/hash discrepancies.');
  for (const f of overrides.files) {
    check(safePath(f.path), `Unsafe override path: ${f.path}`);
    check(f.authoredOrLicensed === true && Array.isArray(f.targets) && f.targets.length > 0, `Override needs rights and side review: ${f.path}`);
    if (safePath(f.path)) check(fs.existsSync(path.join(root, f.path)) && (hash(f.path) === f.sha256 || textHash(f.path) === f.sha256), `Override hash differs: ${f.path}`);
  }
  const gitFiles = [...new Set([
    ...execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' }).split('\0'),
    ...execFileSync('git', ['ls-files', '--others', '--exclude-standard', '-z'], { cwd: root, encoding: 'utf8' }).split('\0')
  ].filter(Boolean))];
  const allowed = /^(?:AGENTS\.md|README\.md|CHANGELOG\.md|\.gitignore|\.gitattributes|pack\.json|mods\.(?:observed|current|lock)\.json|release-overrides\.json|config\/ftbquests\/quests\/(?:chapters\/[a-z]_[a-z_]+\.snbt|chapter_groups\.snbt|data\.snbt)|config\/defaultoptions\/(?:keybindings|options)\.txt|defaultconfigs\/(?:tacz-server|irons_spellbooks-server)\.toml|(?:docs|design|branding|tools|server|wiki|questbook|\.github|kubejs|resourcepacks\/winterbound_title|config\/winterbound|config\/sereneseasons|config\/coldsweat)\/|config\/lightmanscurrency-(?:common|server)\.txt|config\/lightmanscurrency\/SeasonalEvents\.json|config\/simplyswords\/loot\.toml|config\/(?:tacz-common\.toml|takesapillage-common\.toml|snowy-common\.toml|snowyspirit-common\.toml|snowrealmagic-common\.yaml|dynamictrees-common\.toml|christmas_festivity_common\.toml|tips\.json|blue_skies-client\.toml|mca\.json|fancymenu\/options\.txt|sodiumextras-client\.toml|oculus\.properties|sidebar_buttons\.json|inventoryhud-client\.toml))/;
  const privatePath = /(?:^|\/)(?:minecraftinstance\.json|servers\.dat(?:_old)?|usercache\.json|usernamecache\.json|\.env(?:\..*)?|.*\.(?:jar|zip|pem|key|log))$/i;
  const secret = /(?:-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9]{30,}|AKIA[0-9A-Z]{16}|(?:accessToken|refreshToken|clientToken)\s*["']?\s*[:=]\s*["'][^"']{12,})/;
  for (const p of gitFiles) {
    check(allowed.test(p) && !privatePath.test(p), `Unexpected/private file eligible for Git: ${p}`);
    const full = path.join(root, p);
    if (fs.existsSync(full) && fs.statSync(full).isFile()) {
      check(fs.statSync(full).size < 8 * 1024 * 1024, `Large source file needs explicit review: ${p}`);
      check(!secret.test(fs.readFileSync(full, 'utf8')), `Potential credential in source: ${p}`);
    }
  }
  // Questbook source: IDs, dependencies, cycles, items, layout and scope (tools/Build-Questbook.mjs --check).
  try { console.log(execFileSync(process.execPath, [path.join(root, 'tools/Build-Questbook.mjs'), '--check'], { cwd: root, encoding: 'utf8' }).trim()); }
  catch (e) { errors.push('Questbook source check failed: ' + String(e.stdout || e.message).trim()); }
  // Generated skill trees and original item textures must match their source generators.
  for (const tool of ['tools/Build-Skills.mjs', 'tools/Build-Textures.mjs', 'tools/Build-Branding.mjs']) {
    try { console.log(execFileSync(process.execPath, [path.join(root, tool), '--check'], { cwd: root, encoding: 'utf8' }).trim()); }
    catch (e) { errors.push(`${tool} --check failed: ` + String(e.stderr || e.stdout || e.message).trim()); }
  }
  // KubeJS 6 runs scripts in Rhino, which rejects shorthand object properties ({ a, b: 1 }) at load time (RC2 finding:
  // 12_deepening_winter.js silently failed to load). Flag a bare name next to a key: value pair in one object literal.
  {
    const topParts = body => { const out = []; let depth = 0, cur = ''; for (const ch of body) { if ('([{'.includes(ch)) depth++; if (')]}'.includes(ch)) depth--; if (ch === ',' && depth === 0) { out.push(cur); cur = '' } else cur += ch } out.push(cur); return out };
    for (const dir of ['kubejs/server_scripts', 'kubejs/startup_scripts', 'kubejs/client_scripts']) {
      const full = path.join(root, dir);
      if (!fs.existsSync(full)) continue;
      for (const f of fs.readdirSync(full).filter(f => f.endsWith('.js'))) fs.readFileSync(path.join(full, f), 'utf8').split('\n').forEach((line, i) => {
        const s = line.replace(/\/\/.*$/, '').replace(/(["'`])(?:\\.|(?!\1).)*\1/g, '""');
        for (const m of s.matchAll(/\{([^{}]*)\}/g)) {
          const before = s.slice(0, m.index);
          if (/(?:const|let|var)\s*$/.test(before) || /\(\s*$/.test(before)) continue; // destructuring
          const parts = topParts(m[1]);
          if (parts.some(x => /^\s*[A-Za-z_$][\w$]*\s*$/.test(x)) && parts.some(x => /^\s*[\w$'"]+\s*:/.test(x))) errors.push(`Rhino cannot load shorthand object properties: ${dir}/${f}:${i + 1}`);
        }
      });
      // Rhino treats const as function-scoped: a const inside a nested block throws "redeclaration of var" when that
      // code runs again (RC3 owner playtest, Commission desk). Use let in nested blocks; see tools/lib/rhino-scope.mjs.
      for (const f of fs.readdirSync(full).filter(f => f.endsWith('.js'))) for (const h of nestedConsts(fs.readFileSync(path.join(full, f), 'utf8'))) errors.push(`Rhino redeclares a const in a nested block when it runs again; use let: ${dir}/${f}:${h.line} (${h.text})`);
    }
  }
  // Generated chapters must match the source (rebuild with node tools/Build-Questbook.mjs).
  for (const f of fs.readdirSync(path.join(root, 'questbook/chapters')).filter(f => f.endsWith('.json'))) check(fs.existsSync(path.join(root, 'config/ftbquests/quests/chapters', f.replace(/\.json$/, '.snbt'))), `Generated chapter missing for questbook/chapters/${f}`);
  console.log(`Source checks: ${inventory.mods.length} JAR records, ${overrides.files.length} release overrides, ${gitFiles.length} Git-eligible files.`);

  if (process.argv.includes('--instance')) {
    const meta = json('minecraftinstance.json');
    const manifest = json('manifest.json');
    check(String(meta.name).startsWith(pack.name) && meta.gameVersion === pack.minecraft && meta.baseModLoader.forgeVersion === pack.forge && meta.isValid === true, 'CurseForge profile platform/name/valid flag differs.');
    check(manifest.minecraft.version === pack.minecraft && manifest.minecraft.modLoaders.some(x => x.id === `forge-${pack.forge}`), 'Original manifest platform differs.');
    check(fs.existsSync(path.join(root, '.curseclient')), 'CurseForge local marker missing.');
    for (const dir of ['mods','config','defaultconfigs','resourcepacks','shaderpacks','saves']) check(fs.statSync(path.join(root, dir)).isDirectory(), `Required runtime directory missing: ${dir}`);
    const actual = fs.readdirSync(path.join(root, 'mods')).filter(p => p.endsWith('.jar')).sort();
    check(JSON.stringify(actual) === JSON.stringify(inventory.mods.map(x => x.filename).sort()), 'Installed JAR list differs from observed inventory.');
    for (const m of inventory.mods) check(hash(`mods/${m.filename}`) === m.sha256, `Installed JAR bytes differ: ${m.filename}`);
    for (const a of json('docs/inventory/assets.json')) check(hash(a.path) === a.sha256, `Asset archive bytes differ: ${a.path}`);
    const oculus = read('config/oculus.properties');
    const shader = oculus.match(/^shaderPack=(.+)$/m)?.[1].trim();
    check(shader && fs.existsSync(path.join(root, 'shaderpacks', shader)), 'Selected shader pack missing.');
    const cleanup = json('docs/inventory/cleanup.json');
    const record = json(cleanup.record);
    const baselinePath = `.winterbound/baselines/${record.baseline.replace(/\.zip$/, '.json')}`;
    const baseline = json(baselinePath);
    check(baseline.verified === true && hash(`.winterbound/baselines/${baseline.archive}`) === baseline.sha256, 'Private baseline archive hash differs.');
    const moved = new Map(record.entries.map(x => [x.path, x]));
    for(const entry of ['docs/inventory/winter-quarantine.json','docs/inventory/arsenal-quarantine.json'].flatMap(f=>json(f).entries)) {
      check(safePath(entry.path) && safePath(entry.quarantinePath) && entry.quarantinePath.startsWith('.winterbound/quarantine/'), 'Unsafe winter quarantine path');
      if(safePath(entry.quarantinePath)) check(hash(entry.quarantinePath)===entry.sha256,'Winter quarantine hash differs: '+entry.path);
      moved.set(entry.path,entry);
    }
    for(const removed of removals.mods) {
      check(safePath(removed.quarantinePath) && removed.quarantinePath.startsWith('.winterbound/quarantine/'), `Unsafe quarantine path: ${removed.filename}`);
      if(safePath(removed.quarantinePath)) check(!fs.existsSync(path.join(root,removed.originalPath)) && hash(removed.quarantinePath)===removed.sha256, `Quarantine bytes/location differ: ${removed.filename}`);
      moved.set(removed.originalPath,removed);
    }
    // Original archive remains immutable. Live state can evolve only under explicit policy.
    const generatedRoots = ['logs/','saves/','journeymap/','modernfix/','emojiful/','fancymenu_data/','immersive_library/','local/'];
    const personalFiles = ['minecraftinstance.json','options.txt','servers.dat','servers.dat_old','usercache.json','usernamecache.json','patchouli_data.json','config/oculus.properties','config/fabric/indigo-renderer.properties','config/InventoryHUD/curios.json','config/jei/ingredient-list-mod-sort-order.ini','config/sidebar_buttons.json','config/sodiumextras-client.toml','config/jade/plugins.json','config/jade/sort-order.json','config/jei/recipe-category-sort-order.ini','config/jei/ingredient-list-type-sort-order.ini','config/sound_physics_remastered/allowed_sounds.properties','config/fml.toml','config/embeddium-fingerprint.json'];
    check(JSON.stringify(changes.mutableRoots) === JSON.stringify(generatedRoots) && JSON.stringify(changes.mutableFiles) === JSON.stringify(personalFiles), 'Runtime-state policy changed: review validator and change record together.');
    const intentional = new Map(changes.files.map(x => [x.path, x]));
    for (const change of changes.files) {
      check(safePath(change.path) && /^[a-f0-9]{64}$/.test(change.sha256) && typeof change.reason === 'string' && change.reason.length > 0, `Invalid intentional change: ${change.path}`);
      if (safePath(change.path)) check(hash(change.path) === change.sha256 || textHash(change.path) === change.sha256, `Intentional override bytes differ: ${change.path}`);
    }
    let preserved = 0, mutable = 0;
    for (const original of baseline.files) {
      if (!moved.has(original.path) && (generatedRoots.some(p => original.path.startsWith(p)) || personalFiles.includes(original.path))) { mutable++; continue; }
      if (intentional.has(original.path)) continue;
      const move = moved.get(original.path);
      const current = move ? (move.quarantinePath || `.winterbound/quarantine/foundation/${original.path}`) : original.path;
      check(fs.existsSync(path.join(root, current)) && hash(current) === original.sha256, `Original file changed or missing: ${original.path}`);
      preserved++;
    }
    console.log(`Instance checks: launcher contract, current JAR/asset hashes, selected shader and original archive verified; ${preserved} unchanged/quarantined originals, ${mutable} explicitly mutable runtime files, ${changes.files.length} pinned authored changes.`);
    console.log('Earlier framework/storage: user pass. Winter: dedicated bootstrap and generation evidence in docs/testing/server-01.json; limited winter client recovery/persistence passed in docs/testing/winter-01.json; extended comfort, two clients, Linux and performance remain open.');
  }
} catch (e) { errors.push(e.message); }
if (errors.length) { for (const e of errors) console.error(`FAIL: ${e}`); process.exitCode = 1; }
else console.log('PASS');
