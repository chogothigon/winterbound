// Exercises Act VI (70_christmas_reborn.js) and the holiday activities (72_holidays.js) with the real campaign
// definitions and ledger. Deterministic logic with injected dates and members; client checks live in docs/testing/.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const noop = () => {};
const sink = { tags: noop, recipes: noop, commandRegistry: noop, tick: noop, loaded: noop };
const context = vm.createContext({
  global: {}, console: { info: noop, error: noop, warn: noop }, Java: { loadClass: () => class {} }, JsonIO: { read: () => null },
  ServerEvents: sink, PlayerEvents: { loggedIn: noop, tick: noop }, FTBQuestsEvents: { customTask: noop, completed: noop },
  EntityEvents: { spawned: noop, death: noop, hurt: noop }, BlockEvents: { placed: noop, broken: noop, rightClicked: noop }, LevelEvents: { afterExplosion: noop },
  ItemEvents: { rightClicked: noop }, Item: { exists: () => true, of: () => ({}) }, Text: new Proxy({}, { get: () => x => x })
});
for (const f of ['25_campaign_definitions.js', '26_contribution_values.js', '30_progression_ledger.js', '60_longest_night_definitions.js', '60_star_ward_arena.js', '61_longest_night.js', '70_christmas_reborn.js', '72_holidays.js'])
  vm.runInContext(fs.readFileSync('kubejs/server_scripts/' + f, 'utf8'), context, { filename: f });
const api = vm.runInContext(`({wbNewState,wbMigrate,wbIsOpen,wbIsUnlocked,wbAddPoints,wbRecordEventVictory,wbGrantKeyed,wbReached,
  wrNew,wrMigrate,wrProposeSite,wrConfirmSite,wrRemoveSite,wrCelebrationCheck,wrBeginCelebration,wrEndCelebration,wrCeremonyCheck,wrBeginCeremony,wrEndCeremony,wrRecover,wrAbortCelebration,wrAbortCeremony,whAdventValidate,
  whAdventStatus,whAdventCheck,whAdventKey,whAdventReward,WH_ADVENT_DEFAULT,WH_ADVENT_REWARDS,whSantaNew,whSantaCreate,whSantaJoin,whSantaLeave,whSantaAssign,whSantaDepart,whSantaCancel,
  whSantaRecipient,whSantaDeliver,whSantaCurrent,whGamesNew,whArenaSet,whRoundOpen,whRoundJoin,whRoundLeave,whRoundStart,whRoundHit,whRoundEnd,whContestOpen,whContestSubmit,whContestVote,
  whContestAward,whContestClose,whContestTally,whSeason,whBasketKey,WH_BASKETS,whNeedLabel})`, context);
const C = context.global.WB_CAMPAIGN;
const results = [];
const test = (name, fn) => { fn(); results.push(name); };
const actV = () => { const s = api.wbNewState(); s.projects.longest_night = { total: 1, reached: { longest_night_survived: 1 } }; s.projects.star_fragments = { total: 12, reached: { star_fragments_found: 2 } }; return s; };

test('Act VI keeps reserved project and milestone IDs and requires the Longest Night', () => {
  assert.deepEqual(['santas_workshop', 'christmas_festival', 'northern_star'].map(p => C.projects[p].milestones.at(-1).id), ['santas_workshop_restored', 'christmas_festival_ready', 'northern_star_restored']);
  assert.deepEqual(Array.from(C.projects.santas_workshop.requires), ['longest_night_survived']);
  assert.deepEqual(Array.from(C.projects.northern_star.requires), ['christmas_festival_celebrated']); assert.deepEqual(Array.from(C.projects.festival_celebration.requires), ['christmas_festival_ready']); assert.deepEqual(Array.from(C.projects.christmas_festival.requires), ['santas_workshop_restored']);
  assert.equal(C.projects.northern_star.kind, 'event'); assert.equal(C.projects.festival_celebration.kind, 'event');
  assert(Object.keys(C.projects.santas_workshop.routes).length >= 8 && Object.keys(C.projects.christmas_festival.routes).length >= 8);
});
test('Act VI is open after the Longest Night (gate opened in 0.8.0), never before it; the preview gate still works', () => {
  assert.equal(C.actGates.christmas_reborn, 'open');
  const s = actV(); assert.equal(api.wbIsOpen(C, s, 'santas_workshop'), true);
  const t = api.wbNewState(); t.flags['preview:christmas_reborn'] = true; assert.equal(api.wbIsOpen(C, t, 'santas_workshop'), false);
  const P = { ...C, actGates: { christmas_reborn: 'preview' } };
  const u = actV(); assert.equal(api.wbIsOpen(P, u, 'santas_workshop'), false);
  u.flags['preview:christmas_reborn'] = true; assert.equal(api.wbIsOpen(P, u, 'santas_workshop'), true);
  const old = api.wbMigrate({ schema: 3, projects: {}, ent: {} }); assert.deepEqual(JSON.parse(JSON.stringify(old.flags)), { profile: 'standard' });
});
test('the workshop reaches its tooled and restored milestones, then opens the festival', () => {
  const s = actV(); s.flags['preview:christmas_reborn'] = true;
  api.wbAddPoints(C, s, 'u1', 'santas_workshop', 7800, 0, { k: 't' }); assert(api.wbReached(s, 'santas_workshop_tooled')); assert.equal(api.wbIsOpen(C, s, 'christmas_festival'), false);
  api.wbAddPoints(C, s, 'u2', 'santas_workshop', 10200, 0, { k: 't' }); assert.equal(s.projects.santas_workshop.total, 18000); assert(api.wbReached(s, 'santas_workshop_restored'));
  assert.equal(api.wbIsOpen(C, s, 'christmas_festival'), true); assert.equal(api.wbIsOpen(C, s, 'santas_workshop'), false);
});
test('festival supplies do not celebrate by themselves; the celebration and the star are single recorded events', () => {
  const s = actV(); s.flags['preview:christmas_reborn'] = true; s.projects.santas_workshop = { total: 18000, reached: { santas_workshop_restored: 1 } };
  api.wbAddPoints(C, s, 'u1', 'christmas_festival', 18000, 0, { k: 't' }); assert(api.wbReached(s, 'christmas_festival_ready')); assert.equal(api.wbReached(s, 'christmas_festival_celebrated'), false);
  assert.equal(api.wbRecordEventVictory(C, s, 'northern_star', 0), 'closed');
  assert.equal(api.wbRecordEventVictory(C, s, 'festival_celebration', 0), 'applied'); assert.equal(api.wbRecordEventVictory(C, s, 'festival_celebration', 0), 'duplicate');
  assert.equal(api.wbRecordEventVictory(C, s, 'northern_star', 0), 'applied'); assert(api.wbReached(s, 'northern_star_restored')); assert.equal(api.wbRecordEventVictory(C, s, 'northern_star', 1), 'duplicate');
  assert.equal(api.wbGrantKeyed(s, 'u1', 'star:witness', { item: 'x', count: 1 }), 'granted'); assert.equal(api.wbGrantKeyed(s, 'u1', 'star:witness', { item: 'x', count: 1 }), 'duplicate');
});
test('festival squares are Overworld, confirmed by a host, released only when idle', () => {
  const f = api.wrNew(); const site = { dim: 'minecraft:overworld', x: 10, y: 70, z: 10 };
  assert.equal(api.wrProposeSite(f, { ...site, dim: 'minecraft:the_nether' }), 'dimension'); assert.equal(api.wrConfirmSite(f, 'h'), 'none');
  assert.equal(api.wrProposeSite(f, site), 'proposed'); assert.equal(api.wrConfirmSite(f, 'h'), 'confirmed'); assert.equal(api.wrConfirmSite(f, 'h'), 'duplicate');
  assert.equal(api.wrProposeSite(f, { ...site, x: 50 }), 'exists');
  api.wrBeginCelebration(f, 'celebrate', 0); assert.equal(api.wrRemoveSite(f, site), 'busy'); api.wrEndCelebration(f); assert.equal(api.wrRemoveSite(f, site), 'removed');
});
test('celebration checks: site, marker, readiness, first celebration, cosmetic replays with cooldown', () => {
  const f = api.wrNew(); api.wrProposeSite(f, { dim: 'minecraft:overworld', x: 0, y: 64, z: 0 });
  assert.equal(api.wrCelebrationCheck(f, true, false, true, 0), 'nosite'); api.wrConfirmSite(f, 'h');
  assert.equal(api.wrCelebrationCheck(f, true, false, false, 0), 'marker'); assert.equal(api.wrCelebrationCheck(f, false, false, true, 0), 'notready');
  assert.equal(api.wrCelebrationCheck(f, true, false, true, 100), 'celebrate'); api.wrBeginCelebration(f, 'celebrate', 100);
  assert.equal(api.wrCelebrationCheck(f, true, false, true, 200), 'running'); assert.equal(api.wrEndCelebration(f).kind, 'celebrate'); assert.equal(f.celebrations, 1);
  assert.equal(api.wrCelebrationCheck(f, true, true, true, 5000), 'cooldown'); assert.equal(api.wrCelebrationCheck(f, true, true, true, 30000), 'replay');
});
test('the ceremony is deliberate, locked until ready, replays are cosmetic, and interruptions record nothing', () => {
  const f = api.wrNew();
  assert.equal(api.wrCeremonyCheck(f, false, true, false, 0), 'nosite'); assert.equal(api.wrCeremonyCheck(f, true, false, false, 0), 'locked');
  assert.equal(api.wrCeremonyCheck(f, true, true, false, 0), 'restore'); api.wrBeginCeremony(f, 'restore', 0); assert.equal(api.wrCeremonyCheck(f, true, true, false, 10), 'running');
  assert.equal(api.wrRecover(f), true); assert.equal(f.ceremony, null); assert.equal(f.ceremonies, 0);
  api.wrBeginCeremony(f, 'restore', 50); api.wrEndCeremony(f); assert.equal(api.wrCeremonyCheck(f, true, true, true, 100), 'cooldown'); assert.equal(api.wrCeremonyCheck(f, true, true, true, 40000), 'replay');
});
const D = (y, m, d) => ({ y, m, d });
test('advent dates: Nov 30 inactive, Dec 1 one door, Dec 24 all, Dec 25-31 catch-up, Jan 1 inactive', () => {
  const st = d => api.whAdventStatus(d);
  assert.equal(st(D(2026, 11, 30)).phase, 'inactive'); assert.deepEqual({ ...st(D(2026, 12, 1)) }, { phase: 'doors', season: 2026, open: 1 });
  assert.equal(st(D(2026, 12, 24)).open, 24); assert.equal(st(D(2026, 12, 25)).phase, 'catchup'); assert.equal(st(D(2026, 12, 31)).open, 24);
  assert.equal(st(D(2027, 1, 1)).phase, 'inactive'); assert.equal(st(D(2027, 12, 3)).season, 2027);
});
test('advent doors: future refused, once per season, rollback cannot reopen, new season reopens', () => {
  const s = api.wbNewState(); const claim = (date, door) => { const st = api.whAdventStatus(date); const c = api.whAdventCheck(st, door, s.ent.u || {}); if (c === 'claim') api.wbGrantKeyed(s, 'u', api.whAdventKey(st.season, door), api.whAdventReward(door)); return c; };
  assert.equal(claim(D(2026, 12, 5), 6), 'future'); assert.equal(claim(D(2026, 12, 5), 5), 'claim'); assert.equal(claim(D(2026, 12, 5), 5), 'claimed');
  assert.equal(claim(D(2026, 12, 3), 5), 'future'); assert.equal(claim(D(2026, 12, 31), 5), 'claimed'); assert.equal(claim(D(2026, 12, 31), 24), 'claim');
  assert.equal(claim(D(2027, 1, 1), 1), 'inactive'); assert.equal(claim(D(2027, 12, 5), 5), 'claim');
  assert.equal(api.whAdventCheck(api.whAdventStatus(D(2026, 12, 9)), 0, {}), 'invalid'); assert.equal(api.whAdventCheck(api.whAdventStatus(D(2026, 12, 9)), 25, {}), 'invalid');
  assert.equal(s.ent.u['advent:2026:5'].s, 'pending');
});
test('advent configuration: catch-up length and timezone change do not reopen claimed doors', () => {
  const cfg = { ...api.WH_ADVENT_DEFAULT, catchUpUntil: 26, timezone: 'UTC' };
  assert.equal(api.whAdventStatus(D(2026, 12, 27), cfg).phase, 'inactive');
  assert.equal(api.whAdventCheck(api.whAdventStatus(D(2026, 12, 10), cfg), 3, { 'advent:2026:3': {} }, cfg), 'claimed');
  assert.equal(api.WH_ADVENT_REWARDS.length, 24); assert(api.WH_ADVENT_REWARDS.every(r => !/coin|netherite|diamond|frost_token|star_shard/.test(r[0]) && r[1] <= 6));
});
test('timezone boundaries: the local calendar date decides the door (America/Denver)', () => {
  const local = (iso, tz) => { const p = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date(iso)); const g = t => Number(p.find(x => x.type === t).value); return D(g('year'), g('month'), g('day')); };
  assert.equal(api.whAdventStatus(local('2026-12-01T06:30:00Z', 'America/Denver')).phase, 'inactive');
  assert.equal(api.whAdventStatus(local('2026-12-01T07:30:00Z', 'America/Denver')).open, 1);
  assert.equal(api.whAdventStatus(local('2027-01-01T06:59:00Z', 'America/Denver')).phase, 'catchup');
  assert.equal(api.whAdventStatus(local('2027-01-01T07:00:00Z', 'America/Denver')).phase, 'inactive');
});
test('Secret Santa: join/leave, minimum members, no self-assignment, private pairs', () => {
  const s = api.whSantaNew(); assert.equal(api.whSantaJoin(s, 'a'), 'closed');
  const id = api.whSantaCreate(s, 2026, 'host'); assert.equal(id, 'ss2026-1'); assert.equal(api.whSantaCreate(s, 2026, 'host'), 'busy');
  api.whSantaJoin(s, 'a'); api.whSantaJoin(s, 'b'); assert.equal(api.whSantaJoin(s, 'b'), 'duplicate'); assert.equal(api.whSantaAssign(s, Math.random), 'toofew');
  api.whSantaJoin(s, 'c'); api.whSantaJoin(s, 'd'); assert.equal(api.whSantaLeave(s, 'd'), 'left'); assert.equal(api.whSantaAssign(s, () => 0.3), 'assigned');
  const pairs = api.whSantaCurrent(s).pairs; assert(['a', 'b', 'c'].every(u => pairs[u] && pairs[u] !== u)); assert.equal(new Set(Object.values(pairs)).size, 3);
  for (let seed = 0; seed < 200; seed++) { const t = api.whSantaNew(); api.whSantaCreate(t, 2026, 'h'); const n = 3 + (seed % 6); for (let i = 0; i < n; i++) api.whSantaJoin(t, 'p' + i); let x = seed + 1; api.whSantaAssign(t, () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }); const p = api.whSantaCurrent(t).pairs; assert(Object.keys(p).every(g => p[g] !== g)); assert.equal(new Set(Object.values(p)).size, n); }
  assert.equal(api.whSantaJoin(s, 'late'), 'closed');
});
test('Secret Santa: only the assigned recipient completes a delivery, once; departures and cancellation', () => {
  const s = api.whSantaNew(); api.whSantaCreate(s, 2026, 'h'); ['a', 'b', 'c', 'd'].forEach(u => api.whSantaJoin(s, u)); api.whSantaAssign(s, () => 0.5);
  const p = api.whSantaCurrent(s).pairs; const other = ['a', 'b', 'c', 'd'].find(u => u !== 'a' && u !== p.a);
  assert.equal(api.whSantaDeliver(s, 'a', other), 'unrelated'); assert.equal(api.whSantaDeliver(s, 'a', p.a), 'delivered'); assert.equal(api.whSantaDeliver(s, 'a', p.a), 'duplicate');
  const leaving = p.a; const giverOfLeaving = 'a'; const recipientOfLeaving = p[leaving];
  assert.equal(api.whSantaLeave(s, leaving), 'departed'); assert.equal(api.whSantaCurrent(s).pairs[leaving], undefined);
  assert.equal(api.whSantaRecipient(s, giverOfLeaving), 'a' === recipientOfLeaving ? null : api.whSantaCurrent(s).pairs.a);
  Object.keys(api.whSantaCurrent(s).pairs).forEach(g => assert.notEqual(api.whSantaCurrent(s).pairs[g], g));
  Object.keys(api.whSantaCurrent(s).pairs).forEach(g => api.whSantaDeliver(s, g, api.whSantaCurrent(s).pairs[g])); assert.equal(api.whSantaCurrent(s).status, 'completed');
  const t = api.whSantaNew(); api.whSantaCreate(t, 2026, 'h'); ['a', 'b', 'c'].forEach(u => api.whSantaJoin(t, u)); api.whSantaAssign(t, () => 0.1);
  assert.equal(api.whSantaLeave(t, 'a'), 'departed'); assert.equal(api.whSantaLeave(t, 'b'), 'cancelled'); assert.equal(api.whSantaCreate(t, 2026, 'h'), 'ss2026-2');
  assert.equal(api.whSantaCancel(t), 'cancelled'); assert.equal(api.whSantaCancel(t), 'none');
});
test('snowball rounds: opt-in inside the arena, hits only between joined players, bounded, winners and ties', () => {
  const g = api.whGamesNew(); const at = (x) => ({ dim: 'minecraft:overworld', x, y: 64, z: 0 });
  assert.equal(api.whRoundOpen(g), 'noarena'); api.whArenaSet(g, at(0)); assert.equal(api.whRoundOpen(g), 'open'); assert.equal(api.whRoundOpen(g), 'busy');
  assert.equal(api.whRoundJoin(g, 'a', 'A', at(40)), 'outside'); api.whRoundJoin(g, 'a', 'A', at(1)); assert.equal(api.whRoundStart(g, 0), 'toofew');
  api.whRoundJoin(g, 'b', 'B', at(2)); assert.equal(api.whRoundStart(g, 0), 'running'); assert.equal(api.whRoundJoin(g, 'c', 'C', at(1)), 'closed');
  assert.equal(api.whRoundHit(g, 'a', 'b', at(2), 10), 'hit'); assert.equal(api.whRoundHit(g, 'a', 'a', at(2), 10), 'none'); assert.equal(api.whRoundHit(g, 'a', 'bystander', at(2), 10), 'none');
  assert.equal(api.whRoundHit(g, 'a', 'b', at(40), 10), 'none'); assert.equal(api.whRoundHit(g, 'b', 'a', at(1), 5000), 'none');
  assert.equal(api.whRoundEnd(g, 100, false), null); const r = api.whRoundEnd(g, 2400, false); assert.deepEqual(Array.from(r.winners), ['a']); assert.equal(r.best, 1);
  assert.equal(api.whRoundHit(g, 'a', 'b', at(2), 2401), 'none'); assert.equal(api.whRoundOpen(g), 'open');
  api.whRoundJoin(g, 'a', 'A', at(1)); api.whRoundJoin(g, 'b', 'B', at(1)); api.whRoundStart(g, 0); api.whRoundHit(g, 'a', 'b', at(1), 1); api.whRoundHit(g, 'b', 'a', at(1), 2);
  assert.equal(api.whRoundEnd(g, 3, true).winners.length, 2);
});
test('building competitions: no self votes or self awards, votes advisory, one award per entrant', () => {
  const g = api.whGamesNew(); const id = api.whContestOpen(g, 'Best Christmas cottage', 'host'); assert.equal(id, 'build1'); assert.equal(api.whContestOpen(g, 'x', 'host'), 'busy');
  assert.equal(api.whContestSubmit(g, 'a', 'A', {}), 'submitted'); assert.equal(api.whContestSubmit(g, 'a', 'A', {}), 'updated'); api.whContestSubmit(g, 'b', 'B', {});
  assert.equal(api.whContestVote(g, 'a', 'a'), 'self'); assert.equal(api.whContestVote(g, 'a', 'b'), 'voted'); assert.equal(api.whContestVote(g, 'c', 'z'), 'noentry'); assert.equal(api.whContestTally(g).b, 1);
  assert.equal(api.whContestAward(g, 'a', 'a'), 'self'); assert.equal(api.whContestAward(g, 'host', 'b'), 'awarded'); assert.equal(api.whContestAward(g, 'host', 'b'), 'duplicate');
  assert.equal(api.whContestClose(g), 'closed'); assert.equal(api.whContestSubmit(g, 'c', 'C', {}), 'closed'); assert.equal(api.whContestOpen(g, 'Best tree', 'host'), 'build2');
});
test('food baskets are once per season per size, with modest rewards and no currency', () => {
  assert.equal(api.whSeason(D(2026, 12, 10)), 2026); assert.equal(api.whSeason(D(2027, 3, 1)), 2026); assert.equal(api.whBasketKey(2026, 'small'), 'feast:2026:small');
  Object.values(api.WH_BASKETS).forEach(b => { assert(!/coin/.test(b.reward[0])); assert(b.reward[1] <= 2); });
});
test('a vanished marker stops the first celebration or ceremony without recording; the first may be retried at once', () => {
  const f = api.wrNew(); api.wrProposeSite(f, { dim: 'minecraft:overworld', x: 0, y: 64, z: 0 }); api.wrConfirmSite(f, 'h');
  api.wrBeginCelebration(f, 'celebrate', 100); api.wrAbortCelebration(f); assert.equal(f.celebrations, 0); assert.equal(api.wrCelebrationCheck(f, true, false, true, 120), 'celebrate');
  api.wrBeginCelebration(f, 'replay', 200); api.wrAbortCelebration(f); assert.equal(api.wrCelebrationCheck(f, true, true, true, 300), 'cooldown');
  api.wrBeginCeremony(f, 'restore', 10); api.wrAbortCeremony(f); assert.equal(f.ceremonies, 0); assert.equal(api.wrCeremonyCheck(f, true, true, false, 20), 'restore');
});
test('advent configuration: defaults kept, supported alternatives accepted, unsupported values refused field by field', () => {
  const ok = () => true; const v = r => api.whAdventValidate(r, ok);
  assert.deepEqual({ ...v(null).config }, { ...api.WH_ADVENT_DEFAULT }); assert.equal(v({}).errors.length, 0);
  assert.equal(v({ timezone: 'Europe/London', catchUpUntil: 28 }).config.catchUpUntil, 28); assert.equal(v({ timezone: 'Europe/London' }).config.timezone, 'Europe/London');
  assert.equal(v({ doors: 25 }).config.doors, 24); assert.equal(v({ doors: 12 }).errors.length, 1);
  assert.equal(v({ month: 13 }).config.month, 12); assert.equal(v({ firstDay: 9 }).config.firstDay, 1);
  assert.equal(v({ catchUpUntil: 20 }).config.catchUpUntil, 31); assert.equal(v({ month: 11 }).config.catchUpUntil, 30);
  assert.equal(api.whAdventValidate({ timezone: 'Not/AZone' }, () => false).config.timezone, 'America/Denver'); assert.equal(v({ timezone: 'bad zone!' }).errors.length, 1);
  assert.equal(api.whAdventStatus({ y: 2026, m: 11, d: 30 }, v({ month: 11, firstDay: 7 }).config).phase, 'doors');
});
test('advent configuration: timezone read through KubeJS JsonIO (Java / JSON values, not JS strings) is accepted', () => {
  // Runtime finding 2026-12-01: JsonIO.read returned a non-string timezone, so every configured zone (even the default)
  // was refused and silently replaced by America/Denver.
  const zones = []; const ok = z => { zones.push(z); return true };
  const jsonPrimitive = { toString: () => '"Pacific/Kiritimati"' }; const javaString = { toString: () => 'Europe/London' };
  assert.equal(api.whAdventValidate({ timezone: jsonPrimitive }, ok).config.timezone, 'Pacific/Kiritimati');
  assert.equal(api.whAdventValidate({ timezone: javaString }, ok).config.timezone, 'Europe/London');
  assert.equal(typeof api.whAdventValidate({ timezone: jsonPrimitive }, ok).config.timezone, 'string');
  assert.ok(zones.every(z => typeof z === 'string'));
  assert.equal(api.whAdventValidate({ timezone: { toString: () => '"Mars/Olympus_Mons"' } }, () => false).config.timezone, 'America/Denver');
});
test('feast basket labels drop namespaces for items and tags (runtime finding 2026-12-01)', () => {
  assert.equal(api.whNeedLabel('#winterbound:gingerbread_men'), 'any gingerbread men');
  assert.equal(api.whNeedLabel('minecraft:cookie'), 'cookie');
  assert.equal(api.whNeedLabel('#farmersdelight:meals'), 'any meals');
});
console.log(`PASS: ${results.length} Christmas Reborn logic scenarios. Client ceremonies and multiplayer exchanges remain separate.`);
