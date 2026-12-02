// WinterBound: The Longest Night blocks and keepsakes (0.6.0, original). Blocks use vanilla textures by reference;
// keepsake textures come from tools/Build-Textures.mjs. Behaviour lives in server_scripts/61_longest_night.js.
// Station blocks are ordinary decorative blocks until placed near a confirmed Star Ward core.
StartupEvents.registry('block', event => {
  const station = (id, name, side, top, light) => {
    let b = event.create(`winterbound:${id}`).displayName(name).soundType('wood').hardness(2.0).resistance(6.0)
      .requiresTool(false).textureAll(side).texture('up', top).tagBlock('minecraft:mineable/axe')
    if (light) b.lightLevel(light)
    return b
  }
  event.create('winterbound:star_ward').displayName('Star Ward').soundType('amethyst').hardness(3.0).resistance(1200.0)
    .requiresTool(false).textureAll('minecraft:block/amethyst_block').texture('up', 'minecraft:block/beacon').lightLevel(1.0)
    .tagBlock('minecraft:mineable/pickaxe')
  station('ward_infirmary', 'Ward Infirmary', 'minecraft:block/white_wool', 'minecraft:block/red_wool', 0)
  station('ward_workshop', 'Ward Workshop', 'minecraft:block/smithing_table_side', 'minecraft:block/smithing_table_top', 0)
  station('ward_mess', 'Ward Mess Hall', 'minecraft:block/barrel_side', 'minecraft:block/smoker_top', 0)
  station('ward_lantern', 'Ward Lantern', 'minecraft:block/shroomlight', 'minecraft:block/shroomlight', 1.0)
  station('ward_lantern_snuffed', 'Snuffed Ward Lantern', 'minecraft:block/blackstone', 'minecraft:block/blackstone', 0)
})

StartupEvents.registry('item', event => {
  const keepsake = (id, name, tip, rarity) => event.create(`winterbound:${id}`).displayName(name).texture(`winterbound:item/${id}`)
    .maxStackSize(1).rarity(rarity).tooltip(Text.gray(tip))
  keepsake('lantern_of_the_longest_night', 'Lantern of the Longest Night', 'The settlement kept the Star Ward lit until dawn.', 'rare')
  keepsake('night_watch_medal', 'Night Watch Medal', 'For those who stood a station through the Longest Night.', 'uncommon')
  keepsake('star_ward_trophy', 'Star Ward Trophy', 'The Longest Night, survived on Hard.', 'epic')
})
