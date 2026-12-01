// WinterBound: keep Blue Skies' native-gear progression meaningful for firearms (ADR-039, original).
// Measured in 0.5.0 (docs/testing/echoes-01.json): Blue Skies reduces imported melee to about 30% in Everbright,
// but TaCZ bullets kept about 71% because their armour-piercing share is not reduced. Bullets fired by players in
// Everbright or Everdawn are scaled so a shot lands near the same 30%. Native weapons, spells and other dimensions
// are untouched; this never prevents firearm use.
const WB_SKY_DIMS = ['blue_skies:everbright', 'blue_skies:everdawn']
const WB_SKY_BULLET_SCALE = 0.42
let wbSkyRuleErrors = 0
try {
  ForgeEvents.onEvent('net.minecraftforge.event.entity.living.LivingHurtEvent', event => {
    try {
      // KubeJS accessors (DamageSourceKJS / EntityKJS / LevelKJS); raw Mojang method names are not remapped here.
      let source = event.getSource()
      let direct = source.immediate
      if (direct == null || String(direct.type) !== 'tacz:bullet') return
      let shooter = source.actual
      if (shooter == null || !shooter.isPlayer()) return
      let dim = String(event.getEntity().level.dimension)
      if (WB_SKY_DIMS.indexOf(dim) < 0) return
      event.setAmount(event.getAmount() * WB_SKY_BULLET_SCALE)
    } catch (e) {
      if (wbSkyRuleErrors++ < 3) console.warn('[WinterBound] skyland firearm rule failed: ' + e)
    }
  })
} catch (e) {
  console.warn('[WinterBound] skyland firearm rule unavailable')
}
