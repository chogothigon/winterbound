// WinterBound event-backed quest tasks (original). FTB Quests custom tasks matched by tag:
//   winterbound_first_offering  personal: you have made at least one community offering (reads the ledger)
//   winterbound_ritual_running  personal: you inspect an already-running Ars ritual brazier
//   winterbound_gun_practice    personal: hostile mobs you defeated with TaCZ bullets (counts to 5)
//   winterbound_ritual_operated personal: you activate a brazier you placed in eligible play
// Each check runs on the server for the viewing player only, so progress stays personal.

const wbTaskTags = task => String(task.getTags ? task.getTags() : '')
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
BlockEvents.placed('ars_nouveau:ritual_brazier', event => {
  if (!event.player || !wbTaskEligible(event.player)) return
  event.player.persistentData.putString('winterbound_last_ritual_placed', wbRitualPlaceKey(event.block))
})
BlockEvents.rightClicked('ars_nouveau:ritual_brazier', event => {
  if (event.hand !== 'MAIN_HAND' || !event.player || !wbTaskEligible(event.player)) return
  let player = event.player
  if (wbBrazierRunning(event.block)) { player.persistentData.putBoolean('winterbound_ritual_observed', true); return }
  if (String(player.persistentData.getString('winterbound_last_ritual_placed')) !== wbRitualPlaceKey(event.block)) return
  let now = Number(event.server.tickCount)
  if (player.persistentData.getInt('winterbound_ritual_probe_tick') > now - 10) return
  player.persistentData.putInt('winterbound_ritual_probe_tick', now)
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
