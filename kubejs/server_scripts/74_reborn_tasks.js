// WinterBound 0.7.0 event-backed quest tasks (personal). Each reads recorded evidence: the ledger, holiday state
// or the player's own counters. Tags (also listed in tools/lib/quest-inputs.mjs):
//   winterbound_advent_door / winterbound_advent_doors_12      advent doors you opened (any season)
//   winterbound_santa_delivered                                 your Secret Santa gift reached its recipient
//   winterbound_snowball_hits                                   hits in snowball rounds (counts to 5)
//   winterbound_build_entry                                     you entered a building competition
//   winterbound_basket_small / _bakery / _feast                 festive food baskets delivered
//   winterbound_festival_attended / winterbound_star_witness    you were present at the celebration / the ceremony
//   winterbound_story_complete                                  the Northern Star has been restored (shared)
const wrtLedger = player => { try { let raw = player.server.persistentData.getString('winterbound_campaign'); return raw && raw.length ? JSON.parse(raw) : null } catch (e) { return null } }
const wrtReached = (state, m) => !!state && Object.keys(state.projects || {}).some(k => state.projects[k].reached && state.projects[k].reached[m])
const wrtHasKey = (state, uuid, key) => !!state && !!state.ent && !!state.ent[uuid] && !!state.ent[uuid][key]
const wrtGamesEntry = player => { try { let g = JSON.parse(player.server.persistentData.getString('winterbound_games') || '{}'); let uuid = String(player.uuid); return Object.keys(g.contests || {}).some(id => g.contests[id].entries && g.contests[id].entries[uuid]) } catch (e) { return false } }
const wrtSantaDelivered = player => { try { let s = JSON.parse(player.server.persistentData.getString('winterbound_santa') || '{}'); let uuid = String(player.uuid); return Object.keys(s.exchanges || {}).some(id => s.exchanges[id].delivered && s.exchanges[id].delivered[uuid]) } catch (e) { return false } }
const wrtSet = (data, n) => { if (Number(data.getProgress()) < n) data.setProgress(n) }

try {
  FTBQuestsEvents.customTask(event => {
    let tags = String(event.getTask().getTags ? event.getTask().getTags() : '')
    let simple = (tag, max, read) => {
      if (tags.indexOf(tag) < 0) return false
      event.setMaxProgress(max)
      event.setCheckTimer(40)
      event.setCheck((data, player) => { if (Number(data.getProgress()) < max) wrtSet(data, Math.min(max, Number(read(player)))) })
      return true
    }
    let pd = (key, kind) => player => kind === 'bool' ? (player.persistentData.getBoolean(key) ? 1 : 0) : player.persistentData.getInt(key)
    let led = fn => player => { let st = wrtLedger(player); return st ? fn(st, String(player.uuid)) : 0 }
    if (simple('winterbound_advent_doors_12', 12, pd('winterbound_advent_doors'))) return
    if (simple('winterbound_advent_door', 1, pd('winterbound_advent_doors'))) return
    if (simple('winterbound_santa_delivered', 1, p => (p.persistentData.getBoolean('winterbound_santa_delivered') || wrtSantaDelivered(p)) ? 1 : 0)) return
    if (simple('winterbound_snowball_hits', 5, pd('winterbound_snowball_hits'))) return
    if (simple('winterbound_build_entry', 1, p => wrtGamesEntry(p) ? 1 : 0)) return
    if (simple('winterbound_basket_small', 1, pd('winterbound_basket_small', 'bool'))) return
    if (simple('winterbound_basket_bakery', 1, pd('winterbound_basket_bakery', 'bool'))) return
    if (simple('winterbound_basket_feast', 1, pd('winterbound_basket_feast', 'bool'))) return
    if (simple('winterbound_festival_attended', 1, led((st, u) => wrtHasKey(st, u, 'festival:attended') ? 1 : 0))) return
    if (simple('winterbound_star_witness', 1, led((st, u) => wrtHasKey(st, u, 'star:witness') ? 1 : 0))) return
    simple('winterbound_story_complete', 1, led(st => wrtReached(st, 'northern_star_restored') ? 1 : 0))
  })
} catch (e) {
  console.error(`[WinterBound 0.7 tasks] FTB Quests custom tasks unavailable: ${e}`)
}
