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
  const Strings = Java.loadClass('com.mojang.brigadier.arguments.StringArgumentType')
  event.register(Commands.literal('wbdev').requires(s => s.hasPermission(2))
    .then(Commands.literal('dumpstate').then(Commands.argument('label', Strings.word()).executes(ctx => {
      let label = String(Strings.getString(ctx, 'label'))
      console.info('[WB-PROBE] state requested: ' + label)
      if (!/^[a-z0-9_-]+$/.test(label)) return 0
      let player = ctx.source.player
      if (!player) return 0
      let inventory = []
      for (let i = 0; i < player.inventory.getContainerSize(); i++) { let stack = player.inventory.getItem(i); inventory.push({ slot: i, item: String(stack.id), count: Number(stack.count) }) }
      let raw = ctx.source.server.persistentData.getString('winterbound_campaign')
      JsonIO.write('local/winterbound/probes/' + label + '.json', { ledger: raw ? JSON.parse(raw) : null, inventory: inventory })
      console.info('[WB-PROBE] private state written: ' + label)
      return 1
    })))
    .then(Commands.literal('dumpregistries').executes(ctx => {
      let values = {}
      let BuiltIn = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries')
      let Keys = Java.loadClass('net.minecraft.core.registries.Registries')
      let dump = (name, collection, convert) => { let out = []; collection.forEach(value => out.push(convert(value))); values[name] = out.sort() }
      try { dump('item', BuiltIn.ITEM.keySet(), v => String(v)) } catch (e) { console.error('[WB-PROBE] item registry: ' + e) }
      // Item-tag enumeration returns an inaccessible Java 17 stream in this Rhino build.
      // Tags retain syntax checks; item/advancement/entity/dimension/stat references use real registries.
      try { dump('entity', BuiltIn.ENTITY_TYPE.keySet(), v => String(v)) } catch (e) { console.error('[WB-PROBE] entity registry: ' + e) }
      try { dump('stat', BuiltIn.CUSTOM_STAT.keySet(), v => String(v)) } catch (e) { console.error('[WB-PROBE] stat registry: ' + e) }
      try { dump('biome', ctx.source.server.overworld().registryAccess().registryOrThrow(Keys.BIOME).keySet(), v => String(v)) } catch (e) { console.error('[WB-PROBE] biome registry: ' + e) }
      try { dump('dimension', ctx.source.server.levelKeys(), v => String(v.location())) } catch (e) { console.error('[WB-PROBE] dimension registry: ' + e) }
      try { dump('advancement', ctx.source.server.advancements.getAllAdvancements(), v => String(v.id)) } catch (e) { console.error('[WB-PROBE] advancement registry: ' + e) }
      JsonIO.write('local/winterbound/registry-references.json', { source: 'Actual integrated-client registry dump; no player data', registries: values })
      Object.keys(values).forEach(k => console.info('[WB-PROBE] registry ' + k + '=' + values[k].length))
      ctx.source.sendSuccess(Text.of('[WB-PROBE] registry reference dump written; inspect log for unsupported kinds.'), false)
      return 1
    })))
})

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
