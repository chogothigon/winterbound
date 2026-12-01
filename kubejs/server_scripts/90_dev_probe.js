// WinterBound developer probe. Inert unless the world has the scoreboard objective "wb_dev"
// (created only by tools/demos/alpha5_*.mcfunction in disposable test worlds).
// Logs "[WB-PROBE]" lines to latest.log so agents can read combat/magic evidence without UI scraping.

const wbDevEnabled = server => {
  try { return server.scoreboard.getObjective('wb_dev') != null } catch (e) { return false }
}
// "wb_probe" enables the combat/magic log lines without blocking production progress (wb_dev blocks progress).
// Used for live encounter measurements where boss participation and quests must behave as in normal play.
const wbProbeEnabled = server => {
  try { return server.scoreboard.getObjective('wb_dev') != null || server.scoreboard.getObjective('wb_probe') != null } catch (e) { return false }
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
  if (!server || !wbProbeEnabled(server)) return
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
  if (!server || !wbProbeEnabled(server)) return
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
    .then(Commands.literal('market').then(Commands.argument('action', Strings.word()).executes(ctx => {
      if (!wbDevEnabled(ctx.source.server) || !ctx.source.player || !Item.exists('lightmanscurrency:coin_copper')) return 0
      let action = String(Strings.getString(ctx, 'action'))
      let Pos = Java.loadClass('net.minecraft.core.BlockPos')
      let block = ctx.source.server.overworld().getBlockEntity(new Pos(13, 101, 0))
      if (!block) return 0
      let CoinValue = Java.loadClass('io.github.lightman314.lightmanscurrency.api.money.value.builtin.CoinValue')
      let Direction = Java.loadClass('io.github.lightman314.lightmanscurrency.api.traders.trade.TradeDirection')
      if (action === 'setup') {
        block.initialize(ctx.source.player, Item.of('lightmanscurrency:shelf_oak'))
        let trader = block.getTraderData()
        trader.overrideTradeCount(2)
        trader.setCustomName('WinterBound Bakery & Timber Exchange')
        trader.setCreative(false)
        trader.getTrade(0).setItem(Item.of('minecraft:bread', 2), 0)
        trader.getTrade(0).setCost(CoinValue.fromNumber('main', 1))
        trader.getTrade(1).setTradeType(Direction.PURCHASE)
        trader.getTrade(1).setItem(Item.of('minecraft:oak_planks', 8), 0)
        trader.getTrade(1).setCost(CoinValue.fromNumber('main', 1))
        trader.getStorage().addItem(Item.of('minecraft:bread', 12))
        trader.addStoredMoney(CoinValue.fromNumber('main', 8), false)
        trader.markTradesDirty()
        trader.markStorageDirty()
      } else if (action === 'buy' || action === 'sell') {
        let trader = block.getTraderData()
        let Context = Java.loadClass('io.github.lightman314.lightmanscurrency.api.traders.TradeContext')
        // The real screen supplies its coin-input container; fixtures explicitly use inventory as that container.
        let result = trader.TryExecuteTrade(Context.create(trader, ctx.source.player).withCoinSlots(ctx.source.player.inventory).build(), action === 'buy' ? 0 : 1)
        console.info('[WB-MARKET] ' + action + ' result=' + result)
      }
      let trader = block.getTraderData()
      let snapshot = { creative: trader.isCreative(), ownerMatches: trader.getOwner().isMember(ctx.source.player), bread: trader.getStorage().getItemCount(Item.of('minecraft:bread')), planks: trader.getStorage().getItemCount(Item.of('minecraft:oak_planks')), money: String(trader.getStoredMoney().getStoredMoney().getString()) }
      JsonIO.write('local/winterbound/probes/market-' + action + '.json', snapshot)
      console.info('[WB-MARKET] ' + JSON.stringify(snapshot))
      return 1
    })))
    // Disposable-world fixture: mark Acts II and III complete so Act IV can be tested without replaying them.
    // Refused unless the developer objective exists; production worlds never have it.
    .then(Commands.literal('seedcampaign').executes(ctx => {
      const server = ctx.source.server
      if (!wbDevEnabled(server)) { ctx.source.sendFailure(Text.red('Developer worlds only.')); return 0 }
      let raw = server.persistentData.getString('winterbound_campaign')
      let st = raw && raw.length ? JSON.parse(raw) : { schema: 3, ops: 0, projects: {}, contrib: {}, ent: {}, contracts: {}, routeDay: {}, accomplished: {}, activities: {}, fragments: {}, log: [] }
      st.projects = st.projects || {}
      st.projects.last_hearth = { total: 300, reached: { last_hearth_lit: 1 } }
      st.projects.winter_market = { total: 400, reached: { winter_market_raised: 2 } }
      st.projects.great_bakery = { total: 450, reached: { great_bakery_open: 3 } }
      st.projects.northern_railway = { total: 600, reached: { northern_railway_surveyed: 4, northern_railway_connected: 5 } }
      st.log = st.log || []
      st.log.push({ k: 'dev-seed', op: st.ops || 0 })
      server.persistentData.putString('winterbound_campaign', JSON.stringify(st))
      ctx.source.sendSuccess(Text.yellow('[WB-DEV] Acts II-III marked complete in this disposable ledger.'), false)
      return 1
    }))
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
