// WinterBound event-backed quest tasks (original). FTB Quests custom tasks matched by tag:
//   winterbound_first_offering  personal: you have made at least one community offering (reads the ledger)
//   winterbound_ritual_running  personal: you inspect an already-running Ars ritual brazier
//   winterbound_gun_practice    personal: hostile mobs you defeated with TaCZ bullets (counts to 5)
//   winterbound_ritual_operated personal: you activate a brazier you placed in eligible play
//   winterbound_mixer_built     personal: you placed a Create mechanical mixer yourself in eligible play (proof for A Sweet Production Line)
//   winterbound_boiler_heating personal: you stand under a roof within 16 blocks of a lit boiler you placed (redstone-powered, fuelled), with a smokestack on it (RC2, lit check RC3)
//   winterbound_armor_lined    personal: you carry or wear armour with at least one Cold Sweat lining (owner RC3 playtest: the
//                               sewing-table advancement is skipped when the result is shift-clicked out)
//   winterbound_gift_given      personal: gifts you gave that someone else unwrapped or a villager received (counts to 3)
//   winterbound_rode_train      personal: you rode a Create train at least 48 blocks in one trip
//   winterbound_rail_journey    personal: you rode a Create train at least 600 blocks in one trip (0.5.0)
//   winterbound_boss_<key>      personal: you wounded that boss and were nearby when it died (WB_CAMPAIGN.bosses)
//   winterbound_sky_survey_<n>  personal: night-sky surveys from n different regions (55_echoes.js)
//   winterbound_gifts_<n>, winterbound_rituals_<n>, winterbound_shield_blocks_<n>, winterbound_gun_kills_<n>
//                               personal: counted versions of the gift, own-ritual, shield and firearm evidence
//   winterbound_contributed_<project>  personal: the ledger records an offering by you to that project
//   winterbound_fragment_finder personal: the ledger names you as the finder of a Star Fragment
//   winterbound_shard_<source>  world: that Star Fragment source (frag_<source>) has been recovered by anyone (0.10)
//   winterbound_shield_block    personal: hostile attacks you blocked with a shield (counts to 5)
//   winterbound_contract_<id>   personal: the world ledger records at least one delivery of that contract by you
//   winterbound_commission_opened  personal: you opened a Northern Commission desk (0.10)
//   winterbound_project_gift_<project>  personal: your gift from that finished project is waiting or delivered (0.10)
//   winterbound_project_supplies_<project>  shared: the project's construction delivery has been collected (0.10)
// Each check runs on the server for the viewing player only, so progress stays personal.

const wbTaskTags = task => String(task.getTags ? task.getTags() : '')
// Counted families: winterbound_<kind>_<n>. Values come from server-side records only.
const wbCountedTag = tags => { let m = /winterbound_(sky_survey|gifts|rituals|shield_blocks|gun_kills)_([0-9]+)/.exec(tags); return m ? { kind: m[1], n: Math.max(1, Number(m[2])) } : null }
const wbCountedValue = (player, kind) => {
  if (kind === 'sky_survey') return Number(player.persistentData.getCompound('winterbound_surveys').size())
  if (kind === 'gifts') return global.wbGiftsGiven ? Number(global.wbGiftsGiven(player.server, player.uuid)) : 0
  if (kind === 'rituals') return Number(player.persistentData.getInt('winterbound_ritual_operations'))
  if (kind === 'shield_blocks') return Number(player.persistentData.getInt('winterbound_shield_blocks'))
  if (kind === 'gun_kills') return Number(player.persistentData.getInt('winterbound_production_gun_kills'))
  return 0
}
const wbBossTag = tags => { let m = /winterbound_boss_([a-z_]+)/.exec(tags); return m && global.WB_CAMPAIGN.bosses[m[1]] ? m[1] : null }
const wbContractTag = tags => { let m = /winterbound_contract_([a-z_]+)/.exec(tags); return m ? m[1] : null }
const wbTaskEligible = player => !!global.wbProductionEligibility && !global.wbProductionEligibility(player.server, player)
// Lined for the Long Night (owner RC3 playtest): Cold Sweat's insulate_armor advancement fires only when the sewing
// table result is taken by hand, not shift-clicked. Read the linings on the armour itself instead.
let WB_CS_INSULATION = null
try { WB_CS_INSULATION = Java.loadClass('com.momosoftworks.coldsweat.common.capability.handler.ItemInsulationManager') } catch (e) { console.error('[WinterBound quests] Cold Sweat insulation lookup unavailable: ' + e) }
const wbArmorLined = player => {
  if (!WB_CS_INSULATION) return false
  let inv = player.inventory
  for (let i = 0; i < inv.getContainerSize(); i++) {
    let stack = inv.getItem(i)
    if (!stack || stack.isEmpty()) continue
    try { if (WB_CS_INSULATION.getAppliedArmorInsulators(stack).size() > 0) return true } catch (e) { }
  }
  return false
}
const wbBrazierRunning = block => {
  let nbt = block.entityData
  if (!nbt || !nbt.ritualID || !nbt.context) return false
  let ctx = nbt.context
  return Number(ctx.started) === 1 && Number(ctx.needsMana) !== 1 && Number(ctx.complete) !== 1
}
const wbRitualPlaceKey = block => String(block.level.dimension) + '|' + String(block.pos)

// Interaction-backed observation, and a stronger placed-by-me activation proof. Only one block
// is rechecked two ticks after an eligible action; no periodic radius scans are performed.
// Placed-brazier ownership lives in server data so a broken brazier's record is removed for everyone
// (stale records cannot be inherited by whoever builds on the same spot). Capped at 512 records.
const wbBrazierOwners = server => server.persistentData.getCompound('winterbound_brazier_owners')
const wbSaveBrazierOwners = (server, owners) => server.persistentData.put('winterbound_brazier_owners', owners)
BlockEvents.placed('ars_nouveau:ritual_brazier', event => {
  if (!event.player || !wbTaskEligible(event.player)) return
  let owners = wbBrazierOwners(event.server)
  if (owners.size() >= 512) return
  owners.putString(wbRitualPlaceKey(event.block), String(event.player.uuid))
  wbSaveBrazierOwners(event.server, owners)
})
// Proof for the chocolate-line share: bars bought from a friend no longer earn it (journey review, shortcut 1).
BlockEvents.placed('create:mechanical_mixer', event => {
  if (!event.player || !wbTaskEligible(event.player)) return
  event.player.persistentData.putInt('winterbound_mixer_proof', Math.min(1000, Number(event.player.persistentData.getInt('winterbound_mixer_proof')) + 1))
})
// Heat for the Whole House (RC2): remember up to 8 boilers each player placed, so the check reads only those blocks.
const wbBoilerKey = 'winterbound_boilers'
BlockEvents.placed('cold_sweat:boiler', event => {
  const p = event.player
  if (!p || !wbTaskEligible(p)) return
  const list = String(p.persistentData.getString(wbBoilerKey) || '').split(';').filter(x => x.length)
  const here = String(event.level.dimension) + '|' + event.block.x + '|' + event.block.y + '|' + event.block.z
  if (list.indexOf(here) < 0) list.push(here)
  p.persistentData.putString(wbBoilerKey, list.slice(-8).join(';'))
})
const wbBoilerHeating = player => {
  const list = String(player.persistentData.getString(wbBoilerKey) || '').split(';').filter(x => x.length)
  if (!list.length) return false
  const level = player.level
  const dim = String(level.dimension)
  const pos = player.blockPosition()
  if (level.canSeeSky(pos.above())) return false
  return list.some(entry => {
    const [d, x, y, z] = entry.split('|')
    if (d !== dim) return false
    const dx = Number(x) - Number(pos.x), dy = Number(y) - Number(pos.y), dz = Number(z) - Number(pos.z)
    if (dx * dx + dy * dy + dz * dz > 256) return false
    const boiler = level.getBlock(Number(x), Number(y), Number(z))
    if (String(boiler.id) !== 'cold_sweat:boiler') return false
    if (String(level.getBlock(Number(x), Number(y) + 1, Number(z)).id) !== 'cold_sweat:smokestack') return false
    // RC3 manual mode: Cold Sweat lights the boiler (LIT=true) only while it is powered by redstone and burning hot
    // fuel, so 'lit' is the proof that it is heating. HotFuel is checked too in case another mod sets the state.
    if (String(boiler.properties.get('lit')) !== 'true') return false
    const nbt = boiler.entityData
    return !!nbt && Number(nbt.getInt('HotFuel')) > 0
  })
}
BlockEvents.broken('ars_nouveau:ritual_brazier', event => {
  let owners = wbBrazierOwners(event.server)
  let key = wbRitualPlaceKey(event.block)
  if (!owners.contains(key)) return
  owners.remove(key)
  wbSaveBrazierOwners(event.server, owners)
})
// Session-local probe throttle keyed by player; game time is monotonic within a world and is not reset by restarts.
const wbRitualProbe = {}
BlockEvents.rightClicked('ars_nouveau:ritual_brazier', event => {
  if (event.hand !== 'MAIN_HAND' || !event.player || !wbTaskEligible(event.player)) return
  let player = event.player
  if (wbBrazierRunning(event.block)) { player.persistentData.putBoolean('winterbound_ritual_observed', true); return }
  let owners = wbBrazierOwners(event.server)
  if (String(owners.getString(wbRitualPlaceKey(event.block))) !== String(player.uuid)) return
  let now = Number(event.level.time)
  let uuid = String(player.uuid)
  if (wbRitualProbe[uuid] !== undefined && now >= wbRitualProbe[uuid] && now - wbRitualProbe[uuid] < 10) return
  wbRitualProbe[uuid] = now
  let block = event.block
  event.server.scheduleInTicks(2, () => {
    if (!wbTaskEligible(player) || !wbBrazierRunning(block)) return
    player.persistentData.putBoolean('winterbound_ritual_observed', true)
    player.persistentData.putInt('winterbound_ritual_operations', Math.min(1000, Number(player.persistentData.getInt('winterbound_ritual_operations')) + 1))
  })
})

try {
  FTBQuestsEvents.customTask(event => {
    const tags = wbTaskTags(event.getTask())
    if (tags.indexOf('winterbound_first_offering') >= 0) {
      event.setMaxProgress(1)
      event.setCheckTimer(40)
      event.setCheck((data, player) => {
        let raw = player.server.persistentData.getString('winterbound_campaign')
        if (!raw || !raw.length) return
        let state = JSON.parse(raw)
        let mine = state.contrib ? state.contrib[String(player.uuid)] : null
        let given = 0
        if (mine) Object.keys(mine).forEach(k => { given += mine[k] })
        if (given > 0 && Number(data.getProgress()) < 1) data.setProgress(1)
      })
    } else if (tags.indexOf('winterbound_ritual_running') >= 0) {
      event.setMaxProgress(1)
      event.setCheckTimer(40)
      event.setCheck((data, player) => {
        if (Number(data.getProgress()) >= 1) return
        if (wbTaskEligible(player) && player.persistentData.getBoolean('winterbound_ritual_observed')) data.setProgress(1)
      })
    } else if (tags.indexOf('winterbound_mixer_built') >= 0) {
      event.setMaxProgress(1)
      event.setCheckTimer(40)
      event.setCheck((data, player) => {
        if (wbTaskEligible(player) && player.persistentData.getInt('winterbound_mixer_proof') > 0 && Number(data.getProgress()) < 1) data.setProgress(1)
      })
    } else if (tags.indexOf('winterbound_armor_lined') >= 0) {
      event.setMaxProgress(1)
      event.setCheckTimer(40)
      event.setCheck((data, player) => {
        if (Number(data.getProgress()) < 1 && wbArmorLined(player)) data.setProgress(1)
      })
    } else if (tags.indexOf('winterbound_boiler_heating') >= 0) {
      event.setMaxProgress(1)
      event.setCheckTimer(40)
      event.setCheck((data, player) => {
        if (Number(data.getProgress()) < 1 && wbTaskEligible(player) && wbBoilerHeating(player)) data.setProgress(1)
      })
    } else if (tags.indexOf('winterbound_ritual_operated') >= 0) {
      event.setMaxProgress(1)
      event.setCheckTimer(40)
      event.setCheck((data, player) => {
        if (wbTaskEligible(player) && player.persistentData.getInt('winterbound_ritual_operations') > 0 && Number(data.getProgress()) < 1) data.setProgress(1)
      })
    } else if (tags.indexOf('winterbound_gift_given') >= 0) {
      event.setMaxProgress(3)
      event.setCheckTimer(40)
      event.setCheck((data, player) => {
        if (!global.wbGiftsGiven) return
        let n = Math.min(3, global.wbGiftsGiven(player.server, player.uuid))
        if (n > 0) player.persistentData.putInt('winterbound_gift_proof', n)
        if (Number(data.getProgress()) < n) data.setProgress(n)
      })
    } else if (tags.indexOf('winterbound_rode_train') >= 0 || tags.indexOf('winterbound_rail_journey') >= 0) {
      let need = tags.indexOf('winterbound_rail_journey') >= 0 ? 600 : 48
      event.setMaxProgress(1)
      event.setCheckTimer(20)
      event.setCheck((data, player) => {
        if (Number(data.getProgress()) < 1 && Number(player.persistentData.getInt('winterbound_ride_best')) >= need) data.setProgress(1)
      })
    } else if (wbCountedTag(tags)) {
      let c = wbCountedTag(tags)
      event.setMaxProgress(c.n)
      event.setCheckTimer(40)
      event.setCheck((data, player) => {
        let have = Math.min(c.n, wbCountedValue(player, c.kind))
        if (have > 0 && c.kind === 'gifts') player.persistentData.putInt('winterbound_gift_proof', Math.max(have, Number(player.persistentData.getInt('winterbound_gift_proof'))))
        if (Number(data.getProgress()) < have) data.setProgress(have)
      })
    } else if (wbBossTag(tags)) {
      let key = wbBossTag(tags)
      let def = global.WB_CAMPAIGN.bosses[key]
      let need = def && def.count ? def.count : 1
      event.setMaxProgress(need)
      event.setCheckTimer(40)
      event.setCheck((data, player) => {
        let have = Math.min(need, Number(player.persistentData.getCompound('winterbound_bosses').getInt(key)))
        if (Number(data.getProgress()) < have) data.setProgress(have)
      })
    } else if (/winterbound_commission_opened/.test(tags)) {
      // 0.10: you opened a Northern Commission desk (32_commission.js sets the flag).
      event.setMaxProgress(1)
      event.setCheckTimer(40)
      event.setCheck((data, player) => { if (Number(data.getProgress()) < 1 && player.persistentData.getBoolean('winterbound_commission_opened')) data.setProgress(1) })
    } else if (/winterbound_project_(gift|supplies)_([a-z_]+)/.test(tags)) {
      // 0.10: your personal gift from a finished project exists (pending or delivered), or the world's construction
      // delivery for it has been collected by anyone.
      let m = /winterbound_project_(gift|supplies)_([a-z_]+)/.exec(tags)
      event.setMaxProgress(1)
      event.setCheckTimer(40)
      event.setCheck((data, player) => {
        if (Number(data.getProgress()) >= 1 || !global.wbLedgerApi) return
        let state = global.wbLedgerApi.load(player.server)
        if (!state) return
        let ok = m[1] === 'gift' ? global.wbLedgerApi.hasGift(state, String(player.uuid), m[2]) : global.wbLedgerApi.deliveryState(state, m[2]) === 'collected'
        if (ok) data.setProgress(1)
      })
    } else if (/winterbound_contributed_([a-z_]+)/.test(tags)) {
      let pid = /winterbound_contributed_([a-z_]+)/.exec(tags)[1]
      event.setMaxProgress(1)
      event.setCheckTimer(40)
      event.setCheck((data, player) => {
        if (Number(data.getProgress()) >= 1) return
        let raw = player.server.persistentData.getString('winterbound_campaign')
        if (!raw || !raw.length) return
        let mine = JSON.parse(raw).contrib
        mine = mine ? mine[String(player.uuid)] : null
        if (mine && mine[pid] > 0) data.setProgress(1)
      })
    } else if (/winterbound_night_/.test(tags)) {
      // Longest Night personal records (61_longest_night.js): site, role totals, best wave, victories.
      let m = /winterbound_night_(site|role_([a-z]+)_([0-9]+)|wave_([0-9]+)|victory_([a-z]+)|flawless|all_roles|support_victory)/.exec(tags)
      let need = m && m[3] ? Number(m[3]) : m && m[4] ? Number(m[4]) : 1
      event.setMaxProgress(need)
      event.setCheckTimer(40)
      event.setCheck((data, player) => {
        if (!m || Number(data.getProgress()) >= need) return
        let have = 0
        if (m[1] === 'site') {
          let raw = player.server.persistentData.getString('winterbound_night')
          have = raw && raw.length && JSON.parse(raw).site && JSON.parse(raw).site.confirmed ? 1 : 0
        } else {
          let best = player.persistentData.getCompound('winterbound_night')
          if (m[2]) have = Number(best.getInt('role_' + m[2]))
          else if (m[4]) have = Number(best.getInt('wave'))
          else if (m[5]) have = (m[5] === 'any' ? Object.keys(global.WB_NIGHT.difficulties).some(d => best.getBoolean('victory_' + d)) : best.getBoolean('victory_' + m[5])) ? 1 : 0
          else have = best.getBoolean(m[1]) ? 1 : 0
        }
        have = Math.min(need, have)
        if (Number(data.getProgress()) < have) data.setProgress(have)
      })
    } else if (/winterbound_shard_[a-z0-9_]+/.test(tags)) {
      // World-wide: the shard has been recovered (or heard as an echo) by anyone on the server.
      let fid = 'frag_' + /winterbound_shard_([a-z0-9_]+)/.exec(tags)[1]
      event.setMaxProgress(1)
      event.setCheckTimer(40)
      event.setCheck((data, player) => {
        if (Number(data.getProgress()) >= 1) return
        let raw = player.server.persistentData.getString('winterbound_campaign')
        if (!raw || !raw.length) return
        let frags = JSON.parse(raw).fragments || {}
        if (frags[fid]) data.setProgress(1)
      })
    } else if (tags.indexOf('winterbound_fragment_finder') >= 0) {
      event.setMaxProgress(1)
      event.setCheckTimer(40)
      event.setCheck((data, player) => {
        if (Number(data.getProgress()) >= 1) return
        let raw = player.server.persistentData.getString('winterbound_campaign')
        if (!raw || !raw.length) return
        let frags = JSON.parse(raw).fragments || {}
        let me = String(player.uuid)
        if (Object.keys(frags).some(k => frags[k].u === me)) data.setProgress(1)
      })
    } else if (tags.indexOf('winterbound_shield_block') >= 0) {
      event.setMaxProgress(5)
      event.setCheckTimer(20)
      event.setCheck((data, player) => {
        let n = Math.min(5, Number(player.persistentData.getInt('winterbound_shield_blocks')))
        if (Number(data.getProgress()) < n) data.setProgress(n)
      })
    } else if (wbContractTag(tags)) {
      let cid = wbContractTag(tags)
      event.setMaxProgress(1)
      event.setCheckTimer(40)
      event.setCheck((data, player) => {
        if (Number(data.getProgress()) >= 1) return
        let raw = player.server.persistentData.getString('winterbound_campaign')
        if (!raw || !raw.length) return
        let state = JSON.parse(raw)
        let mine = state.contracts ? state.contracts[String(player.uuid)] : null
        if (mine && mine[cid]) data.setProgress(1)
      })
    } else if (tags.indexOf('winterbound_gun_practice') >= 0) {
      event.setMaxProgress(5)
      event.setCheckTimer(20)
      event.setCheck((data, player) => {
        let n = Math.min(5, Number(player.persistentData.getInt('winterbound_production_gun_kills')))
        if (Number(data.getProgress()) < n) data.setProgress(n)
      })
    }
  })
} catch (e) {
  console.error(`[WinterBound tasks] FTB Quests custom tasks unavailable: ${e}`)
}

// Count hostile mobs a player defeats with TaCZ bullets (personal persistent data).
EntityEvents.death(event => {
  const source = event.source
  const player = source.actual
  if (!player || !player.isPlayer() || !wbTaskEligible(player)) return
  const direct = source.immediate
  if (!direct || String(direct.type).indexOf('tacz:bullet') < 0) return
  if (event.entity.tags.contains('wb_night')) return
  let hostile = false
  try { hostile = !!event.entity.isMonster() } catch (e) { hostile = false }
  if (!hostile) return
  player.persistentData.putInt('winterbound_production_gun_kills', Math.min(1000, Number(player.persistentData.getInt('winterbound_production_gun_kills')) + 1))
})

// Successful shield blocks are recorded by startup_scripts/45_boss_damage.js (Forge ShieldBlockEvent).

// ---- Rail journeys (0.5.0) ---------------------------------------------------------------------------------
// While an eligible player rides a Create carriage, the horizontal distance from where they boarded is checked once
// a second; the best single-trip distance is kept. Sitting in a parked train never moves away from the start.
PlayerEvents.tick(event => {
  const player = event.player
  if (player.age % 20 !== 0) return
  const data = player.persistentData
  let vehicle = player.vehicle
  let riding = vehicle && String(vehicle.type).indexOf('carriage_contraption') >= 0
  if (!riding) { if (data.contains('winterbound_ride_start')) data.remove('winterbound_ride_start'); return }
  if (!wbTaskEligible(player)) return
  let dim = String(player.level.dimension)
  let start = data.getCompound('winterbound_ride_start')
  if (!data.contains('winterbound_ride_start') || String(start.getString('d')) !== dim) {
    let fresh = data.getCompound('winterbound_ride_fresh')
    fresh.putDouble('x', player.x); fresh.putDouble('z', player.z); fresh.putString('d', dim)
    data.put('winterbound_ride_start', fresh)
    return
  }
  let dist = Math.floor(Math.hypot(player.x - Number(start.getDouble('x')), player.z - Number(start.getDouble('z'))))
  if (dist > Number(data.getInt('winterbound_ride_best'))) data.putInt('winterbound_ride_best', Math.min(100000, dist))
})

// ---- Boss participation (0.6.0: applied damage) -------------------------------------------------------------
// startup_scripts/45_boss_damage.js records, per eligible player, positive post-mitigation damage attributed to a listed boss (after
// immunity and armour) and their last hit time. When the boss dies, a player is credited if they dealt at least
// min(20, 5% of its maximum health), hit it within the last 60 s, are online in the same dimension and within the
// boss radius (default 64) and are still eligible. Killing blows are neither required nor sufficient. Event-spawned
// mobs (tag wb_night) never credit. Records are personal persistent data, capped at 100 per boss.
const WB_BOSS_RECENT_TICKS = 1200
const wbBossKey = entity => {
  let type = String(entity.type)
  let found = null
  let bosses = global.WB_CAMPAIGN && global.WB_CAMPAIGN.bosses
  if (!bosses) return null
  Object.keys(bosses).forEach(k => { if (!found && bosses[k].entity === type) found = k })
  return found
}
global.wbBossShareMet = (dealt, maxHealth) => Number(dealt) >= Math.min(20, 0.05 * Number(maxHealth))
EntityEvents.death(event => {
  const entity = event.entity
  const key = wbBossKey(entity)
  if (!key || entity.tags.contains('wb_night')) return
  const def = global.WB_CAMPAIGN.bosses[key]
  const radius = def.radius || 64
  const dmg = entity.persistentData.getCompound('winterbound_dmg')
  const last = entity.persistentData.getCompound('winterbound_dmg_t')
  const now = Number(entity.level.time)
  const maxHealth = Number(entity.maxHealth)
  let dim = String(entity.level.dimension)
  entity.server.players.forEach(p => {
    let uuid = String(p.uuid)
    if (!dmg.contains(uuid)) return
    let dealt = Number(dmg.getFloat(uuid))
    let ago = now - Number(last.getLong(uuid))
    if (!global.wbBossShareMet(dealt, maxHealth) || ago > WB_BOSS_RECENT_TICKS) { console.info(`[WinterBound bosses] ${p.username} not credited for ${key}: dealt ${dealt.toFixed(1)}, last hit ${ago} ticks ago`); return }
    if (String(p.level.dimension) !== dim || !wbTaskEligible(p)) return
    if (Math.hypot(p.x - entity.x, p.y - entity.y, p.z - entity.z) > radius) return
    let rec = p.persistentData.getCompound('winterbound_bosses')
    rec.putInt(key, Math.min(100, Number(rec.getInt(key)) + 1))
    p.persistentData.put('winterbound_bosses', rec)
    console.info(`[WinterBound bosses] ${p.username} credited for ${key} (dealt ${dealt.toFixed(1)})`)
  })
})
