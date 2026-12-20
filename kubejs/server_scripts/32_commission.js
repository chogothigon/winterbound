// WinterBound: the Northern Commission (0.10, original). The Hearth Offering Box block (same ID and recipe) opens a
// clickable chat menu: projects, what each needs and why, a preview of a delivery, confirmation, rewards to claim and
// shared construction deliveries to collect. Every click runs a /winterbound commission subcommand, so players never
// type commands; hosts keep the existing /winterbound commands. All accounting stays in 30_progression_ledger.js.
//
// Subcommands (player level): commission, commission view <project>, commission preview <project> [all],
// commission confirm <project> [all], commission collect <project>. Host only: commission recover <project> confirm|reissue.
//
// Safety rules (0.10 final): a preview records every term it showed (item, components, count held, route, amount,
// value, points, campaign profile and desk) and goes stale if any of them changes; confirming and collecting both
// recheck that the player still stands at a Commission desk that still exists; supplies go only into plain chests,
// trapped chests or barrels against the desk, every stack is simulated into its own empty slot first, and each trip
// is journalled before anything moves, so an interrupted transfer is never silently reissued.
// RC3: no daily allowance; "all" previews and gives every identical stack in the main inventory (same item and NBT,
// never armour, the off hand or backpack contents). A delivery too big for the chests is collected over several trips:
// each trip fills the empty slots it finds and the rest stays owed (shown as "still to collect").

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
// Action colours (beta.2 readability pass, owner playtest 2026-12-20), the same everywhere: green = confirm, give or
// claim; aqua = open, preview or go back; gold = collect supplies; red = cancel or a host review. Body text is white,
// labels gray, headings gold; never dark gray. Lines stay short (about 50 characters) so chat does not wrap mid-figure.
const wbcLink = (label, cmd, color, hover) => { let t = Text.of(label).clickRunCommand(cmd); t = color === 'green' ? t.green() : color === 'gold' ? t.gold() : color === 'red' ? t.red() : t.aqua(); return hover ? t.hover(Text.of(hover)) : t }
const wbcHead = title => Text.gold('» ').append(Text.gold(title).bold())
// A refusal: what is wrong and what to do, then "Nothing was taken." (or moved).
const wbcRefuse = (player, reason, moved) => player.tell(Text.yellow(String(reason)).append(Text.gray(moved ? ' Nothing was moved.' : ' Nothing was taken.')))
// A list told three entries per line, indented, so long item lists never wrap mid-name.
const wbcList = (player, entries, color) => { for (let i = 0; i < entries.length; i += 3) { let chunk = '   ' + entries.slice(i, i + 3).join(', ') + (i + 3 < entries.length ? ',' : ''); player.tell(color === 'white' ? Text.white(chunk) : Text.gray(chunk)) } }
const wbcRow = (label, value) => Text.gray(`  ${label}: `).append(Text.white(String(value)))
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
  player.tell(wbcHead('The Northern Commission'))
  let shown = 0
  C.projectOrder.forEach(pid => {
    if (!wbcMaterial(pid) || !api.unlocked(state, pid)) return
    let def = C.projects[pid]
    let pct = wbcPct(state, pid)
    let done = api.complete(state, pid)
    // Line 1: name and progress. Line 2: the actions, indented.
    player.tell((done ? Text.green(def.title) : Text.white(def.title)).append(Text.gray(done ? '  finished' : `  ${wbcBar(pct)} ${pct}%`)))
    let line = Text.of('   ').append(wbcLink(done ? '[Details]' : '[Open]', '/winterbound commission view ' + pid, 'aqua', 'What it needs, why, and what it gives back'))
    let dst = api.deliveryState(state, pid)
    if (dst === 'ready' || dst === 'partial') line = line.append(Text.of('  ')).append(wbcLink(dst === 'partial' ? '[Collect the rest]' : '[Collect supplies]', '/winterbound commission collect ' + pid, 'gold', 'Puts the construction delivery into chests or barrels touching this desk'))
    if (dst === 'interrupted' && wbcIsHost(player)) line = line.append(Text.of('  ')).append(wbcLink('[Review]', '/winterbound commission collect ' + pid, 'red', 'An earlier collection was interrupted'))
    player.tell(line)
    shown++
  })
  if (!shown) player.tell(Text.white('No project is open yet.'))
  let waiting = api.pendingCount(state, uuid)
  player.tell(Text.white(waiting > 0 ? `Rewards waiting for you: ${waiting}  ` : 'No rewards waiting.  ').append(wbcLink('[Claim my rewards]', '/winterbound claim', 'green', 'Needs free inventory slots')))
  player.tell(wbcLink('[Settlement contracts]', '/winterbound commission contracts', 'aqua', 'Small paid jobs: goods for Hearth Coins'))
  player.tell(Text.gray('To give: hold the items and right-click the desk.'))
  player.tell(Text.gray('To place a block on the desk: sneak and right-click.'))
}

// Contracts page: each settlement contract with a [Deliver] link, so nobody has to type a contract name.
const wbcContracts = (server, player) => {
  let C = wbcC()
  player.tell(wbcHead('Settlement contracts'))
  Object.keys(C.contracts || {}).forEach(id => {
    let d = C.contracts[id]
    player.tell(Text.white(`${d.count} ${wbcName(d.item)}`).append(Text.gray(' pays ')).append(Text.white(`${d.reward.count} ${wbcName(d.reward.item)}`)))
    player.tell(Text.gray(`   every ${d.windowDays || 1} game day(s)${d.requires ? ', after a later project' : ''}  `).append(wbcLink('[Deliver]', '/winterbound contract ' + id, 'aqua', 'Shows what it takes and pays; nothing is taken until you confirm')))
  })
  if (C.contractCoinCap) player.tell(Text.gray(`Limits: ${C.contractDailyLimit} short contracts at a time, ${C.contractCoinCap.coins} coins of pay per ${C.contractCoinCap.windowDays} game days.`))
  player.tell(wbcLink('[Back]', '/winterbound commission', 'aqua'))
}

const wbcView = (server, player, pid) => {
  let api = wbcApi()
  let C = wbcC()
  let def = C.projects[pid]
  let state = api.load(server)
  if (!def || !state || !wbcMaterial(pid)) { player.tell(Text.yellow('Unknown project.')); return }
  let uuid = String(player.uuid)
  let goal = api.goal(state, pid)
  let total = api.total(state, pid)
  let done = api.complete(state, pid)
  let open = api.isOpen(state, pid)
  player.tell(wbcHead(def.title))
  player.tell(wbcRow('Progress', `${Math.min(total, goal)} / ${goal} points${done ? ', finished' : open ? '' : ', not open yet'}`).append(Text.gray(done ? '' : `  ${wbcBar(wbcPct(state, pid))}`)))
  if (def.story) player.tell(Text.gray(def.story))
  if (!done) {
    player.tell(Text.gold('What it takes').append(Text.gray(' (points per item)')))
    Object.keys(def.routes).forEach(route => {
      let r = def.routes[route]
      let room = Math.max(0, Math.floor((r.maxShare > 0 ? r.maxShare : 1) * goal) - ((state.projects[pid] && state.projects[pid].routes && state.projects[pid].routes[route]) || 0))
      let ex = wbcExamples(pid, route)
      player.tell(Text.white(`- ${WBC_ROUTE_LABELS[route] || route}`).append(room > 0 ? Text.gray(`  (room for ${room} more)`) : Text.yellow('  (full)')))
      wbcList(player, ex.length ? ex : ['see JEI for the items'])
    })
  }
  let ms = def.milestones || []
  let lastReward = ms.length && ms[ms.length - 1].reward
  if (lastReward || def.gift || def.delivery) player.tell(Text.gold('When it is finished'))
  if (lastReward) player.tell(Text.white('- Everyone receives: ').append(Text.white(`${lastReward.count} ${wbcName(lastReward.item)}`)))
  if (def.gift) {
    player.tell(Text.white(`- Helpers with ${C.giftMinPoints || 24}+ points receive ${def.gift.title}:`))
    wbcList(player, def.gift.rewards.map(r => r.count + ' ' + wbcName(r.item)))
  }
  if (def.delivery) {
    let st = api.deliveryState(state, pid)
    let rem = api.deliveryRemaining(state, pid)
    let items = st === 'partial' ? rem.filter(e => e.count > 0).map(e => `${e.count} of ${e.total} ${wbcName(e.item)}`) : rem.map(e => `${e.total} ${wbcName(e.item)}`)
    let stacks = 0
    rem.forEach(e => { stacks += Math.ceil(e.count / Math.max(1, Number(Item.of(e.item).maxStackSize))) })
    let note = st === 'collected' ? 'Collected.' : st === 'ready' ? `Ready to collect: ${stacks} stacks. Put empty chests against the desk.` : st === 'partial' ? `Still to collect: ${stacks} stacks.` : st === 'interrupted' ? 'A collection was interrupted; the host reviews it.' : ''
    player.tell(Text.white(`- The settlement receives ${def.delivery.title}${st === 'partial' ? ' (rest still owed)' : ''}:`))
    wbcList(player, items)
    if (note) player.tell(Text.aqua('   ' + note))
  }
  player.tell(wbcRow('Your help so far', `${api.given(state, uuid, pid)} points`))
  let line = Text.of('')
  if (open) line = line.append(wbcLink('[Preview what I hold]', '/winterbound commission preview ' + pid, 'aqua', 'Shows what the item in your hand is worth; nothing is taken')).append(Text.of('  '))
  if (['ready', 'partial'].indexOf(api.deliveryState(state, pid)) >= 0) line = line.append(wbcLink('[Collect supplies]', '/winterbound commission collect ' + pid, 'gold')).append(Text.of('  '))
  player.tell(line.append(wbcLink('[Back]', '/winterbound commission', 'aqua')))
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
const WBC_NOT_AT_DESK = 'Stand next to a Northern Commission desk and right-click it again.'

// ---- Preview and confirm ------------------------------------------------------------------------------------------
// Every term the preview shows, so a confirm can prove nothing changed in between.
const wbcSignature = (server, player, pid, p) => {
  let st = player.mainHandItem, desk = wbcMem().desk[String(player.uuid)] || {}, plan = p.target.plan
  let nbt = ''
  try { nbt = st.nbt ? String(st.nbt) : '' } catch (e) { nbt = '' }
  return [pid, p.target.pid, p.target.route, p.item, nbt, p.count, p.bulk ? p.slots : 'hand', plan.used, plan.value, plan.credited, plan.shareLeft,
    wbcApi().profile(wbcApi().load(server)) || '', player.inventory.selected, desk.dim, desk.x, desk.y, desk.z].join('|')
}
const wbcPlanFor = (server, player, pid, bulk) => {
  let api = wbcApi()
  let state = api.load(server)
  let stack = player.mainHandItem
  if (!state || !stack || stack.isEmpty()) return { error: 'Hold the items you want to give in your main hand.' }
  let same = bulk ? api.sameStacks(player) : null
  let count = same ? same.reduce((t, e) => t + e.n, 0) : Number(stack.count)
  let offer = api.offerPlan(state, String(player.uuid), t => stack.hasTag(t), count, api.window(server), pid, String(stack.id))
  if (!offer.target) {
    let why = offer.choices.length ? offer.choices.map(x => `${WBC_ROUTE_LABELS[x.route] || x.route}: ${x.reason}`).join('; ') : `${wbcC().projects[pid].title} does not take ${wbcName(String(stack.id))}`
    return { error: why + '.' }
  }
  return { target: offer.target, item: String(stack.id), count: count, bulk: !!bulk, slots: same ? same.map(e => e.i + ':' + e.n).join(',') : '' }
}
const wbcPreviewCmd = (server, player, pid, bulk) => {
  if (!wbcC().projects[pid]) { player.tell(Text.yellow('Unknown project.')); return }
  delete wbcMem().preview[String(player.uuid)]
  if (!wbcAtDesk(player)) { wbcRefuse(player, WBC_NOT_AT_DESK); return }
  let p = wbcPlanFor(server, player, pid, bulk)
  if (p.error) { wbcRefuse(player, p.error); return }
  let plan = p.target.plan
  let next = (plan.used + 1) * plan.value
  let routeLabel = (WBC_ROUTE_LABELS[p.target.route] || p.target.route).toLowerCase()
  let limit = plan.used >= p.count ? '' : next > plan.shareLeft ? `That is all the ${routeLabel} it can use; you keep the rest.` : 'That finishes the project; you keep the rest.'
  wbcMem().preview[String(player.uuid)] = { pid: pid, bulk: !!bulk, sig: wbcSignature(server, player, pid, p), at: Number(server.tickCount) }
  // Preview card: what is taken, from where, what it is worth, then the two actions. Nothing is taken until confirm.
  player.tell(wbcHead('Delivery preview: ' + wbcC().projects[pid].title))
  player.tell(wbcRow('Give', `${plan.used} ${wbcName(p.item)}`).append(Text.gray(bulk ? `  (of ${p.count} in ${p.slots.split(',').length} stack(s))` : `  (of ${p.count} in your hand)`)))
  player.tell(wbcRow('Worth', `${plan.value} points each`).append(Text.gray(' = ')).append(Text.green(`+${plan.credited} points`)))
  if (limit) player.tell(Text.yellow('  ' + limit))
  let line = Text.of('  ').append(wbcLink('[Confirm delivery]', '/winterbound commission confirm ' + pid + (bulk ? ' all' : ''), 'green', 'Takes exactly the amount above')).append(Text.of('   ')).append(wbcLink('[Cancel]', '/winterbound commission view ' + pid, 'red', 'Nothing is taken'))
  player.tell(line)
  // Opt-in bulk offer: only when more identical stacks (same item and NBT) sit in the main inventory.
  if (!bulk && plan.used >= p.count && wbcApi().sameStacks(player).length > 1) player.tell(Text.of('  ').append(wbcLink('[Preview all identical stacks]', '/winterbound commission preview ' + pid + ' all', 'aqua', 'Counts every stack of exactly this item in your main inventory; never armour, the off hand or backpacks')))
  player.tell(Text.gray('  Nothing is taken until you press Confirm (valid 1 minute).'))
}
const wbcConfirm = (server, player, pid, bulk) => {
  let uuid = String(player.uuid)
  let prev = wbcMem().preview[uuid]
  delete wbcMem().preview[uuid]
  if (!prev || prev.pid !== pid || !!prev.bulk !== !!bulk || Number(server.tickCount) - prev.at > WBC_PREVIEW_TICKS) { wbcRefuse(player, 'Preview the delivery first, then confirm within one minute.'); return }
  if (!wbcAtDesk(player)) { wbcRefuse(player, WBC_NOT_AT_DESK); return }
  let p = wbcPlanFor(server, player, pid, bulk)
  if (p.error) { wbcRefuse(player, p.error); return }
  if (wbcSignature(server, player, pid, p) !== prev.sig) { wbcRefuse(player, 'Something changed since the preview (items held, amount, value or project). Preview again.'); return }
  if (wbcApi().contribute(server, player, pid, !!bulk)) server.scheduleInTicks(1, () => wbcView(server, player, pid))
}

// ---- Construction deliveries ------------------------------------------------------------------------------------
const WBC_DIRS = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0]]
// Only plain chests, trapped chests or barrels touching the desk: no vaults, interfaces, drawers or pipes, which can
// void, redirect or duplicate items on insertion. Each block is wrapped on its own 27 slots (InvWrapper over the block
// entity), so the two halves of a double chest are two separate containers and no slot is counted twice.
const wbcHandlers = (level, x, y, z) => {
  let InvWrapper = Java.loadClass('net.minecraftforge.items.wrapper.InvWrapper')
  let BlockPos = Java.loadClass('net.minecraft.core.BlockPos')
  let out = []
  for (let d of WBC_DIRS) {
    let id = String(level.getBlock(x + d[0], y + d[1], z + d[2]).id)
    if (WBC_CONTAINERS.indexOf(id) < 0) continue
    let be = level.getBlockEntity(new BlockPos(x + d[0], y + d[1], z + d[2]))
    if (!be) continue
    let h = new InvWrapper(be)
    if (Number(h.getSlots()) >= 9) out.push(h)
  }
  return out
}
const WBC_REFUSALS = { none: 'This project has no construction delivery.', collected: 'This delivery has already been collected.', waiting: 'The project is not finished yet.',
  helpers: 'Only someone who helped this project, or the host, can collect its delivery.',
  interrupted: 'An earlier trip of this delivery was interrupted. The host should check the chests and use [Review] in the Commission.' }
const wbcCollect = (server, player, pid) => {
  let api = wbcApi()
  let C = wbcC()
  let refusal = api.eligibility(server, player)
  if (refusal) { wbcRefuse(player, refusal, true); return }
  let uuid = String(player.uuid)
  let desk = wbcAtDesk(player)
  if (!desk) { wbcRefuse(player, WBC_NOT_AT_DESK, true); return }
  let state = api.load(server)
  if (!state) return
  let why = api.collectRefusal(state, uuid, pid, wbcIsHost(player))
  if (why) { wbcRefuse(player, WBC_REFUSALS[why] || 'This delivery cannot be collected now.', true); if (why === 'interrupted' && wbcIsHost(player)) wbcReviewPrompt(player, pid); return }
  let hs = wbcHandlers(player.level, desk.x, desk.y, desk.z)
  if (!hs.length) { wbcRefuse(player, 'Put empty chests, trapped chests or barrels against the desk first; the supplies go in there.', true); return }
  // The owed items, as stacks tagged with their snapshot entry, in snapshot order.
  if (!state.shared[pid]) { api.snapDelivery(state, pid); api.save(server, state) }
  let rem = api.deliveryRemaining(state, pid)
  let stacks = []
  rem.forEach((e, idx) => { let max = Math.max(1, Number(Item.of(e.item).maxStackSize)); for (let rest = e.count; rest > 0; rest -= max) stacks.push({ idx: idx, item: e.item, n: Math.min(max, rest) }) })
  // Pair each stack with an empty slot, container by container; every pairing must accept the whole stack when simulated.
  let plan = []
  let free = 0
  for (let hi = 0; hi < hs.length; hi++) for (let i = 0; i < Number(hs[hi].getSlots()); i++) {
    if (!hs[hi].getStackInSlot(i).isEmpty()) continue
    free++
    if (plan.length >= stacks.length) continue
    let st = stacks[plan.length]
    if (!hs[hi].insertItem(i, Item.of(st.item, st.n), true).isEmpty()) continue
    plan.push({ h: hs[hi], slot: i, idx: st.idx, item: st.item, n: st.n })
  }
  if (!plan.length) { wbcRefuse(player, `The chests against the desk have no empty slot (${stacks.length} stacks still to collect). Empty them or add more.`, true); return }
  let take = rem.map(() => 0)
  plan.forEach(e => { take[e.idx] += e.n })
  // Journal first: if the server stops mid-transfer, the trip waits for the host instead of being issued twice.
  if (!api.beginCollect(state, pid, uuid, take)) { wbcRefuse(player, 'This delivery cannot be collected now.', true); return }
  api.save(server, state)
  let moved = rem.map(() => 0)
  plan.forEach(e => { let rest = e.h.insertItem(e.slot, Item.of(e.item, e.n), false); moved[e.idx] += e.n - (rest.isEmpty() ? 0 : Number(rest.count)) })
  state = api.load(server)
  let result = api.finishCollect(state, pid, uuid, moved)
  api.save(server, state)
  let movedStacks = plan.length
  let left = stacks.length - movedStacks
  console.info(`[WinterBound commission] ${player.username} collected ${movedStacks} stacks of the ${pid} delivery (${result}, ${left} stacks left)`)
  if (result === 'collected') server.players.forEach(p => p.tell(Text.gold(`[Commission] ${player.username} collected ${C.projects[pid].delivery.title} for the settlement. Build something worthy of it!`)))
  else {
    player.tell(Text.green(`Collected ${movedStacks} stacks into the chests.`))
    player.tell(Text.white(`About ${left} stacks are still to collect. Empty the chests or add more, then `).append(wbcLink('[Collect the rest]', '/winterbound commission collect ' + pid, 'gold')))
  }
}
const wbcReviewPrompt = (player, pid) => {
  player.tell(Text.white('Check the chests. If they hold that trip\'s supplies, confirm it; if they hold none of them, reissue it.'))
  player.tell(Text.of('  ').append(wbcLink('[Confirm collected]', '/winterbound commission recover ' + pid + ' confirm', 'green', 'Keep it collected'))
    .append(Text.of(' ')).append(wbcLink('[Reissue]', '/winterbound commission recover ' + pid + ' reissue', 'red', 'Make the delivery ready to collect again')))
}
const wbcRecover = (server, player, pid, decision) => {
  if (!wbcIsHost(player)) { wbcRefuse(player, 'Only the host can review an interrupted delivery.', true); return }
  let api = wbcApi()
  let state = api.load(server)
  if (!state) return
  if (!api.resolveCollect(state, pid, String(player.uuid), decision)) { wbcRefuse(player, 'That delivery has no interrupted collection to review.', true); return }
  api.save(server, state)
  console.info(`[WinterBound commission] ${player.username} reviewed the interrupted ${pid} delivery: ${decision}`)
  player.tell(Text.green(decision === 'reissue' ? 'That trip is owed again: collect it at the desk.' : 'That trip counts as collected.'))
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
      player.tell(wbcHead('Choose a project'))
      player.tell(Text.white(`More than one project takes ${wbcName(String(stack.id))}:`))
      takers.forEach(pid => player.tell(Text.of('  ').append(wbcLink(`[${wbcC().projects[pid].title}]`, '/winterbound commission preview ' + pid, 'aqua', 'Preview this delivery; nothing is taken yet'))))
      return
    }
    // Finished or locked projects are not worth listing: say why only for open projects that turned the item down.
    let open = offer.choices.filter(x => x.reason !== 'locked or complete')
    if (open.length) open.forEach(x => player.tell(Text.yellow(`${wbcC().projects[x.pid].title}: `).append(Text.white(x.reason + '.'))))
    else player.tell(Text.yellow(`No open project needs ${wbcName(String(stack.id))} right now.`))
  }
  wbcMenu(server, player)
}

ServerEvents.commandRegistry(event => {
  const { commands: Commands } = event
  const Strings = Java.loadClass('com.mojang.brigadier.arguments.StringArgumentType')
  const runFor = (ctx, fn, bulk) => {
    let player = ctx.source.player
    if (!player) return 0
    let pid = String(Strings.getString(ctx, 'project'))
    if (!wbcC().projects[pid]) { player.tell(Text.red('Unknown project.')); return 0 }
    try { fn(ctx.source.server, player, pid, bulk) } catch (e) { console.error('[WinterBound commission] ' + e); player.tell(Text.red('The Commission hit an error. Check your inventory and the project page before trying again; the host can see the details in the log.')) }
    return 1
  }
  const withProject = (name, fn) => Commands.literal(name).then(Commands.argument('project', Strings.word()).executes(ctx => runFor(ctx, fn, false)))
  // preview and confirm also take "all": every identical stack in the main inventory (RC3 bulk offer).
  const withProjectAll = (name, fn) => Commands.literal(name).then(Commands.argument('project', Strings.word()).executes(ctx => runFor(ctx, fn, false))
    .then(Commands.literal('all').executes(ctx => runFor(ctx, fn, true))))
  event.register(Commands.literal('winterbound').then(Commands.literal('commission')
    .executes(ctx => { if (ctx.source.player) wbcMenu(ctx.source.server, ctx.source.player); return 1 })
    .then(Commands.literal('contracts').executes(ctx => { if (ctx.source.player) wbcContracts(ctx.source.server, ctx.source.player); return 1 }))
    .then(withProject('view', wbcView))
    .then(withProjectAll('preview', wbcPreviewCmd))
    .then(withProjectAll('confirm', wbcConfirm))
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
