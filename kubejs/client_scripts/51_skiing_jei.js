// RC3: make skis, sleds and snowboards findable in JEI (owner playtest of RC2).
//
// Skiing 1.0.1 registers these three items with JEI's useNbtForSubtypes, so every distinct NBT is a separate JEI
// ingredient. Its creative tab, which JEI lists, holds only the bare items without NBT, while every crafting recipe
// produces a stack carrying EntityTag.skiing_material. The bare entries therefore match no recipe and R shows
// nothing. KubeJS posts hideItems before addItems, and the hide pass only sees JEI's original list, so this hides the
// bare entries and lists the nine wood variants the recipes actually make. No recipe is added or changed.
const WB_SKI_WOODS = ['oak', 'spruce', 'birch', 'jungle', 'acacia', 'dark_oak', 'mangrove', 'crimson', 'warped']
const WB_SKI_ITEMS = ['skiing:ski', 'skiing:sled', 'skiing:snowboard']

JEIEvents.hideItems(event => {
  WB_SKI_ITEMS.forEach(id => event.hide(id))
})

JEIEvents.addItems(event => {
  WB_SKI_ITEMS.forEach(id => {
    WB_SKI_WOODS.forEach(wood => {
      event.add(Item.of(id, '{EntityTag:{skiing_material:"minecraft:' + wood + '_planks"}}'))
    })
  })
})
