// WinterBound event-backed quest tasks (original). FTB Quests custom tasks matched by tag:
//   winterbound_first_offering  personal: you have made at least one community offering (reads the ledger)
//   winterbound_ritual_running  personal: you inspect an already-running Ars ritual brazier
//   winterbound_gun_practice    personal: hostile mobs you defeated with TaCZ bullets (counts to 5)
//   winterbound_ritual_operated personal: you activate a brazier you placed in eligible play
//   winterbound_gift_given      personal: gifts you gave that someone else unwrapped or a villager received (counts to 3)
//   winterbound_rode_train      personal: you rode an assembled Create train (observation)
//   winterbound_shield_block    personal: hostile attacks you blocked with a shield (counts to 5)
//   winterbound_contract_<id>   personal: the world ledger records at least one delivery of that contract by you
// Each check runs on the server for the viewing player only, so progress stays personal.

const wbTaskTags = task => String(task.getTags ? task.getTags() : '')
const wbContractTag = tags => { let m = /winterbound_contract_([a-z_]+)/.exec(tags); return m ? m[1] : null }
const wbTaskEligible = player => !!global.wbProductionEligibility && !global.wbProductionEligibility(player.server, player)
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
    } else if (tags.indexOf('winterbound_rode_train') >= 0) {
      event.setMaxProgress(1)
      event.setCheckTimer(20)
      event.setCheck((data, player) => {
        if (Number(data.getProgress()) >= 1) return
        let vehicle = player.vehicle
        if (vehicle && String(vehicle.type).indexOf('carriage_contraption') >= 0) data.setProgress(1)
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
  let hostile = false
  try { hostile = !!event.entity.isMonster() } catch (e) { hostile = false }
  if (!hostile) return
  player.persistentData.putInt('winterbound_production_gun_kills', Math.min(1000, Number(player.persistentData.getInt('winterbound_production_gun_kills')) + 1))
})

// Shield blocks: an attack from a hostile creature while the player is actively blocking with a shield.
// Attack events fire before vanilla resolves the block, so a hit that the shield absorbs still counts here.
EntityEvents.hurt(event => {
  const player = event.entity
  if (!player || !player.isPlayer() || !wbTaskEligible(player)) return
  let blocking = false
  try { blocking = !!player.isBlocking() } catch (e) { blocking = false }
  if (!blocking) return
  const attacker = event.source.actual
  let hostile = false
  try { hostile = !!attacker && !attacker.isPlayer() && !!attacker.isMonster() } catch (e) { hostile = false }
  if (!hostile) return
  player.persistentData.putInt('winterbound_shield_blocks', Math.min(1000, Number(player.persistentData.getInt('winterbound_shield_blocks')) + 1))
})
