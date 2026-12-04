// RC3 regression tests for the Northern Commission desk (kubejs/server_scripts/32_commission.js): multi-trip collection of
// large construction deliveries into chests next to the desk, full and refusing containers, interrupted trips, repeated
// claims, and the opt-in bulk offer. Runs the real campaign, ledger and desk scripts against small fakes of the world,
// containers and players. It verifies the scripts' accounting, not Forge item handlers, KubeJS bindings or multiplayer.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const SINGLE = new Set(['minecraft:shield', 'minecraft:crossbow', 'cold_sweat:filled_waterskin', 'farmersdelight:skillet', 'farmersdelight:cooking_pot', 'minecraft:spyglass']);
const SIXTEEN = new Set(['minecraft:egg', 'minecraft:honey_bottle', 'christmasfestivity:christmas_pudding', 'snowyspirit:eggnog']);
const stack = (id = 'minecraft:air', count = 0, tags = [], nbt = null) => ({
  id, count, nbt, tags, maxStackSize: SINGLE.has(id) ? 1 : SIXTEEN.has(id) ? 16 : 64, hoverName: { string: id },
  isEmpty() { return this.count <= 0 || this.id === 'minecraft:air'; }, shrink(n) { this.count -= n; },
  copy() { return stack(this.id, this.count, this.tags, this.nbt); }, hasTag(t) { return this.tags.includes(t); }
});
const EMPTY = () => stack();
const text = s => { const o = { s: String(s), toString() { return o.s; } }; const p = new Proxy(o, { get: (t, k) => typeof k === 'symbol' ? undefined : k === 'append' ? (x => { o.s += (x && x.s !== undefined ? x.s : String(x)); return p; }) : k in t ? t[k] : () => p }); return p; };
const Text = new Proxy({}, { get: () => x => text(x) });

class FakePlayer {}
class BlockPos { constructor(x, y, z) { this.x = x; this.y = y; this.z = z; } }
// One InvWrapper per block entity, over that block's own slots (as the desk script uses it).
class InvWrapper {
  constructor(be) { this.be = be; }
  getSlots() { return this.be.slots.length; }
  getStackInSlot(i) { return this.be.slots[i]; }
  insertItem(i, st, simulate) {
    if (!this.be.slots[i].isEmpty()) return st;
    if (!simulate && this.be.crash) throw new Error('server stopped');
    if (!simulate && this.be.refuseReal && this.be.refuseReal(i)) return st;
    if (!simulate) this.be.slots[i] = st.copy();
    return EMPTY();
  }
}
const context = vm.createContext({
  global: {}, console: { info() {}, error() {} }, Text, Ingredient: { of: () => { throw Error('no tags'); } },
  Java: { loadClass: n => n.endsWith('FakePlayer') ? FakePlayer : n.endsWith('InvWrapper') ? InvWrapper : n.endsWith('BlockPos') ? BlockPos : (() => { throw Error(n); })() },
  ServerEvents: { tags() {}, recipes() {}, commandRegistry() {} }, BlockEvents: { rightClicked() {} }, PlayerEvents: { loggedIn() {}, loggedOut() {} },
  FTBQuestsEvents: { customTask() {}, completed() {} }, Item: { exists: () => true, of: (id, n = 1) => stack(id, n) }
});
for (const file of ['25_campaign_definitions.js', '26_contribution_values.js', '30_progression_ledger.js', '32_commission.js'])
  vm.runInContext(fs.readFileSync('kubejs/server_scripts/' + file, 'utf8'), context, { filename: file });
const desk = vm.runInContext('({ collect: wbcCollect, preview: wbcPreviewCmd, confirm: wbcConfirm, recover: wbcRecover })', context);
const api = context.global.wbLedgerApi;

const memory = () => { const v = new Map(); return { getString: k => String(v.get(k) || ''), putString: (k, x) => v.set(k, String(x)), getBoolean: k => v.get(k) === true, putBoolean: (k, x) => v.set(k, x) }; };
// A desk at (0,64,0) with containers on the given sides.
const world = containers => {
  const blocks = new Map([['0,64,0', { id: 'winterbound:hearth_offering' }]]);
  const bes = new Map();
  containers.forEach(c => { const k = `${c.x},${c.y},${c.z}`; blocks.set(k, { id: c.id || 'minecraft:chest' }); bes.set(k, c); });
  const level = { dimension: 'minecraft:overworld', getBlock: (x, y, z) => blocks.get(`${x},${y},${z}`) || { id: 'minecraft:air' }, getBlockEntity: p => bes.get(`${p.x},${p.y},${p.z}`) || null };
  const server = { tickCount: 100, persistentData: memory(), scoreboard: { getObjective: () => null }, players: [], overworld: () => ({ time: 0 }), scheduleInTicks() {}, isDedicated: () => false, isSingleplayerOwner: () => false };
  return { level, server };
};
let ids = 0;
const player = (w, host) => {
  const slots = Array.from({ length: 41 }, () => EMPTY());
  const p = { uuid: 'p' + (++ids), username: 'tester' + ids, server: w.server, level: w.level, x: 1.5, y: 64, z: 0.5, persistentData: memory(), messages: [],
    isPlayer: () => true, isCreative: () => false, isSpectator: () => false, hasPermissions: () => !!host, gameProfile: {},
    tell(m) { this.messages.push(String(m)); }, give() { throw new Error('the desk must never hand supplies to the player'); },
    inventory: { selected: 0, getItem: i => slots[i], setItem: (i, s) => { slots[i] = s; } }, slots };
  Object.defineProperty(p, 'mainHandItem', { get: () => slots[p.inventory.selected] });
  w.server.players.push(p);
  context.global.wbCommissionMem = context.global.wbCommissionMem || { preview: {}, desk: {} };
  context.global.wbCommissionMem.desk[p.uuid] = { dim: 'minecraft:overworld', x: 0, y: 64, z: 0, at: 0 };
  return p;
};
const chest = (x, y, z, size = 27, id) => ({ x, y, z, id, slots: Array.from({ length: size }, () => EMPTY()) });
const finished = (w, pid, helper) => { const st = api.load(w.server); st.ent[helper] = {}; st.contrib[helper] = { [pid]: 1 }; st.projects[pid] = { total: 0, reached: {}, routes: {} };
  vm.runInContext('(st, pid, u) => wbAddPoints(wbC(), st, u, pid, wbGoal(wbC(), st, pid), 0, { k: "test" })', context)(st, pid, helper); api.save(w.server, st); };
const contents = cs => { const t = {}; cs.forEach(c => c.slots.forEach(s => { if (!s.isEmpty()) t[s.id] = (t[s.id] || 0) + s.count; })); return t; };
const owed = (w, pid) => Object.fromEntries(Array.from(api.deliveryRemaining(api.load(w.server), pid), e => [e.item, e.total]));
const results = [];
const test = (name, fn) => { fn(); results.push(name); };

test('two chests against the desk (a double chest counts as two 27-slot halves) take the Last Hearth shipment in one trip', () => {
  const a = chest(1, 64, 0), b = chest(1, 65, 0, 27, 'minecraft:trapped_chest'), w = world([a, b]), p = player(w, false);
  finished(w, 'last_hearth', p.uuid);
  desk.collect(w.server, p, 'last_hearth');
  assert.deepEqual(contents([a, b]), owed(w, 'last_hearth'));
  assert.equal(api.deliveryState(api.load(w.server), 'last_hearth'), 'collected');
  desk.collect(w.server, p, 'last_hearth');
  assert.deepEqual(contents([a, b]), owed(w, 'last_hearth'), 'a second claim moves nothing');
  assert(p.messages.some(m => m.includes('already been collected')));
});

test('a 14,000 EP shipment fills a part-full chest, keeps the rest owed, and finishes over several trips with exact totals', () => {
  const c = chest(0, 64, 1), w = world([c]), p = player(w, false);
  for (let i = 0; i < 5; i++) c.slots[i] = stack('minecraft:dirt', 64);
  finished(w, 'winter_guard', p.uuid);
  const got = {};
  let trips = 0;
  while (api.deliveryState(api.load(w.server), 'winter_guard') !== 'collected') {
    desk.collect(w.server, p, 'winter_guard');
    trips++;
    for (let i = 0; i < c.slots.length; i++) { const s = c.slots[i]; if (!s.isEmpty() && s.id !== 'minecraft:dirt') { got[s.id] = (got[s.id] || 0) + s.count; c.slots[i] = EMPTY(); } }
    if (trips === 1) { assert.equal(api.deliveryState(api.load(w.server), 'winter_guard'), 'partial'); assert(p.messages.some(m => m.includes('still to collect'))); }
    assert(trips < 20, 'collection must finish');
  }
  assert(trips >= 3);
  assert.deepEqual(got, owed(w, 'winter_guard'), 'every item arrives exactly once');
  assert.equal(c.slots.filter(s => s.id === 'minecraft:dirt').length, 5, 'existing chest contents untouched');
});

test('a shipment survives a save and reload between trips, finishes exactly once, and a repeated claim is refused', () => {
  const c = chest(0, 64, 1), w = world([c]), p = player(w, false);
  for (let i = 0; i < 20; i++) c.slots[i] = stack('minecraft:dirt', 64);
  finished(w, 'winter_market', p.uuid);
  const total = owed(w, 'winter_market');
  desk.collect(w.server, p, 'winter_market');
  assert.equal(api.deliveryState(api.load(w.server), 'winter_market'), 'partial');
  const got = {};
  const take = () => { for (let i = 0; i < c.slots.length; i++) { const s = c.slots[i]; if (!s.isEmpty() && s.id !== 'minecraft:dirt') { got[s.id] = (got[s.id] || 0) + s.count; c.slots[i] = EMPTY(); } } };
  take();
  // "Reload": a new server whose persistent data holds only the saved ledger string, as after a restart.
  const saved = w.server.persistentData.getString('winterbound_campaign');
  assert(saved.length > 0, 'the ledger is saved as a string');
  const w2 = world([c]); w2.server.persistentData.putString('winterbound_campaign', saved);
  const p2 = player(w2, false); p2.uuid = p.uuid; context.global.wbCommissionMem.desk[p.uuid] = { dim: 'minecraft:overworld', x: 0, y: 64, z: 0, at: 0 };
  for (let i = 0; i < 20; i++) c.slots[i] = EMPTY();
  let trips = 0;
  while (api.deliveryState(api.load(w2.server), 'winter_market') !== 'collected') { desk.collect(w2.server, p2, 'winter_market'); take(); assert(++trips < 10); }
  assert.deepEqual(got, total, 'every item arrives exactly once across the reload');
  desk.collect(w2.server, p2, 'winter_market');
  take();
  assert.deepEqual(got, total, 'a repeated claim moves nothing');
  assert(p2.messages.some(m => m.includes('already been collected')));
});

test('a full chest moves nothing and records nothing; a chest that refuses a real insert keeps that stack owed', () => {
  const c = chest(-1, 64, 0), w = world([c]), p = player(w, true);
  for (let i = 0; i < 27; i++) c.slots[i] = stack('minecraft:dirt', 64);
  finished(w, 'great_bakery', p.uuid);
  const before = JSON.stringify(api.load(w.server).shared.great_bakery.left);
  desk.collect(w.server, p, 'great_bakery');
  assert(p.messages.some(m => m.includes('no empty slot')));
  assert.equal(JSON.stringify(api.load(w.server).shared.great_bakery.left), before);
  for (let i = 0; i < 27; i++) c.slots[i] = EMPTY();
  c.refuseReal = i => i === 0;
  desk.collect(w.server, p, 'great_bakery');
  const rec = api.load(w.server).shared.great_bakery;
  assert.equal(rec.s, 'ready'); assert.equal(rec.left[0], 64, 'the refused stack of bricks is still owed');
  assert.equal(c.slots[0].isEmpty(), true);
});

test('an interrupted trip waits for the host, is refused to everyone until reviewed, and confirm or reissue settles it once', () => {
  const c = chest(0, 64, -1, 27, 'minecraft:barrel'), w = world([c]), helper = player(w, false), host = player(w, true);
  finished(w, 'winter_market', helper.uuid);
  c.crash = true;
  assert.throws(() => desk.collect(w.server, helper, 'winter_market'));
  c.crash = false;
  assert.equal(api.deliveryState(api.load(w.server), 'winter_market'), 'interrupted');
  desk.collect(w.server, helper, 'winter_market');
  assert(helper.messages.some(m => m.includes('interrupted')));
  desk.recover(w.server, helper, 'winter_market', 'reissue');
  assert(helper.messages.some(m => m.includes('Only the host')));
  desk.recover(w.server, host, 'winter_market', 'reissue');
  assert.equal(api.deliveryState(api.load(w.server), 'winter_market'), 'ready');
  desk.collect(w.server, host, 'winter_market');
  assert.equal(api.deliveryState(api.load(w.server), 'winter_market'), 'collected');
  assert.deepEqual(contents([c]), owed(w, 'winter_market'), 'the reissued trip arrives once');
  desk.recover(w.server, host, 'winter_market', 'confirm');
  assert(host.messages.some(m => m.includes('no interrupted collection')));
});

test('bulk offer: preview then confirm takes every identical stack from the main inventory and nothing else', () => {
  const w = world([]), p = player(w, false);
  api.save(w.server, api.load(w.server));
  const bricks = () => stack('minecraft:stone_bricks', 64, ['winterbound:contrib/building']);
  p.slots[0] = bricks(); p.slots[9] = bricks(); p.slots[30] = bricks();
  p.slots[10] = stack('minecraft:stone_bricks', 64, ['winterbound:contrib/building'], '{display:{Name:"keepsake"}}');
  p.slots[36] = bricks(); p.slots[40] = bricks();
  desk.confirm(w.server, p, 'last_hearth', true);
  assert(p.messages.some(m => m.includes('Preview the delivery first'))); assert.equal(p.slots[0].count, 64);
  desk.preview(w.server, p, 'last_hearth', false);
  assert(p.messages.some(m => m.includes('[Preview all identical stacks]')), 'the opt-in link appears when more stacks are held');
  desk.preview(w.server, p, 'last_hearth', true);
  assert(p.messages.some(m => m.includes('Give 192 of your 192') && m.includes('3 stack(s)')));
  p.slots[30].count = 63;
  desk.confirm(w.server, p, 'last_hearth', true);
  assert(p.messages.some(m => m.includes('Something changed')), 'a changed inventory makes the preview stale');
  assert.equal(p.slots[0].count, 64);
  desk.preview(w.server, p, 'last_hearth', true);
  w.server.tickCount += 20;
  desk.confirm(w.server, p, 'last_hearth', true);
  assert.equal(api.load(w.server).projects.last_hearth.total, 191 * 2);
  assert.deepEqual([p.slots[0].count, p.slots[9].count, p.slots[30].count], [0, 0, 0]);
  assert.deepEqual([p.slots[10].count, p.slots[36].count, p.slots[40].count], [64, 64, 64], 'variant, armour and off hand untouched');
});

console.log(`PASS: ${results.length} Commission desk scenarios. Forge item handlers, KubeJS bindings and multiplayer remain separate (owner client test).`);
