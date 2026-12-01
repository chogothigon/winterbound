#!/usr/bin/env node
// Generates WinterBound's Pufferfish's Skills data pack (original trees) into
// kubejs/data/puffish_skills/puffish_skills/. Run: node tools/Build-Skills.mjs [--check]
// Design rules (docs/SKILLS-PLAN.md): every role is optional, gains experience only from its own
// activity, perks are small (no single perk above ~10%), free respec via /winterbound skills reset.
// Experience marked "script" is granted by kubejs/server_scripts/40_skills.js with its own caps.
import fs from 'node:fs'
import path from 'node:path'

const OUT = 'kubejs/data/puffish_skills/puffish_skills'
const check = process.argv.includes('--check')

const item = id => ({ type: 'item', data: { item: id } })
const effect = id => ({ type: 'effect', data: { effect: id } })
const attr = (attribute, value, operation = 'addition') => ({ type: 'puffish_skills:attribute', data: { attribute, value, operation } })
const tag = t => ({ type: 'puffish_skills:tag', data: { tag: t } })
const frame = f => ({ type: 'advancement', data: { frame: f } })

// Experience helpers (data-driven sources).
const tagged = (source, getter, itemTag, xp) => ({
  type: `puffish_skills:${source}`,
  data: {
    variables: { matches: { operations: [{ type: getter }, { type: 'puffish_skills:test', data: { item: `#${itemTag}` } }] } },
    experience: `matches * ${xp}`
  }
})
const curve = (base, step, cap) => ({ type: 'expression', data: { expression: `min(${base} + level * ${step}, ${cap})` } })

// Trees: nodes are [key, gridX, gridY, definition, parentKey|null]. Grid unit = 48 px.
const ROLES = {
  farmer: {
    title: 'Farmer & Chef', icon: item('minecraft:wheat'), background: 'textures/block/farmland_moist.png',
    description: 'Grow, harvest and cook for the settlement. Experience comes from harvesting mature crops (script), cooking and eating proper meals.',
    curve: curve(40, 25, 300),
    sources: [
      tagged('craft_item', 'get_crafted_item_stack', 'winterbound:skills/meals', 4),
      tagged('smelt_item', 'get_smelted_item_stack', 'winterbound:skills/cooked', 1),
      tagged('eat_food', 'get_eaten_item_stack', 'winterbound:skills/meals', 3)
    ],
    defs: {
      roots: { title: 'Patient Hands', description: 'Mature harvests have a 5% chance to yield one extra crop.', icon: item('minecraft:wooden_hoe'), frame: frame('goal'), rewards: [tag('wb_perk_bountiful_1')] },
      bountiful: { title: 'Bountiful Rows', description: 'A further 5% chance of one extra crop (10% total).', icon: item('minecraft:carrot'), rewards: [tag('wb_perk_bountiful_2')] },
      sturdy: { title: 'Field Stamina', description: '+3% sprinting speed.', icon: effect('speed'), rewards: [attr('puffish_attributes:sprinting_speed', 0.03, 'multiply_base')] },
      hearty: { title: 'Hearty Cooking', description: 'Proper meals restore 1 extra hunger point.', icon: item('farmersdelight:cooking_pot'), rewards: [tag('wb_perk_hearty')] },
      healing: { title: 'Good Food, Good Health', description: '+5% healing received.', icon: effect('regeneration'), rewards: [attr('puffish_attributes:healing', 0.05, 'multiply_base')] },
      regen: { title: 'Warm Kitchen', description: '+5% natural regeneration.', icon: item('minecraft:campfire'), rewards: [attr('puffish_attributes:natural_regeneration', 0.05, 'multiply_base')] },
      reach: { title: 'Long Rows', description: '+0.5 block reach.', icon: item('minecraft:iron_hoe'), rewards: [attr('forge:block_reach', 0.5)] },
      cap: { title: 'Harvest Festival', description: 'Proper meals also restore 1 extra saturation.', icon: item('minecraft:cake'), frame: frame('challenge'), rewards: [tag('wb_perk_feast')] }
    },
    nodes: [['root', 0, 0, 'roots', null], ['b1', -1, -1, 'bountiful', 'root'], ['b2', -2, -1, 'sturdy', 'b1'], ['b3', -3, 0, 'reach', 'b2'],
      ['c1', 1, -1, 'hearty', 'root'], ['c2', 2, -1, 'healing', 'c1'], ['c3', 3, 0, 'regen', 'c2'], ['cap', 0, 2, 'cap', null]],
    extraLinks: [['b3', 'cap'], ['c3', 'cap']]
  },
  builder: {
    title: 'Builder', icon: item('minecraft:bricks'), background: 'textures/block/spruce_planks.png',
    description: 'Shape homes and the settlement. Experience comes from crafting and firing building materials, never from placing or breaking blocks.',
    curve: curve(40, 25, 300),
    sources: [
      tagged('craft_item', 'get_crafted_item_stack', 'winterbound:skills/building', 1),
      tagged('smelt_item', 'get_smelted_item_stack', 'winterbound:skills/building_fired', 1)
    ],
    defs: {
      roots: { title: 'Steady Footing', description: '+10% fall damage reduction.', icon: item('minecraft:scaffolding'), frame: frame('goal'), rewards: [attr('puffish_attributes:fall_reduction', 0.1)] },
      reach1: { title: 'Long Arms', description: '+0.5 block reach.', icon: item('minecraft:ladder'), rewards: [attr('forge:block_reach', 0.5)] },
      reach2: { title: 'Scaffold Sense', description: '+0.5 block reach.', icon: item('minecraft:scaffolding'), rewards: [attr('forge:block_reach', 0.5)] },
      axe: { title: 'Carpenter', description: '+6% axe speed.', icon: item('minecraft:iron_axe'), rewards: [attr('puffish_attributes:axe_speed', 0.06, 'multiply_base')] },
      shovel: { title: 'Groundworks', description: '+6% shovel speed.', icon: item('minecraft:iron_shovel'), rewards: [attr('puffish_attributes:shovel_speed', 0.06, 'multiply_base')] },
      pick: { title: 'Mason', description: '+6% pickaxe speed.', icon: item('minecraft:stone_bricks'), rewards: [attr('puffish_attributes:pickaxe_speed', 0.06, 'multiply_base')] },
      fall: { title: 'Roofer', description: 'Another +10% fall damage reduction.', icon: item('minecraft:feather'), rewards: [attr('puffish_attributes:fall_reduction', 0.1)] },
      cap: { title: 'Master Builder', description: '+0.5 block reach and +4% movement speed.', icon: item('minecraft:bell'), frame: frame('challenge'), rewards: [attr('forge:block_reach', 0.5), attr('minecraft:generic.movement_speed', 0.04, 'multiply_base')] }
    },
    nodes: [['root', 0, 0, 'roots', null], ['a1', -1, -1, 'reach1', 'root'], ['a2', -2, -1, 'reach2', 'a1'], ['a3', -3, 0, 'fall', 'a2'],
      ['t1', 1, -1, 'axe', 'root'], ['t2', 2, -1, 'pick', 't1'], ['t3', 3, 0, 'shovel', 't2'], ['cap', 0, 2, 'cap', null]],
    extraLinks: [['a3', 'cap'], ['t3', 'cap']]
  },
  engineer: {
    title: 'Engineer', icon: item('create:cogwheel'), background: 'textures/block/andesite.png',
    description: 'Build machines and factories. Experience comes from crafting Create components and machines.',
    curve: curve(40, 25, 300),
    sources: [tagged('craft_item', 'get_crafted_item_stack', 'winterbound:skills/engineering', 2)],
    defs: {
      roots: { title: 'Mechanic', description: '+5% pickaxe speed.', icon: item('create:wrench'), frame: frame('goal'), rewards: [attr('puffish_attributes:pickaxe_speed', 0.05, 'multiply_base')] },
      reach1: { title: 'Machine Reach', description: '+0.5 block reach.', icon: item('create:shaft'), rewards: [attr('forge:block_reach', 0.5)] },
      reach2: { title: 'Gantry Reach', description: '+0.5 block reach.', icon: item('create:gantry_shaft'), rewards: [attr('forge:block_reach', 0.5)] },
      tough: { title: 'Workshop Apron', description: '+1 armor.', icon: item('minecraft:leather_chestplate'), rewards: [attr('minecraft:generic.armor', 1)] },
      kb: { title: 'Planted Stance', description: '+5% knockback resistance.', icon: item('create:andesite_casing'), rewards: [attr('minecraft:generic.knockback_resistance', 0.05)] },
      axe: { title: 'Millwright', description: '+5% axe speed.', icon: item('create:water_wheel'), rewards: [attr('puffish_attributes:axe_speed', 0.05, 'multiply_base')] },
      fall: { title: 'Rail Hand', description: '+10% fall damage reduction.', icon: item('create:track'), rewards: [attr('puffish_attributes:fall_reduction', 0.1)] },
      cap: { title: 'Chief Engineer', description: '+5% mining speed.', icon: item('create:precision_mechanism'), frame: frame('challenge'), rewards: [attr('puffish_attributes:mining_speed', 0.05, 'multiply_base')] }
    },
    nodes: [['root', 0, 0, 'roots', null], ['a1', -1, -1, 'reach1', 'root'], ['a2', -2, -1, 'reach2', 'a1'], ['a3', -3, 0, 'fall', 'a2'],
      ['t1', 1, -1, 'tough', 'root'], ['t2', 2, -1, 'kb', 't1'], ['t3', 3, 0, 'axe', 't2'], ['cap', 0, 2, 'cap', null]],
    extraLinks: [['a3', 'cap'], ['t3', 'cap']]
  },
  explorer: {
    title: 'Explorer', icon: item('minecraft:compass'), background: 'textures/block/snow.png',
    description: 'Travel the frozen North. Experience comes from reaching new regions of the world (script, each region counts once).',
    curve: curve(30, 15, 200),
    sources: [],
    defs: {
      roots: { title: 'Trail Legs', description: '+3% sprinting speed.', icon: item('minecraft:leather_boots'), frame: frame('goal'), rewards: [attr('puffish_attributes:sprinting_speed', 0.03, 'multiply_base')] },
      sprint: { title: 'Long Strides', description: '+3% sprinting speed.', icon: effect('speed'), rewards: [attr('puffish_attributes:sprinting_speed', 0.03, 'multiply_base')] },
      cold1: { title: 'Thick Skin', description: '5% cold dampening.', icon: item('minecraft:snowball'), rewards: [attr('cold_sweat:cold_dampening', 0.05)] },
      cold2: { title: 'Northern Blood', description: 'Another 5% cold dampening.', icon: item('minecraft:powder_snow_bucket'), rewards: [attr('cold_sweat:cold_dampening', 0.05)] },
      fall: { title: 'Sure-Footed', description: '+10% fall damage reduction.', icon: item('minecraft:feather'), rewards: [attr('puffish_attributes:fall_reduction', 0.1)] },
      jump: { title: 'Drift Hopper', description: '+5% jump strength.', icon: effect('jump_boost'), rewards: [attr('puffish_attributes:jump', 0.05, 'multiply_base')] },
      kb: { title: 'Windbreak', description: '+5% knockback resistance.', icon: item('minecraft:spruce_sapling'), rewards: [attr('minecraft:generic.knockback_resistance', 0.05)] },
      cap: { title: 'Pathfinder', description: '+4% movement speed.', icon: item('minecraft:filled_map'), frame: frame('challenge'), rewards: [attr('minecraft:generic.movement_speed', 0.04, 'multiply_base')] }
    },
    nodes: [['root', 0, 0, 'roots', null], ['a1', -1, -1, 'sprint', 'root'], ['a2', -2, -1, 'jump', 'a1'], ['a3', -3, 0, 'fall', 'a2'],
      ['t1', 1, -1, 'cold1', 'root'], ['t2', 2, -1, 'cold2', 't1'], ['t3', 3, 0, 'kb', 't2'], ['cap', 0, 2, 'cap', null]],
    extraLinks: [['a3', 'cap'], ['t3', 'cap']]
  },
  warrior: {
    title: 'Warrior', icon: item('minecraft:iron_sword'), background: 'textures/block/stone_bricks.png',
    description: 'Defend the roads. Experience comes from defeating hostile creatures, with per-area farming limits.',
    curve: curve(40, 25, 300),
    sources: [{
      type: 'puffish_skills:kill_entity',
      data: {
        variables: {
          dropped_xp: { operations: [{ type: 'get_dropped_experience' }] },
          max_health: { operations: [{ type: 'get_killed_living_entity' }, { type: 'get_max_health' }] }
        },
        experience: 'min(dropped_xp + max_health / 20, 25)',
        anti_farming: { limit_per_chunk: 12, reset_after_seconds: 300 }
      }
    }],
    defs: {
      roots: { title: 'Guard Training', description: '+1 armor.', icon: item('minecraft:iron_chestplate'), frame: frame('goal'), rewards: [attr('minecraft:generic.armor', 1)] },
      armor: { title: 'Shield Wall', description: '+1 armor.', icon: item('minecraft:shield'), rewards: [attr('minecraft:generic.armor', 1)] },
      kb: { title: 'Braced', description: '+5% knockback resistance.', icon: item('minecraft:anvil'), rewards: [attr('minecraft:generic.knockback_resistance', 0.05)] },
      heal: { title: 'Field Dressing', description: '+5% healing received.', icon: effect('regeneration'), rewards: [attr('puffish_attributes:healing', 0.05, 'multiply_base')] },
      melee1: { title: 'Drilled Strikes', description: '+3% melee damage.', icon: item('minecraft:iron_axe'), rewards: [attr('puffish_attributes:melee_damage', 0.03, 'multiply_base')] },
      melee2: { title: 'Veteran Strikes', description: '+3% melee damage.', icon: item('minecraft:diamond_sword'), rewards: [attr('puffish_attributes:melee_damage', 0.03, 'multiply_base')] },
      toughness: { title: 'Toughened', description: '+1 armor toughness.', icon: item('minecraft:iron_block'), rewards: [attr('minecraft:generic.armor_toughness', 1)] },
      cap: { title: 'Winter Guard', description: '+1 heart.', icon: effect('health_boost'), frame: frame('challenge'), rewards: [attr('minecraft:generic.max_health', 2)] }
    },
    nodes: [['root', 0, 0, 'roots', null], ['a1', -1, -1, 'armor', 'root'], ['a2', -2, -1, 'kb', 'a1'], ['a3', -3, 0, 'toughness', 'a2'],
      ['t1', 1, -1, 'melee1', 'root'], ['t2', 2, -1, 'heal', 't1'], ['t3', 3, 0, 'melee2', 't2'], ['cap', 0, 2, 'cap', null]],
    extraLinks: [['a3', 'cap'], ['t3', 'cap']]
  },
  gunsmith: {
    title: 'Gunsmith', icon: item('minecraft:crossbow'), background: 'textures/block/smithing_table_top.png',
    description: 'Range discipline. Experience comes from hostile creatures defeated with firearms (script, capped). TaCZ exposes no reload or recoil attributes, so perks are general.',
    curve: curve(40, 25, 300),
    sources: [],
    defs: {
      roots: { title: 'Range Safety', description: '+4% ranged damage resistance.', icon: item('minecraft:target'), frame: frame('goal'), rewards: [attr('puffish_attributes:ranged_resistance', 0.04, 'multiply_base')] },
      move: { title: 'Light Kit', description: '+3% sprinting speed.', icon: effect('speed'), rewards: [attr('puffish_attributes:sprinting_speed', 0.03, 'multiply_base')] },
      kb: { title: 'Firm Stance', description: '+5% knockback resistance.', icon: item('minecraft:iron_block'), rewards: [attr('minecraft:generic.knockback_resistance', 0.05)] },
      res: { title: 'Cover Discipline', description: '+4% ranged damage resistance.', icon: item('minecraft:shield'), rewards: [attr('puffish_attributes:ranged_resistance', 0.04, 'multiply_base')] },
      bow: { title: 'Fletcher', description: '+5% bow projectile speed.', icon: item('minecraft:bow'), rewards: [attr('puffish_attributes:bow_projectile_speed', 0.05, 'multiply_base')] },
      xbow: { title: 'Bolt Maker', description: '+5% crossbow projectile speed.', icon: item('minecraft:crossbow'), rewards: [attr('puffish_attributes:crossbow_projectile_speed', 0.05, 'multiply_base')] },
      armor: { title: 'Padded Vest', description: '+1 armor.', icon: item('minecraft:leather_chestplate'), rewards: [attr('minecraft:generic.armor', 1)] },
      cap: { title: 'Marksman', description: '+3% movement speed.', icon: item('minecraft:spyglass'), frame: frame('challenge'), rewards: [attr('minecraft:generic.movement_speed', 0.03, 'multiply_base')] }
    },
    nodes: [['root', 0, 0, 'roots', null], ['a1', -1, -1, 'move', 'root'], ['a2', -2, -1, 'kb', 'a1'], ['a3', -3, 0, 'armor', 'a2'],
      ['t1', 1, -1, 'res', 'root'], ['t2', 2, -1, 'bow', 't1'], ['t3', 3, 0, 'xbow', 't2'], ['cap', 0, 2, 'cap', null]],
    extraLinks: [['a3', 'cap'], ['t3', 'cap']]
  },
  magician: {
    title: 'Magician', icon: item('ars_nouveau:novice_spell_book'), background: 'textures/block/amethyst_block.png',
    description: 'Study Ars Nouveau and Iron\'s Spells. Experience comes from casting spells (script, rate-limited).',
    curve: curve(40, 25, 300),
    sources: [],
    defs: {
      roots: { title: 'Apprentice', description: '+10 Iron\'s Spells max mana.', icon: item('ars_nouveau:source_gem'), frame: frame('goal'), rewards: [attr('irons_spellbooks:max_mana', 10)] },
      mana2: { title: 'Deep Reserves', description: '+10 Iron\'s Spells max mana.', icon: item('minecraft:amethyst_shard'), rewards: [attr('irons_spellbooks:max_mana', 10)] },
      regen: { title: 'Steady Breath', description: '+5% Iron\'s Spells mana regeneration.', icon: effect('regeneration'), rewards: [attr('irons_spellbooks:mana_regen', 0.05, 'multiply_base')] },
      cd: { title: 'Quick Recall', description: '+3% cooldown reduction.', icon: item('minecraft:clock'), rewards: [attr('irons_spellbooks:cooldown_reduction', 0.03, 'multiply_base')] },
      ars1: { title: 'Source Attunement', description: '+15 Ars Nouveau max mana.', icon: item('ars_nouveau:source_jar'), rewards: [attr('ars_nouveau:ars_nouveau.perk.max_mana', 15)] },
      ars2: { title: 'Source Flow', description: '+1 Ars Nouveau mana regeneration.', icon: item('ars_nouveau:magebloom'), rewards: [attr('ars_nouveau:ars_nouveau.perk.mana_regen', 1)] },
      res: { title: 'Warding', description: '+4% magic damage resistance.', icon: item('minecraft:enchanted_book'), rewards: [attr('puffish_attributes:magic_resistance', 0.04, 'multiply_base')] },
      cap: { title: 'Archmage of the North', description: '+3% spell power.', icon: item('minecraft:nether_star'), frame: frame('challenge'), rewards: [attr('irons_spellbooks:spell_power', 0.03, 'multiply_base')] }
    },
    nodes: [['root', 0, 0, 'roots', null], ['a1', -1, -1, 'mana2', 'root'], ['a2', -2, -1, 'regen', 'a1'], ['a3', -3, 0, 'cd', 'a2'],
      ['t1', 1, -1, 'ars1', 'root'], ['t2', 2, -1, 'ars2', 't1'], ['t3', 3, 0, 'res', 't2'], ['cap', 0, 2, 'cap', null]],
    extraLinks: [['a3', 'cap'], ['t3', 'cap']]
  }
}

const files = {}
const put = (rel, obj) => { files[path.join(OUT, rel).replace(/\\/g, '/')] = JSON.stringify(obj, null, 2) + '\n' }
put('config.json', { version: 3, categories: Object.keys(ROLES) })
for (const [id, r] of Object.entries(ROLES)) {
  put(`categories/${id}/category.json`, {
    title: r.title, description: r.description, icon: r.icon, background: r.background,
    unlocked_by_default: true, starting_points: 0
  })
  put(`categories/${id}/definitions.json`, r.defs)
  const skills = {}
  for (const [key, gx, gy, def] of r.nodes) {
    if (!r.defs[def]) throw new Error(`${id}: missing definition ${def}`)
    skills[key] = { x: gx * 48, y: gy * 48, definition: def, ...(key === 'root' ? { root: true } : {}) }
  }
  put(`categories/${id}/skills.json`, skills)
  const links = r.nodes.filter(n => n[4]).map(n => [n[4], n[0]]).concat(r.extraLinks || [])
  for (const [a, b] of links) if (!skills[a] || !skills[b]) throw new Error(`${id}: bad link ${a}-${b}`)
  put(`categories/${id}/connections.json`, { normal: { bidirectional: links } })
  put(`categories/${id}/experience.json`, { experience_per_level: r.curve, sources: r.sources })
}

let drift = 0
for (const [f, text] of Object.entries(files)) {
  const cur = fs.existsSync(f) ? fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n') : null
  if (cur === text) continue
  drift++
  if (check) console.error(`out of date: ${f}`)
  else { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text) }
}
if (check && drift) { console.error(`${drift} skill file(s) out of date; run node tools/Build-Skills.mjs`); process.exit(1) }
console.log(`${check ? 'checked' : 'wrote'} ${Object.keys(files).length} skill files (${Object.keys(ROLES).length} trees)${check ? '' : `, ${drift} changed`}`)
