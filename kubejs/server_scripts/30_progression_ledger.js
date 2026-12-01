// WinterBound community ledger (original). Reusable logic for the campaign defined in 25_campaign_definitions.js.
// Server-authoritative state lives in KubeJS persistent data, separate from FTB Quests team progress.
// Personal progress stays in FTB Quests (one solo team per player). See docs/PROGRESSION-PROTOTYPE.md.
//
// Player commands:   /winterbound project | contribute | contract | claim
// Operator commands: /winterbound log | selftest (permission 2), resetledger confirm (permission 4)
//
// Design rules (documented in PROGRESSION-PROTOTYPE.md "Ledger rules"):
//  * Only accepted items are consumed, never more than the remaining goal or the player's daily route cap.
//  * Rounding: an item is consumed only if its full value fits the daily cap; the last item toward a goal is
//    consumed even if it overshoots, but the project total is clamped to the goal (excess points are discarded).
//  * Creative and spectator players, fake players and submissions faster than one per 10 ticks are refused.
//  * Rewards are entitlements: pending until the player has free inventory space, then delivered and marked
//    in the same server tick. Ledger and inventories are saved by the same world save; see residual risks.

const WB_LEDGER_KEY = 'winterbound_campaign'
const WB_SCHEMA = 2
const WB_DAY_TICKS = 24000
const WB_LOG_LIMIT = 200
const WB_SUBMIT_COOLDOWN = 10
const wbC = () => global.WB_CAMPAIGN

// ---- Pure logic: plain objects in, plain objects out ------------------------------------------------------
const wbNewState = () => ({ schema: WB_SCHEMA, ops: 0, projects: {}, contrib: {}, ent: {}, contracts: {}, routeDay: {}, accomplished: {}, activities: {}, log: [] })

const wbMigrate = state => {
  if (!state || typeof state !== 'object') return wbNewState()
  ;['projects', 'contrib', 'ent', 'contracts', 'routeDay', 'accomplished', 'activities'].forEach(k => { if (!state[k] || typeof state[k] !== 'object') state[k] = {} })
  if (!Array.isArray(state.log)) state.log = []
  if (!state.ops) state.ops = 0
  if (!state.schema || state.schema < 2) {
    // v1 -> v2: adds accomplishments, activities and the audit log; existing totals and entitlements unchanged.
    state.log.push({ k: 'migrate', from: state.schema || 1, to: 2, op: state.ops })
    state.schema = 2
  }
  return state
}

const wbLog = (state, entry) => {
  entry.op = state.ops
  state.log.push(entry)
  if (state.log.length > WB_LOG_LIMIT) state.log.splice(0, state.log.length - WB_LOG_LIMIT)
}

const wbProject = (state, pid) => {
  if (!state.projects[pid]) state.projects[pid] = { total: 0, reached: {} }
  return state.projects[pid]
}

const wbReached = (state, milestoneId) => {
  let hit = false
  Object.keys(state.projects).forEach(k => { if (state.projects[k].reached && state.projects[k].reached[milestoneId]) hit = true })
  return hit
}

const wbIsUnlocked = (C, state, pid) => {
  const def = C.projects[pid]
  if (!def || def.status !== 'implemented') return false
  return (def.requires || []).every(m => wbReached(state, m))
}
const wbIsOpen = (C, state, pid) => wbIsUnlocked(C, state, pid) && wbProject(state, pid).total < C.projects[pid].goal

// How many items of a stack would be taken, and how many points credited. Does not mutate state.
const wbPlan = (C, state, uuid, pid, route, count, window) => {
  const def = C.projects[pid]
  const r = def.routes[route]
  const rec = state.routeDay[`${uuid}|${pid}|${route}`]
  const usedToday = rec && rec.w === window ? rec.n : 0
  const capLeft = Math.max(0, r.capPerDay - usedToday)
  const goalLeft = Math.max(0, def.goal - wbProject(state, pid).total)
  const byCap = Math.floor(capLeft / r.points)
  const byGoal = Math.ceil(goalLeft / r.points)
  const used = Math.max(0, Math.min(count, byCap, byGoal))
  return { used: used, credited: Math.min(used * r.points, goalLeft), capLeft: capLeft, goalLeft: goalLeft }
}

const wbCheckMilestones = (C, state, pid, window) => {
  const project = wbProject(state, pid)
  ;(C.projects[pid].milestones || []).forEach(m => {
    if (project.total >= m.at && !project.reached[m.id]) { project.reached[m.id] = state.ops; wbLog(state, { k: 'milestone', p: pid, m: m.id, w: window }) }
  })
}

const wbAddPoints = (C, state, uuid, pid, points, window, logEntry) => {
  const project = wbProject(state, pid)
  const room = Math.max(0, C.projects[pid].goal - project.total)
  const add = Math.min(points, room)
  if (add <= 0) return 0
  project.total += add
  if (uuid) {
    if (!state.contrib[uuid]) state.contrib[uuid] = {}
    state.contrib[uuid][pid] = (state.contrib[uuid][pid] || 0) + add
  }
  state.ops += 1
  logEntry.n = add
  wbLog(state, logEntry)
  wbCheckMilestones(C, state, pid, window)
  return add
}

// Apply a material contribution that has already been validated (open project, accepted route).
const wbApply = (C, state, uuid, pid, route, plan, window) => {
  if (plan.used <= 0) return 0
  const key = `${uuid}|${pid}|${route}`
  const rec = state.routeDay[key] && state.routeDay[key].w === window ? state.routeDay[key] : { w: window, n: 0 }
  rec.n += plan.used * C.projects[pid].routes[route].points
  state.routeDay[key] = rec
  return wbAddPoints(C, state, uuid, pid, plan.credited, window, { k: 'credit', u: uuid, p: pid, r: route, w: window })
}

// First open project (campaign order) with a route whose tag test accepts the item.
const wbTarget = (C, state, accepts) => {
  let found = null
  C.projectOrder.forEach(pid => {
    if (found || !wbIsOpen(C, state, pid)) return
    Object.keys(C.projects[pid].routes).forEach(route => { if (!found && accepts(C.projects[pid].routes[route].tag)) found = { pid: pid, route: route } })
  })
  return found
}

// Personal accomplishment: once per player per accomplishment, ever. Credits the first open listed project;
// if none is open the record waits and is applied by wbReconcile when a listed project opens.
const wbAccomplish = (C, state, uuid, accId, window) => {
  const def = C.accomplishments[accId]
  if (!def) return 'unknown'
  if (!state.accomplished[uuid]) state.accomplished[uuid] = {}
  const rec = state.accomplished[uuid][accId]
  if (rec && rec.s === 'applied') return 'duplicate'
  let target = null
  def.projects.forEach(pid => { if (!target && wbIsOpen(C, state, pid)) target = pid })
  if (!target) { state.accomplished[uuid][accId] = { s: 'waiting' }; return 'waiting' }
  const added = wbAddPoints(C, state, uuid, target, def.points, window, { k: 'accomplish', u: uuid, a: accId, p: target, w: window })
  state.accomplished[uuid][accId] = { s: 'applied', p: target, n: added }
  return 'applied'
}

// Community activity (festival, expedition, boss event): once per activity ID for the whole server.
const wbRecordActivity = (C, state, activityId, pid, points, window) => {
  if (state.activities[activityId]) return 'duplicate'
  if (!wbIsOpen(C, state, pid)) return 'closed'
  const added = wbAddPoints(C, state, null, pid, points, window, { k: 'activity', a: activityId, p: pid, w: window })
  state.activities[activityId] = { p: pid, n: added }
  return 'applied'
}

// Create pending entitlements for reached milestones and retry waiting accomplishments.
const wbReconcile = (C, state, uuid, window) => {
  if (!state.ent[uuid]) state.ent[uuid] = {}
  let added = 0
  Object.keys(C.projects).forEach(pid => (C.projects[pid].milestones || []).forEach(m => {
    if (wbReached(state, m.id) && !state.ent[uuid][m.id]) { state.ent[uuid][m.id] = 'pending'; added++ }
  }))
  const mine = state.accomplished[uuid] || {}
  Object.keys(mine).forEach(a => { if (mine[a].s === 'waiting') wbAccomplish(C, state, uuid, a, window) })
  return added
}

const wbRewardFor = (C, milestoneId) => {
  let reward = null
  Object.keys(C.projects).forEach(pid => (C.projects[pid].milestones || []).forEach(m => { if (m.id === milestoneId) reward = m.reward }))
  return reward
}

// Hand out pending rewards while free slots remain; the rest stay pending. Marks happen in the same call.
const wbTakePending = (C, state, uuid, freeSlots) => {
  const out = []
  const mine = state.ent[uuid] || {}
  Object.keys(mine).forEach(id => {
    if (mine[id] !== 'pending' || out.length >= freeSlots) return
    const reward = wbRewardFor(C, id)
    if (!reward) return
    out.push(reward)
    mine[id] = 'delivered'
    state.ops += 1
    wbLog(state, { k: 'deliver', u: uuid, m: id })
  })
  return out
}

const wbContract = (C, state, uuid, cid, window) => {
  const def = C.contracts[cid]
  if (!state.contracts[uuid]) state.contracts[uuid] = {}
  const rec = state.contracts[uuid][cid] && state.contracts[uuid][cid].w === window ? state.contracts[uuid][cid] : { w: window, n: 0 }
  if (rec.n >= def.perWindow) return false
  rec.n += 1
  state.contracts[uuid][cid] = rec
  state.ops += 1
  wbLog(state, { k: 'contract', u: uuid, c: cid, w: window })
  return true
}

// ---- World binding ----------------------------------------------------------------------------------------
const wbLoad = server => {
  try {
    let wbRaw = server.persistentData.getString(WB_LEDGER_KEY)
    return wbMigrate(wbRaw && wbRaw.length ? JSON.parse(wbRaw) : null)
  } catch (e) {
    console.error(`[WinterBound ledger] unreadable ledger, refusing to overwrite: ${e}`)
    return null
  }
}
const wbSave = (server, state) => server.persistentData.putString(WB_LEDGER_KEY, JSON.stringify(state))
const wbWindow = server => {
  // KubeJS exposes persistent game time as level.time (getGameTime is not callable here). Monotonic, so
  // /time set cannot reopen a contract or cap window.
  let w = Math.floor(Number(server.overworld().time) / WB_DAY_TICKS)
  if (!isFinite(w)) throw new Error('game time unavailable')
  return w
}

const wbFreeSlots = player => {
  const inv = player.inventory
  let free = 0
  for (let i = 0; i < 36; i++) if (inv.getItem(i).isEmpty()) free++
  return free
}

const wbDeliver = (server, player, state) => {
  const C = wbC()
  const uuid = String(player.uuid)
  wbReconcile(C, state, uuid, wbWindow(server))
  const rewards = wbTakePending(C, state, uuid, wbFreeSlots(player))
  wbSave(server, state)
  rewards.forEach(r => player.give(Item.of(r.item, r.count)))
  let waiting = 0
  Object.keys(state.ent[uuid] || {}).forEach(id => { if (state.ent[uuid][id] === 'pending') waiting++ })
  if (waiting > 0) player.tell(Text.yellow(`[WinterBound] ${waiting} community reward(s) are waiting. Make space in your inventory and use /winterbound claim.`))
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

const wbLastSubmit = {}
// Refuse creative/spectator players (free items), fake players (automation) and rapid repeats.
const wbEligible = (server, player) => {
  const cls = String(player.getClass().getName())
  if (cls.indexOf('FakePlayer') >= 0) return 'Automated players cannot contribute.'
  let creative = false
  let spectator = false
  try { creative = !!player.isCreative() } catch (e) { try { creative = !!player.abilities.instabuild } catch (e2) { } }
  try { spectator = !!player.isSpectator() } catch (e) { }
  if (creative || spectator) return 'Contributions are only accepted in Survival or Adventure mode.'
  const now = Number(server.tickCount)
  const uuid = String(player.uuid)
  if (wbLastSubmit[uuid] !== undefined && now - wbLastSubmit[uuid] < WB_SUBMIT_COOLDOWN) return 'One offering at a time.'
  wbLastSubmit[uuid] = now
  return null
}

const wbStatusLine = (C, state, pid) => {
  const def = C.projects[pid]
  const p = wbProject(state, pid)
  const status = Object.keys(p.reached).length ? ' (done!)' : (wbIsOpen(C, state, pid) ? '' : ' (not yet open)')
  return `${def.title}: ${Math.min(p.total, def.goal)}/${def.goal}${status}`
}

// Shared by the command and the Hearth Offering Box. Boxes are interchangeable anywhere in the world: every
// box feeds the same server-wide ledger, so a homestead far from spawn can still help.
const wbContribute = (server, player) => {
  const C = wbC()
  const refusal = wbEligible(server, player)
  if (refusal) { player.tell(refusal); return false }
  const stack = player.mainHandItem
  if (!stack || stack.isEmpty()) { player.tell('Hold something to contribute.'); return false }
  const state = wbLoad(server)
  if (!state) return false
  const target = wbTarget(C, state, tag => stack.hasTag(tag))
  if (!target) { player.tell('No open community project needs that right now. Try /winterbound project to see what is wanted.'); return false }
  const window = wbWindow(server)
  const uuid = String(player.uuid)
  const plan = wbPlan(C, state, uuid, target.pid, target.route, stack.count, window)
  const def = C.projects[target.pid]
  if (plan.used <= 0) { player.tell(`You have given all the ${target.route} help ${def.title} can use today.`); return false }
  const credited = wbApply(C, state, uuid, target.pid, target.route, plan, window)
  stack.shrink(plan.used)
  wbSave(server, state)
  console.info(`[WinterBound ledger] ${player.username} gave ${plan.used} via ${target.route} to ${target.pid} for ${credited} points`)
  player.tell(Text.green(`Thank you! +${credited} points (${target.route}). ${wbStatusLine(C, state, target.pid)}`))
  if (wbProject(state, target.pid).total >= def.goal) server.players.forEach(p => wbDeliver(server, p, wbLoad(server)))
  return true
}

PlayerEvents.loggedIn(event => {
  const state = wbLoad(event.server)
  if (!state) return
  const n = wbDeliver(event.server, event.player, state)
  if (n > 0) event.player.tell(Text.gold(`[WinterBound] The community left you ${n} reward(s) while you were away.`))
})

BlockEvents.rightClicked('winterbound:hearth_offering', event => {
  if (event.hand != 'MAIN_HAND') return
  const player = event.player
  const server = event.server
  if (player.isShiftKeyDown()) {
    const state = wbLoad(server)
    if (state) wbC().projectOrder.forEach(pid => player.tell(Text.gold(wbStatusLine(wbC(), state, pid))))
  } else wbContribute(server, player)
  event.cancel()
})

// Questbook mirrors: FTB Quests custom tasks copy each project's total into every viewer's quest progress.
// FTB Quests posts this when the quest file loads; after /reload run /ftbquests reload (editing mode) to rebind.
try {
  FTBQuestsEvents.customTask(event => {
    const C = wbC()
    const task = event.getTask()
    const id = String(task.getCodeString ? task.getCodeString() : '')
    const tags = String(task.getTags ? task.getTags() : '')
    let pid = null
    Object.keys(C.projects).forEach(k => { if (!pid && (C.projects[k].questTask === id || tags.indexOf('winterbound_' + k) >= 0)) pid = k })
    if (!pid) return
    const goal = C.projects[pid].goal
    console.info(`[WinterBound ledger] questbook mirror bound to ${pid}`)
    event.setMaxProgress(goal)
    event.setCheckTimer(40)
    event.setCheck((data, player) => {
      const state = wbLoad(player.server)
      if (!state) return
      const shown = Math.min(goal, wbProject(state, pid).total)
      if (Number(data.getProgress()) != shown) data.setProgress(shown)
    })
  })
} catch (e) {
  console.error(`[WinterBound ledger] FTB Quests custom task unavailable: ${e}`)
}

// Personal accomplishments: completing a listed specialisation milestone quest credits the campaign once.
try {
  FTBQuestsEvents.completed(event => {
    const C = wbC()
    const obj = event.getObject ? event.getObject() : event.object
    const id = String(obj && obj.getCodeString ? obj.getCodeString() : '')
    let accId = null
    Object.keys(C.accomplishments).forEach(a => { if (C.accomplishments[a].quest === id) accId = a })
    if (!accId) return
    const player = event.getPlayer ? event.getPlayer() : event.player
    if (!player) return
    const server = player.server
    const state = wbLoad(server)
    if (!state) return
    const result = wbAccomplish(C, state, String(player.uuid), accId, wbWindow(server))
    wbSave(server, state)
    console.info(`[WinterBound ledger] accomplishment ${accId} for ${player.username}: ${result}`)
    if (result === 'applied') player.tell(Text.gold(`[WinterBound] ${C.accomplishments[accId].label}: your achievement helps the whole settlement.`))
  })
} catch (e) {
  console.error(`[WinterBound ledger] FTB Quests completion hook unavailable: ${e}`)
}

ServerEvents.recipes(event => {
  event.shaped('winterbound:hearth_offering', ['PCP', 'PBP', 'PPP'], {
    P: '#minecraft:planks', C: 'minecraft:campfire', B: 'minecraft:barrel'
  }).id('winterbound:progression/hearth_offering')
})

// ---- Logic self-tests (operator command; isolated in-memory campaign and state) ---------------------------
const wbSelfTest = () => {
  const results = []
  const check = (name, ok) => results.push(`${ok ? 'PASS' : 'FAIL'} ${name}`)
  const C = {
    projectOrder: ['a', 'b'],
    projects: {
      a: { status: 'implemented', requires: [], goal: 300, routes: { food: { tag: 'f', points: 2, capPerDay: 120 }, wood: { tag: 'w', points: 1, capPerDay: 120 }, part: { tag: 'p', points: 3, capPerDay: 120 } }, milestones: [{ id: 'a_done', at: 300, reward: { item: 'x', count: 1 } }] },
      b: { status: 'implemented', requires: ['a_done'], goal: 100, routes: { food: { tag: 'f', points: 3, capPerDay: 150 } }, milestones: [{ id: 'b_done', at: 100, reward: { item: 'y', count: 1 } }] },
      c: { status: 'future', requires: [], goal: 10, routes: {}, milestones: [] }
    },
    accomplishments: { acc: { quest: 'Q', label: 'L', points: 25, projects: ['b'] } },
    contracts: { daily: { item: 'z', count: 1, perWindow: 1, reward: { item: 'r', count: 1 } } }
  }
  const give = (s, u, pid, route, count, w) => wbApply(C, s, u, pid, route, wbPlan(C, s, u, pid, route, count, w), w)
  let s = wbNewState()
  check('route credit', give(s, 'A', 'a', 'food', 20, 0) === 40 && s.projects.a.total === 40)
  check('alternate routes share one total', give(s, 'B', 'a', 'wood', 30, 0) === 30 && give(s, 'B', 'a', 'part', 10, 0) === 30 && s.projects.a.total === 100)
  check('daily route cap', give(s, 'A', 'a', 'food', 100, 0) === 80 && give(s, 'A', 'a', 'food', 5, 0) === 0)
  check('cap resets next window', give(s, 'A', 'a', 'food', 5, 1) === 10)
  check('personal contribution separate from total', s.contrib.A.a === 130 && s.contrib.B.a === 60 && s.projects.a.total === 190)
  let p = wbPlan(C, s, 'C', 'a', 'part', 64, 1)
  check('plan consumes only what the goal needs', p.used === 37 && p.credited === 110)
  check('plan honours daily cap first', wbPlan(C, s, 'C', 'a', 'wood', 500, 1).used === 110)
  check('total clamped to goal', wbApply(C, s, 'C', 'a', 'part', p, 1) === 110 && s.projects.a.total === 300)
  check('milestone reached once', !!s.projects.a.reached.a_done)
  check('closed project refuses plans', !wbIsOpen(C, s, 'a') && wbTarget(C, s, t => t === 'w') === null)
  check('locked project refuses until prerequisite', !wbIsOpen(C, wbNewState(), 'b') && wbIsOpen(C, s, 'b'))
  check('future project never opens', !wbIsOpen(C, s, 'c'))
  check('target picks first open accepting project', JSON.stringify(wbTarget(C, s, t => t === 'f')) === '{"pid":"b","route":"food"}')
  check('rejects items no route accepts', wbTarget(C, s, t => t === 'nothing') === null)
  let s2 = wbNewState()
  s2.routeDay['D|a|part'] = { w: 0, n: 119 }
  check('cap smaller than one item consumes nothing', wbPlan(C, s2, 'D', 'a', 'part', 5, 0).used === 0 && wbPlan(C, s2, 'D', 'a', 'part', 5, 1).used === 5)
  check('entitlement created once', wbReconcile(C, s, 'A', 2) === 1 && wbReconcile(C, s, 'A', 2) === 0)
  check('no free slot keeps reward pending', wbTakePending(C, s, 'A', 0).length === 0 && s.ent.A.a_done === 'pending')
  check('reward delivered once with space', wbTakePending(C, s, 'A', 5).length === 1 && wbTakePending(C, s, 'A', 5).length === 0)
  check('late joiner gets one catch-up', wbReconcile(C, s, 'LATE', 2) === 1 && wbTakePending(C, s, 'LATE', 9).length === 1 && wbReconcile(C, s, 'LATE', 2) === 0)
  let s3 = wbNewState()
  check('accomplishment waits while project locked', wbAccomplish(C, s3, 'A', 'acc', 0) === 'waiting')
  give(s3, 'A', 'a', 'food', 60, 0); give(s3, 'B', 'a', 'food', 60, 0); give(s3, 'C', 'a', 'food', 30, 0)
  check('waiting accomplishment applies when project opens', wbIsOpen(C, s3, 'b') && wbReconcile(C, s3, 'A', 1) >= 0 && s3.accomplished.A.acc.s === 'applied' && s3.projects.b.total === 25)
  check('accomplishment credits once per player', wbAccomplish(C, s3, 'A', 'acc', 1) === 'duplicate' && s3.projects.b.total === 25)
  check('another player may earn the same accomplishment', wbAccomplish(C, s3, 'B', 'acc', 1) === 'applied' && s3.projects.b.total === 50)
  check('activity applies once server-wide', wbRecordActivity(C, s3, 'festival_1', 'b', 30, 1) === 'applied' && wbRecordActivity(C, s3, 'festival_1', 'b', 30, 1) === 'duplicate' && s3.projects.b.total === 80)
  check('activity clamped to goal', wbRecordActivity(C, s3, 'boss_1', 'b', 999, 1) === 'applied' && s3.projects.b.total === 100)
  check('activity refused on closed project', wbRecordActivity(C, s3, 'late', 'b', 5, 1) === 'closed')
  check('contract cap per window', wbContract(C, s, 'A', 'daily', 5) && !wbContract(C, s, 'A', 'daily', 5))
  check('contract reopens next window only', wbContract(C, s, 'A', 'daily', 6) && !wbContract(C, s, 'A', 'daily', 6))
  const round = wbMigrate(JSON.parse(JSON.stringify(s)))
  check('serialize round trip', round.projects.a.total === s.projects.a.total && round.ent.A.a_done === 'delivered')
  const v1 = wbMigrate({ schema: 1, ops: 7, projects: { a: { total: 5, reached: {} } }, ent: { A: { a_done: 'pending' } } })
  check('migrate v1 to v2 keeps data', v1.schema === 2 && v1.projects.a.total === 5 && v1.ent.A.a_done === 'pending' && !!v1.accomplished && !!v1.activities && v1.log[0].k === 'migrate')
  check('migrate missing schema', wbMigrate({ projects: {} }).schema === 2)
  let big = wbNewState()
  for (let i = 0; i < WB_LOG_LIMIT + 50; i++) give(big, 'U' + i, 'a', 'wood', 1, 0)
  check('audit log bounded', big.log.length === WB_LOG_LIMIT)
  const R = wbC()
  let ok = true
  R.projectOrder.forEach(pid => { const d = R.projects[pid]; if (!d || d.status !== 'implemented' || !d.questTask || !(d.milestones || []).length) ok = false; (d.milestones || []).forEach(m => { if (m.at > d.goal) ok = false }) })
  Object.keys(R.accomplishments).forEach(a => R.accomplishments[a].projects.forEach(pid => { if (!R.projects[pid]) ok = false }))
  check('campaign definitions consistent', ok)
  return results
}

ServerEvents.commandRegistry(event => {
  const { commands: Commands } = event
  event.register(Commands.literal('winterbound')
    .then(Commands.literal('project').executes(ctx => {
      const state = wbLoad(ctx.source.server)
      if (!state) return 0
      wbC().projectOrder.forEach(pid => ctx.source.sendSuccess(Text.gold(`[WinterBound] ${wbStatusLine(wbC(), state, pid)}`), false))
      return 1
    }))
    .then(Commands.literal('contribute').executes(ctx => {
      const player = ctx.source.player
      return player && wbContribute(ctx.source.server, player) ? 1 : 0
    }))
    .then(Commands.literal('contract').executes(ctx => {
      const player = ctx.source.player
      const server = ctx.source.server
      if (!player) return 0
      const refusal = wbEligible(server, player)
      if (refusal) { player.tell(refusal); return 0 }
      const def = wbC().contracts.daily_bread
      if (wbCountItem(player, def.item) < def.count) { player.tell(`The daily bread contract needs ${def.count} bread.`); return 0 }
      const state = wbLoad(server)
      if (!state) return 0
      if (!wbContract(wbC(), state, String(player.uuid), 'daily_bread', wbWindow(server))) { player.tell('You already filled today\'s bread contract.'); return 0 }
      wbRemoveItem(player, def.item, def.count)
      wbSave(server, state)
      player.give(Item.of(def.reward.item, def.reward.count))
      player.tell(Text.green('Contract filled. Come back tomorrow.'))
      return 1
    }))
    .then(Commands.literal('claim').executes(ctx => {
      const player = ctx.source.player
      if (!player) return 0
      const state = wbLoad(ctx.source.server)
      if (!state) return 0
      player.tell(`Delivered ${wbDeliver(ctx.source.server, player, state)} reward(s).`)
      return 1
    }))
    .then(Commands.literal('log').requires(s => s.hasPermission(2)).executes(ctx => {
      const state = wbLoad(ctx.source.server)
      if (!state) return 0
      state.log.slice(-10).forEach(e => ctx.source.sendSuccess(Text.gray(JSON.stringify(e)), false))
      return 1
    }))
    .then(Commands.literal('selftest').requires(s => s.hasPermission(2)).executes(ctx => {
      const results = wbSelfTest()
      results.forEach(r => console.info(`[WinterBound ledger selftest] ${r}`))
      const failed = results.filter(r => r.startsWith('FAIL')).length
      ctx.source.sendSuccess(Text.of(`[WinterBound] ledger selftest: ${results.length - failed}/${results.length} passed`), false)
      return failed === 0 ? 1 : 0
    }))
    .then(Commands.literal('resetledger').requires(s => s.hasPermission(4)).then(Commands.literal('confirm').executes(ctx => {
      // Developer recovery for disposable worlds only; a real server restores its world backup instead.
      wbSave(ctx.source.server, wbNewState())
      ctx.source.sendSuccess(Text.red('[WinterBound] Campaign ledger reset.'), false)
      return 1
    }))))
})
