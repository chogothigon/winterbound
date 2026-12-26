// RC3 regression tests for the Northern Commission desk (kubejs/server_scripts/32_commission.js): multi-trip collection of
// large construction deliveries into chests next to the desk, full and refusing containers, interrupted trips, repeated
// claims, and the opt-in bulk offer. Runs the real campaign, ledger and desk scripts against small fakes of the world,
// containers and players. It verifies the scripts' accounting, not Forge item handlers, KubeJS bindings or multiplayer.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const SINGLE = new Set(['minecraft:shield', 'minecraft:crossbow', 'cold_sweat:filled_waterskin', 'farmersdelight:skillet', 'farmersdelight:cooking_pot', 'minecraft:spyglass']);
const SIXTEEN = new Set(['minecraft:egg', 'minecraft:honey_bottle', 'christmasfestivity:christmas_pudding', 'snowyspirit:eggnog']);
// Items that are blocks (BlockItem), for the desk right-click rule.
class BlockItem {}
const BLOCKS = new Set(['minecraft:stone', 'minecraft:stone_bricks', 'minecraft:cobblestone', 'minecraft:oak_planks']);
const stack = (id = 'minecraft:air', count = 0, tags = [], nbt = null) => ({
  id, count, nbt, tags, item: BLOCKS.has(id) ? new BlockItem() : { id }, maxStackSize: SINGLE.has(id) ? 1 : SIXTEEN.has(id) ? 16 : 64, hoverName: { string: id },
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
const handlers = { server: null, client: null };
const context = vm.createContext({
  global: {}, console: { info() {}, error() {} }, Text, Ingredient: { of: () => { throw Error('no tags'); } },
  Java: { loadClass: n => n.endsWith('FakePlayer') ? FakePlayer : n.endsWith('InvWrapper') ? InvWrapper : n.endsWith('BlockPos') ? BlockPos : n.endsWith('.BlockItem') ? BlockItem : (() => { throw Error(n); })() },
  ServerEvents: { tags() {}, recipes() {}, commandRegistry() {} }, BlockEvents: { rightClicked(id, fn) { if (id === 'winterbound:hearth_offering') handlers.server = fn; } }, PlayerEvents: { loggedIn() {}, loggedOut() {} },
  FTBQuestsEvents: { customTask() {}, completed() {} }, Item: { exists: () => true, of: (id, n = 1) => stack(id, n) }
});
for (const file of ['25_campaign_definitions.js', '26_contribution_values.js', '30_progression_ledger.js', '32_commission.js'])
  vm.runInContext(fs.readFileSync('kubejs/server_scripts/' + file, 'utf8'), context, { filename: file });
const desk = vm.runInContext('({ collect: wbcCollect, preview: wbcPreviewCmd, confirm: wbcConfirm, recover: wbcRecover })', context);
const ledger = vm.runInContext('({ contributeMoved: wbContributeMoved, contractPreview: wbContractPreview, contractConfirm: wbContractConfirm })', context);
// The client script runs in its own context, as KubeJS client scripts do.
vm.runInContext(fs.readFileSync('kubejs/client_scripts/53_commission_desk.js', 'utf8'), vm.createContext({
  Java: { loadClass: n => { if (n.endsWith('.BlockItem')) return BlockItem; throw Error(n); } },
  // Client scripts load before pack blocks register, so KubeJS ignores a block filter and the listener sees every click.
  BlockEvents: { rightClicked(...args) { handlers.client = args[args.length - 1]; } }
}), { filename: '53_commission_desk.js' });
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
    sneaking: false, isShiftKeyDown() { return this.sneaking; }, resyncs: 0,
    tell(m) { this.messages.push(String(m)); }, give() { throw new Error('the desk must never hand supplies to the player'); },
    inventory: { selected: 0, getItem: i => slots[i], setItem: (i, s) => { slots[i] = s; }, getContainerSize: () => 41 }, slots };
  p.inventoryMenu = { sendAllDataToRemote() { p.resyncs++; } };
  p.containerMenu = p.inventoryMenu;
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
  assert(p.messages.some(m => m.includes('Give: 192') && m.includes('of 192 in 3 stack(s)')));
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

// ---- Desk right-click (beta.2 owner playtest: stone vanished when right-clicking the desk) -------------------------
// A right-click on the desk at (0,64,0) for one hand. Returns whether the event was cancelled, as each side sees it.
// Like KubeJS 6, cancel() throws (EventExit): nothing after it in the handler runs.
const EXIT = new Error('EventExit');
const click = (w, p, hand, side = 'server', id = 'winterbound:hearth_offering') => {
  let cancelled = false;
  const ev = { player: p, hand, server: w.server, level: w.level, block: { id: id, x: 0, y: 64, z: 0 }, cancel() { cancelled = true; throw EXIT; } };
  try { handlers[side](ev); } catch (e) { if (e !== EXIT) throw e; }
  return cancelled;
};
const totalOf = (p, id) => p.slots.reduce((t, s) => t + (s.id === id ? s.count : 0), 0);

test('sneaking with a placeable block passes the click through on both sides: nothing opens, nothing is taken', () => {
  const w = world([]), p = player(w, false);
  api.save(w.server, api.load(w.server));
  p.slots[0] = stack('minecraft:stone', 64); p.sneaking = true;
  for (const side of ['server', 'client']) for (const hand of ['MAIN_HAND', 'OFF_HAND']) assert.equal(click(w, p, hand, side), false, `${side} ${hand} must not cancel`);
  assert.equal(p.messages.length, 0); assert.equal(totalOf(p, 'minecraft:stone'), 64); assert.equal(p.resyncs, 0);
});

test('the client script leaves clicks on every other block alone, so buckets work', () => {
  const w = world([]), p = player(w, false);
  p.slots[0] = stack('minecraft:water_bucket', 1);
  for (const sneaking of [false, true]) for (const hand of ['MAIN_HAND', 'OFF_HAND']) {
    p.sneaking = sneaking;
    assert.equal(click(w, p, hand, 'client', 'minecraft:grass_block'), false, `${hand} sneaking=${sneaking} must not cancel`);
  }
});

test('right-clicking the desk with stone (not sneaking) is cancelled on both sides, opens the Commission once, takes nothing and resyncs the inventory', () => {
  const w = world([]), p = player(w, false);
  api.save(w.server, api.load(w.server));
  p.slots[0] = stack('minecraft:stone', 64); p.slots[40] = stack('minecraft:torch', 8);
  assert.equal(click(w, p, 'MAIN_HAND', 'client'), true, 'the client must not predict a placement');
  assert.equal(click(w, p, 'MAIN_HAND'), true);
  const opened = p.messages.length;
  assert(opened > 0 && p.messages.some(m => m.includes('Northern Commission')), 'the menu opens');
  assert.equal(click(w, p, 'OFF_HAND'), true, 'the off hand is cancelled too (no torch placed on the desk)');
  assert.equal(p.messages.length, opened, 'the off hand opens nothing');
  assert.equal(totalOf(p, 'minecraft:stone'), 64); assert.equal(totalOf(p, 'minecraft:torch'), 8);
  assert(p.resyncs >= 1, 'the server resends the inventory after cancelling');
});

test('an accepted item only previews on right-click; items leave only through [Confirm delivery]', () => {
  const w = world([]), p = player(w, false);
  api.save(w.server, api.load(w.server));
  p.slots[0] = stack('minecraft:stone_bricks', 64, ['winterbound:contrib/building']);
  click(w, p, 'MAIN_HAND'); click(w, p, 'MAIN_HAND');
  assert(p.messages.some(m => m.includes('Delivery preview')), 'a preview card is shown');
  assert(p.messages.some(m => m.includes('[Confirm delivery]')) && p.messages.some(m => m.includes('Nothing is taken until you press Confirm')));
  assert.equal(totalOf(p, 'minecraft:stone_bricks'), 64, 'clicking the desk repeatedly takes nothing');
  assert.equal((api.load(w.server).projects.last_hearth || { total: 0 }).total, 0);
  w.server.tickCount += 20;
  desk.confirm(w.server, p, 'last_hearth', false);
  assert.equal(totalOf(p, 'minecraft:stone_bricks'), 0); assert.equal(api.load(w.server).projects.last_hearth.total, 128);
  desk.confirm(w.server, p, 'last_hearth', false);
  assert(p.messages.some(m => m.includes('Preview the delivery first')), 'a second confirm needs a new preview');
});

test('sneaking with a non-block item or an empty hand shows the status list and takes nothing', () => {
  const w = world([]), p = player(w, false);
  api.save(w.server, api.load(w.server));
  p.sneaking = true; p.slots[0] = stack('minecraft:bread', 16, ['winterbound:contrib/bakery']);
  assert.equal(click(w, p, 'MAIN_HAND', 'client'), true); assert.equal(click(w, p, 'MAIN_HAND'), true);
  assert(p.messages.some(m => m.includes('Light the Last Hearth  0 / ')) && p.messages.some(m => m.includes('without sneaking'))); assert.equal(totalOf(p, 'minecraft:bread'), 16);
});

test('if the Commission menu failed to load, the desk says so and takes nothing (no legacy one-click offer)', () => {
  const w = world([]), p = player(w, false);
  api.save(w.server, api.load(w.server));
  const open = context.global.wbCommissionOpen; delete context.global.wbCommissionOpen;
  try {
    p.slots[0] = stack('minecraft:stone_bricks', 64, ['winterbound:contrib/building']);
    assert.equal(click(w, p, 'MAIN_HAND'), true);
    assert(p.messages.some(m => m.includes('did not load') && m.includes('Nothing was taken')));
    assert.equal(totalOf(p, 'minecraft:stone_bricks'), 64); assert.equal((api.load(w.server).projects.last_hearth || { total: 0 }).total, 0);
  } finally { context.global.wbCommissionOpen = open; }
});

test('the retired /winterbound contribute command takes nothing and points to the desk', () => {
  const w = world([]), p = player(w, false);
  api.save(w.server, api.load(w.server));
  p.slots[0] = stack('minecraft:stone_bricks', 64, ['winterbound:contrib/building']);
  assert.equal(ledger.contributeMoved(p), 0);
  assert.equal(totalOf(p, 'minecraft:stone_bricks'), 64); assert(p.messages.some(m => m.includes('Confirm delivery')));
});

test('contracts: [Deliver] previews; only a fresh confirm takes the goods, once', () => {
  const w = world([]), p = player(w, false);
  api.save(w.server, api.load(w.server));
  p.slots[0] = stack('minecraft:bread', 40);
  assert.equal(ledger.contractConfirm(w.server, p, 'daily_bread'), 0, 'confirm without a preview');
  assert.equal(totalOf(p, 'minecraft:bread'), 40);
  assert.equal(ledger.contractPreview(w.server, p, 'daily_bread'), 1);
  assert(p.messages.some(m => m.includes('Takes: 16')) && p.messages.some(m => m.includes('[Confirm delivery]')));
  assert.equal(totalOf(p, 'minecraft:bread'), 40, 'the preview takes nothing');
  ledger.contractPreview(w.server, p, 'daily_bread');
  w.server.tickCount += 1300;
  assert.equal(ledger.contractConfirm(w.server, p, 'daily_bread'), 0, 'a preview older than a minute is stale');
  assert.equal(totalOf(p, 'minecraft:bread'), 40);
  ledger.contractPreview(w.server, p, 'daily_bread'); w.server.tickCount += 20;
  assert.equal(ledger.contractConfirm(w.server, p, 'daily_bread'), 1);
  assert.equal(totalOf(p, 'minecraft:bread'), 24);
  assert.equal(ledger.contractConfirm(w.server, p, 'daily_bread'), 0, 'a second click of the same confirm link');
  assert.equal(totalOf(p, 'minecraft:bread'), 24);
  p.slots[0] = stack('minecraft:bread', 4); w.server.tickCount += 20;
  assert.equal(ledger.contractPreview(w.server, p, 'daily_produce'), 0, 'not enough goods: no confirm link');
  assert(p.messages.some(m => m.includes('you carry 0')));
});

test('readability: no Commission or ledger chat uses dark gray, and the menu tells players how to place blocks', () => {
  for (const f of ['32_commission.js']) assert(!/Text\.darkGray/.test(fs.readFileSync('kubejs/server_scripts/' + f, 'utf8')), f);
  const ledgerSrc = fs.readFileSync('kubejs/server_scripts/30_progression_ledger.js', 'utf8');
  const deskPart = ledgerSrc.slice(ledgerSrc.indexOf('const wbRefuse'), ledgerSrc.indexOf('// Questbook mirrors'));
  assert(!/Text\.darkGray/.test(deskPart));
  const w = world([]), p = player(w, false);
  api.save(w.server, api.load(w.server));
  click(w, p, 'MAIN_HAND');
  assert(p.messages.some(m => m.includes('sneak and right-click')));
});

console.log(`PASS: ${results.length} Commission desk scenarios. Forge item handlers, KubeJS bindings and multiplayer remain separate (owner client test).`);
