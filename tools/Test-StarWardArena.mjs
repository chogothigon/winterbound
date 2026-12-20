// Exercises the Star Ward arena survey, reverse reachability search and spawn cache (60_star_ward_arena.js) on
// synthetic terrain with the shipped definitions. Pure logic only: block classification from real collision shapes,
// chunk loading and Rhino are checked in the game (docs/testing/STAR-WARD-ARENA-PLAYTEST.md).
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const noop = () => {};
const context = vm.createContext({
  global: {}, console: { info: noop, error: noop, warn: noop }, Java: { loadClass: () => class {} },
  ServerEvents: { tags: noop, recipes: noop, tick: noop }, Text: new Proxy({}, { get: () => x => x })
});
for (const f of ['60_longest_night_definitions.js', '60_star_ward_arena.js']) vm.runInContext(fs.readFileSync('kubejs/server_scripts/' + f, 'utf8'), context, { filename: f });
const A = context.global.wbArena;
const D0 = JSON.parse(JSON.stringify(context.global.WB_NIGHT));
const K = A.kinds;
const clone = x => JSON.parse(JSON.stringify(x));
const results = [];
const test = (name, fn) => { fn(); results.push(name); };

// Synthetic world: ground height per column plus overrides. Override codes: a kind number, or 'leaf' (no floor,
// ignored by the heightmap like MOTION_BLOCKING_NO_LEAVES). top() is the first cell above the highest non-leaf,
// non-open block.
const world = ({ height = () => 64, at = () => undefined, unloaded = () => false, noTop = false } = {}) => {
  let reads = 0;
  const raw = (x, y, z) => { const o = at(x, y, z); if (o !== undefined) return o; return y <= height(x, z) ? K.SOLID : K.OPEN; };
  const kind = v => v === 'leaf' ? K.NOFLOOR : v;
  return {
    get reads() { return reads; },
    loaded: (cx, cz) => !unloaded(cx, cz),
    cell: (x, y, z) => { if (unloaded(x >> 4, z >> 4)) throw Error('read an unloaded chunk'); reads++; return kind(raw(x, y, z)); },
    top: noTop ? null : (x, z) => { for (let y = 200; y > -64; y--) { const v = raw(x, y, z); if (v !== K.OPEN && v !== 'leaf') return y + 1; } return -64; }
  };
};
const SITE = { dim: 'minecraft:overworld', x: 1000, y: 64, z: -1000 };
const survey = (w, opts = {}) => {
  const D = opts.D || D0;
  const job = A.newJob(D, { id: 't', kind: opts.kind || 'approval', key: 'k', site: opts.site || SITE, arena: A.preset(D, opts.preset || 'standard') });
  let guard = 0;
  while (!A.step(D, job, w, opts.units || 5000)) assert(guard++ < 1e6, 'survey terminates');
  return job;
};
const dist = (x, z, s = SITE) => Math.hypot(x - s.x, z - s.z);
const pct = s => [Math.round(100 * s.suitable / s.total), Math.round(100 * s.reachable / s.total)];

test('shipped arena definitions are valid; presets match the spec', () => {
  assert.deepEqual(Array.from(A.validate(D0)), []);
  assert.deepEqual(['compact', 'standard', 'grand'].map(p => [A.preset(D0, p).inner, A.preset(D0, p).outer]), [[16, 32], [24, 48], [32, 64]]);
  assert.equal(A.preset(D0, 'nonsense').preset, 'standard', 'an unknown preset falls back to the default');
  const bad = clone(D0); bad.arena.presets.compact.inner = 40; bad.arena.approval.minSectors = 12; bad.arena.spawn.directions = [[0.5, 1]]; bad.arena.survey.budgetMs = 0;
  const e = A.validate(bad).join('|'); assert.match(e, /arena compact/); assert.match(e, /approval/); assert.match(e, /spawn rules/); assert.match(e, /survey limits/);
});
test('the arrival ring is every column between the radii, by true distance, never the fortress', () => {
  for (const p of ['compact', 'standard', 'grand']) {
    const a = A.preset(D0, p);
    const cols = A.columns(D0, SITE, a);
    assert(cols.every(c => c.d > a.inner && c.d <= a.outer));
    const expect = Math.PI * (a.outer ** 2 - a.inner ** 2);
    assert(Math.abs(cols.length - expect) / expect < 0.02, `${p}: ${cols.length} columns ~ ${Math.round(expect)}`);
    for (let i = 1; i < cols.length; i++) assert(cols[i - 1].cx < cols[i].cx || (cols[i - 1].cx === cols[i].cx && cols[i - 1].cz <= cols[i].cz), 'ordered by chunk');
  }
  const sectors = new Set(A.columns(D0, SITE, A.preset(D0, 'standard')).map(c => c.s)); assert.equal(sectors.size, 8);
  assert.equal(A.sector(10, 0, 8), 0); assert.equal(A.sector(0, 10, 8), 2); assert.equal(A.sector(-10, 0, 8), 4); assert.equal(A.sector(0, -10, 8), 6);
  assert.equal(A.sectorName(D0, 6), 'N'); assert.equal(A.sectorName(D0, 1), 'SE');
});
test('flat open snowfield: approved with every column suitable and reachable from all eight directions', () => {
  const job = survey(world());
  const s = job.result.summary;
  assert.equal(s.status, 'approved'); assert.deepEqual(pct(s), [100, 100]); assert.equal(s.validSectors, 8); assert.equal(job.result.positions.length, s.total);
  for (const k of job.result.positions) { const p = A.unpack(k); assert(Math.hypot(p.dx, p.dz) > 24 && Math.hypot(p.dx, p.dz) <= 48); assert.equal(p.dy, 1); }
  assert(s.reads / s.total < 12, `bounded block reads per column (${(s.reads / s.total).toFixed(1)})`);
});
test('a fortress built inside the inner radius never changes the approval survey', () => {
  const fort = (x, y, z) => { const d = dist(x, z); return d >= 18 && d < 19.5 && y >= 65 && y <= 72 ? K.SOLID : undefined; }; // closed ring wall, 8 tall
  const trench = (x, y, z) => { const d = dist(x, z); return d >= 21 && d < 23.5 && y >= 61 && y <= 64 ? K.OPEN : fort(x, y, z); };
  for (const at of [fort, trench]) {
    const s = survey(world({ at })).result.summary;
    assert.equal(s.status, 'approved'); assert.deepEqual(pct(s), [100, 100]);
  }
});
test('terrain need not match the ward height: a ward in a hollow or on a rise, and rolling hills', () => {
  assert.equal(survey(world({ height: () => 70 })).result.summary.status, 'approved', 'ring six blocks above the ward');
  assert.equal(survey(world({ height: () => 55 })).result.summary.status, 'approved', 'ring nine blocks below the ward');
  const hills = (x, z) => 64 + Math.round(4 * Math.sin(x / 9) + 3 * Math.cos(z / 7));
  const s = survey(world({ height: hills })).result.summary;
  assert.equal(s.status, 'approved'); assert(s.reachable / s.total > 0.9);
});
test('one elevated or blocked arrival position never rejects the site', () => {
  const pillar = (x, z) => (x === SITE.x + 40 && z === SITE.z) ? 80 : 64;
  const job = survey(world({ height: pillar }));
  assert.equal(job.result.summary.status, 'approved'); assert(job.result.summary.reachable >= job.result.summary.total - 2);
});
test('a lake over half the ring: rejected as unsuitable terrain, counted against the whole ring', () => {
  const lake = (x, y, z) => x > SITE.x - 3 && y >= 61 && y <= 64 ? K.WATER : undefined;
  const s = survey(world({ height: (x, z) => x > SITE.x - 3 ? 60 : 64, at: lake })).result.summary;
  assert.equal(s.status, 'rejected'); assert(s.failures.includes('unsuitable'));
  assert(s.reasons.water > s.total * 0.45, 'water columns are named'); assert(s.suitable / s.total <= 0.5);
});
test('lava, magma and powder snow are never arrival ground', () => {
  const hazard = (x, y, z) => (z > SITE.z + 30 && y === 64) ? K.HAZARD : (z < SITE.z - 30 && y === 65) ? K.HAZARD : undefined;
  const s = survey(world({ at: hazard })).result.summary;
  assert(s.reasons.hazard > 0); assert.equal(s.suitable + Object.values(s.reasons).reduce((a, b) => a + b, 0), s.total);
});
test('movement is direction-dependent: a 3-block drop toward the ward is a route, a 3-block climb is not', () => {
  const higherOutside = (x, z) => dist(x, z) > 36 ? 67 : 64;
  const lowerOutside = (x, z) => dist(x, z) > 36 ? 61 : 64;
  const down = survey(world({ height: higherOutside })).result.summary, up = survey(world({ height: lowerOutside })).result.summary;
  assert.equal(down.status, 'approved', 'monsters step off the ledge toward the fortress');
  assert.equal(up.status, 'rejected'); assert(up.failures.includes('unreachable'), 'enough ground, too little route');
  assert(up.suitable === up.total && up.reachable < up.total * 0.5);
  const stairsUp = (x, z) => 64 + Math.max(0, Math.floor(dist(x, z)) - 24), stairsDown = (x, z) => 64 - Math.min(18, Math.max(0, Math.floor(dist(x, z)) - 24));
  assert.equal(survey(world({ height: (x, z) => Math.min(84, stairsUp(x, z)) })).result.summary.reachable > 0, true);
  const sd = survey(world({ height: stairsDown })).result.summary; assert(sd.reachable / sd.total > 0.6, 'one-block steps up toward the ward are walkable');
});
test('excessively steep or high terrain is reported as steep', () => {
  const mountain = (x, z) => x > SITE.x - 10 ? 64 + 30 : 64;
  const s = survey(world({ height: mountain })).result.summary;
  assert(s.reasons.range > 0); assert(s.failures.includes('steep')); assert.equal(s.status, 'rejected');
});
test('trees: ground under a canopy is arrival ground; canopy tops and trunks are not', () => {
  const canopy = (x, y, z) => { const tree = x % 6 === 0 && z % 6 === 0; if (tree && y >= 65 && y <= 68) return K.SOLID; return (y === 69 || y === 70) && Math.abs((x % 6 + 6) % 6 - 0) <= 2 ? 'leaf' : undefined; };
  const s = survey(world({ at: canopy })).result.summary;
  assert.equal(s.status, 'approved'); assert(s.reasons.obstructed > 0 && s.reasons.obstructed < s.total * 0.1, 'trunks are obstructions, the ground beneath leaves is open');
  const lowCanopy = (x, y, z) => y === 66 ? 'leaf' : undefined;
  const low = survey(world({ at: lowCanopy })).result.summary;
  assert.equal(low.suitable, 0, 'no headroom under a low canopy, and nobody stands on leaves');
});
test('snow layers (low collision) are walked in; they need one block of extra headroom', () => {
  const snow = (x, y, z) => y === 65 ? K.PARTIAL : undefined;
  const job = survey(world({ at: snow }));
  assert.equal(job.result.summary.status, 'approved'); assert.equal(A.unpack(job.result.positions[0]).dy, 1, 'standing in the snow layer cell');
  const lowRoof = (x, y, z) => y === 65 ? K.PARTIAL : y === 67 ? K.SOLID : y === 68 ? 'leaf' : undefined;
  assert.equal(survey(world({ at: lowRoof })).result.summary.suitable, 0, 'a snow layer with one air block above is too low for a 1.95-block monster');
});
test('unloaded chunks: never read, reported as an incomplete survey', () => {
  const far = (cx, cz) => cx === ((SITE.x + 40) >> 4);
  const s = survey(world({ unloaded: far })).result.summary;
  assert.equal(s.status, 'incomplete'); assert(s.reasons.unloaded > 0); assert.equal(s.failures[0], 'unloaded');
});
test('sector distribution and every threshold are configurable', () => {
  const D = clone(D0); D.arena.approval.minSuitable = 0.3; D.arena.approval.minReachable = 0.3;
  const threeSides = (x, y, z) => A.sector(x - SITE.x, z - SITE.z, 8) > 2 && y >= 61 && y <= 64 ? K.WATER : undefined;
  const w = () => world({ height: (x, z) => A.sector(x - SITE.x, z - SITE.z, 8) > 2 ? 60 : 64, at: threeSides });
  const s = survey(w(), { D }).result.summary;
  assert.equal(s.validSectors, 3); assert.equal(s.status, 'rejected'); assert.deepEqual(Array.from(s.failures), ['directions']);
  D.arena.approval.minSectors = 3; assert.equal(survey(w(), { D }).result.summary.status, 'approved');
  const strict = clone(D0); strict.arena.approval.minReachable = 0.99;
  assert.equal(survey(world({ height: (x, z) => (x === SITE.x + 40 && z === SITE.z) ? 80 : 64 }), { D: strict }).result.summary.status, 'approved', '> 99% still passes');
});
test('water: monsters swim across a river to the fortress but never arrive in it; swimming can be switched off', () => {
  const river = (x, y, z) => { const d = dist(x, z); return d > 30 && d <= 33 && y >= 62 && y <= 64 ? K.WATER : undefined; };
  const w = () => world({ height: (x, z) => { const d = dist(x, z); return d > 30 && d <= 33 ? 61 : 64; }, at: river });
  const s = survey(w()).result.summary;
  assert.equal(s.status, 'approved'); assert(s.reasons.water > 0); assert(s.reachable > s.total * 0.7);
  const D = clone(D0); D.arena.survey.swimWater = false;
  const dry = survey(w(), { D }).result.summary; assert(dry.reachable < s.reachable * 0.5, 'without swimming the far bank is cut off');
});
test('survey results do not depend on the per-tick slice size; simultaneous surveys do not interfere', () => {
  const hills = (x, z) => 64 + Math.round(3 * Math.sin(x / 5) + 3 * Math.cos(z / 4));
  const a = survey(world({ height: hills }), { units: 1e9 }).result, b = survey(world({ height: hills }), { units: 7 }).result;
  assert.deepEqual(Array.from(b.positions), Array.from(a.positions)); assert.equal(b.summary.reachable, a.summary.reachable);
  const other = { ...SITE, x: -3000, z: 500 };
  const j1 = A.newJob(D0, { id: 'a', key: 'a', site: SITE, arena: A.preset(D0, 'standard') }), j2 = A.newJob(D0, { id: 'b', key: 'b', site: other, arena: A.preset(D0, 'grand') });
  const w1 = world({ height: hills }), w2 = world({ height: () => 70 });
  let done1 = false, done2 = false;
  while (!(done1 && done2)) { if (!done1) done1 = A.step(D0, j1, w1, 300); if (!done2) done2 = A.step(D0, j2, w2, 300); }
  assert.deepEqual(Array.from(j1.result.positions), Array.from(a.positions)); assert.equal(j2.result.summary.status, 'approved'); assert.equal(j2.result.summary.outer, 64);
  assert(A.progress(j1) === 1);
});
test('the reachability search is bounded: a capped search fails safe and says why', () => {
  const D = clone(D0); D.arena.survey.maxNodes = 1000;
  const s = survey(world(), { D }).result.summary;
  assert.equal(s.capped, true); assert(s.failures.includes('capped')); assert.equal(s.status, 'rejected');
});
test('without a heightmap the column scan still finds the surface (fallback path)', () => {
  const s = survey(world({ noTop: true, height: (x, z) => 64 + (x % 3 === 0 ? 1 : 0) })).result.summary;
  assert.equal(s.status, 'approved');
});
test('during a night: the ward route is open through a 1x2 gap and closed by a full wall or a 1-high hole', () => {
  const site = SITE, arena = A.preset(D0, 'standard');
  const route = w => { const j = A.newWardJob(D0, site, arena, { id: 'w' }); let g = 0; while (!A.stepWard(D0, j, w, 500)) assert(g++ < 1e5); return j.result; };
  const wall = gap => (x, y, z) => { const d = dist(x, z); return d >= 14 && d < 15.5 && y >= 65 && y <= 68 && !gap(x, y, z) ? K.SOLID : undefined; };
  assert.equal(route(world()).open, true, 'open field');
  assert.equal(route(world({ at: wall(() => false) })).open, false, 'closed ring wall');
  assert.equal(route(world({ at: wall((x, y, z) => z === site.z && x > site.x && y <= 66) })).open, true, 'gate 1 wide, 2 tall');
  assert.equal(route(world({ at: wall((x, y, z) => z === site.z && x > site.x && y === 65) })).open, false, 'a 1-high hole is not walkable');
  assert.equal(route(world({ at: wall((x, y, z) => z === site.z && x > site.x && y >= 66) })).open, true, 'one step up through the wall');
  const D = clone(D0); D.arena.wardRoute.maxNodes = 100;
  const j = A.newWardJob(D, site, arena, { id: 'cap' }); while (!A.stepWard(D, j, world({ at: wall(() => false) }), 1e6));
  assert.equal(j.result.open, true, 'a capped check never punishes the players');
});
test('spawn cache: random arrivals spread across sectors, wave directions, revalidation, crowding, never inside', () => {
  const job = survey(world());
  const cache = A.cacheFrom(D0, 'k', SITE, job.result.summary, job.result.positions, 0);
  assert.equal(A.cacheSize(cache), job.result.positions.length); assert(cache.sectors.every(l => l.length > 300));
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const p1 = A.wavePlan(D0, cache, 1, 6, rnd), p6 = A.wavePlan(D0, cache, 6, 6, rnd), p3 = A.wavePlan(D0, cache, 3, 6, rnd);
  assert.equal(p1.sectors.length, 1, 'the first wave comes from one side'); assert.equal(p6.sectors.length, 8, 'the last from everywhere'); assert(p3.sectors.length >= 2 && p3.sectors.length <= 3);
  const two = { wave: 2, sectors: [0, 4], share: 0.85 };
  const counts = new Array(8).fill(0); const used = new Set();
  for (let i = 0; i < 2000; i++) { const r = A.pick(D0, cache, two, rnd, () => 'ok'); counts[r.sector]++; used.add(r.pos); const p = A.unpack(r.pos); assert(Math.hypot(p.dx, p.dz) > 24); }
  assert((counts[0] + counts[4]) / 2000 > 0.8, 'most arrivals from the wave directions'); assert(counts.filter(c => c > 0).length === 8, 'a few from anywhere');
  assert(used.size > 1000, 'many distinct positions, not eight fixed points');
  const before = A.cacheSize(cache);
  const blocked = A.pick(D0, cache, null, rnd, () => 'blocked');
  assert.equal(blocked.pos, null); assert.equal(A.cacheSize(cache), before - D0.arena.spawn.attempts, 'invalid ground leaves the cache'); assert.equal(cache.invalid, D0.arena.spawn.attempts);
  assert(Object.values(cache.bad).reduce((a, b) => a + b, 0) === D0.arena.spawn.attempts, 'invalid picks are counted per chunk');
  const crowded = A.pick(D0, cache, null, rnd, () => 'crowded'); assert.equal(crowded.pos, null); assert.equal(A.cacheSize(cache), before - D0.arena.spawn.attempts, 'crowded ground stays');
  const empty = A.cacheFrom(D0, 'k', SITE, job.result.summary, [], 0); assert.equal(A.pick(D0, empty, p1, rnd, () => 'ok').pos, null, 'no fallback when there is no ground');
  const onlyOne = A.cacheFrom(D0, 'k', SITE, job.result.summary, [job.result.positions[0]], 0);
  assert.deepEqual(Array.from(A.wavePlan(D0, onlyOne, 6, 6, rnd).sectors).length, 1, 'directions never exceed the sectors that have ground');
  assert.equal(A.patch(A.key(10, 1, 11)), A.patch(A.key(11, 1, 10)), 'neighbouring columns share a crowding patch');
});
test('spawn cache persistence round-trips and is tied to its site and arena', () => {
  const job = survey(world());
  const site = { ...SITE, arena: A.preset(D0, 'standard') };
  const cache = A.cacheFrom(D0, '1000,64,-1000', site, job.result.summary, job.result.positions, 5);
  const text = JSON.stringify(A.encode(cache));
  const back = A.decode(D0, JSON.parse(text));
  assert.equal(A.cacheSize(back), A.cacheSize(cache)); assert.deepEqual(Array.from(back.sectors[3]), Array.from(cache.sectors[3]));
  assert.equal(A.cacheValid(back, '1000,64,-1000', site), true);
  assert.equal(A.cacheValid(back, '1000,65,-1000', { ...site, y: 65 }), false, 'a moved ward needs a new survey');
  assert.equal(A.cacheValid(back, '1000,64,-1000', { ...site, arena: A.preset(D0, 'grand') }), false, 'a resized arena needs a new survey');
  assert.equal(A.decode(D0, { schema: 9 }), null); assert.equal(A.decode(D0, null), null);
  const grand = survey(world(), { preset: 'grand' });
  const g = JSON.stringify(A.encode(A.cacheFrom(D0, 'g', SITE, grand.result.summary, grand.result.positions, 0)));
  assert(g.length > 30000, 'a Grand cache needs the split storage in 61_longest_night.js (' + g.length + ' chars)');
});
test('survey cost estimate for the dedicated server (reads per arena, logic only)', () => {
  const hills = (x, z) => 64 + Math.round(4 * Math.sin(x / 9) + 3 * Math.cos(z / 7));
  const rows = ['compact', 'standard', 'grand'].map(p => { const t = Date.now(); const j = survey(world({ height: hills }), { preset: p }); return { p, cols: j.cols.length, reads: j.reads, nodes: j.nodes, ms: Date.now() - t }; });
  rows.forEach(r => assert(r.reads < r.cols * 14, `${r.p}: ${r.reads} reads for ${r.cols} columns`));
  console.log('  survey cost (Node, synthetic hills): ' + rows.map(r => `${r.p} ${r.cols} columns, ${r.reads} reads, ${r.nodes} nodes, ${r.ms} ms`).join('; '));
});
console.log(`PASS: ${results.length} Star Ward arena scenarios (synthetic terrain). In-game classification, chunk loading and timing remain owner playtests.`);
