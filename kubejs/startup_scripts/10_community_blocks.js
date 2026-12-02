// The Northern Commission (0.10; formerly the Hearth Offering Box, same ID and recipe): where settlers see and supply
// the shared projects (original).
// Uses vanilla textures only; behaviour lives in server_scripts/30_progression_ledger.js.
StartupEvents.registry('block', event => {
  event.create('winterbound:hearth_offering')
    .displayName('Northern Commission')
    .soundType('wood')
    .hardness(2.0)
    .resistance(6.0)
    .requiresTool(false)
    .textureAll('minecraft:block/barrel_top')
    .texture('up', 'minecraft:block/campfire_log_lit')
    .tagBlock('minecraft:mineable/axe')
  console.info('[WinterBound progression] Registered winterbound:hearth_offering')
})
