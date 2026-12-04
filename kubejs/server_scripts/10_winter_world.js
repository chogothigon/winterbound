// WinterBound's Overworld winter clock. Other dimensions retain their own environment.
ServerEvents.loaded(event => {
  event.server.runCommandSilent('gamerule doSeasonCycle false')
  event.server.runCommandSilent('execute in minecraft:overworld run season set mid_winter')
  console.info('[WinterBound winter] Fixed Overworld winter clock; ordinary crops remain fertile')
})

ServerEvents.recipes(event => {
  // Accessible insulation without an advanced machine or an early leather grind.
  event.shaped('minecraft:leather_boots', ['W W', 'WSW'], {
    W: '#minecraft:wool', S: 'minecraft:string'
  }).id('winterbound:wool_boots')
  event.shaped('minecraft:leather_helmet', ['WWW', 'WSW'], {
    W: '#minecraft:wool', S: 'minecraft:string'
  }).id('winterbound:wool_hood')
  event.shaped('minecraft:leather_chestplate', ['W W', 'WSW', 'WWW'], {
    W: '#minecraft:wool', S: 'minecraft:string'
  }).id('winterbound:wool_coat')
  event.shaped('minecraft:leather_leggings', ['WWW', 'WSW', 'W W'], {
    W: '#minecraft:wool', S: 'minecraft:string'
  }).id('winterbound:wool_trousers')
  // A simple home-heating option; Cold Sweat's automatic boiler manages its fuel.
  event.shaped('cold_sweat:boiler', ['CCC', 'CFC', 'CCC'], {
    C: '#forge:cobblestone', F: 'minecraft:furnace'
  }).id('winterbound:starter_boiler')
})

PlayerEvents.loggedIn(event => {
  const player = event.player
  // 0.9.1 first-winter state: players who already had the welcome book had their first day before 0.9.1.
  const veteran = !!player.persistentData.winterboundWinterGuideV1
  if (!player.persistentData.contains('winterbound_first_grace_used')) player.persistentData.putInt('winterbound_first_grace_used', veteran ? 36000 : 0)
  if (!player.persistentData.contains('winterbound_starter_flock')) player.persistentData.putInt('winterbound_starter_flock', veteran ? 2 : 1)
  // RC2 guide: corrected JEI keys and the temperature explanation. Each player receives it once; veterans get the
  // revised edition once as well (a plain written book, so nothing of value can be farmed).
  if (player.persistentData.winterboundWinterGuideV2) return
  const pages = [
    'Welcome to WinterBound\n\nPress L to open the questbook. It walks you through your first night: wood, tools, a roof, a fire and food.\n\nFor your first 30 minutes the cold cannot hurt you. Use them.',
    'Two temperatures\n\nThe air around you has a temperature. A thermometer shows it.\n\nYour body has one too: the gauge above your hotbar. Your body only cools while the air is colder than about 4 degrees.',
    'Staying warm\n\nFire, a closed heated room or hot food warm the air or you back up. Stand close to a lit campfire, inside if you can.\n\nClothes do not warm the air. They slow how fast your body loses heat, so you last longer outside.',
    'Lining clothes\n\nA sewing table adds wool or fur to any armour, iron too. Put the armour in, add the lining, take it out. The tooltip shows the blue cold insulation.\n\nGoat fur, shorn from goats in the mountains, insulates best.',
    'Finding your way\n\nHover over an item: R shows its recipe, U shows what it is used in.\n\nHold W over a Create block to watch how it works.\n\nK opens your skills.',
    'The winter deepens\n\nThe first days are the mildest. As the Longest Night draws near, the air grows colder. Plan a heated home before then.\n\n/winterbound climate shows how far the cold has come.',
    'Farming in winter\n\nCrops still grow. Clear the snow, put a roof over the field and keep the water covered so it cannot freeze.\n\nThe questbook covers the rest when you are ready.'
  ].map(text => JSON.stringify({ text: text }))
  player.give(Item.of('minecraft:written_book', {
    title: veteran ? 'WinterBound Field Guide (revised)' : 'WinterBound Field Guide', author: 'WinterBound', pages: pages
  }))
  player.persistentData.winterboundWinterGuideV1 = true
  player.persistentData.winterboundWinterGuideV2 = true
})

ServerEvents.tags('item', event => {
  // Any cooked meat counts for the First Winter's campfire supper.
  event.add('winterbound:campfire_meat', ['minecraft:cooked_beef', 'minecraft:cooked_porkchop', 'minecraft:cooked_mutton',
    'minecraft:cooked_chicken', 'minecraft:cooked_rabbit', '#forge:cooked_beef', '#forge:cooked_pork',
    '#forge:cooked_mutton', '#forge:cooked_chicken', 'minecraft:cooked_cod', 'minecraft:cooked_salmon', '#forge:cooked_fishes'])
  // 0.10 Act I: any vegetable for Living off the Land, and any hot soup or stew.
  event.add('winterbound:winter_vegetables', ['minecraft:carrot', 'minecraft:potato', 'minecraft:beetroot', 'farmersdelight:cabbage', 'farmersdelight:onion'])
  event.add('winterbound:warm_bowls', ['minecraft:mushroom_stew', 'minecraft:rabbit_stew', 'minecraft:beetroot_soup', 'farmersdelight:vegetable_soup',
    'farmersdelight:beef_stew', 'farmersdelight:chicken_soup', 'farmersdelight:pumpkin_soup', 'farmersdelight:fish_stew', 'farmersdelight:baked_cod_stew',
    'farmersdelight:noodle_soup', 'farmersdelight:bone_broth'])
  // Introductory armour quests accept any single piece of a tier (owner brief 0.10). Full sets are asked for only by name.
  const pieces = (ns, mat, slots) => (slots || ['helmet', 'chestplate', 'leggings', 'boots']).map(s => `${ns}:${mat}_${s}`)
  event.add('winterbound:armor/leather', pieces('minecraft', 'leather'))
  event.add('winterbound:armor/iron', pieces('minecraft', 'iron'))
  event.add('winterbound:armor/diamond', pieces('minecraft', 'diamond'))
  event.add('winterbound:armor/netherite', pieces('minecraft', 'netherite'))
  event.add('winterbound:armor/naga', pieces('twilightforest', 'naga', ['chestplate', 'leggings']))
  event.add('winterbound:armor/knightmetal', pieces('twilightforest', 'knightmetal'))
  event.add('winterbound:armor/arctic', pieces('twilightforest', 'arctic'))
  event.add('winterbound:armor/fur', pieces('cold_sweat', 'goat_fur'))
  event.add('winterbound:armor/gold', pieces('minecraft', 'golden'))
  // RC3: item tags for quests that used to wait for an advancement but are really about owning the item.
  event.add('winterbound:instruments', ['immersive_melodies:bagpipe', 'immersive_melodies:didgeridoo', 'immersive_melodies:flute', 'immersive_melodies:lute', 'immersive_melodies:piano', 'immersive_melodies:triangle',
    'immersive_melodies:trumpet', 'immersive_melodies:tiny_drum', 'immersive_melodies:vielle', 'immersive_melodies:ender_bass', 'immersive_melodies:handpan'])
  event.add('winterbound:fd_seeds', ['farmersdelight:cabbage_seeds', 'farmersdelight:tomato_seeds', 'farmersdelight:onion', 'farmersdelight:rice'])
  event.add('winterbound:ham', ['farmersdelight:ham', 'farmersdelight:smoked_ham'])
  // 0.10 Act II.4: any Macaw's paving block, and any street lamp.
  event.add('winterbound:paving', /^mcwpaths:/)
  event.add('winterbound:street_lamps', ['mcwlights:classic_street_lamp', 'mcwlights:double_street_lamp', 'maidensmerrymaking:lamp_post'])
})

// ---- First-winter grace (0.9.1, owner request) --------------------------------------------------------------
// Cold Sweat's Grace effect makes a player immune to temperature. A new player gets 30 minutes of it (config/coldsweat
// main.toml, 36000 ticks). Time is counted here while the player is online; a death during those 30 minutes gives the
// rest of the time back, and once less than five minutes remain (or none), every respawn gives five minutes.
const WB_GRACE_FIRST = 36000
const WB_GRACE_RESPAWN = 6000
const WB_GRACE_KEY = 'winterbound_first_grace_used'

PlayerEvents.tick(event => {
  const player = event.player
  if (player.age % 20 !== 0 || !player.isAlive()) return
  const data = player.persistentData
  const used = data.getInt(WB_GRACE_KEY)
  if (used < WB_GRACE_FIRST) data.putInt(WB_GRACE_KEY, Math.min(WB_GRACE_FIRST, used + 20))
})

PlayerEvents.respawned(event => {
  const player = event.player
  if (event.endConquered) return
  const left = WB_GRACE_FIRST - player.persistentData.getInt(WB_GRACE_KEY)
  const ticks = Math.max(WB_GRACE_RESPAWN, left)
  const name = player.username
  // Cold Sweat applies its own respawn grace; replace it a moment later with the WinterBound amount.
  event.server.scheduleInTicks(2, () => {
    event.server.runCommandSilent(`effect clear ${name} cold_sweat:grace`)
    event.server.runCommandSilent(`effect give ${name} cold_sweat:grace ${Math.ceil(ticks / 20)} 0 true`)
  })
})

// ---- A starter flock (0.9.1, owner request) -----------------------------------------------------------------
// Wool is the safe route to winter clothes, so each new player finds a few sheep nearby once they have been playing
// for a minute (after any MCA destiny teleport). Placed on the surface around the player; overworld only.
const WB_FLOCK_KEY = 'winterbound_starter_flock' // 1 pending, 2 done (set at first login above)

PlayerEvents.tick(event => {
  const player = event.player
  if (player.age < 1200 || player.age % 100 !== 0) return
  const data = player.persistentData
  if (data.getInt(WB_FLOCK_KEY) !== 1) return
  if (String(player.level.dimension) !== 'minecraft:overworld' || player.isSpectator()) return
  data.putInt(WB_FLOCK_KEY, 2)
  const name = player.username
  const server = event.server
  for (let i = 0; i < 4; i++) server.runCommandSilent(`execute at ${name} run summon minecraft:sheep ~ ~ ~ {Tags:["wb_starter_flock"]}`)
  server.runCommandSilent(`execute at ${name} run spreadplayers ~ ~ 2 10 false @e[type=minecraft:sheep,tag=wb_starter_flock,distance=..2]`)
  server.runCommandSilent(`tag @e[type=minecraft:sheep,tag=wb_starter_flock] remove wb_starter_flock`)
  player.tell(Text.gray('A few sheep wander nearby. Shear them for wool: wool and string make winter clothes.'))
})
