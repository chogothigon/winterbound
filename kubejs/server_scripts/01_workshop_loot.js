// Deterministic, valueless sample drop for testing; no economy or campaign credit.
LootJS.modifiers(event => {
  event.addBlockLootModifier('minecraft:snow_block')
    .addLoot('winterbound:workshop_sample');
  console.info('[WinterBound smoke] Registered snow-block sample loot');
});
