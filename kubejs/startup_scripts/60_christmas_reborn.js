// WinterBound: Christmas Reborn items and blocks (0.7.0, original; textures from tools/Build-Textures.mjs).
// Behaviour lives in server_scripts/70_christmas_reborn.js (Act VI, festival, ceremony) and 72_holidays.js
// (advent calendar, gift exchange, competitions). Nothing here is required for ordinary Christmas decorating.
StartupEvents.registry('item', event => {
  const item = (id, name, tip) => event.create(`winterbound:${id}`).displayName(name).texture(`winterbound:item/${id}`).tooltip(Text.gray(tip))
  item('wooden_rocking_horse', 'Wooden Rocking Horse', 'A toy for the festival. Wrap it to give it.').maxStackSize(16).tag('winterbound:toys')
  item('festive_ornament', 'Festive Ornament', 'Hang it on a tree, or bring it to the Workshop and the Festival')
  item('enchanted_ornament', 'Enchanted Ornament', 'An ornament that glows with gentle Source light').glow(true)
  item('gift_hamper', 'Gift Hamper', 'Festive food packed for sharing at the feast').maxStackSize(16)
  const keepsake = (id, name, tip, rarity) => item(id, name, tip).maxStackSize(1).rarity(rarity)
  keepsake('festival_ribbon', 'Festival Ribbon', 'You celebrated the Christmas Festival of the North.', 'uncommon')
  keepsake('northern_star_keepsake', 'Northern Star Keepsake', 'The Northern Star shines again, because everyone helped.', 'epic')
  keepsake('snowball_cup', 'Snowball Cup', 'Winner of a snowball round.', 'uncommon')
  keepsake('builders_rosette', "Builder's Rosette", 'Recognised by the judges of a festive building competition.', 'uncommon')
})

StartupEvents.registry('block', event => {
  const deco = (id, name, sound) => event.create(`winterbound:${id}`).displayName(name).soundType(sound).hardness(1.5).resistance(6.0)
    .requiresTool(false).textureAll(`winterbound:item/${id}`)
  deco('festival_star', 'Festival Star', 'wood').lightLevel(0.8).tagBlock('minecraft:mineable/axe')
  deco('advent_calendar', 'Advent Calendar', 'wood').tagBlock('minecraft:mineable/axe')
  deco('workshop_plaque', "Santa's Workshop Plaque", 'wood').tagBlock('minecraft:mineable/axe')
  deco('northern_star_topper', 'Northern Star Topper', 'amethyst').lightLevel(1.0).tagBlock('minecraft:mineable/pickaxe')
})

// Snowball rounds (server_scripts/72_holidays.js): report snowballs that strike a player. Zero-damage impacts never
// reach hurt events reliably, so the projectile-impact event is used. Server side only; never cancels the impact.
try {
  ForgeEvents.onEvent('net.minecraftforge.event.entity.ProjectileImpactEvent', event => {
    try {
      let projectile = event.getProjectile()
      if (!projectile || projectile.level.isClientSide() || String(projectile.type) !== 'minecraft:snowball') return
      let hit = event.getRayTraceResult()
      if (!hit || String(hit.getType()) !== 'ENTITY') return
      let target = hit.getEntity()
      let owner = projectile.getOwner()
      if (global.wbSnowballHit && target && owner) global.wbSnowballHit(owner, target)
    } catch (e) { /* never break projectiles */ }
  })
} catch (e) {
  console.warn('[WinterBound] projectile impact event unavailable')
}
