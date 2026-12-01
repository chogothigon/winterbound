// WinterBound event-backed quest tasks (original). FTB Quests custom tasks matched by tag:
//   winterbound_first_offering  personal: you have made at least one community offering (reads the ledger)
//   winterbound_ritual_running  personal: you stand within 6 blocks of an Ars ritual brazier that is running
//   winterbound_gun_practice    personal: hostile mobs you defeated with TaCZ bullets (counts to 5)
// Each check runs on the server for the viewing player only, so progress stays personal.

const WB_TASK_RADIUS = 6

const wbTaskTags = task => String(task.getTags ? task.getTags() : '')

// Ritual brazier block-entity data, probed in game: ritualID is set when a tablet is placed and
// context.started becomes 1b once the ritual is activated; needsMana or complete mean it is not running.
const wbRitualRunning = (level, x, y, z) => {
  for (let dx = -WB_TASK_RADIUS; dx <= WB_TASK_RADIUS; dx++) for (let dy = -3; dy <= 3; dy++) for (let dz = -WB_TASK_RADIUS; dz <= WB_TASK_RADIUS; dz++) {
    let block = level.getBlock(x + dx, y + dy, z + dz)
    if (String(block.id) != 'ars_nouveau:ritual_brazier') continue
    let nbt = block.entityData
    if (!nbt || !nbt.ritualID || !nbt.context) continue
    let ctx = nbt.context
    if (Number(ctx.started) == 1 && Number(ctx.needsMana) != 1 && Number(ctx.complete) != 1) return true
  }
  return false
}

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
        if (wbRitualRunning(player.level, Math.floor(player.x), Math.floor(player.y), Math.floor(player.z))) data.setProgress(1)
      })
    } else if (tags.indexOf('winterbound_gun_practice') >= 0) {
      event.setMaxProgress(5)
      event.setCheckTimer(20)
      event.setCheck((data, player) => {
        let n = Math.min(5, Number(player.persistentData.getInt('winterbound_gun_kills')))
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
  if (!player || !player.isPlayer()) return
  const direct = source.immediate
  if (!direct || String(direct.type).indexOf('tacz:bullet') < 0) return
  let hostile = false
  try { hostile = !!event.entity.isMonster() } catch (e) { hostile = false }
  if (!hostile) return
  player.persistentData.putInt('winterbound_gun_kills', Number(player.persistentData.getInt('winterbound_gun_kills')) + 1)
})
