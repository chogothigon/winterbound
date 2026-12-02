# Testing checklist

## Current alpha.5 checkpoint

Agent client evidence: [alpha5-01](testing/alpha5-01.json), collected through the offline dev launch (ADR-022). Demonstrations: [ALPHA5-DEMOS](ALPHA5-DEMOS.md). Dedicated-server and multiplayer checks below are **deferred** under ADR-017 and do not block milestones.

## Winter checkpoint (alpha.4)

See [short player plan](M2-WINTER-CHECKPOINT.md), [actual server evidence](testing/server-01.json) and [worldgen samples](testing/worldgen-01.json). Alpha.4 has isolated Windows headless passes and a [limited client warmth/crop/persistence pass](testing/winter-01.json) in the prepared local station. The user handled the initial Windows Security prompt; it is resolved. Do not extrapolate earlier framework/storage passes to new temperature/fertility code. Native Ubuntu/systemd, two-client joins, claims/graves/voice and final performance are unrun. [Deployment procedure](../server/README.md). Historical tests below retain their original version/scope.

Current alpha.3: [agent engineering evidence](testing/engineering-01.json) and [subsequent user report](testing/engineering-02-user.json). User reports storage/save-reload and non-excepted food/workshop checks passed. Slicing setup was inconclusive and train operation is unverified. Prepare working demonstrations before later retests; these optional checks do not block unrelated development. Dedicated-server tests remain unrun.

**Current evidence:** the framework passed every user smoke test; the latest user report also passes non-excepted storage/food/workshop checks. The agent's earlier stability/recipe pass remains limited to its actual observations. FTB map/JER diagnosis, optional slicing/train operation and dedicated-server/multiplayer checks remain outstanding. No current manual test request blocks unrelated development.

Record exact artifact hashes, Java output, OS, Forge version, seed/world and test date for every runtime result. Never replace an unknown with a pass just because the game worked before this task.

## Source validation

- [ ] Run `node tools/validate.mjs` (Node 22+).
- [ ] Inspect inventory and project platform agreement, source IDs, hash formats and reconciliation.
- [ ] Review Git eligible/staged paths: no third-party binaries, inherited narratives/assets, launcher metadata, worlds, player/server identities, credentials or generated caches.
- [ ] Review CI changes, documentation links and future release override path/rights/target/hash checks.

## Local instance preservation

- [ ] Run `node tools/validate.mjs --instance` with the game closed.
- [ ] Verify installed JAR and asset hashes, profile/manifest platform and selected shader existence.
- [ ] Verify original archive integrity, unchanged immutable inherited files/quarantine, current artifact pins and authored override hashes. Generated worlds/logs/caches and enumerated personal settings may change under docs/inventory/development-changes.json; do not silently exempt arbitrary configurations.

## CurseForge client smoke test — user playtest

- [ ] Launch the **WinterBound** profile through CurseForge; verify Minecraft 1.20.1, Forge 47.4.6 and actual Java 17 in launch/log information.
- [ ] Reach main menu; verify normal menu buttons and expected fallback after inherited sponsor layout removal.
- [ ] Create a disposable world, load terrain, open the inherited FTB questbook and JEI, and check for missing registry/recipe errors. Existing saves should only be opened after confirming their recoverable copy.
- [ ] Check active shader, resource packs, snow/winter appearance and sounds; note that the older selected Euphoria patch has been deliberately retained.
- [ ] Place/use Create machinery, holiday blocks, backpack, gravestone recovery and Waystones. Save, quit, relaunch and reload.
- [ ] Record actual crashes/errors and relevant log excerpts privately. Existing logs do not prove the post-change instance launched.

## Dedicated-server and multiplayer gate — deferred to the stabilization phase (ADR-017)

- [ ] Build server staging from a reviewed exact lock; prove no client-only artifacts leaked.
- [ ] Start native Ubuntu LXC headless server under Java 17/Forge 47.4.6, accept EULA deliberately, create a throwaway world and stop cleanly.
- [ ] Connect two matching clients; test quest independence/team behavior, shared campaign prototype, graves with all slots/Curios, PvP/protection, Lootr, voice UDP and pings.
- [ ] Test offline/late joins, restarts, schema migration, reward replay and crash windows from PROGRESSION-PROTOTYPE.md.
- [ ] Sample multiple seeds for biome diversity/structure density and dimension portals/loot; test cold/fertility/holiday availability rules.
- [ ] Profile with spark: idle, exploring new chunks, factories/trains, NPC settlements and boss fight. Measure tick times/heap/GC at 5–10 players before fixing CPU/RAM budgets.
- [ ] Rehearse service stop, full world/ledger backup, deployment and rollback. Confirm Linux filename casing and restore permissions.

## Release gate

- [ ] Fresh CurseForge import and clean Linux install both match the approved lock.
- [ ] Rights/provenance review covers every shipped config, script, icon, pack/music file and artifact delivery method.
- [ ] Rebuild twice from one source revision; compare normalized output hashes.
- [ ] Verify quest ID stability, reward power, recipe loops, time-window caps, alternative campaign roles and event catch-up.
- [ ] Run high/default/low visual presets and multiplayer soak; publish exact tested limits and known issues with release notes.

## 0.6.0 Longest Night checkpoint

Run `node tools/Test-LongestNight.mjs`, `node tools/Simulate-Campaign.mjs` (balance model, see [campaign simulation](balance/campaign-simulation.md)), `node tools/Test-Progression.mjs`, `node tools/Test-Questbook.mjs`, generators, `node tools/validate.mjs` and `--instance`. CI includes event logic and syntax checks. [Partial client report](testing/longest-night-01.json) records observed registration, start, two waves, consumed repair/medicine and checkpoint persistence. Full Story victory and final safety/reward regression are unrun. Computer Use remained in a reported Escape-stop state after the user clarified it was unintentional; recover it in a fresh turn. No dedicated/headless/multiplayer test is authorized in this phase.
