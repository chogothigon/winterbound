// WinterBound: the Northern Commission (0.10, original). The Hearth Offering Box block (same ID and recipe) opens a
// clickable chat menu: projects, what each needs and why, a preview of a delivery, confirmation, rewards to claim and
// shared construction deliveries to collect. Every click runs a /winterbound commission subcommand, so players never
// type commands; hosts keep the existing /winterbound commands. All accounting stays in 30_progression_ledger.js.
//
// Subcommands (player level): commission, commission view <project>, commission preview <project>,
// commission confirm <project>, commission collect <project>.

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
const wbcPreview = {}               // uuid -> { pid, item, used, credited, at }
const wbcDesk = {}                  // uuid -> { dim, x, y, z, at }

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
      out.push(`${wbcName(id)} ${wbcApi().itemValue(pid, route, id, t => stack.hasTag(t))}`)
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
    player.tell(line)
    shown++
  })
  if (!shown) player.tell(Text.gray('No project is open yet.'))
  let waiting = api.pendingCount(state, uuid)
  player.tell(Text.gray(waiting > 0 ? `${waiting} reward(s) waiting for you. ` : 'No rewards waiting. ').append(wbcLink('[Claim my rewards]', '/winterbound claim', 'green', 'Needs free inventory slots')))
  player.tell(Text.darkGray('Hold what you want to give and right-click the desk to see what it is worth.'))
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

// ---- Preview and confirm ------------------------------------------------------------------------------------------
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
  let p = wbcPlanFor(server, player, pid)
  if (p.error) { player.tell(Text.yellow(p.error)); return }
  let plan = p.target.plan
  let next = (plan.used + 1) * plan.value
  let limit = plan.used >= p.count ? '' : next > plan.capLeft ? ' (your allowance for today)' : next > plan.shareLeft ? ` (all the ${(WBC_ROUTE_LABELS[p.target.route] || p.target.route).toLowerCase()} it can use)` : ' (the rest of the goal)'
  wbcPreview[String(player.uuid)] = { pid: pid, item: p.item, used: plan.used, credited: plan.credited, at: Number(server.tickCount) }
  player.tell(Text.of(`Give ${plan.used} of your ${p.count} ${wbcName(p.item)}${limit}, at ${plan.value} points each: `).append(Text.green(`+${plan.credited} points`)).append(Text.gray(` to ${wbcC().projects[pid].title}.`)))
  player.tell(wbcLink('[Confirm delivery]', '/winterbound commission confirm ' + pid, 'green', 'Takes exactly the amount above').append(Text.of('  ')).append(wbcLink('[Cancel]', '/winterbound commission view ' + pid, 'red')))
}
const wbcConfirm = (server, player, pid) => {
  let uuid = String(player.uuid)
  let prev = wbcPreview[uuid]
  delete wbcPreview[uuid]
  if (!prev || prev.pid !== pid || Number(server.tickCount) - prev.at > WBC_PREVIEW_TICKS) { player.tell(Text.yellow('Preview the delivery first (it is valid for one minute). Nothing was taken.')); return }
  let p = wbcPlanFor(server, player, pid)
  if (p.error || p.item !== prev.item || p.target.plan.used !== prev.used) { player.tell(Text.yellow('Something changed since the preview. Preview again; nothing was taken.')); return }
  if (wbcApi().contribute(server, player, pid)) server.scheduleInTicks(1, () => wbcView(server, player, pid))
}

// ---- Construction deliveries ------------------------------------------------------------------------------------
const WBC_DIRS = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0]]
const wbcHandler = (level, x, y, z) => {
  let ForgeCaps = Java.loadClass('net.minecraftforge.common.capabilities.ForgeCapabilities')
  let BlockPos = Java.loadClass('net.minecraft.core.BlockPos')
  for (let d of WBC_DIRS) {
    let be = level.getBlockEntity(new BlockPos(x + d[0], y + d[1], z + d[2]))
    if (!be) continue
    let h = be.getCapability(ForgeCaps.ITEM_HANDLER).orElse(null)
    if (h != null && Number(h.getSlots()) >= 9) return h
  }
  return null
}
const wbcCollect = (server, player, pid) => {
  let api = wbcApi()
  let C = wbcC()
  let refusal = api.eligibility(server, player)
  if (refusal) { player.tell(refusal); return }
  let uuid = String(player.uuid)
  let desk = wbcDesk[uuid]
  if (!desk || desk.dim !== String(player.level.dimension) || Math.hypot(player.x - desk.x, player.y - desk.y, player.z - desk.z) > WBC_COMMISSION_REACH) { player.tell(Text.yellow('Stand at a Northern Commission desk and open it first.')); return }
  let state = api.load(server)
  if (!state) return
  let why = api.collectRefusal(state, uuid, pid, wbcIsHost(player))
  if (why) { player.tell(Text.yellow({ none: 'This project has no construction delivery.', collected: 'This delivery has already been collected.', waiting: 'The project is not finished yet.', helpers: 'Only someone who helped this project, or the host, can collect its delivery.' }[why])); return }
  let h = wbcHandler(player.level, desk.x, desk.y, desk.z)
  if (!h) { player.tell(Text.yellow('Place an empty chest or barrel against the desk first; the supplies go in there.')); return }
  let ItemHandlerHelper = Java.loadClass('net.minecraftforge.items.ItemHandlerHelper')
  let stacks = []
  api.deliveryItems(state, pid).forEach(e => { let max = Number(Item.of(e.item).maxStackSize); for (let left = e.count; left > 0; left -= max) stacks.push(Item.of(e.item, Math.min(max, left))) })
  // Every stack must fit in an empty slot before anything is recorded or moved.
  let empty = 0
  for (let i = 0; i < Number(h.getSlots()); i++) if (h.getStackInSlot(i).isEmpty()) empty++
  if (empty < stacks.length) { player.tell(Text.yellow(`The chest needs ${stacks.length} empty slots; it has ${empty}. Nothing was moved.`)); return }
  api.markCollected(state, pid, uuid)
  api.save(server, state)
  let lost = 0
  stacks.forEach(st => { let rest = ItemHandlerHelper.insertItemStacked(h, st, false); if (!rest.isEmpty()) { lost += Number(rest.count); player.give(rest) } })
  console.info(`[WinterBound commission] ${player.username} collected the ${pid} delivery (${stacks.length} stacks${lost ? `, ${lost} items handed over directly` : ''})`)
  server.players.forEach(p => p.tell(Text.gold(`[Commission] ${player.username} collected ${C.projects[pid].delivery.title} for the settlement. Build something worthy of it!`)))
}

// ---- Block and commands -------------------------------------------------------------------------------------------
global.wbCommissionOpen = event => {
  let player = event.player
  let server = event.server
  let b = event.block
  wbcDesk[String(player.uuid)] = { dim: String(event.level.dimension), x: b.x, y: b.y, z: b.z, at: Number(server.tickCount) }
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
    player.tell(Text.yellow(offer.choices.length ? offer.choices.map(x => `${wbcC().projects[x.pid].title}: ${x.reason}`).join('; ') + '.' : `No open project needs ${wbcName(String(stack.id))} right now.`))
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
    try { fn(ctx.source.server, player, pid) } catch (e) { console.error('[WinterBound commission] ' + e); player.tell(Text.red('The Commission could not do that; nothing was taken.')) }
    return 1
  }))
  event.register(Commands.literal('winterbound').then(Commands.literal('commission')
    .executes(ctx => { if (ctx.source.player) wbcMenu(ctx.source.server, ctx.source.player); return 1 })
    .then(withProject('view', wbcView))
    .then(withProject('preview', wbcPreviewCmd))
    .then(withProject('confirm', wbcConfirm))
    .then(withProject('collect', wbcCollect))))
})
