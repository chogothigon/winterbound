// Original technical examples: a custom recipe and a conservative vanilla input edit.
ServerEvents.recipes(event => {
  event.shapeless('winterbound:workshop_sample', [
    'minecraft:paper', 'minecraft:snowball'
  ]).id('winterbound:workshop_sample');
  // Accept compatible modded iron without changing the compass's material cost.
  event.replaceInput({ id: 'minecraft:compass' }, 'minecraft:iron_ingot', '#forge:ingots/iron');
  console.info('[WinterBound smoke] Registered sample recipe and compass iron tag integration');
});
