// WinterBound holiday activities (0.7.0, original): advent calendar, gift exchange / Secret Santa, snowball rounds,
// building competitions and festive food baskets. All optional; none gates the story. Pure functions (wh*) take
// plain data so tools/Test-ChristmasReborn.mjs can test them with injected dates and members.
// Rewards are small festive items through the ledger's keyed entitlements (once per stable key, ever).

// ---- Advent calendar ----------------------------------------------------------------------------------------
// Real-world dates in an explicit IANA timezone. Override in config/winterbound/advent.json:
// { "timezone": "America/Denver", "month": 12, "firstDay": 1, "doors": 24, "catchUpUntil": 31 }
const WH_ADVENT_DEFAULT = { timezone: 'America/Denver', month: 12, firstDay: 1, doors: 24, catchUpUntil: 31 }
const WH_ADVENT_REWARDS = [
  ['minecraft:cookie', 6], ['winterbound:festive_ornament', 2], ['snowyspirit:candy_cane', 3], ['minecraft:cake', 1],
  ['winterbound:wrapping_paper', 4], ['snowyspirit:glow_lights_red', 4], ['create_confectionery:bar_of_black_chocolate', 2], ['winterbound:ribbon', 4],
  ['snowyspirit:gingerbread_cookie', 4], ['christmasfestivity:christmas_ball_red', 2], ['winterbound:toy_parts', 6], ['snowyspirit:glow_lights_green', 4],
  ['farmersdelight:hot_cocoa', 2], ['christmasfestivity:christmas_ball_green', 2], ['winterbound:clockwork_spring', 2], ['snowyspirit:wreath', 1],
  ['christmasfestivity:panettone', 1], ['winterbound:toy_soldier', 1], ['snowyspirit:glow_lights_prismatic', 4], ['christmasfestivity:garland', 2],
  ['winterbound:plush_bear', 1], ['christmasfestivity:christmas_pudding', 1], ['winterbound:gift_hamper', 1], ['winterbound:wooden_rocking_horse', 1]
]
// date: { y, m, d } in the configured timezone. Returns the season (December's year) and how many doors are open.
const whAdventStatus = (date, cfg) => {
  let c = cfg || WH_ADVENT_DEFAULT
  if (!date || date.m !== c.month) return { phase: 'inactive', season: null, open: 0 }
  if (date.d < c.firstDay) return { phase: 'before', season: date.y, open: 0 }
  let open = Math.min(c.doors, date.d - c.firstDay + 1)
  if (date.d - c.firstDay + 1 <= c.doors) return { phase: 'doors', season: date.y, open: open }
  if (date.d <= c.catchUpUntil) return { phase: 'catchup', season: date.y, open: c.doors }
  return { phase: 'inactive', season: null, open: 0 }
}
// Validate config/winterbound/advent.json. Supported: any IANA timezone, any month, a first day that leaves room for
// exactly 24 consecutive doors in that month (the calendar interface shows 24), and a catch-up deadline from the
// last door's day to the end of the month. Unsupported values fall back to the defaults (America/Denver, Dec 1-24,
// catch-up through Dec 31) field by field, with a logged warning.
const whConfigText = v => {
  if (v === undefined || v === null) return null
  let s = String(v)
  if (s.length >= 2 && s.charAt(0) === '"' && s.charAt(s.length - 1) === '"') { try { s = String(JSON.parse(s)) } catch (e) { } }
  return s
}
const WH_MONTH_DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
const whAdventValidate = (raw, zoneOk) => {
  let c = Object.assign({}, WH_ADVENT_DEFAULT)
  let errors = []
  let o = raw && typeof raw === 'object' ? raw : {}
  let num = (k, ok) => { if (o[k] === undefined || o[k] === null) return; let v = Number(o[k]); if (Number.isInteger(v) && ok(v)) c[k] = v; else errors.push(k + ' ' + o[k] + ' is not supported') }
  // KubeJS JsonIO hands back Java/JSON values, not JS strings (typeof 'object'; a JSON primitive prints with quotes).
  let tz = whConfigText(o.timezone)
  if (tz !== null) { if (/^[A-Za-z_]+(\/[A-Za-z0-9_+-]+)*$/.test(tz) && (!zoneOk || zoneOk(tz))) c.timezone = tz; else errors.push('timezone ' + tz + ' is not a valid IANA zone') }
  num('month', v => v >= 1 && v <= 12)
  num('doors', v => v === 24)
  num('firstDay', v => v >= 1 && v + 23 <= WH_MONTH_DAYS[c.month - 1])
  if (c.firstDay + 23 > WH_MONTH_DAYS[c.month - 1]) { errors.push('firstDay ' + c.firstDay + ' leaves no room for 24 doors'); c.firstDay = 1 }
  num('catchUpUntil', v => v >= c.firstDay + 23 && v <= WH_MONTH_DAYS[c.month - 1])
  if (c.catchUpUntil < c.firstDay + 23 || c.catchUpUntil > WH_MONTH_DAYS[c.month - 1]) { errors.push('catchUpUntil ' + c.catchUpUntil + ' is outside the month or before the last door'); c.catchUpUntil = WH_MONTH_DAYS[c.month - 1] }
  return { config: c, errors: errors }
}
const whAdventKey = (season, door) => `advent:${season}:${door}`
// claimed: object keyed by entitlement key. Returns 'claim' or a refusal.
const whAdventCheck = (status, door, claimed, cfg) => {
  let c = cfg || WH_ADVENT_DEFAULT
  if (!Number.isInteger(door) || door < 1 || door > c.doors) return 'invalid'
  if (!status.season) return 'inactive'
  if (door > status.open) return 'future'
  if (claimed[whAdventKey(status.season, door)]) return 'claimed'
  return 'claim'
}
const whAdventReward = door => { let r = WH_ADVENT_REWARDS[(door - 1) % WH_ADVENT_REWARDS.length]; return { item: r[0], count: r[1] } }

// ---- Gift exchange / Secret Santa ---------------------------------------------------------------------------
const WH_SANTA_MIN = 3
const whSantaNew = () => ({ schema: 1, counter: 0, current: null, exchanges: {} })
const whSantaCurrent = s => s.current ? s.exchanges[s.current] : null
const whSantaCreate = (s, season, host) => {
  let cur = whSantaCurrent(s)
  if (cur && (cur.status === 'open' || cur.status === 'assigned')) return 'busy'
  s.counter += 1
  let id = `ss${season}-${s.counter}`
  s.exchanges[id] = { id: id, season: season, host: host, status: 'open', members: [], pairs: {}, delivered: {}, rewarded: {} }
  s.current = id
  return id
}
const whSantaJoin = (s, uuid) => { let x = whSantaCurrent(s); if (!x || x.status !== 'open') return 'closed'; if (x.members.indexOf(uuid) >= 0) return 'duplicate'; x.members.push(uuid); return 'joined' }
const whSantaLeave = (s, uuid) => {
  let x = whSantaCurrent(s)
  if (!x || x.members.indexOf(uuid) < 0) return 'none'
  if (x.status === 'open') { x.members.splice(x.members.indexOf(uuid), 1); return 'left' }
  if (x.status !== 'assigned') return 'closed'
  return whSantaDepart(s, uuid)
}
// Single-cycle derangement from a shuffle: nobody gives to themselves. rand() in [0,1).
const whSantaAssign = (s, rand) => {
  let x = whSantaCurrent(s)
  if (!x || x.status !== 'open') return 'closed'
  if (x.members.length < WH_SANTA_MIN) return 'toofew'
  let order = x.members.slice()
  for (let i = order.length - 1; i > 0; i--) { let j = Math.floor(rand() * (i + 1)); let t = order[i]; order[i] = order[j]; order[j] = t }
  x.pairs = {}
  order.forEach((u, i) => { x.pairs[u] = order[(i + 1) % order.length] })
  x.status = 'assigned'
  return 'assigned'
}
// A departing member: whoever was giving to them now gives to the departing member's recipient (the cycle closes).
const whSantaDepart = (s, uuid) => {
  let x = whSantaCurrent(s)
  if (!x || x.status !== 'assigned' || !x.pairs[uuid]) return 'none'
  let giver = Object.keys(x.pairs).filter(g => x.pairs[g] === uuid)[0]
  let recipient = x.pairs[uuid]
  delete x.pairs[uuid]
  x.members.splice(x.members.indexOf(uuid), 1)
  if (giver && giver !== uuid && !x.delivered[giver]) x.pairs[giver] = recipient
  if (Object.keys(x.pairs).length < 2 || Object.keys(x.pairs).some(g => x.pairs[g] === g)) { x.status = 'cancelled'; return 'cancelled' }
  return 'departed'
}
const whSantaCancel = s => { let x = whSantaCurrent(s); if (!x || (x.status !== 'open' && x.status !== 'assigned')) return 'none'; x.status = 'cancelled'; return 'cancelled' }
const whSantaRecipient = (s, giver) => { let x = whSantaCurrent(s); return x && x.status === 'assigned' ? x.pairs[giver] || null : null }
// Called when a hand-wrapped gift is unwrapped by someone else. Only the assigned recipient counts.
const whSantaDeliver = (s, giver, opener) => {
  let x = whSantaCurrent(s)
  if (!x || x.status !== 'assigned') return 'none'
  if (x.pairs[giver] !== opener) return 'unrelated'
  if (x.delivered[giver]) return 'duplicate'
  x.delivered[giver] = true
  if (Object.keys(x.pairs).every(g => x.delivered[g])) x.status = 'completed'
  return 'delivered'
}

// ---- Snowball rounds ----------------------------------------------------------------------------------------
const WH_ROUND_TICKS = 2400  // two minutes
const whGamesNew = () => ({ schema: 1, arena: null, round: null, rounds: 0, contests: {}, contestCounter: 0, currentContest: null })
const whArenaSet = (g, pos) => { if (g.round && g.round.status === 'running') return 'busy'; g.arena = { dim: pos.dim, x: pos.x, y: pos.y, z: pos.z, r: 16 }; return 'set' }
const whInArena = (g, p) => !!g.arena && p.dim === g.arena.dim && Math.hypot(p.x - g.arena.x, p.z - g.arena.z) <= g.arena.r && Math.abs(p.y - g.arena.y) < 12
const whRoundOpen = g => { if (!g.arena) return 'noarena'; if (g.round && g.round.status !== 'ended') return 'busy'; g.rounds += 1; g.round = { id: g.rounds, status: 'joining', players: {}, start: null }; return 'open' }
const whRoundJoin = (g, uuid, name, pos) => {
  if (!g.round || g.round.status !== 'joining') return 'closed'
  if (!whInArena(g, pos)) return 'outside'
  if (g.round.players[uuid]) return 'duplicate'
  g.round.players[uuid] = { name: name, score: 0 }
  return 'joined'
}
const whRoundLeave = (g, uuid) => { if (!g.round || !g.round.players[uuid] || g.round.status === 'ended') return 'none'; delete g.round.players[uuid]; return 'left' }
const whRoundStart = (g, now) => { if (!g.round || g.round.status !== 'joining') return 'closed'; if (Object.keys(g.round.players).length < 2) return 'toofew'; g.round.status = 'running'; g.round.start = now; return 'running' }
// A hit counts only between two joined players, both inside the arena, during a running round.
const whRoundHit = (g, thrower, target, tpos, now) => {
  let r = g.round
  if (!r || r.status !== 'running' || now - r.start > WH_ROUND_TICKS) return 'none'
  if (thrower === target || !r.players[thrower] || !r.players[target] || !whInArena(g, tpos)) return 'none'
  r.players[thrower].score += 1
  return 'hit'
}
const whRoundEnd = (g, now, force) => {
  let r = g.round
  if (!r || r.status !== 'running' || (!force && now - r.start < WH_ROUND_TICKS)) return null
  r.status = 'ended'
  let best = -1
  let winners = []
  Object.keys(r.players).forEach(u => { let sc = r.players[u].score; if (sc > best) { best = sc; winners = [u] } else if (sc === best) winners.push(u) })
  return { id: r.id, winners: best > 0 ? winners : [], best: best, players: Object.keys(r.players).length }
}

// ---- Building competitions (host-judged; player votes are advisory and never self) -------------------------
const whContestOpen = (g, theme, host) => {
  let cur = g.currentContest ? g.contests[g.currentContest] : null
  if (cur && cur.status !== 'closed') return 'busy'
  g.contestCounter += 1
  let id = 'build' + g.contestCounter
  g.contests[id] = { id: id, theme: theme, host: host, status: 'open', entries: {}, votes: {}, winners: [] }
  g.currentContest = id
  return id
}
const whContest = g => g.currentContest ? g.contests[g.currentContest] : null
const whContestSubmit = (g, uuid, name, pos) => { let c = whContest(g); if (!c || c.status !== 'open') return 'closed'; let had = !!c.entries[uuid]; c.entries[uuid] = { name: name, pos: pos }; return had ? 'updated' : 'submitted' }
const whContestVote = (g, voter, entrant) => {
  let c = whContest(g)
  if (!c || c.status === 'closed') return 'closed'
  if (!c.entries[entrant]) return 'noentry'
  if (voter === entrant) return 'self'
  c.votes[voter] = entrant
  return 'voted'
}
const whContestTally = g => { let c = whContest(g); let t = {}; if (c) Object.keys(c.votes).forEach(v => { t[c.votes[v]] = (t[c.votes[v]] || 0) + 1 }); return t }
const whContestAward = (g, judge, winner) => {
  let c = whContest(g)
  if (!c || c.status === 'closed') return 'closed'
  if (!c.entries[winner]) return 'noentry'
  if (judge === winner) return 'self'
  if (c.winners.indexOf(winner) >= 0) return 'duplicate'
  c.winners.push(winner)
  return 'awarded'
}
const whContestClose = g => { let c = whContest(g); if (!c || c.status === 'closed') return 'none'; c.status = 'closed'; return 'closed' }

// ---- Festive food baskets (once per season per size; honest supply objective, not proof of cooking) --------
const WH_BASKETS = {
  small: { label: 'a small festive basket', needs: [['#winterbound:gingerbread_men', 4], ['minecraft:cookie', 8], ['#winterbound:candy_canes', 4]], reward: ['winterbound:festive_ornament', 2] },
  bakery: { label: 'a bakery showcase', needs: [['minecraft:bread', 16], ['minecraft:pumpkin_pie', 4], ['minecraft:cake', 2], ['christmasfestivity:panettone', 2]], reward: ['winterbound:gift_hamper', 1] },
  feast: { label: 'a communal feast', needs: [['#farmersdelight:meals', 12], ['christmasfestivity:christmas_pudding', 2], ['christmasfestivity:yule_log', 2], ['farmersdelight:hot_cocoa', 6]], reward: ['winterbound:gift_hamper', 2] }
}
// '#winterbound:gingerbread_men' -> 'any gingerbread men'; 'minecraft:cookie' -> 'cookie'.
const whNeedLabel = spec => (spec.charAt(0) === '#' ? 'any ' : '') + spec.replace('#', '').replace(/^[a-z0-9_.-]+:/, '').replace(/_/g, ' ')
const whSeason = date => date.m === 12 ? date.y : date.y - 1
const whBasketKey = (season, size) => `feast:${season}:${size}`

// ---- Runtime ------------------------------------------------------------------------------------------------
const WH_SANTA_KEY = 'winterbound_santa'
const WH_GAMES_KEY = 'winterbound_games'
const whLoadKey = (server, key, fresh) => { try { let raw = server.persistentData.getString(key); let v = raw && raw.length ? JSON.parse(raw) : fresh(); Object.keys(fresh()).forEach(k => { if (v[k] === undefined) v[k] = fresh()[k] }); return v } catch (e) { console.error('[Holidays] unreadable ' + key + ': ' + e); return null } }
const whSaveKey = (server, key, v) => server.persistentData.putString(key, JSON.stringify(v))
const whApi = () => global.wbLedgerApi
const whEligible = (server, player) => !!global.wbProductionEligibility && !global.wbProductionEligibility(server, player)
const whCanHost = source => source.hasPermission(2) || (!source.server.isDedicated() && !!source.player && source.server.isSingleplayerOwner(source.player.gameProfile))
let whAdventCfg = null
const whAdventConfig = () => {
  if (whAdventCfg) return whAdventCfg
  let raw = null
  try { raw = JsonIO.read('config/winterbound/advent.json') } catch (e) { raw = null }
  let zoneOk = tz => { try { Java.loadClass('java.time.ZoneId').of(tz); return true } catch (e) { return false } }
  let v = whAdventValidate(raw, zoneOk)
  v.errors.forEach(e => console.warn('[Advent] config ' + e + '; using the default'))
  whAdventCfg = v.config
  return whAdventCfg
}
const whToday = () => {
  let cfg = whAdventConfig()
  let zone
  try { zone = Java.loadClass('java.time.ZoneId').of(cfg.timezone) } catch (e) { console.warn('[Advent] invalid timezone ' + cfg.timezone + ', using America/Denver'); zone = Java.loadClass('java.time.ZoneId').of('America/Denver') }
  let now = Java.loadClass('java.time.ZonedDateTime').now(zone)
  return { y: Number(now.getYear()), m: Number(now.getMonthValue()), d: Number(now.getDayOfMonth()) }
}
const whClaimedMap = (ledger, uuid) => ledger.ent[uuid] || {}

const whShowAdvent = (server, player) => {
  let ledger = whApi().load(server)
  if (!ledger) return
  let cfg = whAdventConfig()
  let st = whAdventStatus(whToday(), cfg)
  if (!st.season) { player.tell(Text.gold('[Advent] The advent calendar sleeps until December. Merry winter!')); return }
  if (st.phase === 'before') { player.tell(Text.gold('[Advent] The first door opens on December ' + cfg.firstDay + '.')); return }
  let claimed = whClaimedMap(ledger, String(player.uuid))
  player.tell(Text.gold(`[Advent ${st.season}] ${st.phase === 'catchup' ? 'Christmas has come! Unopened doors stay open until the end of December.' : 'Click an open door.'}`))
  for (let row = 0; row < 4; row++) {
    let line = Text.of('  ')
    for (let col = 0; col < 6; col++) {
      let door = row * 6 + col + 1
      let label = `[${door < 10 ? ' ' : ''}${door}] `
      let state = whAdventCheck(st, door, claimed, cfg)
      if (state === 'claim') line = line.append(Text.of(label).green().clickRunCommand('/winterbound advent open ' + door).hover(Text.of('Open door ' + door)))
      else if (state === 'claimed') line = line.append(Text.of(label).darkGray().hover(Text.of('Already opened')))
      else line = line.append(Text.of(label).gray().hover(Text.of('Not yet')))
    }
    player.tell(line)
  }
}
const whOpenDoor = (server, player, door) => {
  let ledger = whApi().load(server)
  if (!ledger) return 0
  if (!whEligible(server, player)) { player.tell(Text.gray('[Advent] Doors open in Survival or Adventure play only.')); return 0 }
  let st = whAdventStatus(whToday(), whAdventConfig())
  let uuid = String(player.uuid)
  let check = whAdventCheck(st, door, whClaimedMap(ledger, uuid), whAdventConfig())
  if (check !== 'claim') { player.tell(Text.gray(`[Advent] Door ${door}: ${check === 'future' ? 'not yet!' : check === 'claimed' ? 'already opened.' : 'not available.'}`)); return 0 }
  if (whApi().grantKeyed(ledger, uuid, whAdventKey(st.season, door), whAdventReward(door)) !== 'granted') return 0
  whApi().save(server, ledger)
  whApi().deliver(server, player, whApi().load(server))
  player.persistentData.putInt('winterbound_advent_doors', Math.min(24, Number(player.persistentData.getInt('winterbound_advent_doors')) + 1))
  server.runCommandSilent(`execute as ${player.username} at @s run particle minecraft:happy_villager ~ ~1.5 ~ 0.4 0.4 0.4 0 12`)
  player.tell(Text.green(`[Advent] Door ${door} opened! (If your inventory is full, use /winterbound claim later.)`))
  return 1
}
BlockEvents.rightClicked('winterbound:advent_calendar', event => {
  if (event.hand != 'MAIN_HAND') return
  whShowAdvent(event.server, event.player)
  event.cancel()
})

global.wbSecretSantaUnwrap = (server, giver, opener) => {
  let s = whLoadKey(server, WH_SANTA_KEY, whSantaNew)
  if (!s) return
  if (whSantaDeliver(s, giver, opener) !== 'delivered') return
  // The delivery is saved first. Rewards are keyed ledger entitlements (once per exchange and role, ever), so a crash
  // between the two saves can at worst delay a reward; /winterbound santa reconciles undelivered rewards later.
  whSaveKey(server, WH_SANTA_KEY, s)
  whSantaReconcile(server, s)
  server.players.forEach(p => {
    if (String(p.uuid) === giver) { p.persistentData.putBoolean('winterbound_santa_delivered', true); p.tell(Text.green('[Secret Santa] Your gift reached the right person. Ho ho ho!')) }
  })
}
// Grant any keyed Secret Santa rewards not yet issued for recorded deliveries (works for offline givers too; they
// receive them on their next login through the normal pending-reward delivery).
const whSantaReconcile = (server, s) => {
  let ledger = whApi().load(server)
  if (!ledger) return
  let changed = false
  Object.keys(s.exchanges).forEach(id => {
    let x = s.exchanges[id]
    Object.keys(x.delivered || {}).forEach(giver => {
      if (x.rewarded[giver]) return
      let recipient = x.pairs[giver]
      whApi().grantKeyed(ledger, giver, `santa:${x.id}:giver`, { item: 'winterbound:festive_ornament', count: 3 })
      if (recipient) whApi().grantKeyed(ledger, recipient, `santa:${x.id}:recipient`, { item: 'minecraft:cookie', count: 6 })
      x.rewarded[giver] = true
      changed = true
    })
  })
  if (!changed) return
  whApi().save(server, ledger)
  whSaveKey(server, WH_SANTA_KEY, s)
  server.players.forEach(p => whApi().deliver(server, p, whApi().load(server)))
}

// Snowball hits: only between joined players in a running round inside the arena. Vanilla snowballs deal zero
// damage to players, so attack/hurt events are not a reliable signal; the Forge projectile-impact event
// (startup_scripts/60_christmas_reborn.js) reports each snowball that strikes a player and calls this.
global.wbSnowballHit = (thrower, target) => {
  if (!thrower || !target || !thrower.isPlayer || !thrower.isPlayer() || !target.isPlayer()) return
  let server = target.server
  if (!server) return
  let raw = server.persistentData.getString(WH_GAMES_KEY)
  if (!raw || raw.indexOf('"running"') < 0) return
  let g = whLoadKey(server, WH_GAMES_KEY, whGamesNew)
  if (!g || !g.round || g.round.status !== 'running') return
  let r = whRoundHit(g, String(thrower.uuid), String(target.uuid), { dim: String(target.level.dimension), x: target.x, y: target.y, z: target.z }, Number(server.overworld().time))
  if (r !== 'hit') return
  whSaveKey(server, WH_GAMES_KEY, g)
  thrower.persistentData.putInt('winterbound_snowball_hits', Math.min(1000, Number(thrower.persistentData.getInt('winterbound_snowball_hits')) + 1))
  thrower.tell(Text.aqua(`[Snowball] Hit! Score ${g.round.players[String(thrower.uuid)].score}`))
}
ServerEvents.tick(event => {
  let server = event.server
  if (server.tickCount % 40 !== 0) return
  let raw = server.persistentData.getString(WH_GAMES_KEY)
  if (!raw || raw.indexOf('"running"') < 0) return
  let g = whLoadKey(server, WH_GAMES_KEY, whGamesNew)
  let result = g ? whRoundEnd(g, Number(server.overworld().time), false) : null
  if (!result) return
  whSaveKey(server, WH_GAMES_KEY, g)
  whRoundResult(server, g, result)
})
const whRoundResult = (server, g, result) => {
  let names = result.winners.map(u => g.round.players[u].name)
  let msg = result.winners.length ? `[Snowball] Round ${result.id} over! Winner${names.length > 1 ? 's' : ''}: ${names.join(', ')} with ${result.best} hits.` : `[Snowball] Round ${result.id} over: no hits this time.`
  server.players.forEach(p => { if (g.round.players[String(p.uuid)]) p.tell(Text.gold(msg)) })
  if (result.players < 2 || !result.winners.length) return
  let ledger = whApi().load(server)
  if (!ledger) return
  let season = whSeason(whToday())
  result.winners.forEach(u => whApi().grantKeyed(ledger, u, `snowball:${season}:cup`, { item: 'winterbound:snowball_cup', count: 1 }))
  whApi().save(server, ledger)
  server.players.forEach(p => whApi().deliver(server, p, whApi().load(server)))
}
const whCountTagOrItem = (player, spec) => {
  let n = 0
  let inv = player.inventory
  for (let i = 0; i < 36; i++) { let st = inv.getItem(i); if (!st.isEmpty() && (spec.charAt(0) === '#' ? st.hasTag(spec.substring(1)) : String(st.id) === spec)) n += st.count }
  return n
}
const whTakeTagOrItem = (player, spec, amount) => {
  let left = amount
  let inv = player.inventory
  for (let i = 0; i < 36 && left > 0; i++) { let st = inv.getItem(i); if (!st.isEmpty() && (spec.charAt(0) === '#' ? st.hasTag(spec.substring(1)) : String(st.id) === spec)) { let k = Math.min(left, st.count); st.shrink(k); left -= k } }
  return amount - left
}
const whDeliverBasket = (server, player, size) => {
  let b = WH_BASKETS[size]
  if (!b) { player.tell(Text.gray('[Feast] Baskets: small, bakery, feast.')); return 0 }
  if (!whEligible(server, player)) { player.tell(Text.gray('[Feast] Baskets count in Survival or Adventure play only.')); return 0 }
  let ledger = whApi().load(server)
  if (!ledger) return 0
  let season = whSeason(whToday())
  let key = whBasketKey(season, size)
  let uuid = String(player.uuid)
  if (ledger.ent[uuid] && ledger.ent[uuid][key]) { player.tell(Text.gray(`[Feast] You already delivered ${b.label} this season.`)); return 0 }
  let missing = b.needs.filter(n => whCountTagOrItem(player, n[0]) < n[1])
  if (missing.length) { player.tell(Text.gray('[Feast] Still needed: ' + missing.map(n => `${n[1]} ${whNeedLabel(n[0])}`).join(', ') + '. Nothing was taken.')); return 0 }
  b.needs.forEach(n => whTakeTagOrItem(player, n[0], n[1]))
  whApi().grantKeyed(ledger, uuid, key, { item: b.reward[0], count: b.reward[1] })
  whApi().save(server, ledger)
  whApi().deliver(server, player, whApi().load(server))
  player.persistentData.putBoolean('winterbound_basket_' + size, true)
  player.tell(Text.green(`[Feast] You delivered ${b.label}. The settlement eats well tonight!`))
  return 1
}

ServerEvents.commandRegistry(event => {
  let { commands: Commands } = event
  let Strings = Java.loadClass('com.mojang.brigadier.arguments.StringArgumentType')
  let Ints = Java.loadClass('com.mojang.brigadier.arguments.IntegerArgumentType')
  let Args = Java.loadClass('net.minecraft.commands.arguments.EntityArgument')
  let santa = fn => ctx => { let s = whLoadKey(ctx.source.server, WH_SANTA_KEY, whSantaNew); if (!s) return 0; let r = fn(ctx, s); whSaveKey(ctx.source.server, WH_SANTA_KEY, s); return r }
  let games = fn => ctx => { let g = whLoadKey(ctx.source.server, WH_GAMES_KEY, whGamesNew); if (!g) return 0; let r = fn(ctx, g); whSaveKey(ctx.source.server, WH_GAMES_KEY, g); return r }
  let say = (ctx, t) => { ctx.source.sendSuccess(Text.gold(t), false); return 1 }
  let pos = p => ({ dim: String(p.level.dimension), x: Math.floor(p.x), y: Math.floor(p.y), z: Math.floor(p.z) })
  event.register(Commands.literal('winterbound')
    .then(Commands.literal('advent')
      .executes(ctx => { if (ctx.source.player) whShowAdvent(ctx.source.server, ctx.source.player); return 1 })
      .then(Commands.literal('open').then(Commands.argument('door', Ints.integer(1, 24)).executes(ctx => ctx.source.player ? whOpenDoor(ctx.source.server, ctx.source.player, Number(Ints.getInteger(ctx, 'door'))) : 0))))
    .then(Commands.literal('santa')
      .executes(santa((ctx, s) => {
        whSantaReconcile(ctx.source.server, s)
        let x = whSantaCurrent(s)
        let me = ctx.source.player ? String(ctx.source.player.uuid) : ''
        if (!x || x.status === 'completed' || x.status === 'cancelled') return say(ctx, '[Secret Santa] No exchange is running. A host can start one with /winterbound santa start.')
        say(ctx, `[Secret Santa] ${x.status === 'open' ? 'Open for joining' : 'Gifts are being made'}: ${x.members.length} member(s).${x.members.indexOf(me) >= 0 ? ' You are in.' : ' Join with /winterbound santa join.'}`)
        let rec = whSantaRecipient(s, me)
        if (rec) {
          let who = ctx.source.server.players.filter(p => String(p.uuid) === rec)[0]
          ctx.source.sendSuccess(Text.green(`  Your secret recipient: ${who ? who.username : 'a member who is offline'}. Hand-wrap a toy and give it to them; it counts when they unwrap it.${x.delivered[me] ? ' (Delivered!)' : ''}`), false)
        }
        return 1
      }))
      .then(Commands.literal('start').executes(santa((ctx, s) => { if (!whCanHost(ctx.source)) return 0; let id = whSantaCreate(s, whSeason(whToday()), ctx.source.player ? String(ctx.source.player.uuid) : 'console'); return say(ctx, id === 'busy' ? '[Secret Santa] An exchange is already running.' : '[Secret Santa] A new exchange is open. Everyone who wants to take part: /winterbound santa join') })))
      .then(Commands.literal('join').executes(santa((ctx, s) => ctx.source.player ? say(ctx, '[Secret Santa] ' + { joined: 'You joined. Wait for the host to assign partners.', duplicate: 'You are already in.', closed: 'There is no open exchange to join.' }[whSantaJoin(s, String(ctx.source.player.uuid))]) : 0)))
      .then(Commands.literal('leave').executes(santa((ctx, s) => ctx.source.player ? say(ctx, '[Secret Santa] ' + { left: 'You left the exchange.', departed: 'You left; your Santa will give to your recipient instead.', cancelled: 'You left; too few members remain, so the exchange was cancelled.', none: 'You are not in an exchange.', closed: 'This exchange is finished.' }[whSantaLeave(s, String(ctx.source.player.uuid))]) : 0)))
      .then(Commands.literal('assign').executes(santa((ctx, s) => { if (!whCanHost(ctx.source)) return 0; let r = whSantaAssign(s, Math.random); if (r === 'assigned') ctx.source.server.players.forEach(p => { if (whSantaRecipient(s, String(p.uuid))) p.tell(Text.green('[Secret Santa] Partners are assigned! See who you are giving to with /winterbound santa (only you can see it).')) }); return say(ctx, '[Secret Santa] ' + { assigned: 'Partners assigned privately.', toofew: `At least ${WH_SANTA_MIN} members are needed.`, closed: 'No open exchange.' }[r]) })))
      .then(Commands.literal('cancel').executes(santa((ctx, s) => { if (!whCanHost(ctx.source)) return 0; return say(ctx, whSantaCancel(s) === 'cancelled' ? '[Secret Santa] The exchange was cancelled. No rewards were lost by anyone.' : '[Secret Santa] Nothing to cancel.') }))))
    .then(Commands.literal('snowball')
      .executes(games((ctx, g) => say(ctx, g.round ? `[Snowball] Round ${g.round.id}: ${g.round.status}, ${Object.keys(g.round.players).length} player(s).` : '[Snowball] No round yet. A host sets an arena with /winterbound snowball arena, then opens a round.')))
      .then(Commands.literal('arena').executes(games((ctx, g) => whCanHost(ctx.source) && ctx.source.player ? say(ctx, whArenaSet(g, pos(ctx.source.player)) === 'set' ? '[Snowball] The arena is here (16 blocks around you). Only players who join a round can score.' : '[Snowball] Wait for the round to end.') : 0)))
      .then(Commands.literal('open').executes(games((ctx, g) => whCanHost(ctx.source) ? say(ctx, { open: '[Snowball] Round open! Stand in the arena and use /winterbound snowball join.', busy: '[Snowball] A round is already open.', noarena: '[Snowball] Set an arena first.' }[whRoundOpen(g)]) : 0)))
      .then(Commands.literal('join').executes(games((ctx, g) => ctx.source.player ? say(ctx, '[Snowball] ' + { joined: 'You are in! Snowballs only score against other players in this round.', outside: 'Stand inside the arena to join.', duplicate: 'You are already in.', closed: 'No round is open for joining.' }[whRoundJoin(g, String(ctx.source.player.uuid), String(ctx.source.player.username), pos(ctx.source.player))]) : 0)))
      .then(Commands.literal('leave').executes(games((ctx, g) => ctx.source.player ? say(ctx, whRoundLeave(g, String(ctx.source.player.uuid)) === 'left' ? '[Snowball] You left the round.' : '[Snowball] You are not in a round.') : 0)))
      .then(Commands.literal('start').executes(games((ctx, g) => whCanHost(ctx.source) ? say(ctx, { running: '[Snowball] Go! Two minutes on the clock.', toofew: '[Snowball] At least two players must join.', closed: '[Snowball] Open a round first.' }[whRoundStart(g, Number(ctx.source.server.overworld().time))]) : 0)))
      .then(Commands.literal('stop').executes(games((ctx, g) => { if (!whCanHost(ctx.source)) return 0; let r = whRoundEnd(g, Number(ctx.source.server.overworld().time), true); if (r) whRoundResult(ctx.source.server, g, r); else if (g.round && g.round.status === 'joining') g.round.status = 'ended'; return say(ctx, '[Snowball] Round closed.') }))))
    .then(Commands.literal('build')
      .executes(games((ctx, g) => { let c = whContest(g); if (!c) return say(ctx, '[Build] No competition yet.'); let t = whContestTally(g); return say(ctx, `[Build] "${c.theme}" (${c.status}): ${Object.keys(c.entries).length} entr${Object.keys(c.entries).length === 1 ? 'y' : 'ies'}. Votes: ${Object.keys(c.entries).map(u => `${c.entries[u].name} ${t[u] || 0}`).join(', ') || 'none'}.`) }))
      .then(Commands.literal('open').then(Commands.argument('theme', Strings.greedyString()).executes(games((ctx, g) => whCanHost(ctx.source) ? say(ctx, whContestOpen(g, String(Strings.getString(ctx, 'theme')), ctx.source.player ? String(ctx.source.player.uuid) : 'console') === 'busy' ? '[Build] Close the current competition first.' : '[Build] A building competition is open! Stand at your build and use /winterbound build submit.') : 0))))
      .then(Commands.literal('submit').executes(games((ctx, g) => ctx.source.player ? say(ctx, '[Build] ' + { submitted: 'Your build is entered from where you stand.', updated: 'Your entry location was updated.', closed: 'No competition is open.' }[whContestSubmit(g, String(ctx.source.player.uuid), String(ctx.source.player.username), pos(ctx.source.player))]) : 0)))
      .then(Commands.literal('vote').then(Commands.argument('player', Args.player()).executes(games((ctx, g) => { let voter = ctx.source.player; let target = Args.getPlayer(ctx, 'player'); return voter ? say(ctx, '[Build] ' + { voted: 'Vote recorded. You can change it until judging ends.', self: 'You cannot vote for your own build.', noentry: 'That player has not entered.', closed: 'No competition is open.' }[whContestVote(g, String(voter.uuid), String(target.uuid))]) : 0 }))))
      .then(Commands.literal('award').then(Commands.argument('player', Args.player()).executes(games((ctx, g) => {
        if (!whCanHost(ctx.source)) return 0
        let judge = ctx.source.player ? String(ctx.source.player.uuid) : 'console'
        let target = Args.getPlayer(ctx, 'player')
        let r = whContestAward(g, judge, String(target.uuid))
        if (r === 'awarded') {
          let ledger = whApi().load(ctx.source.server)
          if (ledger) { whApi().grantKeyed(ledger, String(target.uuid), `build:${whContest(g).id}:winner`, { item: 'winterbound:builders_rosette', count: 1 }); whApi().save(ctx.source.server, ledger); whApi().deliver(ctx.source.server, target, whApi().load(ctx.source.server)) }
          target.persistentData.putBoolean('winterbound_build_award', true)
        }
        return say(ctx, '[Build] ' + { awarded: `${target.username} receives a Builder's Rosette!`, self: 'Judges cannot award themselves.', noentry: 'That player has not entered.', duplicate: 'Already awarded.', closed: 'No competition is open.' }[r])
      }))))
      .then(Commands.literal('close').executes(games((ctx, g) => whCanHost(ctx.source) ? say(ctx, whContestClose(g) === 'closed' ? '[Build] Judging is closed. Thank you, builders!' : '[Build] Nothing to close.') : 0))))
    .then(Commands.literal('feast')
      .executes(ctx => { Object.keys(WH_BASKETS).forEach(k => ctx.source.sendSuccess(Text.gold(`[Feast] ${k}: ${WH_BASKETS[k].label} - ` + WH_BASKETS[k].needs.map(n => `${n[1]} ${whNeedLabel(n[0])}`).join(', ')).append(Text.of('  [Deliver]').green().clickRunCommand('/winterbound feast deliver ' + k)), false)); return 1 })
      .then(Commands.literal('deliver').then(Commands.argument('size', Strings.word()).executes(ctx => ctx.source.player ? whDeliverBasket(ctx.source.server, ctx.source.player, String(Strings.getString(ctx, 'size'))) : 0)))))
})
