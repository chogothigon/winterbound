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
