// WinterBound: The Longest Night controller (0.6.0, original). Definitions: 60_longest_night_definitions.js.
// State (world data 'winterbound_night', JSON) is separate from the campaign ledger; the ledger records only the
// shared milestone and keyed personal rewards through global.wbLedgerApi.
//
// Phases: locked -> available -> preparing -> active <-> between -> completed
//         active/between -> failed (cooldown) | interrupted (save/quit, nobody present) -> preparing (resume)
// One attempt at a time, each with a stable attempt ID. Enemies spawn only on surveyed arrival ground of the
// confirmed site (60_star_ward_arena.js): anywhere between the arena's inner and outer radius, never inside.
// 0.9.1 siege: players fortify the arena; a night starts only if monsters can still walk to the ward, and from
// Standard up a stuck digger breaks the block in its way (permanent, owner decision; never block entities, the ward
// or its stations). The controller itself only swaps its own Ward Lanterns between lit and snuffed.
// 0.10.0-beta.2 arena: placing a core proposes a site and starts a tick-budgeted terrain survey; several proposals
// (one per core) may survey at once. A host confirms an approved proposal; its arena preset is stored with the site.
// Preparing a night refreshes the spawn cache for the current terrain but never revokes an approved site.
//
// Player commands:   /winterbound night [status|prepare <difficulty>|start]
//                    /winterbound night site [survey|arena <compact|standard|grand>]  (proposer or host)
// Host/operator:     /winterbound night site confirm | release | debug | show, /winterbound night abandon

const WN_KEY = 'winterbound_night'
const WN_PHASES = ['locked', 'available', 'preparing', 'active', 'between', 'failed', 'interrupted', 'completed']
const wnD = () => global.WB_NIGHT

// ---- Pure logic -----------------------------------------------------------------------------------------------
const wnNew = () => ({ schema: 2, phase: 'locked', attempt: 0, attemptId: null, difficulty: null, site: null, proposals: {}, stations: {},
  wave: 0, checkpoint: 0, integrity: 0, maxIntegrity: 0, queue: [], remaining: 0, repaired: 0, scale: 1,
  breakUntil: 0, cooldownUntil: 0, drainAt: 0, absentSince: 0, participants: {}, actions: {}, shields: {},
  victories: {}, history: [], generation: 0, live: {} })

// Schema 2 (0.10.0-beta.2): sites carry their arena; proposals are kept per core. Schema 1 worlds upgrade in place:
// a confirmed site stays confirmed (its approval is never revoked) as a Standard arena, which matches the old 24-block
// station and 48-block arrival radii; its eight arrival points are kept only as legacyArrivals and the site is marked
// for a resurvey, which runs when the next night is prepared. An unconfirmed schema-1 site becomes a proposal that
// must be surveyed before confirmation. Attempts, checkpoints, participants and history are untouched.
const wnMigrate = n => {
  if (n == null) return wnNew()
  if (typeof n !== 'object' || Array.isArray(n) || (n.schema !== 1 && n.schema !== 2) || WN_PHASES.indexOf(n.phase) < 0) throw new Error('Unsupported night state; operator review required')
  let fresh = wnNew()
  if (n.schema === 1) {
    n.schema = 2
    n.proposals = {}
    if (n.site && typeof n.site === 'object') {
      let legacy = Array.isArray(n.site.arrivals) ? n.site.arrivals : []
      n.site.arena = wnPresetOf(wnD(), 'standard')
      n.site.legacyArrivals = legacy
      delete n.site.arrivals
      delete n.site.bounds
      n.site.survey = { status: 'legacy', needsResurvey: true }
      if (!n.site.confirmed && !wnBusy(n) && n.phase !== 'interrupted') {
        n.site.survey = { status: 'pending' }
        n.proposals[wnPosKey(n.site)] = n.site
        n.site = null
      }
    }
    wnLog(n, { k: 'migrated', from: 1, to: 2 })
  }
  Object.keys(fresh).forEach(k => { if (n[k] === undefined) n[k] = fresh[k] })
  if (!n.stations || !n.participants || !n.live || !n.proposals || typeof n.proposals !== 'object' || !Array.isArray(n.history) || !Array.isArray(n.queue)) throw new Error('Malformed night state; operator review required')
  return n
}

const wnLog = (n, entry) => { n.history.push(entry); if (n.history.length > 50) n.history.splice(0, n.history.length - 50) }
const wnBusy = n => ['preparing', 'active', 'between'].indexOf(n.phase) >= 0
const wnPosKey = p => `${Math.floor(p.x)},${Math.floor(p.y)},${Math.floor(p.z)}`
const wnDist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const wnValidPos = p => p && [p.x, p.y, p.z].every(v => typeof v === 'number' && isFinite(v)) && Math.abs(p.x) < 29999900 && Math.abs(p.z) < 29999900 && p.y > -60 && p.y < 310
const wnPresetOf = (D, name) => global.wbArena ? global.wbArena.preset(D, name) : { preset: 'standard', title: 'Standard', inner: 24, outer: 48 }
const wnArena = (D, site) => site && site.arena && site.arena.outer > 0 ? site.arena : wnPresetOf(D, D.arena.defaultPreset)
const wnPartR = (D, n) => wnArena(D, n && n.site).outer + D.participantMargin
const wnLeashR = (D, n) => wnArena(D, n && n.site).outer + D.leashMargin
const wnMarker = n => /^night[1-9][0-9]*$/.test(n.attemptId || '') && Number.isInteger(n.generation) && n.generation > 0 ? `wb_night_${n.attemptId}_g${n.generation}` : null

// Prerequisite milestones decide locked/available. Busy, failed, interrupted and completed phases are kept.
const wnRefresh = (n, met) => {
  if (n.phase === 'locked' && met) n.phase = 'available'
  else if (n.phase === 'available' && !met) n.phase = 'locked'
  return n.phase
}

// A placed core proposes a site; nothing happens until its survey approves it and a host or operator confirms it.
// Several cores may be proposed at once (one proposal per position, up to arena.survey.maxProposals); each keeps its
// own arena preset and survey, so simultaneous proposals never overwrite each other.
const wnProposeSite = (D, n, site) => {
  if (wnBusy(n) || n.phase === 'interrupted') return 'busy'
  let key = wnPosKey(site || {})
  if (n.site && n.site.confirmed && wnPosKey(n.site) !== key) return 'exists'
  if (!wnValidPos(site)) return 'invalid'
  if (D.dimensions.indexOf(site.dim) < 0) return 'dimension'
  if (n.site && n.site.confirmed && wnPosKey(n.site) === key) return 'duplicate'
  let old = n.proposals[key]
  if (!old && Object.keys(n.proposals).length >= D.arena.survey.maxProposals) return 'full'
  let arena = wnPresetOf(D, site.preset || (old && old.arena && old.arena.preset) || D.arena.defaultPreset)
  n.proposals[key] = { dim: site.dim, x: Math.floor(site.x), y: Math.floor(site.y), z: Math.floor(site.z), confirmed: false, arena: arena,
    by: site.by ? String(site.by) : (old ? old.by : ''), byName: site.byName ? String(site.byName) : (old ? old.byName : ''), report: site.report || (old ? old.report : {}) || {},
    survey: { status: 'pending' } }
  return 'proposed'
}
// The survey result for a proposal (or a confirmed site's resurvey). Approval needs status 'approved'.
const wnRecordSurvey = (n, key, summary) => {
  let target = n.proposals[key] || (n.site && wnPosKey(n.site) === key ? n.site : null)
  if (!target) return 'gone'
  target.survey = { status: summary.status, failures: summary.failures, total: summary.total, suitable: summary.suitable, reachable: summary.reachable,
    validSectors: summary.validSectors, sectorValid: summary.sectorValid, kind: summary.kind, preset: summary.preset }
  return target === n.site ? 'site' : 'proposal'
}
const wnConfirmSite = (n, key, by) => {
  if (n.site && n.site.confirmed) return wnPosKey(n.site) === key ? 'duplicate' : 'exists'
  let p = n.proposals[key]
  if (!p) return 'none'
  if (!p.survey || p.survey.status === 'pending') return 'pending'
  if (p.survey.status !== 'approved') return 'survey'
  delete n.proposals[key]
  p.confirmed = true
  p.confirmedBy = String(by || '')
  n.site = p
  n.stations = {}
  return 'confirmed'
}
const wnRemoveSite = (n, pos) => {
  let key = wnPosKey(pos)
  if (n.proposals[key]) { delete n.proposals[key]; return 'removed' }
  if (!n.site || wnPosKey(n.site) !== key) return 'other'
  if (wnBusy(n) || n.phase === 'interrupted') return 'busy'
  n.site = null
  n.stations = {}
  return 'removed'
}
// Change a proposal's arena preset (the survey must run again). A confirmed site keeps its arena; release it first.
const wnSetArena = (D, n, key, preset) => {
  if (!D.arena.presets[preset]) return 'preset'
  if (n.site && wnPosKey(n.site) === key) return 'confirmed'
  let p = n.proposals[key]
  if (!p) return 'none'
  p.arena = wnPresetOf(D, preset)
  p.survey = { status: 'pending' }
  return 'changed'
}
const wnAddStation = (D, n, type, pos) => {
  if (!n.site || !n.site.confirmed || !D.maxStations[type]) return 'nosite'
  if (!wnValidPos(pos)) return 'far'
  if (wnDist(n.site, pos) > wnArena(D, n.site).inner || Math.abs(pos.y - n.site.y) > 8) return 'far'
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
  n.stallSince = 0
  n.stallRescanned = false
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

// Route check: since 0.10.0-beta.2 a reverse search from the ward over the fortress area (60_star_ward_arena.js,
// waNewWardJob); arrival ground outside the inner radius is known to reach the fortress line from the survey.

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
  if (!(D.leashMargin >= 4 && D.participantMargin >= D.leashMargin && D.breachRadius > 0 && D.minPoints > 0)) errors.push('radii/minPoints inconsistent')
  if (!global.wbArena) errors.push('arena script missing')
  else global.wbArena.validate(D).forEach(e => errors.push(e))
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
  server.players.forEach(p => { if (String(p.level.dimension) === n.site.dim && Math.hypot(p.x - n.site.x - 0.5, p.y - n.site.y, p.z - n.site.z - 0.5) <= wnPartR(wnD(), n) && wnEligible(server, p)) out.push(p) })
  return out
}
const wnTell = (server, n, msg) => wnNearby(server, n).forEach(p => p.tell(msg))
const wnActionBar = (server, n, text) => { if (n.site) wnCmd(server, `${wnAt(n)} title @a[distance=..${wnPartR(wnD(), n)}] actionbar {"text":"${text.replace(/"/g, "'")}","color":"aqua"}`) }

const wnBar = (server, n) => {
  wnCmd(server, 'bossbar add winterbound:night "Star Ward"')
  if (!n.site || ['active', 'between', 'preparing'].indexOf(n.phase) < 0) { wnCmd(server, 'bossbar set winterbound:night visible false'); return }
  let def = wnD().difficulties[n.difficulty]
  let label = n.phase === 'preparing' ? `Star Ward - ${def.title}: preparing` : `Star Ward - ${def.title}: wave ${n.wave}/${def.waves.length}${n.phase === 'between' ? ' (respite)' : ''}`
  wnCmd(server, `bossbar set winterbound:night name "${label}"`)
  wnCmd(server, `bossbar set winterbound:night color ${n.integrity > n.maxIntegrity * 0.5 ? 'blue' : n.integrity > n.maxIntegrity * 0.25 ? 'yellow' : 'red'}`)
  wnCmd(server, `bossbar set winterbound:night max ${Math.max(1, n.maxIntegrity)}`)
  wnCmd(server, `bossbar set winterbound:night value ${Math.max(0, Math.floor(n.integrity))}`)
  wnCmd(server, `${wnAt(n)} bossbar set winterbound:night players @a[distance=..${wnPartR(wnD(), n)}]`)
  wnCmd(server, 'bossbar set winterbound:night visible true')
}

const WN_AABB = Java.loadClass('net.minecraft.world.phys.AABB')
const wnEventEnemies = (server, n, all) => {
  let out = []
  if (!n.site) return out
  let level = wnLevel(server, n)
  if (!level) return out
  let r = wnLeashR(wnD(), n) + 16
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

// ---- Arrival ground (0.10.0-beta.2) ----------------------------------------------------------------------------
// The confirmed site's spawn cache: reachable surface positions between the arena radii, by sector (persistent key
// winterbound_night_arena). Proposal caches live in memory until their site is confirmed.
const WN_ARENA_KEY = 'winterbound_night_arena'
const wnArenaApi = () => global.wbArena
const wnCacheOf = (server, n) => {
  let m = wnMem()
  if (!n || !n.site) return null
  let key = wnPosKey(n.site)
  if (m.arenaCache && wnArenaApi().cacheValid(m.arenaCache, key, n.site)) return m.arenaCache
  if (m.arenaLoaded !== key) {
    m.arenaLoaded = key
    try {
      let raw = wnReadParts(server)
      let c = raw && raw.length ? wnArenaApi().decode(wnD(), JSON.parse(raw)) : null
      m.arenaCache = c && wnArenaApi().cacheValid(c, key, n.site) ? c : null
    } catch (e) { console.error('[WinterBound night] unreadable arena cache (a resurvey will rebuild it): ' + e); m.arenaCache = null }
  }
  return m.arenaCache
}
// NBT strings are limited to 65,535 bytes, and a Grand arena's cache can pass that: the JSON is stored in parts of
// 30,000 characters (WN_ARENA_KEY holds the part count, WN_ARENA_KEY_<i> the text).
const WN_PART = 30000
const wnReadParts = server => {
  let head = server.persistentData.getString(WN_ARENA_KEY)
  if (!head || !head.length) return null
  let h = JSON.parse(head)
  if (!h || !(h.parts > 0)) return null
  let out = ''
  for (let i = 0; i < h.parts; i++) out += server.persistentData.getString(WN_ARENA_KEY + '_' + i)
  return out
}
const wnSaveCache = (server, cache) => {
  wnMem().arenaCache = cache
  wnMem().arenaLoaded = cache ? cache.site : null
  let data = server.persistentData
  let old = 0
  try { let h = JSON.parse(data.getString(WN_ARENA_KEY) || '{}'); old = h.parts || 0 } catch (e) { old = 0 }
  let text = cache ? JSON.stringify(wnArenaApi().encode(cache)) : ''
  let parts = Math.ceil(text.length / WN_PART)
  for (let i = 0; i < parts; i++) data.putString(WN_ARENA_KEY + '_' + i, text.substring(i * WN_PART, (i + 1) * WN_PART))
  for (let i = parts; i < old; i++) data.remove(WN_ARENA_KEY + '_' + i)
  if (parts) data.putString(WN_ARENA_KEY, JSON.stringify({ schema: 1, parts: parts, site: cache.site }))
  else data.remove(WN_ARENA_KEY)
}
// Start a survey for a proposal or the confirmed site. kind 'approval' judges a proposal; 'siege' refreshes the
// confirmed site's spawn cache (event preparation) and never changes its approval.
const wnQueueSurvey = (server, n, target, kind, player, confirmBy) => {
  let A = wnArenaApi()
  let key = wnPosKey(target)
  let job = A.newJob(wnD(), { id: `${kind}-${++A.mem().seq}`, kind: kind, key: key, owner: player ? String(player.uuid) : null, ownerName: player ? String(player.username) : null,
    site: target, arena: wnArena(wnD(), target), confirmBy: confirmBy || null, now: wnNow(server) })
  A.queue(job)
  if (!target.confirmed) target.survey = { status: 'pending', kind: kind }
  return job
}
const wnSurveyRunning = (key, kind) => { let A = wnArenaApi(); return A ? A.findJob(key, kind) : null }

const WN_RANDOM = () => Math.random()
const wnPlanFor = (n, cache) => {
  if (!n.wavePlan || n.wavePlan.wave !== n.wave || n.wavePlan.attemptId !== n.attemptId) {
    n.wavePlan = wnArenaApi().wavePlan(wnD(), cache, n.wave, wnD().difficulties[n.difficulty].waves.length, WN_RANDOM)
    n.wavePlan.attemptId = n.attemptId
    wnLog(n, { k: 'directions', a: n.attemptId, w: n.wave, s: n.wavePlan.sectors.map(x => wnArenaApi().sectorName(wnD(), x)).join(' ') })
  }
  return n.wavePlan
}
// One arrival position, revalidated against the live world; null when none is safe right now.
const wnPickArrival = (server, n, usePlan) => {
  let cache = wnCacheOf(server, n)
  let level = wnLevel(server, n)
  if (!cache || !level) return null
  let A = wnArenaApi()
  let now = wnNow(server)
  let players = []
  server.players.forEach(p => { if (String(p.level.dimension) === n.site.dim) players.push(p) })
  let pick = A.pick(wnD(), cache, usePlan ? wnPlanFor(n, cache) : null, WN_RANDOM, k => A.spawnCheck(wnD(), level, cache, k, players, now))
  let st = wnMem().spawnStats || (wnMem().spawnStats = { picks: 0, tries: 0, failed: 0, rejects: {} })
  st.picks++; st.tries += pick.tries
  Object.keys(pick.rejects).forEach(r => { st.rejects[r] = (st.rejects[r] || 0) + pick.rejects[r] })
  // Several invalid positions in one chunk: recheck the rest of that chunk now (incremental rescan).
  Object.keys(cache.bad).forEach(ck => { if (cache.bad[ck] >= wnD().arena.spawn.recheckAfter) A.recheckChunk(wnD(), level, cache, ck) })
  if (!pick.pos) { st.failed++; return null }
  cache.crowd[A.patch(pick.pos)] = now
  let p = A.unpack(pick.pos)
  return { x: cache.x + p.dx, y: cache.y + p.dy, z: cache.z + p.dz, sector: pick.sector }
}

const wnSpawn = (server, n, kind) => {
  let D = wnD()
  let def = D.enemies[kind]
  let p = wnPickArrival(server, n, true)
  if (!p) return 'none'
  let extra = def.nbt ? def.nbt + ',' : ''
  let hp = n.heraldHealth > 0 ? n.heraldHealth : D.difficulties[n.difficulty].heraldHealth
  if (def.finale) extra += `Health:${hp}f,Attributes:[{Name:"generic.max_health",Base:${hp}d},{Name:"generic.follow_range",Base:64d}],`
  let nbt = `{${extra}Tags:["wb_night","winterbound_night_owned","wb_night_${n.attemptId}","${wnMarker(n)}","wb_night_k_${kind}"${def.finale ? ',"wb_night_herald"' : ''}],CanPickUpLoot:0b,PersistenceRequired:1b,DeathLootTable:"minecraft:empty"}`
  if (wnCmd(server, `execute in ${n.site.dim} run summon ${def.id} ${p.x + 0.5} ${p.y} ${p.z + 0.5} ${nbt}`) < 1) return 'failed'
  if (def.finale) wnTell(server, n, Text.aqua('[Longest Night] The Frost Herald strides out of the dark. Hold the ward!'))
  return 'spawned'
}
// Return a stray or stuck enemy to arrival ground (any direction). Leaves it in place when no ground is safe.
const wnReturn = (server, n, e) => {
  let p = wnPickArrival(server, n, false)
  if (p) e.teleportTo(p.x + 0.5, p.y, p.z + 0.5)
  return !!p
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
    wnCmd(server, `${wnAt(n)} title @a[distance=..${wnPartR(wnD(), n)}] title {"text":"Dawn","color":"gold"}`)
    wnCmd(server, `${wnAt(n)} title @a[distance=..${wnPartR(wnD(), n)}] subtitle {"text":"The Star Ward held through the Longest Night","color":"aqua"}`)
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
// A night runs only at a loaded, intact core of the confirmed site.
const wnSiteSafe = (server, n) => !!(n.site && n.site.confirmed && wnLevel(server, n) && wnLevel(server, n).hasChunk(n.site.x >> 4, n.site.z >> 4) && String(wnLevel(server, n).getBlock(n.site.x, n.site.y, n.site.z).id) === 'winterbound:star_ward')

// ---- Siege (0.9.1) ---------------------------------------------------------------------------------------------
const WN_POS = Java.loadClass('net.minecraft.core.BlockPos')
// Ward route (0.10.0-beta.2). During a night a budgeted reverse search from the ward over the fortress area runs
// every lanternDrainSeconds; the last finished result decides. When a night starts the check runs at once.
const wnRouteNow = (server, n) => {
  let ok = true
  try { ok = wnArenaApi().wardRouteNow(server, n.site, wnArena(wnD(), n.site)).open } catch (err) { console.error('[WinterBound night] route check failed: ' + err) }
  wnMem().route = { ok: ok, at: wnNow(server), site: wnPosKey(n.site) }
  return ok
}
const wnRouteQueue = (server, n) => {
  let A = wnArenaApi()
  let key = 'ward:' + wnPosKey(n.site)
  if (A.findJob(key)) return
  let job = A.newWardJob(wnD(), n.site, wnArena(wnD(), n.site), { id: 'ward-' + (++A.mem().seq), now: wnNow(server) })
  job.key = key
  A.queue(job)
}
// The latest ward-route answer: true (open), false (walled in) or null (no answer yet).
const wnRouteKnown = (server, n) => {
  let r = wnMem().route
  return r && r.site === wnPosKey(n.site) && wnNow(server) - r.at < (wnD().lanternDrainSeconds + 5) * 20 ? r.ok : null
}
// Tag checks compare registry ids (global.wbArena.inTag): BlockState.is(TagKey) is an overloaded call that Rhino can
// find ambiguous under KubeJS type wrappers (beta.2 playtest, the same fault that stopped the arena survey).
const wnBlockInfo = (level, x, y, z) => {
  let pos = new WN_POS(x, y, z)
  let st = level.getBlockState(pos)
  let id = String(level.getBlock(x, y, z).id)
  let tag = t => wnArenaApi().inTag('block', t, id)
  return {
    pos: pos, id: id, open: st.getCollisionShape(level, pos).isEmpty(), entity: st.hasBlockEntity(),
    fluid: !st.getFluidState().isEmpty(), hardness: Number(st.getDestroySpeed(level, pos)),
    axe: tag('minecraft:mineable/axe'), shovel: tag('minecraft:mineable/shovel'), pickaxe: tag('minecraft:mineable/pickaxe'),
    leaves: tag('minecraft:leaves'), wool: tag('minecraft:wool'), needsIron: tag('minecraft:needs_iron_tool'), needsDiamond: tag('minecraft:needs_diamond_tool')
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
    wnReturn(server, n, e)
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

// A wave that cannot place a monster: after stallSeconds rescan the arena once; if the rescan also finds no safe
// ground, pause the night (interrupted, resumable). Never falls back to spawning inside the fortress.
const wnStallCheck = (server, n, blocked, now) => {
  let D = wnD()
  if (!blocked) { n.stallSince = 0; return }
  if (!n.stallSince) n.stallSince = now
  if (now - n.stallSince < D.arena.spawn.stallSeconds * 20) return
  if (wnSurveyRunning(wnPosKey(n.site), 'siege')) return
  if (!n.stallRescanned) {
    n.stallRescanned = true
    n.stallSince = now
    wnQueueSurvey(server, n, n.site, 'siege', null)
    wnTell(server, n, Text.yellow('[Longest Night] No safe arrival ground is free; the ward re-reads the terrain around the fort.'))
    console.warn(`[WinterBound night] ${n.attemptId} wave ${n.wave}: no safe arrival position for ${D.arena.spawn.stallSeconds} s; rescanning`)
    return
  }
  wnInterrupt(n, 'no safe arrival ground')
  wnClearEnemies(server, n)
  wnTell(server, n, Text.red('[Longest Night] Monsters cannot find safe ground to arrive on. The night pauses; clear the arrival ring (between the inner and outer radius), then resume.'))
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
      if (d > wnLeashR(D, n) || e.y - n.site.y > D.arena.survey.up + 8 || n.site.y - e.y > D.arena.survey.down + 8) {
        wnReturn(server, n, e)
        return
      }
      try { wnSiege(server, n, D, level, e, center, now) } catch (err) { console.error('[WinterBound night] siege error: ' + err) }
    })
    Object.keys(wnMem().stuck).forEach(k => { if (!n.live[k]) delete wnMem().stuck[k] })
    if (n.phase === 'active') {
      // Arrivals: random surveyed ground, revalidated per monster. A second with no safe ground waits (the queue and
      // the enemy count stay exact); a long stall rescans the arena once, and only then pauses the night.
      let placed = 0, blocked = false
      while (n.queue.length && live < (n.maxActive > 0 ? n.maxActive : D.difficulties[n.difficulty].maxActive) && placed < 8) {
        let r = wnSpawn(server, n, n.queue[0])
        if (r === 'failed') { wnInterrupt(n, 'summon failed'); wnClearEnemies(server, n); break }
        if (r === 'none') { blocked = true; break }
        n.queue.shift(); live++; placed++
      }
      if (n.phase === 'active') wnStallCheck(server, n, blocked, now)
      // A despawn, external removal or unloaded enemy never creates a free victory or stalls the event forever.
      if (n.phase === 'active' && n.remaining !== live + n.queue.length) { wnInterrupt(n, 'enemy count changed outside the event'); wnClearEnemies(server, n) }
      if (now >= n.drainAt) {
        let snuffed = wnSnuffedCount(server, n)
        if (snuffed > 0) wnDamage(D, n, snuffed, now, 'darkness took the lanterns')
        // The one rule of the siege: at least one walkable path to the ward. A walled-in ward weakens instead.
        // The check runs in the background; the last finished answer decides.
        if (wnRouteKnown(server, n) === false) {
          wnDamage(D, n, D.walledDamage || 2, now, 'the ward was walled in')
          wnActionBar(server, n, 'No walkable path to the ward: it weakens until one is open (1 wide, 2 tall)')
        }
        wnRouteQueue(server, n)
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
  if (n.phase === 'between' && now >= n.breakUntil) {
    // Before the next wave: a walkable path to the ward (background check) and fresh arrival ground if much of the
    // cache has gone (rescan between waves).
    let route = wnRouteKnown(server, n)
    let cache = wnCacheOf(server, n)
    let low = !cache || wnArenaApi().cacheSize(cache) < Math.max(1, cache.initial * D.arena.spawn.resurveyBelow)
    if (low && !wnSurveyRunning(wnPosKey(n.site), 'siege') && !n.betweenRescan) { n.betweenRescan = true; wnQueueSurvey(server, n, n.site, 'siege', null); wnTell(server, n, Text.gray('[Longest Night] The terrain changed: the ward re-reads the arrival ground before the next wave.')) }
    if (route !== true || wnSurveyRunning(wnPosKey(n.site), 'siege')) {
      if (route === null) wnRouteQueue(server, n)
      n.breakUntil = now + 100
      wnActionBar(server, n, route === false ? 'The next wave waits: open a walkable path to the ward (1 wide, 2 tall)' : 'The next wave gathers...')
      wnBar(server, n)
      wnSave(server, n)
      return
    }
    n.betweenRescan = false
  }
  if (n.phase === 'between' && n.breakUntil - now <= 100 && n.breakUntil - now > 60) wnRouteQueue(server, n) // answer ready when the respite ends
  let before = n.phase
  let ev = wnTick(D, n, now)
  if (ev === 'cleared') {
    wnTell(server, n, Text.green(`[Longest Night] Wave ${n.checkpoint} held. ${D.difficulties[n.difficulty].breakSeconds} seconds of respite: heal, eat, repair and relight.`))
    present.forEach(p => wnPlayerRecord(p, n, false))
  } else if (ev === 'wave') {
    let snuffed = wnSetLanterns(server, n, false, D.difficulties[n.difficulty].snuffPerWave)
    let cache = wnCacheOf(server, n)
    let from = cache ? ' from the ' + wnPlanFor(n, cache).sectors.map(x => wnArenaApi().sectorName(D, x)).join(', ') : ''
    wnTell(server, n, Text.aqua(`[Longest Night] Wave ${n.wave} approaches${from}.${snuffed ? ` The dark snuffed ${snuffed} ward lantern(s): relight them!` : ''}`))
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
  if (!n || !target.isPlayer() || !n.site || String(target.level.dimension) !== n.site.dim || Math.hypot(target.x - n.site.x, target.y - n.site.y, target.z - n.site.z) > wnPartR(wnD(), n)) {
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
    if (wnBlastKeeps(wnBlockInfo(level, block.x, block.y, block.z), site, wnArena(wnD(), site).outer, block.x, block.z)) keep.push(block)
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

const WN_STATION_BLOCKS = { 'winterbound:ward_infirmary': 'infirmary', 'winterbound:ward_workshop': 'workshop', 'winterbound:ward_mess': 'mess', 'winterbound:ward_lantern': 'lantern' }
Object.keys(WN_STATION_BLOCKS).forEach(id => {
  BlockEvents.placed(id, event => {
    let n = wnLoad(event.server)
    if (!n || !n.site || !n.site.confirmed || String(event.level.dimension) !== n.site.dim) return
    let r = wnAddStation(wnD(), n, WN_STATION_BLOCKS[id], event.block)
    wnSave(event.server, n)
    if (event.player) {
      if (r === 'added') event.player.tell(Text.green(`[Star Ward] ${WN_STATION_BLOCKS[id]} station registered.`))
      else if (r === 'far') event.player.tell(Text.gray(`[Star Ward] Too far from the Star Ward to count as a station (within ${wnArena(wnD(), n.site).inner} blocks, the fortress area).`))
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
    wnCmd(server, `${wnAt(n)} effect give @a[distance=..${wnPartR(D, n)}] ${def.effect} ${def.seconds} ${def.amplifier}`)
    if (type === 'mess') wnCmd(server, `${wnAt(n)} effect give @a[distance=..${wnPartR(D, n)}] minecraft:saturation 1 0`)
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

// ---- Site and stations -----------------------------------------------------------------------------------------
// Block entities (chests, machines) inside the fortress area, read from loaded chunks' block-entity maps (no block
// scan). -1 when the count cannot be read.
const wnBlockEntitiesNear = (level, site, radius) => {
  let count = 0
  try {
    for (let cx = (site.x - radius) >> 4; cx <= (site.x + radius) >> 4; cx++) for (let cz = (site.z - radius) >> 4; cz <= (site.z + radius) >> 4; cz++) {
      if (!level.hasChunk(cx, cz)) continue
      level.getChunk(cx, cz).getBlockEntities().keySet().forEach(pos => {
        let dx = pos.getX() - site.x, dz = pos.getZ() - site.z, dy = pos.getY() - site.y
        if (dx * dx + dz * dz <= radius * radius && dy >= -4 && dy <= 8 && String(level.getBlock(pos).id).indexOf('winterbound:') !== 0) count++
      })
    }
  } catch (e) { return -1 }
  return count
}
const wnPct = (a, b) => `${Math.floor(100 * a / Math.max(1, b))}%`
// The survey report, as the owner's spec describes it, plus an explanation for each failure.
const wnSurveyLines = (D, target, summary) => {
  let A = wnArenaApi()
  let arena = wnArena(D, target)
  let out = []
  let siege = summary.kind === 'siege' || (target && target.confirmed)
  out.push(Text.gold(siege ? 'Star Ward Arrival Survey' : 'Star Ward Site Survey'))
  out.push(Text.gray(`Arena: ${arena.title}`))
  out.push(Text.gray(`Build radius: ${arena.inner} blocks`))
  out.push(Text.gray(`Monster arrival radius: ${arena.inner}\u2013${arena.outer} blocks`))
  out.push(Text.gray(`Suitable terrain: ${wnPct(summary.suitable, summary.total)}`))
  out.push(Text.gray(`Reachable spawn area: ${wnPct(summary.reachable, summary.total)}`))
  let dirs = Text.gray(`Valid directions: ${summary.validSectors}/${D.arena.sectors} `)
  ;(summary.sectorValid || []).forEach((v, s) => { dirs = dirs.append(Text.of(A.sectorName(D, s) + ' ')[v ? 'green' : 'red']()) })
  out.push(dirs)
  if (siege) {
    out.push(summary.reachable > 0 ? Text.green(`Arrival ground: READY (${summary.reachable} positions)`) : Text.red('Arrival ground: NONE'))
    if (summary.status !== 'approved' && summary.reachable > 0) out.push(Text.yellow('The site stays approved, but arrivals are thinner than at approval; monsters will come from fewer places.'))
  } else {
    let st = summary.status === 'approved' ? Text.green('Site status: APPROVED') : summary.status === 'incomplete' ? Text.yellow('Site status: INCOMPLETE') : Text.red('Site status: REJECTED')
    out.push(st)
  }
  ;(summary.failures || []).forEach(f => out.push(Text.yellow(' - ' + (A.failureText[f] || f))))
  return out
}
// The proposal or site a player (or the console) means: the nearest one in their dimension, within its arena's
// participant range; from the console, the only one.
const wnTargetNear = (n, player) => {
  let list = []
  Object.keys(n.proposals).forEach(k => list.push({ key: k, target: n.proposals[k], site: false }))
  if (n.site) list.push({ key: wnPosKey(n.site), target: n.site, site: true })
  if (!player) return list.length === 1 ? list[0] : null
  let best = null, bestD = 1e9
  list.forEach(c => {
    if (String(player.level.dimension) !== c.target.dim) return
    let d = Math.hypot(player.x - c.target.x - 0.5, player.z - c.target.z - 0.5)
    if (d <= wnArena(wnD(), c.target).outer + wnD().participantMargin && d < bestD) { best = c; bestD = d }
  })
  return best
}
const wnOnline = (server, uuid) => { let out = null; if (uuid) server.players.forEach(p => { if (String(p.uuid) === String(uuid)) out = p }); return out }
const wnTellNear = (server, target, msg) => {
  let r = wnArena(wnD(), target).outer + wnD().participantMargin
  server.players.forEach(p => { if (String(p.level.dimension) === target.dim && Math.hypot(p.x - target.x, p.z - target.z) <= r) p.tell(msg) })
}
// Register stations already standing in the fortress (a one-off scan when a site is confirmed).
const wnScanStations = (server, n) => {
  let level = wnLevel(server, n)
  if (!level) return
  let r = wnArena(wnD(), n.site).inner
  for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
    if (dx * dx + dz * dz > r * r) continue
    if (!level.hasChunk((n.site.x + dx) >> 4, (n.site.z + dz) >> 4)) continue
    for (let dy = -4; dy <= 8; dy++) {
      let b = level.getBlock(n.site.x + dx, n.site.y + dy, n.site.z + dz)
      let type = WN_STATION_BLOCKS[String(b.id)]
      if (type) wnAddStation(wnD(), n, type, b)
    }
  }
}
const wnConfirmNow = (server, n, key, by) => {
  let cache = (wnMem().proposalCaches || {})[key]
  let r = wnConfirmSite(n, key, by)
  if (r !== 'confirmed') return r
  if (cache) { wnSaveCache(server, cache); delete wnMem().proposalCaches[key] } else wnSaveCache(server, null)
  wnScanStations(server, n)
  wnLog(n, { k: 'site', key: key, preset: n.site.arena.preset, by: String(by || '') })
  console.info(`[WinterBound night] site ${key} confirmed by ${by}: ${n.site.arena.preset} arena, ${cache ? wnArenaApi().cacheSize(cache) : 0} arrival positions`)
  return r
}

// Survey results arrive here from the arena scheduler (60_star_ward_arena.js).
global.wbArenaHooks = {
  done: (server, job) => {
    if (job.kind === 'ward') {
      wnMem().route = { ok: job.result ? job.result.open : true, at: wnNow(server), site: String(job.key).replace('ward:', ''), nodes: job.nodes }
      return
    }
    let n = wnLoad(server)
    if (!n) return
    let D = wnD()
    let target = n.proposals[job.key] || (n.site && wnPosKey(n.site) === job.key ? n.site : null)
    let owner = wnOnline(server, job.owner)
    if (!target || target.arena.outer !== job.arena.outer || target.arena.inner !== job.arena.inner) return // removed or resized meanwhile
    if (job.cancelled || !job.result) {
      target.survey = { status: 'stopped', reason: job.cancelled }
      wnSave(server, n)
      if (owner) owner.tell(Text.red(`[Star Ward] The survey stopped: ${wnArenaApi().stopText(job.cancelled)}. Run /winterbound night site survey to try again.`))
      return
    }
    let summary = job.result.summary
    let cache = wnArenaApi().cacheFrom(D, job.key, target, summary, job.result.positions, wnNow(server))
    let isSite = target === n.site
    if (isSite) {
      // An approved site is never revoked by a later survey (walls, trenches and the fort itself are expected).
      target.survey = { status: target.survey && target.survey.status === 'legacy' ? 'approved-legacy' : 'approved', refreshed: summary.status, total: summary.total, suitable: summary.suitable,
        reachable: summary.reachable, validSectors: summary.validSectors, sectorValid: summary.sectorValid, kind: summary.kind, preset: summary.preset }
      wnSaveCache(server, cache)
      n.stallSince = 0
    } else {
      wnRecordSurvey(n, job.key, summary)
      wnMem().proposalCaches = wnMem().proposalCaches || {}
      wnMem().proposalCaches[job.key] = cache
    }
    let lines = wnSurveyLines(D, target, summary)
    let tellTo = []
    if (owner) tellTo.push(owner)
    let host = job.confirmBy ? wnOnline(server, job.confirmBy.uuid) : null
    if (host && tellTo.indexOf(host) < 0) tellTo.push(host)
    if (isSite && wnBusy(n)) wnNearby(server, n).forEach(p => { if (tellTo.indexOf(p) < 0) tellTo.push(p) })
    tellTo.forEach(p => lines.forEach(l => p.tell(l)))
    if (!isSite && summary.status === 'approved') {
      if (job.confirmBy) {
        let r = wnConfirmNow(server, n, job.key, job.confirmBy.name)
        if (r === 'confirmed') wnTellNear(server, n.site, Text.gold(`[Star Ward] Site confirmed by ${job.confirmBy.name}. Build your fortress within ${n.site.arena.inner} blocks and place the stations there.`))
      } else tellTo.forEach(p => p.tell(Text.yellow('A host or operator confirms the site: ').append(Text.of('[/winterbound night site confirm]').aqua().clickRunCommand('/winterbound night site confirm'))))
    } else if (!isSite) {
      tellTo.forEach(p => p.tell(Text.gray('Try another arena size: ').append(Text.of('[Compact] ').aqua().clickRunCommand('/winterbound night site arena compact')).append(Text.of('[Standard] ').aqua().clickRunCommand('/winterbound night site arena standard')).append(Text.of('[Grand]').aqua().clickRunCommand('/winterbound night site arena grand'))))
    }
    wnSave(server, n)
  }
}
// Survey progress for the proposer (action bar) while a survey runs over several ticks.
ServerEvents.tick(event => {
  let A = wnArenaApi()
  let server = event.server
  if (!A || !A.mem().jobs.length || Number(server.tickCount) % wnD().arena.survey.progressTicks !== 0) return
  A.mem().jobs.forEach(job => {
    if (job.kind === 'ward') return
    let p = wnOnline(server, job.owner)
    if (!p) return
    let msg = Text.aqua(`[Star Ward] Surveying the ${job.arena.title} arena: ${Math.floor(100 * A.progress(job))}%`)
    try { p.displayClientMessage(msg, true) } catch (e) { p.tell(msg) }
  })
})

const wnProposeAt = (server, n, level, b, player) => {
  let D = wnD()
  let site = { dim: String(level.dimension), x: b.x, y: b.y, z: b.z, by: player ? String(player.uuid) : '', byName: player ? String(player.username) : '' }
  let r = wnProposeSite(D, n, site)
  if (r !== 'proposed') return r
  let key = wnPosKey(site)
  let p = n.proposals[key]
  p.report = { blockEntities: wnBlockEntitiesNear(level, p, p.arena.inner) }
  wnQueueSurvey(server, n, p, 'approval', player)
  return r
}
const wnProposedText = (player, p) => {
  let a = p.arena
  player.tell(Text.gold(`[Star Ward] Site proposed: ${a.title} arena. The fortress goes within ${a.inner} blocks of the ward; monsters will arrive ${a.inner}-${a.outer} blocks out, never inside.`))
  player.tell(Text.gray(`Surveying the arrival ring now (a few seconds). Stay nearby so the whole ring stays loaded. ${p.report && p.report.blockEntities > 0 ? p.report.blockEntities + ' block entit' + (p.report.blockEntities === 1 ? 'y' : 'ies') + ' (chests, machines) stand inside the build radius. ' : ''}From Standard difficulty up, monsters break walls and the damage stays: choose ground away from homes.`))
  player.tell(Text.gray('Arena size: ').append(Text.of('[Compact 16/32] ').aqua().clickRunCommand('/winterbound night site arena compact')).append(Text.of('[Standard 24/48] ').aqua().clickRunCommand('/winterbound night site arena standard')).append(Text.of('[Grand 32/64]').aqua().clickRunCommand('/winterbound night site arena grand')))
}
BlockEvents.placed('winterbound:star_ward', event => {
  let server = event.server
  let player = event.player
  let n = wnLoad(server)
  if (!n || !player) return
  let r = wnProposeAt(server, n, event.level, event.block, player)
  wnSave(server, n)
  if (r === 'busy') player.tell(Text.red('A night is under way at the current Star Ward; this core is not registered.'))
  else if (r === 'dimension') player.tell(Text.red('The Star Ward can only be raised in the Overworld.'))
  else if (r === 'exists') player.tell(Text.red('A Star Ward site is already confirmed elsewhere. A host can release it with /winterbound night site release.'))
  else if (r === 'full') player.tell(Text.red('Too many Star Ward proposals are waiting. Break an unused core first.'))
  else if (r === 'proposed') wnProposedText(player, n.proposals[wnPosKey(event.block)])
})
BlockEvents.broken('winterbound:star_ward', event => {
  let n = wnLoad(event.server)
  if (!n) return
  let key = wnPosKey(event.block)
  let target = n.proposals[key] || (n.site && wnPosKey(n.site) === key ? n.site : null)
  if (!target || String(event.level.dimension) !== target.dim) return
  let wasSite = target === n.site
  let r = wnRemoveSite(n, event.block)
  if (r === 'busy') { event.player && event.player.tell(Text.red('The Star Ward cannot be moved during the night.')); event.cancel(); return }
  if (r === 'removed') {
    wnArenaApi().cancel(key, 'core removed')
    if (wnMem().proposalCaches) delete wnMem().proposalCaches[key]
    if (wasSite) wnSaveCache(event.server, null)
    wnSave(event.server, n)
    event.player && event.player.tell(Text.gray(wasSite ? 'Star Ward site removed; its stations are unregistered.' : 'Star Ward proposal withdrawn.'))
  }
})

// The core: status and clickable choices.
const wnSurveyState = (server, key, target) => {
  let job = wnSurveyRunning(key)
  if (job) return `surveying ${Math.floor(100 * wnArenaApi().progress(job))}%`
  let s = target.survey || {}
  if (s.status === 'legacy') return 'from an older version: arrival ground is surveyed when the next night is prepared'
  if (s.status === 'pending' || !s.status) return 'not surveyed yet'
  if (s.status === 'stopped') return 'survey stopped: ' + wnArenaApi().stopText(s.reason)
  return `${String(s.status).replace('approved-legacy', 'approved').toUpperCase()}, suitable ${wnPct(s.suitable, s.total)}, reachable ${wnPct(s.reachable, s.total)}, directions ${s.validSectors}/${wnD().arena.sectors}`
}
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
  Object.keys(n.proposals).forEach(k => {
    let p = n.proposals[k]
    player.tell(Text.gray(`  Proposed site ${p.x} ${p.y} ${p.z} (${p.arena.title} ${p.arena.inner}/${p.arena.outer}${p.byName ? ', by ' + p.byName : ''}): ${wnSurveyState(server, k, p)}`))
  })
  if (!n.site) { player.tell(Text.gray('  Raise a Star Ward on open Overworld ground. Its survey must approve the arrival ring, then a host or operator confirms the site.')); return }
  let counts = { infirmary: 0, workshop: 0, mess: 0, lantern: 0 }
  Object.keys(n.stations).forEach(k => { counts[n.stations[k].type]++ })
  let a = wnArena(D, n.site)
  let cache = wnCacheOf(server, n)
  player.tell(Text.gray(`  Site ${n.site.x} ${n.site.y} ${n.site.z}: ${a.title} arena, build within ${a.inner} blocks, arrivals ${a.inner}-${a.outer} blocks out; stations: infirmary ${counts.infirmary}, workshop ${counts.workshop}, mess ${counts.mess}, lanterns ${counts.lantern}`))
  player.tell(Text.gray(`  Arrival ground: ${cache ? wnArenaApi().cacheSize(cache) + ' surveyed positions' : 'not surveyed yet'}; ${wnSurveyState(server, wnPosKey(n.site), n.site)}`))
  if (n.phase === 'active' || n.phase === 'between') player.tell(Text.aqua(`  Wave ${n.wave}/${D.difficulties[n.difficulty].waves.length}, ward ${Math.floor(n.integrity)}/${n.maxIntegrity}, ${n.remaining} enemies left${n.wavePlan && n.wavePlan.wave === n.wave ? ', from ' + n.wavePlan.sectors.map(x => wnArenaApi().sectorName(D, x)).join(' ') : ''}`))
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
  let key = wnPosKey(event.block)
  if (n && !n.proposals[key] && !(n.site && wnPosKey(n.site) === key)) {
    let r = wnProposeAt(event.server, n, event.level, event.block, event.player)
    wnSave(event.server, n)
    if (r === 'proposed') wnProposedText(event.player, n.proposals[key])
  }
  wnStatus(event.server, event.player)
  event.cancel()
})

// Administrator diagnostics: survey timings, counts, rejection reasons and sectors; spawn statistics of this run.
const wnDebug = (server, n, source) => {
  let A = wnArenaApi()
  let D = wnD()
  let say = t => source.sendSuccess(Text.gray(t), false)
  let st = A.mem().stats
  say(`[Arena debug] scheduler: ${A.mem().jobs.length} running/queued, ${st.ticks} busy ticks, ${st.ms.toFixed(1)} ms total, max ${st.maxMs.toFixed(2)} ms/tick (budget ${D.arena.survey.budgetMs} ms), clock ${A.mem().clock === 'date' ? 'Date.now (1 ms)' : 'nanoTime'}`)
  A.mem().jobs.forEach(j => say(`  job ${j.id} ${j.kind} ${j.key}: ${j.phase}, ${Math.floor(100 * A.progress(j))}%, ${j.reads} reads, ${j.nodes} nodes, ${j.ms.toFixed(1)} ms in ${j.ticks} ticks`))
  let targets = []
  Object.keys(n.proposals).forEach(k => targets.push([k, n.proposals[k]]))
  if (n.site) targets.push([wnPosKey(n.site), n.site])
  targets.forEach(t => {
    let f = A.mem().finished[t[0]]
    say(`${t[1] === n.site ? 'Site' : 'Proposal'} ${t[0]} ${t[1].arena.preset} ${t[1].arena.inner}/${t[1].arena.outer}: ${wnSurveyState(server, t[0], t[1])}`)
    if (!f) { say('  no survey finished since the last restart'); return }
    say(`  last ${f.kind}: ${f.cancelled ? 'stopped: ' + f.cancelled : 'done'}; ${f.ms.toFixed(1)} ms (columns ${f.columnsMs.toFixed(1)}, route ${f.routeMs.toFixed(1)}) over ${f.ticks} ticks, max ${f.maxTickMs.toFixed(2)} ms/tick, ${f.reads} block reads, ${f.nodes} route nodes`)
    let s = f.summary
    if (!s) return
    say(`  columns ${s.total}: suitable ${s.suitable}, reachable ${s.reachable}, unreachable ${s.unreachable}; rejected: ${A.reasons.map(r => r + ' ' + s.reasons[r]).join(', ')}${s.capped ? ' (route search capped)' : ''}`)
    say('  sectors: ' + s.sectors.map((x, i) => `${A.sectorName(D, i)} ${x.reachable}/${x.total}${s.sectorValid[i] ? '' : '!'}`).join('  '))
  })
  let cache = wnCacheOf(server, n)
  if (cache) say(`Spawn cache: ${A.cacheSize(cache)}/${cache.initial} positions (${cache.invalid} invalidated), by sector ${cache.sectors.map((l, i) => A.sectorName(D, i) + ' ' + l.length).join(' ')}`)
  let sp = wnMem().spawnStats
  if (sp) say(`Spawns since restart: ${sp.picks} picks, ${sp.tries} positions tried, ${sp.failed} with no safe ground; skipped: ${Object.keys(sp.rejects).map(r => r + ' ' + sp.rejects[r]).join(', ') || 'none'}`)
  let route = wnMem().route
  if (route && route.at) say(`Ward route: ${route.ok ? 'open' : 'WALLED IN'} ${Math.floor((wnNow(server) - route.at) / 20)} s ago${route.nodes ? ' (' + route.nodes + ' nodes)' : ''}`)
}
// Show the arena: rings at both radii and a sample of arrival positions (particles, visible to players nearby).
const wnShow = (server, n, target) => {
  let A = wnArenaApi()
  let a = wnArena(wnD(), target)
  let at = `execute in ${target.dim} run particle`
  for (let i = 0; i < 64; i++) {
    let ang = 2 * 3.141592653589793 * i / 64 // no Math.PI in KubeJS Rhino
    ;[[a.inner, 'minecraft:flame'], [a.outer, 'minecraft:soul_fire_flame']].forEach(r => wnCmd(server, `${at} ${r[1]} ${target.x + 0.5 + Math.cos(ang) * r[0]} ${target.y + 1.5} ${target.z + 0.5 + Math.sin(ang) * r[0]} 0 0.6 0 0 6 force`))
  }
  let cache = target === n.site ? wnCacheOf(server, n) : (wnMem().proposalCaches || {})[wnPosKey(target)]
  if (!cache) return 0
  let shown = 0
  cache.sectors.forEach(list => {
    for (let i = 0; i < 12 && list.length; i++) {
      let p = A.unpack(list[Math.floor(Math.random() * list.length)])
      wnCmd(server, `${at} minecraft:end_rod ${cache.x + p.dx + 0.5} ${cache.y + p.dy + 0.5} ${cache.z + p.dz + 0.5} 0 0.4 0 0 4 force`)
      shown++
    }
  })
  return shown
}

const wnCanHost = (source) => source.hasPermission(2) || (!source.server.isDedicated() && !!source.player && source.server.isSingleplayerOwner(source.player.gameProfile))
const wnCanEditTarget = (source, t) => wnCanHost(source) || (!!source.player && !!t && !t.site && String(t.target.by) === String(source.player.uuid))
const WN_SITE_HINT = 'Stand near the Star Ward you mean.'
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
      if (wnValidate(wnD()).length || !wnAtSite(server, n, player) || !wnSiteSafe(server, n)) { player.tell(Text.red('Use Survival at the confirmed, loaded Star Ward, with valid definitions.')); return 0 }
      if (!wnPrereqs(server, ledger)) { player.tell(Text.red('Complete the Observatory, Winter Guard and twelve Star Fragments first.')); return 0 }
      if (wnD().startNeedsHost && !wnCanHost(ctx.source)) { player.tell(Text.red('A host or operator prepares this event.')); return 0 }
      let diff = String(Strings.getString(ctx, 'difficulty')).toLowerCase()
      let r = wnPrepare(wnD(), n, diff, wnNearby(server, n).length, wnApi().extraFragments(ledger), wnNow(server))
      // Event preparation re-reads the arrival ground for the terrain as it is now (fortress included).
      if (r === 'prepared' || r === 'resumed') wnQueueSurvey(server, n, n.site, 'siege', player)
      wnSave(server, n)
      let msg = { prepared: `The ${diff} night is being prepared (${n.maxIntegrity} ward integrity). The ward reads the arrival ground; stock the stations, then begin.`, resumed: `Resuming the ${n.difficulty} night from wave ${n.checkpoint + 1}. The ward re-reads the arrival ground first.`,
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
      if (wnValidate(wnD()).length || !wnAtSite(server, n, player) || !wnSiteSafe(server, n)) { player.tell(Text.red('Use Survival at the confirmed, loaded Star Ward, with valid definitions.')); return 0 }
      let ledger = wnApi().load(server)
      if (!ledger || !wnPrereqs(server, ledger)) { player.tell(Text.red('Act IV prerequisites are required.')); return 0 }
      if (wnD().startNeedsHost && !wnCanHost(ctx.source)) { player.tell(Text.red('A host or operator begins the night on this server.')); return 0 }
      if (n.phase === 'preparing') {
        let job = wnSurveyRunning(wnPosKey(n.site), 'siege')
        if (job) { player.tell(Text.yellow(`[Longest Night] The ward is still reading the arrival ground (${Math.floor(100 * wnArenaApi().progress(job))}%). Begin in a moment.`)); return 0 }
        let cache = wnCacheOf(server, n)
        if (!cache || wnArenaApi().cacheSize(cache) === 0) {
          player.tell(Text.red(`[Longest Night] No safe arrival ground between ${wnArena(wnD(), n.site).inner} and ${wnArena(wnD(), n.site).outer} blocks. Clear some of the ring outside the fort, then `).append(Text.of('[survey again]').aqua().clickRunCommand('/winterbound night site survey')))
          return 0
        }
        if (!wnRouteNow(server, n)) { player.tell(Text.red('[Longest Night] No walkable path reaches the ward from outside the fortress. Open a gap at least 1 wide and 2 tall, then begin.')); return 0 }
      }
      let r = wnStart(wnD(), n, wnNow(server))
      if (r !== 'started') { player.tell(Text.red('[Longest Night] ' + (r === 'running' ? 'The night is already under way.' : 'Prepare the night first.'))); return 0 }
      let snuffed = wnSetLanterns(server, n, false, wnD().difficulties[n.difficulty].snuffPerWave)
      let plan = wnPlanFor(n, wnCacheOf(server, n))
      wnSave(server, n)
      wnBar(server, n)
      wnTell(server, n, Text.aqua(`[Longest Night] Night falls. Wave ${n.wave} comes from the dark (${plan.sectors.map(x => wnArenaApi().sectorName(wnD(), x)).join(', ')}).${snuffed ? ` ${snuffed} ward lantern(s) went out.` : ''}`))
      console.info(`[WinterBound night] ${n.attemptId} started on ${n.difficulty} at wave ${n.wave} by ${player.username}; ${wnArenaApi().cacheSize(wnCacheOf(server, n))} arrival positions`)
      return 1
    }))
    .then(Commands.literal('site')
      .executes(ctx => {
        let n = wnLoad(ctx.source.server)
        let t = n && wnTargetNear(n, ctx.source.player)
        if (!t) { ctx.source.sendFailure(Text.red('No Star Ward site or proposal here. ' + WN_SITE_HINT)); return 0 }
        let f = wnArenaApi().mem().finished[t.key]
        if (f && f.summary) wnSurveyLines(wnD(), t.target, f.summary).forEach(l => ctx.source.sendSuccess(l, false))
        else ctx.source.sendSuccess(Text.gray(`[Star Ward] ${wnSurveyState(ctx.source.server, t.key, t.target)}`), false)
        return 1
      })
      .then(Commands.literal('survey').executes(ctx => {
        let server = ctx.source.server
        let n = wnLoad(server)
        let t = n && wnTargetNear(n, ctx.source.player)
        if (!t) { ctx.source.sendFailure(Text.red('No Star Ward site or proposal here. ' + WN_SITE_HINT)); return 0 }
        if (!wnCanEditTarget(ctx.source, t)) { ctx.source.sendFailure(Text.red('Only the player who proposed this site, the host or an operator can survey it.')); return 0 }
        if (t.site && ['active', 'between'].indexOf(n.phase) >= 0) { ctx.source.sendFailure(Text.red('The ward re-reads its ground by itself during the night.')); return 0 }
        wnQueueSurvey(server, n, t.target, t.site ? 'siege' : 'approval', ctx.source.player)
        wnSave(server, n)
        ctx.source.sendSuccess(Text.gold(`[Star Ward] Surveying the ${t.target.arena.title} arena again.`), false)
        return 1
      }))
      .then(Commands.literal('arena').then(Commands.argument('preset', Strings.word()).executes(ctx => {
        let server = ctx.source.server
        let n = wnLoad(server)
        let t = n && wnTargetNear(n, ctx.source.player)
        let preset = String(Strings.getString(ctx, 'preset')).toLowerCase()
        if (!t) { ctx.source.sendFailure(Text.red('No Star Ward proposal here. ' + WN_SITE_HINT)); return 0 }
        if (!wnCanEditTarget(ctx.source, t)) { ctx.source.sendFailure(Text.red('Only the player who proposed this site, the host or an operator can change its arena.')); return 0 }
        let r = wnSetArena(wnD(), n, t.key, preset)
        if (r === 'preset') { ctx.source.sendFailure(Text.red('Choose ' + Object.keys(wnD().arena.presets).join(', ') + '.')); return 0 }
        if (r === 'confirmed') { ctx.source.sendFailure(Text.red('A confirmed site keeps its arena. A host can release it (/winterbound night site release); then right-click the ward to propose it again.')); return 0 }
        if (r !== 'changed') return 0
        if (wnMem().proposalCaches) delete wnMem().proposalCaches[t.key]
        wnQueueSurvey(server, n, n.proposals[t.key], 'approval', ctx.source.player)
        wnSave(server, n)
        let a = n.proposals[t.key].arena
        ctx.source.sendSuccess(Text.gold(`[Star Ward] ${a.title} arena: build within ${a.inner} blocks, monsters arrive ${a.inner}-${a.outer} blocks out. Surveying...`), false)
        return 1
      })))
      .then(Commands.literal('release').executes(ctx => {
        if (!wnCanHost(ctx.source)) return 0
        let n = wnLoad(ctx.source.server)
        if (!n || wnBusy(n) || n.phase === 'interrupted') { ctx.source.sendFailure(Text.red('Abandon the active or interrupted attempt before releasing its site.')); return 0 }
        if (n.site) { wnClearEnemies(ctx.source.server, n); wnSetLanterns(ctx.source.server, n, true, 99); wnArenaApi().cancel(wnPosKey(n.site), 'site released') }
        n.site = null; n.stations = {}; wnSaveCache(ctx.source.server, null); wnSave(ctx.source.server, n)
        ctx.source.sendSuccess(Text.gray('Site registration released. No terrain or campaign progress changed. Right-click a Star Ward to propose a site.'), false)
        return 1
      }))
      .then(Commands.literal('debug').executes(ctx => {
        if (!ctx.source.hasPermission(2)) { ctx.source.sendFailure(Text.red('Operators only.')); return 0 }
        let n = wnLoad(ctx.source.server)
        if (!n) return 0
        wnDebug(ctx.source.server, n, ctx.source)
        return 1
      }))
      .then(Commands.literal('show').executes(ctx => {
        if (!wnCanHost(ctx.source)) { ctx.source.sendFailure(Text.red('Only the host or an operator can show the arena.')); return 0 }
        let n = wnLoad(ctx.source.server)
        let t = n && wnTargetNear(n, ctx.source.player)
        if (!t) { ctx.source.sendFailure(Text.red('No Star Ward site or proposal here. ' + WN_SITE_HINT)); return 0 }
        let shown = wnShow(ctx.source.server, n, t.target)
        ctx.source.sendSuccess(Text.gray(`[Star Ward] Flames: build radius. Blue flames: outer radius. White sparks: ${shown} sampled arrival positions.`), false)
        return 1
      }))
      .then(Commands.literal('confirm').executes(ctx => {
        if (!wnCanHost(ctx.source)) { ctx.source.sendFailure(Text.red('Only the host or an operator confirms the Star Ward site.')); return 0 }
        let server = ctx.source.server
        let n = wnLoad(server)
        if (!n) return 0
        let t = wnTargetNear(n, ctx.source.player)
        if (t && t.site) { ctx.source.sendFailure(Text.red('Already confirmed.')); return 0 }
        if (n.site) { ctx.source.sendFailure(Text.red('A site is already confirmed elsewhere; release it first (/winterbound night site release).')); return 0 }
        if (!t) { ctx.source.sendFailure(Text.red('No proposed site here: place a Star Ward first. ' + WN_SITE_HINT)); return 0 }
        let level = server.getLevel(t.target.dim)
        if (!level || !level.hasChunk(t.target.x >> 4, t.target.z >> 4) || String(level.getBlock(t.target.x, t.target.y, t.target.z).id) !== 'winterbound:star_ward') { ctx.source.sendFailure(Text.red('The proposed core is missing or not loaded.')); return 0 }
        let by = { uuid: ctx.source.player ? String(ctx.source.player.uuid) : null, name: ctx.source.player ? String(ctx.source.player.username) : 'server' }
        let job = wnSurveyRunning(t.key, 'approval')
        let cached = (wnMem().proposalCaches || {})[t.key]
        if (job) { job.confirmBy = by; ctx.source.sendSuccess(Text.gold('[Star Ward] The survey is still running; the site is confirmed as soon as it passes.'), false); return 1 }
        if (!cached || t.target.survey.status !== 'approved') {
          if (t.target.survey && ['rejected', 'incomplete'].indexOf(t.target.survey.status) >= 0 && cached) { ctx.source.sendFailure(Text.red('The survey did not approve this site (/winterbound night site for the reasons). Survey again after a change, or try another arena size.')); return 0 }
          wnQueueSurvey(server, n, t.target, 'approval', ctx.source.player, by)
          wnSave(server, n)
          ctx.source.sendSuccess(Text.gold('[Star Ward] Surveying the site; it is confirmed as soon as the survey passes.'), false)
          return 1
        }
        let r = wnConfirmNow(server, n, t.key, by.name)
        wnSave(server, n)
        ctx.source.sendSuccess(Text.gold({ confirmed: `[Star Ward] Site confirmed (${n.site ? n.site.arena.title : ''} arena). Build your fortress and place stations within ${n.site ? n.site.arena.inner : ''} blocks: infirmary, workshop, mess hall and ward lanterns.`, duplicate: 'Already confirmed.', exists: 'A site is already confirmed; release it first.', none: 'No proposed site: place a Star Ward first.', pending: 'The site has not been surveyed yet.', survey: 'The survey did not approve this site.' }[r] || r), false)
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
