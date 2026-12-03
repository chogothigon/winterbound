// WinterBound boss participation, applied-damage half (0.6.0, original). Forge's LivingDamageEvent fires after
// immunity, armour and absorption, so an attack a boss is immune to records nothing. Each listed boss keeps, in its
// own entity data, the positive post-mitigation damage attributed to each eligible player and the game time of their last hit. The death
// half (server_scripts/35_quest_tasks.js) credits players over a minimum share who hit recently and are nearby.
// Event-spawned mobs (tag wb_night) are never recorded. KubeJS accessors only (Mojang names are not remapped here).
let wbDamageWarnings = 0
try {
  ForgeEvents.onEvent('net.minecraftforge.event.entity.living.LivingDamageEvent', event => {
    try {
      let amount = Number(event.getAmount())
      if (!(amount > 0)) return
      let target = event.getEntity()
      let bosses = global.WB_CAMPAIGN && global.WB_CAMPAIGN.bosses
      if (target.level.isClientSide()) return
      let player = event.getSource().actual
      if (player == null || !player.isPlayer()) return
      if (!global.wbProductionEligibility || global.wbProductionEligibility(player.server, player)) return
      if (target.tags.contains('wb_night')) {
        if (global.wbNightDamage) global.wbNightDamage(target, player, amount)
        return
      }
      if (!bosses) return
      let type = String(target.type)
      let key = null
      Object.keys(bosses).forEach(k => { if (!key && bosses[k].entity === type) key = k })
      if (!key || target.tags.contains('wb_night')) return
      let data = target.persistentData
      let dmg = data.getCompound('winterbound_dmg')
      let uuid = String(player.uuid)
      if (!dmg.contains(uuid) && dmg.size() >= 64) return
      dmg.putFloat(uuid, Number(dmg.getFloat(uuid)) + Math.min(amount, Number(target.health)))
      let last = data.getCompound('winterbound_dmg_t')
      last.putLong(uuid, Number(target.level.time))
      data.put('winterbound_dmg', dmg)
      data.put('winterbound_dmg_t', last)
    } catch (e) { if (wbDamageWarnings++ < 3) console.warn('[WinterBound] damage evidence unavailable: ' + e) }
  })
} catch (e) {
  console.warn('[WinterBound] boss damage recorder unavailable')
}

// Forge's successful shield-block event, rather than a hurt event with the shield merely raised.
ForgeEvents.onEvent('net.minecraftforge.event.entity.living.ShieldBlockEvent', event => {
  let player = event.getEntity()
  if (!player.isPlayer() || player.level.isClientSide() || event.isCanceled() || !(Number(event.getBlockedDamage()) > 0)) return
  if (!global.wbProductionEligibility || global.wbProductionEligibility(player.server, player)) return
  let attacker = event.getDamageSource().actual
  if (!attacker || attacker.isPlayer() || !attacker.isMonster()) return
  if (attacker.tags.contains('wb_night')) { if (global.wbNightShieldBlock) global.wbNightShieldBlock(player, attacker); return }
  player.persistentData.putInt('winterbound_shield_blocks', Math.min(1000, Number(player.persistentData.getInt('winterbound_shield_blocks')) + 1))
})
// Empty loot tables alone do not suppress XP or drops added by another mod.
;['LivingDropsEvent', 'LivingExperienceDropEvent'].forEach(name => {
  ForgeEvents.onEvent('net.minecraftforge.event.entity.living.' + name, event => {
    let e = event.getEntity()
    if (e.tags.contains('winterbound_night_owned')) event.setCanceled(true) // event enemies and the mobs they summon
  })
})
ForgeEvents.onEvent('net.minecraftforge.event.entity.living.LivingConversionEvent$Pre', event => {
  let e = event.getEntity()
  if (e.tags.contains('winterbound_night_owned')) event.setCanceled(true)
})
// Event arrows disappear on block impact: they cannot trigger target blocks or damage pots outside the ward.
ForgeEvents.onEvent('net.minecraftforge.event.entity.ProjectileImpactEvent', event => {
  let arrow = event.getProjectile()
  let owner = arrow.owner
  if (owner && owner.tags.contains('winterbound_night_owned') && String(event.getRayTraceResult().type) === 'BLOCK') {
    event.setCanceled(true)
    arrow.discard()
  }
})
