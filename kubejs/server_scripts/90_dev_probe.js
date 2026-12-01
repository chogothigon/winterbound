// WinterBound developer probe. Inert unless the world has the scoreboard objective "wb_dev"
// (created only by tools/demos/alpha5_*.mcfunction in disposable test worlds).
// Logs "[WB-PROBE]" lines to latest.log so agents can read combat/magic evidence without UI scraping.

const wbDevEnabled = server => {
  try { return server.scoreboard.getObjective('wb_dev') != null } catch (e) { return false }
}

const WB_PROBE_ITEMS = [
  'tacz:modern_kinetic_gun', 'tacz:ammo', 'tacz:attachment', 'tacz:gun_smith_table', 'tacz:workbench_a', 'tacz:workbench_c', 'tacz:target',
  'simplyswords:iron_longsword', 'simplyswords:iron_glaive', 'magistuarmory:steel_ingot', 'magistuarmory:heater_shield',
  'ars_nouveau:novice_spell_book', 'ars_nouveau:source_jar', 'ars_nouveau:imbuement_chamber', 'ars_nouveau:starbuncle_charm',
  'irons_spellbooks:wimpy_spell_book', 'irons_spellbooks:inscription_table'
]

ServerEvents.loaded(event => {
  if (!wbDevEnabled(event.server)) return
  const present = WB_PROBE_ITEMS.filter(id => Item.exists(id))
  const missing = WB_PROBE_ITEMS.filter(id => !Item.exists(id))
  console.info(`[WB-PROBE] items present=${present.join(',')}`)
  console.info(`[WB-PROBE] items missing=${missing.join(',')}`)
})

EntityEvents.hurt(event => {
  const server = event.server
  if (!server || !wbDevEnabled(server)) return
  const target = event.entity
  const source = event.source
  const attacker = source.actual
  if (target.isPlayer()) {
    const off = target.offHandItem
    console.info(`[WB-PROBE] player-hurt hp=${target.health.toFixed(1)} amount=${event.damage.toFixed(2)} source=${source.type().msgId()} attacker=${attacker ? attacker.type : 'none'} blocking=${target.isBlocking()} offhand=${off ? off.id : 'none'}`)
    return
  }
  if (!attacker || !attacker.isPlayer()) return
  const held = attacker.mainHandItem
  let heldId = held ? held.id : 'none'
  if (held && held.nbt && held.nbt.GunId) heldId += `[${held.nbt.GunId}]`
  console.info(`[WB-PROBE] hurt target=${target.type} hp=${target.health.toFixed(1)}/${target.maxHealth} armor=${target.armorValue} amount=${event.damage.toFixed(2)} source=${source.type().msgId()} direct=${source.immediate ? source.immediate.type : 'none'} held=${heldId}`)
})

EntityEvents.death(event => {
  const server = event.server
  if (!server || !wbDevEnabled(server)) return
  const attacker = event.source.actual
  if (!attacker || !attacker.isPlayer()) return
  console.info(`[WB-PROBE] death target=${event.entity.type} source=${event.source.type().msgId()}`)
})

// Developer-only registry dump for the quest validator: /wbdev dumpitems (permission 2).
// Writes local/winterbound/registry-items.json (ignored runtime folder). Not shipped in release overrides.
ServerEvents.commandRegistry(event => {
  const { commands: Commands } = event
  event.register(Commands.literal('wbdev').requires(s => s.hasPermission(2))
    .then(Commands.literal('dumpitems').executes(ctx => {
      let ids = []
      try { Item.list.forEach(st => ids.push(String(st.id))) } catch (e) { console.error(`[WB-PROBE] Item.list failed: ${e}`) }
      ids = ids.filter((v, i, a) => a.indexOf(v) === i).sort()
      JsonIO.write('local/winterbound/registry-items.json', { count: ids.length, items: ids })
      ctx.source.sendSuccess(Text.of(`[WB-PROBE] wrote ${ids.length} item ids`), false)
      return 1
    })))
})
