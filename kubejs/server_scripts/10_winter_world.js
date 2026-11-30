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
    'Welcome to WinterBound\n\nYour first day has temperature protection. Gather wood, stone, wool and food; build a small roofed home. Ordinary crops and fruit trees grow throughout our winter.',
    'Keeping warm\n\nA lit campfire warms nearby air. Wool and string craft into leather winter clothes; check their recipes in JEI. A furnace surrounded by cobblestone crafts a Boiler. Add its smokestack and fuel to heat a home; follow its guide for airflow.',
    'Food and shelter\n\nCover farm water so it cannot freeze. Clear snow before planting; a simple glass roof keeps a garden usable. Stew and hot cocoa help on cold trips. Snow is permanent, but summer-style crop restrictions are disabled.',
    'Your own pace\n\nA prepared home should be comfortable. High mountains and frozen expeditions are colder. Bring clothes, warm food and a heat source; return home before exposure becomes dangerous. Festive crafting and decorations remain available year-round.'
  ].map(text => JSON.stringify({ text: text }))
  player.give(Item.of('minecraft:written_book', {
    title: 'WinterBound Field Guide', author: 'WinterBound', pages: pages
  }))
  player.persistentData.winterboundWinterGuideV1 = true
})
