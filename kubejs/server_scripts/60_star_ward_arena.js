// WinterBound: Star Ward arena survey, reachability map and spawn cache (0.10.0-beta.2, original).
// Definitions: global.WB_NIGHT.arena (60_longest_night_definitions.js). Used by 61_longest_night.js through
// global.wbArena. Design notes and tuning: docs/balance/star-ward-arena.md.
//
// The arena is a ring around the ward. Columns closer than the inner radius are the players' fortress and are never
// surveyed for arrivals; every column whose centre lies between the inner and outer radius is one arrival column.
// A survey (1) finds each column's walkable surface from collision shapes, fluids and a short hazard list, (2) runs
// one reverse breadth-first search from the fortress line outward, so a single pass tells which surface positions a
// walking monster could leave and reach the fortress (instead of one path search per position), and (3) groups the
// reachable surface positions by directional sector into a spawn cache. Work is split into steps that a tick
// scheduler runs under a shared time budget; nothing here loads or generates chunks.
//
// Pure logic (no Minecraft access) comes first and is exercised by tools/Test-StarWardArena.mjs with synthetic
// terrain. The world binding (block reader, scheduler, persistence) follows.

// ---- Pure logic -----------------------------------------------------------------------------------------------
// Cell kinds. OPEN: no collision. SOLID: a floor (collision top above half a block, up to one block). PARTIAL: a low
// collision shape (snow layers, carpets, bottom slabs): a monster stands in it. WATER: swimmable, never an arrival.
// HAZARD: lava, fire, magma, powder snow and similar: never entered. NOFLOOR: blocks movement and cannot be walked on
// (leaves, fences and walls taller than one block). UNLOADED: the chunk is not loaded; never assumed walkable.
const WA_OPEN = 0, WA_SOLID = 1, WA_PARTIAL = 2, WA_WATER = 3, WA_HAZARD = 4, WA_NOFLOOR = 5, WA_UNLOADED = 6
const WA_SECTOR_NAMES = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE']
const WA_REASONS = ['unloaded', 'water', 'hazard', 'obstructed', 'range', 'nosurface']

const waPreset = (D, name) => {
  let A = D.arena
  let key = A.presets[name] ? name : A.defaultPreset
  let p = A.presets[key]
  return { preset: key, title: p.title, inner: p.inner, outer: p.outer }
}
// The arena stored with a site; a site without one (0.9.1 to 0.10.0-beta.1) is treated as Standard.
const waArenaOf = (D, site) => site && site.arena && site.arena.outer > 0 ? site.arena : waPreset(D, D.arena.defaultPreset)
const waSectorName = (D, s) => D.arena.sectors === 8 ? WA_SECTOR_NAMES[s] : String(s + 1)
// Sector of a horizontal offset; sector 0 is centred on east (+x), counting clockwise as seen from above (+z is south).
// KubeJS's Rhino build has no Math.PI or Math.E (both undefined; owner playtest 2, 2026-12-20): use this constant.
const WA_PI = 3.141592653589793
const waSector = (dx, dz, sectors) => {
  let w = 2 * WA_PI / sectors
  let a = Math.atan2(dz, dx)
  if (a < 0) a += 2 * WA_PI
  return Math.floor((a + w / 2) / w) % sectors
}
// Relative position key (offsets from the ward, |dx|,|dz|,|dy| < 256).
const waKey = (dx, dy, dz) => ((dx + 256) * 512 + (dz + 256)) * 512 + (dy + 256)
const waColKey = (dx, dz) => (dx + 256) * 512 + (dz + 256)
// Packed spawn position for persistence: same layout as waKey, decoded by waUnpack.
const waUnpack = k => ({ dy: (k % 512) - 256, dz: (Math.floor(k / 512) % 512) - 256, dx: Math.floor(k / 262144) - 256 })

// Every arrival column of an arena, ordered by chunk so a survey touches one chunk at a time.
const waColumns = (D, site, arena) => {
  let out = []
  let R = arena.outer, r = arena.inner
  for (let dx = -R; dx <= R; dx++) for (let dz = -R; dz <= R; dz++) {
    let d = Math.hypot(dx, dz)
    if (d <= r || d > R) continue
    out.push({ dx: dx, dz: dz, d: d, s: waSector(dx, dz, D.arena.sectors), cx: (site.x + dx) >> 4, cz: (site.z + dz) >> 4 })
  }
  out.sort((a, b) => a.cx - b.cx || a.cz - b.cz || a.dx - b.dx || a.dz - b.dz)
  return out
}

// A survey job. kind 'approval' (site proposal or confirmation) or 'siege' (event preparation: refreshes the spawn cache
// for an approved site and never rejects it). The reader supplies loaded(cx, cz), cell(x, y, z) and optionally
// top(x, z): the first block above the highest motion-blocking, non-leaf block, as the MOTION_BLOCKING_NO_LEAVES
// heightmap gives it.
const waNewJob = (D, opts) => {
  let arena = opts.arena
  let cols = waColumns(D, opts.site, arena)
  let index = {}
  cols.forEach((c, i) => { index[waColKey(c.dx, c.dz)] = i })
  let S = D.arena.survey
  return {
    id: opts.id, kind: opts.kind || 'approval', key: opts.key || null, owner: opts.owner || null, ownerName: opts.ownerName || null,
    site: { dim: opts.site.dim, x: Math.floor(opts.site.x), y: Math.floor(opts.site.y), z: Math.floor(opts.site.z) }, arena: arena,
    confirmBy: opts.confirmBy || null, phase: 'columns', cols: cols, index: index, ci: 0,
    surface: new Array(cols.length), reason: new Array(cols.length), reach: new Array(cols.length),
    queue: [], head: 0, seen: {}, cells: {}, chunks: {},
    clear: Math.max(1, Math.ceil(S.mobHeight)), up: S.up, down: S.down, depth: S.surfaceDepth, maxDrop: S.maxDrop, swim: S.swimWater !== false, maxNodes: S.maxNodes,
    reads: 0, nodes: 0, capped: false, ticks: 0, ms: 0, maxTickMs: 0, columnsMs: 0, routeMs: 0, created: opts.now || 0, done: false, cancelled: null, result: null
  }
}

// Cached cell read through the reader; unloaded chunks are checked once per chunk and never read.
const waCell = (job, reader, dx, dy, dz) => {
  let k = waKey(dx, dy, dz)
  let v = job.cells[k]
  if (v !== undefined) return v
  let x = job.site.x + dx, z = job.site.z + dz
  let ck = ((x >> 4) + 4096) * 8192 + ((z >> 4) + 4096)
  let ok = job.chunks[ck]
  if (ok === undefined) { ok = !!reader.loaded(x >> 4, z >> 4); job.chunks[ck] = ok }
  if (!ok) v = WA_UNLOADED
  else { v = reader.cell(x, job.site.y + dy, z); job.reads++ }
  job.cells[k] = v
  return v
}
// 1: a monster can stand here (feet cell); 2: it can swim here (water with air or water above); 0: neither.
const waPassable = (job, reader, dx, dy, dz) => {
  if (dy > job.up || dy < -job.down) return 0
  let f = waCell(job, reader, dx, dy, dz)
  if (f === WA_OPEN || f === WA_PARTIAL) {
    if (f === WA_OPEN && waCell(job, reader, dx, dy - 1, dz) !== WA_SOLID) return 0
    let head = job.clear - 1 + (f === WA_PARTIAL ? 1 : 0)
    for (let h = 1; h <= head; h++) if (waCell(job, reader, dx, dy + h, dz) !== WA_OPEN) return 0
    return 1
  }
  if (f === WA_WATER && job.swim) {
    let above = waCell(job, reader, dx, dy + 1, dz)
    return above === WA_OPEN || above === WA_WATER ? 2 : 0
  }
  return 0
}
const waSurfaceReason = (job, reader, c, top) => {
  let k = waCell(job, reader, c.dx, top - 1, c.dz)
  if (k === WA_WATER) return 'water'
  if (k === WA_HAZARD || waCell(job, reader, c.dx, top, c.dz) === WA_HAZARD) return 'hazard'
  if (k === WA_NOFLOOR || k === WA_SOLID || k === WA_PARTIAL) return 'obstructed'
  return 'nosurface'
}
// Find one column's arrival surface: the highest standing position within surfaceDepth of its top, inside the
// vertical window. Records a reason when there is none.
const waColumn = (job, reader, i) => {
  let c = job.cols[i]
  if (waCell(job, reader, c.dx, 0, c.dz) === WA_UNLOADED) { job.reason[i] = 'unloaded'; return }
  let x = job.site.x + c.dx, z = job.site.z + c.dz
  let top = reader.top ? reader.top(x, z) : null
  let hasTop = top !== null && top !== undefined && isFinite(top)
  let rtop = hasTop ? Math.floor(top) - job.site.y : job.up + 1
  if (rtop < -job.down) { job.reason[i] = 'range'; return }
  let start = Math.min(rtop, job.up)
  let stop = hasTop ? Math.max(-job.down, start - job.depth) : -job.down
  for (let dy = start; dy >= stop; dy--) {
    let p = waPassable(job, reader, c.dx, dy, c.dz)
    if (p === 1) { job.surface[i] = dy; return }
    if (p === 2) { job.reason[i] = 'water'; return }
  }
  job.reason[i] = hasTop && rtop > job.up + 1 ? 'range' : waSurfaceReason(job, reader, c, Math.min(rtop, job.up + 1))
}
const waPush = (job, dx, dy, dz) => {
  let k = waKey(dx, dy, dz)
  if (job.seen[k]) return
  job.seen[k] = 1
  job.queue.push(dx, dy, dz)
}
// Reverse search step: a node (a position a monster may stand or swim at, already known to reach the fortress line)
// adds every neighbouring position from which one forward move lands on it. Forward moves are four-directional: walk
// level, step up one block (needs jump room above the start), or step off an edge and fall up to maxDrop blocks
// (needs the target column open from the fall height down). Moves stay inside the arrival ring.
const WA_DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]]
const waExpand = (job, reader, ax, ay, az) => {
  for (let d = 0; d < 4; d++) {
    let bx = ax + WA_DIRS[d][0], bz = az + WA_DIRS[d][1]
    if (!job.inDomain(job, bx, bz)) continue
    if (waPassable(job, reader, bx, ay, bz)) waPush(job, bx, ay, bz)
    if (waPassable(job, reader, bx, ay - 1, bz) && waCell(job, reader, bx, ay - 1 + job.clear, bz) === WA_OPEN) waPush(job, bx, ay - 1, bz)
    for (let k = 1; k <= job.maxDrop; k++) {
      // The target column must be clear from its own head height up to the falling monster's head height.
      let h = ay + k + job.clear - 1
      let cell = waCell(job, reader, ax, h, az)
      if (cell !== WA_OPEN && cell !== WA_WATER) break
      if (waPassable(job, reader, bx, ay + k, bz)) waPush(job, bx, ay + k, bz)
    }
  }
}
const waRingDomain = (job, dx, dz) => job.index[waColKey(dx, dz)] !== undefined

// Advance a job by about `units` block reads. Returns true when the job has finished.
const waStep = (D, job, reader, units) => {
  if (job.done) return true
  let stopAt = job.reads + units
  if (job.phase === 'columns') {
    while (job.ci < job.cols.length && job.reads < stopAt) { waColumn(job, reader, job.ci); job.ci++ }
    if (job.ci < job.cols.length) return false
    // Seeds: surface positions on the first ring outside the fortress line. Walls inside the inner radius never
    // matter to the approval survey: arrival ground only has to lead to the fortress, not into it.
    job.inDomain = waRingDomain
    job.cols.forEach((c, i) => { if (job.surface[i] !== undefined && c.d <= job.arena.inner + 1.5) waPush(job, c.dx, job.surface[i], c.dz) })
    job.phase = 'route'
  }
  if (job.phase === 'route') {
    while (job.head < job.queue.length && job.reads < stopAt) {
      if (job.nodes >= job.maxNodes) { job.capped = true; job.head = job.queue.length; break }
      let ax = job.queue[job.head], ay = job.queue[job.head + 1], az = job.queue[job.head + 2]
      job.head += 3
      job.nodes++
      let i = job.index[waColKey(ax, az)]
      if (i !== undefined && job.surface[i] === ay) job.reach[i] = true
      waExpand(job, reader, ax, ay, az)
    }
    if (job.head < job.queue.length) return false
    job.result = waSummarize(D, job)
    job.done = true
    job.queue = []; job.seen = {}; job.cells = {}
  }
  return job.done
}
// Progress in [0, 1]: columns first (60 %), then the reachability pass (estimated by surface columns found).
const waProgress = job => {
  if (job.done) return 1
  if (job.phase === 'columns') return 0.6 * job.ci / Math.max(1, job.cols.length)
  let est = 0
  for (let i = 0; i < job.surface.length; i++) if (job.surface[i] !== undefined) est++
  return Math.min(0.99, 0.6 + 0.4 * (job.nodes / Math.max(1, est * 1.5)))
}

// Survey statistics and the approval verdict. All percentages are of every arrival column (the whole ring).
const waSummarize = (D, job) => {
  let S = D.arena.sectors
  let sectors = []
  for (let s = 0; s < S; s++) sectors.push({ total: 0, suitable: 0, reachable: 0 })
  let reasons = {}
  WA_REASONS.forEach(r => { reasons[r] = 0 })
  let suitable = 0, reachable = 0, unreachable = 0
  let positions = []
  job.cols.forEach((c, i) => {
    let sec = sectors[c.s]
    sec.total++
    if (job.surface[i] !== undefined) {
      suitable++; sec.suitable++
      if (job.reach[i]) { reachable++; sec.reachable++; positions.push(waKey(c.dx, job.surface[i], c.dz)) } else unreachable++
    } else reasons[job.reason[i] || 'nosurface']++
  })
  let summary = { kind: job.kind, preset: job.arena.preset, inner: job.arena.inner, outer: job.arena.outer, total: job.cols.length, suitable: suitable, reachable: reachable,
    unreachable: unreachable, reasons: reasons, sectors: sectors, capped: job.capped, nodes: job.nodes, reads: job.reads }
  let verdict = waEvaluate(D, summary)
  summary.status = verdict.status
  summary.failures = verdict.failures
  summary.validSectors = verdict.validSectors
  summary.sectorValid = verdict.sectorValid
  return { summary: summary, positions: positions }
}
const waEvaluate = (D, s) => {
  let A = D.arena.approval
  let total = Math.max(1, s.total)
  let sectorValid = s.sectors.map(sec => sec.total > 0 && sec.reachable >= A.sectorMinColumns && sec.reachable / sec.total >= A.sectorMinShare)
  let validSectors = sectorValid.filter(v => v).length
  let failures = []
  if (s.suitable / total <= A.minSuitable) failures.push('unsuitable')
  if (s.reachable / total <= A.minReachable) failures.push(s.suitable / total > A.minSuitable ? 'unreachable' : 'insufficient')
  if (validSectors < A.minSectors) failures.push('directions')
  if (s.reasons.range / total >= A.steepShare) failures.push('steep') // an explanation; never a rejection by itself
  if (s.reachable === 0 && s.suitable > 0) failures.push('routes')
  if (s.capped) failures.push('capped')
  let status = s.reasons.unloaded > 0 ? 'incomplete' : failures.filter(f => f !== 'steep').length ? 'rejected' : 'approved'
  if (status === 'incomplete' && !failures.length) failures.push('unloaded')
  else if (status === 'incomplete') failures.unshift('unloaded')
  return { status: status, failures: failures, validSectors: validSectors, sectorValid: sectorValid }
}

// Player-facing explanations for survey failures.
const WA_FAILURE_TEXT = {
  unloaded: 'Part of the ring was not loaded. Stand near the Star Ward (within view distance of the whole ring) and survey again.',
  unsuitable: 'Too much unsuitable terrain: water, lava, trees or blocked ground cover most of the arrival ring.',
  insufficient: 'Too few accessible arrival positions where a monster could walk toward the fortress.',
  unreachable: 'Enough ground, but too little of it has a walking route to the fortress line (cliffs, ravines or water cut it off).',
  directions: 'Too few directions: arrivals must be spread around at least the required number of sides of the ward.',
  steep: 'Much of the ring is excessively steep or far above or below the ward.',
  routes: 'No walking route reaches the fortress line from any arrival ground.',
  capped: 'The survey reached its size limit before finishing; ask the host to raise arena.survey.maxNodes.'
}

// Spawn cache: reachable arrival positions grouped by sector (and, through their coordinates, by chunk).
const waCacheFrom = (D, siteKey, site, summary, positions, now) => {
  let sectors = []
  for (let s = 0; s < D.arena.sectors; s++) sectors.push([])
  positions.forEach(k => { let p = waUnpack(k); sectors[waSector(p.dx, p.dz, D.arena.sectors)].push(k) })
  return { schema: 1, site: siteKey, dim: site.dim, x: site.x, y: site.y, z: site.z, preset: summary.preset, inner: summary.inner, outer: summary.outer,
    sectors: sectors, initial: positions.length, invalid: 0, made: now || 0, kind: summary.kind, summary: summary, crowd: {}, bad: {} }
}
const waCacheSize = cache => { let n = 0; if (cache) cache.sectors.forEach(l => { n += l.length }); return n }
const waCacheValid = (cache, siteKey, site) => !!cache && cache.site === siteKey && cache.dim === site.dim && cache.x === site.x && cache.y === site.y && cache.z === site.z &&
  !!site.arena && cache.inner === site.arena.inner && cache.outer === site.arena.outer
const waCacheEncode = cache => ({ schema: 1, site: cache.site, dim: cache.dim, x: cache.x, y: cache.y, z: cache.z, preset: cache.preset, inner: cache.inner, outer: cache.outer,
  initial: cache.initial, invalid: cache.invalid, made: cache.made, kind: cache.kind, summary: cache.summary, sectors: cache.sectors.map(l => l.join(',')) })
const waCacheDecode = (D, raw) => {
  if (!raw || raw.schema !== 1 || !Array.isArray(raw.sectors) || raw.sectors.length !== D.arena.sectors) return null
  let sectors = raw.sectors.map(t => String(t || '').length ? String(t).split(',').map(Number).filter(v => isFinite(v) && v > 0) : [])
  return { schema: 1, site: raw.site, dim: raw.dim, x: raw.x, y: raw.y, z: raw.z, preset: raw.preset, inner: raw.inner, outer: raw.outer, sectors: sectors,
    initial: raw.initial || 0, invalid: raw.invalid || 0, made: raw.made || 0, kind: raw.kind, summary: raw.summary || null, crowd: {}, bad: {} }
}

// Directions for a wave: the count rises with progress through the night; the sectors are chosen at random among
// those that still have arrival ground. Stored with the night so a resumed wave keeps its directions.
const waWavePlan = (D, cache, wave, waves, rnd) => {
  let P = D.arena.spawn
  let progress = waves > 1 ? (wave - 1) / (waves - 1) : 1
  let count = 1
  P.directions.forEach(e => { if (progress >= e[0]) count = e[1] })
  let open = []
  cache.sectors.forEach((l, s) => { if (l.length) open.push(s) })
  let chosen = []
  while (chosen.length < Math.min(count, open.length)) {
    let s = open[Math.floor(rnd() * open.length)]
    if (chosen.indexOf(s) < 0) chosen.push(s)
  }
  chosen.sort((a, b) => a - b)
  return { wave: wave, sectors: chosen, share: chosen.length >= open.length ? 1 : P.primaryShare }
}
// Choose one arrival position. validate(packed) returns 'ok' or a reason; 'blocked' removes the position from the
// cache (the ground changed), any other reason (crowded, player, unloaded) only skips it this time.
const waPickSpawn = (D, cache, plan, rnd, validate) => {
  let P = D.arena.spawn
  let out = { pos: null, tries: 0, rejects: {} }
  for (let t = 0; t < P.attempts; t++) {
    let open = []
    cache.sectors.forEach((l, s) => { if (l.length) open.push(s) })
    if (!open.length) break
    let primary = plan && plan.sectors ? plan.sectors.filter(s => cache.sectors[s].length) : []
    let s = primary.length && rnd() < (plan.share || 0) ? primary[Math.floor(rnd() * primary.length)] : open[Math.floor(rnd() * open.length)]
    let list = cache.sectors[s]
    let i = Math.floor(rnd() * list.length)
    let k = list[i]
    out.tries++
    let r = validate(k)
    if (r === 'ok') { out.pos = k; out.sector = s; return out }
    out.rejects[r] = (out.rejects[r] || 0) + 1
    if (r === 'blocked') {
      list[i] = list[list.length - 1]
      list.pop()
      cache.invalid++
      let p = waUnpack(k)
      let ck = ((cache.x + p.dx) >> 4) + ',' + ((cache.z + p.dz) >> 4)
      cache.bad[ck] = (cache.bad[ck] || 0) + 1
    }
  }
  return out
}
// Patch key for the crowding rule (2x2 columns).
const waPatch = k => { let p = waUnpack(k); return (p.dx >> 1) + ',' + (p.dz >> 1) }

// During a night: can a monster at the fortress line walk to the ward? Reverse search from the ward outward over the
// fortress area only (radius inner + 2), done when it reaches a position outside the inner radius.
const waNewWardJob = (D, site, arena, opts) => {
  let job = waNewJob(D, { id: opts.id, kind: 'ward', site: site, arena: { preset: arena.preset, title: arena.title, inner: 0, outer: 0 }, now: opts.now })
  job.arena = arena
  job.cols = []; job.index = {}
  job.maxNodes = D.arena.wardRoute.maxNodes
  job.phase = 'ward'
  job.inDomain = (j, dx, dz) => Math.hypot(dx, dz) <= arena.inner + 2
  job.found = false
  let g = D.breachRadius + 1.5
  job.seeds = []
  for (let dx = -Math.ceil(g); dx <= Math.ceil(g); dx++) for (let dz = -Math.ceil(g); dz <= Math.ceil(g); dz++) {
    if (Math.hypot(dx, dz) > g) continue
    for (let dy = -3; dy <= 3; dy++) job.seeds.push([dx, dy, dz])
  }
  job.si = 0
  return job
}
const waStepWard = (D, job, reader, units) => {
  if (job.done) return true
  let stopAt = job.reads + units
  while (job.si < job.seeds.length && job.reads < stopAt) {
    let s = job.seeds[job.si++]
    if (waPassable(job, reader, s[0], s[1], s[2])) waPush(job, s[0], s[1], s[2])
  }
  if (job.si < job.seeds.length) return false
  while (job.head < job.queue.length && job.reads < stopAt) {
    if (job.nodes >= job.maxNodes) { job.capped = true; break }
    let ax = job.queue[job.head], ay = job.queue[job.head + 1], az = job.queue[job.head + 2]
    job.head += 3
    job.nodes++
    if (Math.hypot(ax, az) > job.arena.inner) { job.found = true; break }
    waExpand(job, reader, ax, ay, az)
  }
  if (!job.found && !job.capped && job.head < job.queue.length) return false
  // A capped search proves nothing: never punish the players for the bound.
  job.result = { open: job.found || job.capped, capped: job.capped, nodes: job.nodes, reads: job.reads }
  job.done = true
  job.queue = []; job.seen = {}; job.cells = {}
  return true
}

// Arena definition checks (also run by wnValidate and the tests).
const waValidate = D => {
  let errors = []
  let A = D && D.arena
  if (!A || !A.presets || !A.presets[A.defaultPreset]) return ['arena: missing presets or default']
  Object.keys(A.presets).forEach(k => {
    let p = A.presets[k]
    if (!(Number.isInteger(p.inner) && Number.isInteger(p.outer) && p.inner >= 8 && p.outer <= 96 && p.outer - p.inner >= 8)) errors.push(`arena ${k}: inner >= 8, outer <= 96, ring >= 8 wide`)
    if (!(D.breachRadius < p.inner)) errors.push(`arena ${k}: breach radius must be inside the fortress`)
  })
  let a = A.approval, s = A.survey, p = A.spawn
  let frac = v => typeof v === 'number' && v >= 0 && v <= 1
  if (!(Number.isInteger(A.sectors) && A.sectors >= 4 && A.sectors <= 16)) errors.push('arena: 4-16 sectors')
  if (!(a && frac(a.minSuitable) && frac(a.minReachable) && frac(a.sectorMinShare) && frac(a.steepShare) && Number.isInteger(a.minSectors) && a.minSectors >= 1 && a.minSectors <= A.sectors && a.sectorMinColumns >= 0)) errors.push('arena: invalid approval thresholds')
  if (!(s && s.up >= 4 && s.up <= 64 && s.down >= 4 && s.down <= 64 && s.surfaceDepth >= 1 && s.surfaceDepth <= 32 && s.mobHeight > 0 && s.mobHeight <= 3 && s.maxDrop >= 0 && s.maxDrop <= 4 &&
    s.maxNodes >= 1000 && s.maxNodes <= 2000000 && s.budgetMs > 0 && s.budgetMs <= 20 && s.maxReadsPerTick >= 100 && s.maxJobs >= 1 && s.maxJobs <= 16 && s.maxProposals >= 1 && s.timeoutTicks >= 200)) errors.push('arena: invalid survey limits')
  if (!(p && p.attempts >= 1 && p.attempts <= 64 && p.crowdSeconds >= 0 && p.minPlayerDistance >= 0 && frac(p.primaryShare) && Array.isArray(p.directions) && p.directions.length &&
    p.directions[0][0] === 0 && p.directions.every((e, i, l) => frac(e[0]) && Number.isInteger(e[1]) && e[1] >= 1 && e[1] <= A.sectors && (i === 0 || (e[0] > l[i - 1][0] && e[1] >= l[i - 1][1]))) &&
    p.stallSeconds >= 5 && frac(p.resurveyBelow) && p.recheckAfter >= 1)) errors.push('arena: invalid spawn rules')
  if (!(A.wardRoute && A.wardRoute.maxNodes >= 1000)) errors.push('arena: invalid ward route bound')
  if (!(Array.isArray(A.hazardTags) && Array.isArray(A.hazardBlocks) && Array.isArray(A.noFloorTags))) errors.push('arena: hazard lists missing')
  return errors
}

// ---- World binding ---------------------------------------------------------------------------------------------
// Survey jobs run on the server thread from the tick handler below, under arena.survey.budgetMs per tick shared by
// every job. Mutable state lives on global (see 61_longest_night.js: KubeJS may load scripts twice). Completion is
// reported through global.wbArenaHooks.done(server, job), set by 61_longest_night.js.
global.wbArenaMem = { jobs: [], seq: 0, finished: {}, clock: null, stats: { ticks: 0, ms: 0, maxMs: 0 } }
const waMem = () => global.wbArenaMem || (global.wbArenaMem = { jobs: [], seq: 0, finished: {}, clock: null, stats: { ticks: 0, ms: 0, maxMs: 0 } })
const WA_BLOCKPOS = Java.loadClass('net.minecraft.core.BlockPos')
let waHeightType = null
try { waHeightType = Java.loadClass('net.minecraft.world.level.levelgen.Heightmap$Types').MOTION_BLOCKING_NO_LEAVES } catch (e) { waHeightType = null }
let waRegistry = null
let waFluidRegistry = null
try { let BR = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries'); waRegistry = BR.BLOCK; waFluidRegistry = BR.FLUID } catch (e) { waRegistry = null }
// Clock in milliseconds: Minecraft's nanosecond clock when Rhino can reach it, otherwise Date.now().
const waClock = () => {
  let m = waMem()
  if (m.clock === null) {
    m.clock = 'date'
    try { let U = Java.loadClass('net.minecraft.Util'); if (Number(U.getNanos()) > 0) m.clock = U } catch (e) { m.clock = 'date' }
  }
  return m.clock === 'date' ? Date.now() : Number(m.clock.getNanos()) / 1e6
}
// Tag membership as sets of registry ids, read from the registry's bound tags (Registry.getTagOrEmpty).
// beta.2 playtest: FluidState.is(TagKey) and BlockState.is(TagKey) are overloaded, and KubeJS type wrappers make
// Rhino's choice between is(TagKey) and is(Fluid)/is(Block) ambiguous ("The choice of Java method ... is ambiguous"),
// which stopped every survey on its first fluid check. No overloaded is() call is used here; ids are compared instead.
// An empty set is not memoised (tags may not be bound yet), so it is read again next time.
const waTagSets = {}
const waTagSet = (kind, tag) => {
  let key = kind + '|' + tag
  let memo = waTagSets[key]
  if (memo) return memo
  let set = {}
  let count = 0
  try {
    let TagKey = Java.loadClass('net.minecraft.tags.TagKey')
    let Registries = Java.loadClass('net.minecraft.core.registries.Registries')
    let RL = Java.loadClass('net.minecraft.resources.ResourceLocation')
    let reg = kind === 'fluid' ? waFluidRegistry : waRegistry
    let it = reg.getTagOrEmpty(TagKey.create(kind === 'fluid' ? Registries.FLUID : Registries.BLOCK, new RL(tag))).iterator()
    while (it.hasNext()) { let h = it.next(); set[String(reg.getKey(h.value()))] = true; count++ }
  } catch (e) { console.warn('[WinterBound arena] tag ' + kind + ' ' + tag + ' unavailable: ' + e) }
  if (count > 0) waTagSets[key] = set
  return set
}
const waInTag = (kind, tag, id) => !!waTagSet(kind, tag)[id]
const waFluidId = fluid => { try { return String(waFluidRegistry.getKey(fluid.getType())) } catch (e) { return 'unknown' } }
// Per block type (by registry id): hazard and no-floor flags, resolved once from tags and the hazard list.
const waTypeMemo = {}
const waBlockType = (D, st) => {
  let block = st.getBlock()
  let id = ''
  try { id = waRegistry ? String(waRegistry.getKey(block)) : '' } catch (e) { id = '' }
  if (!id) id = String(block.getDescriptionId())
  let t = waTypeMemo[id]
  if (t) return t
  let A = D.arena
  let tagged = tags => tags.some(tag => waInTag('block', tag, id))
  t = { hazard: A.hazardBlocks.indexOf(id) >= 0 || tagged(A.hazardTags), nofloor: tagged(A.noFloorTags), id: id }
  waTypeMemo[id] = t
  return t
}
// Classify one cell. Snow layers: collision height (layers - 1) / 8, so 1 layer is open, 2-4 partial (a mob walks
// over them), 5-8 a full floor; snow blocks, ice, packed and blue ice are solid floor; powder snow is a hazard.
// A frozen lake is ice (solid) over water, so its top is ordinary arrival ground.
const waClassify = (D, level, x, y, z) => {
  let pos = new WA_BLOCKPOS(x, y, z)
  let st = level.getBlockState(pos)
  let fluid = st.getFluidState()
  let fid = fluid.isEmpty() ? '' : waFluidId(fluid)
  if (fid && waInTag('fluid', 'minecraft:lava', fid)) return WA_HAZARD
  if (st.isAir()) return WA_OPEN
  let type = waBlockType(D, st)
  if (type.hazard) return WA_HAZARD
  let shape = st.getCollisionShape(level, pos)
  if (shape.isEmpty()) return !fid ? WA_OPEN : waInTag('fluid', 'minecraft:water', fid) ? WA_WATER : WA_HAZARD
  if (type.nofloor) return WA_NOFLOOR
  let top = 1
  try { top = Number(shape.bounds().maxY) } catch (e) { top = 1 }
  if (top > 1.01) return WA_NOFLOOR
  return top <= 0.5 ? WA_PARTIAL : WA_SOLID
}
// One unreadable block never stops a survey: it counts as no floor, is tallied on the job (stats) and logged once.
// The scheduler stops a survey only when many cells fail, which means a script fault rather than odd terrain.
const waReader = (D, level, stats) => ({
  loaded: (cx, cz) => !!level.hasChunk(cx, cz),
  top: waHeightType ? (x, z) => Number(level.getHeight(waHeightType, x, z)) : null,
  cell: (x, y, z) => {
    try { return waClassify(D, level, x, y, z) } catch (e) {
      if (stats) { stats.cellErrors = (stats.cellErrors || 0) + 1; if (!stats.cellError) { stats.cellError = String(e); console.error('[WinterBound arena] block at ' + x + ' ' + y + ' ' + z + ' unreadable: ' + e) } }
      return WA_NOFLOOR
    }
  }
})
// Player-facing text for a stopped survey (the technical reason stays in the log and the debug command).
const waStopText = reason => {
  let r = String(reason || '')
  if (r.indexOf('error') === 0) return 'an internal script error stopped it (not a problem with your site). Please report it with logs/latest.log; search for [WinterBound arena]'
  if (r === 'timeout') return 'it ran out of time, usually because the server was very busy. Try again'
  if (r === 'dimension unavailable') return 'its dimension is not loaded'
  if (r === 'removed' || r === 'cancelled') return 'it was cancelled'
  return r
}
const WA_MAX_CELL_ERRORS = 64

// Queue a job. A new job with the same key (one site) replaces the older one, so a re-survey never runs twice.
const waQueue = (job) => {
  let m = waMem()
  m.jobs = m.jobs.filter(j => !(job.key && j.key === job.key && j.kind === job.kind))
  m.jobs.push(job)
  return job
}
const waFindJob = (key, kind) => waMem().jobs.filter(j => j.key === key && (!kind || j.kind === kind))[0] || null
const waCancel = (key, why) => { waMem().jobs.forEach(j => { if (j.key === key) j.cancelled = why || 'cancelled' }) }

// The scheduler: at most maxJobs jobs advance each tick, round-robin, in slices of 64 reads until the shared budget
// (or the read bound) is spent. Finished, cancelled and timed-out jobs are handed to the hooks and dropped.
const waTick = server => {
  let m = waMem()
  if (!m.jobs.length) return
  let D = global.WB_NIGHT
  let S = D.arena.survey
  let t0 = waClock()
  let tick = Number(server.tickCount)
  let active = m.jobs.slice(0, S.maxJobs)
  active.forEach(j => { j.ticks++; if (!j.started) j.started = tick })
  let spent = 0
  let progress = true
  while (progress && waClock() - t0 < S.budgetMs && spent < S.maxReadsPerTick) {
    progress = false
    for (let i = 0; i < active.length; i++) {
      let job = active[i]
      if (job.done || job.cancelled) continue
      let level = server.getLevel(job.site.dim)
      if (!level) { job.cancelled = 'dimension unavailable'; continue }
      let before = job.reads
      let j0 = waClock()
      try {
        if (job.kind === 'ward') waStepWard(D, job, waReader(D, level, job), 64)
        else waStep(D, job, waReader(D, level, job), 64)
        if (job.cellErrors > WA_MAX_CELL_ERRORS) { job.cancelled = 'error: ' + job.cellErrors + ' unreadable blocks (' + job.cellError + ')'; console.error('[WinterBound arena] survey ' + job.id + ' stopped: ' + job.cancelled) }
      } catch (err) { job.cancelled = 'error: ' + err; console.error('[WinterBound arena] survey ' + job.id + ' failed: ' + err) }
      let dt = waClock() - j0
      job.ms += dt
      if (job.phase === 'columns') job.columnsMs += dt; else job.routeMs += dt
      spent += job.reads - before
      progress = progress || !job.done
      if (waClock() - t0 >= S.budgetMs || spent >= S.maxReadsPerTick) break
    }
  }
  let total = waClock() - t0
  m.stats.ticks++; m.stats.ms += total; m.stats.maxMs = Math.max(m.stats.maxMs, total)
  active.forEach(j => { j.maxTickMs = Math.max(j.maxTickMs, total); if (!j.done && !j.cancelled && tick - j.started > S.timeoutTicks) j.cancelled = 'timeout' })
  let finished = m.jobs.filter(j => j.done || j.cancelled)
  if (!finished.length) return
  m.jobs = m.jobs.filter(j => !(j.done || j.cancelled))
  finished.forEach(j => {
    j.finishedTick = tick
    m.finished[j.key || j.id] = { id: j.id, kind: j.kind, key: j.key, ms: j.ms, columnsMs: j.columnsMs, routeMs: j.routeMs, ticks: j.ticks, maxTickMs: j.maxTickMs, reads: j.reads, nodes: j.nodes,
      cancelled: j.cancelled, cellErrors: j.cellErrors || 0, summary: j.result && j.result.summary ? j.result.summary : null, open: j.result ? j.result.open : null, at: tick }
    if (j.kind !== 'ward') console.info(`[WinterBound arena] ${j.kind} survey ${j.id} ${j.cancelled ? 'stopped (' + j.cancelled + ')' : 'finished'}: ${j.cols.length} columns, ${j.reads} reads, ${j.nodes} nodes, ${j.ms.toFixed(1)} ms over ${j.ticks} ticks (max ${j.maxTickMs.toFixed(2)} ms/tick)${j.cellErrors ? ', ' + j.cellErrors + ' unreadable blocks' : ''}` +
      (j.result && j.result.summary ? `, status ${j.result.summary.status}, suitable ${j.result.summary.suitable}, reachable ${j.result.summary.reachable}, sectors ${j.result.summary.validSectors}/${D.arena.sectors}` : ''))
    try { if (global.wbArenaHooks && global.wbArenaHooks.done) global.wbArenaHooks.done(server, j) } catch (err) { console.error('[WinterBound arena] survey hook failed: ' + err) }
  })
}
ServerEvents.tick(event => {
  if (!waMem().jobs.length) return
  try { waTick(event.server) } catch (e) { console.error('[WinterBound arena] scheduler error: ' + e) }
})

// Synchronous ward-route check, used once when a night starts (bounded by wardRoute.maxNodes).
const waWardRouteNow = (server, site, arena) => {
  let D = global.WB_NIGHT
  let level = server.getLevel(site.dim)
  if (!level) return { open: true, nodes: 0 }
  let job = waNewWardJob(D, site, arena, { id: 'ward-now', now: 0 })
  let reader = waReader(D, level, job)
  let guard = 0
  while (!waStepWard(D, job, reader, 100000) && guard++ < 1000) { /* bounded */ }
  return job.result || { open: true, nodes: job.nodes }
}
// Revalidate one cached arrival position against the live world right before a monster is placed there.
const waSpawnCheck = (D, level, cache, k, players, now) => {
  let p = waUnpack(k)
  let d = Math.hypot(p.dx, p.dz)
  if (d <= cache.inner || d > cache.outer) return 'blocked'
  let x = cache.x + p.dx, y = cache.y + p.dy, z = cache.z + p.dz
  if (!level.hasChunk(x >> 4, z >> 4)) return 'unloaded'
  let patch = waPatch(k)
  if (cache.crowd[patch] && now - cache.crowd[patch] < D.arena.spawn.crowdSeconds * 20) return 'crowded'
  let near = D.arena.spawn.minPlayerDistance
  if (near > 0 && players.some(pl => Math.hypot(pl.x - x - 0.5, pl.y - y, pl.z - z - 0.5) < near)) return 'player'
  let job = { site: { x: cache.x, y: cache.y, z: cache.z }, cells: {}, chunks: {}, reads: 0, up: 999, down: 999, swim: false, clear: Math.max(1, Math.ceil(D.arena.survey.mobHeight)) }
  return waPassable(job, waReader(D, level), p.dx, p.dy, p.dz) === 1 ? 'ok' : 'blocked'
}
// Recheck every cached position of one chunk (after repeated invalid picks there). Bounded: one chunk is at most 256
// columns, a handful of reads each.
const waRecheckChunk = (D, level, cache, ck) => {
  let removed = 0
  cache.sectors.forEach(list => {
    for (let i = list.length - 1; i >= 0; i--) {
      let p = waUnpack(list[i])
      if ((((cache.x + p.dx) >> 4) + ',' + ((cache.z + p.dz) >> 4)) !== ck) continue
      let job = { site: { x: cache.x, y: cache.y, z: cache.z }, cells: {}, chunks: {}, reads: 0, up: 999, down: 999, swim: false, clear: Math.max(1, Math.ceil(D.arena.survey.mobHeight)) }
      if (!level.hasChunk((cache.x + p.dx) >> 4, (cache.z + p.dz) >> 4)) continue
      if (waPassable(job, waReader(D, level), p.dx, p.dy, p.dz) !== 1) { list[i] = list[list.length - 1]; list.pop(); removed++; cache.invalid++ }
    }
  })
  cache.bad[ck] = 0
  return removed
}

global.wbArena = {
  preset: waPreset, arenaOf: waArenaOf, sector: waSector, sectorName: waSectorName, columns: waColumns, newJob: waNewJob, newWardJob: waNewWardJob,
  step: waStep, stepWard: waStepWard, progress: waProgress, evaluate: waEvaluate, cacheFrom: waCacheFrom, cacheSize: waCacheSize, cacheValid: waCacheValid,
  encode: waCacheEncode, decode: waCacheDecode, wavePlan: waWavePlan, pick: waPickSpawn, unpack: waUnpack, key: waKey, patch: waPatch, validate: waValidate,
  failureText: WA_FAILURE_TEXT, reasons: WA_REASONS, mem: waMem, queue: waQueue, findJob: waFindJob, cancel: waCancel, tick: waTick, wardRouteNow: waWardRouteNow,
  spawnCheck: waSpawnCheck, recheckChunk: waRecheckChunk, reader: waReader, classify: waClassify, inTag: waInTag, tagSet: waTagSet, stopText: waStopText,
  kinds: { OPEN: WA_OPEN, SOLID: WA_SOLID, PARTIAL: WA_PARTIAL, WATER: WA_WATER, HAZARD: WA_HAZARD, NOFLOOR: WA_NOFLOOR, UNLOADED: WA_UNLOADED }
}
