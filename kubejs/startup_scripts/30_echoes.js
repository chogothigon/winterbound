// WinterBound: Echoes of the Star items (original names, behaviour and textures from tools/Build-Textures.mjs).
// Recipes, the sky survey and Frost Token uses live in server_scripts/55_echoes.js. Campaign credit never comes
// from holding any of these items: Star Fragments and Frost Tokens are issued by the server ledger.
StartupEvents.registry('item', event => {
  const item = (id, name, tip) => event.create(`winterbound:${id}`).displayName(name).texture(`winterbound:item/${id}`).tooltip(Text.gray(tip))
  item('star_lens', 'Hand-Ground Star Lens', 'Glass and amethyst, ground for the Northern Observatory')
  item('star_chart', 'Blank Star Chart', 'Use outdoors at night to survey the sky. Each region of the world can be surveyed once.').maxStackSize(16)
  item('frost_token', 'Frost Token', 'Recognition for a remarkable deed. Spend it on keepsakes; never needed to survive.').rarity('uncommon')
  item('star_shard', 'Star Shard Keepsake', 'A sliver of light from the Northern Star. A keepsake: it carries no campaign credit.').maxStackSize(16).rarity('rare').glow(true)
  item('frost_laurel', 'Frost Laurel', 'A commemorative trophy for those the North remembers').maxStackSize(1).rarity('epic')
})
