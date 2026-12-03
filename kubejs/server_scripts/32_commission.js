// WinterBound: the Northern Commission (0.10, original). The Hearth Offering Box block (same ID and recipe) opens a
// clickable chat menu: projects, what each needs and why, a preview of a delivery, confirmation, rewards to claim and
// shared construction deliveries to collect. Every click runs a /winterbound commission subcommand, so players never
// type commands; hosts keep the existing /winterbound commands. All accounting stays in 30_progression_ledger.js.
//
// Subcommands (player level): commission, commission view <project>, commission preview <project>,
// commission confirm <project>, commission collect <project>. Host only: commission recover <project> confirm|reissue.
//
// Safety rules (0.10 final): a preview records every term it showed (item, components, count held, route, amount,
// value, points, campaign profile and desk) and goes stale if any of them changes; confirming and collecting both
// recheck that the player still stands at a Commission desk that still exists; supplies go only into a plain chest,
// trapped chest or barrel against the desk, every stack is simulated into its own empty slot first, and the
// collection is journalled before anything moves, so an interrupted transfer is never silently reissued.

const WBC_ROUTE_LABELS = {
  bakery: 'Bread and baking', baked: 'Bread and baking', building: 'Timber, stone and glass', manufactured: 'Lanterns and ironwork',
  festive: 'Festive treats', timber: 'Timber', ironwork: 'Ironwork', patrons: 'Coins', pantry: 'Pantry goods', kitchen: 'Kitchen equipment',
  feast: 'Feast dishes', rails: 'Rails and railway parts', stations: 'Station building materials', crews: 'Food for the crews',
  lights: 'Lights', wards: 'Magic wards', masonry: 'Masonry', glass: 'Glass', instruments: 'Instruments', library: 'Books and paper',
  discoveries: 'Discoveries', arms: 'Arms', munitions: 'Ammunition', healing: 'Healing supplies', provisions: 'Provisions',
  warmth: 'Warm clothes', fortification: 'Fortification', handmade_toys: 'Handmade toys', workshop_parts: 'Workshop parts',
  wrapping: 'Wrapping', gifts: 'Gifts', machinery: 'Machinery', ornaments: 'Ornaments', magic: 'Magic', treats: 'Treats',
  construction: 'Construction', decorations: 'Decorations', toys_gifts: 'Toys and gifts', lighting: 'Lights', music: 'Music',
  magical: 'Magical ornaments'
}
const WBC_PREVIEW_TICKS = 1200      // a preview stays valid for one minute
const WBC_COMMISSION_REACH = 8      // collect at the desk you opened, within this distance
const WBC_DESK_BLOCK = 'winterbound:hearth_offering'
const WBC_CONTAINERS = ['minecraft:chest', 'minecraft:trapped_chest', 'minecraft:barrel']
// Previews (uuid -> { pid, sig, at }) and opened desks (uuid -> { dim, x, y, z, at }) live on `global`, read at call
// time: KubeJS can load server scripts twice when a world is created, and the command callbacks may keep the earlier
// load's closure while the desk event uses the later one (found in a fresh world, 2026-12-03).
const wbcMem = () => global.wbCommissionMem || (global.wbCommissionMem = { preview: {}, desk: {} })

const wbcApi = () => global.wbLedgerApi
const wbcC = () => global.WB_CAMPAIGN
const wbcName = id => { try { return String(Item.of(id).hoverName.string) } catch (e) { return String(id) } }
const wbcLink = (label, cmd, color, hover) => { let t = Text.of(label).clickRunCommand(cmd); t = color === 'green' ? t.green() : color === 'gold' ? t.gold() : color === 'red' ? t.red() : t.aqua(); return hover ? t.hover(Text.of(hover)) : t }
const wbcBar = pct => { let n = Math.max(0, Math.min(10, Math.floor(pct / 10))); return '[' + '#'.repeat(n) + '-'.repeat(10 - n) + ']' }
const wbcPct = (state, pid) => { let goal = wbcApi().goal(state, pid); return wbcApi().complete(state, pid) ? 100 : Math.min(99, Math.floor(100 * wbcApi().total(state, pid) / Math.max(1, goal))) }
const wbcIsHost = player => { try { return player.hasPermissions(2) || (!player.server.isDedicated() && player.server.isSingleplayerOwner(player.gameProfile)) } catch (e) { return false } }
const wbcMaterial = pid => { let d = wbcC().projects[pid]; return d && d.kind !== 'event' && d.kind !== 'fragments' && Object.keys(d.routes || {}).length > 0 }

// Up to four example items of a route's tag, with their values, for the project page.
const wbcExamples = (pid, route) => {
  let out = []
  try {
    let tag = wbcC().projects[pid].routes[route].tag
    let ids = Ingredient.of('#' + tag).itemIds.toArray()
    for (let i = 0; i < ids.length && out.length < 4; i++) {
      let id = String(ids[i])
      let stack = Item.of(id)
      let name = wbcName(id)
      // Several mods name different items alike (four 'Candy Cane's); show each name once.
      if (out.some(e => e.indexOf(name + ' ') === 0)) continue
      out.push(`${name} ${wbcApi().itemValue(pid, route, id, t => stack.hasTag(t))}`)
    }
  } catch (e) { /* tag unavailable */ }
  return out
}

// ---- Menu -------------------------------------------------------------------------------------------------------
const wbcMenu = (server, player) => {
  let api = wbcApi()
  let state = api.load(server)
  if (!state) return
  let uuid = String(player.uuid)
  let C = wbcC()
  player.tell(Text.gold('=== The Northern Commission ==='))
  let shown = 0
  C.projectOrder.forEach(pid => {
    if (!wbcMaterial(pid) || !api.unlocked(state, pid)) return
    let def = C.projects[pid]
    let pct = wbcPct(state, pid)
    let done = api.complete(state, pid)
    let line = (done ? Text.green(`${def.title} `) : Text.white(`${def.title} `)).append(Text.gray(`${wbcBar(pct)} ${pct}% `))
    line = line.append(wbcLink(done ? '[Details]' : '[Open]', '/winterbound commission view ' + pid, 'aqua', 'What it needs, why, and what it gives back'))
    if (api.deliveryState(state, pid) === 'ready') line = line.append(Text.of(' ')).append(wbcLink('[Collect supplies]', '/winterbound commission collect ' + pid, 'gold', 'Put the construction delivery into a chest next to this desk'))
    if (api.deliveryState(state, pid) === 'interrupted' && wbcIsHost(player)) line = line.append(Text.of(' ')).append(wbcLink('[Review]', '/winterbound commission collect ' + pid, 'red', 'An earlier collection was interrupted'))
    player.tell(line)
    shown++
  })
  if (!shown) player.tell(Text.gray('No project is open yet.'))
  let waiting = api.pendingCount(state, uuid)
  player.tell(Text.gray(waiting > 0 ? `${waiting} reward(s) waiting for you. ` : 'No rewards waiting. ').append(wbcLink('[Claim my rewards]', '/winterbound claim', 'green', 'Needs free inventory slots')))
  player.tell(wbcLink('[Settlement contracts]', '/winterbound commission contracts', 'aqua', 'Small paid jobs: goods for Hearth Coins'))
  player.tell(Text.darkGray('Hold what you want to give and right-click the desk to see what it is worth.'))
}

// Contracts page: each settlement contract with a [Deliver] link, so nobody has to type a contract name.
const wbcContracts = (server, player) => {
  let C = wbcC()
  player.tell(Text.gold('=== Settlement contracts ==='))
  Object.keys(C.contracts || {}).forEach(id => {
    let d = C.contracts[id]
    let line = Text.of(`${d.count} ${wbcName(d.item)} `).append(Text.gray(`for ${d.reward.count} ${wbcName(d.reward.item)}, once every ${d.windowDays || 1} game day(s)${d.requires ? ', after a later project' : ''} `))
    player.tell(line.append(wbcLink('[Deliver]', '/winterbound contract ' + id, 'green', 'Takes exactly the goods listed, if you carry them')))
  })
  if (C.contractCoinCap) player.tell(Text.darkGray(`At most ${C.contractDailyLimit} different short contracts per window, and ${C.contractCoinCap.coins} coins of contract pay per ${C.contractCoinCap.windowDays} game days.`))
  player.tell(wbcLink('[Back]', '/winterbound commission', 'aqua'))
}

const wbcView = (server, player, pid) => {
  let api = wbcApi()
  let C = wbcC()
  let def = C.projects[pid]
  let state = api.load(server)
  if (!def || !state || !wbcMaterial(pid)) { player.tell(Text.red('Unknown project.')); return }
  let uuid = String(player.uuid)
  let goal = api.goal(state, pid)
  let total = api.total(state, pid)
  let done = api.complete(state, pid)
  let open = api.isOpen(state, pid)
  let window = api.window(server)
  player.tell(Text.gold(`=== ${def.title} === `).append(Text.gray(`${Math.min(total, goal)}/${goal} points${done ? ', finished' : open ? '' : ', not open yet'}`)))
  player.tell(Text.gray(def.story).italic())
  if (!done) {
    player.tell(Text.yellow('Kinds of help it takes (points per item):'))
    Object.keys(def.routes).forEach(route => {
      let r = def.routes[route]
      let room = Math.max(0, Math.floor((r.maxShare > 0 ? r.maxShare : 1) * goal) - ((state.projects[pid] && state.projects[pid].routes && state.projects[pid].routes[route]) || 0))
      let today = api.plan(state, uuid, pid, route, 0, window, 1).capLeft
      let ex = wbcExamples(pid, route)
      player.tell(Text.of(`  ${WBC_ROUTE_LABELS[route] || route}: `).append(Text.gray(ex.length ? ex.join(', ') : 'see JEI')).append(Text.darkGray(` (still needs ${room}; your allowance today ${today})`)))
    })
  }
  let ms = def.milestones || []
  if (ms.length && ms[ms.length - 1].reward) { let r = ms[ms.length - 1].reward; player.tell(Text.of('  When finished, everyone receives: ').append(Text.gray(`${r.count} ${wbcName(r.item)}`))) }
  if (def.gift) player.tell(Text.of('  Everyone who helped receives: ').append(Text.gray(`${def.gift.title} (${def.gift.rewards.map(r => r.count + ' ' + wbcName(r.item)).join(', ')})`)).append(Text.darkGray(` for ${C.giftMinPoints || 24}+ points of help`)))
  if (def.delivery) {
    let items = api.deliveryItems(state, pid).map(e => `${e.count} ${wbcName(e.item)}`).join(', ')
    let st = api.deliveryState(state, pid)
    player.tell(Text.of(`  The settlement receives ${def.delivery.title}: `).append(Text.gray(items)).append(Text.darkGray(st === 'collected' ? ' (collected)' : st === 'ready' ? ' (ready to collect)' : '')))
  }
  let mine = api.given(state, uuid, pid)
  let line = Text.gray(`Your help so far: ${mine} points. `)
  if (open) line = line.append(wbcLink('[Preview what I am holding]', '/winterbound commission preview ' + pid, 'green'))
  if (api.deliveryState(state, pid) === 'ready') line = line.append(Text.of(' ')).append(wbcLink('[Collect supplies]', '/winterbound commission collect ' + pid, 'gold'))
  player.tell(line.append(Text.of(' ')).append(wbcLink('[Back]', '/winterbound commission', 'aqua')))
}

// ---- Desk check -------------------------------------------------------------------------------------------------
// The desk the player last opened, if they still stand within reach of it and it is still a Commission desk.
const wbcAtDesk = player => {
  let desk = wbcMem().desk[String(player.uuid)]
  if (!desk || desk.dim !== String(player.level.dimension)) return null
  if (Math.hypot(player.x - (desk.x + 0.5), player.y - desk.y, player.z - (desk.z + 0.5)) > WBC_COMMISSION_REACH) return null
  try { if (String(player.level.getBlock(desk.x, desk.y, desk.z).id) !== WBC_DESK_BLOCK) return null } catch (e) { return null }
  return desk
}
const WBC_NOT_AT_DESK = 'Stand at a Northern Commission desk and open it again. Nothing was taken.'

// ---- Preview and confirm ------------------------------------------------------------------------------------------
// Every term the preview shows, so a confirm can prove nothing changed in between.
const wbcSignature = (server, player, pid, p) => {
  let st = player.mainHandItem, desk = wbcMem().desk[String(player.uuid)] || {}, plan = p.target.plan
  let nbt = ''
  try { nbt = st.nbt ? String(st.nbt) : '' } catch (e) { nbt = '' }
  return [pid, p.target.pid, p.target.route, p.item, nbt, p.count, plan.used, plan.value, plan.credited, plan.capLeft, plan.shareLeft,
    wbcApi().profile(wbcApi().load(server)) || '', player.inventory.selected, desk.dim, desk.x, desk.y, desk.z].join('|')
}
const wbcPlanFor = (server, player, pid) => {
  let api = wbcApi()
  let state = api.load(server)
  let stack = player.mainHandItem
  if (!state || !stack || stack.isEmpty()) return { error: 'Hold the items you want to give.' }
  let offer = api.offerPlan(state, String(player.uuid), t => stack.hasTag(t), stack.count, api.window(server), pid, String(stack.id))
  if (!offer.target) {
    let why = offer.choices.length ? offer.choices.map(x => `${WBC_ROUTE_LABELS[x.route] || x.route}: ${x.reason}`).join('; ') : `${wbcC().projects[pid].title} does not take ${wbcName(String(stack.id))}`
    return { error: why + '. Nothing was taken.' }
  }
  return { target: offer.target, item: String(stack.id), count: Number(stack.count) }
}
const wbcPreviewCmd = (server, player, pid) => {
  if (!wbcC().projects[pid]) { player.tell(Text.red('Unknown project.')); return }
  delete wbcMem().preview[String(player.uuid)]
  if (!wbcAtDesk(player)) { player.tell(Text.yellow(WBC_NOT_AT_DESK)); return }
  let p = wbcPlanFor(server, player, pid)
  if (p.error) { player.tell(Text.yellow(p.error)); return }
  let plan = p.target.plan
  let next = (plan.used + 1) * plan.value
  let limit = plan.used >= p.count ? '' : next > plan.capLeft ? ' (your allowance for today)' : next > plan.shareLeft ? ` (all the ${(WBC_ROUTE_LABELS[p.target.route] || p.target.route).toLowerCase()} it can use)` : ' (the rest of the goal)'
  wbcMem().preview[String(player.uuid)] = { pid: pid, sig: wbcSignature(server, player, pid, p), at: Number(server.tickCount) }
  player.tell(Text.of(`Give ${plan.used} of your ${p.count} ${wbcName(p.item)}${limit}, at ${plan.value} points each: `).append(Text.green(`+${plan.credited} points`)).append(Text.gray(` to ${wbcC().projects[pid].title}.`)))
  player.tell(wbcLink('[Confirm delivery]', '/winterbound commission confirm ' + pid, 'green', 'Takes exactly the amount above').append(Text.of('  ')).append(wbcLink('[Cancel]', '/winterbound commission view ' + pid, 'red')))
}
const wbcConfirm = (server, player, pid) => {
  let uuid = String(player.uuid)
  let prev = wbcMem().preview[uuid]
  delete wbcMem().preview[uuid]
  if (!prev || prev.pid !== pid || Number(server.tickCount) - prev.at > WBC_PREVIEW_TICKS) { player.tell(Text.yellow('Preview the delivery first (it is valid for one minute). Nothing was taken.')); return }
  if (!wbcAtDesk(player)) { player.tell(Text.yellow(WBC_NOT_AT_DESK)); return }
  let p = wbcPlanFor(server, player, pid)
  if (p.error) { player.tell(Text.yellow(p.error)); return }
  if (wbcSignature(server, player, pid, p) !== prev.sig) { player.tell(Text.yellow('Something changed since the preview (the items held, the amount, the value or the project). Preview again; nothing was taken.')); return }
  if (wbcApi().contribute(server, player, pid)) server.scheduleInTicks(1, () => wbcView(server, player, pid))
}

// ---- Construction deliveries ------------------------------------------------------------------------------------
const WBC_DIRS = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0]]
// Only a plain chest, trapped chest or barrel touching the desk: no vaults, interfaces, drawers or pipes, which can
// void, redirect or duplicate items on insertion.
const wbcHandler = (level, x, y, z) => {
  let ForgeCaps = Java.loadClass('net.minecraftforge.common.capabilities.ForgeCapabilities')
  let BlockPos = Java.loadClass('net.minecraft.core.BlockPos')
  for (let d of WBC_DIRS) {
    let id = String(level.getBlock(x + d[0], y + d[1], z + d[2]).id)
    if (WBC_CONTAINERS.indexOf(id) < 0) continue
    let be = level.getBlockEntity(new BlockPos(x + d[0], y + d[1], z + d[2]))
    if (!be) continue
    let h = be.getCapability(ForgeCaps.ITEM_HANDLER).orElse(null)
    if (h != null && Number(h.getSlots()) >= 9) return h
  }
  return null
}
const WBC_REFUSALS = { none: 'This project has no construction delivery.', collected: 'This delivery has already been collected.', waiting: 'The project is not finished yet.',
  helpers: 'Only someone who helped this project, or the host, can collect its delivery.',
  interrupted: 'An earlier collection of this delivery was interrupted. The host should check the chest and use [Review] in the Commission.' }
const wbcCollect = (server, player, pid) => {
  let api = wbcApi()
  let C = wbcC()
  let refusal = api.eligibility(server, player)
  if (refusal) { player.tell(refusal); return }
  let uuid = String(player.uuid)
  let desk = wbcAtDesk(player)
  if (!desk) { player.tell(Text.yellow('Stand at a Northern Commission desk and open it again. Nothing was moved.')); return }
  let state = api.load(server)
  if (!state) return
  let why = api.collectRefusal(state, uuid, pid, wbcIsHost(player))
  if (why) { player.tell(Text.yellow(WBC_REFUSALS[why] || 'This delivery cannot be collected now.')); if (why === 'interrupted' && wbcIsHost(player)) wbcReviewPrompt(player, pid); return }
  let h = wbcHandler(player.level, desk.x, desk.y, desk.z)
  if (!h) { player.tell(Text.yellow('Place an empty chest, trapped chest or barrel against the desk first; the supplies go in there. Nothing was moved.')); return }
  let stacks = []
  api.deliveryItems(state, pid).forEach(e => { let max = Number(Item.of(e.item).maxStackSize); for (let left = e.count; left > 0; left -= max) stacks.push(Item.of(e.item, Math.min(max, left))) })
  // Every stack gets its own empty slot, and the container must accept it whole in a simulated insert.
  let slots = []
  for (let i = 0; i < Number(h.getSlots()) && slots.length < stacks.length; i++) if (h.getStackInSlot(i).isEmpty()) slots.push(i)
  if (slots.length < stacks.length) { player.tell(Text.yellow(`The chest needs ${stacks.length} empty slots; it has ${slots.length}. Nothing was moved.`)); return }
  for (let k = 0; k < stacks.length; k++) if (!h.insertItem(slots[k], stacks[k].copy(), true).isEmpty()) { player.tell(Text.yellow('The chest would not take every stack. Nothing was moved.')); return }
  // Journal first: if the server stops mid-transfer, the delivery waits for the host instead of being issued twice.
  api.beginCollect(state, pid, uuid, stacks.length)
  api.save(server, state)
  let handed = 0
  for (let k = 0; k < stacks.length; k++) {
    let rest = h.insertItem(slots[k], stacks[k], false)
    if (!rest.isEmpty()) { handed += Number(rest.count); player.give(rest) }
  }
  state = api.load(server)
  api.markCollected(state, pid, uuid)
  api.save(server, state)
  console.info(`[WinterBound commission] ${player.username} collected the ${pid} delivery (${stacks.length} stacks${handed ? `, ${handed} items handed over directly` : ''})`)
  server.players.forEach(p => p.tell(Text.gold(`[Commission] ${player.username} collected ${C.projects[pid].delivery.title} for the settlement. Build something worthy of it!`)))
}
const wbcReviewPrompt = (player, pid) => {
  player.tell(Text.gray('If the chest holds the supplies, confirm it. If it holds none of them, reissue it. ')
    .append(wbcLink('[Confirm collected]', '/winterbound commission recover ' + pid + ' confirm', 'green', 'Keep it collected'))
    .append(Text.of(' ')).append(wbcLink('[Reissue]', '/winterbound commission recover ' + pid + ' reissue', 'red', 'Make the delivery ready to collect again')))
}
const wbcRecover = (server, player, pid, decision) => {
  if (!wbcIsHost(player)) { player.tell(Text.yellow('Only the host can review an interrupted delivery.')); return }
  let api = wbcApi()
  let state = api.load(server)
  if (!state) return
  if (!api.resolveCollect(state, pid, String(player.uuid), decision)) { player.tell(Text.yellow('That delivery has no interrupted collection to review.')); return }
  api.save(server, state)
  console.info(`[WinterBound commission] ${player.username} reviewed the interrupted ${pid} delivery: ${decision}`)
  player.tell(Text.green(decision === 'reissue' ? 'The delivery is ready to collect again.' : 'The delivery stays collected.'))
}

// ---- Block and commands -------------------------------------------------------------------------------------------
global.wbCommissionOpen = event => {
  let player = event.player
  let server = event.server
  let b = event.block
  wbcMem().desk[String(player.uuid)] = { dim: String(event.level.dimension), x: b.x, y: b.y, z: b.z, at: Number(server.tickCount) }
  if (!player.persistentData.getBoolean('winterbound_commission_opened')) player.persistentData.putBoolean('winterbound_commission_opened', true)
  let stack = player.mainHandItem
  if (stack && !stack.isEmpty()) {
    // Holding something: find the one open project that takes it and preview straight away.
    let api = wbcApi()
    let state = api.load(server)
    if (!state) return
    let offer = api.offerPlan(state, String(player.uuid), t => stack.hasTag(t), stack.count, api.window(server), null, String(stack.id))
    if (offer.target) { wbcPreviewCmd(server, player, offer.target.pid); return }
    let takers = []
    offer.choices.forEach(x => { if (x.reason === 'accepts your items' && takers.indexOf(x.pid) < 0) takers.push(x.pid) })
    if (takers.length > 1) {
      let line = Text.yellow(`More than one project takes ${wbcName(String(stack.id))}: `)
      takers.forEach(pid => { line = line.append(wbcLink(`[${wbcC().projects[pid].title}] `, '/winterbound commission preview ' + pid, 'green')) })
      player.tell(line)
      return
    }
    // Finished or locked projects are not worth listing: say why only for open projects that turned the item down.
    let open = offer.choices.filter(x => x.reason !== 'locked or complete')
    player.tell(Text.yellow(open.length ? open.map(x => `${wbcC().projects[x.pid].title}: ${x.reason}`).join('; ') + '.' : `No open project needs ${wbcName(String(stack.id))} right now.`))
  }
  wbcMenu(server, player)
}

ServerEvents.commandRegistry(event => {
  const { commands: Commands } = event
  const Strings = Java.loadClass('com.mojang.brigadier.arguments.StringArgumentType')
  const withProject = (name, fn) => Commands.literal(name).then(Commands.argument('project', Strings.word()).executes(ctx => {
    let player = ctx.source.player
    if (!player) return 0
    let pid = String(Strings.getString(ctx, 'project'))
    if (!wbcC().projects[pid]) { player.tell(Text.red('Unknown project.')); return 0 }
    try { fn(ctx.source.server, player, pid) } catch (e) { console.error('[WinterBound commission] ' + e); player.tell(Text.red('The Commission hit an error. Check your inventory and the project page before trying again; the host can see the details in the log.')) }
    return 1
  }))
  event.register(Commands.literal('winterbound').then(Commands.literal('commission')
    .executes(ctx => { if (ctx.source.player) wbcMenu(ctx.source.server, ctx.source.player); return 1 })
    .then(Commands.literal('contracts').executes(ctx => { if (ctx.source.player) wbcContracts(ctx.source.server, ctx.source.player); return 1 }))
    .then(withProject('view', wbcView))
    .then(withProject('preview', wbcPreviewCmd))
    .then(withProject('confirm', wbcConfirm))
    .then(withProject('collect', wbcCollect))
    .then(Commands.literal('recover').then(Commands.argument('project', Strings.word()).then(Commands.argument('decision', Strings.word()).executes(ctx => {
      let player = ctx.source.player
      if (!player) return 0
      let pid = String(Strings.getString(ctx, 'project')), decision = String(Strings.getString(ctx, 'decision'))
      if (!wbcC().projects[pid] || ['confirm', 'reissue'].indexOf(decision) < 0) { player.tell(Text.red('Use recover <project> confirm|reissue.')); return 0 }
      wbcRecover(ctx.source.server, player, pid, decision)
      return 1
    }))))))
})

PlayerEvents.loggedOut(event => { let u = String(event.player.uuid); delete wbcMem().preview[u]; delete wbcMem().desk[u] })
