// WinterBound Toy Workshop (original). Every toy and gift has a manual crafting-table route and an optional,
// slightly more efficient Create route. Gifts carry the toy inside them and who wrapped them.
// Giving: a gift unwrapped by someone other than its wrapper, or handed to a villager, counts as one gift given.
// Credit is stored per giver in world data (works while the giver is offline) and feeds the Gift Giver quest.

const WB_TOYS = ['winterbound:toy_soldier', 'winterbound:toy_train', 'winterbound:plush_bear', 'winterbound:wooden_rocking_horse', 'snowyspirit:snow_globe']

ServerEvents.tags('item', event => {
  event.add('winterbound:toys', 'snowyspirit:snow_globe')
  event.add('winterbound:contrib/festive', ['winterbound:wrapped_gift', '#winterbound:toys'])
})

ServerEvents.recipes(event => {
  // Parts.
  event.shaped('3x winterbound:toy_parts', ['P', 'S', 'P'], { P: '#minecraft:planks', S: 'minecraft:stick' }).id('winterbound:toys/toy_parts')
  event.custom({ type: 'create:cutting', ingredients: [{ tag: 'minecraft:planks' }], results: [{ item: 'winterbound:toy_parts', count: 2 }], processingTime: 50 }).id('winterbound:toys/toy_parts_cutting')
  event.shaped('winterbound:clockwork_spring', [' N ', 'N N', ' N '], { N: 'minecraft:iron_nugget' }).id('winterbound:toys/clockwork_spring')
  event.custom({ type: 'create:pressing', ingredients: [{ item: 'create:iron_sheet' }], results: [{ item: 'winterbound:clockwork_spring', count: 3 }] }).id('winterbound:toys/clockwork_spring_pressing')
  event.shapeless('3x winterbound:wrapping_paper', ['3x minecraft:paper', 'minecraft:red_dye', 'minecraft:green_dye']).id('winterbound:toys/wrapping_paper')
  event.custom({ type: 'create:mixing', ingredients: [{ item: 'minecraft:paper' }, { item: 'minecraft:paper' }, { item: 'minecraft:paper' }, { item: 'minecraft:red_dye' }, { item: 'minecraft:green_dye' }],
    results: [{ item: 'winterbound:wrapping_paper', count: 4 }] }).id('winterbound:toys/wrapping_paper_mixing')
  event.shapeless('2x winterbound:ribbon', ['minecraft:string', 'minecraft:red_dye']).id('winterbound:toys/ribbon')
  event.custom({ type: 'create:mixing', ingredients: [{ item: 'minecraft:string' }, { item: 'minecraft:string' }, { item: 'minecraft:red_dye' }],
    results: [{ item: 'winterbound:ribbon', count: 5 }] }).id('winterbound:toys/ribbon_mixing')

  // Toys: hand recipes make one; the mechanical crafter makes two from the same pattern.
  const toys = {
    toy_soldier: { pattern: [' B ', 'RTR', ' T '], key: { B: 'minecraft:black_dye', R: 'minecraft:red_dye', T: 'winterbound:toy_parts' } },
    plush_bear: { pattern: [' W ', 'WSW', 'W W'], key: { W: 'minecraft:brown_wool', S: 'minecraft:string' } }
  }
  Object.keys(toys).forEach(id => {
    let r = toys[id]
    event.shaped(`winterbound:${id}`, r.pattern, r.key).id(`winterbound:toys/${id}`)
    let mkey = {}
    Object.keys(r.key).forEach(k => { mkey[k] = { item: r.key[k] } })
    event.custom({ type: 'create:mechanical_crafting', pattern: r.pattern, key: mkey, result: { item: `winterbound:${id}`, count: 2 }, acceptMirrored: false }).id(`winterbound:toys/${id}_mechanical`)
  })
  event.shaped('winterbound:toy_train', ['TST', 'NTN'], { T: 'winterbound:toy_parts', S: 'winterbound:clockwork_spring', N: 'minecraft:iron_nugget' }).id('winterbound:toys/toy_train')
  event.custom({
    type: 'create:sequenced_assembly',
    ingredient: { item: 'winterbound:toy_parts' },
    transitionalItem: { item: 'winterbound:incomplete_toy_train' },
    sequence: [
      { type: 'create:deploying', ingredients: [{ item: 'winterbound:incomplete_toy_train' }, { item: 'winterbound:clockwork_spring' }], results: [{ item: 'winterbound:incomplete_toy_train' }] },
      { type: 'create:deploying', ingredients: [{ item: 'winterbound:incomplete_toy_train' }, { item: 'winterbound:toy_parts' }], results: [{ item: 'winterbound:incomplete_toy_train' }] },
      { type: 'create:pressing', ingredients: [{ item: 'winterbound:incomplete_toy_train' }], results: [{ item: 'winterbound:incomplete_toy_train' }] }
    ],
    results: [{ item: 'winterbound:toy_train' }],
    loops: 1
  }).id('winterbound:toys/toy_train_assembly')

  // Gifts. Hand-wrapping stamps the wrapper; Create-wrapped gifts are anonymous (credit comes from handing them out).
  WB_TOYS.forEach(toy => {
    let name = toy.split(':')[1]
    event.shapeless(Item.of('winterbound:wrapped_gift', { Toy: toy }), [toy, 'winterbound:wrapping_paper', 'winterbound:ribbon'])
      .modifyResult((grid, result) => {
        let player = grid.player
        if (!player) return result
        return Item.of('winterbound:wrapped_gift', { Toy: toy, Wrapper: String(player.uuid), WrapperName: String(player.username) })
      }).id(`winterbound:toys/gift_${name}`)
    event.custom({ type: 'create:mechanical_crafting', pattern: ['PTR', 'PTR'], key: { P: { item: 'winterbound:wrapping_paper' }, T: { item: toy }, R: { item: 'winterbound:ribbon' } },
      result: { item: 'winterbound:wrapped_gift', count: 2, nbt: `{Toy:"${toy}"}` }, acceptMirrored: false }).id(`winterbound:toys/gift_${name}_mechanical`)
  })

  // Railway crew ration: hand-made food for the Northern Railway's food route.
  event.shapeless('2x winterbound:railway_ration', ['minecraft:bread', '#forge:cooked_beef', 'minecraft:baked_potato', 'minecraft:iron_nugget']).id('winterbound:railway/ration_beef')
  event.shapeless('2x winterbound:railway_ration', ['minecraft:bread', '#forge:cooked_pork', 'minecraft:baked_potato', 'minecraft:iron_nugget']).id('winterbound:railway/ration_pork')
})

const wbGiftCredit = (server, uuid) => {
  let credit = server.persistentData.getCompound('winterbound_gift_credit')
  if (!credit.contains(uuid) && credit.size() >= 4096) return
  credit.putInt(uuid, Math.min(1000, credit.getInt(uuid) + 1))
  server.persistentData.put('winterbound_gift_credit', credit)
}
global.wbGiftsGiven = (server, uuid) => Number(server.persistentData.getCompound('winterbound_gift_credit').getInt(String(uuid)))

// A gift holds exactly one listed toy. A gift with missing or unknown contents (spawned, edited or from a broken
// recipe) unwraps to its wrapping paper only, never to a free toy. Unwrapping one gift from a stack needs a free
// inventory slot; the last gift in a stack frees its own slot, so nothing is ever dropped on the ground.
const wbHasRoom = player => { for (let i = 0; i < 36; i++) if (player.inventory.getItem(i).isEmpty()) return true; return false }
const wbUnwrap = (player, stack) => {
  let nbt = stack.nbt
  let toy = nbt && nbt.Toy ? String(nbt.Toy) : ''
  let valid = WB_TOYS.indexOf(toy) >= 0
  stack.shrink(1)
  player.give(valid ? toy : 'winterbound:wrapping_paper')
  return valid ? toy : null
}

ItemEvents.rightClicked('winterbound:wrapped_gift', event => {
  const player = event.player
  const stack = event.item
  const nbt = stack.nbt
  const wrapper = nbt && nbt.Wrapper ? String(nbt.Wrapper) : ''
  const mine = wrapper === String(player.uuid)
  if (mine && !player.isShiftKeyDown()) {
    player.tell(Text.gray('You wrapped this one. Give it to a friend or a villager, or sneak and use it to unwrap it yourself.'))
    event.cancel()
    return
  }
  if (stack.count > 1 && !wbHasRoom(player)) {
    player.tell(Text.gray('Make room in your inventory before unwrapping.'))
    event.cancel()
    return
  }
  const toy = wbUnwrap(player, stack)
  if (!toy) {
    player.tell(Text.gray('This gift was empty: only the wrapping paper is left.'))
    event.cancel()
    return
  }
  if (wrapper && !mine) {
    let eligible = !global.wbProductionEligibility || !global.wbProductionEligibility(player.server, player)
    if (eligible) wbGiftCredit(player.server, wrapper)
    if (eligible && global.wbSecretSantaUnwrap) global.wbSecretSantaUnwrap(player.server, wrapper, String(player.uuid))
    let from = nbt.WrapperName ? String(nbt.WrapperName) : 'a neighbour'
    player.tell(Text.green(`A gift from ${from}! Inside: ${Item.of(toy).displayName.string}.`))
  }
  player.level.playSound(null, player.x, player.y, player.z, 'minecraft:entity.player.levelup', 'players', 0.4, 1.6)
  event.cancel()
})

// Handing a gift to a villager: one gift per villager per game day counts as given. Called from
// startup_scripts/20_toy_workshop.js on EntityInteractSpecific so MCA villagers' own screens do not intercept it.
global.wbGiftToVillager = (player, target, stack) => {
  if (!player || !target || !stack) return
  const contents = stack.nbt && stack.nbt.Toy ? String(stack.nbt.Toy) : ''
  if (WB_TOYS.indexOf(contents) < 0) {
    player.tell(Text.gray('This gift seems to be empty. Wrap a toy to give it.'))
    return
  }
  const now = Number(player.level.time)
  const last = Number(target.persistentData.getLong('winterbound_gift_day'))
  if (last > 0 && now >= last && now - last < 24000) {
    player.tell(Text.gray('This villager already received a gift today. Try another neighbour.'))
    return
  }
  if (global.wbProductionEligibility && global.wbProductionEligibility(player.server, player)) {
    player.tell(Text.gray('Gifts given in creative or developer mode are not recorded.'))
    return
  }
  target.persistentData.putLong('winterbound_gift_day', now)
  stack.shrink(1)
  wbGiftCredit(player.server, String(player.uuid))
  player.level.spawnParticles('minecraft:happy_villager', false, target.x, target.y + 1.5, target.z, 0.4, 0.4, 0.4, 8, 0.1)
  player.tell(Text.green('The villager beams. Merry Christmas!'))
}
