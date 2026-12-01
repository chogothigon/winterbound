// 0.5.0 Echoes of the Star: optional collections. Ownership only: a collection never claims who crafted, found or
// defeated anything, and none of these quests issue Frost Tokens or Star Fragments.
const items = list => list.map(item => ({ type: 'item', item }))

export default [{
  chapter: 'u_collections.json',
  create: { range: 'collections', group: 'our_winter', order: 2, title: '&eCollections of the North', subtitle: 'Optional sets to gather, display and share. Owning a set is the goal; how you came by it is your own story.', icon: 'christmasfestivity:christmas_ball_red' },
  quests: [
    { key: 'c_baubles', x: 0, y: 0, scope: 'optional', title: 'Baubles for the Tree', subtitle: 'Six coloured ornaments', icon: 'christmasfestivity:christmas_ball_red',
      description: ['&7Optional collection.&r Six Christmas baubles in red, green, blue, yellow, white and purple. Hang them on the village tree when you are done.'],
      tasks: items(['christmasfestivity:christmas_ball_red', 'christmasfestivity:christmas_ball_green', 'christmasfestivity:christmas_ball_blue', 'christmasfestivity:christmas_ball_yellow', 'christmasfestivity:christmas_ball_white', 'christmasfestivity:christmas_ball_purple']),
      rewards: [{ type: 'item', item: 'christmasfestivity:christmas_tree_star_topper_two', count: 1 }] },
    { key: 'c_toys', x: 3, y: 0, scope: 'optional', title: 'A Shelf of Toys', subtitle: 'One of every workshop toy', icon: 'winterbound:toy_train',
      description: ['&7Optional collection.&r A Nutcracker Soldier, a Wind-up Toy Train, a Plush Bear and a Snow Globe. Keep them on a shelf, or wrap them for someone.'],
      tasks: items(['winterbound:toy_soldier', 'winterbound:toy_train', 'winterbound:plush_bear', 'snowyspirit:snow_globe']),
      rewards: [{ type: 'item', item: 'winterbound:wrapping_paper', count: 4 }] },
    { key: 'c_table', x: 6, y: 0, scope: 'optional', title: 'The Christmas Table', subtitle: 'Six festive foods', icon: 'christmasfestivity:christmas_pudding',
      description: ['&7Optional collection.&r Gingerbread cookies, eggnog, a candy cane, Christmas pudding, a baked gingerbread star and hot cocoa: a table worth gathering around.'],
      tasks: items(['snowyspirit:gingerbread_cookie', 'snowyspirit:eggnog', 'snowyspirit:candy_cane', 'christmasfestivity:christmas_pudding', 'farmers_delight_christmas_editon:baked_gingerbread_star', 'farmersdelight:hot_cocoa']),
      rewards: [{ type: 'item', item: 'minecraft:cake', count: 1 }] },
    { key: 'c_gems', x: 0, y: 3, scope: 'optional', title: 'Gems of Two Skies', subtitle: 'Five skyland gems', icon: 'blue_skies:pyrope_gem',
      description: ['&7Optional collection.&r Pyrope, aquite, diopside, charoite and a moonstone shard from Everbright and Everdawn.'],
      tasks: items(['blue_skies:pyrope_gem', 'blue_skies:aquite', 'blue_skies:diopside_gem', 'blue_skies:charoite', 'blue_skies:moonstone_shard']),
      rewards: [{ type: 'item', item: 'blue_skies:moonstone_lantern', count: 2 }] },
    { key: 'c_discs', x: 3, y: 3, scope: 'optional', title: 'Songs of the Twilight', subtitle: 'Four music discs', icon: 'twilightforest:music_disc_wayfarer',
      description: ['&7Optional collection.&r Four music discs hidden in Twilight Forest treasure: Wayfarer, Radiance, Steps and Home. Play them by the fire.'],
      tasks: items(['twilightforest:music_disc_wayfarer', 'twilightforest:music_disc_radiance', 'twilightforest:music_disc_steps', 'twilightforest:music_disc_home']),
      rewards: [{ type: 'item', item: 'minecraft:jukebox', count: 1 }] },
    { key: 'c_trophies', x: 6, y: 3, scope: 'optional', title: 'A Trophy Hall', subtitle: 'Four guardian trophies', icon: 'twilightforest:naga_trophy',
      description: ['&7Optional collection.&r The Naga, Lich, Minoshroom and Hydra trophies on display. Trophies can be shared, so this celebrates the hall, not who won each fight (that is in the Twilight chapter).'],
      tasks: items(['twilightforest:naga_trophy', 'twilightforest:lich_trophy', 'twilightforest:minoshroom_trophy', 'twilightforest:hydra_trophy']),
      rewards: [{ type: 'item', item: 'twilightforest:trophy_pedestal', count: 1 }] },
    { key: 'c_relics', x: 0, y: 6, scope: 'optional', title: 'Curious Artifacts', subtitle: 'Three oddities from old chests', icon: 'artifacts:snowshoes',
      description: ['&7Optional collection.&r Snowshoes, a Cloud in a Bottle and a Lucky Scarf, found in ruins, dungeons and the occasional mimic. Useful, and a little strange.'],
      tasks: items(['artifacts:snowshoes', 'artifacts:cloud_in_a_bottle', 'artifacts:lucky_scarf']),
      rewards: [{ type: 'item', item: 'minecraft:item_frame', count: 3 }] },
    { key: 'c_blade', x: 3, y: 6, scope: 'optional', title: 'A Blade of Winter', subtitle: 'A rare unique sword', icon: 'simplyswords:frostfall',
      description: ['&7Optional collection.&r Frostfall is one of the rare unique blades found deep in dungeons. Owning one is luck as much as skill.'],
      tasks: items(['simplyswords:frostfall']),
      rewards: [{ type: 'item', item: 'minecraft:armor_stand', count: 1 }] },
    { key: 'c_palette', x: 6, y: 6, scope: 'optional', title: 'A Winter Palette', subtitle: 'Four cold building blocks', icon: 'twilightforest:aurora_block',
      description: ['&7Optional collection.&r Packed ice, blue ice, aurora block from the Twilight glacier and crystal glass from the skylands: a builder\'s palette for a palace of winter.'],
      tasks: items(['minecraft:packed_ice', 'minecraft:blue_ice', 'twilightforest:aurora_block', 'blue_skies:crystal_glass']),
      rewards: [{ type: 'item', item: 'snowyspirit:glow_lights_white', count: 8 }] }
  ]
}]
