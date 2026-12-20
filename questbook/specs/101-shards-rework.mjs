// 0.10 Shards of the Fallen Star rework (owner feedback 2026-12-20: "only a few quests in there and I can't figure out how
// to achieve half of these star fragments"). Run: node tools/Add-Quests.mjs questbook/specs/101-shards-rework.mjs
//
// One circle per Star Fragment source in WB_CAMPAIGN.fragmentSources. Each circle repeats the source's `how` text,
// names its prerequisites and links to the quest that actually recovers the shard. Its task is world-wide
// (winterbound_shard_<source without frag_>): it ticks for everyone once anyone on the server has recovered that shard,
// echoes included. The trackers have no dependencies, so they show progress from the first day.
// Rows run peaceful first; the validator checks that every source has exactly one tracker here.
import fs from 'node:fs'
import vm from 'node:vm'

const ctx = vm.createContext({ global: {}, ServerEvents: { tags() {} } })
vm.runInContext(fs.readFileSync('kubejs/server_scripts/25_campaign_definitions.js', 'utf8'), ctx)
const SRC = ctx.global.WB_CAMPAIGN.fragmentSources
const quests = new Map()
for (const f of fs.readdirSync('questbook/chapters')) {
  const ch = JSON.parse(fs.readFileSync('questbook/chapters/' + f, 'utf8'))
  for (const q of ch.quests) quests.set(q.id, { ...q, chapterTitle: ch.title })
}
const plain = s => String(s).replace(/&[0-9a-fk-or]/g, '')
// Community milestones point at their project's diamond.
const MILESTONE_QUEST = { northern_observatory_built: '5A27C4B18E933009', winter_guard_ready: '5A27C4B18E93300A' }
// The steps before each deed, as a player would follow them (chapter quests, not every inherited edge).
const BEFORE = {
  frag_tf_quest_ram: 'Into the Twilight, then Rules of the Twilight.',
  frag_tf_cartographer: 'Into the Twilight, then Rules of the Twilight.',
  frag_tf_naga: 'Into the Twilight (Exploring the North).',
  frag_tf_hydra: 'The Naga, the Lich Tower, the Swamp Labyrinth and the Minoshroom.',
  frag_tf_ur_ghast: 'The Naga and the Lich, then a trophy on the pedestal, the Knight Phantoms and the Ghast Trap.',
  frag_tf_snow_queen: "The Naga, the Lich Tower, the Yeti's Lair and the Glacier.",
  frag_bs_two_skies: "The Gatekeeper's House, then Forever Bright and Forever Dawn.",
  frag_bs_wanderer: 'Two Skies.',
  frag_bs_alchemy: "Two Skies, a Wizard's Tower and the Alchemist.",
  frag_bs_summoner: "Two Skies, then a Wizard's Tower.",
  frag_bs_alchemist: "Two Skies, then a Wizard's Tower.",
  frag_bs_crusher: 'The Summoner, then Heart of Nature.',
  frag_bs_arachnarch: "The Alchemist, then the Spider's Lair.",
  frag_ow_cartographer: 'Waystones of the North, then Finding the Way.',
  frag_ow_gingerbread: 'Cartographer of the North.',
  frag_ow_strange_caves: 'The Gingerbread Town.',
  frag_ow_deep_dark: 'Delver of Strange Caves.',
  frag_nether_keep: 'Into the Nether, the Fortress, then Remnants of a Bastion.',
  frag_end_city: 'Remnants of a Bastion, then The End. Someone on the server must have beaten the dragon.',
  frag_ow_frostmaw: 'The Arms and Armour chapter up to the Ferrous Wroughtnaut.',
  frag_hunt_wither: 'Nothing: open it in Legendary Hunts whenever you are ready.',
  frag_hunt_monstrosity: 'Nothing: open it in Legendary Hunts whenever you are ready.',
  frag_hunt_dragon: 'Nothing: open it in Legendary Hunts whenever you are ready.',
  frag_research_survey: "Corwin's Journal, A Lens Ground by Hand, then Charting the Winter Sky.",
  frag_research_rituals: 'The Magic chapter up to Keeper of Your Own Brazier.',
  frag_engineering_express: 'The Engineering chapter up to All Aboard.',
  frag_hearth_master_chef: 'A Delivery for the Bakery and Cooked from Scratch.',
  frag_wildlife_shepherd: 'A Loyal Friend, Two by Two and Honey Without Stings.',
  frag_festive_gifts: 'Paper and Ribbon, Wrapped with Care, Gift Giver and Gifts for the Night Watch.',
  frag_community_observatory: 'The Observatory project opens after the Northern Railway.',
  frag_community_guard: 'The Winter Guard project opens once the Observatory is established.'
}
const ROWS = [
  ['frag_community_observatory', 'frag_community_guard', 'frag_research_survey', 'frag_research_rituals'],
  ['frag_engineering_express', 'frag_hearth_master_chef', 'frag_wildlife_shepherd', 'frag_festive_gifts'],
  ['frag_ow_cartographer', 'frag_ow_gingerbread', 'frag_ow_strange_caves', 'frag_ow_deep_dark', 'frag_nether_keep', 'frag_end_city'],
  ['frag_tf_quest_ram', 'frag_tf_cartographer', 'frag_tf_naga', 'frag_tf_hydra', 'frag_tf_ur_ghast', 'frag_tf_snow_queen'],
  ['frag_bs_two_skies', 'frag_bs_wanderer', 'frag_bs_alchemy', 'frag_bs_summoner', 'frag_bs_alchemist', 'frag_bs_crusher', 'frag_bs_arachnarch'],
  ['frag_ow_frostmaw', 'frag_hunt_wither', 'frag_hunt_monstrosity', 'frag_hunt_dragon']
]
const PLACE = { twilight: 'Twilight Forest', skies: 'Skylands', overworld: 'Far afield', research: 'Research', engineering: 'Engineering', festive: 'Home and village', community: 'Community project' }
const X0 = 7.5, DX = 1.5, Y0 = -3.75, DY = 1.5
const tracker = (fid, x, y) => {
  const d = SRC[fid]
  const target = d.quest || MILESTONE_QUEST[d.milestone]
  const q = quests.get(target)
  if (!q) throw new Error(`${fid}: quest ${target} not found`)
  const link = { text: `» Open ${plain(q.title)} (${plain(q.chapterTitle)})`, color: 'gold', underlined: true, clickEvent: { action: 'change_page', value: target } }
  return {
    scope: 'optional', x, y, title: d.label, subtitle: `${PLACE[d.category]}, ${d.combat ? 'a fight' : 'no fighting'}`, icon: q.icon || 'winterbound:star_shard',
    description: [d.how, '', `&7Before it:&r ${BEFORE[fid]}`, '', JSON.stringify(link)],
    tasks: [{ type: 'custom', tags: ['winterbound_shard_' + fid.slice(5)], title: 'Recovered by anyone on the server', icon: 'winterbound:star_shard' }]
  }
}
const all = new Set(Object.keys(SRC))
const trackers = []
ROWS.forEach((row, r) => row.forEach((fid, c) => { all.delete(fid); trackers.push(tracker(fid, X0 + c * DX, Y0 + r * DY)) }))
if (all.size) throw new Error('fragment sources without a row: ' + [...all].join(', '))
for (const fid of Object.keys(BEFORE)) if (!SRC[fid]) throw new Error('unknown source ' + fid)

const INTRO = '5A27C4B2001A0001', TWILIGHT = '5A27C4B2001A0002', SKIES = '5A27C4B2001A0003', PEACEFUL = '5A27C4B2001A0004'
const LAST = '5A27C4B2001A0005', COMMUNITY = '5A27C4B18E93300B', FINDER = '5A27C4B18E933011'
export default [{
  chapter: 'c_shards.json',
  quests: trackers,
  move: [
    { id: INTRO, x: 0, y: 0, description: [
      "Corwin's notes say the shards answer to remarkable deeds, not to digging. Every circle on the right is one shard, and the deed that brings it home.",
      'Rows, top to bottom: the community and research, crafts and kindness, exploring the North, the Twilight Forest, the Skylands and legendary hunts. Peaceful deeds come first in each row, and more than half need no fighting.',
      'Open a circle to see exactly what to do and where. Its gold link opens the quest that recovers the shard. A circle fills for everyone the first time anyone on the server finishes that deed.',
      'A group needs twelve (ten alone, fourteen for a large group). Deeds done before the Observatory is established are kept as echoes and count once it opens. &f/winterbound fragments&r shows the same list in chat.'] },
    { id: COMMUNITY, x: 0, y: -3.5 },
    { id: TWILIGHT, x: 2.5, y: -2 },
    { id: PEACEFUL, x: 2.5, y: 0, description: [
      'The first two rows and the first circles of every other row need no sword: the sky survey, rituals, a long train ride, a master chef\'s table, a shepherd\'s herd, gifts, far landscapes, strange caves, the Questing Ram and the Skyland roads.',
      'Pick one that suits you and open its circle for directions.'] },
    { id: SKIES, x: 2.5, y: 2 },
    { id: FINDER, x: 4.75, y: -1.5, description: [
      'Be the first on the server to complete one of the shard deeds. Your name is recorded beside the shard, and you receive a Star Shard Keepsake.',
      'If friends have found the easy ones, the circles that are still empty show plenty more.'] },
    { id: LAST, x: 4.75, y: 1.75 }
  ]
}]
