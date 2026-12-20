// WinterBound campaign content: "The Endless Winter" (original). Data only; logic lives in 30_progression_ledger.js.
// Stable IDs: never rename project, milestone, accomplishment or activity IDs once released; add new ones instead.
// Prototype values. Rewards stay small until reward durability is proven (see docs/PROGRESSION-PROTOTYPE.md).

global.WB_CAMPAIGN = {
  schema: 2,
  acts: [
    { id: 'cold_beginning', title: 'A Cold Beginning', status: 'implemented', summary: 'Personal onboarding: shelter, warmth, food and a first look at the community.', projects: [] },
    { id: 'last_hearth', title: 'The Last Hearth', status: 'implemented', summary: 'The settlers light one shared fire against the endless winter.', projects: ['last_hearth'] },
    { id: 'rebuilding_north', title: 'Rebuilding the North', status: 'implemented', summary: 'Trade, bread and roads bring the settlement back to life.', projects: ['winter_market', 'great_bakery', 'northern_railway'] },
    { id: 'echoes_of_star', title: 'Echoes of the Star', status: 'implemented', summary: 'Signs of the shattered Northern Star appear; the community studies and defends them.', projects: ['northern_observatory', 'winter_guard', 'star_fragments'] },
    { id: 'longest_night', title: 'The Longest Night', status: 'implemented', summary: 'A cooperative night event; every role has a station to hold.', projects: ['longest_night'] },
    { id: 'christmas_reborn', title: 'Christmas Reborn', status: 'implemented', summary: 'Workshop, festival and star restored together.', projects: ['santas_workshop', 'christmas_festival', 'festival_celebration', 'northern_star'] }
  ],

  // Campaign scale (0.9.0). A host chooses one profile per world (/winterbound scale <profile>); it is stored in
  // the ledger and never follows logins. Goals below are the Standard (5-7 players) values in effort points (EP,
  // 26_contribution_values.js); other profiles multiply material goals and milestones. Reached milestones and
  // delivered rewards are never undone by a profile change, and contributions are never erased.
  defaultProfile: 'standard',
  profiles: {
    solo: { title: 'Solo or duo (1-2 players)', scale: 0.25 },
    small: { title: 'Small group (3-4 players)', scale: 0.55 },
    standard: { title: 'Standard group (5-7 players)', scale: 1.0 },
    large: { title: 'Large group (8-10 players)', scale: 1.45 }
  },

  // Projects. routes: accepted item categories (item tags) and maxShare, the largest fraction of the goal one
  // route may supply, so no single cheap commodity can finish a project. Every project's
  // routes are checked (tools/Test-Progression.mjs) so that the others still cover the goal without any one route:
  // a community without an engineer, a mage or a fighter can always finish. `points` is only the fallback value
  // for an item missing from 26_contribution_values.js (coins).
  // There is no per-player daily allowance (removed in RC3 after the owner playtest): a player may give as much as
  // the goal and the route's share still need, in one go.
  // milestones: thresholds (<= goal, Standard EP) with one entitlement per player. requires: every listed milestone must be reached.
  // RC3 goals (owner brief): Standard 4,000 / 6,000 / 6,500 / 12,000 / 12,000 / 14,000 / 18,000 / 18,000 EP. A project
  // finished under an earlier goal stays finished (wbComplete reads its final milestone).
  // Construction deliveries (RC3): a themed shipment worth 50-65% of the project's Standard goal, counted with
  // 26_contribution_values.js, snapshotted when the project finishes and collected in as many trips as the chests need.
  projects: {
    last_hearth: {
      title: 'Light the Last Hearth',
      story: 'One fire, kept by everyone, is where the North starts again.',
      act: 'last_hearth', status: 'implemented', requires: [], goal: 4000,
      routes: {
        bakery: { tag: 'winterbound:contrib/bakery', points: 1, maxShare: 0.5 },
        building: { tag: 'winterbound:contrib/building', points: 1, maxShare: 0.5 },
        manufactured: { tag: 'winterbound:contrib/manufactured', points: 1, maxShare: 0.6 }
      },
      milestones: [{ id: 'last_hearth_lit', at: 4000, reward: { item: 'minecraft:lantern', count: 4 } }],
      // Standard value 1,024 + 1,024 + 128 + 48 + 128 = 2,352 EP, 59% of the 4,000 EP goal.
      delivery: { title: 'Hearth hall supplies', story: 'Timber, stone, lights and glass sent by the Commission, for the hall you build around the fire.',
        items: [['minecraft:spruce_log', 256], ['minecraft:stone_bricks', 512], ['minecraft:lantern', 32], ['minecraft:campfire', 8], ['minecraft:glass_pane', 128]] },
      gift: { title: 'Ember of the Last Hearth', rewards: [
        { key: 'keepsake', item: 'minecraft:lantern', count: 1, nbt: '{display:{Name:\'{"text":"Ember of the Last Hearth","color":"gold","italic":false}\',Lore:[\'{"text":"Kept alight by everyone who came to sit by it.","color":"gray"}\']}}' },
        { key: 'cocoa', item: 'farmersdelight:hot_cocoa', count: 4 }] },
      questTask: '5A27C4B18E933101'
    },
    winter_market: {
      title: 'Raise the Winter Market',
      story: 'With warmth secured, neighbours trade what they make best.',
      act: 'rebuilding_north', status: 'implemented', requires: ['last_hearth_lit'], goal: 6000,
      routes: {
        festive: { tag: 'winterbound:contrib/festive', points: 1, maxShare: 0.5 },
        timber: { tag: 'winterbound:contrib/timber', points: 1, maxShare: 0.4 },
        ironwork: { tag: 'winterbound:contrib/ironwork', points: 1, maxShare: 0.5 },
        patrons: { tag: 'winterbound:contrib/coins', points: 1, maxShare: 0.1 }
      },
      milestones: [{ id: 'winter_market_raised', at: 6000, reward: { item: 'minecraft:bell', count: 1 } }],
      // Standard value 1,024 + 1,024 + 384 + 256 + 192 + 192 + 192 = 3,264 EP, 54% of 6,000 EP.
      delivery: { title: 'Market stall supplies', story: 'Timber, awning cloth, stone, chain and lights for a covered market hall.',
        items: [['minecraft:spruce_log', 256], ['minecraft:stone_bricks', 512], ['minecraft:white_wool', 192], ['minecraft:lantern', 64], ['minecraft:chain', 64], ['christmasfestivity:garland', 48], ['minecraft:glass_pane', 192]] },
      gift: { title: 'A Market Purse', rewards: [
        { key: 'purse', item: 'lightmanscurrency:wallet_leather', count: 1, nbt: '{display:{Name:\'{"text":"Market Purse","color":"gold","italic":false}\',Lore:[\'{"text":"Stitched for everyone who raised the Winter Market.","color":"gray"}\']}}' },
        { key: 'coins', item: 'lightmanscurrency:coin_copper', count: 8 }] },
      questTask: '5A27C4B18E933103'
    },
    great_bakery: {
      title: 'Establish the Great Bakery',
      story: 'Ovens that never go cold feed the whole settlement through the long nights.',
      act: 'rebuilding_north', status: 'implemented', requires: ['last_hearth_lit'], goal: 6500,
      routes: {
        baked: { tag: 'winterbound:contrib/bakery', points: 1, maxShare: 0.55 },
        pantry: { tag: 'winterbound:contrib/pantry', points: 1, maxShare: 0.3 },
        kitchen: { tag: 'winterbound:contrib/kitchen', points: 1, maxShare: 0.3 },
        feast: { tag: 'winterbound:contrib/feast', points: 1, maxShare: 0.3 }
      },
      milestones: [{ id: 'great_bakery_open', at: 6500, reward: { item: 'minecraft:cake', count: 1 } }],
      // Standard value 1,024 + 512 + 512 + 576 + 256 + 128 + 128 + 128 + 80 + 64 + 40 + 48 = 3,496 EP, 54% of 6,500 EP.
      delivery: { title: 'Bakery fittings and flour', story: 'Brick and stone for the ovens, kitchen tools, bread for the builders and a full larder for the first bake.',
        items: [['minecraft:bricks', 128], ['minecraft:stone_bricks', 256], ['minecraft:wheat', 512], ['minecraft:bread', 192], ['minecraft:sugar', 256], ['minecraft:egg', 128], ['snowyspirit:ginger', 128], ['create_confectionery:cocoa_powder', 64], ['farmersdelight:cooking_pot', 4], ['minecraft:smoker', 8], ['farmersdelight:skillet', 4], ['farmersdelight:cutting_board', 16]] },
      gift: { title: 'A Basket of Festive Breads', rewards: [
        { key: 'panettone', item: 'christmasfestivity:panettone', count: 1, nbt: '{display:{Name:\'{"text":"Marta’s First Loaf","color":"gold","italic":false}\',Lore:[\'{"text":"From the first bake of the Great Bakery.","color":"gray"}\']}}' },
        { key: 'bread', item: 'minecraft:bread', count: 4 },
        { key: 'cookies', item: 'snowyspirit:gingerbread_cookie', count: 6 }] },
      questTask: '5A27C4B18E933105'
    },
    northern_railway: {
      title: 'Build the Northern Railway',
      story: 'Supplies for the line between homesteads: engineers prepare rails, builders stations, cooks feed crews and mages ward the line. The track itself is laid in the world.',
      act: 'rebuilding_north', status: 'implemented', requires: ['winter_market_raised', 'great_bakery_open'], goal: 12000,
      routes: {
        rails: { tag: 'winterbound:contrib/railway_parts', points: 1, maxShare: 0.45, role: 'engineering' },
        stations: { tag: 'winterbound:contrib/building', points: 1, maxShare: 0.3 },
        crews: { tag: 'winterbound:contrib/crew_food', points: 1, maxShare: 0.25 },
        lights: { tag: 'winterbound:contrib/lighting', points: 1, maxShare: 0.25 },
        wards: { tag: 'winterbound:contrib/arcane', points: 1, maxShare: 0.2, role: 'magic' },
        patrons: { tag: 'winterbound:contrib/coins', points: 1, maxShare: 0.05 }
      },
      // Stable IDs: northern_railway_connected predates 0.4.0. northern_railway_surveyed is a new intermediate milestone.
      milestones: [
        { id: 'northern_railway_surveyed', at: 4800, reward: { item: 'winterbound:railway_ration', count: 4 } },
        { id: 'northern_railway_connected', at: 12000, reward: { item: 'create:schedule', count: 1 } }
      ],
      // Standard value 1,536 + 768 + 768 + 1,024 + 1,024 + 384 + 384 + 384 + 320 + 80 + 40 = 6,712 EP, 56% of 12,000 EP.
      delivery: { title: 'Station and line supplies', story: 'Track, girders, casing, timber and signals, for a proper station and a second line.',
        items: [['create:track', 512], ['create:metal_girder', 256], ['create:railway_casing', 128], ['minecraft:stone_bricks', 512], ['minecraft:spruce_log', 256], ['minecraft:lantern', 96], ['create:metal_bracket', 128], ['create:andesite_casing', 64], ['create:track_signal', 16], ['create:track_station', 4], ['create:controls', 2]] },
      gift: { title: "A Conductor's Pocket Watch", rewards: [
        { key: 'watch', item: 'minecraft:clock', count: 1, nbt: '{display:{Name:\'{"text":"Conductor’s Pocket Watch","color":"gold","italic":false}\',Lore:[\'{"text":"The trains run on time again.","color":"gray"}\']}}' }] },
      questTask: '5A27C4B18E933100'
    },
    // Act IV (0.5.0). Stable IDs: the three project IDs and northern_observatory_built, winter_guard_ready and
    // star_fragments_found predate 0.5.0. Intermediate milestones are new.
    northern_observatory: {
      title: 'Establish the Northern Observatory',
      story: 'Masons, glassmakers, scholars and mages raise a place to watch the sky and find where the Northern Star fell.',
      act: 'echoes_of_star', status: 'implemented', requires: ['northern_railway_connected'], goal: 12000,
      routes: {
        masonry: { tag: 'winterbound:contrib/masonry', points: 1, maxShare: 0.25 },
        glass: { tag: 'winterbound:contrib/glass', points: 1, maxShare: 0.15 },
        instruments: { tag: 'winterbound:contrib/instruments', points: 1, maxShare: 0.35 },
        library: { tag: 'winterbound:contrib/library', points: 1, maxShare: 0.25 },
        wards: { tag: 'winterbound:contrib/arcane', points: 1, maxShare: 0.15, role: 'magic' },
        discoveries: { tag: 'winterbound:contrib/discoveries', points: 1, maxShare: 0.3, role: 'exploration' },
        patrons: { tag: 'winterbound:contrib/coins', points: 1, maxShare: 0.05 }
      },
      milestones: [
        { id: 'northern_observatory_lens_ground', at: 5400, reward: { item: 'winterbound:star_chart', count: 4 } },
        { id: 'northern_observatory_built', at: 12000, reward: { item: 'winterbound:frost_token', count: 1 } }
      ],
      // Standard value 1,024 + 1,152 + 768 + 512 + 512 + 1,024 + 384 + 144 + 256 + 256 + 64 + 128 + 56 + 56 = 6,336 EP, 53% of 12,000 EP.
      delivery: { title: 'Observatory instruments and stone', story: "Glass, copper, calcite, deepslate and Corwin's spare books and charts, for the dome and the library.",
        items: [['minecraft:glass', 512], ['minecraft:copper_block', 64], ['minecraft:calcite', 384], ['minecraft:book', 128], ['minecraft:polished_deepslate', 512], ['minecraft:deepslate_bricks', 512], ['minecraft:tinted_glass', 64], ['minecraft:map', 16], ['minecraft:amethyst_shard', 128], ['minecraft:glass_pane', 256], ['minecraft:spyglass', 8], ['winterbound:star_chart', 32], ['minecraft:clock', 4], ['minecraft:compass', 4]] },
      gift: { title: "Corwin's Spyglass", rewards: [
        { key: 'spyglass', item: 'minecraft:spyglass', count: 1, nbt: '{display:{Name:\'{"text":"Corwin’s Spyglass","color":"gold","italic":false}\',Lore:[\'{"text":"Polished for everyone who raised the Observatory.","color":"gray"}\']}}' }] },
      questTask: '5A27C4B18E933108'
    },
    winter_guard: {
      title: 'Prepare the Winter Guard',
      story: 'Arms, warm clothes, food and healing so the North is ready for the Longest Night. No settlement is attacked.',
      act: 'echoes_of_star', status: 'implemented', requires: ['northern_observatory_built'], goal: 14000,
      routes: {
        arms: { tag: 'winterbound:contrib/arms', points: 1, maxShare: 0.35, role: 'combat' },
        munitions: { tag: 'winterbound:contrib/munitions', points: 1, maxShare: 0.1, role: 'combat' },
        healing: { tag: 'winterbound:contrib/healing', points: 1, maxShare: 0.25 },
        provisions: { tag: 'winterbound:contrib/crew_food', points: 1, maxShare: 0.25 },
        warmth: { tag: 'winterbound:contrib/warmth', points: 1, maxShare: 0.25 },
        fortification: { tag: 'winterbound:contrib/fortification', points: 1, maxShare: 0.2 },
        patrons: { tag: 'winterbound:contrib/coins', points: 1, maxShare: 0.05 }
      },
      milestones: [
        { id: 'winter_guard_mustered', at: 6300, reward: { item: 'minecraft:golden_carrot', count: 6 } },
        { id: 'winter_guard_ready', at: 14000, reward: { item: 'winterbound:frost_token', count: 1 } }
      ],
      // Standard value 2,048 + 1,024 + 1,024 + 768 + 768 + 768 + 384 + 384 + 256 + 80 + 128 + 40 + 32 = 7,704 EP, 55% of 14,000 EP.
      delivery: { title: 'Fortification and field supplies', story: 'Stone, walls, bars, arrows and field rations for the fort around the Star Ward.',
        items: [['minecraft:stone_bricks', 1024], ['minecraft:stone_brick_wall', 512], ['minecraft:polished_blackstone_bricks', 512], ['minecraft:golden_carrot', 128], ['minecraft:bread', 256], ['minecraft:arrow', 768], ['minecraft:lantern', 96], ['minecraft:iron_bars', 384], ['cold_sweat:goat_fur', 64], ['minecraft:shield', 8], ['minecraft:honey_bottle', 64], ['minecraft:crossbow', 4], ['cold_sweat:filled_waterskin', 8]] },
      gift: { title: 'A Winter Guard Hood', rewards: [
        { key: 'hood', item: 'cold_sweat:goat_fur_helmet', count: 1, nbt: '{display:{Name:\'{"text":"Winter Guard Hood","color":"gold","italic":false}\',Lore:[\'{"text":"Worn by those who readied the Guard.","color":"gray"}\']}}' },
        { key: 'carrots', item: 'minecraft:golden_carrot', count: 4 }] },
      questTask: '5A27C4B18E933109'
    },
    // Fragments are never offered: only fragmentSources below advance this project (one point per source, once per world).
    // goalByProfile replaces scaling for fragments: a Standard community still needs no boss victory (17 of the
    // 31 sources are noncombat; see design/BALANCE-BRIEF.md before raising these).
    star_fragments: {
      title: 'Recover the Star Fragments', kind: 'fragments',
      story: 'Expeditions, research, engineering and festive deeds each return a shard of the Northern Star. No single role is required.',
      act: 'echoes_of_star', status: 'implemented', requires: ['northern_observatory_built'], goal: 12,
      goalByProfile: { solo: 10, small: 12, standard: 12, large: 14 },
      routes: {},
      milestones: [
        { id: 'star_fragments_half', at: 6, reward: { item: 'winterbound:frost_token', count: 1 } },
        { id: 'star_fragments_found', at: 12, reward: { item: 'winterbound:star_shard', count: 1 } }
      ],
      questTask: '5A27C4B18E93310A'
    },
    // Act V (0.6.0). An event project: no offerings; the Longest Night controller (61_longest_night.js) records the
    // single victory point when a night is survived on any difficulty. Stable milestone: longest_night_survived.
    longest_night: {
      title: 'Survive the Longest Night', kind: 'event',
      story: 'Every station held until dawn: the Star Ward kept the North alight.',
      act: 'longest_night', status: 'implemented', requires: ['northern_observatory_built', 'winter_guard_ready', 'star_fragments_found'], goal: 1,
      routes: {},
      milestones: [{ id: 'longest_night_survived', at: 1, reward: { item: 'winterbound:lantern_of_the_longest_night', count: 1 } }],
      questTask: '5A27C4B2000A1004'
    },
    // ---- Act VI, Christmas Reborn (0.7.0). Gate opened in 0.8.0 after runtime acceptance; see 70_christmas_reborn.js.
    santas_workshop: {
      title: "Restore Santa's Workshop",
      story: 'Toys, wrapping, machines, magic and treats bring the old workshop back to life. Every craft has a bench here.',
      act: 'christmas_reborn', status: 'implemented', requires: ['longest_night_survived'], goal: 18000,
      routes: {
        handmade_toys: { tag: 'winterbound:contrib/toys', points: 1, maxShare: 0.4 },
        workshop_parts: { tag: 'winterbound:contrib/workshop_parts', points: 1, maxShare: 0.1 },
        wrapping: { tag: 'winterbound:contrib/wrapping', points: 1, maxShare: 0.1 },
        gifts: { tag: 'winterbound:contrib/gifts', points: 1, maxShare: 0.4 },
        machinery: { tag: 'winterbound:contrib/workshop_machinery', points: 1, maxShare: 0.25, role: 'engineering' },
        ornaments: { tag: 'winterbound:contrib/ornaments', points: 1, maxShare: 0.2 },
        magic: { tag: 'winterbound:contrib/arcane', points: 1, maxShare: 0.15, role: 'magic' },
        treats: { tag: 'winterbound:contrib/festive', points: 1, maxShare: 0.2 },
        construction: { tag: 'winterbound:contrib/workshop_building', points: 1, maxShare: 0.15 }
      },
      milestones: [
        { id: 'santas_workshop_tooled', at: 7800, reward: { item: 'winterbound:wooden_rocking_horse', count: 1 } },
        { id: 'santas_workshop_restored', at: 18000, reward: { item: 'winterbound:workshop_plaque', count: 1 } }
      ],
      // Standard value 2,048 + 1,024 + 512 + 768 + 768 + 768 + 640 + 512 + 320 + 512 + 512 + 512 + 256 + 256 + 128 = 9,536 EP, 53% of 18,000 EP.
      delivery: { title: 'Workshop benches and materials', story: 'Timber, brick, machine parts and a mountain of wrapping, for the production hall and the wrapping room.',
        items: [['minecraft:spruce_log', 512], ['minecraft:bricks', 128], ['minecraft:stone_bricks', 256], ['winterbound:toy_parts', 768], ['winterbound:wrapping_paper', 384], ['winterbound:ribbon', 384], ['create:mechanical_crafter', 32], ['winterbound:clockwork_spring', 256], ['create:precision_mechanism', 8], ['minecraft:lantern', 128], ['christmasfestivity:light_bulb', 128], ['christmasfestivity:garland', 128], ['create:cogwheel', 128], ['minecraft:red_wool', 128], ['create:shaft', 128]] },
      gift: { title: 'A Wrapped Toy', rewards: [
        { key: 'toy', item: 'winterbound:wrapped_gift', count: 1, nbt: '{Toy:"winterbound:toy_train"}' }] },
      questTask: '5A27C4B2000B1000'
    },
    christmas_festival: {
      title: 'Prepare the Christmas Festival',
      story: 'Decorations, a feast, music and lights for the whole North. Supplies prepare the festival; the square is yours to build.',
      act: 'christmas_reborn', status: 'implemented', requires: ['santas_workshop_restored'], goal: 18000,
      routes: {
        decorations: { tag: 'winterbound:contrib/decorations', points: 1, maxShare: 0.3 },
        feast: { tag: 'winterbound:contrib/feast', points: 1, maxShare: 0.3 },
        toys_gifts: { tag: 'winterbound:contrib/gifts', points: 1, maxShare: 0.3 },
        lighting: { tag: 'winterbound:contrib/lighting', points: 1, maxShare: 0.2 },
        music: { tag: 'winterbound:contrib/music', points: 1, maxShare: 0.2 },
        building: { tag: 'winterbound:contrib/building', points: 1, maxShare: 0.15 },
        manufactured: { tag: 'winterbound:contrib/manufactured_decor', points: 1, maxShare: 0.2 },
        magical: { tag: 'winterbound:contrib/magic_ornaments', points: 1, maxShare: 0.15, role: 'magic' }
      },
      milestones: [{ id: 'christmas_festival_ready', at: 18000, reward: { item: 'winterbound:festive_ornament', count: 4 } }],
      // Standard value 2,048 + 1,024 + 1,024 + 768 + 768 + 640 + 640 + 576 + 512 + 512 + 384 + 160 + 192 + 256 + 256 = 9,760 EP, 54% of 18,000 EP.
      // The last material project: nothing later accepts these, so they can only be built with.
      delivery: { title: 'Festival square decorations', story: 'Trees, lights, garlands, stone for the square, music and a feast.',
        items: [['minecraft:spruce_log', 512], ['minecraft:stone_bricks', 512], ['christmas_culinary_decorations:fairylights', 256], ['christmasfestivity:christmas_tree', 32], ['christmasfestivity:garland', 192], ['christmasfestivity:christmas_pudding', 64], ['christmasfestivity:little_christmas_tree', 64], ['christmasfestivity:yule_log', 48], ['winterbound:festive_ornament', 256], ['minecraft:lantern', 128], ['snowyspirit:eggnog', 96], ['christmasfestivity:christmas_bells', 16], ['minecraft:note_block', 32], ['minecraft:red_wool', 128], ['minecraft:white_wool', 128]] },
      gift: { title: 'An Ornament Set', rewards: [
        { key: 'ornaments', item: 'winterbound:festive_ornament', count: 6, nbt: '{display:{Name:\'{"text":"Festival Ornament","color":"red","italic":false}\',Lore:[\'{"text":"Hung in the square on the night of the festival.","color":"gray"}\']}}' },
        { key: 'cookies', item: 'snowyspirit:gingerbread_cookie', count: 4 }] },
      questTask: '5A27C4B2000B1001'
    },
    // Event project: the host-started celebration at a confirmed festival square records the single point.
    festival_celebration: {
      title: 'Celebrate the Christmas Festival', kind: 'event',
      story: 'Everyone gathers in the square: the tree is lit, music plays and the feast begins.',
      act: 'christmas_reborn', status: 'implemented', requires: ['christmas_festival_ready'], goal: 1,
      routes: {},
      milestones: [{ id: 'christmas_festival_celebrated', at: 1, reward: { item: 'winterbound:festival_ribbon', count: 1 } }],
      questTask: '5A27C4B2000B1002'
    },
    // Event project: the Northern Star ceremony at the Star Ward records the single point. Reads fragment state; consumes nothing.
    northern_star: {
      title: 'Restore the Northern Star', kind: 'event',
      story: 'The fragments the settlement recovered are set back into the sky above the Star Ward.',
      act: 'christmas_reborn', status: 'implemented', requires: ['christmas_festival_celebrated'], goal: 1, // implies the festival, the workshop, the Longest Night and all fragments
      routes: {},
      milestones: [{ id: 'northern_star_restored', at: 1, reward: { item: 'winterbound:northern_star_keepsake', count: 1 } }],
      questTask: '5A27C4B2000B1003'
    }
  },
  projectOrder: ['last_hearth', 'winter_market', 'great_bakery', 'northern_railway', 'northern_observatory', 'winter_guard', 'star_fragments', 'longest_night', 'santas_workshop', 'christmas_festival', 'festival_celebration', 'northern_star'],
  // 'preview': the act's projects stay closed unless an operator opts a world in (/winterbound campaign preview <act> on).
  // Christmas Reborn opened 2026-12-01 after The Longest Night Story acceptance and an Act VI preview-world run
  // (docs/testing/longest-night-02.json, christmas-reborn-02.json). 'open' still requires longest_night_survived.
  actGates: { christmas_reborn: 'open' },

  // ---- Echoes of the Star (0.5.0) ----------------------------------------------------------------------------
  // Boss participation (35_quest_tasks.js): a player who wounds the boss and is within radius when it dies, in an
  // eligible game mode, is credited. count > 1 means that many separate kills (Knight Phantoms appear as six).
  bosses: {
    naga: { entity: 'twilightforest:naga' }, lich: { entity: 'twilightforest:lich' }, minoshroom: { entity: 'twilightforest:minoshroom' },
    hydra: { entity: 'twilightforest:hydra', radius: 96 }, knight_phantom: { entity: 'twilightforest:knight_phantom', count: 6 },
    ur_ghast: { entity: 'twilightforest:ur_ghast', radius: 96 }, alpha_yeti: { entity: 'twilightforest:alpha_yeti' }, snow_queen: { entity: 'twilightforest:snow_queen' },
    summoner: { entity: 'blue_skies:summoner' }, alchemist: { entity: 'blue_skies:alchemist' }, starlit_crusher: { entity: 'blue_skies:starlit_crusher' }, arachnarch: { entity: 'blue_skies:arachnarch' },
    frostmaw: { entity: 'mowziesmobs:frostmaw' }, wroughtnaut: { entity: 'mowziesmobs:ferrous_wroughtnaut' }, umvuthi: { entity: 'mowziesmobs:umvuthi' },
    netherite_monstrosity: { entity: 'cataclysm:netherite_monstrosity' }, ignis: { entity: 'cataclysm:ignis' }, ender_guardian: { entity: 'cataclysm:ender_guardian' },
    harbinger: { entity: 'cataclysm:the_harbinger' }, leviathan: { entity: 'cataclysm:the_leviathan', radius: 96 }, ancient_remnant: { entity: 'cataclysm:ancient_remnant' },
    maledictus: { entity: 'cataclysm:maledictus' }, dead_king: { entity: 'irons_spellbooks:dead_king' }, tyros: { entity: 'irons_spellbooks:fire_boss' },
    wither: { entity: 'minecraft:wither', radius: 96 }, ender_dragon: { entity: 'minecraft:ender_dragon', radius: 192 }, elder_guardian: { entity: 'minecraft:elder_guardian' }
  },

  // Advancements whose criteria were read from the installed jars and are activity evidence (location, kill,
  // structure entry, custom triggers), not inventory possession. Only these may appear in fragment/token quests.
  activityAdvancements: ['twilightforest:quest_ram', 'blue_skies:thinking_with_portals', 'blue_skies:everdawn/alchemy_gold',
    'alexscaves:alexscaves/gingerbread_town', 'nova_structures:nether/powder_snow_keep', 'minecraft:end/find_end_city', 'mowziesmobs:kill_frostmaw', 'farmersdelight:main/master_chef'],

  // Star Fragment sources: each recovers ONE fragment, ONCE per world, for the first eligible player whose quest
  // completes (or when a community milestone is reached). Stable IDs. 31 sources for a Standard goal of 12; 17 need no combat.
  // 0.6.0: 'combat' reflects the real dependency graph (the validator derives boss gating from quest prerequisites).
  // Alchemy needs the Alchemist, End cities need the dragon defeated by someone: both count as combat.
  fragmentSources: {
    frag_tf_quest_ram: { quest: '5A27C4B200060002', category: 'twilight', combat: false, label: "The Questing Ram's gift",
      where: "The Twilight Forest > The Questing Ram",
      how: "Feed the Questing Ram one block of every colour of wool. It waits in a quiet grove in the Twilight Forest." },
    frag_tf_cartographer: { quest: '5A27C4B200060003', category: 'twilight', combat: false, label: "A map of the Twilight",
      where: "The Twilight Forest > Twilight Cartographer",
      how: "Walk through the five open Twilight Forest regions: forest, firefly forest, mushroom forest, oak savannah and spooky forest." },
    frag_tf_naga: { quest: '5A27C4B18E93E002', category: 'twilight', combat: true, label: "The Naga's courtyard",
      where: "Exploring the North > The Naga",
      how: "Help defeat the Naga in its stone courtyard, the first boss of the Twilight Forest." },
    frag_tf_hydra: { quest: '5A27C4B200060009', category: 'twilight', combat: true, label: "The Hydra's lair",
      where: "The Twilight Forest > The Hydra of the Fire Swamp",
      how: "Help defeat the Hydra in the fire swamp, which opens after the Lich and the Minoshroom." },
    frag_tf_ur_ghast: { quest: '5A27C4B20006000E', category: 'twilight', combat: true, label: "The crying tower",
      where: "The Twilight Forest > The Ur-Ghast",
      how: "Help defeat the Ur-Ghast at the top of the Dark Tower, after the Knight Phantoms and the ghast trap." },
    frag_tf_snow_queen: { quest: '5A27C4B200060011', category: 'twilight', combat: true, label: "The Aurora Palace",
      where: "The Twilight Forest > The Snow Queen",
      how: "Help defeat the Snow Queen in the Aurora Palace, beyond the glacier that opens after the Alpha Yeti." },
    frag_bs_two_skies: { quest: '5A27C4B200070004', category: 'skies', combat: false, label: "Two skies seen",
      where: "The Skylands > Two Skies",
      how: "Set foot in both Everbright and Everdawn. The Gatekeeper's House shows how to build both portals and sells the Zeal Lighter." },
    frag_bs_wanderer: { quest: '5A27C4B20007000F', category: 'skies', combat: false, label: "The skyland roads",
      where: "The Skylands > Skyland Wanderer",
      how: "After seeing both skies, walk six Skyland biomes: brisk meadow, frostbitten forest, slushlands, crystal dunes, sunset maple forest and shaded woodlands." },
    frag_bs_alchemy: { quest: '5A27C4B20007000E', category: 'skies', combat: true, label: "The alchemist's gold",
      where: "The Skylands > Alchemy",
      how: "Turn something into gold on an Alchemy Table with an Alchemy Scroll. The quest opens after the Alchemist boss." },
    frag_bs_summoner: { quest: '5A27C4B200070008', category: 'skies', combat: true, label: "The Summoner's tower",
      where: "The Skylands > The Summoner",
      how: "Help defeat the Summoner in Everbright's blinding dungeon (a Wizard's Tower)." },
    frag_bs_alchemist: { quest: '5A27C4B200070009', category: 'skies', combat: true, label: "The Alchemist's tower",
      where: "The Skylands > The Alchemist",
      how: "Help defeat the Alchemist in Everdawn's blinding dungeon (a Wizard's Tower)." },
    frag_bs_crusher: { quest: '5A27C4B20007000B', category: 'skies', combat: true, label: "The heart of nature",
      where: "The Skylands > The Starlit Crusher",
      how: "Help defeat the Starlit Crusher in Everbright's nature dungeon, which opens after the Summoner." },
    frag_bs_arachnarch: { quest: '5A27C4B20007000D', category: 'skies', combat: true, label: "The spider's lair",
      where: "The Skylands > The Arachnarch",
      how: "Help defeat the Arachnarch in Everdawn's poison dungeon, which opens after the Alchemist." },
    frag_ow_cartographer: { quest: '5A27C4B18E93E008', category: 'overworld', combat: false, label: "Six far landscapes",
      where: "Exploring the North > Cartographer of the North",
      how: "Visit six far landscapes: ice spikes, frozen peaks, mushroom fields, badlands, a jungle and a cherry grove. A Nature's Compass finds them." },
    frag_ow_gingerbread: { quest: '5A27C4B18E93E00B', category: 'overworld', combat: false, label: "The gingerbread town",
      where: "Exploring the North > The Gingerbread Town",
      how: "Find the gingerbread town in Alex's Caves' Candy Cavity, deep underground. A cave map from a cartographer villager helps." },
    frag_ow_deep_dark: { quest: '5A27C4B18E93E00D', category: 'overworld', combat: false, label: "Silence below",
      where: "Exploring the North > Silence Below",
      how: "Reach the deep dark under the mountains. Sneak, and don't wake the warden: no fight needed." },
    // 0.9.0: a long-distance exploration source (three Alex's Caves biomes, location evidence only).
    frag_ow_strange_caves: { quest: '5A27C4B18E93E00C', category: 'overworld', combat: false, label: "Three hidden worlds",
      where: "Exploring the North > Delver of Strange Caves",
      how: "Stand in three Alex's Caves biomes: the primordial caves, the magnetic caves and the forlorn hollows." },
    frag_nether_keep: { quest: '5A27C4B18E93E011', category: 'overworld', combat: false, label: "Snow in the Nether",
      where: "Exploring the North > Snow in the Nether",
      how: "In the Nether, find the keep that kept a patch of powder snow, and step into the snow." },
    frag_end_city: { quest: '5A27C4B18E93E013', category: 'overworld', combat: true, label: "The outer islands",
      where: "Exploring the North > The Outer Islands",
      how: "Once someone has beaten the Ender Dragon, pearl through an End gateway to the outer islands and find an End city." },
    frag_ow_frostmaw: { quest: '5A27C4B18E93500C', category: 'overworld', combat: true, label: "The Frostmaw's cave",
      where: "Arms and Armour > The Frostmaw",
      how: "Help kill the Frostmaw, the ice beast that sleeps beside an ice crystal in the snowy wilds." },
    frag_hunt_wither: { quest: '5A27C4B200080005', category: 'overworld', combat: true, label: "The Wither's end",
      where: "Legendary Hunts > The Wither",
      how: "Help defeat the Wither. Summon it far from home with three wither skeleton skulls on soul sand." },
    frag_hunt_monstrosity: { quest: '5A27C4B200080006', category: 'overworld', combat: true, label: "The soul blacksmith",
      where: "Legendary Hunts > The Netherite Monstrosity",
      how: "Help defeat the Netherite Monstrosity in the Soul Blacksmith, a forge in the Nether." },
    frag_hunt_dragon: { quest: '5A27C4B200080007', category: 'overworld', combat: true, label: "The dragon's island",
      where: "Legendary Hunts > The Ender Dragon",
      how: "Help defeat the Ender Dragon in the End. Break the end crystals on the pillars first." },
    frag_research_survey: { quest: '5A27C4B18E93300E', category: 'research', combat: false, label: "The survey network",
      where: "The Silent Observatory > The Survey Network",
      how: "Survey the night sky with Star Charts from five different areas of the world (each about 512 by 512 blocks), outdoors at night." },
    frag_research_rituals: { quest: '5A27C4B18E934013', category: 'research', combat: false, label: "Five rituals kept",
      where: "Magic > Keeper of the Rituals",
      how: "Light five Ars Nouveau rituals on ritual braziers you placed yourself." },
    frag_engineering_express: { quest: '5A27C4B18E938017', category: 'engineering', combat: false, label: "The long haul express",
      where: "Engineering > The Long Haul Express",
      how: "Ride a Create train at least 600 blocks in one trip, without getting off." },
    frag_hearth_master_chef: { quest: '5A27C4B18E937012', category: 'festive', combat: false, label: "A master chef's table",
      where: "Farming and Cooking > Master Chef",
      how: "Cook and eat every Farmer's Delight meal (the Master Chef advancement). Your advancements screen lists what's left." },
    frag_wildlife_shepherd: { quest: '5A27C4B20002000B', category: 'festive', combat: false, label: 'Shepherd of the North',
      where: "Animals and Companions > Shepherd of the North",
      how: "Breed 25 animals. It counts over time, from any animals you breed." },
    frag_festive_gifts: { quest: '5A27C4B18E939014', category: 'festive', combat: false, label: "Gifts for the whole village",
      where: "Christmas Spirit > Gifts for the Whole Village",
      how: "Give ten wrapped gifts to friends or villagers." },
    frag_community_observatory: { milestone: 'northern_observatory_built', category: 'community', combat: false, label: "The Observatory's first sighting",
      where: "The Silent Observatory > Establish the Northern Observatory",
      how: "Finish the community project Establish the Northern Observatory. Offerings from everyone count." },
    frag_community_guard: { milestone: 'winter_guard_ready', category: 'community', combat: false, label: "The Winter Guard stands ready",
      where: "Preparing the Winter Guard > Prepare the Winter Guard",
      how: "Finish the community project Prepare the Winter Guard. Offerings from everyone count." }
  },
  fragmentReward: { item: 'winterbound:star_shard', count: 1 },
  // Personal community gifts (0.10): points a player must give to a finished project, or (arriving after it finished)
  // to any project, to receive its gift. Low on purpose: one stack of planks' worth, whatever kind of help.
  giftMinPoints: 24,

  // Frost Tokens: one ledger entitlement per player per source, ever (survives quest resets). Activity quests only.
  // Never exchanged for Hearth Coins; spent on keepsakes in 55_echoes.js.
  frostTokens: {
    tf_minoshroom: { quest: '5A27C4B200060008', count: 1 }, tf_hydra: { quest: '5A27C4B200060009', count: 1 }, tf_knights: { quest: '5A27C4B20006000C', count: 1 },
    tf_ur_ghast: { quest: '5A27C4B20006000E', count: 1 }, tf_snow_queen: { quest: '5A27C4B200060011', count: 2 },
    bs_summoner: { quest: '5A27C4B200070008', count: 1 }, bs_alchemist: { quest: '5A27C4B200070009', count: 1 }, bs_crusher: { quest: '5A27C4B20007000B', count: 1 }, bs_arachnarch: { quest: '5A27C4B20007000D', count: 1 },
    hunt_wither: { quest: '5A27C4B200080005', count: 1 }, hunt_monstrosity: { quest: '5A27C4B200080006', count: 1 }, hunt_dragon: { quest: '5A27C4B200080007', count: 2 },
    hunt_maledictus: { quest: '5A27C4B200080008', count: 1 }, hunt_ignis: { quest: '5A27C4B200080009', count: 2 }, hunt_tyros: { quest: '5A27C4B20008000A', count: 1 },
    hunt_harbinger: { quest: '5A27C4B20008000B', count: 2 }, hunt_ender_guardian: { quest: '5A27C4B20008000C', count: 2 }, hunt_leviathan: { quest: '5A27C4B20008000D', count: 2 }, hunt_remnant: { quest: '5A27C4B20008000E', count: 2 },
    research_survey: { quest: '5A27C4B18E93300E', count: 1 }, research_rituals: { quest: '5A27C4B18E934013', count: 1 },
    engineering_express: { quest: '5A27C4B18E938017', count: 1 }, festive_gifts: { quest: '5A27C4B18E939014', count: 1 }
  },
  frostTokenItem: 'winterbound:frost_token',

  // Personal accomplishments: a major specialisation milestone gives one-time shared credit per player.
  // Credit goes to the first open project in `projects`; if none is open it waits and applies when one opens.
  accomplishments: {
    sorcery_brazier: { quest: '5A27C4B18E934006', proofKey: 'winterbound_ritual_operations', label: 'Keeper of the Brazier', points: 150, projects: ['great_bakery', 'winter_market', 'northern_railway', 'last_hearth', 'northern_observatory', 'winter_guard'] },
    engineering_mixer: { quest: '5A27C4B18E938006', proofKey: 'winterbound_mixer_proof', label: 'A Sweet Production Line', points: 150, projects: ['great_bakery', 'winter_market', 'northern_railway', 'last_hearth', 'northern_observatory', 'winter_guard'] },
    hearth_feast: { quest: '5A27C4B18E937006', label: 'A Feast for the Settlement', points: 150, projects: ['great_bakery', 'winter_market', 'northern_railway', 'last_hearth', 'northern_observatory', 'winter_guard'] },
    steel_ready: { quest: '5A27C4B18E935004', proofKey: 'winterbound_shield_blocks', label: 'Ready for the Road', points: 120, projects: ['winter_market', 'great_bakery', 'northern_railway', 'last_hearth', 'winter_guard', 'northern_observatory'] },
    powder_range: { quest: '5A27C4B18E936004', label: 'Range Day', points: 120, projects: ['winter_market', 'great_bakery', 'northern_railway', 'last_hearth', 'winter_guard', 'northern_observatory'] },
    spirit_gifts: { quest: '5A27C4B18E939007', proofKey: 'winterbound_gift_proof', label: 'Gift Giver', points: 150, projects: ['winter_market', 'great_bakery', 'northern_railway', 'last_hearth', 'winter_guard', 'northern_observatory'] }
  },

  // Community activities: one-time server-wide credit by stable activity ID (festivals, expeditions, boss events).
  // Future content calls wbRecordActivity(); none are scheduled in 0.3.0.
  activities: {},

  // At most two different daily contracts per player per game day (about 6 HC); weekly contracts are separate.
  // 0.9.0: short contracts (IDs keep their daily_ prefix) reopen every 3 game days, about one real hour; at most
  // contractDailyLimit different short contracts per player per short window. contractCoinCap bounds all contract pay
  // per player over a 7-game-day span (about 2 h 20 min of play), so contracts top out near 7.7 HC per player-hour.
  contractDailyLimit: 2,
  contractCoinCap: { windowDays: 7, coins: 18 },
  contracts: {
    // Windows are game days (20 minutes of loaded simulation), not real-world calendar deadlines.
    // Low-value experimental issuance; ordinary crafting/community participation never requires coins.
    daily_bread: { windowDays: 3, item: 'minecraft:bread', count: 16, perWindow: 1, reward: { item: 'lightmanscurrency:coin_copper', count: 2 } },
    daily_produce: { windowDays: 3, item: 'minecraft:carrot', count: 32, perWindow: 1, reward: { item: 'lightmanscurrency:coin_copper', count: 2 } },
    daily_building: { windowDays: 3, item: 'minecraft:stone_bricks', count: 32, perWindow: 1, reward: { item: 'lightmanscurrency:coin_copper', count: 2 } },
    daily_workshop: { windowDays: 3, item: 'create:iron_sheet', count: 8, perWindow: 1, reward: { item: 'lightmanscurrency:coin_copper', count: 3 } },
    daily_source: { windowDays: 3, item: 'ars_nouveau:source_gem', count: 4, perWindow: 1, reward: { item: 'lightmanscurrency:coin_copper', count: 3 } },
    weekly_festive: { item: 'create_confectionery:gingerbread_man', count: 8, perWindow: 1, windowDays: 7, reward: { item: 'lightmanscurrency:coin_copper', count: 6 } },
    weekly_freight: { item: 'winterbound:railway_ration', count: 12, perWindow: 1, windowDays: 7, requires: 'northern_railway_connected', reward: { item: 'lightmanscurrency:coin_copper', count: 5 } },
    weekly_expedition: { item: 'minecraft:amethyst_shard', count: 16, perWindow: 1, windowDays: 7, reward: { item: 'lightmanscurrency:coin_copper', count: 4 } }
  }
}

ServerEvents.tags('item', event => {
  event.add('winterbound:contrib/bakery', ['minecraft:bread', 'minecraft:cookie', 'minecraft:cake', 'minecraft:pumpkin_pie', '#winterbound:gingerbread_men', '#winterbound:candy_canes'])
  event.add('winterbound:contrib/building', ['#minecraft:logs', '#minecraft:planks', 'minecraft:stone_bricks', 'minecraft:bricks', 'minecraft:glass'])
  event.add('winterbound:contrib/manufactured', ['create:andesite_alloy', 'create:iron_sheet', 'create:cogwheel', 'minecraft:lantern', 'ars_nouveau:source_gem'])
  event.add('winterbound:contrib/festive', ['#winterbound:candy_canes', '#winterbound:gingerbread_men', '#winterbound:eggnog', '#winterbound:chocolate_bars', 'minecraft:cookie', 'minecraft:cake', 'snowyspirit:wreath'])
  event.add('winterbound:contrib/timber', ['#minecraft:logs', '#minecraft:planks', '#minecraft:wooden_fences'])
  event.add('winterbound:contrib/ironwork', ['minecraft:chain', 'minecraft:lantern', 'minecraft:iron_bars', 'create:iron_sheet', 'create:shaft'])
  event.add('winterbound:contrib/pantry', ['minecraft:wheat', 'minecraft:sugar', 'minecraft:egg', 'farmersdelight:wheat_dough', 'snowyspirit:ginger', 'create_confectionery:cocoa_powder'])
  event.add('winterbound:contrib/railway_parts', ['create:track', 'create:metal_girder', 'create:railway_casing', 'create:track_signal', 'create:track_station', 'create:controls', 'create:schedule', 'create:metal_bracket'])
  // 0.9.0: meals and rations only; plain bread and potatoes no longer build railways.
  event.add('winterbound:contrib/crew_food', ['winterbound:railway_ration', '#farmersdelight:meals'])
  event.add('winterbound:contrib/lighting', ['minecraft:lantern', 'minecraft:soul_lantern', 'minecraft:redstone_lamp', 'minecraft:sea_lantern', '#winterbound:glow_lights'])
  event.add('winterbound:glow_lights', ['snowyspirit:glow_lights_red', 'snowyspirit:glow_lights_green', 'snowyspirit:glow_lights_white', 'snowyspirit:glow_lights_yellow', 'snowyspirit:glow_lights_blue', 'snowyspirit:glow_lights_prismatic'])
  event.add('winterbound:contrib/arcane', ['ars_nouveau:source_gem', 'ars_nouveau:magebloom_fiber', 'irons_spellbooks:arcane_essence'])
  // Coin sink: copper Hearth Coins offered to a project are destroyed (1 HC = 1 point, bounded by the route's share of the goal).
  event.add('winterbound:contrib/coins', ['lightmanscurrency:coin_copper'])
  // Act IV routes (0.5.0)
  event.add('winterbound:contrib/masonry', ['minecraft:stone_bricks', 'minecraft:polished_andesite', 'minecraft:polished_deepslate', 'minecraft:deepslate_bricks', 'minecraft:calcite', 'minecraft:copper_block', 'minecraft:cut_copper', 'minecraft:bricks', 'create:andesite_casing'])
  event.add('winterbound:contrib/glass', ['minecraft:glass', 'minecraft:glass_pane', 'minecraft:tinted_glass', 'create:framed_glass'])
  event.add('winterbound:contrib/instruments', ['winterbound:star_lens', 'minecraft:spyglass', 'minecraft:compass', 'minecraft:clock', 'minecraft:recovery_compass', 'create:precision_mechanism', 'create:electron_tube', 'supplementaries:globe', 'ars_nouveau:scryers_crystal'])
  event.add('winterbound:contrib/library', ['minecraft:book', 'minecraft:writable_book', 'minecraft:map', 'minecraft:filled_map', 'winterbound:star_chart', 'irons_spellbooks:common_ink'])
  event.add('winterbound:contrib/discoveries', ['twilightforest:raven_feather', 'twilightforest:torchberries', 'twilightforest:liveroot', 'twilightforest:naga_scale', 'twilightforest:arctic_fur', 'twilightforest:steeleaf_ingot', 'twilightforest:ironwood_ingot',
    'blue_skies:moonstone_shard', 'blue_skies:pyrope_gem', 'blue_skies:aquite', 'blue_skies:diopside_gem', 'blue_skies:charoite', 'blue_skies:falsite_ingot', 'blue_skies:ventium_ingot', 'blue_skies:horizonite_ingot',
    'minecraft:echo_shard', 'minecraft:nautilus_shell', 'minecraft:prismarine_crystals', 'minecraft:amethyst_shard'])
  event.add('winterbound:contrib/arms', ['minecraft:shield', 'minecraft:crossbow', 'minecraft:bow', 'minecraft:iron_sword', 'minecraft:iron_helmet', 'minecraft:iron_chestplate', 'minecraft:iron_leggings', 'minecraft:iron_boots',
    'magistuarmory:steel_ingot', 'magistuarmory:iron_heatershield', 'magistuarmory:steel_chainmail', 'magistuarmory:armet'])
  event.add('winterbound:contrib/munitions', ['minecraft:arrow', 'minecraft:spectral_arrow', 'tacz:ammo'])
  event.add('winterbound:contrib/healing', ['minecraft:golden_carrot', 'minecraft:glistering_melon_slice', 'minecraft:golden_apple', 'minecraft:honey_bottle', 'irons_spellbooks:greater_healing_potion', 'ars_nouveau:potion_flask'])
  event.add('winterbound:contrib/warmth', ['#minecraft:wool', 'minecraft:leather', 'minecraft:rabbit_hide', 'cold_sweat:goat_fur', 'cold_sweat:hoglin_hide', 'cold_sweat:chameleon_molt',
    'cold_sweat:goat_fur_helmet', 'cold_sweat:goat_fur_chestplate', 'cold_sweat:goat_fur_leggings', 'cold_sweat:goat_fur_boots', 'cold_sweat:filled_waterskin', 'farmersdelight:hot_cocoa', 'snowyspirit:eggnog'])
  event.add('winterbound:contrib/fortification', ['minecraft:stone_bricks', 'minecraft:cobblestone_wall', 'minecraft:stone_brick_wall', 'minecraft:iron_bars', 'minecraft:deepslate_bricks', 'minecraft:polished_blackstone_bricks'])
  // Act VI routes (0.7.0)
  event.add('winterbound:contrib/toys', ['#winterbound:toys'])
  event.add('winterbound:contrib/workshop_parts', ['winterbound:toy_parts', 'winterbound:clockwork_spring'])
  event.add('winterbound:contrib/wrapping', ['winterbound:wrapping_paper', 'winterbound:ribbon'])
  event.add('winterbound:contrib/gifts', ['winterbound:wrapped_gift', 'winterbound:gift_hamper'])
  event.add('winterbound:contrib/workshop_machinery', ['create:precision_mechanism', 'create:cogwheel', 'create:large_cogwheel', 'create:mechanical_crafter', 'create:deployer', 'create:belt_connector', 'create:brass_ingot', 'create:electron_tube', 'create:mechanical_press'])
  event.add('winterbound:contrib/ornaments', ['winterbound:festive_ornament', 'winterbound:enchanted_ornament', 'snowyspirit:wreath', 'christmasfestivity:garland', '#winterbound:tree_balls'])
  event.add('winterbound:tree_balls', ['christmasfestivity:christmas_ball_red', 'christmasfestivity:christmas_ball_green', 'christmasfestivity:christmas_ball_blue', 'christmasfestivity:christmas_ball_yellow', 'christmasfestivity:christmas_ball_white', 'christmasfestivity:christmas_ball_purple'])
  event.add('winterbound:contrib/workshop_building', ['#minecraft:planks', 'minecraft:bricks', 'minecraft:stone_bricks', 'minecraft:glass', 'minecraft:lantern', '#winterbound:glow_lights'])
  event.add('winterbound:contrib/decorations', ['winterbound:festive_ornament', 'snowyspirit:wreath', 'christmasfestivity:garland', 'christmasfestivity:christmas_tree', 'christmasfestivity:little_christmas_tree', '#winterbound:tree_balls', 'christmas_culinary_decorations:fairylights'])
  event.add('winterbound:contrib/feast', ['winterbound:gift_hamper', '#farmersdelight:meals', '#winterbound:gingerbread_men', '#winterbound:candy_canes', 'minecraft:cake', 'minecraft:pumpkin_pie', 'christmasfestivity:christmas_pudding', 'christmasfestivity:panettone', 'christmasfestivity:yule_log'])
  event.add('winterbound:contrib/music', ['minecraft:note_block', 'minecraft:jukebox', 'immersive_melodies:lute', 'immersive_melodies:flute', 'immersive_melodies:piano', 'immersive_melodies:triangle', 'immersive_melodies:trumpet', 'immersive_melodies:tiny_drum', 'immersive_melodies:vielle', 'immersive_melodies:bagpipe', 'christmasfestivity:christmas_bells'])
  event.add('winterbound:contrib/manufactured_decor', ['christmasfestivity:light_bulb', 'christmasfestivity:wire', 'create:display_board', 'createdeco:blue_brass_lamp', 'minecraft:redstone_lamp', 'christmasfestivity:plastic'])
  event.add('winterbound:contrib/magic_ornaments', ['winterbound:enchanted_ornament', 'ars_nouveau:source_gem', 'minecraft:glowstone_dust'])
  event.add('winterbound:contrib/kitchen', ['farmersdelight:cooking_pot', 'farmersdelight:skillet', 'farmersdelight:cutting_board', 'minecraft:smoker'])
})
