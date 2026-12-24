// Beta distribution: tell each player which WinterBound pack version this world or server runs, so a friend can
// compare it with the version their CurseForge profile shows. Read from config/winterbound/pack.json (a release
// override shipped to client and server). Cached on global because KubeJS reloads keep stale closures.
const wbPackVersion = () => {
  if (global.wbPackVersionText) return global.wbPackVersionText
  let raw = null
  try { raw = JsonIO.read('config/winterbound/pack.json') } catch (e) { raw = null }
  let v = raw && raw.version ? String(raw.version) : 'unknown'
  if (v === 'unknown') console.warn('[WinterBound] config/winterbound/pack.json missing or unreadable; pack version unknown')
  global.wbPackVersionText = v
  return v
}

// Rhino resolves server.isDedicated() but not isDedicatedServer() (owner's client log, 2026-12-20). Both stay in the
// log line as evidence until a dedicated server has booted.
const wbDedicatedProbe = server => {
  let a = 'error', b = 'error'
  try { a = String(!!server.isDedicatedServer()) } catch (e) { a = 'error' }
  try { b = String(!!server.isDedicated()) } catch (e) { b = 'error' }
  return { isDedicatedServer: a, isDedicated: b }
}

ServerEvents.loaded(event => {
  let p = wbDedicatedProbe(event.server)
  console.info('[WinterBound] pack version ' + wbPackVersion() + '; isDedicatedServer=' + p.isDedicatedServer + ', isDedicated=' + p.isDedicated)
})

PlayerEvents.loggedIn(event => {
  let p = wbDedicatedProbe(event.server)
  if (p.isDedicated !== 'true' && p.isDedicatedServer !== 'true') return
  event.player.tell(Text.gray('WinterBound server pack ' + wbPackVersion() + '. Your CurseForge profile should show the same version; if it does not, update it before playing.'))
})
