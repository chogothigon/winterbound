// WinterBound: report spell casts to the Magician skill (server_scripts/40_skills.js). Optional mods are guarded.
const wbSpellEvents = [
  'com.hollingsworth.arsnouveau.api.event.SpellCastEvent',
  'io.redspace.ironsspellbooks.api.events.SpellOnCastEvent'
]
wbSpellEvents.forEach(cls => {
  try {
    ForgeEvents.onEvent(cls, event => {
      try {
        if (event.isCanceled && event.isCanceled()) return
        let entity = event.getEntity()
        if (entity && !entity.level.isClientSide() && global.wbSkillCast) global.wbSkillCast(entity, cls)
      } catch (e) { /* never break casting */ }
    })
  } catch (e) {
    console.warn(`[WinterBound skills] spell event unavailable: ${cls}`)
  }
})

// Shield blocks for the Steel "Shield Discipline" quest (server_scripts/35_quest_tasks.js).
try {
  ForgeEvents.onEvent('net.minecraftforge.event.entity.living.ShieldBlockEvent', event => {
    try {
      let entity = event.getEntity()
      if (!entity || entity.level.isClientSide() || !global.wbShieldBlocked) return
      let source = event.getDamageSource()
      global.wbShieldBlocked(entity, source ? source.getEntity() : null)
    } catch (e) { /* never break combat */ }
  })
} catch (e) {
  console.warn('[WinterBound] shield block event unavailable')
}
