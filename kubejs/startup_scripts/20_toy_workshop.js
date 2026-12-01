// WinterBound Toy Workshop (original items and textures; see tools/Build-Textures.mjs).
// Manual crafting and an optional Create automation route live in server_scripts/45_toy_workshop.js.
StartupEvents.registry('item', event => {
  const part = (id, name, tip) => event.create(`winterbound:${id}`).displayName(name).texture(`winterbound:item/${id}`).tooltip(Text.gray(tip))
  part('toy_parts', 'Carved Toy Parts', 'Wheels, pegs and blocks for the Toy Workshop')
  part('clockwork_spring', 'Clockwork Spring', 'Makes a toy move on its own')
  part('wrapping_paper', 'Festive Wrapping Paper', 'Wrap a toy with ribbon to make a gift')
  part('ribbon', 'Gift Ribbon', 'Ties a wrapped gift')
  part('incomplete_toy_train', 'Unfinished Toy Train', 'Create sequenced assembly in progress').maxStackSize(1)
  const toy = (id, name) => event.create(`winterbound:${id}`).displayName(name).texture(`winterbound:item/${id}`).maxStackSize(16).tag('winterbound:toys').tooltip(Text.gray('A toy for the festival. Wrap it to give it.'))
  toy('toy_soldier', 'Nutcracker Soldier')
  toy('toy_train', 'Wind-up Toy Train')
  toy('plush_bear', 'Plush Bear')
  event.create('winterbound:wrapped_gift').displayName('Wrapped Gift').texture('winterbound:item/wrapped_gift').maxStackSize(16)
    .tooltip(Text.gray('Use to unwrap a gift someone gave you. Give it to a friend or a villager to share Christmas.'))
  event.create('winterbound:railway_ration').displayName('Railway Crew Ration').texture('winterbound:item/railway_ration')
    .food(food => food.hunger(7).saturation(0.7)).tooltip(Text.gray('A hearty tin for the Northern Railway crews'))
})

// Gift a villager (vanilla or MCA): intercept before the villager's own trade/interaction screen opens.
try {
  ForgeEvents.onEvent('net.minecraftforge.event.entity.player.PlayerInteractEvent$EntityInteractSpecific', event => {
    try {
      let player = event.getEntity()
      let stack = event.getItemStack()
      let target = event.getTarget()
      if (!stack || String(stack.id) !== 'winterbound:wrapped_gift') return
      if (!target || String(target.type).indexOf('villager') < 0) return
      event.setCanceled(true)
      event.setCancellationResult(Java.loadClass('net.minecraft.world.InteractionResult').SUCCESS)
      if (!player.level.isClientSide() && global.wbGiftToVillager && String(event.getHand()) === 'MAIN_HAND') global.wbGiftToVillager(player, target, stack)
    } catch (e) { console.warn('[WinterBound] gift interaction failed: ' + e) }
  })
} catch (e) {
  console.warn('[WinterBound] villager gift event unavailable')
}
