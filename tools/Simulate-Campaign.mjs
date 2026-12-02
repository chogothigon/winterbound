// Group contribution capacity simulation (0.9.0). Loads the actual campaign definitions, contribution values and
// ledger (wbPlan/wbApply/wbIsOpen/wbGoal) and feeds them synthetic contributions in effort points (EP).
//
// This is a model, not a measurement. Its inputs are explicit assumptions, printed with every run:
//   * a player's delivery rate in EP per real hour of play (three bands below; NOT measured),
//   * how many hours each player plays per week,
//   * one Minecraft day = 20 real minutes (daily caps reset per game day),
//   * event and fragment gates (Star Fragments, the Longest Night, the Festival celebration) are treated as passed
//     the moment they open, so the result covers material contribution time only,
//   * players spread their effort over the routes their roles allow, cheapest-capacity first.
// It cannot show multiplayer balance, server load, or how long gathering really takes. Replace the rate bands with
// measured values when playtests record them (docs/balance/campaign-simulation.md).
//
// Usage: node tools/Simulate-Campaign.mjs [--json]
import fs from 'node:fs';
import vm from 'node:vm';

const context = vm.createContext({ global: {}, Java: { loadClass: () => class {} },
  ServerEvents: { tags() {}, recipes() {}, commandRegistry() {} }, BlockEvents: { rightClicked() {} }, PlayerEvents: { loggedIn() {} },
  FTBQuestsEvents: { customTask() {}, completed() {} }, Item: { exists: () => true, of: () => ({}) },
  Text: new Proxy({}, { get: () => x => x }), console: { info() {}, error() {} } });
for (const f of ['25_campaign_definitions.js', '26_contribution_values.js', '30_progression_ledger.js'])
  vm.runInContext(fs.readFileSync('kubejs/server_scripts/' + f, 'utf8'), context, { filename: f });
const L = vm.runInContext('({wbC,wbNewState,wbPlan,wbApply,wbIsOpen,wbIsUnlocked,wbGoal,wbComplete,wbProject,wbCheckMilestones})', context);
const C = L.wbC();

const MINUTES_PER_GAME_DAY = 20;
const RATES = { casual: 150, regular: 300, dedicated: 500 }; // EP per real hour: ASSUMPTIONS, not measurements
const HOURS_PER_WEEK = 6; // assumption for the calendar estimate
const ROLES = ['engineering', 'magic', 'combat', 'exploration'];
// Event/fragment gates resolved instantly (see header).
const isMaterial = pid => !C.projects[pid].kind && !!C.projects[pid].routes;
const GATES = { star_fragments: 'star_fragments_found', longest_night: 'longest_night_survived', festival_celebration: 'christmas_festival_celebrated', northern_star: 'northern_star_restored' };

function simulate({ players, profile, rate, excludeRole = null, maxDays = 5000 }) {
  const state = L.wbNewState();
  state.flags.profile = profile;
  const perDay = rate * MINUTES_PER_GAME_DAY / 60;
  const uuids = Array.from({ length: players }, (_, i) => 'sim-' + i);
  const done = {};
  let day = 0, spent = 0, wasted = 0;
  const capBound = {};
  for (; day < maxDays; day++) {
    for (const [pid, m] of Object.entries(GATES)) if (L.wbIsUnlocked(C, state, pid) && !L.wbProject(state, pid).reached[m]) { L.wbProject(state, pid).reached[m] = state.ops; L.wbProject(state, pid).total = L.wbGoal(C, state, pid); }
    const open = C.projectOrder.filter(pid => isMaterial(pid) && L.wbIsOpen(C, state, pid));
    if (!open.length) break;
    for (const u of uuids) {
      let budget = perDay;
      for (const pid of open) {
        if (budget <= 0) break;
        const routes = Object.entries(C.projects[pid].routes).filter(([, r]) => !(excludeRole && r.role === excludeRole));
        // Prefer routes with the most remaining shared capacity, so a group spreads its help like players would.
        routes.sort((a, b) => L.wbPlan(C, state, u, pid, b[0], 1e9, day, 1).used - L.wbPlan(C, state, u, pid, a[0], 1e9, day, 1).used);
        for (const [route] of routes) {
          if (budget <= 0 || !L.wbIsOpen(C, state, pid)) break;
          const plan = L.wbPlan(C, state, u, pid, route, Math.floor(budget), day, 1);
          if (plan.used <= 0) { if (plan.capLeft <= 0) capBound[pid + '/' + route] = (capBound[pid + '/' + route] || 0) + 1; continue; }
          const added = L.wbApply(C, state, u, pid, route, plan, day);
          L.wbCheckMilestones(C, state, pid, day);
          budget -= plan.used; spent += plan.used; wasted += plan.used - added;
        }
      }
    }
    for (const pid of C.projectOrder) if (!done[pid] && isMaterial(pid) && L.wbComplete(C, state, pid)) done[pid] = day + 1;
  }
  const finished = C.projectOrder.filter(isMaterial).every(pid => L.wbComplete(C, state, pid));
  const totalGoal = C.projectOrder.filter(isMaterial).reduce((s, pid) => s + L.wbGoal(C, state, pid), 0);
  const days = day;
  return { players, profile, rate, excludeRole, finished, days, totalGoal, perPlayerEP: Math.round(spent / players),
    perPlayerHours: +(spent / players / rate).toFixed(1), realHoursAtCaps: +(days * MINUTES_PER_GAME_DAY / 60).toFixed(1),
    weeks: +((spent / players / rate) / HOURS_PER_WEEK).toFixed(1), done, capBoundRoutes: Object.keys(capBound).length };
}

const PROFILE_FOR = { 1: 'solo', 2: 'solo', 4: 'small', 6: 'standard', 10: 'large' };
const runs = [];
for (const n of [1, 4, 6, 10]) for (const [band, rate] of Object.entries(RATES)) runs.push({ band, ...simulate({ players: n, profile: PROFILE_FOR[n], rate }) });
// Mis-sized profiles: what a small group sees if the host leaves the default.
const misfit = [simulate({ players: 4, profile: 'standard', rate: RATES.regular }), simulate({ players: 10, profile: 'standard', rate: RATES.regular }), simulate({ players: 1, profile: 'small', rate: RATES.regular })];
// Groups that skip a specialisation entirely must still finish.
const exclusions = ROLES.map(role => simulate({ players: 4, profile: 'small', rate: RATES.regular, excludeRole: role }));

if (process.argv.includes('--json')) { console.log(JSON.stringify({ assumptions: { RATES, HOURS_PER_WEEK, MINUTES_PER_GAME_DAY }, runs, misfit, exclusions }, null, 2)); process.exit(0); }
console.log(`Assumptions (not measured): EP/hour casual ${RATES.casual}, regular ${RATES.regular}, dedicated ${RATES.dedicated}; ${HOURS_PER_WEEK} h/week; ${MINUTES_PER_GAME_DAY} min per game day; event gates instant.`);
console.log('players profile   band       goal EP  EP/player  hours/player  weeks  game days  done');
for (const r of runs) console.log(`${String(r.players).padStart(7)} ${r.profile.padEnd(9)} ${r.band.padEnd(10)} ${String(r.totalGoal).padStart(7)} ${String(r.perPlayerEP).padStart(10)} ${String(r.perPlayerHours).padStart(13)} ${String(r.weeks).padStart(6)} ${String(r.days).padStart(10)}  ${r.finished ? 'yes' : 'NO'}`);
console.log('\nMis-sized profiles (regular rate):');
for (const r of misfit) console.log(`  ${r.players} players on ${r.profile}: ${r.perPlayerHours} h/player, ${r.weeks} weeks, finished ${r.finished}`);
console.log('\nSmall group (4, regular) skipping one specialisation:');
for (const r of exclusions) console.log(`  without ${r.excludeRole}: finished ${r.finished}, ${r.perPlayerHours} h/player`);
const bad = [...runs, ...misfit, ...exclusions].filter(r => !r.finished);
if (bad.length) { console.log(`\nFAIL: ${bad.length} scenario(s) could not finish.`); process.exit(1); }
console.log('\nPASS: every simulated group can finish every material project without any one specialisation.');
