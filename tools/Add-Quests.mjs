#!/usr/bin/env node
// Append authored quests to questbook/chapters/*.json with freshly allocated, registered IDs.
// Usage: node tools/Add-Quests.mjs <spec.mjs> [--dry-run]
// The spec module default-exports [{ chapter: 'e_craft_hearth.json', quests: [quest, ...] }] or a new chapter
// { chapter: 'p_storage.json', create: { range, group, order, title, subtitle, icon }, quests }.
// Quest fields follow questbook/README.md, plus `key` (spec-local name) and deps given as keys or full IDs.
// Tasks/rewards omit `id`. A quest whose title already exists in that chapter is skipped, so reruns are safe.
// Existing IDs are never changed; new IDs skip every registered or retired ID.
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

let added = 0, skipped = 0
for (const batch of spec) {
  const file = path.join('questbook/chapters', batch.chapter)
  let ch
  if (fs.existsSync(file)) ch = read(file)
  else if (batch.create) {
    ch = { id: null, ...batch.create, quests: [] }
    ch.id = alloc(batch.create.range, 'chapter')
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
for (const q of pending) q.deps = q.deps.map(d => keys[d] || d)
for (const q of pending) for (const d of q.deps) if (!/^[0-9A-F]{16}$/.test(d)) throw new Error(`${q.title}: unresolved dependency ${d}`)
if (!dry) {
  for (const b of spec) fs.writeFileSync(b._file, JSON.stringify(b._ch, null, 2) + '\n')
  fs.writeFileSync('questbook/id-history.json', JSON.stringify(history, null, 2) + '\n')
}
console.log(`${dry ? '[dry-run] ' : ''}added ${added} quests, skipped ${skipped} existing`)
