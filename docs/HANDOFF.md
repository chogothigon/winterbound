# WinterBound handoff — 2026-12-02

**0.7.0-dev Christmas Reborn** is written and logic-tested but not yet seen in a client. Order of work for the next session: (1) never run two clients on one save; ask the user before closing a client you did not start; (2) after adding items, load any disposable world once: the local, gitignored `kubejs/server_scripts/92_registry_autodump.js` runs `/wbdev dumpregistries` 10 s after the first login, then run `node tools/Update-QuestRegistryEvidence.mjs` and `node tools/Build-Questbook.mjs`; (3) with Computer Use, finish The Longest Night acceptance below, then flip `actGates.christmas_reborn` to `'open'`; (4) play Act VI in a preview world (`/winterbound campaign preview christmas_reborn on`), the advent calendar (`/winterbound advent`), `/winterbound feast`, `/winterbound build`, `/winterbound festival` and `/winterbound star`. Run `node tools/Test-ChristmasReborn.mjs` with the other logic tests.

## 0.6 notes (still current for Act V)

Read [AGENTS](../AGENTS.md), [status](PROJECT_STATUS.md), [0.6 brief](../design/LONGEST-NIGHT-BRIEF.md), [roadmap](ROADMAP.md), [decisions](DECISIONS.md) and [evidence](testing/longest-night-01.json). **0.6.0-dev is an experimental content candidate, not a completed Story milestone.**

- Branch `claude/project-thread-nhqvuo`; public origin https://github.com/chogothigon/winterbound. Main stays alpha.4 (`599cb2e`); no merge/default-branch change.
- MC 1.20.1 / Forge 47.4.6 / Java 17, 311 JARs unchanged. 310 quests / 20 chapters; 23 in The Longest Night. Seven optional skill trees, eight active projects, 30 fragment sources (16 classified noncombat). Stable IDs retained.
- Definitions `60_longest_night_definitions.js`, runtime `61_longest_night.js`, blocks/items `startup_scripts/50_longest_night.js`, Forge hooks `45_boss_damage.js`. Edit quest source/specs, then run `node tools/Build-Questbook.mjs`; never edit generated SNBT or renumber IDs.
- Story five waves, Standard six, Hard seven. Only vanilla undead in the active arena roster. Supply stations consume items; repairs/healing at capacity refuse; participation requires six points; rewards use keyed schema-3 entitlements. Full runtime acceptance remains open.

## Immediate client continuation

Computer Use was stopped by physical Escape. The user clarified it was unintentional and authorized resumption, but the helper returned the same stop again. No further UI calls were made. Last observed client was paused; saved event is `night3`, Story, interrupted, checkpoint two, wave three, integrity 7/100, scale 1, four support points (two repair/two medicine). Normal save/reload preserved these fields; actual resume is still unrun.

Use the computer-use skill and its supported API for UI actions. Do not bypass a stopped helper with the historical PowerShell input harness. Recover control in a fresh turn before dependent gameplay checks. The Java client may still be running; verify processes before any cleanup or launcher restart. Do not run another client against the same save concurrently.

1. Reload final source (some handling/quest changes followed the observed run), remove `wb_dev`, use Survival. `/reload` re-adds `wb_dev` through the private datapack; remove it again before legitimate progress.
2. `/winterbound night` should offer resume. Resume preserves the old difficulty/scale/participants and restarts wave three with a new entity generation. Verify no stale enemies participate. Abandon if a fresh run is needed; it gives no refund/reward.
3. The copied tester inherited severe cold exposure. Local `m6_warm_shelter` supplies ordinary campfires/roof; it has not been run. Let warmth recover before treating survival as balance evidence. Do not use invulnerability or direct victory commands for the full Story claim.
4. Complete genuine combat and all four support interactions, failure/cleanup/cooldown/retry, victory/shared milestone, personal/no-attendance rewards and replay checks. Record assistance and consumed resources. Test final arrow/drop/XP/conversion protections and ordinary/multipart positive-damage credit.
5. Visually inspect the new chapter, then update evidence, status, changelog and roadmap before a runtime-tested commit/push.

## Private fixtures and evidence boundary

0.6 fixtures stay local, excluded from Git and release overrides: `tools/demos/m6_*.mcfunction` and `kubejs/server_scripts/91_longest_night_dev.js`. The latter provides gated `/wbdev seedact5` and read-only `/wbdev dumpnight <label>`; it is syntax-checked but its extraction from the older probe has not been reloaded. The prior expanded probe source is preserved at `local/winterbound/probes/90_dev_probe-m6-local-source.js`; tracked `90_dev_probe.js` was restored without losing that local work. Earlier already-committed fixtures remain historical.

Install local functions with `node tools/dev/Install-DemoFunctions.mjs WB-Dev-LongestNight`. Initial distant-platform fills failed before chunks loaded; retry after loading succeeded. Do not rerun arena construction over a live registered site. Existing fixture files are authoring aids, never production content. Raw logs, worlds and UUID-bearing probes remain private; hashes and observations are in the sanitized report.

Actual registry references were refreshed from the client dump after new items registered. Run `node tools/Update-QuestRegistryEvidence.mjs` only after a current dump. Mods rewrite authored configs with CRLF; normalize/hash with `node tools/Update-Overrides.mjs` before committing. Seven new runtime/asset paths plus the chapter are explicitly in release overrides; no developer probe/fixture is included.

## Checks and carry-overs

Run `node tools/Test-LongestNight.mjs` (23 scenarios), `node tools/Test-Progression.mjs` (23 plus 47 assertions), `node tools/Test-Questbook.mjs` (28 fixtures), generators, `node tools/validate.mjs` and `--instance`. These do not prove gameplay compatibility.

Preserve the 0.5 passes: four new chapters visually reviewed, 13 recipes resolved, assisted pistol Naga completed, Everbright firearm adjustment measured, Create press sheets to springs. Magic, complete melee/tier encounters and machine demonstrations remain open. The mixer rig was faulty; prove a powered native recipe before wrapping paper. Keep global TaCZ damage at 0.6 pending better evidence.

All dedicated/headless/Linux/LXC/Proxmox/multiplayer runtime and routine server package rebuilds remain **deferred** (ADR-017). No full-instance backup is needed for disposable worlds. Full Story acceptance gates closely dependent Act VI production expansion.
