// Generate the player wiki's reference pages from the pack source (MkDocs Material, wiki/).
// Usage: node tools/Build-Wiki.mjs [--check]
// Hand-written pages live in wiki/docs/*.md and wiki/docs/guide/. Generated pages (questbook chapters, mod list,
// controls, host guide) and wiki/mkdocs.yml are rewritten on every run and committed; --check fails if a run would
// change them, so the published wiki cannot drift from the pack. No JAR contents are read: item names are derived
// from their registry IDs.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const wiki = path.join(root, 'wiki')
const check = process.argv.includes('--check')
const read = p => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8').replace(/^﻿/, ''))
const out = new Map()
const write = (rel, text) => out.set(rel, text.replace(/\s+$/, '') + '\n')

// Minecraft formatting codes and FTB Quests markup out; Markdown-sensitive characters escaped.
const plain = s => String(s ?? '').replace(/&[0-9a-fk-or]/gi, '').replace(/\{@pagebreak\}/g, '').trim()
const md = s => plain(s).replace(/([\\`*_|<>\[\]])/g, '\\$1')
const pretty = id => {
  const [ns, p] = String(id).split(':')
  const name = (p || ns).split('/').pop().replace(/_/g, ' ')
  return name.charAt(0).toUpperCase() + name.slice(1) + (ns && p && ns !== 'minecraft' && ns !== 'winterbound' ? ` (${ns})` : '')
}
const slug = f => f.replace(/\.json$/, '').replace(/_/g, '-')

const pack = read('pack.json')
const groups = read('questbook/groups.json').groups
const chapters = fs.readdirSync(path.join(root, 'questbook/chapters')).filter(f => f.endsWith('.json')).sort()
  .map(f => ({ file: f, ...read('questbook/chapters/' + f) }))

// Item tasks name an item ID, or an object: an Item Filters tag filter, or an item with NBT (a TaCZ gun or ammo type).
const itemName = it => {
  if (!it) return 'an item'
  if (typeof it === 'string') return pretty(it)
  if (it.id === 'itemfilters:tag' && it.tag?.value) return 'anything tagged ' + it.tag.value
  const sub = it.tag && Object.values(it.tag).find(v => typeof v === 'string' && /^[a-z0-9_]+:[a-z0-9_/]+$/.test(v))
  return pretty(sub || it.id)
}
const taskText = t => {
  if (t.type === 'item') return t.title ? `${t.count > 1 ? t.count + ' × ' : ''}${md(t.title)}` : `${t.count > 1 ? t.count + ' × ' : ''}${md(itemName(t.item))}`
  if (t.type === 'checkmark') return md(t.title || 'Tick when done')
  if (t.type === 'kill') return `Defeat ${t.value > 1 ? t.value + ' × ' : ''}${md(pretty(t.entity))}`
  if (t.type === 'advancement') return md(t.title || 'Earn an advancement')
  if (t.type === 'dimension') return `Visit ${md(pretty(t.dimension))}`
  if (t.type === 'biome') return md(t.title || `Find ${pretty(t.biome)}`)
  if (t.type === 'observation') return md(t.title || 'Look at something')
  return md(t.title || 'Complete the task')
}
const scopeLabel = { personal: '', optional: 'Optional', community: 'Community project', mastery: 'Mastery' }

// Quest ID -> chapter page, for the questbook's clickable navigation lines (FTB raw JSON text with change_page).
const questPage = new Map(chapters.flatMap(c => c.quests.map(q => [q.id, slug(c.file) + '.md'])))
const linkLine = (line, here) => {
  if (!/^[{[]\s*"/.test(line)) return null
  const parts = [].concat(JSON.parse(line))
  return parts.map(p => {
    const t = md(p.text), page = p.clickEvent && questPage.get(p.clickEvent.value)
    return page && page !== here ? `[${t}](${page})` : t
  }).join('')
}
// FTB Quests groups are flat; groups that share a "section" are nested under it on the wiki.
const nav = []
const sections = new Map()
let questTotal = 0
for (const g of groups) {
  const list = chapters.filter(c => c.group === g.key).sort((a, b) => a.order - b.order)
  if (!list.length) continue
  const section = []
  for (const c of list) {
    questTotal += c.quests.length
    const rel = `questbook/${slug(c.file)}.md`
    const titleOf = new Map(c.quests.map(q => [q.id, plain(q.title)]))
    const lines = [`# ${md(c.title)}`, '', c.subtitle ? `*${md(c.subtitle)}*` : '', '', `${c.quests.length} quests.`, '']
    for (const q of c.quests) {
      const tag = scopeLabel[q.scope] || ''
      lines.push(`## ${md(q.title)}${tag ? ` <small>${tag}</small>` : ''}`, '')
      if (q.subtitle) lines.push(`*${md(q.subtitle)}*`, '')
      // Each description line is its own paragraph; numbered steps stay a list.
      // Clickable navigation lines become links to the target chapter's page (pages sit side by side).
      for (const raw of q.description || []) {
        const link = linkLine(raw, slug(c.file) + '.md')
        if (link !== null) { lines.push(link, ''); continue }
        const p = plain(raw)
        if (p) lines.push(/^\d+\. /.test(p) ? p.replace(/^(\d+)\. (.*)$/, (m, n, r) => `${n}. ${md(r)}`) : md(p), '')
      }
      if (q.tasks?.length) lines.push('**To do:**', '', ...q.tasks.map(t => '- ' + taskText(t)), '')
      const deps = (q.deps || []).map(d => titleOf.get(d)).filter(Boolean)
      if (deps.length) lines.push(`**After:** ${deps.map(md).join(', ')}`, '')
    }
    write('docs/' + rel, lines.join('\n'))
    section.push({ [plain(c.title)]: rel })
  }
  if (!g.section) { nav.push({ [plain(g.title)]: section }); continue }
  if (!sections.has(g.section)) { const list = []; sections.set(g.section, list); nav.push({ [g.section]: list }) }
  sections.get(g.section).push({ [plain(g.title)]: section })
}

// Mod list: what stays in the pack, from the audit CSV (removed and quarantined mods are not listed).
const csvRows = fs.readFileSync(path.join(root, 'docs/audit/mod-audit.csv'), 'utf8').trim().split('\n')
const parse = line => { const o = []; let cur = '', q = false; for (let i = 0; i < line.length; i++) { const ch = line[i]; if (q) { if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++ } else if (ch === '"') q = false; else cur += ch } else if (ch === '"') q = true; else if (ch === ',') { o.push(cur); cur = '' } else cur += ch } o.push(cur); return o }
const head = parse(csvRows[0])
const mods = csvRows.slice(1).map(l => Object.fromEntries(parse(l).map((v, i) => [head[i], v]))).filter(m => m.decision !== 'remove')
  .sort((a, b) => a.name.localeCompare(b.name))
write('docs/reference/mods.md', ['# Mods in the pack', '', `WinterBound ${md(pack.version)} runs Minecraft 1.20.1 on Forge 47.4.6 with ${mods.length} mods. The list is generated from the pack's mod audit. Versions are exact.`, '',
  '| Mod | Version | What it is for | Installed on |', '|---|---|---|---|',
  ...mods.map(m => `| ${md(m.name)} | ${md(m.version)} | ${md((m.purpose || 'library').replace(/-/g, ' ').replace(/\band\b/g, 'and'))} | ${m.side === 'client' ? 'Client only' : m.side === 'unreviewed' ? 'Both (unreviewed)' : 'Both'} |`)].join('\n'))

// Community projects (RC3): goals per campaign profile, kinds of help, milestones, construction deliveries and gifts,
// read from the campaign definitions and contribution values the server runs (no runtime state).
{
  const ctx = vm.createContext({ global: {}, ServerEvents: { tags() {}, recipes() {} } })
  for (const file of ['25_campaign_definitions.js', '26_contribution_values.js']) vm.runInContext(fs.readFileSync(path.join(root, 'kubejs/server_scripts', file), 'utf8'), ctx)
  const C = ctx.global.WB_CAMPAIGN, V = ctx.global.WB_VALUES
  const profs = Object.keys(C.profiles)
  const scale = p => C.profiles[p].scale
  const goal = (d, p) => Math.max(1, Math.round(d.goal * scale(p) / 50) * 50)
  const count = (n, p) => Math.max(1, Math.round(n * scale(p)))
  const val = id => V.items[id] ?? (/_log$/.test(id) ? 4 : /_wool$/.test(id) ? 2 : 0)
  const n = x => x.toLocaleString('en-US')
  const short = p => C.profiles[p].title.split(' (')[0]
  const material = C.projectOrder.filter(pid => C.projects[pid].delivery)
  const lines = ['# Community projects', '',
    'Generated from the campaign definitions the server runs. Points are effort points (EP): roughly one plank or one cobblestone is 1 EP, and every item is worth what it costs to make, so a log counts 4 and a precision mechanism 40. The Commission desk shows the value of what you hold before you give it.', '',
    '## How giving works', '',
    '- There is **no daily limit**. Give as much as you like, as often as you like, until the project or that kind of help is full.',
    '- Each kind of help may supply only part of a project (its share below), so no single cheap item can finish it. When one kind is full, the desk says so and takes nothing; give a different kind.',
    '- Hold a stack and use the desk to preview it. If you carry more stacks of exactly the same item, the preview offers **[Preview all identical stacks]**, which gives every matching stack in your main inventory at once. It never takes armour, your off hand, items with a different name or enchantment, or anything inside a backpack.',
    '- A host picks the campaign size once per world with the command shown in *Hosting a world*. A project already finished stays finished, contributions are never erased and claimed rewards are never issued again.', '',
    '## Goals by campaign size', '',
    '| Project | ' + profs.map(p => C.profiles[p].title).join(' | ') + ' |', '|---|' + profs.map(() => '---:').join('|') + '|',
    ...material.map(pid => '| ' + md(C.projects[pid].title) + ' | ' + profs.map(p => n(goal(C.projects[pid], p))).join(' | ') + ' |'), '']
  for (const pid of material) {
    const d = C.projects[pid]
    lines.push('## ' + md(d.title), '', md(d.story), '', 'Standard goal: **' + n(d.goal) + ' EP**.', '', '| Kind of help | Share of the goal |', '|---|---:|')
    for (const r of Object.values(d.routes)) lines.push('| ' + md(pretty(r.tag.replace('winterbound:contrib/', 'winterbound:'))) + ' | ' + Math.round(r.maxShare * 100) + '% |')
    lines.push('', 'Milestones: ' + d.milestones.map(m => n(m.at) + ' EP (everyone receives ' + m.reward.count + ' ' + md(pretty(m.reward.item)) + ')').join('; ') + '. Milestones scale with the campaign size.', '')
    const items = d.delivery.items, worth = items.reduce((t, e) => t + e[1] * val(e[0]), 0)
    lines.push('**Construction delivery: ' + md(d.delivery.title) + '.** ' + md(d.delivery.story) + ' Worth about ' + Math.round(100 * worth / d.goal) + '% of the goal at Standard.', '',
      '| Item | ' + profs.map(short).join(' | ') + ' |', '|---|' + profs.map(() => '---:').join('|') + '|',
      ...items.map(e => '| ' + md(pretty(e[0])) + ' | ' + profs.map(p => n(count(e[1], p))).join(' | ') + ' |'), '',
      '**Personal gift:** ' + md(d.gift.title) + ' (' + d.gift.rewards.map(r => r.count + ' ' + md(pretty(r.item))).join(', ') + ') for ' + (C.giftMinPoints || 24) + '+ EP of help.', '')
  }
  lines.push('## Collecting a delivery', '',
    'When a project is finished its delivery is fixed: its contents no longer change, even if the host changes the campaign size later. Anyone who helped the project, or the host, collects it at any Commission desk.', '',
    '1. Place empty chests, trapped chests or barrels against the desk (any side, including above and below). A double chest counts as two halves of 27 slots.',
    '2. Open the desk and click **[Collect supplies]**.',
    '3. The desk fills the empty slots it finds. Nothing goes into your inventory and nothing is dropped.',
    '4. If the delivery does not fit, the rest stays owed: the project page lists what is still to collect. Empty the chests or add more, then click **[Collect the rest]**. Repeat until the desk announces that the delivery was collected.', '',
    'Large deliveries need several trips: at Standard the Last Hearth delivery is about 16 stacks and the Winter Guard delivery about 80. If a trip is interrupted (for example the server stopped mid-transfer), nobody can collect until the host checks the chests and chooses **[Confirm collected]** or **[Reissue]** for that trip.')
  write('docs/reference/projects.md', lines.join('\n'))
}

// Controls and host guide come from the repository docs; links to repository files become plain text.
const delink = s => s.replace(/\[([^\]]+)\]\((?!https?:)[^)]+\)/g, '$1')
write('docs/reference/controls.md', delink(fs.readFileSync(path.join(root, 'docs/CONTROLS.md'), 'utf8')))
write('docs/guide/hosting.md', delink(fs.readFileSync(path.join(root, 'docs/HOST-GUIDE.md'), 'utf8')))

const yamlNav = (items, ind) => items.map(it => {
  if (typeof it === 'string') return `${ind}- ${it}`
  const [k, v] = Object.entries(it)[0]
  const key = JSON.stringify(k)
  return Array.isArray(v) ? `${ind}- ${key}:\n${yamlNav(v, ind + '    ')}` : `${ind}- ${key}: ${v}`
}).join('\n')
const hand = ['index.md', 'guide/beta.md', 'reference/changelog.md', 'guide/getting-started.md', 'guide/winter.md', 'guide/boiler.md', 'guide/deepening-winter.md', 'guide/skiing.md', 'guide/recipes.md', 'guide/community.md', 'guide/longest-night.md', 'guide/christmas.md']
for (const h of hand) if (!fs.existsSync(path.join(wiki, 'docs', h))) throw Error('Missing hand-written wiki page ' + h)
write('mkdocs.yml', `# Generated by node tools/Build-Wiki.mjs; edit that script, not this file.
site_name: WinterBound
site_description: Player guide for the WinterBound modpack (${pack.version})
docs_dir: docs
site_dir: site
strict: true
use_directory_urls: true
theme:
  name: material
  language: en
  features:
    - navigation.sections
    - navigation.top
    - search.highlight
    - content.code.copy
  palette:
    - media: "(prefers-color-scheme: light)"
      scheme: default
      primary: blue grey
      accent: light blue
      toggle: { icon: material/weather-night, name: Dark mode }
    - media: "(prefers-color-scheme: dark)"
      scheme: slate
      primary: blue grey
      accent: light blue
      toggle: { icon: material/weather-sunny, name: Light mode }
plugins:
  - search
markdown_extensions:
  - admonition
  - attr_list
  - tables
  - toc:
      permalink: true
validation:
  nav:
    omitted_files: warn
    not_found: warn
  links:
    not_found: warn
    anchors: warn
    unrecognized_links: warn
nav:
  - Home: index.md
  - Guide:
    - "Joining the private Beta": guide/beta.md
    - "Getting started": guide/getting-started.md
    - "Staying warm": guide/winter.md
    - "Heating a home: the boiler": guide/boiler.md
    - "The Deepening Winter": guide/deepening-winter.md
    - "Skiing": guide/skiing.md
    - "Finding recipes": guide/recipes.md
    - "The community and the Commission": guide/community.md
    - "The Longest Night": guide/longest-night.md
    - "Christmas": guide/christmas.md
    - "Hosting a world": guide/hosting.md
  - "Questbook (${questTotal} quests)":
${yamlNav(nav, '    ')}
  - Reference:
    - "Changelog": reference/changelog.md
    - "Community projects": reference/projects.md
    - Controls: reference/controls.md
    - Mods: reference/mods.md
`)

let drift = 0
for (const [rel, text] of out) {
  const full = path.join(wiki, rel)
  const old = fs.existsSync(full) ? fs.readFileSync(full, 'utf8') : null
  if (old === text) continue
  drift++
  if (check) { console.error('Wiki out of date: wiki/' + rel); continue }
  fs.mkdirSync(path.dirname(full), { recursive: true })
  fs.writeFileSync(full, text)
}
// Remove generated questbook pages for chapters that no longer exist.
const qdir = path.join(wiki, 'docs/questbook')
if (fs.existsSync(qdir)) for (const f of fs.readdirSync(qdir)) if (!out.has('docs/questbook/' + f)) { drift++; if (check) console.error('Stale wiki page: wiki/docs/questbook/' + f); else fs.rmSync(path.join(qdir, f)) }
console.log(`Wiki: ${chapters.length} chapters, ${questTotal} quests, ${mods.length} mods; ${drift} file(s) ${check ? 'out of date' : 'written'}.`)
if (check && drift) process.exitCode = 1
