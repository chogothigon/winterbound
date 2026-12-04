// WinterBound contribution values (0.9.0, original). Data only; read by 30_progression_ledger.js.
//
// One effort point (EP) is roughly the effort of one plank or one cobblestone-grade block. Every accepted item is
// valued by what it costs to make, not by which project route accepts it, so a log is worth four planks, a full
// glass block more than a pane and a precision mechanism far more than a cogwheel. Routes decide WHICH items a
// project accepts; this table decides HOW MUCH each item is worth. Items not listed fall back to the route's
// `points` (only coins and test fixtures rely on that).
//
// Tiers (guidance for new entries; see design/BALANCE-BRIEF.md and docs/balance/contribution-values.md):
//   basic 1-2      raw or once-processed bulk: planks, cobble walls, wheat, sugar, arrows
//   processed 3-6  smelted or several-step goods: bread, stone bricks, glass, iron sheets, lanterns, wool goods
//   crafted 8-20   multi-part items and meals: tools, armour pieces, meals, instruments, kitchen blocks
//   advanced 24-60 machine-made or multi-stage goods: precision mechanisms, wrapped gifts, Christmas trees
//   rare 60+       expedition-only materials (echo shards, recovery compasses)
// Values are integers. The ledger never credits a fraction of an item.

global.WB_VALUES = {
  schema: 1,
  // Exact item IDs first.
  items: {
    // Timber and building
    'minecraft:stone_bricks': 2, 'minecraft:bricks': 8, 'minecraft:glass': 2, 'minecraft:glass_pane': 1, 'minecraft:tinted_glass': 6,
    'create:framed_glass': 2, 'minecraft:polished_andesite': 1, 'minecraft:polished_deepslate': 1, 'minecraft:deepslate_bricks': 2,
    'minecraft:calcite': 2, 'minecraft:copper_block': 18, 'minecraft:cut_copper': 18, 'create:andesite_casing': 6,
    'minecraft:cobblestone_wall': 1, 'minecraft:stone_brick_wall': 2, 'minecraft:polished_blackstone_bricks': 2, 'minecraft:iron_bars': 1,
    'minecraft:campfire': 6,
    // Food (bakery, pantry, feast)
    'minecraft:bread': 3, 'minecraft:cookie': 1, 'minecraft:cake': 14, 'minecraft:pumpkin_pie': 4, 'minecraft:baked_potato': 1,
    'minecraft:wheat': 1, 'minecraft:sugar': 1, 'minecraft:egg': 1, 'farmersdelight:wheat_dough': 1, 'snowyspirit:ginger': 1,
    'create_confectionery:cocoa_powder': 2, 'snowyspirit:wreath': 6, 'winterbound:railway_ration': 4,
    'christmasfestivity:christmas_pudding': 10, 'christmasfestivity:panettone': 10, 'christmasfestivity:yule_log': 12,
    'farmersdelight:hot_cocoa': 4, 'snowyspirit:eggnog': 4,
    // Metalwork and machinery
    'minecraft:chain': 3, 'minecraft:lantern': 4, 'minecraft:soul_lantern': 4, 'minecraft:redstone_lamp': 8, 'minecraft:sea_lantern': 10,
    'create:andesite_alloy': 2, 'create:iron_sheet': 4, 'create:shaft': 1, 'create:cogwheel': 2, 'create:large_cogwheel': 3,
    'create:brass_ingot': 4, 'create:electron_tube': 8, 'create:precision_mechanism': 40, 'create:belt_connector': 6,
    'create:mechanical_press': 15, 'create:deployer': 20, 'create:mechanical_crafter': 20, 'create:display_board': 8,
    'createdeco:blue_brass_lamp': 6,
    // Railway (Create trains)
    'create:track': 3, 'create:metal_girder': 3, 'create:metal_bracket': 3, 'create:railway_casing': 6, 'create:schedule': 4,
    'create:track_signal': 20, 'create:track_station': 20, 'create:controls': 20,
    // Magic
    'ars_nouveau:source_gem': 6, 'ars_nouveau:magebloom_fiber': 4, 'irons_spellbooks:arcane_essence': 6, 'minecraft:glowstone_dust': 2,
    'ars_nouveau:scryers_crystal': 20, 'irons_spellbooks:common_ink': 4,
    // Instruments and research
    'winterbound:star_lens': 12, 'minecraft:spyglass': 8, 'minecraft:compass': 14, 'minecraft:clock': 14, 'minecraft:recovery_compass': 60,
    'supplementaries:globe': 20, 'minecraft:book': 4, 'minecraft:writable_book': 6, 'minecraft:map': 9, 'minecraft:filled_map': 12,
    'winterbound:star_chart': 4,
    // Expedition discoveries (only obtainable away from home)
    'twilightforest:raven_feather': 4, 'twilightforest:torchberries': 3, 'twilightforest:liveroot': 3, 'twilightforest:naga_scale': 12,
    'twilightforest:arctic_fur': 8, 'twilightforest:steeleaf_ingot': 8, 'twilightforest:ironwood_ingot': 8,
    'blue_skies:moonstone_shard': 6, 'blue_skies:pyrope_gem': 6, 'blue_skies:aquite': 6, 'blue_skies:diopside_gem': 6, 'blue_skies:charoite': 6,
    'blue_skies:falsite_ingot': 8, 'blue_skies:ventium_ingot': 8, 'blue_skies:horizonite_ingot': 12,
    'minecraft:echo_shard': 30, 'minecraft:nautilus_shell': 12, 'minecraft:prismarine_crystals': 4, 'minecraft:amethyst_shard': 2,
    // Arms, munitions, healing, warmth
    'minecraft:shield': 10, 'minecraft:crossbow': 10, 'minecraft:bow': 4, 'minecraft:iron_sword': 7,
    'minecraft:iron_helmet': 15, 'minecraft:iron_chestplate': 24, 'minecraft:iron_leggings': 21, 'minecraft:iron_boots': 12,
    'magistuarmory:steel_ingot': 8, 'magistuarmory:iron_heatershield': 15, 'magistuarmory:steel_chainmail': 20, 'magistuarmory:armet': 25,
    'minecraft:arrow': 1, 'minecraft:spectral_arrow': 3, 'tacz:ammo': 1,
    'minecraft:golden_carrot': 6, 'minecraft:glistering_melon_slice': 6, 'minecraft:golden_apple': 25, 'minecraft:honey_bottle': 2,
    'irons_spellbooks:greater_healing_potion': 15, 'ars_nouveau:potion_flask': 10,
    'minecraft:leather': 2, 'minecraft:rabbit_hide': 2, 'cold_sweat:goat_fur': 4, 'cold_sweat:hoglin_hide': 4, 'cold_sweat:chameleon_molt': 6,
    'cold_sweat:goat_fur_helmet': 20, 'cold_sweat:goat_fur_chestplate': 32, 'cold_sweat:goat_fur_leggings': 28, 'cold_sweat:goat_fur_boots': 16,
    'cold_sweat:filled_waterskin': 4,
    // Toy workshop and festival
    'winterbound:toy_parts': 1, 'winterbound:clockwork_spring': 2, 'winterbound:wrapping_paper': 2, 'winterbound:ribbon': 2,
    'winterbound:wrapped_gift': 24, 'winterbound:gift_hamper': 20, 'winterbound:festive_ornament': 2, 'winterbound:enchanted_ornament': 6,
    'christmasfestivity:garland': 4, 'christmasfestivity:christmas_tree': 24, 'christmasfestivity:little_christmas_tree': 10,
    'christmas_culinary_decorations:fairylights': 4, 'christmasfestivity:christmas_bells': 10,
    'christmasfestivity:light_bulb': 4, 'christmasfestivity:wire': 1, 'christmasfestivity:plastic': 2,
    'minecraft:note_block': 6, 'minecraft:jukebox': 20,
    'immersive_melodies:lute': 20, 'immersive_melodies:flute': 20, 'immersive_melodies:piano': 20, 'immersive_melodies:triangle': 20,
    'immersive_melodies:trumpet': 20, 'immersive_melodies:tiny_drum': 20, 'immersive_melodies:vielle': 20, 'immersive_melodies:bagpipe': 20,
    'farmersdelight:cooking_pot': 20, 'farmersdelight:skillet': 10, 'farmersdelight:cutting_board': 3, 'minecraft:smoker': 8
  },
  // Then the first matching tag, in this order.
  tags: [
    ['#minecraft:logs', 4], ['#minecraft:planks', 1], ['#minecraft:wooden_fences', 2],
    ['#winterbound:toys', 16], ['#farmersdelight:meals', 8], ['#winterbound:gingerbread_men', 2], ['#winterbound:candy_canes', 2],
    ['#winterbound:eggnog', 4], ['#winterbound:chocolate_bars', 3], ['#winterbound:glow_lights', 3], ['#winterbound:tree_balls', 4],
    ['#minecraft:wool', 2]
  ]
}
