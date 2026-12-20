// Exercises the Longest Night state machine (61_longest_night.js) and its ledger hooks with the real definitions.
// Deterministic logic only; client playthroughs are recorded separately in docs/testing/.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const noop = () => {};
const loginHandlers = [];
const sink = { tags: noop, recipes: noop, commandRegistry: noop, tick: noop, loaded: noop };
const context = vm.createContext({
  global: {}, console: { info: noop, error: noop, warn: noop }, Java: { loadClass: () => class {} },
  ServerEvents: sink, PlayerEvents: { loggedIn: fn => loginHandlers.push(fn), tick: noop }, FTBQuestsEvents: { customTask: noop, completed: noop },
  EntityEvents: { spawned: noop, death: noop, hurt: noop }, BlockEvents: { placed: noop, broken: noop, rightClicked: noop }, LevelEvents: { afterExplosion: noop },
  ItemEvents: { rightClicked: noop }, Item: { exists: () => true, of: () => ({}) },
  Text: new Proxy({}, { get: () => x => x })
});
for (const f of ['25_campaign_definitions.js', '26_contribution_values.js', '30_progression_ledger.js', '60_longest_night_definitions.js', '60_star_ward_arena.js', '61_longest_night.js'])
  vm.runInContext(fs.readFileSync('kubejs/server_scripts/' + f, 'utf8'), context, { filename: f });
const api = vm.runInContext(`({wnNew,wnMigrate,wnRefresh,wnProposeSite,wnConfirmSite,wnRemoveSite,wnAddStation,wnRemoveStation,wnPrepare,wnStart,wnEnemyGone,wnTick,wnDamage,wnRepair,
  wnInterrupt,wnAbandon,wnScale,wnMaxActive,wnHeraldHealth,wnHeraldPhase,wnAward,wnActionAllowed,wnRewardsFor,wnValidate,wnWaveQueue,wnMarker,wnEligible,wnNearby,wnClearEnemies,wbNewState,wbRecordEventVictory,wbGrantKeyed,wbExtraFragments,wbRecordFragment,wnCanBreak,wnBlastKeeps,wnRecordSurvey,wnSetArena,wnPosKey})`, context);
const D = JSON.parse(JSON.stringify(context.global.WB_NIGHT));
const C = context.global.WB_CAMPAIGN;
const clone = x => JSON.parse(JSON.stringify(x));
const results = [];
const test = (name, fn) => { fn(); results.push(name); };
const site = { dim: 'minecraft:overworld', x: 100, y: 64, z: 100 };
const KEY = '100,64,100';
const approved = { status: 'approved', failures: [], total: 5400, suitable: 4000, reachable: 3500, validSectors: 8, sectorValid: [true, true, true, true, true, true, true, true], kind: 'approval', preset: 'standard' };
const ready = () => { const n = api.wnNew(); api.wnRefresh(n, true); api.wnProposeSite(D, n, site); api.wnRecordSurvey(n, KEY, approved); api.wnConfirmSite(n, KEY, 'host'); return n; };
const clearWave = (n, now) => { while (n.queue.length) n.queue.shift(); const k = n.remaining; for (let i = 0; i < k; i++) api.wnEnemyGone(n, n.attemptId); return api.wnTick(D, n, now); };

test('shipped definitions are valid', () => assert.deepEqual(Array.from(api.wnValidate(D)), []));
test('invalid enemies, missing finale and oversized waves are rejected', () => {
  const bad = clone(D); bad.difficulties.story.waves[0] = [['dragon', 1]]; bad.difficulties.story.waves[4] = [['stray', 2]]; bad.difficulties.hard.waves[0] = [['zombie', 40]];
  const e = api.wnValidate(bad).join('|'); assert.match(e, /bad enemy dragon/); assert.match(e, /finale/); assert.match(e, /exceeds 60/);
});
test('locked until all Act IV prerequisites; never starts by itself', () => {
  const n = api.wnNew(); assert.equal(api.wnRefresh(n, false), 'locked'); assert.equal(api.wnRefresh(n, true), 'available'); assert.equal(n.phase, 'available');
  assert.equal(api.wnProposeSite(D, n, site), 'proposed'); assert.equal(api.wnPrepare(D, n, 'story', 1, 0, 0), 'nosite');
});
test('sites need the Overworld, an approving survey and explicit confirmation', () => {
  const n = api.wnNew(); assert.equal(api.wnProposeSite(D, n, { ...site, dim: 'minecraft:the_nether' }), 'dimension');
  assert.equal(api.wnProposeSite(D, n, site), 'proposed'); assert.equal(n.proposals[KEY].arena.preset, 'standard'); assert.equal(n.proposals[KEY].arena.inner, 24);
  assert.equal(api.wnConfirmSite(n, KEY, 'op'), 'pending', 'not surveyed yet');
  api.wnRecordSurvey(n, KEY, { ...approved, status: 'rejected', failures: ['unsuitable'] }); assert.equal(api.wnConfirmSite(n, KEY, 'op'), 'survey');
  api.wnRecordSurvey(n, KEY, approved); assert.equal(api.wnConfirmSite(n, KEY, 'op'), 'confirmed'); assert.equal(api.wnConfirmSite(n, KEY, 'op'), 'duplicate');
  assert.equal(n.site.arena.outer, 48, 'the arena is stored with the approved site'); assert.equal(Object.keys(n.proposals).length, 0);
  assert.equal(api.wnProposeSite(D, n, { ...site, x: 500 }), 'exists');
});
test('several proposals survey side by side without overwriting each other; arena presets are per proposal', () => {
  const n = api.wnNew();
  assert.equal(api.wnProposeSite(D, n, { ...site, by: 'alice' }), 'proposed');
  assert.equal(api.wnProposeSite(D, n, { ...site, x: 400, by: 'bob', preset: 'grand' }), 'proposed');
  assert.deepEqual(Array.from(Object.keys(n.proposals)).sort(), [KEY, '400,64,100']);
  assert.equal(n.proposals['400,64,100'].arena.outer, 64); assert.equal(n.proposals[KEY].by, 'alice');
  api.wnRecordSurvey(n, '400,64,100', approved);
  assert.equal(n.proposals[KEY].survey.status, 'pending', 'one survey result never lands on another proposal');
  assert.equal(api.wnSetArena(D, n, KEY, 'compact'), 'changed'); assert.equal(n.proposals[KEY].arena.inner, 16); assert.equal(n.proposals[KEY].survey.status, 'pending');
  assert.equal(api.wnSetArena(D, n, KEY, 'huge'), 'preset');
  assert.equal(api.wnConfirmSite(n, '400,64,100', 'host'), 'confirmed');
  assert.equal(api.wnSetArena(D, n, '400,64,100', 'compact'), 'confirmed', 'a confirmed site keeps its arena');
  assert.equal(api.wnConfirmSite(n, KEY, 'host'), 'exists', 'one confirmed site per world');
  const full = api.wnNew(); for (let i = 0; i < D.arena.survey.maxProposals; i++) assert.equal(api.wnProposeSite(D, full, { ...site, x: 1000 + 200 * i }), 'proposed');
  assert.equal(api.wnProposeSite(D, full, { ...site, x: -5000 }), 'full');
  assert.equal(api.wnRemoveSite(full, { x: 1000, y: 64, z: 100 }), 'removed'); assert.equal(api.wnProposeSite(D, full, { ...site, x: -5000 }), 'proposed');
});
test('stations register within radius, per-type limits and no duplicates', () => {
  const n = ready();
  assert.equal(api.wnAddStation(D, n, 'infirmary', { x: 105, y: 64, z: 100 }), 'added'); assert.equal(api.wnAddStation(D, n, 'infirmary', { x: 105, y: 64, z: 100 }), 'duplicate');
  assert.equal(api.wnAddStation(D, n, 'workshop', { x: 140, y: 64, z: 100 }), 'far');
  api.wnAddStation(D, n, 'infirmary', { x: 106, y: 64, z: 100 }); assert.equal(api.wnAddStation(D, n, 'infirmary', { x: 107, y: 64, z: 100 }), 'full');
  assert.equal(api.wnRemoveStation(n, { x: 105, y: 64, z: 100 }), 'removed');
});
test('preparation snapshots difficulty, participant scale and bounded fragment bonus', () => {
  const n = ready(); assert.equal(api.wnPrepare(D, n, 'impossible', 1, 0, 0), 'difficulty');
  assert.equal(api.wnPrepare(D, n, 'story', 3, 9, 0), 'prepared'); assert.equal(n.attemptId, 'night1'); assert.equal(n.scale, 1.9); assert.equal(n.maxIntegrity, 125); assert.equal(n.integrity, 125);
  assert.equal(api.wnPrepare(D, n, 'hard', 1, 0, 0), 'busy');
  api.wnStart(D, n, 0); assert.equal(n.queue.length, 8); assert.equal(n.scale, 1.9); assert.equal(n.maxActive, 10); assert.equal(n.heraldHealth, 128);
});
test('scaling covers one to ten players with diminishing returns, bounded field and Herald health', () => {
  const s = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(p => api.wnScale(D, p));
  assert.deepEqual(s, [1, 1.5, 1.9, 2.3, 2.6, 2.9, 3.2, 3.4, 3.6, 3.8]); assert.equal(api.wnScale(D, 40), 3.8); assert.equal(api.wnScale(D, 0), 1);
  for (let i = 2; i < s.length; i++) assert(s[i] - s[i - 1] <= s[i - 1] - s[i - 2] + 1e-9, 'each extra player adds no more than the last');
  assert.equal(api.wnMaxActive(D, 'story', 1), 8); assert.equal(api.wnMaxActive(D, 'hard', 10), 24); assert.equal(api.wnMaxActive(D, 'standard', 10), 23);
  assert.equal(api.wnHeraldHealth(D, 'standard', 1), 160); assert.equal(api.wnHeraldHealth(D, 'hard', 10), 962); assert(api.wnHeraldHealth(D, 'hard', 99) <= 4000); assert(api.wnHeraldHealth(D, 'legendary', 99) <= 4000);
});
test('the Frost Herald calls its escort once per final wave, keeping the enemy count exact', () => {
  const n = ready(); api.wnPrepare(D, n, 'standard', 4, 0, 0); api.wnStart(D, n, 0);
  assert.equal(api.wnHeraldPhase(D, n), 0, 'no escort before the final wave');
  const fresh = ready(); api.wnPrepare(D, fresh, 'standard', 4, 0, 0); api.wnStart(D, fresh, 0);
  let t = 1000; for (let w = 1; w < 6; w++) { clearWave(fresh, t); t += 1000; api.wnTick(D, fresh, t + 30 * 20); t += 30 * 20 + 1; }
  assert.equal(fresh.wave, 6); const before = fresh.remaining, queued = fresh.queue.length;
  const added = api.wnHeraldPhase(D, fresh); assert.equal(added, Math.round(2 * 2.3) * 2); assert.equal(added, 10);
  assert.equal(fresh.remaining, before + added); assert.equal(fresh.queue.length, queued + added);
  assert.equal(api.wnHeraldPhase(D, fresh), 0, 'only once');
  assert.equal(clearWave(fresh, t), 'completed');
  const interrupted = ready(); api.wnPrepare(D, interrupted, 'story', 1, 0, 0); api.wnStart(D, interrupted, 0); interrupted.heraldCalled = true; api.wnInterrupt(interrupted, 'test'); api.wnPrepare(D, interrupted, 'story', 1, 0, 0); api.wnStart(D, interrupted, 10);
  assert.equal(interrupted.heraldCalled, false, 'a restarted wave has a fresh Herald phase');
});
test('fragment bonus is capped lower on Hard so it never exceeds Standard base integrity', () => {
  const n = ready(); api.wnPrepare(D, n, 'hard', 1, 9, 0); assert.equal(n.maxIntegrity, 95);
  const m = ready(); api.wnPrepare(D, m, 'standard', 1, 9, 0); assert.equal(m.maxIntegrity, 125);
});
test('every scaled wave, including the Herald escort, stays within 60 enemies; bad escorts are rejected', () => {
  const bad = clone(D); bad.difficulties.story.escort = [['herald', 1]]; bad.scaleByPlayers = [1, 0.5]; bad.difficulties.hard.fragmentCap = 40;
  const e = api.wnValidate(bad).join('|'); assert.match(e, /bad escort/); assert.match(e, /scaleByPlayers/); assert.match(e, /fragmentCap/);
  const big = clone(D); big.difficulties.hard.escort = [['guard', 10]]; assert.match(api.wnValidate(big).join('|'), /exceeds 60/);
});
test('story night runs five waves to dawn with respites', () => {
  const n = ready(); api.wnPrepare(D, n, 'story', 1, 0, 0); assert.equal(api.wnStart(D, n, 0), 'started'); assert.equal(n.wave, 1); assert.equal(n.remaining, 4);
  assert.equal(api.wnTick(D, n, 10), 'none');
  assert.equal(clearWave(n, 20), 'cleared'); assert.equal(n.phase, 'between'); assert.equal(n.checkpoint, 1);
  assert.equal(api.wnTick(D, n, 20 + 44 * 20), 'none'); assert.equal(api.wnTick(D, n, 20 + 45 * 20), 'wave'); assert.equal(n.wave, 2);
  let t = 2000; for (let w = 2; w <= 4; w++) { assert.equal(clearWave(n, t), 'cleared'); t += 2000; assert.equal(api.wnTick(D, n, t), 'wave'); }
  assert.equal(n.wave, 5); assert(n.queue.includes('herald'));
  assert.equal(clearWave(n, t + 10), 'completed'); assert.equal(n.phase, 'completed'); assert.equal(n.victories.story, true);
});
test('stale-attempt and between-wave deaths never count', () => {
  const n = ready(); api.wnPrepare(D, n, 'story', 1, 0, 0); api.wnStart(D, n, 0);
  assert.equal(api.wnEnemyGone(n, 'night0'), false); assert.equal(n.remaining, 4);
});
test('ward damage fails the night with a cooldown; nothing is lost and a new attempt follows', () => {
  const n = ready(); api.wnPrepare(D, n, 'story', 1, 0, 0); api.wnStart(D, n, 100);
  for (let i = 0; i < 19; i++) assert.equal(api.wnDamage(D, n, 5, 100, 'breach'), 'damaged');
  assert.equal(api.wnDamage(D, n, 5, 100, 'breach'), 'failed'); assert.equal(n.phase, 'failed'); assert.equal(n.cooldownUntil, 2500);
  assert.equal(api.wnPrepare(D, n, 'story', 1, 0, 2499), 'cooldown'); assert.equal(api.wnPrepare(D, n, 'story', 1, 0, 2500), 'prepared'); assert.equal(n.attemptId, 'night2');
});
test('repairs are bounded by the per-wave cap and the ward maximum', () => {
  const n = ready(); api.wnPrepare(D, n, 'story', 1, 0, 0); api.wnStart(D, n, 0);
  assert.equal(api.wnRepair(D, n, 10), 0); api.wnDamage(D, n, 50, 0, 'x');
  assert.equal(api.wnRepair(D, n, 10), 10); assert.equal(api.wnRepair(D, n, 10), 10); assert.equal(api.wnRepair(D, n, 10), 10); assert.equal(api.wnRepair(D, n, 10), 0); assert.equal(n.integrity, 80);
  clearWave(n, 10); api.wnTick(D, n, 10 + 900); assert.equal(api.wnRepair(D, n, 30), 20); assert.equal(n.integrity, 100);
});
test('interruption keeps attempt, difficulty and checkpoint; resume starts the next wave', () => {
  const n = ready(); api.wnPrepare(D, n, 'standard', 1, 0, 0); api.wnStart(D, n, 0); clearWave(n, 5); api.wnTick(D, n, 5 + 600); clearWave(n, 700);
  assert.equal(api.wnInterrupt(n, 'restart'), 'interrupted'); assert.equal(n.checkpoint, 2); assert.equal(n.remaining, 0);
  const saved = api.wnMigrate(clone(n)); assert.equal(api.wnPrepare(D, saved, 'hard', 1, 0, 0), 'resumed'); assert.equal(saved.difficulty, 'standard'); assert.equal(saved.attemptId, 'night1');
  api.wnStart(D, saved, 0); assert.equal(saved.wave, 3);
});
test('abandon clears without cooldown or reward', () => {
  const n = ready(); api.wnPrepare(D, n, 'story', 1, 0, 0); api.wnStart(D, n, 0); assert.equal(api.wnAbandon(n), 'abandoned'); assert.equal(n.phase, 'available'); assert.equal(api.wnAbandon(n), 'idle');
});
test('participation needs real actions; action cap per wave; presence alone earns nothing', () => {
  const n = ready(); api.wnPrepare(D, n, 'story', 2, 0, 0);
  assert.equal(api.wnAward(api.wnNew(), 'A', 'meals', 2), 0);
  for (let i = 0; i < D.actionsPerWave; i++) assert(api.wnActionAllowed(D, n, 'A')); assert.equal(api.wnActionAllowed(D, n, 'A'), false);
  api.wnAward(n, 'A', 'meals', 2); api.wnAward(n, 'A', 'light', 1); api.wnAward(n, 'B', 'defense', 5); api.wnAward(n, 'A', 'repair', 2); api.wnAward(n, 'A', 'medicine', 2);
  api.wnStart(D, n, 0); for (let w = 1; w <= 5; w++) { clearWave(n, w * 2000); if (n.phase === 'between') api.wnTick(D, n, w * 2000 + 2000); }
  assert.equal(n.phase, 'completed');
  const a = Array.from(api.wnRewardsFor(D, n, 'A').map(r => r.key)); assert.deepEqual(a, ['night:medal', 'night:victory:story']);
  assert.deepEqual(Array.from(api.wnRewardsFor(D, n, 'B')), []); assert.deepEqual(Array.from(api.wnRewardsFor(D, n, 'C')), []);
});
test('hard adds the trophy; tokens scale with difficulty', () => {
  const n = ready(); api.wnPrepare(D, n, 'hard', 1, 0, 0); api.wnAward(n, 'A', 'defense', 9); n.phase = 'completed';
  const r = api.wnRewardsFor(D, n, 'A'); assert.deepEqual(Array.from(r.map(x => x.key)), ['night:medal', 'night:victory:hard', 'night:trophy']); assert.equal(r[1].reward.count, 3);
});
test('ledger: shared victory needs Act IV, applies once; keyed rewards never repeat across replays', () => {
  const s = api.wbNewState(); assert.equal(api.wbRecordEventVictory(C, s, 'longest_night', 0), 'closed');
  s.projects.northern_observatory = { total: 600, reached: { northern_observatory_built: 1 } }; s.projects.winter_guard = { total: 500, reached: { winter_guard_ready: 2 } };
  assert.equal(api.wbRecordEventVictory(C, s, 'longest_night', 0), 'closed');
  s.projects.star_fragments = { total: 12, reached: { star_fragments_found: 3 } };
  assert.equal(api.wbRecordEventVictory(C, s, 'longest_night', 0), 'applied'); assert(s.projects.longest_night.reached.longest_night_survived !== undefined);
  assert.equal(api.wbRecordEventVictory(C, s, 'longest_night', 1), 'duplicate'); assert.equal(api.wbRecordEventVictory(C, s, 'winter_guard', 1), 'unknown');
  const reward = { item: 'winterbound:night_watch_medal', count: 1 };
  assert.equal(api.wbGrantKeyed(s, 'A', 'night:medal', reward), 'granted'); assert.equal(api.wbGrantKeyed(s, 'A', 'night:medal', reward), 'duplicate'); assert.equal(api.wbGrantKeyed(s, 'B', 'night:medal', reward), 'granted');
  assert.deepEqual(Array.from(C.projects.santas_workshop.requires), ['longest_night_survived']);
});
test('extra unique fragments after the goal count toward the bounded ward bonus', () => {
  const s = api.wbNewState(); s.projects.northern_observatory = { total: 600, reached: { northern_observatory_built: 1 } };
  const ids = Object.keys(C.fragmentSources).filter(k => C.fragmentSources[k].quest);
  ids.slice(0, 11).forEach(id => api.wbRecordFragment(C, s, id, 'U', 'u', 0)); assert.equal(api.wbExtraFragments(C, s), 0);
  ids.slice(11, 15).forEach(id => api.wbRecordFragment(C, s, id, 'U', 'u', 0)); assert.equal(s.projects.star_fragments.total, 12); assert.equal(api.wbExtraFragments(C, s), 3);
});
test('unknown or malformed saved data fails closed instead of resetting progress', () => {
  assert.throws(() => api.wnMigrate({ schema: 3, phase: 'completed' }), /review/);
  assert.throws(() => api.wnMigrate({ schema: 1, phase: 'unknown' }), /review/);
  const bad = ready(); bad.queue = null; assert.throws(() => api.wnMigrate(bad), /review/);
  assert.equal(api.wnMigrate(null).phase, 'locked');
});
test('beta.1 saves upgrade: confirmed sites keep approval as Standard arenas and are marked for resurvey; progress untouched', () => {
  const legacySite = { dim: 'minecraft:overworld', x: 100, y: 64, z: 100, confirmed: true, confirmedBy: 'host', arrivals: [{ x: 148, y: 64, z: 100 }, { x: 52, y: 70, z: 100 }], report: { blockEntities: 2 }, bounds: { radius: 64 } };
  const old = { schema: 1, phase: 'interrupted', attempt: 3, attemptId: 'night3', difficulty: 'standard', site: legacySite, stations: { '105,64,100': { type: 'infirmary', x: 105, y: 64, z: 100 } },
    wave: 2, checkpoint: 2, integrity: 80, maxIntegrity: 100, queue: [], remaining: 0, participants: { u1: { points: 9, roles: { defense: 9 } } }, live: {}, history: [], victories: { story: true }, generation: 4 };
  const n = api.wnMigrate(clone(old));
  assert.equal(n.schema, 2); assert.equal(n.site.confirmed, true); assert.equal(n.site.arena.preset, 'standard'); assert.equal(n.site.arena.inner, 24); assert.equal(n.site.arena.outer, 48);
  assert.equal(n.site.survey.needsResurvey, true); assert.equal(n.site.legacyArrivals.length, 2); assert.equal(n.site.arrivals, undefined);
  assert.equal(n.phase, 'interrupted'); assert.equal(n.checkpoint, 2); assert.equal(n.attemptId, 'night3'); assert.equal(n.participants.u1.points, 9); assert.equal(n.victories.story, true);
  assert.deepEqual(Array.from(Object.keys(n.stations)), ['105,64,100']); assert.equal(Object.keys(n.proposals).length, 0);
  assert.equal(n.history.at(-1).k, 'migrated');
  const unconfirmed = api.wnMigrate({ ...clone(old), phase: 'available', site: { ...clone(legacySite), confirmed: false } });
  assert.equal(unconfirmed.site, null); assert.equal(unconfirmed.proposals[KEY].survey.status, 'pending', 'an unconfirmed beta.1 site must be surveyed before confirmation');
  assert.equal(api.wnMigrate(clone(n)).schema, 2, 'migration is idempotent');
});
test('site positions reject NaN and unsafe heights', () => {
  for(const bad of [{...site,x:NaN}, {...site,y:500}])
    assert.equal(api.wnProposeSite(D, api.wnNew(), bad), 'invalid');
});
test('checkpoint resume changes generation so old entities can never join the resumed wave', () => {
  const n=ready(); api.wnPrepare(D,n,'story',1,0,0); assert.equal(api.wnMarker(n),null);
  api.wnStart(D,n,0); const marker=api.wnMarker(n); assert.equal(marker,'wb_night_night1_g1');
  api.wnInterrupt(n,'reload'); api.wnPrepare(D,n,'story',1,0,100); api.wnStart(D,n,100);
  assert.equal(api.wnMarker(n),'wb_night_night1_g2'); assert.notEqual(api.wnMarker(n),marker);
  n.attemptId='night1]'; assert.equal(api.wnMarker(n),null);
});
test('production eligibility is fail closed; spectators, other dimensions and distant heights do not scale', () => {
  const n=ready(); context.global.wbProductionEligibility=undefined; assert.equal(api.wnEligible({},{}),false);
  context.global.wbProductionEligibility=(server,p)=>p.denied?'creative':null;
  const player=(extra={})=>({x:100.5,y:64,z:100.5,level:{dimension:'minecraft:overworld'},...extra});
  const players=[player(),player({denied:true}),player({y:200}),player({level:{dimension:'minecraft:the_nether'}})];
  assert.equal(api.wnNearby({players},n).length,1);
});
test('cleanup discards only owned enemies of this attempt; never kills unrelated entities or issues credit', () => {
  const n=ready(); api.wnPrepare(D,n,'story',1,0,0); api.wnStart(D,n,0);
  const removed=[]; const entity=(id,tags)=>({tags:{contains:t=>tags.includes(t)},discard:()=>removed.push(id),kill:()=>{throw Error('must not kill')}});
  const entities=[entity('own',['wb_night','winterbound_night_owned','wb_night_night1']),entity('other attempt',['wb_night','winterbound_night_owned','wb_night_night2']),entity('natural',['wb_night']),entity('pig',[])];
  api.wnClearEnemies({getLevel:()=>({getEntities:()=>entities})},n);
  assert.deepEqual(removed,['own']); assert.equal(n.remaining,4); assert.deepEqual(Object.keys(n.live),[]);
});
test('unsafe configuration cannot silently admit unreviewed (flying) enemies or invalid timing',()=>{
  const bad=clone(D); bad.enemies.zombie.id='minecraft:ghast'; bad.maxScale=Infinity; bad.actionsPerWave=999; bad.lanternDrainSeconds=0;
  const errors=api.wnValidate(bad).join('|'); assert.match(errors,/unreviewed enemy/); assert.match(errors,/scaling\/action\/timer/);
  for(const value of [null, {}, {...D,difficulties:{story:{waves:null}}}, {...D,difficulties:{story:{waves:[null]}}}]) assert(api.wnValidate(value).length > 0);
  const nonfinite=clone(D);nonfinite.difficulties.story.integrity=Infinity;assert.match(api.wnValidate(nonfinite).join('|'),/invalid limits/);
});
test('offline recognition survives a later attempt through stable ledger entitlements',()=>{
  const best={getInt:k=>best[k]||0,putInt:(k,v)=>best[k]=v,putBoolean:(k,v)=>best[k]=v};
  context.global.wbLedgerApi={load:()=>({ent:{offline:{'night:victory:standard':{s:'pending'}}}})};
  const player={uuid:'offline',persistentData:{getCompound:()=>best,put:()=>{}}};
  loginHandlers.at(-1)({server:{persistentData:{getString:()=>''}},player});
  assert.equal(best.victory_standard,true);assert.equal(best.wave,6);assert.equal(best.victory_hard,undefined);
});
// ---- 0.9.1 siege -------------------------------------------------------------------------------------------------
test('siege: five difficulties, digging rises with difficulty, Story never digs, caps hold', () => {
  assert.deepEqual(Object.keys(D.difficulties), ['story', 'standard', 'hard', 'nightmare', 'legendary']);
  assert.deepEqual(Object.keys(D.difficulties).map(k => D.difficulties[k].dig), ['none', 'soft', 'stone', 'iron', 'any']);
  assert.deepEqual(Object.keys(D.arena.presets).map(k => [D.arena.presets[k].inner, D.arena.presets[k].outer]), [[16, 32], [24, 48], [32, 64]]);
  assert.equal(D.arena.defaultPreset, 'standard'); assert(D.participantMargin >= D.leashMargin);
  assert(api.wnMaxActive(D, 'legendary', 10) <= 40); assert(api.wnMaxActive(D, 'hard', 10) <= 24);
  assert(D.difficulties.legendary.waves.length > D.difficulties.nightmare.waves.length && D.difficulties.nightmare.waves.length > D.difficulties.hard.waves.length);
  Object.keys(D.enemies).forEach(k => assert(['digger', 'rusher', 'ranged', 'climber', 'sapper'].includes(D.enemies[k].role), k + ' has a role'));
  const bad = clone(D); bad.difficulties.standard.dig = 'diamond'; bad.difficulties.hard.digSeconds = 0; bad.difficulties.legendary.activeCap = 99;
  const e = api.wnValidate(bad).join('|'); assert.match(e, /standard: invalid dig tier/); assert.match(e, /hard: invalid dig tier/); assert.match(e, /activeCap/);
});
test('siege: dig tiers break only what each difficulty allows; never block entities, fluids, ward blocks or bedrock', () => {
  const planks = { id: 'minecraft:oak_planks', hardness: 2, axe: true }, dirt = { id: 'minecraft:dirt', hardness: 0.5, shovel: true };
  const cobble = { id: 'minecraft:cobblestone', hardness: 2, pickaxe: true }, iron = { id: 'minecraft:iron_block', hardness: 5, pickaxe: true, needsIron: false };
  const diamondOre = { id: 'minecraft:diamond_ore', hardness: 3, pickaxe: true, needsIron: true }, obsidian = { id: 'minecraft:obsidian', hardness: 50, pickaxe: true, needsDiamond: true };
  const row = b => ['soft', 'stone', 'iron', 'any', 'none'].map(t => api.wnCanBreak(t, b));
  assert.deepEqual(row(planks), [true, true, true, true, false]); assert.deepEqual(row(dirt), [true, true, true, true, false]);
  assert.deepEqual(row(cobble), [false, true, true, true, false]); assert.deepEqual(row(iron), [false, true, true, true, false]);
  assert.deepEqual(row(diamondOre), [false, false, true, true, false]); assert.deepEqual(row(obsidian), [false, false, false, true, false]);
  for (const never of [{ ...planks, entity: true }, { ...cobble, id: 'winterbound:star_ward' }, { id: 'minecraft:bedrock', hardness: -1, pickaxe: true }, { id: 'minecraft:water', hardness: 100, fluid: true }, { id: 'minecraft:air', hardness: 0, open: true }])
    assert.deepEqual(row(never), [false, false, false, false, false], never.id);
});
test('event explosions break ordinary arena blocks but keep containers, the ward, stations, fluids, unbreakables and anything outside the arena', () => {
  const R = D.arena.presets.standard.outer, stone = { id: 'minecraft:stone_bricks', hardness: 1.5 };
  assert.equal(api.wnBlastKeeps(stone, site, R, site.x + 5, site.z), false, 'a wall inside the arena can be blown open');
  assert.equal(api.wnBlastKeeps({ id: 'minecraft:chest', hardness: 2.5, entity: true }, site, R, site.x + 5, site.z), true);
  assert.equal(api.wnBlastKeeps({ id: 'winterbound:star_ward', hardness: 5 }, site, R, site.x, site.z), true);
  assert.equal(api.wnBlastKeeps({ id: 'winterbound:ward_lantern', hardness: 1 }, site, R, site.x + 3, site.z), true);
  assert.equal(api.wnBlastKeeps({ id: 'minecraft:water', hardness: 100, fluid: true }, site, R, site.x + 2, site.z), true);
  assert.equal(api.wnBlastKeeps({ id: 'minecraft:bedrock', hardness: -1 }, site, R, site.x + 2, site.z), true);
  assert.equal(api.wnBlastKeeps(stone, site, R, site.x + R + 1, site.z), true, 'a house just outside the arena is untouched');
  assert.equal(api.wnBlastKeeps(stone, site, R, site.x + 33, site.z + 33), false, 'the arena is a circle: 48 blocks radius');
  assert.equal(api.wnBlastKeeps(stone, site, R, site.x + 34, site.z + 34), true);
  assert.equal(api.wnBlastKeeps(stone, null, R, 0, 0), true, 'no site, nothing breaks');
});
console.log(`PASS: ${results.length} Longest Night logic scenarios. Client playthrough and multiplayer acceptance remain separate.`);
