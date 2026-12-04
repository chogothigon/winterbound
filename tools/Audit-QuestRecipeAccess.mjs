// WinterBound quest recipe-access audit (original, RC2). Node 22+, no packages. Read-only.
//
// For every task in all questbook chapters, works out how a player reaches the required thing from the questbook:
//   recipe   at least one accepted item has a recipe (crafting, smelting or a machine), so R in JEI shows it
//   source   no recipe: the item comes from mining, mobs, loot or trades, so the quest text must say where
//   nbt      a variant item (a TaCZ gun, skis): JEI shows the variant's own recipe page or the workbench
//   advancement / custom / other   no item is handed in: the quest needs a clear icon or named item to look up
// Flags: an item with no recipe whose quest never names a source; an unreachable item; an advancement or custom
// task whose quest has no item icon. Uses the same crafting graph as tools/Audit-Recipes.mjs, so it needs the jars.
//
// Usage: node tools/Audit-QuestRecipeAccess.mjs [--mods <dir>] [--vanilla <client.jar>] [--md docs/audit/quest-recipe-access.md]
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildGraph } from './Audit-Recipes.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const arg = name => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null }
const g = buildGraph()
const plain = s => String(s ?? '').replace(/&[0-9a-fk-or]/gi, '')
// Words that tell a player where a non-craftable item comes from.
const SOURCE_WORDS = /\b(drop|drops|dropped|trade|trades|trader|buy|bought|sell|find|found|finds|loot|chest|mine|mining|ore|dig|shear|shorn|fish|fishing|hunt|kill|defeat|harvest|grow|grows|wild|gather|collect|forage|village|villager|merchant|nether|twilight|reward|rewards|table|bench|barter|cave|caves|mountain|ocean|smelt|brew|tame|breed|milk|egg|from)\b/i
const iconOf = q => (typeof q.icon === 'string' ? q.icon : q.icon && q.icon.id) || null
const candidates = it => {
  if (typeof it === 'string') return { ids: [it], kind: 'item' }
  if (!it) return { ids: [], kind: 'item' }
  if (it.id === 'itemfilters:tag') return { ids: g.tagMembers(it.tag.value), kind: 'tag', tag: it.tag.value }
  if (it.id === 'itemfilters:or') return { ids: (it.tag.items || []).map(x => typeof x === 'string' ? x : x.id), kind: 'or' }
  return { ids: [it.id], kind: it.tag ? 'nbt' : 'item' }
}
const hasRecipe = id => (g.byOut.get(id) || []).length > 0
// Items with no crafting-grid recipe whose source is known and checked by hand (RC2). They count as 'source', so the
// quest text must still name where they come from.
const KNOWN_SOURCES = {
  'tacz:modern_kinetic_gun': 'TaCZ Gun Smith Table (its own recipe screen, shown in JEI)',
  'tacz:ammo': 'TaCZ Gun Smith Table (its own recipe screen, shown in JEI)',
  'simplyswords:frostfall': 'dungeon and stronghold loot',
  'twilightforest:naga_trophy': 'Naga drop', 'twilightforest:lich_trophy': 'Twilight Lich drop',
  'twilightforest:minoshroom_trophy': 'Minoshroom drop', 'twilightforest:hydra_trophy': 'Hydra drop',
  'winterbound:lantern_of_the_longest_night': 'world reward for first surviving the Longest Night',
  'winterbound:night_watch_medal': 'personal reward for the first real watch (Dawn quest)',
  // RC3: possession tasks that replaced inventory advancements.
  'snowmancy:frozen_snowman': 'made in the Snowmancy Snowman Builder, not a crafting grid',
  'twilightforest:filled_magic_map': 'use an empty Magic Map in the Twilight Forest'
}

const rows = []
const chaptersDir = path.join(root, 'questbook/chapters')
for (const f of fs.readdirSync(chaptersDir).filter(f => f.endsWith('.json')).sort()) {
  const ch = JSON.parse(fs.readFileSync(path.join(chaptersDir, f), 'utf8'))
  for (const q of ch.quests || []) {
    const text = plain([q.title, q.subtitle, ...(q.description || [])].join(' '))
    for (const t of q.tasks || []) {
      const base = { chapter: f.replace(/\.json$/, ''), quest: q.id, title: plain(q.title), task: t.id, type: t.type }
      if (t.type === 'item') {
        const c = candidates(t.item)
        const recipe = c.ids.filter(hasRecipe)
        const reachable = c.ids.filter(i => g.tierOf(i) < 99 || KNOWN_SOURCES[i])
        let access = recipe.length ? (c.kind === 'nbt' ? 'nbt' : 'recipe') : reachable.length ? 'source' : 'unreachable'
        const flag = access === 'unreachable' ? 'no recipe or known source' : access === 'source' && !SOURCE_WORDS.test(text) ? 'no recipe and the quest names no source' : ''
        rows.push({ ...base, access, kind: c.kind, items: c.ids.slice(0, 6), more: Math.max(0, c.ids.length - 6), flag })
      } else if (t.type === 'advancement' || t.type === 'custom') {
        const icon = t.icon || iconOf(q)
        rows.push({ ...base, access: t.type, items: icon ? [typeof icon === 'string' ? icon : icon.id] : [], flag: icon ? '' : 'no item icon to look up' })
      } else rows.push({ ...base, access: 'other', items: [], flag: '' })
    }
  }
}
const count = k => rows.filter(r => r.access === k).length
const flagged = rows.filter(r => r.flag)
const md = ['# Quest recipe access', '',
  `Generated by \`node tools/Audit-QuestRecipeAccess.mjs\` from ${g.active.length} recipes and the questbook source. Static: in-game behaviour of the questbook and JEI is recorded in docs/testing/.`, '',
  `${rows.length} tasks: ${count('recipe')} with a recipe, ${count('nbt')} variant items, ${count('source')} found or traded rather than crafted, ${count('unreachable')} unreachable, ${count('advancement')} advancements, ${count('custom')} custom, ${count('other')} other (checkmarks, kills, places).`, '',
  '## Needs attention', '']
if (!flagged.length) md.push('None.')
for (const r of flagged) md.push(`- **${r.chapter}** ${r.title} (\`${r.quest}\`, task \`${r.task}\`, ${r.access}): ${r.flag}. Items: ${r.items.map(i => '`' + i + '`').join(', ') || 'none'}`)
md.push('', '## Found or traded, not crafted', '', '| Chapter | Quest | Items |', '|---|---|---|')
for (const r of rows.filter(r => r.access === 'source')) md.push(`| ${r.chapter} | ${r.title} | ${r.items.map(i => '`' + i + '`').join(', ')}${r.more ? ` and ${r.more} more` : ''} |`)
md.push('', '## Advancement and custom tasks (look up by icon)', '', '| Chapter | Quest | Type | Icon |', '|---|---|---|---|')
for (const r of rows.filter(r => r.access === 'advancement' || r.access === 'custom')) md.push(`| ${r.chapter} | ${r.title} | ${r.access} | ${r.items.map(i => '`' + i + '`').join(', ') || 'none'} |`)
if (arg('--md')) fs.writeFileSync(arg('--md'), md.join('\n') + '\n')
console.log(`tasks ${rows.length}; recipe ${count('recipe')}, nbt ${count('nbt')}, source ${count('source')}, unreachable ${count('unreachable')}, advancement ${count('advancement')}, custom ${count('custom')}; flagged ${flagged.length}`)
for (const r of flagged) console.log(`  ${r.chapter}  ${r.title}  ${r.flag}  ${r.items.join(',')}`)
