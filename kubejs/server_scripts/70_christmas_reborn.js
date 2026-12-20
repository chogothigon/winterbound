// WinterBound Act VI: Christmas Reborn (0.7.0, original). Santa's Workshop and festival preparation are ordinary
// ledger projects (25_campaign_definitions.js). This script adds: Act VI recipes, the festival square (placed Festival
// Star + host confirmation), the host-started celebration (event project festival_celebration), the Northern Star
// ceremony at the existing Star Ward (event project northern_star), and the operator preview gate.
// Pure state functions (wr*) take no Minecraft objects so tools/Test-ChristmasReborn.mjs can exercise them.

const WR_FEST_KEY = 'winterbound_festival'
const WR_RADIUS = 24
const WR_CELEBRATION_TICKS = 900   // 45 s of local effects
const WR_CEREMONY_TICKS = 1200     // 60 s
const WR_REPLAY_COOLDOWN = 24000   // one game day between cosmetic replays

// ---- Pure state ---------------------------------------------------------------------------------------------
const wrNew = () => ({ schema: 1, site: null, celebrations: 0, running: null, lastRun: -1e9, ceremony: null, ceremonies: 0, lastCeremony: -1e9 })
const wrMigrate = s => { let n = s && typeof s === 'object' ? s : wrNew(); Object.keys(wrNew()).forEach(k => { if (n[k] === undefined) n[k] = wrNew()[k] }); return n }
const wrValidPos = p => p && ['x', 'y', 'z'].every(k => typeof p[k] === 'number' && isFinite(p[k])) && p.y > -60 && p.y < 310
const wrProposeSite = (st, site) => {
  if (!wrValidPos(site)) return 'invalid'
  if (String(site.dim) !== 'minecraft:overworld') return 'dimension'
  if (st.site && st.site.confirmed) return 'exists'
  st.site = { dim: site.dim, x: site.x, y: site.y, z: site.z, confirmed: false, by: site.by || null }
  return 'proposed'
}
const wrConfirmSite = (st, by) => {
  if (!st.site) return 'none'
  if (st.site.confirmed) return 'duplicate'
  st.site.confirmed = true
  st.site.confirmedBy = by || null
  return 'confirmed'
}
const wrRemoveSite = (st, pos) => {
  if (!st.site || st.site.x !== pos.x || st.site.y !== pos.y || st.site.z !== pos.z) return 'none'
  if (st.running) return 'busy'
  st.site = null
  return 'removed'
}
// What may happen at the square now: 'celebrate' (first, recorded), 'replay' (cosmetic), or a refusal reason.
const wrCelebrationCheck = (st, ready, celebrated, markerPresent, now) => {
  if (!st.site || !st.site.confirmed) return 'nosite'
  if (!markerPresent) return 'marker'
  if (st.running) return 'running'
  if (!ready) return 'notready'
  if (!celebrated) return 'celebrate'
  if (now - st.lastRun < WR_REPLAY_COOLDOWN && now >= st.lastRun) return 'cooldown'
  return 'replay'
}
const wrBeginCelebration = (st, kind, now) => { st.running = { kind: kind, start: now }; st.lastRun = now; return st.running }
const wrEndCelebration = st => { let r = st.running; st.running = null; if (r && r.kind === 'celebrate') st.celebrations += 1; return r }
const wrCeremonyCheck = (st, siteOk, open, restored, now) => {
  if (st.ceremony) return 'running'
  if (!siteOk) return 'nosite'
  if (restored) return (now - st.lastCeremony < WR_REPLAY_COOLDOWN && now >= st.lastCeremony) ? 'cooldown' : 'replay'
  if (!open) return 'locked'
  return 'restore'
}
const wrBeginCeremony = (st, kind, now) => { st.ceremony = { kind: kind, start: now }; st.lastCeremony = now; return st.ceremony }
const wrEndCeremony = st => { let c = st.ceremony; st.ceremony = null; if (c) st.ceremonies += 1; return c }
// A sequence whose marker block disappears (broken, or its chunk unloaded) stops without recording anything.
// The first celebration/ceremony may be retried at once; a cosmetic replay keeps its cooldown.
const wrAbortCelebration = st => { let r = st.running; st.running = null; if (r && r.kind === 'celebrate') st.lastRun = -1e9; return r }
const wrAbortCeremony = st => { let c = st.ceremony; st.ceremony = null; if (c && c.kind === 'restore') st.lastCeremony = -1e9; return c }
// Interrupted sequences (server stop mid-celebration) never record anything; they simply end on the next load.
const wrRecover = st => { let changed = !!(st.running || st.ceremony); st.running = null; st.ceremony = null; return changed }

// ---- World binding ----------------------------------------------------------------------------------------
const wrLoad = server => { try { let raw = server.persistentData.getString(WR_FEST_KEY); return wrMigrate(raw && raw.length ? JSON.parse(raw) : null) } catch (e) { console.error('[Christmas Reborn] unreadable festival state: ' + e); return null } }
const wrSave = (server, st) => server.persistentData.putString(WR_FEST_KEY, JSON.stringify(st))
const wrApi = () => global.wbLedgerApi
const wrNow = server => Number(server.overworld().time)
const wrCanHost = source => source.hasPermission(2) || (!source.server.isDedicated() && !!source.player && source.server.isSingleplayerOwner(source.player.gameProfile))
const wrEligible = (server, player) => !!global.wbProductionEligibility && !global.wbProductionEligibility(server, player)
const wrAt = site => `execute in ${site.dim} positioned ${site.x + 0.5} ${site.y + 1} ${site.z + 0.5} run`
const wrNear = (server, site, r) => server.players.filter(p => String(p.level.dimension) === site.dim && Math.hypot(p.x - site.x - 0.5, p.z - site.z - 0.5) <= r && Math.abs(p.y - site.y) < 24)
const wrMarker = (server, site, id) => {
  let level = server.getLevel(site.dim)
  if (!level || !level.hasChunk(Math.floor(site.x / 16), Math.floor(site.z / 16))) return false
  return String(level.getBlock(site.x, site.y, site.z).id) === id
}
const wrNightSite = server => { try { let raw = server.persistentData.getString('winterbound_night'); let n = raw && raw.length ? JSON.parse(raw) : null; return n && n.site && n.site.confirmed ? n.site : null } catch (e) { return null } }

ServerEvents.recipes(event => {
  event.shaped('winterbound:wooden_rocking_horse', ['T  ', 'TTT', 'C C'], { T: 'winterbound:toy_parts', C: 'minecraft:bow' }).id('winterbound:reborn/rocking_horse')
  event.custom({ type: 'create:mechanical_crafting', pattern: ['T  ', 'TTT', 'C C'], key: { T: { item: 'winterbound:toy_parts' }, C: { item: 'minecraft:bow' } }, result: { item: 'winterbound:wooden_rocking_horse', count: 2 }, acceptMirrored: false }).id('winterbound:reborn/rocking_horse_mechanical')
  event.shaped('4x winterbound:festive_ornament', [' N ', 'GDG', ' G '], { N: 'minecraft:gold_nugget', G: 'minecraft:glass_pane', D: '#forge:dyes' }).id('winterbound:reborn/festive_ornament')
  event.custom({ type: 'create:mechanical_crafting', pattern: [' N ', 'GDG', ' G '], key: { N: { item: 'minecraft:gold_nugget' }, G: { item: 'minecraft:glass_pane' }, D: { tag: 'forge:dyes' } }, result: { item: 'winterbound:festive_ornament', count: 6 }, acceptMirrored: false }).id('winterbound:reborn/festive_ornament_mechanical')
  // Enchanted ornaments: a hand route (amethyst and glowstone) and a more efficient Ars Nouveau imbuement route.
  event.shapeless('winterbound:enchanted_ornament', ['winterbound:festive_ornament', 'minecraft:amethyst_shard', 'minecraft:glowstone_dust']).id('winterbound:reborn/enchanted_ornament')
  event.custom({ type: 'ars_nouveau:imbuement', input: { item: 'winterbound:festive_ornament' }, output: 'winterbound:enchanted_ornament', count: 2, source: 200, pedestalItems: [] }).id('winterbound:reborn/enchanted_ornament_imbuement')
  event.shapeless('winterbound:gift_hamper', ['#winterbound:hamper_food', '#winterbound:hamper_food', '#winterbound:hamper_food', 'winterbound:wrapping_paper', 'winterbound:ribbon', '#minecraft:wooden_slabs']).id('winterbound:reborn/gift_hamper')
  event.shaped('winterbound:festival_star', ['OGO', 'GLG', 'OGO'], { O: 'winterbound:festive_ornament', G: 'minecraft:gold_ingot', L: 'minecraft:glowstone' }).id('winterbound:reborn/festival_star')
  event.shaped('winterbound:advent_calendar', ['PPP', 'RNR', 'PPP'], { P: 'minecraft:paper', R: 'minecraft:red_dye', N: '#minecraft:planks' }).id('winterbound:reborn/advent_calendar')
})
ServerEvents.tags('item', event => {
  event.add('winterbound:hamper_food', ['minecraft:bread', 'minecraft:cookie', 'minecraft:pumpkin_pie', 'minecraft:apple', 'minecraft:baked_potato', '#winterbound:gingerbread_men', '#winterbound:candy_canes', '#winterbound:chocolate_bars', 'minecraft:honey_bottle', 'minecraft:sweet_berries'])
  event.add('winterbound:toys', 'winterbound:wooden_rocking_horse')
})

// ---- Festival square ----------------------------------------------------------------------------------------
BlockEvents.placed('winterbound:festival_star', event => {
  let server = event.server
  let st = wrLoad(server)
  if (!st || !event.player) return
  let b = event.block
  let r = wrProposeSite(st, { dim: String(event.level.dimension), x: b.x, y: b.y, z: b.z, by: String(event.player.username) })
  if (r === 'proposed') {
    wrSave(server, st)
    event.player.tell(Text.gold('[Festival] A Festival Star marks the heart of your square. When the square is ready, a host confirms it: ').append(Text.of('[Confirm the square]').aqua().clickRunCommand('/winterbound festival site confirm')))
  } else if (r === 'exists') event.player.tell(Text.gray('[Festival] The settlement already has a confirmed festival square. This star is just a decoration.'))
  else if (r === 'dimension') event.player.tell(Text.gray('[Festival] The festival square belongs in the Overworld. This star is just a decoration here.'))
})
BlockEvents.broken('winterbound:festival_star', event => {
  let st = wrLoad(event.server)
  if (!st) return
  let b = event.block
  if (st.site && st.site.dim === String(event.level.dimension) && wrRemoveSite(st, { x: b.x, y: b.y, z: b.z }) === 'removed') {
    wrSave(event.server, st)
    if (event.player) event.player.tell(Text.gray('[Festival] The festival square was released. Place a Festival Star to choose a new one.'))
  }
})

const wrFestivalStatus = (server, player) => {
  let st = wrLoad(server)
  let ledger = wrApi().load(server)
  if (!st || !ledger) return
  let ready = wrApi().reached(ledger, 'christmas_festival_ready')
  let celebrated = wrApi().reached(ledger, 'christmas_festival_celebrated')
  player.tell(Text.gold(`[Festival] ${celebrated ? 'The festival has been celebrated.' : ready ? 'Preparations are complete!' : 'Preparing: see /winterbound project.'}`))
  if (!st.site) { player.tell(Text.gray('  Build a festival square (tree, lights, stalls, a dining area, music), then place a Festival Star at its heart.')); return }
  player.tell(Text.gray(`  Square at ${st.site.x} ${st.site.y} ${st.site.z}${st.site.confirmed ? '' : ' (awaiting a host)'}; celebrations held: ${st.celebrations}.`))
  let check = wrCelebrationCheck(st, ready, celebrated, wrMarker(server, st.site, 'winterbound:festival_star'), wrNow(server))
  if (check === 'celebrate' || check === 'replay') player.tell(Text.yellow('  Everyone gathered? ').append(Text.of(check === 'celebrate' ? '[Begin the Christmas Festival]' : '[Celebrate again]').green().clickRunCommand('/winterbound festival celebrate')))
  else if (check === 'marker') player.tell(Text.red('  The Festival Star is missing or its chunk is not loaded.'))
  else if (check === 'cooldown') player.tell(Text.gray('  The square is still tidying up after the last celebration (one game day).'))
}

const wrCelebrationStep = (server, site, t) => {
  let at = wrAt(site)
  let c = cmd => server.runCommandSilent(`${at} ${cmd}`)
  if (t === 0) {
    c(`title @a[distance=..${WR_RADIUS}] title {"text":"The Christmas Festival","color":"red"}`)
    c(`title @a[distance=..${WR_RADIUS}] subtitle {"text":"Light the tree!","color":"green"}`)
    c('playsound minecraft:block.bell.use master @a[distance=..48] ~ ~ ~ 1 1')
  }
  if (t % 40 === 0) {
    c('particle minecraft:end_rod ~ ~6 ~ 0.6 4 0.6 0.02 40')
    c('particle minecraft:snowflake ~ ~5 ~ 6 3 6 0.01 60')
    c(`playsound minecraft:block.note_block.chime master @a[distance=..48] ~ ~ ~ 0.7 ${[1, 1.12, 1.26, 1.33, 1.5, 1.68][(t / 40) % 6]}`)
  }
  if (t % 120 === 60) c('summon minecraft:firework_rocket ~ ~2 ~ {LifeTime:30,FireworksItem:{id:"minecraft:firework_rocket",Count:1b,tag:{Fireworks:{Explosions:[{Type:4,Colors:[I;11743532,4312372,15790320]}]}}}}')
  if (t === 300) c(`title @a[distance=..${WR_RADIUS}] actionbar {"text":"The feast is served. The music starts.","color":"gold"}`)
  if (t === 600) c(`title @a[distance=..${WR_RADIUS}] actionbar {"text":"Gifts are exchanged under the tree.","color":"gold"}`)
}

const wrFinishCelebration = (server, st, run) => {
  let api = wrApi()
  let ledger = api.load(server)
  if (!ledger) return
  let site = st.site
  let present = wrNear(server, site, WR_RADIUS)
  if (run.kind === 'celebrate') {
    let shared = api.recordEventVictory(ledger, 'festival_celebration', api.window(server))
    present.forEach(p => { if (wrEligible(server, p)) api.grantKeyed(ledger, String(p.uuid), 'festival:attended', { item: 'winterbound:gift_hamper', count: 1 }) })
    api.save(server, ledger)
    console.info(`[Christmas Reborn] festival celebrated: shared ${shared}, ${present.length} present`)
  }
  // Recognise every role that prepared the workshop and the festival (from recorded contributions).
  let workers = Object.keys(ledger.contrib || {}).filter(u => (ledger.contrib[u].christmas_festival || 0) + (ledger.contrib[u].santas_workshop || 0) > 0).length
  present.forEach(p => {
    let mine = ledger.contrib[String(p.uuid)] || {}
    p.tell(Text.gold(`[Festival] Merry Christmas! ${workers} settler(s) prepared the workshop and the festival.` + ((mine.christmas_festival || mine.santas_workshop) ? ` Your share: ${(mine.santas_workshop || 0)} workshop and ${(mine.christmas_festival || 0)} festival points.` : '')))
  })
  server.players.forEach(p => api.deliver(server, p, api.load(server)))
}

// ---- Northern Star ceremony ---------------------------------------------------------------------------------
const wrCeremonyStatus = (server, player) => {
  let st = wrLoad(server)
  let ledger = wrApi().load(server)
  if (!st || !ledger) return
  let api = wrApi()
  let C = api.campaign()
  let restored = api.reached(ledger, 'northern_star_restored')
  player.tell(Text.gold(restored ? '[Northern Star] The Northern Star shines over the North again.' : '[Northern Star] The final ceremony'))
  if (!restored) ['longest_night_survived', 'santas_workshop_restored', 'christmas_festival_ready', 'christmas_festival_celebrated'].forEach(m => player.tell((api.reached(ledger, m) ? Text.green('  [x] ') : Text.gray('  [ ] ')).append(Text.of(m.replace(/_/g, ' ')))))
  let site = wrNightSite(server)
  let siteOk = !!site && wrMarker(server, site, 'winterbound:star_ward')
  let check = wrCeremonyCheck(st, siteOk, api.isOpen(ledger, 'northern_star'), restored, wrNow(server))
  if (check === 'restore') player.tell(Text.yellow('  At the Star Ward, with everyone gathered: ').append(Text.of('[Restore the Northern Star]').gold().clickRunCommand('/winterbound star restore')))
  else if (check === 'replay') player.tell(Text.gray('  You can watch the star rise again at the Star Ward: ').append(Text.of('[Watch]').aqua().clickRunCommand('/winterbound star restore')))
  else if (check === 'nosite') player.tell(Text.gray('  The ceremony takes place at the confirmed Star Ward, which must still stand.'))
}

const wrCeremonyStep = (server, site, t, fragments) => {
  let at = `execute in ${site.dim} positioned ${site.x + 0.5} ${site.y + 1} ${site.z + 0.5} run`
  let c = cmd => server.runCommandSilent(`${at} ${cmd}`)
  let ring = Math.max(1, Math.min(30, fragments))
  if (t === 0) {
    c('title @a[distance=..32] title {"text":"The Northern Star","color":"aqua"}')
    c('title @a[distance=..32] subtitle {"text":"Every fragment the settlement found returns to the sky","color":"white"}')
    c('playsound minecraft:block.beacon.activate master @a[distance=..64] ~ ~ ~ 1 0.8')
  }
  // One light per recovered fragment, lit in turn around the ward during the first 30 seconds.
  if (t < 600 && t % 20 === 0) {
    let i = Math.floor(t / 20)
    if (i < ring) {
      let a = (3.141592653589793 * 2 * i) / ring // no Math.PI in KubeJS Rhino
      c(`particle minecraft:end_rod ~${(Math.cos(a) * 6).toFixed(2)} ~1 ~${(Math.sin(a) * 6).toFixed(2)} 0.1 0.4 0.1 0.01 12`)
      c(`playsound minecraft:block.amethyst_block.chime master @a[distance=..48] ~ ~ ~ 1 ${(0.8 + i * 0.03).toFixed(2)}`)
    }
  }
  if (t >= 600 && t % 10 === 0) c(`particle minecraft:end_rod ~ ~${2 + ((t - 600) / 10) % 30} ~ 0.15 0.5 0.15 0.01 8`)
  if (t === 900) {
    c('particle minecraft:firework ~ ~32 ~ 3 2 3 0.1 300 force')
    c('playsound minecraft:ui.toast.challenge_complete master @a[distance=..64] ~ ~ ~ 1 1')
  }
}

const wrFinishCeremony = (server, run, site) => {
  let api = wrApi()
  let ledger = api.load(server)
  if (!ledger) return
  let present = server.players.filter(p => String(p.level.dimension) === site.dim && Math.hypot(p.x - site.x, p.z - site.z) <= 32)
  if (run.kind === 'restore') {
    let shared = api.recordEventVictory(ledger, 'northern_star', api.window(server))
    present.forEach(p => { if (wrEligible(server, p)) api.grantKeyed(ledger, String(p.uuid), 'star:witness', { item: 'winterbound:northern_star_topper', count: 1 }) })
    api.save(server, ledger)
    console.info(`[Christmas Reborn] Northern Star restored: shared ${shared}`)
    server.players.forEach(p => {
      p.tell(Text.aqua('[Northern Star] The star is whole again. The winter stays, the snow stays, and so does Christmas: now it belongs to everyone who rebuilt the North.'))
      p.tell(Text.gray('  The story is complete. Every craft, collection and challenge remains open; see the Beyond the Star chapter for what comes next.'))
      api.deliver(server, p, api.load(server))
    })
  }
}

// ---- Ticking sequences --------------------------------------------------------------------------------------
ServerEvents.tick(event => {
  let server = event.server
  if (server.tickCount % 10 !== 0) return
  let st = wrLoad(server)
  if (!st || (!st.running && !st.ceremony)) return
  let now = wrNow(server)
  if (st.running) {
    let t = now - st.running.start
    if (!st.site || t < 0 || t > WR_CELEBRATION_TICKS + 40 || !wrMarker(server, st.site, 'winterbound:festival_star')) {
      wrAbortCelebration(st); wrSave(server, st)
      server.players.forEach(p => p.tell(Text.gray('[Festival] The celebration stopped because the Festival Star is gone or its square is no longer loaded. Nothing was recorded; the host can start again.')))
      return
    }
    wrCelebrationStep(server, st.site, Math.floor(t / 10) * 10)
    if (t >= WR_CELEBRATION_TICKS) { let run = wrEndCelebration(st); wrSave(server, st); wrFinishCelebration(server, st, run) }
  }
  if (st.ceremony) {
    let site = wrNightSite(server)
    let t = now - st.ceremony.start
    if (!site || t < 0 || t > WR_CEREMONY_TICKS + 40 || !wrMarker(server, site, 'winterbound:star_ward')) {
      wrAbortCeremony(st); wrSave(server, st)
      server.players.forEach(p => p.tell(Text.gray('[Northern Star] The ceremony paused because the Star Ward is gone or no longer loaded. Nothing was recorded; the host can begin again.')))
      return
    }
    let ledger = wrApi().load(server)
    wrCeremonyStep(server, site, Math.floor(t / 10) * 10, ledger ? wrApi().fragmentsApplied(ledger) : 12)
    if (t >= WR_CEREMONY_TICKS) { let run = wrEndCeremony(st); wrSave(server, st); wrFinishCeremony(server, run, site) }
  }
})
ServerEvents.loaded(event => {
  let st = wrLoad(event.server)
  if (st && wrRecover(st)) { wrSave(event.server, st); console.info('[Christmas Reborn] an interrupted celebration or ceremony was cancelled without recording anything') }
})

// ---- Commands -----------------------------------------------------------------------------------------------
ServerEvents.commandRegistry(event => {
  let { commands: Commands } = event
  let Strings = Java.loadClass('com.mojang.brigadier.arguments.StringArgumentType')
  event.register(Commands.literal('winterbound')
    .then(Commands.literal('festival')
      .executes(ctx => { if (ctx.source.player) wrFestivalStatus(ctx.source.server, ctx.source.player); return 1 })
      .then(Commands.literal('site').then(Commands.literal('confirm').executes(ctx => {
        let src = ctx.source
        if (!wrCanHost(src)) { src.sendFailure(Text.of('Only the host or an operator can confirm the festival square.')); return 0 }
        let st = wrLoad(src.server)
        if (!st) return 0
        let r = wrConfirmSite(st, src.player ? String(src.player.username) : 'console')
        wrSave(src.server, st)
        src.sendSuccess(Text.gold(r === 'confirmed' ? '[Festival] The festival square is confirmed. Nothing is built or changed there; effects are only light and sound.' : r === 'none' ? '[Festival] Place a Festival Star in your square first.' : '[Festival] The square is already confirmed.'), false)
        return r === 'confirmed' ? 1 : 0
      })))
      .then(Commands.literal('celebrate').executes(ctx => {
        let src = ctx.source
        let server = src.server
        if (!wrCanHost(src)) { src.sendFailure(Text.of('The host or an operator starts the festival when everyone is ready.')); return 0 }
        let st = wrLoad(server)
        let ledger = wrApi().load(server)
        if (!st || !ledger) return 0
        let check = wrCelebrationCheck(st, wrApi().reached(ledger, 'christmas_festival_ready'), wrApi().reached(ledger, 'christmas_festival_celebrated'), st.site ? wrMarker(server, st.site, 'winterbound:festival_star') : false, wrNow(server))
        if (check !== 'celebrate' && check !== 'replay') { src.sendFailure(Text.of('The festival cannot start: ' + check + '. See /winterbound festival.')); return 0 }
        if (check === 'celebrate' && !wrApi().isOpen(ledger, 'festival_celebration')) { src.sendFailure(Text.of('The festival is not open in this world yet.')); return 0 }
        wrBeginCelebration(st, check, wrNow(server))
        wrSave(server, st)
        return 1
      })))
    .then(Commands.literal('star')
      .executes(ctx => { if (ctx.source.player) wrCeremonyStatus(ctx.source.server, ctx.source.player); return 1 })
      .then(Commands.literal('restore').executes(ctx => {
        let src = ctx.source
        let server = src.server
        if (!wrCanHost(src)) { src.sendFailure(Text.of('The host or an operator begins the ceremony when everyone is gathered.')); return 0 }
        let st = wrLoad(server)
        let ledger = wrApi().load(server)
        if (!st || !ledger) return 0
        let site = wrNightSite(server)
        let check = wrCeremonyCheck(st, !!site && wrMarker(server, site, 'winterbound:star_ward'), wrApi().isOpen(ledger, 'northern_star'), wrApi().reached(ledger, 'northern_star_restored'), wrNow(server))
        if (check !== 'restore' && check !== 'replay') { src.sendFailure(Text.of('The ceremony cannot begin: ' + check + '. See /winterbound star.')); return 0 }
        wrBeginCeremony(st, check, wrNow(server))
        wrSave(server, st)
        return 1
      })))
    .then(Commands.literal('campaign').requires(s => s.hasPermission(2)).then(Commands.literal('preview').then(Commands.argument('act', Strings.word())
      .then(Commands.literal('on').executes(ctx => wrPreview(ctx, true))).then(Commands.literal('off').executes(ctx => wrPreview(ctx, false)))))))
})
const wrPreview = (ctx, on) => {
  let api = wrApi()
  let act = String(Java.loadClass('com.mojang.brigadier.arguments.StringArgumentType').getString(ctx, 'act'))
  let C = api.campaign()
  if (!C.actGates || C.actGates[act] !== 'preview') { ctx.source.sendFailure(Text.of('That act is not in preview.')); return 0 }
  let ledger = api.load(ctx.source.server)
  if (!ledger) return 0
  ledger.flags['preview:' + act] = !!on
  ledger.log.push({ k: 'preview', a: act, on: !!on, op: ledger.ops })
  api.save(ctx.source.server, ledger)
  ctx.source.sendSuccess(Text.yellow(`[WinterBound] Preview of ${act} is ${on ? 'ON for this world (testing only; progress here is not normal play)' : 'off'}.`), false)
  return 1
}
