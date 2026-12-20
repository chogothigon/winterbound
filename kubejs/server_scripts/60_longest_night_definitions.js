// WinterBound: The Longest Night event definitions (0.6.0, original; 0.9.0 scaling for 1-10 players and the Herald's escort;
// 0.9.1 siege: a 48-block arena players fortify, enemies that rush the ward or the defenders and break through walls,
// and two harder tiers; 0.10.0-beta.2 arena: build inside the inner radius, monsters arrive anywhere in the surveyed ring
// between the radii). Data only; arena survey and spawn cache in 60_star_ward_arena.js, runtime in 61_longest_night.js.
// Stable IDs: event 'longest_night', milestone 'longest_night_survived', reward keys night:medal,
// night:victory:<difficulty>, night:trophy. Block damage is permanent by owner decision (2026-12-02): diggers break
// blocks up to their difficulty's dig tier (never block entities, the ward or its stations), creepers explode against
// walls, spiders climb them. Story never digs; a stuck enemy there is walked back to arrival ground.

global.WB_NIGHT = {
  schema: 1,
  project: 'longest_night',
  prerequisites: ['northern_observatory_built', 'winter_guard_ready', 'star_fragments_found'],
  dimensions: ['minecraft:overworld'],
  // 0.10.0-beta.2 arena (owner spec 2026-12-20): a ring around the ward. Inside the inner radius is the players'
  // fortress (stations register there); monsters arrive anywhere between the inner and outer radius, never inside.
  // Sizes are per site (stored with the approved site) and independent of combat difficulty. Survey, reachability
  // and spawn rules: 60_star_ward_arena.js and docs/balance/star-ward-arena.md.
  arena: {
    defaultPreset: 'standard',
    presets: {
      compact: { title: 'Compact', inner: 16, outer: 32 },
      standard: { title: 'Standard', inner: 24, outer: 48 },
      grand: { title: 'Grand', inner: 32, outer: 64 }
    },
    sectors: 8,               // directional sectors around the ward (E, SE, S, SW, W, NW, N, NE)
    // Site approval (initial survey). Percentages are of every column in the arrival ring, not of the columns that
    // passed earlier checks. A sector counts when its reachable columns reach both minimums.
    approval: { minSuitable: 0.5, minReachable: 0.5, minSectors: 4, sectorMinShare: 0.15, sectorMinColumns: 8, steepShare: 0.15 },
    survey: {
      up: 20, down: 20,       // vertical window around the ward's height (terrain need not match it)
      surfaceDepth: 6,        // a column's surface is looked for this many blocks below its highest solid block
      mobHeight: 1.95,        // the typical ground monster (zombie, husk, stray) needs two clear blocks
      maxDrop: 3,             // a walking monster drops down at most this far in one move
      swimWater: true,        // monsters may swim across water on their way (never arrive in it)
      maxNodes: 300000,       // hard bound on reachability nodes per survey
      budgetMs: 2,            // survey work per server tick, shared by every running survey
      maxReadsPerTick: 8000,  // safety bound on block reads per tick when the clock is coarse
      maxJobs: 4,             // surveys that run at once; more wait in a queue
      maxProposals: 8,        // unconfirmed sites kept at once (one per placed core)
      timeoutTicks: 12000,    // a survey still unfinished after 10 minutes is abandoned
      progressTicks: 40       // progress messages to the proposer every 2 s
    },
    // Blocks no monster should arrive on or walk through, beyond lava (always) and collision shapes.
    hazardTags: ['minecraft:fire', 'minecraft:campfires'],
    hazardBlocks: ['minecraft:magma_block', 'minecraft:powder_snow', 'minecraft:cactus', 'minecraft:sweet_berry_bush', 'minecraft:wither_rose', 'minecraft:pointed_dripstone'],
    noFloorTags: ['minecraft:leaves'], // mobs do not path over leaves; tree canopies are never arrival ground
    spawn: {
      attempts: 12,           // random positions tried per monster before waiting a second
      crowdSeconds: 8,        // a 2x2 patch that just received a monster is skipped for this long
      minPlayerDistance: 6,   // never arrive on top of a player outside the walls
      // Directions per wave by progress through the night (0 = first wave, 1 = last): early waves come from one or
      // two sides, later waves from everywhere. primaryShare of arrivals use the wave's directions; the rest any.
      directions: [[0, 1], [0.2, 2], [0.45, 3], [0.7, 5], [0.9, 8]],
      primaryShare: 0.85,
      stallSeconds: 20,       // a wave that cannot place anyone for this long rescans the arena once, then pauses
      resurveyBelow: 0.5,     // fewer than this share of the surveyed positions left: rescan between waves
      recheckAfter: 3         // invalid positions found in one chunk before that chunk's cache is rechecked
    },
    wardRoute: { maxNodes: 60000 }
  },
  legacyArenaRadius: 48,    // 0.9.1 to 0.10.0-beta.1 sites: eight arrival points on this circle (migrated to Standard)
  leashMargin: 16,          // event enemies beyond outer radius + this are returned to arrival ground
  participantMargin: 24,    // players within outer radius + this receive station effects and count as present
  breachRadius: 3.5,        // an enemy this close to the core strikes the ward and is removed
  stuckTeleportSeconds: 30, // an enemy that cannot move or dig for this long returns to arrival ground
  walledDamage: 2,          // with no walkable path to the ward, it loses this much integrity every lanternDrainSeconds
  // Dig tiers (what a stuck digger may break). soft: wood, dirt, snow, glass, wool, leaves; stone: anything a stone
  // pickaxe mines; iron: anything an iron pickaxe mines; any: everything breakable up to obsidian.
  digTiers: ['none', 'soft', 'stone', 'iron', 'any'],
  maxStations: { infirmary: 2, workshop: 2, mess: 2, lantern: 8 },
  startNeedsHost: false,    // true: only the host or an operator may begin (recommended on a dedicated server)
  minPoints: 6,             // personal recognition needs real station or defence actions, never presence alone
  actionsPerWave: 6,        // each player's station actions per wave (preparation counts as wave 0)
  extraFragmentBonus: 5, extraFragmentCap: 25, // starting integrity per unique fragment beyond the profile's goal (difficulty fragmentCap may lower the cap)
  lanternDrainSeconds: 10,  // every N seconds each snuffed lantern drains 1 integrity
  absentGraceSeconds: 60,   // an active night with nobody at the ward suspends (interrupted) after this
  // Enemy counts scale with the participants present at preparation, never later (0.9.0: 1-10 players with
  // diminishing returns; index = players - 1, more than ten uses the last entry). maxScale bounds the table.
  scaleByPlayers: [1, 1.5, 1.9, 2.3, 2.6, 2.9, 3.2, 3.4, 3.6, 3.8], maxScale: 3.8,
  activePerPlayer: 1,       // each extra participant allows one more enemy on the field (never above 24)
  heraldPerPlayer: 0.3,     // the Frost Herald's health grows by this fraction of its base per extra participant (max 1000)

  difficulties: {
    story: {
      title: 'Story', integrity: 100, maxActive: 8, dig: 'none', digSeconds: 0, breakSeconds: 45, cooldownTicks: 2400, breachDamage: 5,
      repairCap: 30, snuffPerWave: 2, tokens: 1, heraldHealth: 80, escort: [['stray', 2]],
      waves: [
        [['zombie', 4]],
        [['zombie', 3], ['stray', 2]],
        [['stray', 3], ['husk', 2]],
        [['zombie', 2], ['stray', 3], ['husk', 2]],
        [['herald', 1], ['stray', 3]]
      ]
    },
    standard: {
      title: 'Standard', integrity: 100, maxActive: 14, dig: 'soft', digSeconds: 6, breakSeconds: 30, cooldownTicks: 6000, breachDamage: 8,
      repairCap: 30, snuffPerWave: 3, tokens: 2, heraldHealth: 160, escort: [['guard', 2], ['stray', 2]],
      waves: [
        [['zombie', 5], ['stray', 2]],
        [['husk', 3], ['stray', 4]],
        [['husk', 4], ['stray', 3]],
        [['guard', 2], ['zombie', 4], ['stray', 3]],
        [['husk', 4], ['guard', 2], ['husk', 3]],
        [['herald', 1], ['guard', 2], ['stray', 4]]
      ]
    },
    hard: {
      title: 'Hard', integrity: 80, maxActive: 20, dig: 'stone', digSeconds: 4, breakSeconds: 20, cooldownTicks: 12000, breachDamage: 10,
      repairCap: 25, snuffPerWave: 4, tokens: 3, heraldHealth: 260, trophy: true, escort: [['guard', 3], ['stray', 3]],
      fragmentCap: 15,      // Hard's fragment bonus stays below Standard's base integrity (80 + 15 < 100)
      waves: [
        [['zombie', 6], ['stray', 4]],
        [['husk', 4], ['stray', 5], ['spider', 2]],
        [['husk', 6], ['stray', 4], ['creeper', 1]],
        [['guard', 3], ['husk', 4], ['spider', 3]],
        [['husk', 5], ['guard', 3], ['creeper', 2]],
        [['guard', 4], ['husk', 4], ['spider', 3]],
        [['herald', 1], ['guard', 3], ['stray', 6]]
      ]
    },
    // 0.9.1 replay tiers (owner request): a long siege that tests the fort itself.
    nightmare: {
      title: 'Nightmare', integrity: 80, maxActive: 28, activeCap: 32, dig: 'iron', digSeconds: 3, breakSeconds: 20, cooldownTicks: 12000,
      breachDamage: 12, repairCap: 25, snuffPerWave: 5, tokens: 3, heraldHealth: 600, trophy: true, fragmentCap: 15,
      escort: [['guard', 4], ['vindicator', 2], ['stray', 3]],
      waves: [
        [['zombie', 8], ['stray', 4], ['spider', 2]],
        [['husk', 6], ['creeper', 2], ['stray', 4]],
        [['guard', 4], ['spider', 4], ['stray', 4]],
        [['vindicator', 2], ['husk', 6], ['creeper', 3]],
        [['guard', 5], ['witch', 2], ['spider', 4]],
        [['vindicator', 3], ['creeper', 4], ['stray', 6]],
        [['guard', 6], ['husk', 6], ['witch', 2]],
        [['herald', 1], ['vindicator', 3], ['guard', 4], ['creeper', 2]]
      ]
    },
    legendary: {
      title: 'Legendary', integrity: 60, maxActive: 36, activeCap: 40, dig: 'any', digSeconds: 2, breakSeconds: 15, cooldownTicks: 24000,
      breachDamage: 15, repairCap: 20, snuffPerWave: 6, tokens: 3, heraldHealth: 1200, trophy: true, fragmentCap: 10,
      escort: [['vindicator', 4], ['evoker', 1], ['guard', 4]],
      waves: [
        [['zombie', 10], ['stray', 6], ['spider', 3]],
        [['husk', 8], ['creeper', 4], ['spider', 4]],
        [['guard', 6], ['vindicator', 2], ['stray', 6]],
        [['ravager', 1], ['husk', 8], ['creeper', 4]],
        [['vindicator', 4], ['witch', 3], ['spider', 6]],
        [['evoker', 1], ['guard', 6], ['creeper', 5]],
        [['ravager', 2], ['vindicator', 4], ['stray', 8]],
        [['guard', 8], ['evoker', 1], ['creeper', 6], ['witch', 3]],
        [['ravager', 2], ['vindicator', 6], ['spider', 6], ['stray', 6]],
        [['herald', 1], ['ravager', 1], ['vindicator', 4], ['evoker', 1], ['creeper', 4]]
      ]
    }
  },

  // escort: when the Frost Herald first falls to half health it calls these (scaled like a wave), once per attempt.

  // Summon templates. Every event enemy also receives the tags wb_night and wb_night_<attempt>, persistence and an
  // empty loot table (added by the controller). Helmets stop daylight burning; drop chances are zero.
  enemies: {
    // role: digger (breaks blocks when stuck), rusher (ignores players and marches on the ward), sapper (explodes
    // against walls), climber, ranged. Every enemy gets a 64-block follow range so it can path across the arena.
    zombie: { id: 'minecraft:zombie', role: 'digger', nbt: 'CanBreakDoors:0b,ArmorItems:[{},{},{},{id:"minecraft:leather_helmet",Count:1b,tag:{display:{color:3949738}}}],ArmorDropChances:[0f,0f,0f,0f],Attributes:[{Name:"zombie.spawn_reinforcements",Base:0d},{Name:"generic.follow_range",Base:64d}]' },
    husk: { id: 'minecraft:husk', role: 'digger', nbt: 'CanBreakDoors:0b,ArmorDropChances:[0f,0f,0f,0f],Attributes:[{Name:"zombie.spawn_reinforcements",Base:0d},{Name:"generic.follow_range",Base:64d}]' },
    stray: { id: 'minecraft:stray', role: 'ranged', nbt: 'HandItems:[{id:"minecraft:bow",Count:1b},{}],HandDropChances:[0f,0f],ArmorItems:[{},{},{},{id:"minecraft:leather_helmet",Count:1b,tag:{display:{color:3949738}}}],ArmorDropChances:[0f,0f,0f,0f],Attributes:[{Name:"generic.follow_range",Base:64d}]' },
    guard: { id: 'minecraft:husk', role: 'rusher', nbt: 'CustomName:\'{"text":"Rime Guard","color":"aqua"}\',CanBreakDoors:0b,ArmorItems:[{},{},{id:"minecraft:iron_chestplate",Count:1b},{}],ArmorDropChances:[0f,0f,0f,0f],Attributes:[{Name:"zombie.spawn_reinforcements",Base:0d},{Name:"generic.follow_range",Base:64d}]' },
    spider: { id: 'minecraft:spider', role: 'climber', nbt: 'Attributes:[{Name:"generic.follow_range",Base:64d}]' },
    creeper: { id: 'minecraft:creeper', role: 'sapper', nbt: 'ExplosionRadius:3b,Fuse:30s,Attributes:[{Name:"generic.follow_range",Base:64d}]' },
    witch: { id: 'minecraft:witch', role: 'ranged', nbt: 'Attributes:[{Name:"generic.follow_range",Base:64d}]' },
    vindicator: { id: 'minecraft:vindicator', role: 'rusher', nbt: 'HandItems:[{id:"minecraft:iron_axe",Count:1b},{}],HandDropChances:[0f,0f],Attributes:[{Name:"generic.follow_range",Base:64d}]' },
    evoker: { id: 'minecraft:evoker', role: 'ranged', nbt: 'Attributes:[{Name:"generic.follow_range",Base:64d}]' },
    ravager: { id: 'minecraft:ravager', role: 'rusher', nbt: 'Attributes:[{Name:"generic.follow_range",Base:64d}]' },
    herald: { id: 'minecraft:stray', finale: true, role: 'ranged', nbt: 'CustomName:\'{"text":"The Frost Herald","color":"aqua","bold":true}\',CustomNameVisible:1b,Glowing:1b,HandItems:[{id:"minecraft:bow",Count:1b,tag:{Enchantments:[{id:"minecraft:power",lvl:2s}]}},{}],HandDropChances:[0f,0f],ArmorItems:[{id:"minecraft:iron_boots",Count:1b},{id:"minecraft:iron_leggings",Count:1b},{id:"minecraft:iron_chestplate",Count:1b},{id:"minecraft:leather_helmet",Count:1b,tag:{display:{color:11393254}}}],ArmorDropChances:[0f,0f,0f,0f]' }
  },

  // Station supplies (item tags defined below). Each action consumes one item from the main hand.
  stations: {
    infirmary: { tag: 'winterbound:night/medicine', role: 'medicine', points: 2, effect: 'minecraft:regeneration', seconds: 10, amplifier: 1 },
    workshop: { tag: 'winterbound:night/parts', role: 'repair', points: 2, repair: 4, fineTag: 'winterbound:night/fine_parts', fineRepair: 10 },
    mess: { tag: 'winterbound:night/meals', role: 'meals', points: 2, effect: 'minecraft:resistance', seconds: 30, amplifier: 0 },
    lantern: { tag: 'winterbound:night/light', role: 'light', points: 1, relight: 2 }
  },
  defensePoints: 1, shieldPoints: 1, shieldCapPerWave: 6,

  rewards: {
    medal: { key: 'night:medal', item: 'winterbound:night_watch_medal', count: 1 },
    tokens: { keyPrefix: 'night:victory:', item: 'winterbound:frost_token' },
    trophy: { key: 'night:trophy', item: 'winterbound:star_ward_trophy', count: 1 }
  }
}

ServerEvents.tags('item', event => {
  event.add('winterbound:night/medicine', ['minecraft:golden_carrot', 'minecraft:glistering_melon_slice', 'minecraft:golden_apple', 'minecraft:honey_bottle',
    'irons_spellbooks:greater_healing_potion', 'farmersdelight:bone_broth', 'farmersdelight:chicken_soup'])
  event.add('winterbound:night/parts', ['create:iron_sheet', 'create:cogwheel', 'create:shaft', 'create:andesite_alloy', 'minecraft:iron_ingot',
    'minecraft:stone_bricks', 'minecraft:cobblestone_wall', 'minecraft:iron_bars', '#minecraft:planks'])
  event.add('winterbound:night/fine_parts', ['create:precision_mechanism', 'winterbound:star_lens', 'create:electron_tube', 'winterbound:clockwork_spring'])
  event.add('winterbound:night/parts', ['#winterbound:night/fine_parts'])
  event.add('winterbound:night/meals', ['#farmersdelight:meals', 'winterbound:railway_ration', 'farmersdelight:hot_cocoa', 'snowyspirit:eggnog',
    'minecraft:bread', 'minecraft:cookie', 'minecraft:pumpkin_pie', 'snowyspirit:gingerbread_cookie', 'minecraft:baked_potato'])
  event.add('winterbound:night/light', ['minecraft:torch', 'minecraft:lantern', 'minecraft:glowstone_dust', '#minecraft:candles', 'minecraft:soul_torch', '#winterbound:glow_lights'])
})

ServerEvents.recipes(event => {
  // Everyone receives a Star Shard keepsake when the fragments are found, so any player can build the core; no
  // combat-only ingredients.
  event.shaped('winterbound:star_ward', ['ALA', 'GSG', 'AAA'], { A: 'minecraft:amethyst_block', L: 'winterbound:star_lens', G: 'minecraft:gold_ingot', S: 'winterbound:star_shard' })
    .id('winterbound:night/star_ward')
  event.shaped('winterbound:ward_infirmary', ['WRW', 'PCP'], { W: '#minecraft:wool', R: 'minecraft:red_dye', P: '#minecraft:planks', C: 'minecraft:golden_carrot' }).id('winterbound:night/ward_infirmary')
  event.shaped('winterbound:ward_workshop', ['III', 'PSP'], { I: 'minecraft:iron_ingot', P: '#minecraft:planks', S: 'minecraft:smithing_table' }).id('winterbound:night/ward_workshop')
  event.shaped('winterbound:ward_mess', ['BBB', 'PSP'], { B: 'minecraft:bread', P: '#minecraft:planks', S: 'minecraft:smoker' }).id('winterbound:night/ward_mess')
  event.shaped('2x winterbound:ward_lantern', [' C ', 'GLG', ' C '], { C: 'minecraft:chain', G: 'minecraft:glowstone_dust', L: 'minecraft:lantern' }).id('winterbound:night/ward_lantern')
})
