// WinterBound: Echoes of the Star (0.5.0, original). Recipes for the Observatory items, the night-sky survey,
// and Frost Token keepsakes. Frost Tokens and Star Shards have no recipe: only the ledger issues them.

ServerEvents.tags('item', event => {
  // Twilight Forest's uncrafting table must never turn keepsakes back into tokens or open a gift's recipe.
  event.add('twilightforest:banned_uncrafting_ingredients', ['winterbound:frost_token', 'winterbound:star_shard'])
  event.add('twilightforest:banned_uncraftables', ['winterbound:wrapped_gift', 'winterbound:frost_laurel', 'winterbound:star_shard', 'winterbound:frost_token'])
})

ServerEvents.recipes(event => {
  // Star Lens: by hand, by Create sandpaper, or by Ars imbuement.
  event.shaped('winterbound:star_lens', [' G ', 'GAG', ' G '], { G: 'minecraft:glass', A: 'minecraft:amethyst_shard' }).id('winterbound:echoes/star_lens')
  event.custom({ type: 'create:sandpaper_polishing', ingredients: [{ item: 'minecraft:tinted_glass' }], results: [{ item: 'winterbound:star_lens' }] }).id('winterbound:echoes/star_lens_polishing')
  event.custom({ type: 'ars_nouveau:imbuement', count: 1, input: { item: 'minecraft:glass' }, output: 'winterbound:star_lens', pedestalItems: [], source: 500 }).id('winterbound:echoes/star_lens_imbuement')
  // Star Charts for the sky survey.
  event.shapeless('2x winterbound:star_chart', ['minecraft:paper', 'minecraft:paper', 'minecraft:ink_sac', 'minecraft:glowstone_dust']).id('winterbound:echoes/star_chart')
  event.shapeless('3x winterbound:star_chart', ['minecraft:paper', 'minecraft:paper', 'minecraft:paper', 'irons_spellbooks:common_ink']).id('winterbound:echoes/star_chart_ink')
  // Frost Token keepsakes and small conveniences. Nothing converts tokens into Hearth Coins or back.
  event.shaped('winterbound:frost_laurel', [' T ', 'TGT', ' T '], { T: 'winterbound:frost_token', G: 'minecraft:gold_ingot' }).id('winterbound:echoes/frost_laurel')
  event.shapeless('snowyspirit:snow_globe', ['winterbound:frost_token']).id('winterbound:echoes/token_snow_globe')
  event.shapeless('christmasfestivity:christmas_tree_star_topper_one', ['winterbound:frost_token', 'minecraft:gold_nugget']).id('winterbound:echoes/token_star_topper')
  event.shapeless('8x snowyspirit:glow_lights_prismatic', ['winterbound:frost_token', 'minecraft:glowstone_dust']).id('winterbound:echoes/token_lights')
  event.shapeless('waystones:warp_stone', ['winterbound:frost_token', 'winterbound:frost_token', 'minecraft:ender_pearl']).id('winterbound:echoes/token_warp_stone')

  // Selective cross-discipline routes (ADR-038): expedition finds feed magic and manufacturing. Each is an
  // alternative; the original recipes stay, and nothing here is cheaper than a full expedition.
  // Ice rune for frost mages from Twilight arctic fur (Ars imbuement apparatus).
  event.custom({ type: 'ars_nouveau:imbuement', count: 1, input: { item: 'irons_spellbooks:blank_rune' }, output: 'irons_spellbooks:ice_rune',
    pedestalItems: [{ item: { item: 'twilightforest:arctic_fur' } }, { item: { item: 'minecraft:blue_ice' } }, { item: { item: 'twilightforest:arctic_fur' } }], source: 1000 }).id('winterbound:echoes/ice_rune_imbuement')
  // Holy rune for healers from skyland moonstone.
  event.custom({ type: 'ars_nouveau:imbuement', count: 1, input: { item: 'irons_spellbooks:blank_rune' }, output: 'irons_spellbooks:holy_rune',
    pedestalItems: [{ item: { item: 'blue_skies:moonstone_shard' } }, { item: { item: 'minecraft:golden_apple' } }, { item: { item: 'blue_skies:moonstone_shard' } }], source: 1000 }).id('winterbound:echoes/holy_rune_imbuement')
  // Engineers stretch Hydra blood: heated Create mixing makes two fiery ingots from one blood and two iron.
  event.custom({ type: 'create:mixing', heatRequirement: 'heated', ingredients: [{ item: 'twilightforest:fiery_blood' }, { item: 'minecraft:iron_ingot' }, { item: 'minecraft:iron_ingot' }],
    results: [{ item: 'twilightforest:fiery_ingot', count: 2 }] }).id('winterbound:echoes/fiery_ingot_mixing')
})

// ---- Night-sky survey ---------------------------------------------------------------------------------------
// Use a Star Chart at night in the Overworld under open sky. Each 512x512-block region counts once per player and
// consumes one chart; refusals never consume it. Records live in the player's persistent data (capped at 64).
const WB_SURVEY_HINTS = [
  'Faint lights hang where the Northern Star once stood.',
  'A thread of light points toward the far forests beyond the portal.',
  'The aurora bends around an empty place in the sky.',
  'Something answers from above the clouds, in skies brighter than ours.',
  'The pattern is nearly whole. The star fell in pieces, but it fell near.'
]
ItemEvents.rightClicked('winterbound:star_chart', event => {
  // KubeJS 6: event.cancel() throws EventExit and ends the handler, so it must be the last call.
  try { wbSurvey(event) } catch (e) { console.error('[WinterBound survey] failed: ' + e) }
  event.cancel()
})
const wbSurvey = event => {
  const player = event.player
  const level = player.level
  if (level.isClientSide()) return
  if (global.wbProductionEligibility && global.wbProductionEligibility(player.server, player)) { player.tell(Text.gray('Surveys made in creative or developer mode are not recorded.')); return }
  if (String(level.dimension) !== 'minecraft:overworld') { player.tell(Text.gray('The Northern Star belongs to the Overworld sky. Survey from home.')); return }
  let time = Number(level.getDayTime()) % 24000
  if (time < 13000 || time > 23000) { player.tell(Text.gray('Wait for night: the stars are hidden by daylight.')); return }
  let above = player.blockPosition().above()
  if (!level.canSeeSky(above)) { player.tell(Text.gray('You need open sky above you. Step outside or climb higher.')); return }
  let data = player.persistentData
  let surveys = data.getCompound('winterbound_surveys')
  let region = `${Math.floor(player.x / 512)},${Math.floor(player.z / 512)}`
  if (surveys.contains(region)) { player.tell(Text.gray('You have already charted this part of the sky. Travel about 500 blocks to find a new view.')); return }
  if (surveys.size() >= 64) { player.tell(Text.gray('Your survey journal is full.')); return }
  surveys.putLong(region, Number(level.time))
  data.put('winterbound_surveys', surveys)
  event.item.shrink(1)
  let n = Number(surveys.size())
  level.spawnParticles('minecraft:end_rod', false, player.x, player.y + 2.5, player.z, 1.2, 1.0, 1.2, 24, 0.02)
  level.playSound(null, player.x, player.y, player.z, 'minecraft:block.amethyst_block.chime', 'players', 0.8, 1.2)
  player.tell(Text.aqua(`[Survey ${n}] ${WB_SURVEY_HINTS[Math.min(n, WB_SURVEY_HINTS.length) - 1]}`))
}
