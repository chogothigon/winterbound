// WinterBound: The Longest Night event definitions (0.6.0, original; 0.9.0 scaling for 1-10 players and the Herald's escort). Data only; runtime in 61_longest_night.js.
// Stable IDs: event 'longest_night', milestone 'longest_night_survived', reward keys night:medal,
// night:victory:<difficulty>, night:trophy. Enemy roster limited to mobs verified not to break blocks or explode:
// zombies and husks (reinforcements and door breaking disabled), strays (arrows only), armoured husk guards (no modded terrain attacks).

global.WB_NIGHT = {
  schema: 1,
  project: 'longest_night',
  prerequisites: ['northern_observatory_built', 'winter_guard_ready', 'star_fragments_found'],
  dimensions: ['minecraft:overworld'],
  arenaRadius: 20,          // arrival points sit on this circle; the arena is what players defend
  stationRadius: 16,        // station blocks must be within this distance of the core to register
  leashRadius: 28,          // event enemies beyond this are returned to an arrival point
  breachRadius: 3.5,        // an enemy this close to the core strikes the ward and is removed
  participantRadius: 40,    // players this close to the core receive station effects and count as present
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
      title: 'Story', integrity: 100, maxActive: 8, breakSeconds: 45, cooldownTicks: 2400, breachDamage: 5,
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
      title: 'Standard', integrity: 100, maxActive: 14, breakSeconds: 30, cooldownTicks: 6000, breachDamage: 8,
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
      title: 'Hard', integrity: 80, maxActive: 20, breakSeconds: 20, cooldownTicks: 12000, breachDamage: 10,
      repairCap: 25, snuffPerWave: 4, tokens: 3, heraldHealth: 260, trophy: true, escort: [['guard', 3], ['stray', 3]],
      fragmentCap: 15,      // Hard's fragment bonus stays below Standard's base integrity (80 + 15 < 100)
      waves: [
        [['zombie', 6], ['stray', 4]],
        [['husk', 4], ['stray', 5], ['husk', 2]],
        [['husk', 6], ['stray', 4]],
        [['guard', 3], ['husk', 4], ['stray', 4]],
        [['husk', 5], ['guard', 3], ['stray', 5]],
        [['guard', 4], ['husk', 4], ['husk', 4]],
        [['herald', 1], ['guard', 3], ['stray', 6]]
      ]
    }
  },

  // escort: when the Frost Herald first falls to half health it calls these (scaled like a wave), once per attempt.

  // Summon templates. Every event enemy also receives the tags wb_night and wb_night_<attempt>, persistence and an
  // empty loot table (added by the controller). Helmets stop daylight burning; drop chances are zero.
  enemies: {
    zombie: { id: 'minecraft:zombie', nbt: 'CanBreakDoors:0b,ArmorItems:[{},{},{},{id:"minecraft:leather_helmet",Count:1b,tag:{display:{color:3949738}}}],ArmorDropChances:[0f,0f,0f,0f],Attributes:[{Name:"zombie.spawn_reinforcements",Base:0d}]' },
    husk: { id: 'minecraft:husk', nbt: 'CanBreakDoors:0b,ArmorDropChances:[0f,0f,0f,0f],Attributes:[{Name:"zombie.spawn_reinforcements",Base:0d}]' },
    stray: { id: 'minecraft:stray', nbt: 'HandItems:[{id:"minecraft:bow",Count:1b},{}],HandDropChances:[0f,0f],ArmorItems:[{},{},{},{id:"minecraft:leather_helmet",Count:1b,tag:{display:{color:3949738}}}],ArmorDropChances:[0f,0f,0f,0f]' },
    guard: { id: 'minecraft:husk', nbt: 'CustomName:\'{"text":"Rime Guard","color":"aqua"}\',CanBreakDoors:0b,ArmorItems:[{},{},{id:"minecraft:iron_chestplate",Count:1b},{}],ArmorDropChances:[0f,0f,0f,0f],Attributes:[{Name:"zombie.spawn_reinforcements",Base:0d}]' },
    herald: { id: 'minecraft:stray', finale: true, nbt: 'CustomName:\'{"text":"The Frost Herald","color":"aqua","bold":true}\',CustomNameVisible:1b,Glowing:1b,HandItems:[{id:"minecraft:bow",Count:1b,tag:{Enchantments:[{id:"minecraft:power",lvl:2s}]}},{}],HandDropChances:[0f,0f],ArmorItems:[{id:"minecraft:iron_boots",Count:1b},{id:"minecraft:iron_leggings",Count:1b},{id:"minecraft:iron_chestplate",Count:1b},{id:"minecraft:leather_helmet",Count:1b,tag:{display:{color:11393254}}}],ArmorDropChances:[0f,0f,0f,0f]' }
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
