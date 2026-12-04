// WinterBound: The Longest Night controller (0.6.0, original). Definitions: 60_longest_night_definitions.js.
// State (world data 'winterbound_night', JSON) is separate from the campaign ledger; the ledger records only the
// shared milestone and keyed personal rewards through global.wbLedgerApi.
//
// Phases: locked -> available -> preparing -> active <-> between -> completed
//         active/between -> failed (cooldown) | interrupted (save/quit, nobody present) -> preparing (resume)
// One attempt at a time, each with a stable attempt ID. Enemies spawn only at the confirmed site's arrival points.
// 0.9.1 siege: players fortify the arena; a night starts only if monsters can still walk to the ward, and from
// Standard up a stuck digger breaks the block in its way (permanent, owner decision; never block entities, the ward
// or its stations). The controller itself only swaps its own Ward Lanterns between lit and snuffed.
//
// Player commands:   /winterbound night [status|prepare <difficulty>|start]
// Host/operator:     /winterbound night site confirm | abandon

const WN_KEY = 'winterbound_night'
const WN_PHASES = ['locked', 'available', 'preparing', 'active', 'between', 'failed', 'interrupted', 'completed']
const wnD = () => global.WB_NIGHT

// ---- Pure logic -----------------------------------------------------------------------------------------------
const wnNew = () => ({ schema: 1, phase: 'locked', attempt: 0, attemptId: null, difficulty: null, site: null, stations: {},
  wave: 0, checkpoint: 0, integrity: 0, maxIntegrity: 0, queue: [], remaining: 0, repaired: 0, scale: 1,
  breakUntil: 0, cooldownUntil: 0, drainAt: 0, absentSince: 0, participants: {}, actions: {}, shields: {},
  victories: {}, history: [], generation: 0, live: {} })

const wnMigrate = n => {
  if (n == null) return wnNew()
  if (typeof n !== 'object' || Array.isArray(n) || n.schema !== 1 || WN_PHASES.indexOf(n.phase) < 0) throw new Error('Unsupported night state; operator review required')
  let fresh = wnNew()
  Object.keys(fresh).forEach(k => { if (n[k] === undefined) n[k] = fresh[k] })
  if (!n.stations || !n.participants || !n.live || !Array.isArray(n.history) || !Array.isArray(n.queue)) throw new Error('Malformed night state; operator review required')
  return n
}

const wnLog = (n, entry) => { n.history.push(entry); if (n.history.length > 50) n.history.splice(0, n.history.length - 50) }
const wnBusy = n => ['preparing', 'active', 'between'].indexOf(n.phase) >= 0
const wnPosKey = p => `${Math.floor(p.x)},${Math.floor(p.y)},${Math.floor(p.z)}`
const wnDist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const wnValidPos = p => p && [p.x, p.y, p.z].every(v => typeof v === 'number' && isFinite(v)) && Math.abs(p.x) < 29999900 && Math.abs(p.z) < 29999900 && p.y > -60 && p.y < 310
const wnMarker = n => /^night[1-9][0-9]*$/.test(n.attemptId || '') && Number.isInteger(n.generation) && n.generation > 0 ? `wb_night_${n.attemptId}_g${n.generation}` : null

// Prerequisite milestones decide locked/available. Busy, failed, interrupted and completed phases are kept.
const wnRefresh = (n, met) => {
  if (n.phase === 'locked' && met) n.phase = 'available'
  else if (n.phase === 'available' && !met) n.phase = 'locked'
  return n.phase
}

// A placed core proposes a site; nothing happens until a host or operator confirms it.
const wnProposeSite = (D, n, site) => {
  if (wnBusy(n) || n.phase === 'interrupted') return 'busy'
  if (n.site && n.site.confirmed && wnPosKey(n.site) !== wnPosKey(site)) return 'exists'
  if (!wnValidPos(site) || !Array.isArray(site.arrivals) || site.arrivals.some(p => !wnValidPos(p) || wnDist(p, site) > D.arenaRadius + 1 || Math.abs(p.y - site.y) > 6)) return 'invalid'
  if (D.dimensions.indexOf(site.dim) < 0) return 'dimension'
  n.site = { dim: site.dim, x: Math.floor(site.x), y: Math.floor(site.y), z: Math.floor(site.z), confirmed: false, arrivals: site.arrivals || [], report: site.report || {}, bounds: { radius: D.leashRadius, minY: site.y - 20, maxY: site.y + 20 } }
  n.stations = {}
  return 'proposed'
}
const wnConfirmSite = (n, by) => {
  if (!n.site) return 'none'
  if (n.site.confirmed) return 'duplicate'
  if (!n.site.arrivals || n.site.arrivals.length < 2) return 'arrivals'
  n.site.confirmed = true
  n.site.confirmedBy = String(by || '')
  return 'confirmed'
}
const wnRemoveSite = (n, pos) => {
  if (!n.site || wnPosKey(n.site) !== wnPosKey(pos)) return 'other'
  if (wnBusy(n) || n.phase === 'interrupted') return 'busy'
  n.site = null
  n.stations = {}
  return 'removed'
}
const wnAddStation = (D, n, type, pos) => {
  if (!n.site || !n.site.confirmed || !D.maxStations[type]) return 'nosite'
  if (!wnValidPos(pos)) return 'far'
  if (wnDist(n.site, pos) > D.stationRadius || Math.abs(pos.y - n.site.y) > 8) return 'far'
  let key = wnPosKey(pos)
  if (n.stations[key]) return 'duplicate'
  let count = 0
  Object.keys(n.stations).forEach(k => { if (n.stations[k].type === type) count++ })
  if (count >= D.maxStations[type]) return 'full'
  n.stations[key] = { type: type, x: Math.floor(pos.x), y: Math.floor(pos.y), z: Math.floor(pos.z) }
  return 'added'
}
const wnRemoveStation = (n, pos) => { const key = wnPosKey(pos); if (!n.stations[key]) return 'none'; delete n.stations[key]; return 'removed' }

const wnScale = (D, players) => {
  const n = Math.max(1, Math.floor(players) || 1)
  const table = D.scaleByPlayers
  if (Array.isArray(table) && table.length) return Math.min(D.maxScale, table[Math.min(n, table.length) - 1])
  return Math.min(D.maxScale, 1 + (D.scalePerPlayer || 0) * (n - 1))
}
// Field size and Herald health also follow the preparation snapshot.
const wnMaxActive = (D, diff, players) => Math.min(D.difficulties[diff].activeCap || 24, D.difficulties[diff].maxActive + (D.activePerPlayer || 0) * Math.max(0, Math.min(10, players) - 1))
const wnHeraldHealth = (D, diff, players) => Math.min(4000, Math.round(D.difficulties[diff].heraldHealth * (1 + (D.heraldPerPlayer || 0) * Math.max(0, Math.min(10, players) - 1))))
const wnEscortQueue = (D, diff, scale) => {
  let out = []
  ;(D.difficulties[diff].escort || []).forEach(entry => { for (let i = 0, c = Math.max(1, Math.round(entry[1] * scale)); i < c; i++) out.push(entry[0]) })
  return out
}
// The Frost Herald's second phase: at half health, once per attempt, it calls its escort. Queue and remaining grow
// together, so the enemy-count invariant holds. Returns the number of enemies added.
const wnHeraldPhase = (D, n) => {
  if (n.phase !== 'active' || n.heraldCalled || n.wave < D.difficulties[n.difficulty].waves.length) return 0
  n.heraldCalled = true
  const add = wnEscortQueue(D, n.difficulty, n.scale)
  add.forEach(k => n.queue.push(k))
  n.remaining += add.length
  wnLog(n, { k: 'herald_phase', a: n.attemptId, add: add.length })
  return add.length
}
const wnWaveQueue = (D, diff, wave, scale) => {
  let out = []
  ;(D.difficulties[diff].waves[wave - 1] || []).forEach(entry => {
    let count = D.enemies[entry[0]].finale ? entry[1] : Math.max(1, Math.round(entry[1] * scale))
    for (let i = 0; i < count; i++) out.push(entry[0])
  })
  return out
}

// Preparation: a new attempt, or resuming an interrupted one from its last completed wave (same difficulty).
const wnPrepare = (D, n, diff, players, extraFragments, now) => {
  if (!n.site || !n.site.confirmed) return 'nosite'
  if (n.phase === 'interrupted') {
    n.phase = 'preparing'
    wnLog(n, { k: 'resume', a: n.attemptId, from: n.checkpoint })
    return 'resumed'
  }
  if (['available', 'failed', 'completed'].indexOf(n.phase) < 0) return n.phase === 'locked' ? 'locked' : 'busy'
  if (n.phase === 'failed' && now < n.cooldownUntil) return 'cooldown'
  let def = D.difficulties[diff]
  if (!def) return 'difficulty'
  n.attempt += 1
  n.attemptId = `night${n.attempt}`
  n.difficulty = diff
  n.scale = wnScale(D, players)
  n.maxActive = wnMaxActive(D, diff, players)
  n.heraldHealth = wnHeraldHealth(D, diff, players)
  n.heraldCalled = false
  n.wave = 0
  n.checkpoint = 0
  n.maxIntegrity = def.integrity + Math.min(def.fragmentCap >= 0 ? Math.min(def.fragmentCap, D.extraFragmentCap) : D.extraFragmentCap, D.extraFragmentBonus * Math.max(0, extraFragments))
  n.integrity = n.maxIntegrity
  n.queue = []
  n.remaining = 0
  n.repaired = 0
  n.participants = {}
  n.actions = {}
  n.shields = {}
  n.settled = false
  n.phase = 'preparing'
  wnLog(n, { k: 'prepare', a: n.attemptId, d: diff, players: players, integrity: n.integrity })
  return 'prepared'
}

const wnBeginWave = (D, n, wave, now) => {
  n.phase = 'active'
  n.wave = wave
  n.queue = wnWaveQueue(D, n.difficulty, wave, n.scale)
  n.heraldCalled = false
  n.remaining = n.queue.length
  n.repaired = 0
  n.drainAt = now + D.lanternDrainSeconds * 20
  n.absentSince = 0
  wnLog(n, { k: 'wave', a: n.attemptId, w: wave, enemies: n.remaining })
}
const wnStart = (D, n, now) => {
  if (n.phase !== 'preparing') return n.phase === 'active' || n.phase === 'between' ? 'running' : 'notready'
  n.generation++
  n.live = {}
  wnBeginWave(D, n, n.checkpoint + 1, now)
  return 'started'
}

// An event enemy of the current attempt died (any cause, including a ward breach).
const wnEnemyGone = (n, attemptId) => {
  if (attemptId !== n.attemptId || n.phase !== 'active') return false
  n.remaining = Math.max(0, n.remaining - 1)
  return true
}

const wnFail = (D, n, now, reason) => {
  n.phase = 'failed'
  n.cooldownUntil = now + D.difficulties[n.difficulty].cooldownTicks
  n.queue = []
  n.remaining = 0
  wnLog(n, { k: 'failed', a: n.attemptId, w: n.wave, reason: reason })
  return 'failed'
}
const wnDamage = (D, n, amount, now, reason) => {
  if (n.phase !== 'active' && n.phase !== 'between') return 'idle'
  n.integrity = Math.max(0, n.integrity - amount)
  if (n.integrity <= 0) return wnFail(D, n, now, reason)
  return 'damaged'
}
// Repairs are bounded by the difficulty's per-wave repair cap and the ward's maximum.
const wnRepair = (D, n, amount) => {
  if (!wnBusy(n)) return 0
  let cap = D.difficulties[n.difficulty].repairCap
  let room = Math.max(0, Math.min(n.maxIntegrity - n.integrity, cap - n.repaired))
  let add = Math.min(room, amount)
  n.integrity += add
  n.repaired += add
  return add
}

const wnComplete = (n) => {
  n.phase = 'completed'
  n.victories[n.difficulty] = true
  n.queue = []
  n.remaining = 0
  wnLog(n, { k: 'dawn', a: n.attemptId, d: n.difficulty, integrity: n.integrity })
  return 'completed'
}

// Advance on a timer tick. Returns an event string for the world binding to present.
const wnTick = (D, n, now) => {
  if (n.phase === 'active' && n.remaining <= 0 && n.queue.length === 0) {
    n.checkpoint = n.wave
    if (n.wave >= D.difficulties[n.difficulty].waves.length) return wnComplete(n)
    n.phase = 'between'
    n.breakUntil = now + D.difficulties[n.difficulty].breakSeconds * 20
    wnLog(n, { k: 'cleared', a: n.attemptId, w: n.wave })
    return 'cleared'
  }
  if (n.phase === 'between' && now >= n.breakUntil) { wnBeginWave(D, n, n.wave + 1, now); return 'wave' }
  return 'none'
}

// Save/quit or a world restart while a night is running: keep the checkpoint, remove nothing from the ledger.
const wnInterrupt = (n, reason) => {
  if (!wnBusy(n)) return 'idle'
  n.phase = 'interrupted'
  n.queue = []
  n.remaining = 0
  wnLog(n, { k: 'interrupted', a: n.attemptId, w: n.checkpoint, reason: reason })
  return 'interrupted'
}
// Host/operator abandons an attempt: no cooldown, nothing awarded, checkpoint discarded.
const wnAbandon = (n) => {
  if (!wnBusy(n) && n.phase !== 'interrupted') return 'idle'
  wnLog(n, { k: 'abandoned', a: n.attemptId, w: n.wave })
  n.phase = 'available'
  n.participants = {}
  n.queue = []
  n.remaining = 0
  n.checkpoint = 0
  return 'abandoned'
}

// Participation: points per role, recorded only for real actions during a busy phase.
const wnAward = (n, uuid, role, points) => {
  if (!wnBusy(n) || !uuid) return 0
  let rec = n.participants[uuid] || { points: 0, roles: {} }
  rec.points = Math.min(1000, rec.points + points)
  rec.roles[role] = Math.min(1000, (rec.roles[role] || 0) + points)
  n.participants[uuid] = rec
  return points
}
const wnActionAllowed = (D, n, uuid) => {
  let key = `${uuid}|${n.wave}`
  let used = n.actions[key] || 0
  if (used >= D.actionsPerWave) return false
  n.actions[key] = used + 1
  return true
}
const wnRewardsFor = (D, n, uuid) => {
  let rec = n.participants[uuid]
  if (!rec || rec.points < D.minPoints || n.phase !== 'completed') return []
  let def = D.difficulties[n.difficulty]
  let out = [{ key: D.rewards.medal.key, reward: { item: D.rewards.medal.item, count: D.rewards.medal.count } },
    { key: D.rewards.tokens.keyPrefix + n.difficulty, reward: { item: D.rewards.tokens.item, count: def.tokens } }]
  if (def.trophy) out.push({ key: D.rewards.trophy.key, reward: { item: D.rewards.trophy.item, count: D.rewards.trophy.count } })
  return out
}

// Route check (0.9.1): can a walking monster get from any arrival point to the ward? Pure breadth-first search over
// feet positions; the world binding supplies open(x,y,z) (no collision) and floor(x,y,z) (something to stand on).
// Moves: four directions, up one block (with head room to jump) or down up to three. Bounded by the arena.
const wnRouteOpen = (D, site, arrivals, open, floor, limit) => {
  let R = D.arenaRadius + 2, H = D.pathHeight || 12, goal = D.breachRadius + 1.5, cap = limit || 80000
  let stand = (x, y, z) => open(x, y, z) && open(x, y + 1, z) && floor(x, y - 1, z)
  let seen = {}
  let queue = []
  ;(arrivals || []).forEach(p => { if (stand(p.x, p.y, p.z)) { seen[`${p.x},${p.y},${p.z}`] = 1; queue.push([p.x, p.y, p.z]) } })
  let head = 0
  while (head < queue.length) {
    if (head > cap) return false
    let c = queue[head++]
    if (Math.hypot(c[0] - site.x, c[2] - site.z) <= goal && Math.abs(c[1] - site.y) <= 3) return true
    for (let d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      let x = c[0] + d[0], z = c[2] + d[1]
      if (Math.hypot(x - site.x, z - site.z) > R) continue
      for (let dy of [0, 1, -1, -2, -3]) {
        let y = c[1] + dy
        if (Math.abs(y - site.y) > H) continue
        if (dy === 1 && !open(c[0], c[1] + 2, c[2])) continue
        if (dy < 0 && !(open(x, c[1], z) && open(x, c[1] + 1, z))) continue // step off the edge first
        if (!stand(x, y, z)) continue
        let key = `${x},${y},${z}`
        if (!seen[key]) { seen[key] = 1; queue.push([x, y, z]) }
        break
      }
    }
  }
  return false
}

// Dig tiers (0.9.1). b describes one block: hardness, open (no collision), entity, fluid, id and tool tags.
// Never breakable at any tier: block entities (chests, machines), fluids, unbreakable blocks and WinterBound blocks.
let wnCanBreak = (tier, b) => {
  if (!b || b.open || b.entity || b.fluid || !(b.hardness >= 0) || String(b.id).indexOf('winterbound:') === 0) return false
  let soft = b.hardness <= 3 && (b.hardness <= 0.8 || !!b.axe || !!b.shovel || !!b.leaves || !!b.wool)
  let stone = soft || (!!b.pickaxe && !b.needsIron && !b.needsDiamond && b.hardness <= 6)
  let iron = stone || (!!b.pickaxe && !b.needsDiamond && b.hardness <= 25)
  return tier === 'soft' ? soft : tier === 'stone' ? stone : tier === 'iron' ? iron : tier === 'any' ? b.hardness <= 50 : false
}

// RC4 siege safety: an event enemy's explosion (a creeper sapper) may break ordinary blocks inside the arena, which is
// permanent by design, but never a block entity (chest, barrel, machine), a fluid, an unbreakable block, a WinterBound
// block (the Star Ward and its stations) or anything outside the arena circle, so nearby homes are untouched.
// Without a registered site nothing is broken.
let wnBlastKeeps = (b, site, radius, x, z) => {
  if (!site || !b) return true
  let dx = x - site.x, dz = z - site.z
  if (dx * dx + dz * dz > radius * radius) return true
  return !!b.entity || !!b.fluid || !(b.hardness >= 0) || String(b.id).indexOf('winterbound:') === 0
}

// Configuration check (also run by tools/Test-LongestNight.mjs).
const wnValidate = D => {
  let errors = []
  try {
  if (!D || !D.difficulties || !D.enemies || !D.stations) return ['missing definitions']
  let whole = (v, low, high) => Number.isInteger(v) && v >= low && v <= high
  Object.keys(D.difficulties).forEach(k => {
    let d = D.difficulties[k]
    if (!whole(d.integrity, 1, 1000) || !whole(d.maxActive, 1, d.activeCap || 24) || !whole(d.breakSeconds, 10, 300) || !whole(d.cooldownTicks, 0, 120000) || !whole(d.repairCap, 1, 100) || !whole(d.breachDamage, 1, 100) || !whole(d.heraldHealth, 1, 4000) || !whole(d.snuffPerWave, 0, 8)) errors.push(`${k}: invalid limits`)
    if (d.activeCap !== undefined && !whole(d.activeCap, 24, 40)) errors.push(`${k}: activeCap 24-40`)
    if ((D.digTiers || ['none']).indexOf(d.dig || 'none') < 0 || !(d.digSeconds === undefined || whole(d.digSeconds, 0, 30)) || (d.dig && d.dig !== 'none' && !(d.digSeconds > 0))) errors.push(`${k}: invalid dig tier`)
    if (!Array.isArray(d.waves) || !d.waves.length || d.waves.length > 10) { errors.push(`${k}: 1-10 waves`); return }
    d.waves.forEach((w, i) => w.forEach(e => { if (!D.enemies[e[0]] || !Number.isInteger(e[1]) || !(e[1] > 0)) errors.push(`${k} wave ${i + 1}: bad enemy ${e[0]}`) }))
    let last = d.waves[d.waves.length - 1]
    if (!last.some(e => (D.enemies[e[0]] || {}).finale)) errors.push(`${k}: last wave needs the finale`)
    if (!whole(d.tokens, 1, 3)) errors.push(`${k}: tokens 1-3`)
    let biggest = 0
    d.waves.forEach((w, i) => { let t = 0; w.forEach(e => { t += (D.enemies[e[0]] || {}).finale ? e[1] : Math.round(e[1] * D.maxScale) }); if (i === d.waves.length - 1) (d.escort || []).forEach(e => { t += Math.round(e[1] * D.maxScale) }); biggest = Math.max(biggest, t) })
    ;(d.escort || []).forEach(e => { if (!D.enemies[e[0]] || D.enemies[e[0]].finale || !Number.isInteger(e[1]) || !(e[1] > 0)) errors.push(`${k}: bad escort ${e[0]}`) })
    if (d.fragmentCap !== undefined && !whole(d.fragmentCap, 0, 25)) errors.push(`${k}: fragmentCap 0-25`)
    if (biggest > ((d.activeCap || 24) > 24 ? 160 : 60)) errors.push(`${k}: a scaled wave exceeds ${(d.activeCap || 24) > 24 ? 160 : 60} enemies`)
  })
  if (!(D.leashRadius > D.arenaRadius && D.breachRadius < D.stationRadius && D.stationRadius < D.arenaRadius && D.participantRadius > D.arenaRadius && D.minPoints > 0)) errors.push('radii/minPoints inconsistent')
  if (D.scaleByPlayers !== undefined && !(Array.isArray(D.scaleByPlayers) && D.scaleByPlayers.length >= 1 && D.scaleByPlayers.length <= 10 && D.scaleByPlayers.every((v, i, a) => v >= 1 && v <= D.maxScale && (i === 0 || v >= a[i - 1])))) errors.push('scaleByPlayers must rise from 1 within maxScale')
  if (!((D.activePerPlayer || 0) >= 0 && (D.activePerPlayer || 0) <= 2 && (D.heraldPerPlayer || 0) >= 0 && (D.heraldPerPlayer || 0) <= 0.5)) errors.push('invalid per-player limits')
  if (!(D.maxScale >= 1 && D.maxScale <= 4 && (D.scalePerPlayer === undefined || D.scalePerPlayer >= 0) && D.actionsPerWave > 0 && D.actionsPerWave <= 12 && D.lanternDrainSeconds >= 2 && D.absentGraceSeconds >= 5)) errors.push('invalid scaling/action/timer limits')
  if (!whole(D.minPoints, 1, 1000) || !whole(D.extraFragmentCap, 0, 25) || !whole(D.extraFragmentBonus, 0, 5)) errors.push('invalid reward/fragment limits')
  // Reviewed vanilla roster (0.9.1): no flying or block-placing enemies; creepers and ravagers are siege tools.
  Object.keys(D.enemies).forEach(k => { if (['minecraft:zombie', 'minecraft:husk', 'minecraft:stray', 'minecraft:spider', 'minecraft:creeper', 'minecraft:witch', 'minecraft:vindicator', 'minecraft:evoker', 'minecraft:ravager'].indexOf(D.enemies[k].id) < 0) errors.push('unreviewed enemy: ' + k) })
  } catch (e) { errors.push('malformed definitions: ' + e) }
  return errors
}

// ---- World binding ---------------------------------------------------------------------------------------------
// One shared in-memory state per loaded world: handlers that fire inside the controller loop (an enemy's death
// during a breach) update the same object instead of overwriting each other's saves. Reset on world load and /reload.
// Mutable controller state lives on `global`, read at call time. KubeJS can load server scripts more than once (for
// example while a new world is created) and command callbacks may keep the closure of an earlier load; state held in
// script-level variables would then split between event handlers and commands. Each load starts a fresh holder, so a
// reload still re-reads the saved night and interrupts a running one (wnMem().recovery).
global.wbNightMem = { cache: null, recovery: false, stuck: {}, route: {} }
const wnMem = () => global.wbNightMem || (global.wbNightMem = { cache: null, recovery: false, stuck: {}, route: {} })
const wnLoad = server => {
  if (wnMem().cache) return wnMem().cache
  try { let raw = server.persistentData.getString(WN_KEY); wnMem().cache = wnMigrate(raw && raw.length ? JSON.parse(raw) : null); wnMem().recovery = wnBusy(wnMem().cache); return wnMem().cache } catch (e) { console.error('[WinterBound night] unreadable state: ' + e); return null }
}
const wnSave = (server, n) => { wnMem().cache = n; server.persistentData.putString(WN_KEY, JSON.stringify(n)) }
const wnNow = server => Number(server.overworld().time)
const wnApi = () => global.wbLedgerApi
const wnPrereqs = (server, ledger) => wnD().prerequisites.every(m => wnApi().reached(ledger, m))
const wnLevel = (server, n) => server.getLevel(n.site.dim)
const wnCmd = (server, cmd) => server.runCommandSilent(cmd)
const wnAt = n => `execute in ${n.site.dim} positioned ${n.site.x + 0.5} ${n.site.y} ${n.site.z + 0.5} run`
const wnNearby = (server, n) => {
  let out = []
  if (!n.site) return out
  server.players.forEach(p => { if (String(p.level.dimension) === n.site.dim && Math.hypot(p.x - n.site.x - 0.5, p.y - n.site.y, p.z - n.site.z - 0.5) <= wnD().participantRadius && wnEligible(server, p)) out.push(p) })
  return out
}
const wnTell = (server, n, msg) => wnNearby(server, n).forEach(p => p.tell(msg))
const wnActionBar = (server, n, text) => { if (n.site) wnCmd(server, `${wnAt(n)} title @a[distance=..${wnD().participantRadius}] actionbar {"text":"${text.replace(/"/g, "'")}","color":"aqua"}`) }

const wnBar = (server, n) => {
  wnCmd(server, 'bossbar add winterbound:night "Star Ward"')
  if (!n.site || ['active', 'between', 'preparing'].indexOf(n.phase) < 0) { wnCmd(server, 'bossbar set winterbound:night visible false'); return }
  let def = wnD().difficulties[n.difficulty]
  let label = n.phase === 'preparing' ? `Star Ward - ${def.title}: preparing` : `Star Ward - ${def.title}: wave ${n.wave}/${def.waves.length}${n.phase === 'between' ? ' (respite)' : ''}`
  wnCmd(server, `bossbar set winterbound:night name "${label}"`)
  wnCmd(server, `bossbar set winterbound:night color ${n.integrity > n.maxIntegrity * 0.5 ? 'blue' : n.integrity > n.maxIntegrity * 0.25 ? 'yellow' : 'red'}`)
  wnCmd(server, `bossbar set winterbound:night max ${Math.max(1, n.maxIntegrity)}`)
  wnCmd(server, `bossbar set winterbound:night value ${Math.max(0, Math.floor(n.integrity))}`)
  wnCmd(server, `${wnAt(n)} bossbar set winterbound:night players @a[distance=..${wnD().participantRadius}]`)
  wnCmd(server, 'bossbar set winterbound:night visible true')
}

const WN_AABB = Java.loadClass('net.minecraft.world.phys.AABB')
const wnEventEnemies = (server, n, all) => {
  let out = []
  if (!n.site) return out
  let level = wnLevel(server, n)
  if (!level) return out
  let r = wnD().leashRadius + 16
  let entities = all ? level.getEntities() : level.getEntitiesWithin(new WN_AABB(n.site.x-r, n.site.y-40, n.site.z-r, n.site.x+r, n.site.y+40, n.site.z+r))
  // Secondary entities (vexes an event evoker summons) are owned but never counted; only a full clear removes them.
  entities.forEach(e => { if (e.tags.contains('winterbound_night_owned') && (e.tags.contains('wb_night') || (all && e.tags.contains('wb_night_secondary'))) && (all || !e.tags.contains('wb_night_projectile'))) out.push(e) })
  return out
}
// Discard rather than kill: cleanup is never a defence action, loot source or wave death.
const wnClearEnemies = (server, n) => {
  wnEventEnemies(server, n, true).forEach(e => { if (e.tags.contains('wb_night_' + n.attemptId)) e.discard() })
  n.live = {}
  wnMem().stuck = {}
}

const wnSpawn = (server, n, kind, index) => {
  let D = wnD()
  let def = D.enemies[kind]
  let level = wnLevel(server, n)
  let list = n.site.arrivals
  let p = null
  for (let i = 0; i < list.length && !p; i++) { let c = list[(index + i) % list.length]; if (wnArrivalSafe(level, c)) p = c } // a fort over one arrival closes only that one
  if (!p) return false
  let extra = def.nbt ? def.nbt + ',' : ''
  let hp = n.heraldHealth > 0 ? n.heraldHealth : D.difficulties[n.difficulty].heraldHealth
  if (def.finale) extra += `Health:${hp}f,Attributes:[{Name:"generic.max_health",Base:${hp}d},{Name:"generic.follow_range",Base:64d}],`
  let nbt = `{${extra}Tags:["wb_night","winterbound_night_owned","wb_night_${n.attemptId}","${wnMarker(n)}","wb_night_k_${kind}"${def.finale ? ',"wb_night_herald"' : ''}],CanPickUpLoot:0b,PersistenceRequired:1b,DeathLootTable:"minecraft:empty"}`
  if (wnCmd(server, `execute in ${n.site.dim} run summon ${def.id} ${p.x + 0.5} ${p.y} ${p.z + 0.5} ${nbt}`) < 1) return false
  if (def.finale) wnTell(server, n, Text.aqua('[Longest Night] The Frost Herald strides out of the dark. Hold the ward!'))
  return true
}

const wnSetLanterns = (server, n, lit, limit) => {
  let changed = 0
  if (!n.site) return 0
  let level = wnLevel(server, n)
  if (!level) return 0
  let from = lit ? 'winterbound:ward_lantern_snuffed' : 'winterbound:ward_lantern'
  let to = lit ? 'winterbound:ward_lantern' : 'winterbound:ward_lantern_snuffed'
  Object.keys(n.stations).forEach(k => {
    let s = n.stations[k]
    if (s.type !== 'lantern' || changed >= limit) return
    let block = level.getBlock(s.x, s.y, s.z)
    if (String(block.id) !== from) return
    block.set(to)
    changed++
  })
  return changed
}
const wnSnuffedCount = (server, n) => {
  let c = 0
  let level = n.site && wnLevel(server, n)
  if (!level) return 0
  Object.keys(n.stations).forEach(k => { let s = n.stations[k]; if (s.type === 'lantern' && String(level.getBlock(s.x, s.y, s.z).id) === 'winterbound:ward_lantern_snuffed') c++ })
  return c
}

const wnFinish = (server, n, result) => {
  wnClearEnemies(server, n)
  wnSetLanterns(server, n, true, 99)
  wnBar(server, n)
  let api = wnApi()
  if (result !== 'completed') return
  let ledger = api.load(server)
  if (!ledger) return
  let shared = api.recordEventVictory(ledger, wnD().project, api.window(server))
  if (shared !== 'applied' && shared !== 'duplicate') { console.error('[WinterBound night] completed attempt awaits campaign reconciliation: ' + shared); return }
  let granted = 0
  Object.keys(n.participants).forEach(uuid => wnRewardsFor(wnD(), n, uuid).forEach(r => { if (api.grantKeyed(ledger, uuid, r.key, r.reward) === 'granted') granted++ }))
  api.save(server, ledger)
  n.settled = true
  wnSave(server, n)
  server.players.forEach(p => api.deliver(server, p, api.load(server)))
  console.info(`[WinterBound night] ${n.attemptId} survived on ${n.difficulty}: shared ${shared}, ${granted} personal reward(s)`)
  if (n.site) {
    wnCmd(server, `${wnAt(n)} particle minecraft:end_rod ~ ~3 ~ 3 4 3 0.05 400 force`)
    wnCmd(server, `${wnAt(n)} playsound minecraft:ui.toast.challenge_complete master @a[distance=..64] ~ ~ ~ 1 1`)
    wnCmd(server, `${wnAt(n)} title @a[distance=..${wnD().participantRadius}] title {"text":"Dawn","color":"gold"}`)
    wnCmd(server, `${wnAt(n)} title @a[distance=..${wnD().participantRadius}] subtitle {"text":"The Star Ward held through the Longest Night","color":"aqua"}`)
  }
  server.players.forEach(p => {
    let rec = n.participants[String(p.uuid)]
    if (!rec) p.tell(Text.gold('[Longest Night] The settlement survived the Longest Night. Christmas Reborn awaits.'))
    else if (rec.points < wnD().minPoints) p.tell(Text.gray(`[Longest Night] Dawn! You were there, but personal recognition needs at least ${wnD().minPoints} station or defence points (you have ${rec.points}).`))
    else p.tell(Text.gold(`[Longest Night] Dawn! Your watch earned ${rec.points} points. Your keepsakes are delivered or waiting (/winterbound claim).`))
  })
}

// Per-player best records for quest tasks (kept on the player; never used for rewards).
const wnPlayerRecord = (player, n, victory) => {
  let uuid = String(player.uuid)
  let rec = n.participants[uuid]
  if (!rec) return
  let data = player.persistentData
  let best = data.getCompound('winterbound_night')
  best.putInt('wave', Math.max(Number(best.getInt('wave')), n.checkpoint))
  if (victory && rec.points >= wnD().minPoints) {
    best.putBoolean('victory_' + n.difficulty, true)
    if (!(rec.roles.defense > 0)) best.putBoolean('support_victory', true)
    if (n.integrity >= n.maxIntegrity * 0.75) best.putBoolean('flawless', true)
    if (['defense', 'medicine', 'repair', 'meals', 'light'].every(r => (rec.roles[r] || 0) > 0)) best.putBoolean('all_roles', true)
  }
  data.put('winterbound_night', best)
}
const wnCountRole = (player, role, points) => {
  let best = player.persistentData.getCompound('winterbound_night')
  best.putInt('role_' + role, Math.min(1000, Number(best.getInt('role_' + role)) + points))
  player.persistentData.put('winterbound_night', best)
}

const wnEligible = (server, player) => !!global.wbProductionEligibility && !global.wbProductionEligibility(server, player)
const wnAtSite = (server, n, player) => n.site && wnNearby(server, n).some(p => String(p.uuid) === String(player.uuid))
const wnArrivalSafe = (level, p) => {
  if (!level || !wnValidPos(p) || !level.hasChunk(Math.floor(p.x / 16), Math.floor(p.z / 16))) return false
  let ground = level.getBlock(p.x, p.y - 1, p.z)
  let feet = level.getBlock(p.x, p.y, p.z)
  let standing = feet.blockState.isAir() || String(feet.id) === 'minecraft:snow'
  return ground.blockState.isCollisionShapeFullBlock(level, ground.pos) && standing && level.getBlock(p.x, p.y + 1, p.z).blockState.isAir() && level.getBlock(p.x, p.y + 2, p.z).blockState.isAir()
}
const wnSiteSafe = (server, n) => n.site && n.site.confirmed && wnLevel(server, n) && wnLevel(server, n).hasChunk(Math.floor(n.site.x / 16), Math.floor(n.site.z / 16)) && String(wnLevel(server, n).getBlock(n.site.x, n.site.y, n.site.z).id) === 'winterbound:star_ward' && n.site.arrivals.length >= 2 && n.site.arrivals.some(p => wnArrivalSafe(wnLevel(server, n), p))

// ---- Siege (0.9.1) ---------------------------------------------------------------------------------------------
const WN_POS = Java.loadClass('net.minecraft.core.BlockPos')
const WN_BLOCK_TAGS = Java.loadClass('net.minecraft.tags.BlockTags')
const WN_FLUID_TAGS = Java.loadClass('net.minecraft.tags.FluidTags')
// Route check against the world. Unloaded chunks count as open ground (never a false "walled in"); water is
// swimmable; lava blocks the way. Bounded by the arena and the BFS node cap.
const wnWorldRoute = (server, n) => {
  let level = wnLevel(server, n)
  if (!level || !n.site) return true
  let memo = {}
  let kind = (x, y, z) => {
    let k = x + ',' + y + ',' + z
    let v = memo[k]
    if (v !== undefined) return v
    if (!level.hasChunk(x >> 4, z >> 4)) v = 2
    else {
      let pos = new WN_POS(x, y, z)
      let st = level.getBlockState(pos)
      let fluid = st.getFluidState()
      if (fluid.is(WN_FLUID_TAGS.LAVA)) v = 3
      else if (fluid.is(WN_FLUID_TAGS.WATER)) v = 2
      else v = st.getCollisionShape(level, pos).isEmpty() ? 0 : 1
    }
    memo[k] = v
    return v
  }
  let arrivals = n.site.arrivals.filter(p => wnArrivalSafe(level, p))
  if (!arrivals.length) return false
  return wnRouteOpen(wnD(), n.site, arrivals, (x, y, z) => { let v = kind(x, y, z); return v === 0 || v === 2 }, (x, y, z) => { let v = kind(x, y, z); return v === 1 || v === 2 })
}
const wnRouteNow = (server, n) => {
  let ok = true
  try { ok = wnWorldRoute(server, n) } catch (err) { console.error('[WinterBound night] route check failed: ' + err) }
  wnMem().route = { ok: ok, at: wnNow(server) }
  return ok
}
const wnBlockInfo = (level, x, y, z) => {
  let pos = new WN_POS(x, y, z)
  let st = level.getBlockState(pos)
  return {
    pos: pos, id: String(level.getBlock(x, y, z).id), open: st.getCollisionShape(level, pos).isEmpty(), entity: st.hasBlockEntity(),
    fluid: !st.getFluidState().isEmpty(), hardness: Number(st.getDestroySpeed(level, pos)),
    axe: st.is(WN_BLOCK_TAGS.MINEABLE_WITH_AXE), shovel: st.is(WN_BLOCK_TAGS.MINEABLE_WITH_SHOVEL), pickaxe: st.is(WN_BLOCK_TAGS.MINEABLE_WITH_PICKAXE),
    leaves: st.is(WN_BLOCK_TAGS.LEAVES), wool: st.is(WN_BLOCK_TAGS.WOOL), needsIron: st.is(WN_BLOCK_TAGS.NEEDS_IRON_TOOL), needsDiamond: st.is(WN_BLOCK_TAGS.NEEDS_DIAMOND_TOOL)
  }
}
const wnRole = (D, e) => { for (let k in D.enemies) if (e.tags.contains('wb_night_k_' + k)) return D.enemies[k].role || 'digger'; return 'digger' }
// The cells in front of an enemy, toward its goal: the dominant axis, so a wall is always met square on.
const wnFront = (e, goal) => {
  let dx = goal.x - e.x, dz = goal.z - e.z
  let bx = Math.floor(e.x), bz = Math.floor(e.z)
  return Math.abs(dx) >= Math.abs(dz) ? { x: bx + (dx > 0 ? 1 : -1), z: bz } : { x: bx, z: bz + (dz > 0 ? 1 : -1) }
}
const wnDig = (level, tier, e, goal) => {
  let f = wnFront(e, goal)
  let fy = Math.floor(e.y)
  for (let y of [fy + 1, fy]) {
    let b = wnBlockInfo(level, f.x, y, f.z)
    if (wnCanBreak(tier, b)) { level.destroyBlock(b.pos, true, e); return true }
  }
  return false
}
// Per enemy, once a second: rushers keep going for the ward unless a defender is close; anything without a target
// marches on the ward; an enemy that makes no progress digs (by tier), ignites (creepers) or is walked back.
const wnSiege = (server, n, D, level, e, center, now) => {
  let def = D.difficulties[n.difficulty]
  let role = wnRole(D, e)
  let id = String(e.uuid)
  let target = null
  try { target = e.getTarget() } catch (err) { target = null }
  if (target != null && !target.isAlive()) target = null
  let gap = target != null ? Math.hypot(target.x - e.x, target.z - e.z) : 999
  if (now % 40 < 20) {
    try {
      if (role === 'rusher' && gap > 6) { if (target != null) e.setTarget(null); target = null; e.getNavigation().moveTo(center.x, n.site.y, center.z, 1.1) }
      else if (target == null) e.getNavigation().moveTo(center.x, n.site.y, center.z, 1.0)
    } catch (err) { /* not a pathing mob */ }
  }
  let s = wnMem().stuck[id]
  if (!s) { wnMem().stuck[id] = { x: e.x, z: e.z, t: 0 }; return }
  let moved = Math.hypot(e.x - s.x, e.z - s.z)
  s.x = e.x; s.z = e.z
  let busy = target != null && (role === 'ranged' || gap <= 3) // fighting or shooting is progress
  if (moved > 0.4 || busy) { s.t = 0; return }
  s.t++
  if (s.t >= (D.stuckTeleportSeconds || 30)) {
    let safe = n.site.arrivals.filter(p => wnArrivalSafe(level, p))
    if (safe.length) { let p = safe[Math.floor(Math.random() * safe.length)]; e.teleportTo(p.x + 0.5, p.y, p.z + 0.5) }
    s.t = 0
    return
  }
  if (role === 'ranged') return
  let goal = target != null ? target : center
  if (role === 'sapper') {
    if (s.t >= 2) {
      let f = wnFront(e, goal)
      if (!wnBlockInfo(level, f.x, Math.floor(e.y), f.z).open || !wnBlockInfo(level, f.x, Math.floor(e.y) + 1, f.z).open) { try { e.ignite() } catch (err) { /* not a creeper */ } }
    }
    return
  }
  if (def.dig && def.dig !== 'none' && def.digSeconds > 0 && s.t % def.digSeconds === 0) wnDig(level, def.dig, e, goal)
}

// One-second controller loop: only does work while a night is running.
const wnSecond = server => {
  let n = wnLoad(server)
  if (n && wnMem().recovery) {
    wnMem().recovery = false
    wnInterrupt(n, 'scripts or world reloaded')
    wnClearEnemies(server, n); wnSetLanterns(server, n, true, 99); wnBar(server, n); wnSave(server, n)
    return
  }
  if (!n || ['active', 'between', 'preparing'].indexOf(n.phase) < 0 || !n.site) return
  let D = wnD()
  let now = wnNow(server)
  if (wnValidate(D).length || !wnSiteSafe(server, n)) {
    wnInterrupt(n, 'site unloaded, obstructed or definitions invalid')
    wnClearEnemies(server, n); wnSetLanterns(server, n, true, 99); wnBar(server, n); wnSave(server, n)
    return
  }
  let present = wnNearby(server, n)
  if (n.phase === 'preparing') { wnBar(server, n); return }
  if (!present.length) {
    if (!n.absentSince) n.absentSince = now
    if (now - n.absentSince > D.absentGraceSeconds * 20) {
      wnInterrupt(n, 'nobody at the ward')
      wnClearEnemies(server, n)
      wnSetLanterns(server, n, true, 99)
      wnBar(server, n)
      wnSave(server, n)
      return
    }
    wnSave(server, n)
    return
  } else n.absentSince = 0
  if (n.phase === 'active') {
    let enemies = wnEventEnemies(server, n)
    let level = wnLevel(server, n)
    let center = { x: n.site.x + 0.5, z: n.site.z + 0.5 }
    let live = 0
    enemies.forEach(e => {
      if (!e.tags.contains(wnMarker(n))) { e.discard(); return }
      if (!e.isAlive()) return
      n.live[String(e.uuid)] = true
      live++
      if (!n.heraldCalled && e.tags.contains('wb_night_herald')) {
        try {
          if (e.health <= e.maxHealth / 2 && wnHeraldPhase(D, n) > 0) wnTell(server, n, Text.aqua('[Longest Night] The Frost Herald raises its bow to the sky and calls the frost to its side!'))
        } catch (err) { /* health unreadable: no second phase */ }
      }
      let d = Math.hypot(e.x - center.x, e.z - center.z)
      if (d <= D.breachRadius) {
        let r = wnDamage(D, n, D.difficulties[n.difficulty].breachDamage, now, 'the ward was breached')
        e.discard()
        delete n.live[String(e.uuid)]
        wnEnemyGone(n, n.attemptId)
        live--
        wnActionBar(server, n, `The ward was struck! Integrity ${Math.floor(n.integrity)}/${n.maxIntegrity}`)
        return
      }
      if (d > D.leashRadius || Math.abs(e.y - n.site.y) > 20) {
        let p = n.site.arrivals[Math.floor(Math.random() * n.site.arrivals.length)]
        e.teleportTo(p.x + 0.5, p.y, p.z + 0.5)
        return
      }
      try { wnSiege(server, n, D, level, e, center, now) } catch (err) { console.error('[WinterBound night] siege error: ' + err) }
    })
    Object.keys(wnMem().stuck).forEach(k => { if (!n.live[k]) delete wnMem().stuck[k] })
    if (n.phase === 'active') {
      let index = n.queue.length
      while (n.queue.length && live < (n.maxActive > 0 ? n.maxActive : D.difficulties[n.difficulty].maxActive)) {
        if (!wnSpawn(server, n, n.queue[0], index++)) { wnInterrupt(n, 'arrival blocked or summon failed'); wnClearEnemies(server, n); break }
        n.queue.shift(); live++
      }
      // A despawn, external removal or unloaded enemy never creates a free victory or stalls the event forever.
      if (n.phase === 'active' && n.remaining !== live + n.queue.length) { wnInterrupt(n, 'enemy count changed outside the event'); wnClearEnemies(server, n) }
      if (now >= n.drainAt) {
        let snuffed = wnSnuffedCount(server, n)
        if (snuffed > 0) wnDamage(D, n, snuffed, now, 'darkness took the lanterns')
        // The one rule of the siege: at least one walkable path to the ward. A walled-in ward weakens instead.
        if (!wnRouteNow(server, n)) {
          wnDamage(D, n, D.walledDamage || 2, now, 'the ward was walled in')
          wnActionBar(server, n, 'No walkable path to the ward: it weakens until one is open (1 wide, 2 tall)')
        }
        n.drainAt = now + D.lanternDrainSeconds * 20
      }
    }
  }
  if (n.phase === 'failed') {
    wnFinish(server, n, 'failed')
    wnTell(server, n, Text.red(`[Longest Night] The Star Ward went dark on wave ${n.wave}. Campaign progress is safe; walls the monsters broke stay broken. Rest, rebuild and try again (/winterbound night).`))
    present.forEach(p => wnPlayerRecord(p, n, false))
    wnSave(server, n)
    return
  }
  if (n.phase === 'between' && now >= n.breakUntil && !wnRouteNow(server, n)) {
    n.breakUntil = now + 100
    wnActionBar(server, n, 'The next wave waits: open a walkable path to the ward (1 wide, 2 tall)')
    wnBar(server, n)
    wnSave(server, n)
    return
  }
  let before = n.phase
  let ev = wnTick(D, n, now)
  if (ev === 'cleared') {
    wnTell(server, n, Text.green(`[Longest Night] Wave ${n.checkpoint} held. ${D.difficulties[n.difficulty].breakSeconds} seconds of respite: heal, eat, repair and relight.`))
    present.forEach(p => wnPlayerRecord(p, n, false))
  } else if (ev === 'wave') {
    let snuffed = wnSetLanterns(server, n, false, D.difficulties[n.difficulty].snuffPerWave)
    wnTell(server, n, Text.aqua(`[Longest Night] Wave ${n.wave} approaches.${snuffed ? ` The dark snuffed ${snuffed} ward lantern(s): relight them!` : ''}`))
  } else if (ev === 'completed') {
    present.forEach(p => wnPlayerRecord(p, n, true))
    wnFinish(server, n, 'completed')
  } else if (n.phase === 'between' && before === 'between') {
    wnActionBar(server, n, `Respite: next wave in ${Math.max(0, Math.ceil((n.breakUntil - now) / 20))} s`)
  }
  wnBar(server, n)
  wnSave(server, n)
}

ServerEvents.tick(event => {
  let server = event.server
  if (Number(server.tickCount) % 20 !== 0) return
  try { wnSecond(server) } catch (e) { console.error('[WinterBound night] controller error: ' + e) }
})

// A world that stopped mid-night resumes as interrupted; stale enemies are refused when their chunks load.
ServerEvents.loaded(event => {
  wnMem().cache = null
  let n = wnLoad(event.server)
  if (!n) return
  if (wnInterrupt(n, 'world restarted') === 'interrupted') { wnClearEnemies(event.server, n); wnSetLanterns(event.server, n, true, 99); console.info('[WinterBound night] a running night was interrupted by a restart; it can resume from wave ' + (n.checkpoint + 1)) }
  wnMem().recovery = false
  if (n.phase === 'completed' && !n.settled) wnFinish(event.server, n, 'completed')
  wnSave(event.server, n)
  wnBar(event.server, n)
  let errors = wnValidate(wnD())
  if (errors.length) console.error('[WinterBound night] invalid definitions: ' + errors.join('; '))
})
EntityEvents.spawned(event => {
  let e = event.entity
  if (String(e.type) === 'minecraft:arrow' && e.owner && e.owner.tags.contains('winterbound_night_owned')) {
    let owner = e.owner
    ;['wb_night', 'winterbound_night_owned', 'wb_night_projectile'].forEach(t => e.tags.add(t))
    let n = wnLoad(event.server)
    if (!n || !owner.tags.contains(wnMarker(n))) { event.cancel(); return }
    e.tags.add('wb_night_' + n.attemptId); e.tags.add(wnMarker(n))
    // One bounded expiry per arrow, including arrows that fly beyond the query volume.
    event.server.scheduleInTicks(60, () => { if (e.isAlive()) e.discard() })
  }
  // A mob an event enemy summons (an evoker's vexes) is owned by the event: it may hurt only participants, drops
  // nothing, gives no experience or defence credit, and is removed with the attempt. It never counts toward a wave.
  if (e.tags && !e.tags.contains('wb_night')) {
    let owner = null
    try { owner = e.owner } catch (err) { owner = null }
    if (owner && owner.tags && owner.tags.contains('wb_night') && owner.tags.contains('winterbound_night_owned') && !e.tags.contains('wb_night_projectile') && String(e.type) !== 'minecraft:arrow') {
      let n = wnLoad(event.server)
      if (!n || n.phase !== 'active' || !owner.tags.contains(wnMarker(n))) { event.cancel(); return }
      ;['winterbound_night_owned', 'wb_night_secondary', 'wb_night_' + n.attemptId].forEach(t => e.tags.add(t))
      return
    }
  }
  if (!e.tags || !e.tags.contains('wb_night') || !e.tags.contains('winterbound_night_owned')) return
  let n = wnLoad(event.server)
  if (!n || n.phase !== 'active' || !e.tags.contains(wnMarker(n))) event.cancel()
})
EntityEvents.hurt(event => {
  let attacker = event.source.actual
  if (!attacker || !attacker.tags.contains('winterbound_night_owned')) return
  let target = event.entity
  let n = wnLoad(event.server)
  if (!n || !target.isPlayer() || !n.site || String(target.level.dimension) !== n.site.dim || Math.hypot(target.x - n.site.x, target.y - n.site.y, target.z - n.site.z) > wnD().participantRadius) {
    if (!target.tags.contains('winterbound_night_owned')) event.cancel()
  }
})
// Event explosions keep containers, the ward, its stations and everything outside the arena (wnBlastKeeps).
LevelEvents.afterExplosion(event => {
  let ex = event.exploder
  if (!ex || !ex.tags || !ex.tags.contains('winterbound_night_owned')) return
  let level = event.level
  let n = wnLoad(level.server)
  let site = n && n.site && String(level.dimension) === String(n.site.dim) ? n.site : null
  let keep = []
  event.getAffectedBlocks().forEach(block => {
    if (wnBlastKeeps(wnBlockInfo(level, block.x, block.y, block.z), site, wnD().arenaRadius, block.x, block.z)) keep.push(block)
  })
  keep.forEach(block => event.removeAffectedBlock(block))
  if (keep.length) console.info(`[WinterBound night] explosion at ${Math.floor(event.x)} ${Math.floor(event.y)} ${Math.floor(event.z)} kept ${keep.length} protected block(s)`)
})
PlayerEvents.loggedIn(event => {
  let n = wnLoad(event.server)
  if (n && n.phase === 'completed') wnPlayerRecord(event.player, n, true)
  // A qualified supporter may be offline at dawn and another attempt may begin before they return.
  // Stable reward entitlements preserve their personal victory flags independently of the current attempt.
  let api = wnApi()
  let ledger = api && api.load(event.server)
  let mine = ledger && ledger.ent[String(event.player.uuid)]
  if (!mine) return
  let best = event.player.persistentData.getCompound('winterbound_night')
  Object.keys(wnD().difficulties).forEach(d => {
    if (!mine[wnD().rewards.tokens.keyPrefix + d]) return
    best.putBoolean('victory_' + d, true)
    best.putInt('wave', Math.max(Number(best.getInt('wave')), wnD().difficulties[d].waves.length))
  })
  event.player.persistentData.put('winterbound_night', best)
})

// Enemy defeats and shield blocks count as defence; any death of a current-attempt enemy reduces the wave.
EntityEvents.death(event => {
  let e = event.entity
  if (!e.tags.contains('wb_night')) return
  let server = event.server
  let n = wnLoad(server)
  if (!n || !e.tags.contains(wnMarker(n)) || !e.tags.contains('winterbound_night_owned')) return
  delete n.live[String(e.uuid)]
  wnEnemyGone(n, n.attemptId)
  let killer = event.source.actual
  if (killer && killer.isPlayer() && wnAtSite(server, n, killer) && !e.persistentData.getBoolean('winterbound_defense_' + killer.uuid)) {
    wnAward(n, String(killer.uuid), 'defense', wnD().defensePoints)
    wnCountRole(killer, 'defense', wnD().defensePoints)
  }
  wnSave(server, n)
})
global.wbNightShieldBlock = (player, attacker) => {
  if (!attacker || !attacker.tags.contains('wb_night')) return
  let n = wnLoad(player.server)
  if (!n || n.phase !== 'active' || !attacker.tags.contains(wnMarker(n)) || !wnAtSite(player.server, n, player)) return
  let key = `${player.uuid}|${n.wave}`
  if ((n.shields[key] || 0) >= wnD().shieldCapPerWave) return
  n.shields[key] = (n.shields[key] || 0) + 1
  wnAward(n, String(player.uuid), 'defense', wnD().shieldPoints)
  wnCountRole(player, 'defense', wnD().shieldPoints)
  wnSave(player.server, n)
}
// Positive post-armour damage earns one defence action per player per event enemy, not just the killing blow.
global.wbNightDamage = (target, player, amount) => {
  let n = wnLoad(player.server)
  if (!n || n.phase !== 'active' || !target.tags.contains(wnMarker(n)) || !wnAtSite(player.server, n, player)) return
  let key = 'winterbound_defense_' + player.uuid
  if (target.persistentData.getBoolean(key)) return
  let damageKey = 'winterbound_hit_' + player.uuid
  let dealt = Number(target.persistentData.getFloat(damageKey)) + Math.min(amount, Number(target.health))
  target.persistentData.putFloat(damageKey, dealt)
  if (dealt < Math.min(5, Number(target.maxHealth) * 0.1)) return
  target.persistentData.putBoolean(key, true)
  wnAward(n, String(player.uuid), 'defense', wnD().defensePoints)
  wnCountRole(player, 'defense', wnD().defensePoints)
  wnSave(player.server, n)
}

// ---- Site and stations -----------------------------------------------------------------------------------------
// Arrival points: up to eight on the arena circle with standing room. Report: other block entities near the core.
const wnSurvey = (level, x, y, z) => {
  let D = wnD()
  let arrivals = []
  let count = D.arrivalDirections || 4
  for (let i = 0; i < count; i++) {
    let a = 2 * Math.PI * i / count
    let ax = x + Math.round(Math.cos(a) * D.arenaRadius)
    let az = z + Math.round(Math.sin(a) * D.arenaRadius)
    for (let dy = 10; dy >= -10; dy--) {
      if (wnArrivalSafe(level, { x: ax, y: y + dy, z: az })) { arrivals.push({ x: ax, y: y + dy, z: az }); break }
    }
  }
  let containers = 0
  let r = D.stationRadius
  for (let dx = -r; dx <= r; dx += 1) for (let dz = -r; dz <= r; dz += 1) {
    if (dx * dx + dz * dz > r * r) continue
    for (let dy = -4; dy <= 8; dy++) { let b = level.getBlock(x + dx, y + dy, z + dz); if (b.entity && String(b.id).indexOf('winterbound:') !== 0) containers++ }
  }
  return { arrivals: arrivals, report: { blockEntities: containers } }
}

BlockEvents.placed('winterbound:star_ward', event => {
  let server = event.server
  let player = event.player
  let n = wnLoad(server)
  if (!n || !player) return
  let b = event.block
  let survey = wnSurvey(event.level, b.x, b.y, b.z)
  let r = wnProposeSite(wnD(), n, { dim: String(event.level.dimension), x: b.x, y: b.y, z: b.z, arrivals: survey.arrivals, report: survey.report })
  wnSave(server, n)
  if (r === 'busy') player.tell(Text.red('A night is under way at the current Star Ward; this core is not registered.'))
  else if (r === 'dimension') player.tell(Text.red('The Star Ward can only be raised in the Overworld.'))
  else if (r === 'exists') player.tell(Text.red('A Star Ward site is already confirmed elsewhere. Break that core first.'))
  else {
    player.tell(Text.gold(`[Star Ward] Site proposed. ${survey.arrivals.length}/${wnD().arrivalDirections || 4} enemy arrival points found ${wnD().arenaRadius} blocks out; ${survey.report.blockEntities} other block entit${survey.report.blockEntities === 1 ? 'y' : 'ies'} (chests, machines) within ${wnD().stationRadius} blocks.`))
    player.tell(Text.gray(`Build your fort anywhere inside the ${wnD().arenaRadius}-block arena, before or during the night. Keep at least one walkable path (1 wide, 2 tall) to the ward. From Standard up, monsters break walls and the damage stays: choose ground away from homes.`))
    player.tell(Text.yellow('A host or operator confirms the site: ').append(Text.of('[/winterbound night site confirm]').aqua().clickRunCommand('/winterbound night site confirm')))
  }
})
BlockEvents.broken('winterbound:star_ward', event => {
  let n = wnLoad(event.server)
  if (!n) return
  if (n.site && String(event.level.dimension) !== n.site.dim) return
  let r = wnRemoveSite(n, event.block)
  if (r === 'busy') { event.player && event.player.tell(Text.red('The Star Ward cannot be moved during the night.')); event.cancel() }
  if (r === 'removed') { wnSave(event.server, n); event.player && event.player.tell(Text.gray('Star Ward site removed; its stations are unregistered.')) }
})

const WN_STATION_BLOCKS = { 'winterbound:ward_infirmary': 'infirmary', 'winterbound:ward_workshop': 'workshop', 'winterbound:ward_mess': 'mess', 'winterbound:ward_lantern': 'lantern' }
Object.keys(WN_STATION_BLOCKS).forEach(id => {
  BlockEvents.placed(id, event => {
    let n = wnLoad(event.server)
    if (!n || !n.site || !n.site.confirmed || String(event.level.dimension) !== n.site.dim) return
    let r = wnAddStation(wnD(), n, WN_STATION_BLOCKS[id], event.block)
    wnSave(event.server, n)
    if (event.player) {
      if (r === 'added') event.player.tell(Text.green(`[Star Ward] ${WN_STATION_BLOCKS[id]} station registered.`))
      else if (r === 'far') event.player.tell(Text.gray(`[Star Ward] Too far from the Star Ward to count as a station (within ${wnD().stationRadius} blocks).`))
      else if (r === 'full') event.player.tell(Text.gray('[Star Ward] That station type is already at its limit.'))
    }
  })
  BlockEvents.broken(id, event => {
    let n = wnLoad(event.server)
    if (!n || !n.site || String(event.level.dimension) !== n.site.dim) return
    if (wnBusy(n) && n.stations[wnPosKey(event.block)]) { event.player && event.player.tell(Text.red('Stations cannot be removed during the night.')); event.cancel() }
    if (wnRemoveStation(n, event.block) === 'removed') wnSave(event.server, n)
  })
})
BlockEvents.broken('winterbound:ward_lantern_snuffed', event => {
  let n = wnLoad(event.server)
  if (n && n.site && String(event.level.dimension) === n.site.dim && n.stations[wnPosKey(event.block)]) event.cancel()
})

// Station use: consume one tagged item, apply a bounded benefit, record participation.
const wnStationUse = (event, type) => {
  let server = event.server
  let player = event.player
  let D = wnD()
  let def = D.stations[type]
  let n = wnLoad(server)
  if (!n || !n.site || String(event.level.dimension) !== n.site.dim || !n.stations[wnPosKey(event.block)]) return false
  if (['active', 'between'].indexOf(n.phase) < 0) { player.tell(Text.gray(`[Star Ward] The ${type} station is ready. During the night, use it with ${def.tag.replace('winterbound:night/', '')} supplies.`)); return true }
  let stack = player.mainHandItem
  if (!stack || stack.isEmpty() || !stack.hasTag(def.tag)) { player.tell(Text.gray(`[Star Ward] This station needs ${def.tag.replace('winterbound:night/', '')} (see the Longest Night chapter).`)); return true }
  if (!wnAtSite(server, n, player)) { player.tell(Text.gray('Station actions in creative or developer mode are not recorded.')); return true }
  if (type === 'workshop' && (n.integrity >= n.maxIntegrity || n.repaired >= D.difficulties[n.difficulty].repairCap)) { player.tell(Text.gray('No repairs needed or the wave repair limit was reached; keep your supplies.')); return true }
  if (type === 'infirmary' && !wnNearby(server, n).some(p => Number(p.health) < Number(p.maxHealth))) { player.tell(Text.gray('Everyone nearby is healthy; keep your medical supplies.')); return true }
  let serviceKey = `${player.uuid}|${n.wave}|${type}`
  if ((n.actions[serviceKey] || 0) > wnNow(server)) { player.tell(Text.gray('Give these supplies time to work before serving again.')); return true }
  if (!wnActionAllowed(D, n, String(player.uuid))) { player.tell(Text.gray('[Star Ward] You have done all you can at the stations this wave. Defend, or help another way.')); wnSave(server, n); return true }
  let fine = def.fineTag && stack.hasTag(def.fineTag)
  n.actions[serviceKey] = wnNow(server) + (type === 'workshop' ? 20 : def.seconds * 20)
  stack.shrink(1)
  let note = ''
  if (type === 'infirmary' || type === 'mess') {
    wnCmd(server, `${wnAt(n)} effect give @a[distance=..${D.participantRadius}] ${def.effect} ${def.seconds} ${def.amplifier}`)
    if (type === 'mess') wnCmd(server, `${wnAt(n)} effect give @a[distance=..${D.participantRadius}] minecraft:saturation 1 0`)
    note = type === 'infirmary' ? 'Everyone at the ward regenerates.' : 'A warm meal: everyone at the ward is fed and steadier.'
  } else if (type === 'workshop') {
    let added = wnRepair(D, n, fine ? def.fineRepair : def.repair)
    note = added > 0 ? `Ward repaired +${added} (${Math.floor(n.integrity)}/${n.maxIntegrity}).` : 'The ward is as sound as it can be made this wave.'
  }
  wnAward(n, String(player.uuid), def.role, def.points)
  wnCountRole(player, def.role, def.points)
  wnSave(server, n)
  wnBar(server, n)
  player.tell(Text.green(`[Star Ward] ${note} (+${def.points} ${def.role})`))
  return true
}
;['infirmary', 'workshop', 'mess'].forEach(type => {
  BlockEvents.rightClicked(`winterbound:ward_${type}`, event => {
    if (event.hand != 'MAIN_HAND') return
    if (wnStationUse(event, type)) event.cancel()
  })
})
BlockEvents.rightClicked('winterbound:ward_lantern_snuffed', event => {
  if (event.hand != 'MAIN_HAND') return
  let server = event.server
  let player = event.player
  let D = wnD()
  let n = wnLoad(server)
  if (!n || !n.site || String(event.level.dimension) !== n.site.dim || !n.stations[wnPosKey(event.block)] || ['active', 'between'].indexOf(n.phase) < 0) return
  let stack = player.mainHandItem
  if (!stack || stack.isEmpty() || !stack.hasTag(D.stations.lantern.tag)) { player.tell(Text.gray('[Star Ward] Relight it with a torch, lantern, candle, glowstone dust or festive lights.')); event.cancel(); return }
  if (!wnAtSite(server, n, player) || !wnActionAllowed(D, n, String(player.uuid))) { event.cancel(); return }
  stack.shrink(1)
  event.block.set('winterbound:ward_lantern')
  let added = wnRepair(D, n, D.stations.lantern.relight)
  wnAward(n, String(player.uuid), 'light', D.stations.lantern.points)
  wnCountRole(player, 'light', D.stations.lantern.points)
  wnSave(server, n)
  player.tell(Text.green(`[Star Ward] Lantern relit${added ? `, ward +${added}` : ''}. (+1 light)`))
  event.cancel()
})

// The core: status and clickable choices.
const wnStatus = (server, player) => {
  let n = wnLoad(server)
  let ledger = wnApi().load(server)
  if (!n || !ledger) return
  let D = wnD()
  wnRefresh(n, wnPrereqs(server, ledger))
  wnSave(server, n)
  player.tell(Text.gold(`[Longest Night] ${n.phase.toUpperCase()}${n.difficulty ? ` - ${D.difficulties[n.difficulty].title}` : ''}`))
  if (n.phase === 'locked') {
    D.prerequisites.forEach(m => player.tell((wnApi().reached(ledger, m) ? Text.green('  [x] ') : Text.gray('  [ ] ')).append(Text.of(m.replace(/_/g, ' ')))))
    return
  }
  if (!n.site) { player.tell(Text.gray('  Raise a Star Ward on open Overworld ground, then have a host or operator confirm the site.')); return }
  let counts = { infirmary: 0, workshop: 0, mess: 0, lantern: 0 }
  Object.keys(n.stations).forEach(k => { counts[n.stations[k].type]++ })
  player.tell(Text.gray(`  Site ${n.site.x} ${n.site.y} ${n.site.z}${n.site.confirmed ? '' : ' (awaiting confirmation)'}; stations: infirmary ${counts.infirmary}, workshop ${counts.workshop}, mess ${counts.mess}, lanterns ${counts.lantern}`))
  if (n.phase === 'active' || n.phase === 'between') player.tell(Text.aqua(`  Wave ${n.wave}/${D.difficulties[n.difficulty].waves.length}, ward ${Math.floor(n.integrity)}/${n.maxIntegrity}, ${n.remaining} enemies left`))
  if (n.phase === 'failed') { let wait = Math.max(0, Math.ceil((n.cooldownUntil - wnNow(server)) / 20)); player.tell(Text.gray(wait > 0 ? `  The ward can be raised again in ${wait} s.` : '  The ward can be raised again.')) }
  if (n.phase === 'interrupted') player.tell(Text.yellow('  Interrupted: resume from wave ' + (n.checkpoint + 1) + ' ').append(Text.of('[Resume]').aqua().clickRunCommand('/winterbound night prepare ' + n.difficulty)))
  if (n.site.confirmed && ['available', 'failed', 'completed'].indexOf(n.phase) >= 0) {
    let line = Text.yellow('  Choose a difficulty: ')
    Object.keys(D.difficulties).forEach(d => { line = line.append(Text.of(`[${D.difficulties[d].title}] `).aqua().clickRunCommand('/winterbound night prepare ' + d)) })
    player.tell(line)
    if (n.phase === 'completed') player.tell(Text.gray('  The night has been survived; replays are for fun and give no further rewards beyond first victories per difficulty.'))
  }
  if (n.phase === 'preparing') player.tell(Text.yellow('  Supplies ready? ').append(Text.of('[Begin the night]').red().clickRunCommand('/winterbound night start')))
  let mine = n.participants[String(player.uuid)]
  if (mine) player.tell(Text.gray(`  Your watch: ${mine.points} points (${Object.keys(mine.roles).map(r => r + ' ' + mine.roles[r]).join(', ')}); recognition needs ${D.minPoints}.`))
}
BlockEvents.rightClicked('winterbound:star_ward', event => {
  if (event.hand != 'MAIN_HAND') return
  let n = wnLoad(event.server)
  if (n && !n.site) {
    let b = event.block
    let survey = wnSurvey(event.level, b.x, b.y, b.z)
    wnProposeSite(wnD(), n, { dim: String(event.level.dimension), x: b.x, y: b.y, z: b.z, arrivals: survey.arrivals, report: survey.report })
    wnSave(event.server, n)
    event.player.tell(Text.yellow('Site proposed. A host or operator must approve this isolated site with /winterbound night site confirm.'))
  }
  wnStatus(event.server, event.player)
  event.cancel()
})

const wnCanHost = (source) => source.hasPermission(2) || (!source.server.isDedicated() && !!source.player && source.server.isSingleplayerOwner(source.player.gameProfile))
ServerEvents.commandRegistry(event => {
  let { commands: Commands } = event
  let Strings = Java.loadClass('com.mojang.brigadier.arguments.StringArgumentType')
  event.register(Commands.literal('winterbound').then(Commands.literal('night')
    .executes(ctx => { if (ctx.source.player) wnStatus(ctx.source.server, ctx.source.player); return 1 })
    .then(Commands.literal('status').executes(ctx => { if (ctx.source.player) wnStatus(ctx.source.server, ctx.source.player); return 1 }))
    .then(Commands.literal('prepare').then(Commands.argument('difficulty', Strings.word()).executes(ctx => {
      let server = ctx.source.server
      let player = ctx.source.player
      if (!player) return 0
      let n = wnLoad(server)
      let ledger = wnApi().load(server)
      if (!n || !ledger) return 0
      wnRefresh(n, wnPrereqs(server, ledger))
      if (wnValidate(wnD()).length || !wnAtSite(server, n, player) || !wnSiteSafe(server, n)) { player.tell(Text.red('Use Survival at the confirmed, loaded Star Ward; keep all arrivals clear and definitions valid.')); return 0 }
      if (!wnPrereqs(server, ledger)) { player.tell(Text.red('Complete the Observatory, Winter Guard and twelve Star Fragments first.')); return 0 }
      if (wnD().startNeedsHost && !wnCanHost(ctx.source)) { player.tell(Text.red('A host or operator prepares this event.')); return 0 }
      let diff = String(Strings.getString(ctx, 'difficulty')).toLowerCase()
      let r = wnPrepare(wnD(), n, diff, wnNearby(server, n).length, wnApi().extraFragments(ledger), wnNow(server))
      wnSave(server, n)
      let msg = { prepared: `The ${diff} night is being prepared (${n.maxIntegrity} ward integrity). Stock the stations, then begin.`, resumed: `Resuming the ${n.difficulty} night from wave ${n.checkpoint + 1}.`,
        nosite: 'No confirmed Star Ward site.', locked: 'The Observatory, the Winter Guard and the Star Fragments must all be complete first.', busy: 'A night is already under way.',
        cooldown: 'The ward is still recovering. Try again shortly.', difficulty: 'Choose ' + Object.keys(wnD().difficulties).join(', ') + '.' }[r] || r
      player.tell((r === 'prepared' || r === 'resumed' ? Text.gold : Text.red)('[Longest Night] ' + msg))
      if (r === 'prepared' || r === 'resumed') { wnBar(server, n); wnStatus(server, player) }
      return 1
    })))
    .then(Commands.literal('start').executes(ctx => {
      let server = ctx.source.server
      let player = ctx.source.player
      let n = wnLoad(server)
      if (!n || !player) return 0
      if (wnValidate(wnD()).length || !wnAtSite(server, n, player) || !wnSiteSafe(server, n)) { player.tell(Text.red('Use Survival at the confirmed, loaded Star Ward; keep all arrivals clear and definitions valid.')); return 0 }
      let ledger = wnApi().load(server)
      if (!ledger || !wnPrereqs(server, ledger)) { player.tell(Text.red('Act IV prerequisites are required.')); return 0 }
      if (wnD().startNeedsHost && !wnCanHost(ctx.source)) { player.tell(Text.red('A host or operator begins the night on this server.')); return 0 }
      if (n.phase === 'preparing' && !wnRouteNow(server, n)) { player.tell(Text.red('[Longest Night] No walkable path reaches the ward from the arena edge. Open a gap at least 1 wide and 2 tall, then begin.')); return 0 }
      let r = wnStart(wnD(), n, wnNow(server))
      if (r !== 'started') { player.tell(Text.red('[Longest Night] ' + (r === 'running' ? 'The night is already under way.' : 'Prepare the night first.'))); return 0 }
      let snuffed = wnSetLanterns(server, n, false, wnD().difficulties[n.difficulty].snuffPerWave)
      wnSave(server, n)
      wnBar(server, n)
      wnTell(server, n, Text.aqua(`[Longest Night] Night falls. Wave ${n.wave} comes from the dark.${snuffed ? ` ${snuffed} ward lantern(s) went out.` : ''}`))
      console.info(`[WinterBound night] ${n.attemptId} started on ${n.difficulty} at wave ${n.wave} by ${player.username}`)
      return 1
    }))
    .then(Commands.literal('site')
      .then(Commands.literal('release').executes(ctx => {
        if (!wnCanHost(ctx.source)) return 0
        let n = wnLoad(ctx.source.server)
        if (!n || wnBusy(n) || n.phase === 'interrupted') { ctx.source.sendFailure(Text.red('Abandon the active or interrupted attempt before releasing its site.')); return 0 }
        wnClearEnemies(ctx.source.server, n); wnSetLanterns(ctx.source.server, n, true, 99)
        n.site = null; n.stations = {}; wnSave(ctx.source.server, n)
        ctx.source.sendSuccess(Text.gray('Site registration released. No terrain or campaign progress changed. Use another Star Ward to propose a new site.'), false)
        return 1
      }))
      .then(Commands.literal('confirm').executes(ctx => {
      if (!wnCanHost(ctx.source)) { ctx.source.sendFailure(Text.red('Only the host or an operator confirms the Star Ward site.')); return 0 }
      let n = wnLoad(ctx.source.server)
      if (!n) return 0
      if (n.site && !n.site.confirmed) {
        let level = wnLevel(ctx.source.server, n)
        if (!level || String(level.getBlock(n.site.x, n.site.y, n.site.z).id) !== 'winterbound:star_ward') { ctx.source.sendFailure(Text.red('The proposed core is missing.')); return 0 }
        n.site.arrivals = wnSurvey(level, n.site.x, n.site.y, n.site.z).arrivals.filter(p => wnArrivalSafe(level, p))
      }
      let r = wnConfirmSite(n, ctx.source.player ? ctx.source.player.username : 'server')
      if (r === 'confirmed') {
        let level = wnLevel(ctx.source.server, n)
        for (let dx = -wnD().stationRadius; dx <= wnD().stationRadius; dx++) for (let dz = -wnD().stationRadius; dz <= wnD().stationRadius; dz++) {
          if (dx * dx + dz * dz > wnD().stationRadius * wnD().stationRadius) continue
          for (let dy = -4; dy <= 8; dy++) {
            let b = level.getBlock(n.site.x + dx, n.site.y + dy, n.site.z + dz)
            let type = WN_STATION_BLOCKS[String(b.id)]
            if (type) wnAddStation(wnD(), n, type, b)
          }
        }
      }
      wnSave(ctx.source.server, n)
      ctx.source.sendSuccess(Text.gold({ confirmed: '[Star Ward] Site confirmed. Place stations within ' + wnD().stationRadius + ' blocks: infirmary, workshop, mess hall and ward lanterns.', duplicate: 'Already confirmed.', none: 'No proposed site: place a Star Ward first.', arrivals: 'Too few arrival points: choose flatter, open ground.' }[r]), false)
      return r === 'confirmed' ? 1 : 0
    })))
    .then(Commands.literal('abandon').executes(ctx => {
      if (!wnCanHost(ctx.source)) { ctx.source.sendFailure(Text.red('Only the host or an operator can abandon a night.')); return 0 }
      let server = ctx.source.server
      let n = wnLoad(server)
      if (!n) return 0
      let r = wnAbandon(n)
      wnClearEnemies(server, n)
      wnSetLanterns(server, n, true, 99)
      wnSave(server, n)
      wnBar(server, n)
      ctx.source.sendSuccess(Text.gray(r === 'abandoned' ? '[Longest Night] The attempt was abandoned; enemies cleared, nothing awarded, no cooldown.' : 'No night to abandon.'), false)
      return 1
    }))))
})
