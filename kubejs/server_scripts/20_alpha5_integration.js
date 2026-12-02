// WinterBound alpha.5 cross-mod integration (original). Proves systems interact rather than coexist:
// 1. Gunsmithing draws on Create manufacturing tiers instead of raw iron alone.
// 2. Mages can make the same precision part through Ars Nouveau, so engineering is not mandatory.
// 3. Engineers can make Source Gems with heated Create mixing, so magic is not mandatory for source either.
// 4. Duplicate festive foods share tags so any mod's candy cane, gingerbread man, eggnog or chocolate bar works.
// Decorative blocks, food and basic tools are untouched. No endgame gates are introduced here.

const WB_GUN_TIERS = {
  // Tier 1 "frontier": historical and simple actions; Create iron sheets from a basic press.
  frontier: ['b93r', 'cz75', 'deagle', 'deagle_golden', 'glock_17', 'hk_mk23', 'lonetrail', 'm1911', 'm9a4', 'p320', 'rhino357',
    'taurus500', 'taurus943', 'tec_9', 'timeless50', 'm1866', 'springfield1873', 'kar98', 'db_short', 'db_long', 'm1897', 'm870'],
  // Tier 2 "workshop": automatic and modern weapons; one Create precision mechanism (brass age).
  workshop: ['hk_mp5a5', 'hk_mp7a1', 'p90', 'ump45', 'uzi', 'vector45', 'ak12', 'ak47', 'ak74m', 'aug', 'fn_fal', 'g36k', 'hcar',
    'hk416d', 'hk_g3', 'm16a1', 'm16a4', 'm4a1', 'mcx_spear_lt', 'mk18', 'qbz_191', 'qbz_95', 'qr_24', 'scar_h', 'scar_l', 'type_81',
    'urgi', 'mk14', 'scar_mk20', 'sks_tactical', 'spr15hb', 'aa12', 'm1014', 'spas_12', 'm700', 'svd'],
  // Tier 3 "heavy": machine guns, anti-materiel rifles and launchers; two mechanisms and sturdy sheets (late Create).
  heavy: ['fn_evolys', 'm249', 'minigun', 'pkm', 'rpk', 'ai_awp', 'hm50b', 'm107', 'm95', 'mrad', 'm320', 'rpg7']
}
const WB_TIER_EXTRA = {
  frontier: [{ item: { item: 'create:iron_sheet' }, count: 2 }],
  workshop: [{ item: { item: 'create:iron_sheet' }, count: 2 }, { item: { item: 'create:precision_mechanism' }, count: 1 }],
  heavy: [{ item: { item: 'create:sturdy_sheet' }, count: 2 }, { item: { item: 'create:precision_mechanism' }, count: 2 }]
}

const WB_FESTIVE = {
  candy_canes: ['create_confectionery:candy_cane', 'snowyspirit:candy_cane', 'maidensmerrymaking:candy_cane', 'christmasfestivity:candy_canes'],
  gingerbread_men: ['create_confectionery:gingerbread_man', 'christmasfestivity:gingerbread_man', 'festive_delight:gingerbread_man'],
  eggnog: ['snowyspirit:eggnog', 'christmasfestivity:eggnog'],
  chocolate_bars: ['create_confectionery:full_chocolate_bar', 'christmasfestivity:chocolate_bar']
}

// Rhino rejects block-scoped declarations repeated inside loops, so tag each group through a helper.
const wbTagFestiveGroup = (event, tag, items) => {
  let found = items.filter(id => Item.exists(id))
  if (found.length == 0) return
  event.add('winterbound:' + tag, found)
  event.add('forge:' + tag, found)
}

ServerEvents.tags('item', event => {
  Object.keys(WB_FESTIVE).forEach(tag => wbTagFestiveGroup(event, tag, WB_FESTIVE[tag]))
})

ServerEvents.recipes(event => {
  // Gun smith table: needs a basic Create press line (iron sheets) and an andesite casing, not just an iron block.
  event.shaped('tacz:gun_smith_table', ['LLL', 'SCS', 'I I'], {
    L: '#minecraft:logs', S: 'create:iron_sheet', C: 'create:andesite_casing', I: '#forge:ingots/iron'
  }).id('winterbound:alpha5/gun_smith_table')
  event.remove({ id: 'tacz:gun_smith_table' })

  // Re-tier every default-pack gun recipe by adding Create components on top of the original materials.
  const tierOf = {}
  for (const [tier, ids] of Object.entries(WB_GUN_TIERS)) for (const id of ids) tierOf[`tacz:${id}`] = tier
  const replacements = []
  event.forEachRecipe({ type: 'tacz:gun_smith_table_crafting' }, recipe => {
    const json = JSON.parse(recipe.json.toString())
    if (!json.result || json.result.type !== 'gun') return
    const tier = tierOf[json.result.id]
    if (!tier) return
    json.materials = (json.materials || []).concat(WB_TIER_EXTRA[tier])
    replacements.push({ id: String(recipe.getId()), json: json })
  })
  for (const r of replacements) {
    event.remove({ id: r.id })
    event.custom(r.json).id(`winterbound:alpha5/guns/${r.id.replace(':', '/')}`)
  }
  console.info(`[WinterBound alpha5] Re-tiered ${replacements.length} gunsmith recipes with Create components`)

  // Magic route to an engineering part: Ars enchanting apparatus makes a precision mechanism.
  event.custom({
    type: 'ars_nouveau:enchanting_apparatus',
    keepNbtOfReagent: false,
    reagent: [{ item: 'create:golden_sheet' }],
    pedestalItems: [{ item: 'create:cogwheel' }, { item: 'create:cogwheel' }, { item: 'create:shaft' }, { item: 'create:shaft' },
      { tag: 'forge:gems/source' }, { tag: 'forge:gems/source' }],
    output: { item: 'create:precision_mechanism' },
    sourceCost: 1500
  }).id('winterbound:alpha5/precision_mechanism_by_apparatus')

  // Engineering route to source: heated mixing of lapis and amethyst yields Source Gems.
  event.custom({
    type: 'create:mixing',
    heatRequirement: 'heated',
    ingredients: [{ tag: 'forge:gems/lapis' }, { item: 'minecraft:amethyst_shard' }],
    results: [{ item: 'ars_nouveau:source_gem' }]
  }).id('winterbound:alpha5/source_gem_by_mixing')

  // Festive duplicates: any mod's version satisfies any recipe that asked for one specific mod's item.
  for (const [tag, items] of Object.entries(WB_FESTIVE)) {
    for (const id of items) if (Item.exists(id)) event.replaceInput({ input: id }, id, `#winterbound:${tag}`)
  }
})

// Guns are ranged weapons: TaCZ bullet damage types join the vanilla projectile tag, so ranged immunities
// (the Wither's armored phase, Endermen dodging) apply to bullets exactly as they do to arrows.
ServerEvents.tags('damage_type', event => {
  event.add('minecraft:is_projectile', ['tacz:bullet', 'tacz:bullet_ignore_armor', 'tacz:bullet_void', 'tacz:bullet_void_ignore_armor'])
})

// 0.9.0 (ADR-053): the Wither's armoured phase (below half health) rejects arrow entities by class, not by the damage
// tag above, so bullets went straight through it. Bullets now share the arrows' rule. Only the Wither is affected.
EntityEvents.hurt(event => {
  const target = event.entity
  if (!target || String(target.type) !== 'minecraft:wither') return
  const direct = event.source.immediate
  if (!direct || String(direct.type).indexOf('tacz:bullet') < 0) return
  let powered = false
  try { powered = !!target.isPowered() } catch (e) { powered = false }
  if (powered) event.cancel()
})
