#!/usr/bin/env node
// Append authored quests to questbook/chapters/*.json with freshly allocated, registered IDs.
// Usage: node tools/Add-Quests.mjs <spec.mjs> [--dry-run]
// The spec module default-exports [{ chapter: 'e_craft_hearth.json', quests: [quest, ...] }] or a new chapter
// { chapter: 'p_storage.json', create: { range, group, order, title, subtitle, icon }, quests }.
// Quest fields follow questbook/README.md, plus `key` (spec-local name) and deps given as keys or full IDs.
// Tasks/rewards omit `id`. A quest whose title already exists in that chapter is skipped, so reruns are safe.
// Existing IDs are never changed; new IDs skip every registered or retired ID.
// A batch may also `move: [{ id, x, y, deps?, title?, subtitle?, description? }]` existing quests into its chapter from any
// other chapter. The quest keeps its ID, tasks and rewards, and records its original `range` so ID ownership stays valid.
// `deps` on a move may use spec keys. Moves run after additions so they can depend on new quests.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { allocationFor } from './lib/quest-validation.mjs'

const [specPath] = process.argv.slice(2).filter(a => !a.startsWith('--'))
const dry = process.argv.includes('--dry-run')
if (!specPath) { console.error('usage: node tools/Add-Quests.mjs <spec.mjs> [--dry-run]'); process.exit(2) }
const read = f => JSON.parse(fs.readFileSync(f, 'utf8'))
const ids = read('questbook/ids.json')
const history = read('questbook/id-history.json')
const spec = (await import(pathToFileURL(path.resolve(specPath)).href)).default
const used = new Set([...Object.keys(history.owners), ...(ids.retiredIds || [])])
const keys = {}
const pending = []
const hex = (n, d) => n.toString(16).toUpperCase().padStart(d, '0')
const alloc = (range, kind) => {
  const a = allocationFor(ids, range)
  if (!a) throw new Error(`unknown range ${range}`)
  const [lo, hi] = kind === 'chapter' ? [a.chapter, a.chapter] : a[kind]
  for (let n = lo; n <= hi; n++) {
    const id = a.prefix + hex(n, a.suffixDigits)
    if (!used.has(id)) { used.add(id); history.owners[id] = `${kind}:${range}`; return id }
  }
  throw new Error(`${range} ${kind} range exhausted`)
}

let added = 0, skipped = 0, moved = 0
const cache = new Map()
const load = file => { if (!cache.has(file)) cache.set(file, read(file)); return cache.get(file) }
for (const batch of spec) {
  const file = path.join('questbook/chapters', batch.chapter)
  let ch
  if (cache.has(file) || fs.existsSync(file)) ch = load(file)
  else if (batch.create) {
    ch = { id: null, ...batch.create, quests: [] }
    ch.id = alloc(batch.create.range, 'chapter')
    cache.set(file, ch)
  } else throw new Error(`missing chapter ${file}`)
  const titles = new Map(ch.quests.map(q => [q.title, q.id]))
  for (const q of batch.quests) {
    if (titles.has(q.title)) { skipped++; if (q.key) keys[q.key] = titles.get(q.title); continue }
    const out = { id: alloc(ch.range, 'quest'), scope: q.scope || 'personal', x: q.x, y: q.y }
    if (q.size) out.size = q.size
    Object.assign(out, { title: q.title, subtitle: q.subtitle, icon: q.icon, description: q.description })
    out.tasks = q.tasks.map(t => ({ id: alloc(ch.range, 'task'), ...t }))
    if (q.rewards && q.rewards.length) out.rewards = q.rewards.map(r => ({ id: alloc(ch.range, 'reward'), ...r }))
    out.deps = q.deps || []
    if (q.key) keys[q.key] = out.id
    ch.quests.push(out)
    pending.push(out)
    added++
  }
  batch._ch = ch
  batch._file = file
}
for (const batch of spec) for (const m of batch.move || []) {
  const target = batch._ch
  if (target.quests.some(q => q.id === m.id)) { Object.assign(target.quests.find(q => q.id === m.id), pick(m)); pending.push(target.quests.find(q => q.id === m.id)); continue }
  let found = null
  for (const f of fs.readdirSync('questbook/chapters').filter(f => f.endsWith('.json'))) {
    const src = load(path.join('questbook/chapters', f)), i = src.quests.findIndex(q => q.id === m.id)
    if (i >= 0) { found = src.quests.splice(i, 1)[0]; if (!found.range) found.range = src.range; break }
  }
  if (!found) throw new Error(`move: quest ${m.id} not found`)
  Object.assign(found, pick(m))
  target.quests.push(found); pending.push(found); moved++
  if (m.key) keys[m.key] = found.id
}
function pick(m) { const o = {}; for (const k of ['x', 'y', 'deps', 'title', 'subtitle', 'description', 'icon', 'size', 'scope']) if (m[k] !== undefined) o[k] = m[k]; return o }
for (const q of pending) q.deps = (q.deps || []).map(d => keys[d] || d)
for (const q of pending) for (const d of q.deps) if (!/^[0-9A-F]{16}$/.test(d)) throw new Error(`${q.title}: unresolved dependency ${d}`)
if (!dry) {
  for (const [f, ch] of cache) fs.writeFileSync(f, JSON.stringify(ch, null, 2) + '\n')
  fs.writeFileSync('questbook/id-history.json', JSON.stringify(history, null, 2) + '\n')
}
console.log(`${dry ? '[dry-run] ' : ''}added ${added} quests, moved ${moved}, skipped ${skipped} existing`)
