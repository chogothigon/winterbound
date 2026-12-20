// 0.10.0-beta.2: client half of the Northern Commission desk right-click (owner playtest 2026-12-20).
// Without this, the client predicted a block placement against the desk while the server cancelled it, so a held
// block seemed to vanish from the inventory until the next resync. The rule must match wbDeskAction in
// server_scripts/30_progression_ledger.js: sneaking with a placeable block places it; anything else is cancelled here
// too (the server still receives the click and opens the Commission). Cancelling only stops client-side prediction.
let wbDeskBlockItem = null
const wbDeskPlaceable = stack => {
  try {
    if (!stack || stack.isEmpty()) return false
    if (!wbDeskBlockItem) wbDeskBlockItem = Java.loadClass('net.minecraft.world.item.BlockItem')
    return stack.item instanceof wbDeskBlockItem
  } catch (e) { return false }
}

BlockEvents.rightClicked('winterbound:hearth_offering', event => {
  const player = event.player
  if (player.isShiftKeyDown() && wbDeskPlaceable(player.mainHandItem)) return
  event.cancel()
})
