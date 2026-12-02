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
  if (player.persistentData.winterboundWinterGuideV1) return
  const pages = [
    'Welcome to WinterBound\n\nPress L to open the questbook. It walks you through your first night: wood, tools, a roof, a fire and food.\n\nFor your first day the cold cannot hurt you. Use it.',
    'Staying warm\n\nStand near a lit campfire to warm up. Wool and string make winter clothes.\n\nThe gauge above your hotbar shows your body temperature. If it turns blue, head for a fire.',
    'Finding your way\n\nU on an item shows its recipe; R shows its uses.\n\nHold W over a Create block to watch how it works.\n\nK opens your skills.',
    'Farming in winter\n\nCrops still grow. Clear the snow, put a roof over the field and keep the water covered so it cannot freeze.\n\nThe questbook covers the rest when you are ready.'
  ].map(text => JSON.stringify({ text: text }))
  player.give(Item.of('minecraft:written_book', {
    title: 'WinterBound Field Guide', author: 'WinterBound', pages: pages
  }))
  player.persistentData.winterboundWinterGuideV1 = true
})
