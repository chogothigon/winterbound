// Small compatibility recipe edits (original). Accept any mod's iron ingot in the vanilla compass without changing its cost.
ServerEvents.recipes(event => {
  event.replaceInput({ id: 'minecraft:compass' }, 'minecraft:iron_ingot', '#forge:ingots/iron')
})
