// Progression prototype: a placeable community offering block for the Last Hearth project (original).
// Uses vanilla textures only; behaviour lives in server_scripts/30_progression_ledger.js.
StartupEvents.registry('block', event => {
  event.create('winterbound:hearth_offering')
    .displayName('Hearth Offering Box')
    .soundType('wood')
    .hardness(2.0)
    .resistance(6.0)
    .requiresTool(false)
    .textureAll('minecraft:block/barrel_top')
    .texture('up', 'minecraft:block/campfire_log_lit')
    .tagBlock('minecraft:mineable/axe')
  console.info('[WinterBound progression] Registered winterbound:hearth_offering')
})
