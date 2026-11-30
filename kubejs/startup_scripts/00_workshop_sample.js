// Milestone 2 technical sample; this item is not a production currency or unlock.
StartupEvents.registry('item', event => {
  event.create('winterbound:workshop_sample')
    .displayName('Workshop Sample')
    .texture('minecraft:item/snowball');
  console.info('[WinterBound smoke] Registered winterbound:workshop_sample');
});
