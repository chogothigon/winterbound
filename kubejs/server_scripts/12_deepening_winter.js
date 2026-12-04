// The Deepening Winter (RC2). A bounded Overworld offset to the outdoor (ambient) temperature that follows the
// world's active play time, applied through Cold Sweat 2.4.5's supported KubeJS temperature-modifier API.
//
// - The offset is one Cold Sweat "world" modifier placed directly after the biome temperature, before shade,
//   elevation, caves, seasons and block heat. Geography, day and night, depth, insulation and heat sources keep
//   working exactly as before; only the outdoor baseline moves. Snow and crops do not read Cold Sweat temperatures.
// - The clock counts seconds only while at least one real Survival or Adventure player is online. Sleeping, /time,
//   wall-clock time and an empty server do not move it. It is saved in the world's KubeJS data.
// - Hosts tune it in config/winterbound/deepening-winter.json (curve, relief after the Northern Star, messages).
// - Disposable laboratory worlds (scoreboard objective wb_dev) can preview any stage with
//   /winterbound climate lab <hours> without touching the real clock.

const WDW_KEY = 'winterbound_climate'
const WDW_DEFAULT = {
  enabled: true,
  // [active hours, offset in °C]; linear between points, flat after the last one.
  curve: [[0, 4], [1, 4], [3, 2], [6, 0], [12, -3], [20, -6], [30, -9], [40, -12]],
  // Once the Northern Star is restored, the coldest offset eases by this many °C, for good. Winter stays.
  starReliefC: 3,
  // Existing worlds that predate the clock start here (hours). 6 is the neutral RC1 temperature.
  migrationStartHours: 6,
  // Extra °C for a player in the Overworld with a roof overhead and a wall on all four sides within a few blocks
  // (walls keep the wind off). Measured in RC2 so a closed starter cabin with a campfire is a recovery point
  // early on, while an exposed campfire stays temporary relief. 0 turns it off.
  shelterBonusC: 3,
  journal: true
}
const WDW_JOURNAL = [
  { h: 3, text: 'The wind has turned. Old hands say the cold deepens every year the Longest Night draws closer.' },
  { h: 6, text: 'Frost reaches further each night now. The warm spell that greeted you is over.' },
  { h: 12, text: 'Breath freezes on scarves before noon. Lined clothes and a heated home are no longer a comfort but a need.' },
  { h: 20, text: 'The rivers groan under thick ice. Travellers speak of the Longest Night in low voices.' },
  { h: 30, text: 'Even the spruce crack in the cold. Whatever is coming, it is near.' },
  { h: 40, text: 'This is the deep of the winter. It will not grow colder than this.' }
]

// ---- Pure logic (tested by tools/Test-DeepeningWinter.mjs) ---------------------------------------------
const wdwValidate = raw => {
  let errors = []
  let cfg = JSON.parse(JSON.stringify(WDW_DEFAULT))
  if (raw == null) return { config: cfg, errors: errors }
  if (typeof raw !== 'object') return { config: cfg, errors: ['config is not an object'] }
  if ('enabled' in raw) { if (typeof raw.enabled === 'boolean') cfg.enabled = raw.enabled; else errors.push('enabled must be true or false') }
  if ('journal' in raw) { if (typeof raw.journal === 'boolean') cfg.journal = raw.journal; else errors.push('journal must be true or false') }
  if ('curve' in raw) {
    let c = raw.curve
    let ok = Array.isArray(c) && c.length >= 1 && c.length <= 32 && c.every((p, i) => Array.isArray(p) && p.length === 2 &&
      typeof p[0] === 'number' && typeof p[1] === 'number' && isFinite(p[0]) && isFinite(p[1]) && p[0] >= 0 && p[0] <= 10000 &&
      p[1] >= -20 && p[1] <= 10 && (i === 0 || p[0] > c[i - 1][0]))
    if (ok) cfg.curve = c.map(p => [p[0], p[1]]); else errors.push('curve must be up to 32 [hours, °C] pairs with rising hours and offsets from -20 to 10')
  }
  if ('starReliefC' in raw) { let v = raw.starReliefC; if (typeof v === 'number' && v >= 0 && v <= 10) cfg.starReliefC = v; else errors.push('starReliefC must be 0 to 10') }
  if ('shelterBonusC' in raw) { let v = raw.shelterBonusC; if (typeof v === 'number' && v >= 0 && v <= 8) cfg.shelterBonusC = v; else errors.push('shelterBonusC must be 0 to 8') }
  if ('migrationStartHours' in raw) { let v = raw.migrationStartHours; if (typeof v === 'number' && v >= 0 && v <= 10000) cfg.migrationStartHours = v; else errors.push('migrationStartHours must be 0 to 10000') }
  return { config: cfg, errors: errors }
}
// Offset in °C after `hours` of active play.
const wdwOffset = (cfg, hours, starRestored) => {
  if (!cfg.enabled) return 0
  let c = cfg.curve
  let v = c[c.length - 1][1]
  if (hours <= c[0][0]) v = c[0][1]
  else for (let i = 1; i < c.length; i++) {
    if (hours <= c[i][0]) { let a = c[i - 1], b = c[i]; v = a[1] + (b[1] - a[1]) * (hours - a[0]) / (b[0] - a[0]); break }
  }
  if (starRestored && cfg.starReliefC > 0) {
    let coldest = Math.min.apply(null, c.map(p => p[1]))
    v = Math.max(v, coldest + cfg.starReliefC)
  }
  return Math.round(v * 100) / 100
}
// The journal stage reached at `hours` (index into WDW_JOURNAL, -1 for none).
const wdwStage = hours => { let s = -1; WDW_JOURNAL.forEach((j, i) => { if (hours >= j.h) s = i }); return s }
const wdwNewState = startHours => ({ v: 1, seconds: Math.round(startHours * 3600), announced: wdwStage(startHours), migrated: startHours > 0 })
const wdwDescribe = c => c > 0.05 ? `${c.toFixed(1)}°C milder than` : c < -0.05 ? `${(-c).toFixed(1)}°C colder than` : 'the same as'

// ---- Runtime state (kept on global: KubeJS loads server scripts twice when a world is created) ------------
const wdwMem = () => global.wbClimateMem || (global.wbClimateMem = { cfg: null, state: null, lastTick: -1, dirty: 0, star: false, starCheck: -1, offset: 0, lab: null })
// /reload re-reads the host config.
if (global.wbClimateMem) global.wbClimateMem.cfg = null
const wdwConfig = () => {
  let m = wdwMem()
  if (m.cfg) return m.cfg
  let raw = null
  // JsonIO.read returns Java-backed values (typeof is not 'boolean'/'number'), so parse the JSON text instead.
  try { let el = JsonIO.readJson('config/winterbound/deepening-winter.json'); raw = el == null ? null : JSON.parse(String(el.toString())) } catch (e) { console.warn('[Deepening Winter] could not read config: ' + e); raw = null }
  let v = wdwValidate(raw)
  v.errors.forEach(e => console.warn('[Deepening Winter] config ' + e + '; using the default'))
  m.cfg = v.config
  return m.cfg
}
const wdwLoad = server => {
  let m = wdwMem()
  if (m.state) return m.state
  let raw = server.persistentData.getString(WDW_KEY)
  let st = null
  if (raw) { try { st = JSON.parse(raw) } catch (e) { st = null } }
  if (!st || st.v !== 1) {
    // A world that already has a ledger or play history predates the clock: start it at the neutral stage.
    let old = false
    try { old = !!server.persistentData.getString('winterbound_campaign') || Number(server.overworld().gameTime) > 72000 } catch (e) { old = false }
    st = wdwNewState(old ? wdwConfig().migrationStartHours : 0)
    server.persistentData.putString(WDW_KEY, JSON.stringify(st))
    console.info('[Deepening Winter] clock started at ' + (st.seconds / 3600) + ' h' + (old ? ' (existing world)' : ''))
  }
  m.state = st
  return st
}
const wdwSave = server => { let m = wdwMem(); if (m.state) server.persistentData.putString(WDW_KEY, JSON.stringify(m.state)); m.dirty = 0 }
const wdwHours = server => { let m = wdwMem(); return m.lab != null ? m.lab : wdwLoad(server).seconds / 3600 }
const wdwCounts = player => {
  try {
    if (player.isSpectator() || player.isCreative()) return false
    if (player instanceof Java.loadClass('net.minecraftforge.common.util.FakePlayer')) return false
    return true
  } catch (e) { return false }
}
const wdwStarRestored = server => {
  let m = wdwMem()
  let now = Number(server.tickCount)
  if (m.starCheck >= 0 && now - m.starCheck < 1200) return m.star
  m.starCheck = now
  try { let api = global.wbLedgerApi; let st = api && api.load(server); m.star = !!(st && api.reached(st, 'northern_star_restored')) } catch (e) { m.star = false }
  return m.star
}
const wdwRefresh = server => {
  let m = wdwMem()
  m.offset = wdwOffset(wdwConfig(), wdwHours(server), wdwStarRestored(server))
  return m.offset
}
const wdwJournal = (player, i) => player.tell(Text.of('[Journal] ' + WDW_JOURNAL[i].text).color(0x9FC5E8).italic())

ServerEvents.loaded(event => {
  let m = wdwMem()
  m.state = null; m.cfg = null; m.lab = null; m.starCheck = -1
  wdwLoad(event.server)
  wdwRefresh(event.server)
})

ServerEvents.tick(event => {
  let server = event.server
  let t = Number(server.tickCount)
  if (t % 20 !== 0) return
  let m = wdwMem()
  if (m.lastTick === t) return
  m.lastTick = t
  let st = wdwLoad(server)
  let anyone = false
  server.players.forEach(p => { if (!anyone && wdwCounts(p)) anyone = true })
  if (wdwConfig().enabled && anyone) {
    st.seconds++
    if (++m.dirty >= 60) wdwSave(server)
  }
  if (t % 200 === 0) wdwRefresh(server)
  let stage = wdwStage(st.seconds / 3600)
  if (stage > st.announced) {
    st.announced = stage
    wdwSave(server)
    if (wdwConfig().journal) server.players.forEach(p => { wdwJournal(p, stage); p.persistentData.putInt('winterbound_climate_seen', stage + 1) })
  }
})

ServerEvents.unloaded(event => { try { wdwSave(event.server) } catch (e) {} })

PlayerEvents.loggedIn(event => {
  let p = event.player
  let st = wdwLoad(event.server)
  let stage = Math.min(st.announced, wdwStage(st.seconds / 3600))
  if (!wdwConfig().journal || stage < 0) return
  if (p.persistentData.getInt('winterbound_climate_seen') < stage + 1) {
    p.persistentData.putInt('winterbound_climate_seen', stage + 1)
    wdwJournal(p, stage)
  }
})

// ---- Cold Sweat integration (ColdSweatEvents, Cold Sweat 2.4.5) ---------------------------------------
// The modifier only reads the cached offset; Cold Sweat calls it on its own schedule for each player.
// Enclosed: a solid block within 8 above the head, and within 6 to the north, south, east and west at feet or head
// height. Trees and overhangs alone do not count; a closed room, a dugout or a cave does.
const wdwSolid = (level, x, y, z) => { let st = level.getBlock(x, y, z).blockState; return !st.isAir() && st.blocksMotion() }
const wdwWall = (level, x, y, z, dx, dz) => {
  for (let i = 1; i <= 6; i++) { if (wdwSolid(level, x + dx * i, y, z + dz * i) || wdwSolid(level, x + dx * i, y + 1, z + dz * i)) return true }
  return false
}
const wdwSheltered = entity => {
  let level = entity.level, feet = entity.blockPosition()
  let x = Number(feet.x), y = Number(feet.y), z = Number(feet.z)
  let roof = false
  for (let i = 2; i <= 9 && !roof; i++) if (wdwSolid(level, x, y + i, z)) roof = true
  if (!roof) return false
  return wdwWall(level, x, y, z, 0, -1) && wdwWall(level, x, y, z, 0, 1) && wdwWall(level, x, y, z, 1, 0) && wdwWall(level, x, y, z, -1, 0)
}
global.wbClimateSheltered = entity => {
  try { return wdwSheltered(entity) } catch (e) {
    let m = wdwMem()
    if (!m.shelterWarned) { m.shelterWarned = true; console.warn('[Deepening Winter] shelter check failed: ' + e) }
    return false
  }
}
global.wbClimateOffsetFor = entity => {
  try {
    if (!entity || !entity.isPlayer()) return 0
    if (String(entity.level.dimension) !== 'minecraft:overworld') return 0
    let m = global.wbClimateMem
    let c = (m && m.offset) || 0
    let bonus = m && m.cfg ? m.cfg.shelterBonusC : 0
    if (bonus > 0 && global.wbClimateSheltered(entity)) c += bonus
    return c
  } catch (e) { return 0 }
}
const WDW_JFunction = Java.loadClass('java.util.function.Function')
ColdSweatEvents.registerTempModifiers(event => {
  // Offset in °C, converted to Cold Sweat's internal units: 1 MC unit = 42 °F = 23.33 °C of difference (F = MC * 42 + 32).
  event.addTempModifier('winterbound:deepening_winter', data => {
    let c = global.wbClimateOffsetFor ? global.wbClimateOffsetFor(data.entity()) : 0
    // Cold Sweat casts the returned value to java.util.function.Function; a bare JS arrow function is not
    // converted on return in this Rhino build (ClassCastException, player kicked), so build a real Function.
    return WDW_JFunction.identity().andThen(temp => Number(temp) + c * 9 / 5 / 42)
  })
})
ColdSweatEvents.gatherDefaultModifiers(event => {
  if (!event.entity.isPlayer()) return
  let place = event.placed('add_after', 'first', mod => String(mod.getClass().getSimpleName()) === 'BiomeTempModifier')
  try {
    let Placement = Java.loadClass('com.momosoftworks.coldsweat.api.util.placement.Placement')
    let Matcher = Java.loadClass('com.momosoftworks.coldsweat.api.util.placement.Matcher')
    place = place.noDuplicates(Matcher.SAME_CLASS).orElse(Placement.LAST)
  } catch (e) { console.warn('[Deepening Winter] placement helpers unavailable: ' + e) }
  event.addModifierById('world', 'winterbound:deepening_winter', mod => mod.tickRate(20), place)
})

// ---- Commands ---------------------------------------------------------------------------------------------
ServerEvents.commandRegistry(event => {
  let { commands: Commands } = event
  let Doubles = Java.loadClass('com.mojang.brigadier.arguments.DoubleArgumentType')
  let canHost = s => s.hasPermission(2) || (!s.server.isDedicated() && !!s.player && s.server.isSingleplayerOwner(s.player.gameProfile))
  let isLab = s => s.server.scoreboard.getObjective('wb_dev') != null
  let show = s => {
    let server = s.server
    let cfg = wdwConfig()
    let st = wdwLoad(server)
    let h = st.seconds / 3600
    let c = wdwRefresh(server)
    let lab = wdwMem().lab
    if (!cfg.enabled) { s.sendSuccess(Text.gold('[WinterBound] The Deepening Winter is turned off on this world.'), false); return 1 }
    s.sendSuccess(Text.gold(`[WinterBound] The Deepening Winter: ${h.toFixed(1)} hours of active play. Outdoor air in the Overworld is ${wdwDescribe(c)} the land's usual temperature${wdwStarRestored(server) ? ' (eased since the Northern Star was restored)' : ''}.` +
      (lab != null ? ` Laboratory preview at ${lab} hours is on.` : '')), false)
    s.sendSuccess(Text.gray('Clothes do not warm the air: they slow how fast your body loses heat. Fire, a heated room or hot food warm you back up.'), false)
    return 1
  }
  event.register(Commands.literal('winterbound').then(Commands.literal('climate')
    .executes(ctx => show(ctx.source))
    // Host: set the real clock, for migrating a world or retuning a server. Logged.
    .then(Commands.literal('set').then(Commands.argument('hours', Doubles.doubleArg(0, 10000)).executes(ctx => {
      let s = ctx.source
      if (!canHost(s)) { s.sendFailure(Text.red('Only the host can change the winter clock.')); return 0 }
      let h = Doubles.getDouble(ctx, 'hours')
      let st = wdwLoad(s.server)
      st.seconds = Math.round(h * 3600)
      st.announced = Math.min(st.announced, wdwStage(h))
      wdwSave(s.server)
      console.info('[Deepening Winter] clock set to ' + h + ' h by ' + (s.player ? s.player.username : 'console'))
      return show(s)
    })))
    // Laboratory worlds only: preview a stage without touching the real clock.
    .then(Commands.literal('lab')
      .then(Commands.literal('off').executes(ctx => { wdwMem().lab = null; return show(ctx.source) }))
      .then(Commands.argument('hours', Doubles.doubleArg(0, 10000)).executes(ctx => {
        let s = ctx.source
        if (!canHost(s) || !isLab(s)) { s.sendFailure(Text.red('Climate previews only run in a marked laboratory world.')); return 0 }
        wdwMem().lab = Doubles.getDouble(ctx, 'hours')
        return show(s)
      })))))
})
