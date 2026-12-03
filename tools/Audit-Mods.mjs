// Mod audit table for the final release review: one row per JAR in mods.current.json.
// Usage: node tools/Audit-Mods.mjs [--jars <dir with the JARs>] [--md docs/audit/mod-audit.md] [--csv docs/audit/mod-audit.csv]
// Combines mods.current.json (identity, version, embedded mods.toml), docs/inventory/curation.json (purpose and
// original decision), docs/inventory/server-sides.json (install side), docs/inventory/final-decisions.json (final
// decision overrides), references in tracked kubejs/, config/, defaultconfigs/ and questbook/ files, and, when the
// JARs are available, counts of recipes, loot tables, worldgen files and mixins read from the JAR bytes.
// Static evidence only: performance columns name what to profile, they do not claim measurements.
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d }
const read = p => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8').replace(/^﻿/, ''))
const inv = read('mods.current.json').mods
const curation = new Map(read('docs/inventory/curation.json').mods.map(m => [m.filename, m]))
const additions = new Map(read('docs/inventory/additions.json').mods.map(m => [m.filename, m]))
const sides = new Map(read('docs/inventory/server-sides.json').mods.map(m => [m.filename, m]))
const final = read('docs/inventory/final-decisions.json')
const jarDir = arg('--jars', path.join(root, 'mods'))

function names(file) {
  const buf = fs.readFileSync(file)
  let eocd = -1
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break }
  if (eocd < 0) return null
  const out = [], count = buf.readUInt16LE(eocd + 10)
  for (let i = 0, p = buf.readUInt32LE(eocd + 16); i < count; i++) {
    const n = buf.readUInt16LE(p + 28), x = buf.readUInt16LE(p + 30), c = buf.readUInt16LE(p + 32)
    out.push(buf.toString('utf8', p + 46, p + 46 + n)); p += 46 + n + x + c
  }
  return out
}
const jarStats = file => {
  if (!fs.existsSync(file)) return null
  const n = names(file); if (!n) return null
  const c = rx => n.filter(x => rx.test(x)).length
  return { recipes: c(/^data\/[^/]+\/recipes\/.+\.json$/), loot: c(/^data\/[^/]+\/loot_tables\/.+\.json$/), worldgen: c(/^data\/[^/]+\/(worldgen|structures?|dimension|dimension_type)\/.+\.(json|nbt)$/),
    lootMods: c(/^data\/[^/]+\/loot_modifiers\/.+\.json$/), mixins: c(/mixins?\.json$/), nested: c(/^META-INF\/jarjar\/.+\.jar$/) }
}
// Mandatory dependencies from mods.toml (both [[dependencies.x]] blocks with mandatory=true or type="required").
const depsOf = toml => {
  const out = new Set()
  for (const m of String(toml || '').matchAll(/\[\[dependencies\.[^\]]+\]\]([\s\S]*?)(?=\n\s*\[|$)/g)) {
    const id = /modId\s*=\s*"([^"]+)"/.exec(m[1])?.[1]
    const req = /mandatory\s*=\s*true/.test(m[1]) || /type\s*=\s*"required"/i.test(m[1])
    if (id && req && !['forge', 'minecraft', 'java'].includes(id)) out.add(id)
  }
  return [...out]
}
// References in tracked authored files, by namespace.
let tracked = []
try { tracked = execFileSync('git', ['ls-files', 'kubejs', 'config', 'defaultconfigs', 'questbook/chapters', 'release-overrides.json'], { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean) } catch { }
const corpus = tracked.filter(f => /\.(js|json|snbt|toml|txt|cfg|json5)$/.test(f)).map(f => [f, fs.readFileSync(path.join(root, f), 'utf8')])
const refsOf = ids => {
  const hit = { quests: 0, kubejs: 0, config: 0 }
  for (const [f, t] of corpus) if (ids.some(id => t.includes(id + ':') || t.includes('"' + id + '"') || t.includes('/' + id + '/'))) {
    if (f.startsWith('questbook/')) hit.quests++; else if (f.startsWith('kubejs/')) hit.kubejs++; else hit.config++
  }
  return hit
}
const decisionOf = (file, cur) => {
  const f = final.mods[file]
  if (f) return { decision: f.decision, reason: f.reason, overlap: f.overlap || '', batch: f.batch || '' }
  const map = { KEEP: 'keep', DEPENDENCY: 'keep', TEST: 'investigate', REMOVE: 'remove' }
  if (additions.has(file)) return { decision: additions.get(file).decision === 'REMOVE' ? 'remove' : 'keep', reason: 'Added after the original inventory: ' + (additions.get(file).reason || additions.get(file).name || ''), overlap: '', batch: '' }
  return { decision: map[cur?.decision] || 'investigate', reason: cur?.reason || 'No curation record.', overlap: '', batch: '' }
}

const rows = inv.map(m => {
  const ids = m.mods.map(x => x.modId).filter(Boolean)
  const cur = curation.get(m.filename)
  const side = sides.get(m.filename)
  const s = side ? `${side.clientDistribution ? 'client' : ''}${side.clientDistribution && side.dedicatedServer ? '+' : ''}${side.dedicatedServer ? 'server' : ''}` : (m.installSide?.client === true && m.installSide?.server === false ? 'client' : m.installSide?.server ? 'both' : 'unreviewed')
  return { file: m.filename, name: m.curseforge?.name || m.mods[0]?.displayName || m.filename, version: m.mods.map(x => x.resolvedVersion).filter(Boolean).join('; '), ids,
    purpose: cur?.category || (additions.get(m.filename)?.category) || '', side: s, deps: depsOf(m.embedded?.modsToml), refs: refsOf(ids), stats: jarStats(path.join(jarDir, m.filename)), ...decisionOf(m.filename, cur) }
})
const byId = new Map(); for (const r of rows) for (const id of r.ids) byId.set(id, r)
for (const r of rows) r.rdeps = rows.filter(o => o !== r && o.deps.some(d => r.ids.includes(d))).map(o => o.ids[0] || o.file)
// A removal is only safe when nothing that stays needs it.
const problems = []
for (const r of rows) if (r.decision === 'remove') for (const o of rows) if (o.decision !== 'remove' && o.deps.some(d => r.ids.includes(d))) problems.push(`${o.file} needs ${r.ids.join('/')} (${r.file}), which is marked remove`)
const nested = inv.map(m => (m.embedded?.jarjarMetadata || '') + ' ' + m.filename.toLowerCase()).join('\n')
for (const r of rows) for (const d of r.deps) if (!byId.has(d) && !nested.includes(d) && r.decision !== 'remove') problems.push(`${r.file} needs ${d}, which no JAR provides (it may be nested in a jar-in-jar)`)
const perf = r => {
  const t = []
  if (r.stats?.mixins) t.push('mixins')
  if (r.stats?.worldgen > 50) t.push('worldgen ' + r.stats.worldgen)
  if (r.stats?.recipes > 300) t.push('recipes ' + r.stats.recipes)
  if (/optimi|performance|render|culling/i.test(r.purpose)) t.push('profile with spark')
  return t.join(', ')
}
const removedRows = read('docs/inventory/removals.json').mods.filter(r => r.batch === 'm10-final-01')
const counts = rows.reduce((a, r) => (a[r.decision] = (a[r.decision] || 0) + 1, a), {})
const scanned = rows.filter(r => r.stats).length
const esc = s => String(s ?? '').replace(/\|/g, '\\|')
const md = ['# Mod audit', '', `Generated by \`node tools/Audit-Mods.mjs\` on ${new Date().toISOString().slice(0, 10)} from ${rows.length} JARs. JAR contents scanned for ${scanned} of them; the rest show "-" in the content columns.`,
  'Decisions for the JARs that stay: ' + Object.entries(counts).map(([k, v]) => `${v} ${k}`).join(', ') + `; ${removedRows.length} more are removed in batch m10-final-01 (below). Final overrides and reasons: [final-decisions.json](../inventory/final-decisions.json); original decisions: [curation.json](../inventory/curation.json).`,
  'References count tracked files in questbook/, kubejs/ and config/ that name the mod\'s namespace. Static evidence only: no row is runtime-tested by this table.', '',
  '## Dependency check', '', ...(problems.length ? problems.map(p => '- ' + p) : ['No kept JAR depends on a removed one, and every mandatory dependency is provided.']), '',
  '## Overlapping systems', '', ...Object.entries(final.overlaps).map(([k, v]) => `- **${k}:** ${v}`), '',
  '## Removal batch m10-final-01', '', '| JAR | Mod IDs | Reason |', '|---|---|---|',
  ...removedRows.map(r => `| ${esc(r.filename)} | ${(r.modIds || []).join(', ')} | ${esc(final.mods[r.filename]?.reason || r.reason)} |`), '',
  '## Every JAR', '', '| Name | Version | Mod IDs | Purpose | Side | Needs | Needed by | Quest/KubeJS/config refs | Recipes | Loot | Worldgen | Perf notes | Decision |', '|---|---|---|---|---|---|---|---|---|---|---|---|---|',
  ...rows.sort((a, b) => a.name.localeCompare(b.name)).map(r => `| ${esc(r.name)} | ${esc(r.version)} | ${r.ids.join(', ')} | ${esc(r.purpose)} | ${r.side} | ${r.deps.join(', ')} | ${r.rdeps.join(', ')} | ${r.refs.quests}/${r.refs.kubejs}/${r.refs.config} | ${r.stats ? r.stats.recipes : '-'} | ${r.stats ? r.stats.loot + (r.stats.lootMods ? ` (+${r.stats.lootMods} modifiers)` : '') : '-'} | ${r.stats ? r.stats.worldgen : '-'} | ${perf(r)} | **${r.decision}**${r.overlap ? ` (${r.overlap})` : ''} |`)]
fs.mkdirSync(path.join(root, 'docs/audit'), { recursive: true })
fs.writeFileSync(path.join(root, arg('--md', 'docs/audit/mod-audit.md')), md.join('\n') + '\n')
const csv = v => '"' + String(v ?? '').replace(/"/g, '""') + '"'
fs.writeFileSync(path.join(root, arg('--csv', 'docs/audit/mod-audit.csv')), [['file', 'name', 'version', 'modIds', 'purpose', 'side', 'needs', 'neededBy', 'questRefs', 'kubejsRefs', 'configRefs', 'recipes', 'loot', 'worldgen', 'decision', 'batch', 'reason'].join(','),
  ...rows.map(r => [r.file, r.name, r.version, r.ids.join(';'), r.purpose, r.side, r.deps.join(';'), r.rdeps.join(';'), r.refs.quests, r.refs.kubejs, r.refs.config, r.stats?.recipes ?? '', r.stats?.loot ?? '', r.stats?.worldgen ?? '', r.decision, r.batch, r.reason].map(csv).join(','))].join('\n') + '\n')
console.log(`Audited ${rows.length} JARs (${scanned} scanned): ${JSON.stringify(counts)}; ${problems.length} dependency problem(s).`)
for (const p of problems) console.log('  ' + p)
if (problems.some(p => p.includes('marked remove'))) process.exitCode = 1
