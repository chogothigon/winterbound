// WinterBound community ledger (original). Reusable logic for the campaign defined in 25_campaign_definitions.js.
// Server-authoritative state lives in KubeJS persistent data, separate from FTB Quests team progress.
// Personal progress stays in FTB Quests (one solo team per player). See docs/PROGRESSION-PROTOTYPE.md.
//
// Player commands:   /winterbound project | contribute | contract | claim | fragments | scale
// Host/operator:     /winterbound scale <profile> (campaign size, stored in the ledger)
// Operator commands: /winterbound log | selftest (permission 2), resetledger confirm (permission 4)
//
// Design rules (documented in PROGRESSION-PROTOTYPE.md "Ledger rules"):
//  * Only accepted items are consumed, never more than the remaining goal or the route's share of it. There is no
//    per-player daily allowance (removed in RC3); old routeDay records are kept in saves but no longer read.
//  * Rounding: an item is consumed only if its full value fits the route's remaining share; the last item toward a
//    goal is consumed even if it overshoots, but the project total is clamped to the goal (excess points are discarded).
//  * Bulk offers (RC3) take only identical stacks (same item, same NBT) from the 36 main inventory slots: never
//    armour, the off hand, other variants or the contents of backpacks.
//  * Creative and spectator players, fake players and submissions faster than one per 10 ticks are refused.
//  * Rewards are entitlements: pending until the player has free inventory space, then delivered and marked
//    in the same server tick. Ledger and inventories are saved by the same world save; see residual risks.
//  * 0.9.0: items are worth their effort value (26_contribution_values.js), each route may supply at most
//    maxShare of a project's goal, and goals follow the world's campaign profile. A project whose final milestone
//    was reached stays complete under any later profile; reached milestones are never undone.

const WB_LEDGER_KEY = 'winterbound_campaign'
const WB_SCHEMA = 4
const WB_DAY_TICKS = 24000
const WB_LOG_LIMIT = 200
const WB_SUBMIT_COOLDOWN = 10
const wbC = () => {
  const c = global.WB_CAMPAIGN
  if (c && !c.values && global.WB_VALUES) c.values = global.WB_VALUES
  return c
}

// ---- Pure logic: plain objects in, plain objects out ------------------------------------------------------
const wbDefaultProfile = () => { try { return (global.WB_CAMPAIGN && global.WB_CAMPAIGN.defaultProfile) || 'standard' } catch (e) { return 'standard' } }
const wbNewState = () => ({ schema: WB_SCHEMA, ops: 0, projects: {}, contrib: {}, ent: {}, seen: {}, shared: {}, contracts: {}, routeDay: {}, accomplished: {}, activities: {}, fragments: {}, flags: { profile: wbDefaultProfile() }, log: [] })

// ---- Campaign scale (0.9.0) -------------------------------------------------------------------------------
// Goals and milestone thresholds derive from the stored profile. Without profiles (old or test campaigns) the
// definitions are used unchanged.
const wbProfileScale = (C, state) => {
  const id = state && state.flags && state.flags.profile
  const prof = C.profiles && C.profiles[id]
  return prof && prof.scale > 0 ? prof.scale : 1
}
const wbGoal = (C, state, pid) => {
  const def = C.projects[pid]
  if (def.goalByProfile && state.flags && def.goalByProfile[state.flags.profile] > 0) return def.goalByProfile[state.flags.profile]
  if (def.kind === 'event' || def.kind === 'fragments' || !C.profiles) return def.goal
  return Math.max(1, Math.round(def.goal * wbProfileScale(C, state) / 50) * 50)
}
const wbAt = (C, state, pid, m) => {
  const def = C.projects[pid]
  if (m.at >= def.goal) return wbGoal(C, state, pid)
  return Math.max(1, Math.round(m.at * wbGoal(C, state, pid) / def.goal))
}
// Complete: the goal is met, or the final milestone was reached under an earlier profile.
const wbComplete = (C, state, pid) => {
  const def = C.projects[pid]
  const p = wbProject(state, pid)
  if (p.total >= wbGoal(C, state, pid)) return true
  const ms = def.milestones || []
  return ms.length > 0 && !!p.reached[ms[ms.length - 1].id]
}
// Effort value of one item for a route: exact item, first matching value tag, else the route's fallback points.
const wbItemValue = (C, route, itemId, hasTag) => {
  const V = C.values
  if (V && V.items && V.items[itemId] > 0) return V.items[itemId]
  if (V && V.tags && hasTag) for (let i = 0; i < V.tags.length; i++) if (hasTag(V.tags[i][0].substring(1))) return V.tags[i][1]
  return route.points > 0 ? route.points : 1
}

const wbMigrate = state => {
  if (!state || typeof state !== 'object') return wbNewState()
  if (state.schema > WB_SCHEMA) throw new Error('Ledger schema is newer than this build')
  ;['projects', 'contrib', 'ent', 'contracts', 'routeDay', 'accomplished', 'activities', 'fragments', 'flags', 'seen', 'shared'].forEach(k => { if (!state[k] || typeof state[k] !== 'object') state[k] = {} })
  if (!Array.isArray(state.log)) state.log = []
  if (!state.ops) state.ops = 0
  if (!state.schema || state.schema < 2) {
    // v1 -> v2: adds accomplishments, activities and the audit log; existing totals and entitlements unchanged.
    state.log.push({ k: 'migrate', from: state.schema || 1, to: 2, op: state.ops })
    state.schema = 2
  }
  if (state.schema < 3) {
    // Old waiting accomplishments did not record production eligibility. Preserve them for review,
    // rather than turning an old creative/editor completion into new community credit.
    Object.keys(state.accomplished).forEach(u => Object.keys(state.accomplished[u]).forEach(a => {
      if (state.accomplished[u][a].s === 'waiting') state.accomplished[u][a].s = 'review'
    }))
    state.schema = 3
    wbLog(state, { k: 'migrate', to: 3 })
  }
  if (state.schema < 4) {
    // v3 -> v4: campaign profiles. An existing world keeps Standard goals until its host chooses otherwise.
    state.schema = 4
    wbLog(state, { k: 'migrate', to: 4 })
  }
  if (!state.flags.profile) state.flags.profile = wbDefaultProfile()
  return state
}

const wbLog = (state, entry) => {
  entry.op = state.ops
  state.log.push(entry)
  if (state.log.length > WB_LOG_LIMIT) state.log.splice(0, state.log.length - WB_LOG_LIMIT)
}

const wbProject = (state, pid) => {
  if (!state.projects[pid]) state.projects[pid] = { total: 0, reached: {} }
  if (!state.projects[pid].routes) state.projects[pid].routes = {}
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
  // An act in 'preview' stays closed unless this world explicitly opted in (operator command); 'open' or absent is normal.
  const gate = C.actGates ? C.actGates[def.act] : null
  if (gate === 'preview' && !(state.flags && state.flags['preview:' + def.act])) return false
  return (def.requires || []).every(m => wbReached(state, m))
}
const wbIsOpen = (C, state, pid) => wbIsUnlocked(C, state, pid) && !wbComplete(C, state, pid)

// How many items of a stack would be taken, and how many points credited. Does not mutate state.
// value: effort points per item (wbItemValue); omitted means the route's fallback points.
const wbPlan = (C, state, uuid, pid, route, count, window, value) => {
  const def = C.projects[pid]
  const r = def.routes[route]
  const v = value > 0 ? value : (r.points > 0 ? r.points : 1)
  const goal = wbGoal(C, state, pid)
  const project = wbProject(state, pid)
  const goalLeft = Math.max(0, goal - project.total)
  // A route's share of the goal is bounded, so one commodity cannot finish a project on its own.
  const shareLeft = r.maxShare > 0 ? Math.max(0, Math.floor(r.maxShare * goal) - (project.routes[route] || 0)) : goalLeft
  const byShare = r.maxShare > 0 ? Math.floor(shareLeft / v) : Infinity
  const byGoal = Math.ceil(goalLeft / v)
  const used = Math.max(0, Math.min(count, byGoal, byShare))
  return { used: used, credited: Math.min(used * v, goalLeft), goalLeft: goalLeft, shareLeft: shareLeft, value: v }
}

const wbCheckMilestones = (C, state, pid, window) => {
  const project = wbProject(state, pid)
  let reachedNow = []
  ;(C.projects[pid].milestones || []).forEach(m => {
    if (project.total >= wbAt(C, state, pid, m) && !project.reached[m.id]) { project.reached[m.id] = state.ops; wbLog(state, { k: 'milestone', p: pid, m: m.id, w: window }); reachedNow.push(m.id) }
  })
  if (reachedNow.length) wbSnapDelivery(C, state, pid)
  // A milestone may itself be a Star Fragment source, and may open the fragment project for waiting echoes.
  reachedNow.forEach(mid => Object.keys(C.fragmentSources || {}).forEach(fid => { if (C.fragmentSources[fid].milestone === mid) wbRecordFragment(C, state, fid, null, '', window) }))
  if (reachedNow.length) wbApplyFragments(C, state, window)
}

// ---- Star Fragments (0.5.0) -------------------------------------------------------------------------------
// Each source yields one fragment once per world. A fragment found before the fragment project opens is an
// "echo": recorded with its finder and applied, in discovery order, when the project opens. Never offered as items.
const wbFragmentProject = C => { let found = null; Object.keys(C.projects).forEach(pid => { if (!found && C.projects[pid].kind === 'fragments') found = pid }); return found }
const wbRecordFragment = (C, state, fid, uuid, name, window) => {
  if (!C.fragmentSources || !C.fragmentSources[fid]) return 'unknown'
  if (state.fragments[fid]) return 'duplicate'
  state.ops += 1
  state.fragments[fid] = { s: 'waiting', u: uuid || null, n: String(name || ''), op: state.ops }
  wbLog(state, { k: 'fragment-found', f: fid, u: uuid || null, w: window })
  wbApplyFragments(C, state, window)
  return state.fragments[fid].s
}
const wbApplyFragments = (C, state, window) => {
  const pid = wbFragmentProject(C)
  if (!pid) return 0
  let applied = 0
  const waiting = Object.keys(state.fragments).filter(fid => state.fragments[fid].s === 'waiting').sort((a, b) => state.fragments[a].op - state.fragments[b].op || (a < b ? -1 : 1))
  waiting.forEach(fid => {
    if (!wbIsOpen(C, state, pid)) return
    const rec = state.fragments[fid]
    rec.s = 'applied'
    rec.w = window
    wbAddPoints(C, state, null, pid, 1, window, { k: 'fragment', f: fid, w: window })
    if (rec.u && C.fragmentReward) {
      if (!state.ent[rec.u]) state.ent[rec.u] = {}
      let eid = 'fragment:' + fid
      if (!state.ent[rec.u][eid]) state.ent[rec.u][eid] = { s: 'pending', source: 'fragment', reward: { item: C.fragmentReward.item, count: C.fragmentReward.count } }
    }
    applied++
  })
  return applied
}

// ---- Event projects (0.6.0) -------------------------------------------------------------------------------
// An event project (kind 'event') has no routes; its controller records one victory, which reaches its milestone.
const wbRecordEventVictory = (C, state, pid, window) => {
  const def = C.projects[pid]
  if (!def || def.kind !== 'event') return 'unknown'
  if (wbComplete(C, state, pid)) return 'duplicate'
  if (!wbIsOpen(C, state, pid)) return 'closed'
  wbAddPoints(C, state, null, pid, wbGoal(C, state, pid), window, { k: 'event', p: pid, w: window })
  return 'applied'
}
// Personal keyed reward: one entitlement per player per stable key, ever (e.g. night:medal, night:victory:story).
const wbGrantKeyed = (state, uuid, key, reward, source) => {
  if (!uuid || !key || !reward || !(reward.count > 0)) return 'invalid'
  if (!state.ent[uuid]) state.ent[uuid] = {}
  if (state.ent[uuid][key]) return 'duplicate'
  state.ent[uuid][key] = { s: 'pending', source: source || 'event', reward: { item: reward.item, count: reward.count } }
  state.ops += 1
  wbLog(state, { k: 'keyed', u: uuid, key: key })
  return 'granted'
}
// Unique fragments recorded after the goal was reached (kept as waiting): a bounded Star Ward bonus in 0.6.0.
const wbExtraFragments = (C, state) => {
  const pid = wbFragmentProject(C)
  if (!pid || wbProject(state, pid).total < wbGoal(C, state, pid)) return 0
  return Object.keys(state.fragments).filter(fid => state.fragments[fid].s === 'waiting').length
}

// ---- Frost Tokens (0.5.0) ---------------------------------------------------------------------------------
// One entitlement per player per token source, ever. Keyed by UUID in the world ledger, so FTB quest resets,
// team changes or repeated completion events cannot issue a second token.
const wbGrantToken = (C, state, uuid, tid) => {
  const def = C.frostTokens && C.frostTokens[tid]
  if (!def || !uuid) return 'unknown'
  if (!state.ent[uuid]) state.ent[uuid] = {}
  const eid = 'frost:' + tid
  if (state.ent[uuid][eid]) return 'duplicate'
  state.ent[uuid][eid] = { s: 'pending', source: 'token', reward: { item: C.frostTokenItem, count: def.count } }
  state.ops += 1
  wbLog(state, { k: 'token', u: uuid, t: tid })
  return 'granted'
}

const wbAddPoints = (C, state, uuid, pid, points, window, logEntry) => {
  const project = wbProject(state, pid)
  const room = Math.max(0, wbGoal(C, state, pid) - project.total)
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
  const added = wbAddPoints(C, state, uuid, pid, plan.credited, window, { k: 'credit', u: uuid, p: pid, r: route, w: window })
  const project = wbProject(state, pid)
  project.routes[route] = (project.routes[route] || 0) + added
  return added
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

// Never silently redirect an explicit selection. Automatic offers may choose only one eligible
// project; multiple matches require a named selection. A route whose share is full does not hide other choices.
const wbOfferPlan = (C, state, uuid, accepts, count, window, selected, itemId) => {
  const choices = []
  C.projectOrder.forEach(pid => {
    if (selected && selected !== pid) return
    const def = C.projects[pid]
    Object.keys(def.routes).forEach(route => {
      if (!accepts(def.routes[route].tag)) return
      const open = wbIsOpen(C, state, pid)
      const r = def.routes[route]
      const plan = wbPlan(C, state, uuid, pid, route, count, window, itemId ? wbItemValue(C, r, itemId, accepts) : 0)
      choices.push({ pid: pid, route: route, plan: plan, reason: !open ? 'locked or complete' : plan.used > 0 ? 'accepts your items' : 'has all it can use of this kind; try another kind of help' })
    })
  })
  const eligible = choices.filter(x => x.reason === 'accepts your items')
  const projects = []
  eligible.forEach(x => { if (projects.indexOf(x.pid) < 0) projects.push(x.pid) })
  return { target: projects.length === 1 ? eligible[0] : null, choices: choices, ambiguous: projects.length > 1 }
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
  if (!target) { state.accomplished[uuid][accId] = { s: 'waiting', eligible: true }; return 'waiting' }
  const points = C.profiles ? Math.max(1, Math.round(def.points * wbProfileScale(C, state))) : def.points
  const added = wbAddPoints(C, state, uuid, target, points, window, { k: 'accomplish', u: uuid, a: accId, p: target, w: window })
  state.accomplished[uuid][accId] = { s: 'applied', p: target, n: added }
  return 'applied'
}

// Community activity (festival, expedition, boss event): once per activity ID for the whole server.
const wbRecordActivity = (C, state, activityId, pid, points, window) => {
  const def = C.activities && C.activities[activityId]
  if (!def || def.project !== pid || def.points !== points) return 'unknown'
  if (state.activities[activityId]) return 'duplicate'
  if (!wbIsOpen(C, state, pid)) return 'closed'
  const added = wbAddPoints(C, state, null, pid, points, window, { k: 'activity', a: activityId, p: pid, w: window })
  state.activities[activityId] = { p: pid, n: added }
  return 'applied'
}

// Host decision: change the campaign profile. Totals, reached milestones and entitlements are kept; milestones
// whose new threshold is already met are reached now; nothing is ever un-reached or reissued.
const wbSetProfile = (C, state, profile, window) => {
  if (!C.profiles || !C.profiles[profile]) return 'unknown'
  if (state.flags.profile === profile) return 'unchanged'
  const from = state.flags.profile
  state.flags.profile = profile
  state.ops += 1
  wbLog(state, { k: 'profile', from: from, to: profile, w: window })
  C.projectOrder.forEach(pid => { if (wbIsUnlocked(C, state, pid)) wbCheckMilestones(C, state, pid, window) })
  return 'changed'
}

// ---- Construction deliveries and personal gifts (0.10) ---------------------------------------------------------
// When a player was first seen by the ledger (an op number). A player with any earlier record counts as present
// from the start, so an update never turns existing settlers into late joiners.
const wbSeen = (state, uuid) => {
  if (state.seen[uuid] === undefined) {
    let known = (state.contrib[uuid] && Object.keys(state.contrib[uuid]).length) || (state.ent[uuid] && Object.keys(state.ent[uuid]).length)
    state.seen[uuid] = known ? 0 : state.ops
  }
  return state.seen[uuid]
}
// The op at which a project's final milestone was reached, or -1.
const wbDoneOp = (C, state, pid) => {
  const ms = C.projects[pid].milestones || []
  if (!ms.length) return -1
  const at = wbProject(state, pid).reached[ms[ms.length - 1].id]
  return at === undefined || at === null || at === false ? -1 : (typeof at === 'number' ? at : 0)
}
const wbTotalGiven = (state, uuid) => { let t = 0; const mine = state.contrib[uuid] || {}; Object.keys(mine).forEach(p => { t += mine[p] }); return t }
// Gift rule: give giftMinPoints to the finished project; or arrive after it finished and give that much to any project.
const wbGiftEligible = (C, state, uuid, pid) => {
  const def = C.projects[pid]
  if (!def || !def.gift || !wbComplete(C, state, pid)) return false
  const min = C.giftMinPoints > 0 ? C.giftMinPoints : 24
  if (((state.contrib[uuid] || {})[pid] || 0) >= min) return true
  const done = wbDoneOp(C, state, pid)
  return done >= 0 && wbSeen(state, uuid) > done && wbTotalGiven(state, uuid) >= min
}
const wbGrantGifts = (C, state, uuid) => {
  let added = 0
  Object.keys(C.projects).forEach(pid => {
    if (!wbGiftEligible(C, state, uuid, pid)) return
    C.projects[pid].gift.rewards.forEach(r => {
      const key = `gift:${pid}:${r.key}`
      if (state.ent[uuid][key]) return
      state.ent[uuid][key] = { s: 'pending', source: 'gift', reward: { item: r.item, count: r.count, nbt: r.nbt || null } }
      state.ops += 1
      wbLog(state, { k: 'gift', u: uuid, m: key })
      added++
    })
  })
  return added
}
const wbHasGift = (state, uuid, pid) => Object.keys(state.ent[uuid] || {}).some(k => k.indexOf(`gift:${pid}:`) === 0)
// Shared delivery: once per world, after the project is finished. Counts follow the campaign profile, at least one each.
const wbDeliveryItems = (C, state, pid) => {
  const def = C.projects[pid]
  if (!def || !def.delivery) return []
  const scale = wbProfileScale(C, state)
  return def.delivery.items.map(e => ({ item: e[0], count: Math.max(1, Math.round(e[1] * scale)) }))
}
// RC3: the delivery is snapshotted (items and counts) when the project finishes, so a later profile or definition change
// never alters what is owed. state.shared[pid] = { s: 'ready' | 'collecting' | 'collected', items: [[id, count]],
// left: [count], profile, op, pending: { u, take: [count], op } }. A project finished before RC3 is snapshotted on the next
// login reconcile or collection. Records from 0.10 without items ({ s: 'collected' } or { s: 'collecting' }) keep their meaning.
const wbSnapDelivery = (C, state, pid) => {
  const def = C.projects[pid]
  if (!def || !def.delivery || state.shared[pid] || !wbComplete(C, state, pid)) return state.shared[pid] || null
  const items = wbDeliveryItems(C, state, pid)
  state.shared[pid] = { s: 'ready', items: items.map(e => [e.item, e.count]), left: items.map(e => e.count), profile: state.flags.profile, op: state.ops }
  state.ops += 1
  wbLog(state, { k: 'delivery-ready', p: pid })
  return state.shared[pid]
}
// What is still owed: [{ item, count, total }]. Before the snapshot exists this previews the current profile's counts.
const wbDeliveryRemaining = (C, state, pid) => {
  const rec = state.shared[pid]
  if (rec && rec.items) return rec.items.map((e, i) => ({ item: e[0], count: rec.left[i], total: e[1] }))
  if (rec && rec.s === 'collected') return []
  return wbDeliveryItems(C, state, pid).map(e => ({ item: e.item, count: e.count, total: e.count }))
}
const wbDeliveryState = (C, state, pid) => {
  const def = C.projects[pid]
  if (!def || !def.delivery) return 'none'
  const rec = state.shared[pid]
  if (rec && rec.s === 'collected') return 'collected'
  // A collection that started but never finished (server stopped or a container failed mid-transfer). Never reissued
  // automatically: the host checks the chest and either confirms it or reissues it (32_commission.js recover).
  if (rec && rec.s === 'collecting') return 'interrupted'
  if (rec && rec.items) return rec.left.some(n => n > 0) ? (rec.left.some((n, i) => n < rec.items[i][1]) ? 'partial' : 'ready') : 'collected'
  return wbComplete(C, state, pid) ? 'ready' : 'waiting'
}
// Anyone who helped the project may collect it, or the host. Returns a refusal reason or null.
const wbCollectRefusal = (C, state, uuid, pid, isHost) => {
  const st = wbDeliveryState(C, state, pid)
  if (st === 'none') return 'none'
  if (st === 'collected') return 'collected'
  if (st === 'waiting') return 'waiting'
  if (st === 'interrupted') return 'interrupted'
  if (!isHost && !(((state.contrib[uuid] || {})[pid] || 0) > 0)) return 'helpers'
  return null
}
// Journal one trip before any item moves: take[i] items of snapshot entry i. Refuses a trip larger than what is left.
const wbBeginCollect = (C, state, pid, uuid, take) => {
  const rec = wbSnapDelivery(C, state, pid)
  if (!rec || !rec.items || rec.s !== 'ready' || !Array.isArray(take) || take.length !== rec.items.length) return false
  if (take.some((n, i) => !(n >= 0) || n > rec.left[i]) || !take.some(n => n > 0)) return false
  rec.s = 'collecting'
  rec.pending = { u: uuid, take: take.slice(), op: state.ops }
  state.ops += 1
  wbLog(state, { k: 'collect-start', u: uuid, p: pid })
  return true
}
// Close a trip with what actually went into the chests (never more than was journalled). Returns 'collected' or 'partial'.
const wbFinishCollect = (state, pid, uuid, moved) => {
  const rec = state.shared[pid]
  if (!rec || rec.s !== 'collecting' || !rec.pending || !rec.items) return null
  rec.items.forEach((e, i) => { rec.left[i] = Math.max(0, rec.left[i] - Math.max(0, Math.min(rec.pending.take[i], moved[i] || 0))) })
  delete rec.pending
  rec.s = rec.left.some(n => n > 0) ? 'ready' : 'collected'
  rec.u = uuid
  state.ops += 1
  wbLog(state, { k: rec.s === 'collected' ? 'collect' : 'collect-part', u: uuid, p: pid })
  return rec.s === 'collected' ? 'collected' : 'partial'
}
// Host decision on an interrupted trip: 'confirm' counts the journalled trip as delivered, 'reissue' leaves it owed.
// A 0.10 record without items: 'confirm' keeps it collected, 'reissue' makes the whole delivery ready again.
const wbResolveCollect = (state, pid, uuid, decision) => {
  const cur = state.shared[pid]
  if (!cur || cur.s !== 'collecting') return false
  if (cur.items && cur.pending) {
    if (decision === 'reissue') { delete cur.pending; cur.s = 'ready' } else wbFinishCollect(state, pid, cur.pending.u, cur.pending.take)
    cur.reviewedBy = uuid
  } else if (decision === 'reissue') delete state.shared[pid]
  else state.shared[pid] = { s: 'collected', u: cur.u, op: state.ops, reviewedBy: uuid }
  state.ops += 1
  wbLog(state, { k: 'collect-review', u: uuid, p: pid, m: decision })
  return true
}

// Create pending entitlements for reached milestones and retry waiting accomplishments.
const wbReconcile = (C, state, uuid, window) => {
  if (!state.ent[uuid]) state.ent[uuid] = {}
  wbSeen(state, uuid)
  let added = 0
  wbApplyFragments(C, state, window)
  const mine = state.accomplished[uuid] || {}
  Object.keys(mine).forEach(a => { if (mine[a].s === 'waiting' && mine[a].eligible === true) wbAccomplish(C, state, uuid, a, window) })
  Object.keys(C.projects).forEach(pid => (C.projects[pid].milestones || []).forEach(m => {
    if (m.reward && wbReached(state, m.id) && !state.ent[uuid][m.id]) { state.ent[uuid][m.id] = { s: 'pending', reward: { item: m.reward.item, count: m.reward.count }, source: 'milestone' }; added++ }
  }))
  added += wbGrantGifts(C, state, uuid)
  Object.keys(C.projects).forEach(pid => wbSnapDelivery(C, state, pid))
  Object.keys(state.ent[uuid]).forEach(id => {
    const rec = state.ent[uuid][id]
    if (rec && rec.source === 'contract' && rec.s === 'delivered' && rec.w < window - 28) delete state.ent[uuid][id]
  })
  return added
}

const wbEntStatus = rec => typeof rec === 'string' ? rec : rec && rec.s
const wbSetEntStatus = (mine, id, status) => {
  if (typeof mine[id] === 'string') mine[id] = status
  else mine[id].s = status
}

const wbRewardFor = (C, milestoneId, record) => {
  if (record && record.reward) return record.reward
  let reward = null
  Object.keys(C.projects).forEach(pid => (C.projects[pid].milestones || []).forEach(m => { if (m.id === milestoneId) reward = m.reward }))
  return reward
}

// Hand out pending rewards while free slots remain; the rest stay pending. Marks happen in the same call.
const wbTakePending = (C, state, uuid, freeSlots) => {
  const out = []
  const mine = state.ent[uuid] || {}
  Object.keys(mine).forEach(id => {
    if (wbEntStatus(mine[id]) !== 'pending' || out.length >= freeSlots) return
    const reward = wbRewardFor(C, id, mine[id])
    if (!reward) return
    out.push(reward)
    wbSetEntStatus(mine, id, 'delivered')
    state.ops += 1
    wbLog(state, { k: 'deliver', u: uuid, m: id })
  })
  return out
}

// Contract windows are in units of the contract's windowDays; records remember their unit (d) so a change of window
// length never strands or reopens a record (a record without d is from before 0.9.0, when short contracts were daily).
const wbContractCoins = (C, state, uuid, day) => {
  const cap = C.contractCoinCap
  if (!cap || !(cap.windowDays > 0)) return 0
  const span = Math.floor(day / cap.windowDays)
  let sum = 0
  Object.keys(state.ent[uuid] || {}).forEach(id => { const e = state.ent[uuid][id]; if (e && e.source === 'contract' && e.reward && Math.floor((e.day >= 0 ? e.day : e.w) / cap.windowDays) === span) sum += e.reward.count })
  return sum
}
// Why a contract would be refused now: null when it can be filled. Does not mutate state.
const wbContractRefusal = (C, state, uuid, cid, window, day) => {
  const def = C.contracts[cid]
  if (!def) return 'unknown'
  const days = def.windowDays || 1
  const mine = state.contracts[uuid] || {}
  const old = mine[cid]
  if (old && old.w * (old.d || 1) > window * days) return 'window'
  const n = old && old.w === window && (old.d || 1) === days ? old.n : 0
  if (n >= def.perWindow) return 'window'
  // Shared short-contract budget: at most contractDailyLimit different short contracts per player per short window.
  if (days < 7 && C.contractDailyLimit && n === 0) {
    let used = 0
    Object.keys(mine).forEach(k => { const d = C.contracts[k]; const r = mine[k]; if (k !== cid && d && (d.windowDays || 1) === days && r && r.w === window && (r.d || 1) === days && r.n > 0) used++ })
    if (used >= C.contractDailyLimit) return 'short'
  }
  // Player-wide pay cap over a longer span, whatever mix of contracts earned it.
  if (C.contractCoinCap && wbContractCoins(C, state, uuid, day >= 0 ? day : window * days) + def.reward.count > C.contractCoinCap.coins) return 'pay'
  return null
}
const wbContract = (C, state, uuid, cid, window, day) => {
  const def = C.contracts[cid]
  if (!def || wbContractRefusal(C, state, uuid, cid, window, day)) return false
  if (!state.contracts[uuid]) state.contracts[uuid] = {}
  const days = def.windowDays || 1
  const old = state.contracts[uuid][cid]
  const rec = { w: window, d: days, n: old && old.w === window && (old.d || 1) === days ? old.n : 0 }
  rec.n += 1
  if (!state.ent[uuid]) state.ent[uuid] = {}
  const eid = `contract:${cid}:${window}${days === 1 || days === 7 ? '' : '@' + days}:${rec.n}`
  if (state.ent[uuid][eid]) return false
  state.contracts[uuid][cid] = rec
  state.ent[uuid][eid] = { s: 'pending', source: 'contract', w: window * (def.windowDays || 1), day: day >= 0 ? day : window * (def.windowDays || 1), reward: { item: def.reward.item, count: def.reward.count } }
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
  if (wbPlayerEligibility(server, player)) return 0
  const C = wbC()
  const uuid = String(player.uuid)
  wbReconcile(C, state, uuid, wbWindow(server))
  const mine = state.ent[uuid] || {}
  let delivered = 0
  Object.keys(mine).forEach(id => {
    if (wbEntStatus(mine[id]) !== 'pending') return
    const reward = wbRewardFor(C, id, mine[id])
    if (!reward || !Item.exists(reward.item) || !(reward.count > 0)) return
    const make = n => reward.nbt ? Item.of(reward.item, n, reward.nbt) : Item.of(reward.item, n)
    const sample = make(1)
    const stackLimit = Number(sample.maxStackSize)
    if (!(stackLimit > 0)) return
    const slots = []
    for (let i = 0; i < 36; i++) if (player.inventory.getItem(i).isEmpty()) slots.push(i)
    const needed = Math.ceil(reward.count / stackLimit)
    if (slots.length < needed) return
    // An interrupted intent is held for review, never automatically issued a second time.
    const previous = mine[id]
    mine[id] = { s: 'delivering', reward: { item: reward.item, count: reward.count, nbt: reward.nbt || null }, source: previous.source || 'milestone', w: previous.w, day: previous.day }
    wbSave(server, state)
    try {
      let left = reward.count
      for (let i = 0; i < needed; i++) {
        let count = Math.min(left, stackLimit)
        player.inventory.setItem(slots[i], make(count))
        left -= count
      }
      mine[id].s = 'delivered'
      delivered++
      state.ops++
      wbLog(state, { k: 'deliver', u: uuid, m: id })
    } catch (e) {
      mine[id].s = 'review'
      wbLog(state, { k: 'delivery-review', u: uuid, m: id })
      console.error(`[WinterBound ledger] interrupted reward insertion: ${e}`)
    }
    wbSave(server, state)
  })
  wbSave(server, state)
  let waiting = 0
  let review = 0
  Object.keys(mine).forEach(id => { if (wbEntStatus(mine[id]) === 'pending') waiting++; if (['delivering', 'review'].indexOf(wbEntStatus(mine[id])) >= 0) review++ })
  if (waiting > 0) player.tell(Text.yellow(`[WinterBound] ${waiting} reward(s) are waiting. Make space in your inventory and use /winterbound claim.`))
  if (review > 0) player.tell(Text.yellow(`[WinterBound] ${review} interrupted reward(s) need operator review; they will not be automatically issued twice.`))
  return delivered
}

const wbCountItem = (player, id) => {
  const inv = player.inventory
  let n = 0
  for (let i = 0; i < inv.getContainerSize(); i++) { let st = inv.getItem(i); if (!st.isEmpty() && st.id == id) n += st.count }
  return n
}
const wbRemoveItem = (player, id, amount) => {
  const inv = player.inventory
  if (wbCountItem(player, id) < amount) return 0
  const previous = []
  let left = amount
  for (let i = 0; i < inv.getContainerSize() && left > 0; i++) {
    let st = inv.getItem(i)
    if (st.isEmpty() || st.id != id) continue
    previous.push({ slot: i, stack: st.copy() })
    let take = Math.min(left, st.count)
    st.shrink(take)
    left -= take
  }
  if (left > 0) { previous.forEach(rec => inv.setItem(rec.slot, rec.stack)); return 0 }
  return amount - left
}

const wbLastSubmit = {}
// Shared by offerings, claims, accomplishments, activities and production task counters.
const wbPlayerEligibility = (server, player) => {
  if (!player || !player.isPlayer()) return 'A real player is required.'
  try { if (player instanceof Java.loadClass('net.minecraftforge.common.util.FakePlayer')) return 'Automated players cannot earn production progress.' } catch (e) { return 'Player identity could not be verified.' }
  let creative = false
  let spectator = false
  try { creative = !!player.isCreative() } catch (e) { try { creative = !!player.abilities.instabuild } catch (e2) { return 'Game mode could not be verified.' } }
  try { spectator = !!player.isSpectator() } catch (e) { return 'Game mode could not be verified.' }
  if (creative || spectator) return 'Production progress and rewards require Survival or Adventure mode.'
  try {
    if (server.scoreboard.getObjective('wb_dev') != null || player.persistentData.getBoolean('winterbound_developer')) return 'Developer operations do not earn production progress or rewards.'
  } catch (e) { return 'Production eligibility could not be verified.' }
  return null
}
global.wbProductionEligibility = wbPlayerEligibility
const wbEligible = (server, player) => {
  const refusal = wbPlayerEligibility(server, player)
  if (refusal) return refusal
  const now = Number(server.tickCount)
  const uuid = String(player.uuid)
  if (wbLastSubmit[uuid] !== undefined && now - wbLastSubmit[uuid] < WB_SUBMIT_COOLDOWN) return 'One offering at a time.'
  wbLastSubmit[uuid] = now
  return null
}

// Chat style shared with 32_commission.js (beta.2 readability pass): a refusal is one yellow sentence that says what to
// do next, then "Nothing was taken." in gray; a success is green; values are white. Never dark gray, which is hard to
// read on the chat background. Links: green = confirm or claim, aqua = open or go back, gold = collect, red = cancel.
const WB_NOTHING_TAKEN = ' Nothing was taken.'
const wbRefuse = (player, reason) => player.tell(Text.yellow(String(reason)).append(Text.gray(WB_NOTHING_TAKEN)))
const wbItemName = id => { try { return String(Item.of(id).hoverName.string) } catch (e) { return String(id) } }
const wbLink = (label, cmd, color, hover) => { let t = Text.of(label).clickRunCommand(cmd); t = color === 'green' ? t.green() : color === 'gold' ? t.gold() : color === 'red' ? t.red() : t.aqua(); return hover ? t.hover(Text.of(hover)) : t }
global.wbChat = { refuse: (player, reason) => wbRefuse(player, reason), link: (label, cmd, color, hover) => wbLink(label, cmd, color, hover), nothingTaken: WB_NOTHING_TAKEN }

const wbStatusLine = (C, state, pid) => {
  const def = C.projects[pid]
  const p = wbProject(state, pid)
  const goal = wbGoal(C, state, pid)
  const status = wbComplete(C, state, pid) ? ' (done!)' : (wbIsOpen(C, state, pid) ? '' : ' (not yet open)')
  return `[${pid}] ${def.title}: ${Math.min(p.total, goal)}/${goal}${status}`
}

// Shared by the command and the Northern Commission desk (formerly the Hearth Offering Box). Desks are interchangeable anywhere in the world: every
// box feeds the same server-wide ledger, so a homestead far from spawn can still help.
// Main-inventory slots holding the same item and NBT as the main hand, the held slot first. Armour (36-39) and the off
// hand (40) are never included, nor items inside backpacks or other containers.
const wbSameStacks = player => {
  const held = player.mainHandItem
  if (!held || held.isEmpty()) return []
  const sel = Number(player.inventory.selected) >= 0 ? Number(player.inventory.selected) : 0
  const key = st => String(st.id) + '|' + (st.nbt ? String(st.nbt) : '')
  const want = key(held)
  const out = [{ i: sel, n: Number(held.count) }]
  for (let i = 0; i < 36; i++) {
    if (i === sel) continue
    let st = player.inventory.getItem(i)
    if (st && !st.isEmpty() && key(st) === want) out.push({ i: i, n: Number(st.count) })
  }
  return out
}

const wbContribute = (server, player, explicit, bulk) => {
  const C = wbC()
  const refusal = wbEligible(server, player)
  if (refusal) { wbRefuse(player, refusal); return false }
  const stack = player.mainHandItem
  if (!stack || stack.isEmpty()) { wbRefuse(player, 'Hold the items you want to give.'); return false }
  const state = wbLoad(server)
  if (!state) return false
  const window = wbWindow(server)
  const uuid = String(player.uuid)
  const selected = explicit || String(player.persistentData.getString('winterbound_offer_target'))
  if (selected && C.projectOrder.indexOf(selected) < 0) { wbRefuse(player, 'Unknown project.'); return false }
  const slots = bulk ? wbSameStacks(player) : null
  const count = slots ? slots.reduce((t, e) => t + e.n, 0) : stack.count
  const offer = wbOfferPlan(C, state, uuid, tag => stack.hasTag(tag), count, window, selected, String(stack.id))
  const target = offer.target
  if (!target) {
    offer.choices.forEach(x => player.tell(Text.white(`${C.projects[x.pid].title}: `).append(Text.gray(x.reason))))
    wbRefuse(player, offer.ambiguous ? 'Choose the intended project in the Commission menu.' : 'No open project can use this right now.')
    return false
  }
  const plan = target.plan
  const def = C.projects[target.pid]
  offer.choices.filter(x => x.reason !== 'accepts your items').forEach(x => player.tell(Text.gray(`${C.projects[x.pid].title} ${x.reason}; giving to ${def.title} instead.`)))
  if (plan.used <= 0) { wbRefuse(player, `${def.title} has all the ${target.route} help it can use right now.`); return false }
  const givenName = wbItemName(String(stack.id))
  const credited = wbApply(C, state, uuid, target.pid, target.route, plan, window)
  if (slots) {
    let left = plan.used
    slots.forEach(e => { if (left <= 0) return; const take = Math.min(left, e.n); (e.i === slots[0].i ? stack : player.inventory.getItem(e.i)).shrink(take); left -= take })
  } else stack.shrink(plan.used)
  wbSave(server, state)
  console.info(`[WinterBound ledger] ${player.username} gave ${plan.used} via ${target.route} to ${target.pid} for ${credited} points`)
  try { player.inventoryMenu.sendAllDataToRemote() } catch (e) { /* the normal end-of-tick sync still runs */ }
  player.tell(Text.green(`Thank you! You gave ${plan.used} ${givenName}: +${credited} points.`))
  player.tell(Text.gray('  ' + wbStatusLine(C, state, target.pid)))
  if (wbComplete(C, state, target.pid)) server.players.forEach(p => wbDeliver(server, p, wbLoad(server)))
  return true
}

// Why a contract cannot be filled right now, or null. Shared by the preview and the confirmation.
const wbContractProblem = (server, player, cid, state) => {
  const C = wbC()
  const def = C.contracts[cid]
  if (!def) return 'Unknown contract. Open the Commission and choose [Settlement contracts].'
  if (wbCountItem(player, def.item) < def.count) return `This contract needs ${def.count} ${wbItemName(def.item)}; you carry ${wbCountItem(player, def.item)}.`
  if (def.requires && !wbReached(state, def.requires)) return 'This contract opens after a later settlement project.'
  const why = wbContractRefusal(C, state, String(player.uuid), cid, Math.floor(wbWindow(server) / (def.windowDays || 1)), wbWindow(server))
  return why === 'short' ? `You have filled ${C.contractDailyLimit} short contracts recently; more open soon.`
    : why === 'pay' ? `You have earned this week's contract pay (${C.contractCoinCap.coins} Hearth Coins per ${C.contractCoinCap.windowDays} game days).`
    : why ? `You have already filled this contract. It opens again within ${def.windowDays || 1} game day(s).` : null
}

// Takes the contract goods and records the reward. Only called by wbContractConfirm (and the unit tests).
const wbFulfillContract = (server, player, cid) => {
  const refusal = wbEligible(server, player)
  if (refusal) { wbRefuse(player, refusal); return false }
  const def = wbC().contracts[cid]
  if (!def) { wbRefuse(player, 'Unknown contract.'); return false }
  const state = wbLoad(server)
  if (!state) return false
  const problem = wbContractProblem(server, player, cid, state)
  if (problem) { wbRefuse(player, problem); return false }
  const window = Math.floor(wbWindow(server) / (def.windowDays || 1))
  const today = wbWindow(server)
  if (!wbContract(wbC(), state, String(player.uuid), cid, window, today)) { wbRefuse(player, 'You have already filled this contract for now.'); return false }
  if (wbRemoveItem(player, def.item, def.count) !== def.count) { player.tell(Text.yellow('Your inventory changed, so the contract was not recorded. Anything removed was put back.')); return false }
  wbSave(server, state)
  try { player.inventoryMenu.sendAllDataToRemote() } catch (e) { /* the normal end-of-tick sync still runs */ }
  wbDeliver(server, player, state)
  player.tell(Text.green(`Contract filled: you gave ${def.count} ${wbItemName(def.item)}.`))
  player.tell(Text.gray('  Your pay is in your inventory, or waiting under [Claim my rewards] if it was full.'))
  return true
}

// beta.2: contracts take goods only after an explicit confirmation of what they take and pay (owner playtest 2026-12-20).
const WB_CONTRACT_PREVIEW_TICKS = 1200
const wbContractPreviews = () => global.wbContractPreviewMem || (global.wbContractPreviewMem = {})
const wbContractPreview = (server, player, cid) => {
  const C = wbC()
  const def = C.contracts[cid]
  const uuid = String(player.uuid)
  delete wbContractPreviews()[uuid]
  if (!def) { wbRefuse(player, 'Unknown contract.'); return 0 }
  const state = wbLoad(server)
  if (!state) return 0
  player.tell(Text.gold('» Contract: ').append(Text.white(`${def.count} ${wbItemName(def.item)}`).bold()))
  player.tell(Text.gray('  Takes: ').append(Text.white(`${def.count} ${wbItemName(def.item)}`)).append(Text.gray(` (you carry ${wbCountItem(player, def.item)})`)))
  player.tell(Text.gray('  Pays: ').append(Text.white(`${def.reward.count} ${wbItemName(def.reward.item)}`)))
  player.tell(Text.gray(`  Once every ${def.windowDays || 1} game day(s).`))
  const problem = wbContractProblem(server, player, cid, state)
  if (problem) {
    wbRefuse(player, problem)
    player.tell(wbLink('[Back to contracts]', '/winterbound commission contracts', 'aqua'))
    return 0
  }
  wbContractPreviews()[uuid] = { cid: cid, at: Number(server.tickCount) }
  player.tell(wbLink('[Confirm delivery]', `/winterbound contract ${cid} confirm`, 'green', 'Takes exactly the goods above').append(Text.of('   ')).append(wbLink('[Cancel]', '/winterbound commission contracts', 'red')))
  return 1
}
const wbContractConfirm = (server, player, cid) => {
  const uuid = String(player.uuid)
  const prev = wbContractPreviews()[uuid]
  delete wbContractPreviews()[uuid]
  if (!prev || prev.cid !== String(cid) || Number(server.tickCount) - prev.at > WB_CONTRACT_PREVIEW_TICKS) {
    wbRefuse(player, 'Open the contract again and press [Confirm delivery] within a minute.')
    return 0
  }
  return wbFulfillContract(server, player, String(cid)) ? 1 : 0
}

// The retired one-step offer command: explains the desk instead of taking anything.
const wbContributeMoved = player => {
  if (!player) return 0
  wbRefuse(player, 'Give to projects at a Northern Commission desk: hold the items, right-click the desk, then press [Confirm delivery].')
  return 0
}

PlayerEvents.loggedIn(event => {
  const state = wbLoad(event.server)
  if (!state) return
  const n = wbDeliver(event.server, event.player, state)
  if (n > 0) event.player.tell(Text.gold(`[WinterBound] The community left you ${n} reward(s) while you were away.`))
})

// ---- Northern Commission desk: right-click (beta.2 owner playtest, 2026-12-20) -----------------------------------
// The client predicts block placement before the server answers. Cancelling only on the server used to let the
// client place a ghost block and shrink its own copy of the stack, so the desk "ate" a block until the inventory
// resynced. Now the same rule runs on both sides (client copy: kubejs/client_scripts/53_commission_desk.js):
// - sneaking with a placeable block in the main hand: nothing is cancelled, the block is placed against the desk;
// - otherwise both hands are cancelled (no item is used on the desk); only the main hand opens the Commission;
// - after a cancel the server resends the player's inventory, so an older or mismatched client never shows a phantom loss.
// Opening the desk never takes anything: items are only taken by [Confirm delivery] after a fresh preview (32_commission.js).
let wbBlockItemClass = null
const wbIsPlaceableBlock = stack => {
  try {
    if (!stack || stack.isEmpty()) return false
    if (!wbBlockItemClass) wbBlockItemClass = Java.loadClass('net.minecraft.world.item.BlockItem')
    return stack.item instanceof wbBlockItemClass
  } catch (e) { return false }
}
// 'place': let vanilla place the held block; 'open': main hand, open the Commission; 'block': other hand, do nothing.
const wbDeskAction = (hand, sneaking, mainHand) => {
  if (sneaking && wbIsPlaceableBlock(mainHand)) return 'place'
  return String(hand) == 'MAIN_HAND' ? 'open' : 'block'
}
const wbResyncInventory = player => {
  try { player.inventoryMenu.sendAllDataToRemote() } catch (e) { try { player.sendInventoryUpdate() } catch (e2) { /* nothing more to try */ } }
  try { if (player.containerMenu && player.containerMenu !== player.inventoryMenu) player.containerMenu.sendAllDataToRemote() } catch (e) { /* no open container */ }
}
global.wbDeskAction = wbDeskAction

// Everything the main-hand click shows. Called before event.cancel(), see the handler below.
const wbDeskOpen = event => {
  const player = event.player
  const server = event.server
  if (!player.mainHandItem.isEmpty()) wbResyncInventory(player)
  if (player.isShiftKeyDown()) {
    // Sneaking with an empty hand or a non-block item: the compact status list.
    let state = wbLoad(server)
    if (!state) { player.tell(Text.red('The Commission ledger could not be read. Nothing was taken; the host can see the details in the log.')); return }
    let C = wbC()
    player.tell(Text.gold('» ').append(Text.gold('Settlement projects').bold()))
    C.projectOrder.forEach(pid => {
      let goal = wbGoal(C, state, pid)
      let done = wbComplete(C, state, pid)
      let open = wbIsOpen(C, state, pid)
      let figures = `  ${Math.min(wbProject(state, pid).total, goal)} / ${goal}`
      player.tell(done ? Text.green(C.projects[pid].title + '  finished') : open ? Text.white(C.projects[pid].title).append(Text.gray(figures)) : Text.gray(C.projects[pid].title + '  (not open yet)'))
    })
    player.tell(Text.gray('Right-click without sneaking to open the Commission.'))
    return
  }
  if (!global.wbCommissionOpen) { player.tell(Text.red('The Commission menu did not load. Nothing was taken; tell the host to check the KubeJS server log.')); return }
  global.wbCommissionOpen(event)
}

BlockEvents.rightClicked('winterbound:hearth_offering', event => {
  const player = event.player
  const action = wbDeskAction(event.hand, player.isShiftKeyDown(), player.mainHandItem)
  if (action === 'place') return
  if (action === 'open') {
    try { wbDeskOpen(event) } catch (e) {
      console.error('[WinterBound commission] ' + e)
      player.tell(Text.red('The Commission hit an error. Nothing was taken; the host can see the details in the log.'))
    }
  }
  // KubeJS 6: event.cancel() throws EventExit and ends the handler, so it must be the last call and outside the try.
  // beta.2 called it first, so the desk never opened (owner report, 2026-12-26).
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
    Object.keys(C.projects).forEach(k => { if (!pid && C.projects[k].status === 'implemented' && C.projects[k].questTask === id && tags.indexOf('winterbound_' + k) >= 0) pid = k })
    if (!pid) return
    console.info(`[WinterBound ledger] questbook mirror bound to ${pid}`)
    // Shown as a percentage, because the goal depends on the world's campaign profile.
    const event_ = C.projects[pid].kind
    const max = event_ === 'event' || event_ === 'fragments' ? null : 100
    event.setMaxProgress(max || C.projects[pid].goal)
    event.setCheckTimer(40)
    event.setCheck((data, player) => {
      const state = wbLoad(player.server)
      if (!state) return
      const goal = wbGoal(C, state, pid)
      const total = wbProject(state, pid).total
      const shown = wbComplete(C, state, pid) ? (max || C.projects[pid].goal) : max ? Math.min(99, Math.floor(100 * total / goal)) : Math.min(C.projects[pid].goal, Math.round(total * C.projects[pid].goal / goal))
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
    let fragId = null
    Object.keys(C.fragmentSources || {}).forEach(k => { if (C.fragmentSources[k].quest === id) fragId = k })
    let tokenIds = Object.keys(C.frostTokens || {}).filter(k => C.frostTokens[k].quest === id)
    if (!accId && !fragId && !tokenIds.length) return
    const player = event.getPlayer ? event.getPlayer() : event.player
    if (!player) return
    const server = player.server
    if (wbPlayerEligibility(server, player)) return
    if (fragId || tokenIds.length) {
      let st = wbLoad(server)
      if (!st) return
      let uuid = String(player.uuid)
      let win = wbWindow(server)
      let fr = fragId ? wbRecordFragment(C, st, fragId, uuid, String(player.username), win) : null
      let tk = tokenIds.map(t => wbGrantToken(C, st, uuid, t))
      wbSave(server, st)
      console.info(`[WinterBound ledger] quest ${id} for ${player.username}: fragment ${fragId}=${fr}, tokens ${tokenIds.join(',')}=${tk.join(',')}`)
      if (fr === 'applied') server.players.forEach(p => p.tell(Text.gold(`[WinterBound] ${player.username} recovered a Star Fragment: ${C.fragmentSources[fragId].label}.`)))
      else if (fr === 'waiting') server.players.forEach(p => p.tell(Text.aqua(`[WinterBound] ${player.username} heard an echo of the Northern Star: ${C.fragmentSources[fragId].label}. It will be recovered once the Observatory is established.`)))
      if (tk.indexOf('granted') >= 0) player.tell(Text.aqua('[WinterBound] The North remembers this deed: Frost Token(s) are waiting for you (/winterbound claim).'))
      wbDeliver(server, player, wbLoad(server))
    }
    if (!accId) return
    if (C.accomplishments[accId].proofKey && player.persistentData.getInt(C.accomplishments[accId].proofKey) <= 0) return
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

// Shared API for other WinterBound server scripts (they cannot rely on this file's top-level names).
global.wbLedgerApi = {
  campaign: () => wbC(), load: server => wbLoad(server), save: (server, state) => wbSave(server, state), window: server => wbWindow(server),
  deliver: (server, player, state) => wbDeliver(server, player, state), reached: (state, m) => wbReached(state, m),
  recordEventVictory: (state, pid, window) => wbRecordEventVictory(wbC(), state, pid, window),
  grantKeyed: (state, uuid, key, reward) => wbGrantKeyed(state, uuid, key, reward, 'event'),
  extraFragments: state => wbExtraFragments(wbC(), state),
  isOpen: (state, pid) => wbIsOpen(wbC(), state, pid), unlocked: (state, pid) => wbIsUnlocked(wbC(), state, pid),
  fragmentsApplied: state => Object.keys(state.fragments).filter(fid => state.fragments[fid].s === 'applied').length,
  goal: (state, pid) => wbGoal(wbC(), state, pid), complete: (state, pid) => wbComplete(wbC(), state, pid),
  profile: state => state.flags.profile,
  // Northern Commission (32_commission.js, 0.10)
  eligibility: (server, player) => wbPlayerEligibility(server, player),
  offerPlan: (state, uuid, accepts, count, window, selected, itemId) => wbOfferPlan(wbC(), state, uuid, accepts, count, window, selected, itemId),
  contribute: (server, player, pid, bulk) => wbContribute(server, player, pid, bulk),
  itemValue: (pid, route, itemId, hasTag) => wbItemValue(wbC(), wbC().projects[pid].routes[route], itemId, hasTag),
  plan: (state, uuid, pid, route, count, window, value) => wbPlan(wbC(), state, uuid, pid, route, count, window, value),
  total: (state, pid) => wbProject(state, pid).total,
  given: (state, uuid, pid) => ((state.contrib[uuid] || {})[pid] || 0),
  deliveryItems: (state, pid) => wbDeliveryItems(wbC(), state, pid),
  deliveryRemaining: (state, pid) => wbDeliveryRemaining(wbC(), state, pid),
  snapDelivery: (state, pid) => wbSnapDelivery(wbC(), state, pid),
  sameStacks: player => wbSameStacks(player),
  deliveryState: (state, pid) => wbDeliveryState(wbC(), state, pid),
  collectRefusal: (state, uuid, pid, isHost) => wbCollectRefusal(wbC(), state, uuid, pid, isHost),
  beginCollect: (state, pid, uuid, take) => wbBeginCollect(wbC(), state, pid, uuid, take),
  finishCollect: (state, pid, uuid, moved) => wbFinishCollect(state, pid, uuid, moved),
  resolveCollect: (state, pid, uuid, decision) => wbResolveCollect(state, pid, uuid, decision),
  giftEligible: (state, uuid, pid) => wbGiftEligible(wbC(), state, uuid, pid),
  hasGift: (state, uuid, pid) => wbHasGift(state, uuid, pid),
  pendingCount: (state, uuid) => Object.keys(state.ent[uuid] || {}).filter(k => wbEntStatus(state.ent[uuid][k]) === 'pending').length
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
      a: { status: 'implemented', requires: [], goal: 300, routes: { food: { tag: 'f', points: 2 }, wood: { tag: 'w', points: 1 }, part: { tag: 'p', points: 3 } }, milestones: [{ id: 'a_done', at: 300, reward: { item: 'x', count: 1 } }] },
      b: { status: 'implemented', requires: ['a_done'], goal: 100, routes: { food: { tag: 'f', points: 3 } }, milestones: [{ id: 'b_done', at: 100, reward: { item: 'y', count: 1 } }] },
      c: { status: 'future', requires: [], goal: 10, routes: {}, milestones: [] }
    },
    accomplishments: { acc: { quest: 'Q', label: 'L', points: 25, projects: ['b'] } },
    activities: { festival_1: { project: 'b', points: 30 }, boss_1: { project: 'b', points: 999 }, late: { project: 'b', points: 5 } },
    contracts: { daily: { item: 'z', count: 1, perWindow: 1, reward: { item: 'r', count: 1 } } }
  }
  const give = (s, u, pid, route, count, w) => wbApply(C, s, u, pid, route, wbPlan(C, s, u, pid, route, count, w), w)
  let s = wbNewState()
  check('route credit', give(s, 'A', 'a', 'food', 20, 0) === 40 && s.projects.a.total === 40)
  check('alternate routes share one total', give(s, 'B', 'a', 'wood', 30, 0) === 30 && give(s, 'B', 'a', 'part', 10, 0) === 30 && s.projects.a.total === 100)
  check('no daily allowance: a large offering is taken at once', give(s, 'A', 'a', 'food', 40, 0) === 80)
  check('more offerings the same day still count', give(s, 'A', 'a', 'food', 5, 0) === 10)
  check('personal contribution separate from total', s.contrib.A.a === 130 && s.contrib.B.a === 60 && s.projects.a.total === 190)
  let p = wbPlan(C, s, 'C', 'a', 'part', 64, 1)
  check('plan consumes only what the goal needs', p.used === 37 && p.credited === 110)
  check('plan takes only what the goal still needs', wbPlan(C, s, 'C', 'a', 'wood', 500, 1).used === 110)
  check('total clamped to goal', wbApply(C, s, 'C', 'a', 'part', p, 1) === 110 && s.projects.a.total === 300)
  check('milestone reached once', !!s.projects.a.reached.a_done)
  check('closed project refuses plans', !wbIsOpen(C, s, 'a') && wbTarget(C, s, t => t === 'w') === null)
  check('locked project refuses until prerequisite', !wbIsOpen(C, wbNewState(), 'b') && wbIsOpen(C, s, 'b'))
  check('future project never opens', !wbIsOpen(C, s, 'c'))
  check('target picks first open accepting project', JSON.stringify(wbTarget(C, s, t => t === 'f')) === '{"pid":"b","route":"food"}')
  check('rejects items no route accepts', wbTarget(C, s, t => t === 'nothing') === null)
  let s2 = wbNewState()
  s2.routeDay['D|a|part'] = { w: 0, n: 119 }
  check('old daily records are ignored', wbPlan(C, s2, 'D', 'a', 'part', 5, 0).used === 5 && wbPlan(C, s2, 'D', 'a', 'part', 5, 1).used === 5)
  check('entitlement created once', wbReconcile(C, s, 'A', 2) === 1 && wbReconcile(C, s, 'A', 2) === 0)
  check('no free slot keeps reward pending', wbTakePending(C, s, 'A', 0).length === 0 && wbEntStatus(s.ent.A.a_done) === 'pending')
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
  const legacy = { contracts: { daily: { windowDays: 3, item: 'z', count: 1, perWindow: 1, reward: { item: 'r', count: 4 } } }, contractCoinCap: { windowDays: 7, coins: 6 } }
  const ls = wbNewState(); ls.contracts.B = { daily: { w: 30, n: 1 } }
  check('pre-0.9 daily record neither strands nor reopens a longer window', !wbContract(legacy, ls, 'B', 'daily', 9) && wbContract(legacy, ls, 'B', 'daily', 10))
  check('player-wide contract pay cap', wbContract(legacy, ls, 'B', 'daily', 11) === false && wbContractRefusal(legacy, ls, 'B', 'daily', 11) === 'pay')
  const round = wbMigrate(JSON.parse(JSON.stringify(s)))
  check('serialize round trip', round.projects.a.total === s.projects.a.total && wbEntStatus(round.ent.A.a_done) === 'delivered')
  const v1 = wbMigrate({ schema: 1, ops: 7, projects: { a: { total: 5, reached: {} } }, ent: { A: { a_done: 'pending' } } })
  check('migrate v1 to v4 keeps data', v1.schema === 4 && v1.projects.a.total === 5 && v1.ent.A.a_done === 'pending' && !!v1.accomplished && !!v1.activities && v1.log[0].k === 'migrate')
  check('migrate missing schema', wbMigrate({ projects: {} }).schema === 4)
  let big = wbNewState()
  for (let i = 0; i < WB_LOG_LIMIT + 50; i++) give(big, 'U' + i, 'a', 'wood', 1, 0)
  check('audit log bounded', big.log.length === WB_LOG_LIMIT)
  // Star Fragments and Frost Tokens
  const F = {
    projectOrder: ['obs', 'frag'],
    projects: {
      obs: { status: 'implemented', requires: [], goal: 10, routes: { glass: { tag: 'g', points: 1 } }, milestones: [{ id: 'obs_built', at: 10, reward: { item: 'x', count: 1 } }] },
      frag: { status: 'implemented', kind: 'fragments', requires: ['obs_built'], goal: 3, routes: {}, milestones: [{ id: 'frag_found', at: 3, reward: { item: 'y', count: 1 } }] }
    },
    fragmentSources: { frag_a: { quest: 'QA' }, frag_b: { quest: 'QB' }, frag_c: { quest: 'QC' }, frag_d: { quest: 'QD' }, frag_obs: { milestone: 'obs_built' } },
    fragmentReward: { item: 'shard', count: 1 }, frostTokens: { t1: { quest: 'QA', count: 2 } }, frostTokenItem: 'token', accomplishments: {}, activities: {}
  }
  const fill = (st, n) => wbApply(F, st, 'P', 'obs', 'glass', wbPlan(F, st, 'P', 'obs', 'glass', n, 0), 0)
  let f1 = wbNewState()
  check('fragment before the project opens waits as an echo', wbRecordFragment(F, f1, 'frag_a', 'A', 'Ann', 0) === 'waiting' && !f1.projects.frag)
  check('fragment source is once per world', wbRecordFragment(F, f1, 'frag_a', 'B', 'Bo', 0) === 'duplicate' && f1.fragments.frag_a.u === 'A')
  check('unknown fragment source refused', wbRecordFragment(F, f1, 'frag_zz', 'A', 'Ann', 0) === 'unknown')
  fill(f1, 10)
  check('opening applies echoes plus the milestone fragment', f1.projects.obs.reached.obs_built !== undefined && f1.projects.frag.total === 2 && f1.fragments.frag_obs.s === 'applied' && f1.fragments.frag_a.s === 'applied')
  check('finder receives one keepsake entitlement', wbEntStatus(f1.ent.A['fragment:frag_a']) === 'pending' && !f1.ent.B)
  check('community milestone fragment has no personal keepsake', f1.fragments.frag_obs.u === null)
  check('fragments never credit personal offerings', !f1.contrib.A)
  check('fragment applies immediately once open', wbRecordFragment(F, f1, 'frag_b', 'B', 'Bo', 1) === 'applied' && f1.projects.frag.total === 3 && !!f1.projects.frag.reached.frag_found)
  check('fragments beyond the goal are recorded but not counted', wbRecordFragment(F, f1, 'frag_c', 'C', 'Cy', 1) === 'waiting' && f1.projects.frag.total === 3)
  check('frost token granted once per player', wbGrantToken(F, f1, 'A', 't1') === 'granted' && wbGrantToken(F, f1, 'A', 't1') === 'duplicate' && f1.ent.A['frost:t1'].reward.count === 2)
  check('frost token per player, not per world', wbGrantToken(F, f1, 'B', 't1') === 'granted')
  check('unknown token refused', wbGrantToken(F, f1, 'A', 'nope') === 'unknown')
  const f2 = wbMigrate(JSON.parse(JSON.stringify(f1)))
  check('fragments survive serialization', f2.fragments.frag_b.s === 'applied' && f2.projects.frag.total === 3)
  check('older ledgers gain an empty fragment map', !!wbMigrate({ schema: 3, projects: {} }).fragments)
  // Campaign scale, effort values and route shares (0.9.0)
  const P = {
    projectOrder: ['p'], profiles: { small: { scale: 0.5 }, standard: { scale: 1 } },
    values: { items: { 'x:log': 4 }, tags: [['#x:planks', 1]] },
    projects: { p: { status: 'implemented', requires: [], goal: 1000, routes: { wood: { tag: 'w', points: 1, maxShare: 0.4 }, food: { tag: 'f', points: 2 } },
      milestones: [{ id: 'p_half', at: 400, reward: { item: 'x', count: 1 } }, { id: 'p_done', at: 1000, reward: { item: 'y', count: 1 } }] } }
  }
  let ps = wbNewState()
  ps.flags.profile = 'standard'
  check('item value: exact item, then value tag, then route fallback', wbItemValue(P, P.projects.p.routes.wood, 'x:log', () => false) === 4 && wbItemValue(P, P.projects.p.routes.wood, 'x:plank', t => t === 'x:planks') === 1 && wbItemValue(P, P.projects.p.routes.food, 'x:bread', () => false) === 2)
  let pp = wbPlan(P, ps, 'A', 'p', 'wood', 200, 0, 4)
  check('a route supplies at most its share of the goal', pp.used === 100 && wbApply(P, ps, 'A', 'p', 'wood', pp, 0) === 400 && wbPlan(P, ps, 'B', 'p', 'wood', 10, 0, 1).used === 0)
  check('other routes still accept after a route share is full', wbApply(P, ps, 'B', 'p', 'food', wbPlan(P, ps, 'B', 'p', 'food', 50, 0), 0) === 100 && ps.projects.p.total === 500 && !!ps.projects.p.reached.p_half)
  check('profile scales goals and milestones', (() => { let t = wbNewState(); t.flags.profile = 'small'; return wbGoal(P, t, 'p') === 500 && wbAt(P, t, 'p', P.projects.p.milestones[0]) === 200 })())
  check('lowering the profile completes a project without reissuing', wbSetProfile(P, ps, 'small', 1) === 'changed' && !!ps.projects.p.reached.p_done && ps.projects.p.total === 500 && wbComplete(P, ps, 'p'))
  check('raising the profile keeps a completed project complete', wbSetProfile(P, ps, 'standard', 2) === 'changed' && wbComplete(P, ps, 'p') && !wbIsOpen(P, ps, 'p') && ps.projects.p.total === 500)
  check('unknown profile refused', wbSetProfile(P, ps, 'huge', 2) === 'unknown' && ps.flags.profile === 'standard')
  check('migration keeps totals and adds a profile', (() => { let m = wbMigrate({ schema: 3, projects: { p: { total: 7, reached: {} } } }); return m.schema === 4 && m.projects.p.total === 7 && !!m.flags.profile })())
  const R = wbC()
  let ok = true
  R.projectOrder.forEach(pid => { const d = R.projects[pid]; if (!d || d.status !== 'implemented' || !d.questTask || !(d.milestones || []).length) ok = false; (d.milestones || []).forEach(m => { if (m.at > d.goal) ok = false }) })
  Object.keys(R.fragmentSources || {}).forEach(fid => { const d = R.fragmentSources[fid]; if (d.milestone && !Object.keys(R.projects).some(pid => (R.projects[pid].milestones || []).some(m => m.id === d.milestone))) ok = false })
  Object.keys(R.accomplishments).forEach(a => R.accomplishments[a].projects.forEach(pid => { if (!R.projects[pid]) ok = false }))
  check('campaign definitions consistent', ok)
  return results
}

// ---- /winterbound fragments (0.10 rework) ------------------------------------------------------------------
const WB_FRAGMENT_GROUPS = [
  ['The community and research', ['community', 'research']], ['Crafts and kindness', ['engineering', 'festive']],
  ['Exploring the North', ['overworld']], ['The Twilight Forest', ['twilight']], ['The Skylands', ['skies']]
]
const wbFragmentList = (src, missingOnly) => {
  const state = wbLoad(src.server)
  if (!state) return 0
  const C = wbC()
  const pid = wbFragmentProject(C)
  const fgoal = pid ? wbGoal(C, state, pid) : 12
  const total = pid ? Math.min(wbProject(state, pid).total, fgoal) : 0
  const ids = Object.keys(C.fragmentSources)
  const found = ids.filter(fid => !!state.fragments[fid]).length
  const calm = ids.filter(fid => !state.fragments[fid] && !C.fragmentSources[fid].combat).length
  src.sendSuccess(Text.gold(`[WinterBound] Star Fragments: ${total}/${pid ? fgoal : '?'} recovered, ${found} of ${ids.length} deeds done, ${ids.length - found} left (${calm} need no fighting).`), false)
  if (pid && !wbIsUnlocked(C, state, pid)) src.sendSuccess(Text.aqua('  The Observatory must be established first. Deeds done now are kept as echoes and count once it opens.'), false)
  src.sendSuccess(Text.gray('  Full directions: the Shards of the Fallen Star chapter of the questbook. Only missing deeds: /winterbound fragments missing'), false)
  // Legendary hunts: overworld combat deeds are listed with the hunts, as in the chapter.
  const groups = WB_FRAGMENT_GROUPS.map(g => [g[0], ids.filter(fid => g[1].indexOf(C.fragmentSources[fid].category) >= 0 && !(C.fragmentSources[fid].category === 'overworld' && C.fragmentSources[fid].combat && /^frag_(hunt|ow_frostmaw)/.test(fid)))])
  groups.push(['Legendary hunts', ids.filter(fid => /^frag_(hunt|ow_frostmaw)/.test(fid))])
  groups.forEach(g => {
    let rows = g[1].filter(fid => !missingOnly || !state.fragments[fid])
    if (!rows.length) return
    src.sendSuccess(Text.white(g[0]), false)
    rows.forEach(fid => {
      let d = C.fragmentSources[fid]
      let rec = state.fragments[fid]
      let who = rec ? (rec.n ? ` (${rec.n})` : ' (the community)') : ''
      if (!rec) {
        src.sendSuccess(Text.yellow(`  [ ] ${d.label}${d.combat ? ' (a fight)' : ' (no fighting)'}`), false)
        src.sendSuccess(Text.gray(`      ${d.how || ''} Quest: ${d.where || d.quest || d.milestone}.`), false)
      } else if (rec.s === 'applied') src.sendSuccess(Text.green(`  [*] ${d.label}${who}`), false)
      else src.sendSuccess(Text.aqua(total >= fgoal ? `  [+] ${d.label}${who}, extra: strengthens the Star Ward` : `  [~] ${d.label}${who}, echo waiting for the Observatory`), false)
    })
  })
  if (src.hasPermission(2)) src.sendSuccess(Text.darkGray(`  Operators: /winterbound fragments grant <source|all> [player]. Sources: ${ids.join(', ')}`), false)
  return 1
}
// Operator tool (permission 2): records a shard as if its deed had been done, through the normal ledger path, so
// echoes, keepsakes, milestones and the chapter's circles behave as in play. It does not complete the deed's quest.
const wbGrantFragmentCommand = (src, source, player) => {
  const C = wbC()
  const ids = Object.keys(C.fragmentSources)
  let wanted = source === 'all' ? ids : [C.fragmentSources[source] ? source : 'frag_' + source]
  if (!C.fragmentSources[wanted[0]]) { src.sendFailure(Text.of(`Unknown fragment source ${source}. Choose all or one of: ${ids.join(', ')}`)); return 0 }
  const state = wbLoad(src.server)
  if (!state) return 0
  const win = wbWindow(src.server)
  let done = []
  wanted.forEach(fid => {
    let milestone = !!C.fragmentSources[fid].milestone
    let r = wbRecordFragment(C, state, fid, player && !milestone ? String(player.uuid) : null, player && !milestone ? String(player.username) : '', win)
    if (r !== 'duplicate') done.push(`${fid}=${r}`)
  })
  wbSave(src.server, state)
  console.info(`[WinterBound ledger] operator fragment grant by ${src.player ? src.player.username : "console"}: ${done.join(', ') || 'nothing new'}`)
  src.sendSuccess(Text.gold(done.length ? `[WinterBound] Recorded ${done.length} Star Fragment(s): ${done.join(', ')}` : '[WinterBound] Those Star Fragments were already recorded.'), true)
  if (player) { let n = wbDeliver(src.server, player, wbLoad(src.server)); if (n > 0) player.tell(Text.gold(`[WinterBound] ${n} reward(s) delivered to your inventory.`)) }
  return done.length ? 1 : 0
}

ServerEvents.commandRegistry(event => {
  const { commands: Commands } = event
  const Strings = Java.loadClass('com.mojang.brigadier.arguments.StringArgumentType')
  const EntityArg = Java.loadClass('net.minecraft.commands.arguments.EntityArgument')
  event.register(Commands.literal('winterbound')
    .then(Commands.literal('project').executes(ctx => {
      const state = wbLoad(ctx.source.server)
      if (!state) return 0
      wbC().projectOrder.forEach(pid => ctx.source.sendSuccess(Text.gold(`[WinterBound] ${wbStatusLine(wbC(), state, pid)}`), false))
      return 1
    }))
    // beta.2: contributions are only taken at a Commission desk after a preview and [Confirm delivery]. The old
    // one-step command (and the desk fallback that called it) took items with no confirmation, so it now only explains.
    .then(Commands.literal('contribute').executes(ctx => wbContributeMoved(ctx.source.player))
      .then(Commands.argument('project', Strings.word()).executes(ctx => wbContributeMoved(ctx.source.player))))
    .then(Commands.literal('select').then(Commands.argument('project', Strings.word()).executes(ctx => {
      const player = ctx.source.player
      if (!player) return 0
      const pid = Strings.getString(ctx, 'project')
      if (pid !== 'auto' && wbC().projectOrder.indexOf(pid) < 0) { player.tell('Unknown project. See /winterbound project.'); return 0 }
      player.persistentData.putString('winterbound_offer_target', pid === 'auto' ? '' : pid)
      player.tell(pid === 'auto' ? 'Automatic offers will ask before choosing between multiple eligible projects.' : `Offering boxes now target ${pid}; capped offers will not be redirected.`)
      return 1
    })))
    .then(Commands.literal('scale').executes(ctx => {
      const state = wbLoad(ctx.source.server)
      if (!state) return 0
      const C = wbC()
      ctx.source.sendSuccess(Text.gold(`[WinterBound] Campaign scale: ${C.profiles[state.flags.profile] ? C.profiles[state.flags.profile].title : state.flags.profile}.`), false)
      Object.keys(C.profiles).forEach(k => ctx.source.sendSuccess(Text.gray(`  ${k}: ${C.profiles[k].title}, project goals x${C.profiles[k].scale}`), false))
      ctx.source.sendSuccess(Text.gray('The host chooses once, ideally before the first offering: /winterbound scale <profile>. Progress and rewards are kept if it changes later.'), false)
      return 1
    }).then(Commands.argument('profile', Strings.word()).executes(ctx => {
      const src = ctx.source
      const host = src.hasPermission(2) || (!src.server.isDedicated() && !!src.player && src.server.isSingleplayerOwner(src.player.gameProfile))
      if (!host) { src.sendFailure(Text.of('Only the host or an operator chooses the campaign scale.')); return 0 }
      const state = wbLoad(src.server)
      if (!state) return 0
      const C = wbC()
      const r = wbSetProfile(C, state, Strings.getString(ctx, 'profile'), wbWindow(src.server))
      if (r === 'unknown') { src.sendFailure(Text.of('Unknown profile. Choose solo, small, standard or large.')); return 0 }
      wbSave(src.server, state)
      src.server.players.forEach(p => p.tell(Text.gold(`[WinterBound] The campaign is now sized for: ${C.profiles[state.flags.profile].title}. Progress and rewards are kept.`)))
      console.info(`[WinterBound ledger] campaign profile ${r}: ${state.flags.profile}`)
      // A smaller profile can finish a project at once: hand out its milestone rewards and gifts now, as an
      // offering would, instead of leaving them until the next login or claim (found in a fresh world, 2026-12-03).
      src.server.players.forEach(p => {
        const n = wbDeliver(src.server, p, wbLoad(src.server))
        if (n > 0) p.tell(Text.gold(`[WinterBound] ${n} community reward(s) delivered to your inventory.`))
      })
      return 1
    })))
    // 0.10: the list explains every missing deed (what to do, and the quest that recovers it), grouped like the
    // Shards of the Fallen Star chapter. Operators can record a shard directly for testing or recovery.
    .then(Commands.literal('fragments').executes(ctx => wbFragmentList(ctx.source, false))
      .then(Commands.literal('missing').executes(ctx => wbFragmentList(ctx.source, true)))
      .then(Commands.literal('grant').requires(s => s.hasPermission(2))
        .then(Commands.argument('source', Strings.word()).executes(ctx => wbGrantFragmentCommand(ctx.source, Strings.getString(ctx, 'source'), ctx.source.player))
          .then(Commands.argument('player', EntityArg.player()).executes(ctx => wbGrantFragmentCommand(ctx.source, Strings.getString(ctx, 'source'), EntityArg.getPlayer(ctx, 'player')))))))
    .then(Commands.literal('contracts').executes(ctx => {
      Object.keys(wbC().contracts).forEach(id => { const d = wbC().contracts[id]; ctx.source.sendSuccess(Text.of(`${id}: ${d.count} ${d.item}; reward ${d.reward.count} ${d.reward.item}; ${d.perWindow} per ${d.windowDays || 1} game day(s).${d.requires ? ' Opens after ' + d.requires + '.' : ''}`), false) })
      const C = wbC()
      if (C.contractCoinCap) ctx.source.sendSuccess(Text.of(`At most ${C.contractDailyLimit} different short contracts per short window, and ${C.contractCoinCap.coins} Hearth Coins of contract pay per ${C.contractCoinCap.windowDays} game days.`), false)
      return 1
    }))
    // beta.2: [Deliver] shows what a contract takes and pays; only `contract <id> confirm` within a minute takes it.
    .then(Commands.literal('contract').executes(ctx => ctx.source.player ? wbContractPreview(ctx.source.server, ctx.source.player, 'daily_bread') : 0)
      .then(Commands.argument('contract', Strings.word()).executes(ctx => ctx.source.player ? wbContractPreview(ctx.source.server, ctx.source.player, Strings.getString(ctx, 'contract')) : 0)
        .then(Commands.literal('confirm').executes(ctx => ctx.source.player ? wbContractConfirm(ctx.source.server, ctx.source.player, Strings.getString(ctx, 'contract')) : 0))))
    .then(Commands.literal('claim').executes(ctx => {
      const player = ctx.source.player
      if (!player) return 0
      const refusal = wbPlayerEligibility(ctx.source.server, player)
      if (refusal) { player.tell(refusal); return 0 }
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
      if (ctx.source.server.scoreboard.getObjective('wb_dev') == null) { ctx.source.sendFailure(Text.red('Ledger reset is restricted to marked developer worlds.')); return 0 }
      wbSave(ctx.source.server, wbNewState())
      ctx.source.sendSuccess(Text.red('[WinterBound] Campaign ledger reset.'), false)
      return 1
    }))))
})
