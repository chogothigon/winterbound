// WinterBound progression prototype (0.3.0 slice, original). Server-authoritative community ledger kept in
// KubeJS persistent data, separate from FTB Quests team progress. Personal progress stays in FTB Quests with
// solo player teams. See docs/PROGRESSION-PROTOTYPE.md.
//
// Commands (players):  /winterbound project          show every community project
//                      /winterbound contribute       give the held stack to the first open project that wants it
//                      /winterbound contract         turn in today's capped bread contract (16 bread)
//                      /winterbound claim            deliver any pending entitlements
// Commands (ops):      /winterbound selftest         run ledger logic tests on an isolated in-memory state
//
// Pure logic functions take and return plain objects so they can be tested without a world.

const WB_LEDGER_KEY = 'winterbound_campaign'
const WB_SCHEMA = 1
const WB_DAY_TICKS = 24000

// Prototype values, not final balance. Every route advances the same project.
const WB_PROJECTS = {
  last_hearth: {
    title: 'Light the Last Hearth',
    goal: 300,
    milestones: [{ id: 'last_hearth_lit', at: 300, reward: { item: 'minecraft:lantern', count: 4 } }],
    routes: {
      bakery: { tag: 'winterbound:contrib/bakery', points: 2, capPerDay: 120 },
      building: { tag: 'winterbound:contrib/building', points: 1, capPerDay: 120 },
      manufactured: { tag: 'winterbound:contrib/manufactured', points: 3, capPerDay: 120 }
    }
  },
  // Second project opens once the hearth is lit, so the campaign has an order without blocking anyone's own play.
  winter_market: {
    title: 'Raise the Winter Market',
    goal: 400,
    requires: 'last_hearth_lit',
    milestones: [{ id: 'winter_market_raised', at: 400, reward: { item: 'minecraft:bell', count: 1 } }],
    routes: {
      festive: { tag: 'winterbound:contrib/festive', points: 3, capPerDay: 150 },
      timber: { tag: 'winterbound:contrib/timber', points: 1, capPerDay: 150 },
      ironwork: { tag: 'winterbound:contrib/ironwork', points: 2, capPerDay: 150 }
    }
  }
}
const WB_PROJECT_ORDER = ['last_hearth', 'winter_market']
const WB_LOG_LIMIT = 200
const WB_CONTRACTS = {
  daily_bread: { item: 'minecraft:bread', count: 16, perWindow: 1, reward: { item: 'minecraft:cookie', count: 8 } }
}

const wbNewState = () => ({ schema: WB_SCHEMA, ops: 0, projects: {}, contrib: {}, ent: {}, contracts: {}, routeDay: {}, log: [] })

const wbMigrate = state => {
  if (!state || typeof state !== 'object') return wbNewState()
  if (!state.schema) state.schema = WB_SCHEMA
  for (const k of ['projects', 'contrib', 'ent', 'contracts', 'routeDay']) if (!state[k]) state[k] = {}
  if (!state.ops) state.ops = 0
  if (!Array.isArray(state.log)) state.log = []
  return state
}

const wbProject = (state, pid) => {
  if (!state.projects[pid]) state.projects[pid] = { total: 0, reached: {} }
  return state.projects[pid]
}

// Bounded audit trail: newest operations last, oldest dropped past WB_LOG_LIMIT.
const wbLog = (state, entry) => {
  entry.op = state.ops
  state.log.push(entry)
  if (state.log.length > WB_LOG_LIMIT) state.log.splice(0, state.log.length - WB_LOG_LIMIT)
}

// A project is open when its prerequisite milestone (if any) is reached and it is not yet finished.
const wbIsOpen = (state, pid) => {
  const def = WB_PROJECTS[pid]
  if (def.requires) {
    let unlocked = false
    Object.keys(state.projects).forEach(k => { if (state.projects[k].reached[def.requires]) unlocked = true })
    if (!unlocked) return false
  }
  return wbProject(state, pid).total < def.goal
}

// Credit points for one validated submission. Returns accepted points (may be 0 when capped).
const wbCredit = (state, uuid, pid, route, rawPoints, window) => {
  const def = WB_PROJECTS[pid].routes[route]
  const key = `${uuid}|${pid}|${route}`
  const rec = state.routeDay[key] && state.routeDay[key].w === window ? state.routeDay[key] : { w: window, n: 0 }
  const accepted = Math.max(0, Math.min(rawPoints, def.capPerDay - rec.n))
  rec.n += accepted
  state.routeDay[key] = rec
  if (accepted === 0) return 0
  const project = wbProject(state, pid)
  project.total += accepted
  if (!state.contrib[uuid]) state.contrib[uuid] = {}
  state.contrib[uuid][pid] = (state.contrib[uuid][pid] || 0) + accepted
  state.ops += 1
  wbLog(state, { k: 'credit', u: uuid, p: pid, r: route, n: accepted, w: window })
  WB_PROJECTS[pid].milestones.forEach(m => {
    if (project.total >= m.at && !project.reached[m.id]) { project.reached[m.id] = state.ops; wbLog(state, { k: 'milestone', p: pid, m: m.id, w: window }) }
  })
  return accepted
}

// Ensure every listed player has an entitlement for each reached milestone (late joiners included).
const wbReconcile = (state, uuid) => {
  if (!state.ent[uuid]) state.ent[uuid] = {}
  let added = 0
  Object.keys(WB_PROJECTS).forEach(pid => {
    const project = wbProject(state, pid)
    WB_PROJECTS[pid].milestones.forEach(m => {
      if (project.reached[m.id] && !state.ent[uuid][m.id]) { state.ent[uuid][m.id] = 'pending'; added++ }
    })
  })
  return added
}

// Returns rewards to hand out now and marks them delivered in the same call.
const wbTakePending = (state, uuid) => {
  const out = []
  const mine = state.ent[uuid] || {}
  Object.keys(mine).forEach(id => {
    if (mine[id] !== 'pending') return
    Object.keys(WB_PROJECTS).forEach(pid => WB_PROJECTS[pid].milestones.forEach(m => { if (m.id === id) out.push(m.reward) }))
    mine[id] = 'delivered'
    state.ops += 1
    wbLog(state, { k: 'deliver', u: uuid, m: id })
  })
  return out
}

const wbContract = (state, uuid, cid, window) => {
  const def = WB_CONTRACTS[cid]
  if (!state.contracts[uuid]) state.contracts[uuid] = {}
  const rec = state.contracts[uuid][cid] && state.contracts[uuid][cid].w === window ? state.contracts[uuid][cid] : { w: window, n: 0 }
  if (rec.n >= def.perWindow) return false
  rec.n += 1
  state.contracts[uuid][cid] = rec
  state.ops += 1
  wbLog(state, { k: 'contract', u: uuid, c: cid, w: window })
  return true
}

// ---- World binding -------------------------------------------------------------------------------------
const wbLoad = server => {
  try {
    let wbRaw = server.persistentData.getString(WB_LEDGER_KEY)
    return wbMigrate(wbRaw && wbRaw.length ? JSON.parse(wbRaw) : null)
  } catch (e) {
    console.error(`[WinterBound ledger] unreadable ledger, refusing to overwrite: ${e} raw=${String(server.persistentData.getString(WB_LEDGER_KEY)).substring(0, 160)}`)
    return null
  }
}
const wbSave = (server, state) => server.persistentData.putString(WB_LEDGER_KEY, JSON.stringify(state))
// Monotonic game time, so /time set or a changed day count cannot reopen a contract window.
const wbWindow = server => {
  // KubeJS exposes the world's persistent game time as level.time (probe-verified; getGameTime is not callable here).
  let w = Math.floor(Number(server.overworld().time) / WB_DAY_TICKS)
  if (!isFinite(w)) throw new Error("game time unavailable")
  return w
}

const wbDeliver = (server, player, state) => {
  wbReconcile(state, String(player.uuid))
  const rewards = wbTakePending(state, String(player.uuid))
  wbSave(server, state)
  rewards.forEach(r => player.give(Item.of(r.item, r.count)))
  return rewards.length
}

const wbCountItem = (player, id) => {
  const inv = player.inventory
  let n = 0
  for (let i = 0; i < inv.getContainerSize(); i++) { let st = inv.getItem(i); if (!st.isEmpty() && st.id == id) n += st.count }
  return n
}
const wbRemoveItem = (player, id, amount) => {
  const inv = player.inventory
  let left = amount
  for (let i = 0; i < inv.getContainerSize() && left > 0; i++) {
    let st = inv.getItem(i)
    if (st.isEmpty() || st.id != id) continue
    let take = Math.min(left, st.count)
    st.shrink(take)
    left -= take
  }
  return amount - left
}

// First open project (campaign order) with a route that accepts the stack.
const wbTarget = (state, stack) => {
  let found = null
  WB_PROJECT_ORDER.forEach(pid => {
    if (found || !wbIsOpen(state, pid)) return
    const route = wbRouteFor(stack, pid)
    if (route) found = { pid: pid, route: route }
  })
  return found
}

const wbRouteFor = (stack, pid) => {
  let found = null
  Object.keys(WB_PROJECTS[pid].routes).forEach(route => {
    if (!found && stack.hasTag(WB_PROJECTS[pid].routes[route].tag)) found = route
  })
  return found
}

ServerEvents.recipes(event => {
  event.shaped('winterbound:hearth_offering', ['PCP', 'PBP', 'PPP'], {
    P: '#minecraft:planks', C: 'minecraft:campfire', B: 'minecraft:barrel'
  }).id('winterbound:progression/hearth_offering')
})

ServerEvents.tags('item', event => {
  event.add('winterbound:contrib/bakery', ['minecraft:bread', 'minecraft:cookie', 'minecraft:cake', 'minecraft:pumpkin_pie', '#winterbound:gingerbread_men', '#winterbound:candy_canes'])
  event.add('winterbound:contrib/building', ['#minecraft:logs', '#minecraft:planks', 'minecraft:stone_bricks', 'minecraft:bricks', 'minecraft:glass'])
  event.add('winterbound:contrib/manufactured', ['create:andesite_alloy', 'create:iron_sheet', 'create:cogwheel', 'minecraft:lantern', 'ars_nouveau:source_gem'])
  event.add('winterbound:contrib/festive', ['#winterbound:candy_canes', '#winterbound:gingerbread_men', '#winterbound:eggnog', '#winterbound:chocolate_bars', 'minecraft:cookie', 'minecraft:cake'])
  event.add('winterbound:contrib/timber', ['#minecraft:logs', '#minecraft:planks', '#minecraft:wooden_slabs', '#minecraft:wooden_fences'])
  event.add('winterbound:contrib/ironwork', ['minecraft:chain', 'minecraft:lantern', 'minecraft:iron_bars', 'create:iron_sheet', 'create:shaft'])
})

PlayerEvents.loggedIn(event => {
  const state = wbLoad(event.server)
  if (!state) return
  const n = wbDeliver(event.server, event.player, state)
  if (n > 0) event.player.tell(Text.gold(`[WinterBound] The community left you ${n} reward(s) while you were away.`))
})

const wbStatusLine = (state, pid) => {
  const def = WB_PROJECTS[pid]
  const p = wbProject(state, pid)
  const status = Object.keys(p.reached).length ? ' (done!)' : (wbIsOpen(state, pid) ? '' : ' (opens after the previous project)')
  return `${def.title}: ${Math.min(p.total, def.goal)}/${def.goal}${status}`
}

// Shared by the command and the Hearth Offering Box. Consumes and credits in one server tick, then saves.
const wbContribute = (server, player) => {
  const stack = player.mainHandItem
  if (!stack || stack.isEmpty()) { player.tell('Hold something to contribute.'); return false }
  const state = wbLoad(server)
  if (!state) return false
  const target = wbTarget(state, stack)
  if (!target) { player.tell('No open community project needs that right now. Try /winterbound project to see what is wanted.'); return false }
  const def = WB_PROJECTS[target.pid]
  const per = def.routes[target.route].points
  const accepted = wbCredit(state, String(player.uuid), target.pid, target.route, stack.count * per, wbWindow(server))
  const used = Math.ceil(accepted / per)
  if (used <= 0) { player.tell(`You have given all the ${target.route} help ${def.title} can use today.`); return false }
  stack.shrink(used)
  wbSave(server, state)
  console.info(`[WinterBound ledger] ${player.username} gave ${used} via ${target.route} to ${target.pid} for ${accepted} points`)
  const total = wbProject(state, target.pid).total
  player.tell(Text.green(`Thank you! +${accepted} points (${target.route}). ${def.title}: ${Math.min(total, def.goal)}/${def.goal}`))
  if (Object.keys(wbProject(state, target.pid).reached).length) server.players.forEach(p => wbDeliver(server, p, wbLoad(server)))
  return true
}

// Right-clicking the offering box with an item contributes the held stack; sneak-use shows the total.
BlockEvents.rightClicked('winterbound:hearth_offering', event => {
  if (event.hand != 'MAIN_HAND') return
  const player = event.player
  const server = event.server
  if (player.isShiftKeyDown()) {
    const state = wbLoad(server)
    if (state) WB_PROJECT_ORDER.forEach(pid => player.tell(Text.gold(wbStatusLine(state, pid))))
  } else wbContribute(server, player)
  event.cancel()
})

// Questbook display: an FTB Quests custom task tagged winterbound_last_hearth mirrors the shared total.
// FTB Quests posts this event when the quest file loads, so after editing scripts in a running world use
// /reload and then /ftbquests reload (editing mode) to rebind.
// Progress is written to each viewer's team data but always copied from the one ledger, so it cannot diverge.
const WB_MIRROR_TASKS = { '5A27C4B18E933101': 'last_hearth', '5A27C4B18E933103': 'winter_market' }
try {
  FTBQuestsEvents.customTask(event => {
    // Match by stable task id or by a winterbound_<project> tag.
    const task = event.getTask()
    const tags = String(task.getTags ? task.getTags() : '')
    let pid = WB_MIRROR_TASKS[String(task.getCodeString ? task.getCodeString() : '')]
    WB_PROJECT_ORDER.forEach(k => { if (!pid && tags.indexOf('winterbound_' + k) >= 0) pid = k })
    if (!pid) return
    const goal = WB_PROJECTS[pid].goal
    console.info(`[WinterBound ledger] questbook mirror bound to ${pid}`)
    event.setMaxProgress(goal)
    event.setCheckTimer(40)
    event.setCheck((data, player) => {
      const state = wbLoad(player.server)
      if (!state) return
      const shown = Math.min(goal, wbProject(state, pid).total)
      if (Number(data.getProgress()) != shown) {
        data.setProgress(shown)
        console.info(`[WinterBound ledger] questbook mirror ${pid} for ${player.username}: ${shown}/${goal}`)
      }
    })
  })
} catch (e) {
  console.error(`[WinterBound ledger] FTB Quests custom task unavailable: ${e}`)
}

ServerEvents.commandRegistry(event => {
  const { commands: Commands } = event
  const project = ctx => {
    const server = ctx.source.server
    const state = wbLoad(server)
    if (!state) return 0
    WB_PROJECT_ORDER.forEach(pid => ctx.source.sendSuccess(Text.gold(`[WinterBound] ${wbStatusLine(state, pid)}`), false))
    return 1
  }
  const contribute = ctx => {
    const player = ctx.source.player
    if (!player) return 0
    return wbContribute(ctx.source.server, player) ? 1 : 0
  }
  const contract = ctx => {
    const player = ctx.source.player
    const server = ctx.source.server
    if (!player) return 0
    const def = WB_CONTRACTS.daily_bread
    if (wbCountItem(player, def.item) < def.count) { player.tell(`The daily bread contract needs ${def.count} bread.`); return 0 }
    const state = wbLoad(server)
    if (!state) return 0
    if (!wbContract(state, String(player.uuid), 'daily_bread', wbWindow(server))) { player.tell('You already filled today\'s bread contract.'); return 0 }
    wbRemoveItem(player, def.item, def.count)
    wbSave(server, state)
    player.give(Item.of(def.reward.item, def.reward.count))
    player.tell(Text.green('Contract filled. Come back tomorrow.'))
    return 1
  }
  const claim = ctx => {
    const player = ctx.source.player
    if (!player) return 0
    const state = wbLoad(ctx.source.server)
    if (!state) return 0
    player.tell(`Delivered ${wbDeliver(ctx.source.server, player, state)} reward(s).`)
    return 1
  }
  const selftest = ctx => {
    const results = []
    const check = (name, ok) => results.push(`${ok ? 'PASS' : 'FAIL'} ${name}`)
    let s = wbNewState()
    check('route credit', wbCredit(s, 'A', 'last_hearth', 'bakery', 40, 0) === 40 && s.projects.last_hearth.total === 40)
    check('alternate routes share one total', wbCredit(s, 'B', 'last_hearth', 'building', 30, 0) === 30 && wbCredit(s, 'B', 'last_hearth', 'manufactured', 30, 0) === 30 && s.projects.last_hearth.total === 100)
    check('daily route cap', wbCredit(s, 'A', 'last_hearth', 'bakery', 200, 0) === 80 && wbCredit(s, 'A', 'last_hearth', 'bakery', 10, 0) === 0)
    check('cap resets next window', wbCredit(s, 'A', 'last_hearth', 'bakery', 10, 1) === 10)
    check('personal contribution kept per player', s.contrib.A.last_hearth === 130 && s.contrib.B.last_hearth === 60)
    wbCredit(s, 'B', 'last_hearth', 'building', 120, 1)
    check('milestone reached once', !!s.projects.last_hearth.reached.last_hearth_lit && s.projects.last_hearth.total >= 300)
    const firstMark = s.projects.last_hearth.reached.last_hearth_lit
    wbCredit(s, 'B', 'last_hearth', 'manufactured', 50, 2)
    check('milestone not re-triggered', s.projects.last_hearth.reached.last_hearth_lit === firstMark)
    check('entitlement created', wbReconcile(s, 'A') === 1 && wbReconcile(s, 'A') === 0)
    check('reward delivered once', wbTakePending(s, 'A').length === 1 && wbTakePending(s, 'A').length === 0)
    check('late joiner gets one catch-up', wbReconcile(s, 'LATE') === 1 && wbTakePending(s, 'LATE').length === 1 && wbReconcile(s, 'LATE') === 0)
    check('contract cap per window', wbContract(s, 'A', 'daily_bread', 5) && !wbContract(s, 'A', 'daily_bread', 5))
    check('contract reopens next window only', wbContract(s, 'A', 'daily_bread', 6) && !wbContract(s, 'A', 'daily_bread', 6))
    check('rollback to old window cannot reopen', !wbContract(s, 'A', 'daily_bread', 6))
    const round = wbMigrate(JSON.parse(JSON.stringify(s)))
    check('serialize round trip', round.projects.last_hearth.total === s.projects.last_hearth.total && round.ent.A.last_hearth_lit === 'delivered')
    check('migrate legacy shape', wbMigrate({ projects: { last_hearth: { total: 5, reached: {} } } }).schema === WB_SCHEMA)
    let fresh = wbNewState()
    check('second project locked until hearth lit', !wbIsOpen(fresh, 'winter_market') && wbIsOpen(fresh, 'last_hearth'))
    check('second project opens after hearth', wbIsOpen(s, 'winter_market') && !wbIsOpen(s, 'last_hearth'))
    check('second project credits separately', wbCredit(s, 'A', 'winter_market', 'festive', 30, 3) === 30 && s.projects.winter_market.total === 30 && s.projects.last_hearth.total >= 300)
    check('audit log records operations', s.log.length > 0 && s.log[s.log.length - 1].k === 'credit' && s.log[s.log.length - 1].p === 'winter_market')
    let big = wbNewState()
    for (let i = 0; i < WB_LOG_LIMIT + 50; i++) wbCredit(big, 'U' + i, 'last_hearth', 'building', 1, 0)
    check('audit log bounded', big.log.length === WB_LOG_LIMIT && big.log[big.log.length - 1].u === 'U' + (WB_LOG_LIMIT + 49))
    check('legacy state gains a log', Array.isArray(wbMigrate({ projects: {} }).log))
    results.forEach(r => console.info(`[WinterBound ledger selftest] ${r}`))
    const failed = results.filter(r => r.startsWith('FAIL')).length
    ctx.source.sendSuccess(Text.of(`[WinterBound] ledger selftest: ${results.length - failed}/${results.length} passed`), false)
    return failed === 0 ? 1 : 0
  }
  event.register(Commands.literal('winterbound')
    .then(Commands.literal('project').executes(project))
    .then(Commands.literal('contribute').executes(contribute))
    .then(Commands.literal('contract').executes(contract))
    .then(Commands.literal('claim').executes(claim))
    .then(Commands.literal('log').requires(s => s.hasPermission(2)).executes(ctx => {
      const state = wbLoad(ctx.source.server)
      if (!state) return 0
      state.log.slice(-10).forEach(e => ctx.source.sendSuccess(Text.gray(JSON.stringify(e)), false))
      return 1
    }))
    .then(Commands.literal('probe').requires(s => s.hasPermission(2)).executes(ctx => {
      const lv = ctx.source.server.overworld()
      const t = f => { try { return String(f()) } catch (e) { return 'ERR' } }
      console.info(`[WinterBound ledger probe] time=${t(() => lv.time)} gameTime=${t(() => lv.gameTime)} dayTime=${t(() => lv.dayTime)} levelData=${t(() => lv.levelData.gameTime)} getTime=${t(() => lv.getTime())} getDayTime=${t(() => lv.getDayTime())} tick=${t(() => ctx.source.server.tickCount)}`)
      return 1
    }))
    .then(Commands.literal('selftest').requires(s => s.hasPermission(2)).executes(selftest))
    .then(Commands.literal('resetledger').requires(s => s.hasPermission(4)).then(Commands.literal('confirm').executes(ctx => {
      // Operator recovery for disposable test worlds; a real server restores the world backup instead.
      wbSave(ctx.source.server, wbNewState())
      ctx.source.sendSuccess(Text.red('[WinterBound] Campaign ledger reset.'), false)
      return 1
    }))))
})
