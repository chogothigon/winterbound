// WinterBound campaign content: "The Endless Winter" (original). Data only; logic lives in 30_progression_ledger.js.
// Stable IDs: never rename project, milestone, accomplishment or activity IDs once released; add new ones instead.
// Prototype values. Rewards stay small until reward durability is proven (see docs/PROGRESSION-PROTOTYPE.md).

global.WB_CAMPAIGN = {
  schema: 2,
  acts: [
    { id: 'cold_beginning', title: 'A Cold Beginning', status: 'implemented', summary: 'Personal onboarding: shelter, warmth, food and a first look at the community.', projects: [] },
    { id: 'last_hearth', title: 'The Last Hearth', status: 'implemented', summary: 'The settlers light one shared fire against the endless winter.', projects: ['last_hearth'] },
    { id: 'rebuilding_north', title: 'Rebuilding the North', status: 'implemented', summary: 'Trade, bread and roads bring the settlement back to life.', projects: ['winter_market', 'great_bakery', 'northern_railway'] },
    { id: 'echoes_of_star', title: 'Echoes of the Star', status: 'future', summary: 'Signs of the shattered Northern Star appear; the community studies and defends them.', projects: ['northern_observatory', 'winter_guard', 'star_fragments'] },
    { id: 'longest_night', title: 'The Longest Night', status: 'future', summary: 'A cooperative night event; every role has a station to hold.', projects: [] },
    { id: 'christmas_reborn', title: 'Christmas Reborn', status: 'future', summary: 'Workshop, festival and star restored together.', projects: ['santas_workshop', 'christmas_festival', 'northern_star'] }
  ],

  // Projects. routes: accepted item categories (item tags), points per item and a per-player daily point cap.
  // milestones: thresholds (<= goal) with one entitlement per player. requires: every listed milestone must be reached.
  // accomplishments that may credit the project are listed under accomplishments below.
  projects: {
    last_hearth: {
      title: 'Light the Last Hearth',
      story: 'One fire, kept by everyone, is where the North starts again.',
      act: 'last_hearth', status: 'implemented', requires: [], goal: 300,
      routes: {
        bakery: { tag: 'winterbound:contrib/bakery', points: 2, capPerDay: 120 },
        building: { tag: 'winterbound:contrib/building', points: 1, capPerDay: 120 },
        manufactured: { tag: 'winterbound:contrib/manufactured', points: 3, capPerDay: 120 }
      },
      milestones: [{ id: 'last_hearth_lit', at: 300, reward: { item: 'minecraft:lantern', count: 4 } }],
      questTask: '5A27C4B18E933101'
    },
    winter_market: {
      title: 'Raise the Winter Market',
      story: 'With warmth secured, neighbours trade what they make best.',
      act: 'rebuilding_north', status: 'implemented', requires: ['last_hearth_lit'], goal: 400,
      routes: {
        festive: { tag: 'winterbound:contrib/festive', points: 3, capPerDay: 150 },
        timber: { tag: 'winterbound:contrib/timber', points: 1, capPerDay: 150 },
        ironwork: { tag: 'winterbound:contrib/ironwork', points: 2, capPerDay: 150 },
        patrons: { tag: 'winterbound:contrib/coins', points: 1, capPerDay: 30 }
      },
      milestones: [{ id: 'winter_market_raised', at: 400, reward: { item: 'minecraft:bell', count: 1 } }],
      questTask: '5A27C4B18E933103'
    },
    great_bakery: {
      title: 'Establish the Great Bakery',
      story: 'Ovens that never go cold feed the whole settlement through the long nights.',
      act: 'rebuilding_north', status: 'implemented', requires: ['last_hearth_lit'], goal: 450,
      routes: {
        baked: { tag: 'winterbound:contrib/bakery', points: 2, capPerDay: 150 },
        pantry: { tag: 'winterbound:contrib/pantry', points: 1, capPerDay: 150 },
        kitchen: { tag: 'winterbound:contrib/kitchen', points: 15, capPerDay: 60 }
      },
      milestones: [{ id: 'great_bakery_open', at: 450, reward: { item: 'minecraft:cake', count: 1 } }],
      questTask: '5A27C4B18E933105'
    },
    // Design definitions only: listed so later milestones keep stable IDs. Not open to contributions.
    northern_railway: {
      title: 'Build the Northern Railway',
      story: 'Tracks between homesteads; engineers lay rails, builders raise stations, cooks feed crews and mages ward the line.',
      act: 'rebuilding_north', status: 'implemented', requires: ['winter_market_raised', 'great_bakery_open'], goal: 600,
      routes: {
        rails: { tag: 'winterbound:contrib/railway_parts', points: 2, capPerDay: 160 },
        stations: { tag: 'winterbound:contrib/building', points: 1, capPerDay: 120 },
        crews: { tag: 'winterbound:contrib/crew_food', points: 3, capPerDay: 120 },
        lights: { tag: 'winterbound:contrib/lighting', points: 2, capPerDay: 100 },
        wards: { tag: 'winterbound:contrib/arcane', points: 4, capPerDay: 100 },
        patrons: { tag: 'winterbound:contrib/coins', points: 1, capPerDay: 30 }
      },
      // Stable IDs: northern_railway_connected predates 0.4.0. northern_railway_surveyed is a new intermediate milestone.
      milestones: [
        { id: 'northern_railway_surveyed', at: 250, reward: { item: 'winterbound:railway_ration', count: 4 } },
        { id: 'northern_railway_connected', at: 600, reward: { item: 'create:schedule', count: 1 } }
      ],
      questTask: '5A27C4B18E933100'
    },
    northern_observatory: { title: 'Establish the Northern Observatory', act: 'echoes_of_star', status: 'future', requires: ['northern_railway_connected'], goal: 600, routes: {}, milestones: [{ id: 'northern_observatory_built', at: 600 }], story: 'Watch the sky for the shards of the Northern Star.' },
    winter_guard: { title: 'Prepare the Winter Guard', act: 'echoes_of_star', status: 'future', requires: ['northern_observatory_built'], goal: 500, routes: {}, milestones: [{ id: 'winter_guard_ready', at: 500 }], story: 'Arms, armour, potions and food for those who defend the roads.' },
    star_fragments: { title: 'Recover the Star Fragments', act: 'echoes_of_star', status: 'future', requires: ['northern_observatory_built'], goal: 12, routes: {}, milestones: [{ id: 'star_fragments_found', at: 12 }], story: 'Expedition and boss activities return fragments; no single role is required.' },
    santas_workshop: { title: "Restore Santa's Workshop", act: 'christmas_reborn', status: 'future', requires: ['star_fragments_found'], goal: 800, routes: {}, milestones: [{ id: 'santas_workshop_restored', at: 800 }], story: 'Toys, wrapping and machinery for the festival.' },
    christmas_festival: { title: 'Prepare the Christmas Festival', act: 'christmas_reborn', status: 'future', requires: ['santas_workshop_restored'], goal: 800, routes: {}, milestones: [{ id: 'christmas_festival_ready', at: 800 }], story: 'Decorations, food and music for everyone.' },
    northern_star: { title: 'Restore the Northern Star', act: 'christmas_reborn', status: 'future', requires: ['christmas_festival_ready'], goal: 1, routes: {}, milestones: [{ id: 'northern_star_restored', at: 1 }], story: 'The final shared act.' }
  },
  projectOrder: ['last_hearth', 'winter_market', 'great_bakery', 'northern_railway'],

  // Personal accomplishments: a major specialisation milestone gives one-time shared credit per player.
  // Credit goes to the first open project in `projects`; if none is open it waits and applies when one opens.
  accomplishments: {
    sorcery_brazier: { quest: '5A27C4B18E934006', proofKey: 'winterbound_ritual_operations', label: 'Keeper of the Brazier', points: 25, projects: ['great_bakery', 'winter_market', 'northern_railway', 'last_hearth'] },
    engineering_mixer: { quest: '5A27C4B18E938006', label: 'A Sweet Production Line', points: 25, projects: ['great_bakery', 'winter_market', 'northern_railway', 'last_hearth'] },
    hearth_feast: { quest: '5A27C4B18E937006', label: 'A Feast for the Settlement', points: 25, projects: ['great_bakery', 'winter_market', 'northern_railway', 'last_hearth'] },
    steel_ready: { quest: '5A27C4B18E935004', label: 'Ready for the Road', points: 20, projects: ['winter_market', 'great_bakery', 'northern_railway', 'last_hearth'] },
    powder_range: { quest: '5A27C4B18E936004', label: 'Range Day', points: 20, projects: ['winter_market', 'great_bakery', 'northern_railway', 'last_hearth'] },
    spirit_gifts: { quest: '5A27C4B18E939007', proofKey: 'winterbound_gift_proof', label: 'Gift Giver', points: 25, projects: ['winter_market', 'great_bakery', 'northern_railway', 'last_hearth'] }
  },

  // Community activities: one-time server-wide credit by stable activity ID (festivals, expeditions, boss events).
  // Future content calls wbRecordActivity(); none are scheduled in 0.3.0.
  activities: {},

  // At most two different daily contracts per player per game day (about 6 HC); weekly contracts are separate.
  contractDailyLimit: 2,
  contracts: {
    // Windows are game days (20 minutes of loaded simulation), not real-world calendar deadlines.
    // Low-value experimental issuance; ordinary crafting/community participation never requires coins.
    daily_bread: { item: 'minecraft:bread', count: 16, perWindow: 1, reward: { item: 'lightmanscurrency:coin_copper', count: 2 } },
    daily_produce: { item: 'minecraft:carrot', count: 32, perWindow: 1, reward: { item: 'lightmanscurrency:coin_copper', count: 2 } },
    daily_building: { item: 'minecraft:stone_bricks', count: 32, perWindow: 1, reward: { item: 'lightmanscurrency:coin_copper', count: 2 } },
    daily_workshop: { item: 'create:iron_sheet', count: 8, perWindow: 1, reward: { item: 'lightmanscurrency:coin_copper', count: 3 } },
    daily_source: { item: 'ars_nouveau:source_gem', count: 4, perWindow: 1, reward: { item: 'lightmanscurrency:coin_copper', count: 3 } },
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
  event.add('winterbound:contrib/timber', ['#minecraft:logs', '#minecraft:planks', '#minecraft:wooden_slabs', '#minecraft:wooden_fences'])
  event.add('winterbound:contrib/ironwork', ['minecraft:chain', 'minecraft:lantern', 'minecraft:iron_bars', 'create:iron_sheet', 'create:shaft'])
  event.add('winterbound:contrib/pantry', ['minecraft:wheat', 'minecraft:sugar', 'minecraft:egg', 'farmersdelight:wheat_dough', 'snowyspirit:ginger', 'create_confectionery:cocoa_powder'])
  event.add('winterbound:contrib/railway_parts', ['create:track', 'create:metal_girder', 'create:railway_casing', 'create:track_signal', 'create:track_station', 'create:controls', 'create:schedule', 'create:metal_bracket', 'create:andesite_alloy'])
  event.add('winterbound:contrib/crew_food', ['winterbound:railway_ration', '#farmersdelight:meals', 'minecraft:bread', 'minecraft:baked_potato', 'minecraft:pumpkin_pie'])
  event.add('winterbound:contrib/lighting', ['minecraft:lantern', 'minecraft:soul_lantern', 'minecraft:redstone_lamp', 'minecraft:sea_lantern', '#winterbound:glow_lights'])
  event.add('winterbound:glow_lights', ['snowyspirit:glow_lights_red', 'snowyspirit:glow_lights_green', 'snowyspirit:glow_lights_white', 'snowyspirit:glow_lights_yellow', 'snowyspirit:glow_lights_blue', 'snowyspirit:glow_lights_prismatic'])
  event.add('winterbound:contrib/arcane', ['ars_nouveau:source_gem', 'ars_nouveau:magebloom_fiber', 'irons_spellbooks:arcane_essence'])
  // Coin sink: copper Hearth Coins offered to a project are destroyed (1 HC = 1 point, capped daily).
  event.add('winterbound:contrib/coins', ['lightmanscurrency:coin_copper'])
  event.add('winterbound:contrib/kitchen', ['farmersdelight:cooking_pot', 'farmersdelight:skillet', 'farmersdelight:cutting_board', 'minecraft:smoker'])
})
