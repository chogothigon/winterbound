// Checks the Deepening Winter curve, config validation and state helpers (kubejs/server_scripts/12_deepening_winter.js).
// Deterministic logic only; Cold Sweat runtime behaviour is recorded separately in docs/testing/.
import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
const noop = () => {}
const ctx = vm.createContext({
  global: {}, console: { info: noop, warn: noop, error: noop }, Java: { loadClass: () => class {} },
  ServerEvents: { loaded: noop, tick: noop, unloaded: noop, commandRegistry: noop }, PlayerEvents: { loggedIn: noop },
  ColdSweatEvents: { registerTempModifiers: noop, gatherDefaultModifiers: noop }, Text: new Proxy({}, { get: () => x => x }), JsonIO: { read: () => null }
})
vm.runInContext(fs.readFileSync('kubejs/server_scripts/12_deepening_winter.js', 'utf8'), ctx)
const { wdwValidate, wdwOffset, wdwStage, wdwNewState, WDW_DEFAULT, WDW_JOURNAL } = vm.runInContext('({ wdwValidate, wdwOffset, wdwStage, wdwNewState, WDW_DEFAULT, WDW_JOURNAL })', ctx)
const shipped = JSON.parse(fs.readFileSync('config/winterbound/deepening-winter.json', 'utf8'))
const cfg = wdwValidate(shipped).config
const results = []
const test = (name, fn) => { fn(); results.push(name) }

test('shipped config is valid and equals the script default', () => {
  assert.deepEqual(Array.from(wdwValidate(shipped).errors), [])
  assert.deepEqual(JSON.parse(JSON.stringify(cfg)), JSON.parse(JSON.stringify(WDW_DEFAULT)))
})
test('owner trial curve points are hit exactly', () => {
  for (const [h, c] of [[0, 4], [1, 4], [3, 2], [6, 0], [12, -3], [20, -6], [30, -9], [40, -12]]) assert.equal(wdwOffset(cfg, h, false), c)
})
test('between points the change is linear and never jumps more than 1°C per active hour', () => {
  assert.equal(wdwOffset(cfg, 9, false), -1.5)
  let prev = wdwOffset(cfg, 0, false)
  for (let h = 0.1; h <= 60; h += 0.1) { const v = wdwOffset(cfg, h, false); assert.ok(Math.abs(v - prev) <= 0.11, `step at ${h}`); assert.ok(v <= prev + 1e-9, 'never warms with time'); prev = v }
})
test('bounded: flat at -12 °C from 40 hours on', () => { assert.equal(wdwOffset(cfg, 40, false), -12); assert.equal(wdwOffset(cfg, 5000, false), -12) })
test('Northern Star relief eases only the deepest cold and never brings back summer', () => {
  assert.equal(wdwOffset(cfg, 100, true), -9)
  assert.equal(wdwOffset(cfg, 6, true), 0)
  assert.equal(wdwOffset(cfg, 0, true), 4)
})
test('disabled world has no offset', () => assert.equal(wdwOffset({ ...cfg, enabled: false }, 100, false), 0))
test('invalid host values fall back with errors', () => {
  const v = wdwValidate({ curve: [[5, 0], [3, -1]], starReliefC: 50, enabled: 'yes' })
  assert.equal(v.errors.length, 3)
  assert.deepEqual(JSON.parse(JSON.stringify(v.config.curve)), JSON.parse(JSON.stringify(WDW_DEFAULT.curve)))
  assert.equal(wdwValidate({ curve: [[0, -40]] }).errors.length, 1)
})
test('custom host curve is honoured', () => {
  const c = wdwValidate({ curve: [[0, 2], [10, -5]] }).config
  assert.equal(wdwOffset(c, 5, false), -1.5)
  assert.equal(wdwOffset(c, 99, false), -5)
})
test('journal stages are sparse and ordered', () => {
  assert.ok(WDW_JOURNAL.length <= 8)
  assert.equal(wdwStage(0), -1); assert.equal(wdwStage(2.9), -1); assert.equal(wdwStage(3), 0); assert.equal(wdwStage(41), WDW_JOURNAL.length - 1)
})
test('a migrated world starts at the neutral stage without replaying earlier entries', () => {
  const s = wdwNewState(6)
  assert.equal(s.seconds, 21600); assert.equal(s.announced, 1); assert.equal(wdwOffset(cfg, s.seconds / 3600, false), 0)
  assert.equal(wdwNewState(0).announced, -1)
})
console.log(`PASS: ${results.length} Deepening Winter scenarios.`)
