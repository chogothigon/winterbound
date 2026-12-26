# WinterBound project status

Updated **2026-12-26**. Phase: **Batch G, private multiplayer Beta: 0.10.0-beta.2** (pack status `private-beta-2-candidate`), built for the owner's CurseForge upload. The release gate is [RELEASE-READINESS.md](RELEASE-READINESS.md); the server plan is [SERVER-PLAN.md](SERVER-PLAN.md). **Not production-ready; the agent has no record of a dedicated-server boot.**

## Commission desk fix after 0.10.0-beta.2 (2026-12-26)

Phase and version: Batch G private Beta, unreleased change on top of **0.10.0-beta.2**. Owner report from the dedicated server: right-clicking the Commission desk does nothing. Mod selection, quests and gameplay decisions are unchanged.

- **Cause (KubeJS bytecode):** `event.cancel()` throws and ends the handler, and the desk handler called it before opening the menu. **beta.2 as built has this bug on every server and in singleplayer.**
- **Completed (static):** the menu opens first and the cancel is last; the test fake now throws like KubeJS; rule added to `AGENTS.md`; lock, override hashes and server manifest refreshed.
- **Files:** `kubejs/server_scripts/30_progression_ledger.js`, `tools/Test-Commission.mjs`, `release-overrides.json`, `mods.lock.json`, `server/server-manifest.json`.
- **Not run:** Minecraft and the pack's Rhino. Retest C2-C8 in [testing/BETA2-PLAYTEST-FINDINGS.md](testing/BETA2-PLAYTEST-FINDINGS.md#commission-desk-does-not-open-2026-12-26).
- **Server evidence:** the owner's client log shows a dedicated server on 0.10.0-beta.2 with several players joined (2026-12-26). No server log has been reviewed.
- **Next:** the owner puts the new file on the server and restarts it, then retests.

## Bucket fix after 0.10.0-beta.2 (2026-12-26)

Phase and version: Batch G private Beta, unreleased change on top of **0.10.0-beta.2**. Owner report from multiplayer: a bucket does nothing when a block is behind the target. Mod selection, quests and gameplay decisions are unchanged.

- **Cause (owner's client log and KubeJS bytecode):** `kubejs/client_scripts/53_commission_desk.js` cancelled right-clicks on every block on the client, because client scripts load before the desk block registers and KubeJS then drops the block filter. **beta.2 as built has this bug.**
- **Completed (static):** the handler checks `event.block.id` itself; new regression test; rule added to `AGENTS.md`; lock and override hashes refreshed. No other client script uses a block event.
- **Files:** `kubejs/client_scripts/53_commission_desk.js`, `tools/Test-Commission.mjs`, `release-overrides.json`, `mods.lock.json`, `server/server-manifest.json`.
- **Not run:** Minecraft and the pack's Rhino. Retest D1-D3 in [testing/BETA2-PLAYTEST-FINDINGS.md](testing/BETA2-PLAYTEST-FINDINGS.md#buckets-blocked-on-every-block-2026-12-26). Why other players are unaffected is unknown.
- **Next:** owner confirms buckets and the desk, then a new Beta build carries the fix.

## 0.10.0-beta.2 release build (2026-12-24)

Phase and version: Batch G private Beta, **0.10.0-beta.2**. The owner asked for the next Beta file to upload to CurseForge. Release record with hashes: [releases/0.10.0-beta.2.md](releases/0.10.0-beta.2.md). Uploading is the owner's step; the agent published nothing.

- **Completed:** version, lock, server manifest, wiki and changelog moved to beta.2; client export built from the Star Ward, Shards and Commission work below. Mod selection unchanged (289 JARs plus one shader pack), 545 quests in 42 chapters, no new gameplay decision.
- **Changed:** `kubejs/server_scripts/07_pack_version.js` announces the version on a dedicated server through `isDedicated()`, the spelling Rhino resolves. The six host checks already use it, so the beta.1 known issue about them is closed for the client; a server boot still has to confirm it.
- **Seen in game (owner's log):** all scripts load with 0 errors and a Standard Star Ward survey ends APPROVED ([details](testing/STAR-WARD-ARENA-PLAYTEST.md)).
- **Unrun:** a Longest Night with the new arrivals, Commission retest C2-C13, the Shards chapter, a fresh import of the final ZIP, any dedicated-server or two-player check.
- **Open:** lock approval (`releaseLock` null, 6 distribution-flag issues that do not affect the client export), ChristmasPack rights (it is not in the export), thermometer display.
- **Next:** owner uploads or imports the ZIP, then plays a Story night in a disposable world.

## Northern Commission playtest fixes, 0.10.0-beta.2 candidate (2026-12-20)

Phase and version: Batch G private Beta, 0.10.0-beta.2 (candidate at the time). Owner playtest of the candidate on 2026-12-20: right-clicking the Commission desk with stone did not place it and seemed to remove a block; Commission chat was hard to read. Findings, cause and retest: [testing/BETA2-PLAYTEST-FINDINGS.md](testing/BETA2-PLAYTEST-FINDINGS.md). The Star Ward survey failure from the same playtest is handled separately.

- **Cause (static analysis, KubeJS 2001.6.5 and Architectury 9.2.14 bytecode):** the desk click was cancelled only by a server script; the client predicted the placement and shrank its own stack copy, and the server sent no inventory correction. The off hand was never cancelled.
- **Completed (static):** shared right-click rule on client and server (sneak plus a placeable block places it; anything else is cancelled on both hands and opens the Commission from the main hand only); server inventory resync after cancelled clicks and every delivery or contract; confirmation is the only path that takes items (legacy desk fallback and `/winterbound contribute` retired, contracts get preview and confirm); readability pass over every Commission message. No project, reward, delivery, ledger or quest ID changed.
- **Files:** `kubejs/client_scripts/53_commission_desk.js` (new), `kubejs/server_scripts/30_progression_ledger.js`, `32_commission.js`, `questbook/chapters/c_neighbours.json`, `e_craft_hearth.json`, `o_craft_market.json` (SNBT and wiki rebuilt), `tools/Test-Commission.mjs`, `tools/Test-Progression.mjs`, `release-overrides.json`, `mods.lock.json` and `server/server-manifest.json` (both were also stale from the Shards commit).
- **Tests run (agent, 2026-12-20, cloud checkout, Node 22):** Test-Commission 14 (8 new), Test-Progression 42, Test-Questbook 44, Test-LongestNight 32, Test-ChristmasReborn 20, Test-StarWardArena 22, Test-DeepeningWinter 10; validate, Build-Wiki, Build-ReleaseLock and Build-Server checks clean (with a temporary static scan of four test-instance JARs, not committed).
- **Not run:** no game launch; client prediction, the KubeJS client event, Rhino `instanceof BlockItem` and the inventory packet are owner checks C1-C13.

## Shards of the Fallen Star rework, 0.10.0-beta.2 candidate (2026-12-20)

Phase and version: Batch G private Beta, 0.10.0-beta.2 candidate (unreleased). Owner feedback 2026-12-20: too few quests in the chapter and half the Star Fragment deeds could not be worked out.

- **Completed (static):** `c_shards` now has 38 quests: one world-wide tracker circle per fragment source (31), each with directions, prerequisites, a fight/no-fight subtitle and a link to the recovering quest; existing quests re-laid out with IDs kept. `/winterbound fragments` grouped with how-to lines and a `missing` filter; operator `/winterbound fragments grant <source|all> [player]`.
- **Files:** `questbook/specs/101-shards-rework.mjs`, `questbook/chapters/c_shards.json`, `kubejs/server_scripts/25_campaign_definitions.js` (`how`/`where`), `30_progression_ledger.js`, `35_quest_tasks.js`, `tools/lib/quest-inputs.mjs`, `tools/lib/quest-validation.mjs`, `tools/Test-Progression.mjs`, `wiki/docs/questbook/c-shards.md`.
- **Tests run (agent, 2026-12-20, cloud checkout, Node 22):** Test-Progression 42, Test-Questbook 44, Test-LongestNight 32, Test-ChristmasReborn 20, Test-StarWardArena 28, Test-Commission 6, validate and Build-Wiki --check clean, all with the same temporary four-item registry stand-in as the arena batch (not committed).
- **Not run:** no game launch. KubeJS loading of the new code (Rhino), the circles ticking in FTB Quests, the quest links and the chat output are owner checks in [testing/SHARDS-PLAYTEST.md](testing/SHARDS-PLAYTEST.md).

## Star Ward arena rework, 0.10.0-beta.2 candidate (2026-12-20)

Phase and version: Batch G private Beta, **0.10.0-beta.2 candidate (unreleased)**; `pack.json` still says beta.1 because nothing has been built for release. Owner spec of 2026-12-20 after Beta reports of Star Ward sites with zero arrival points on suitable terrain. Accepted decision: [ADR-067](DECISIONS.md). Design, settings and debugging: [balance/star-ward-arena.md](balance/star-ward-arena.md). Mod selection unchanged (289 JARs); no quest, task or reward ID changed.

- **Completed (static):** configurable arena (build radius plus arrival ring; Compact 16/32, Standard 24/48, Grand 32/64, stored per site); whole-ring survey from heightmaps, collision shapes, fluids and a hazard list; one reverse breadth-first reachability search from the fortress line; approval at more than 50 % suitable and reachable columns and 4 of 8 directions, all configurable, with INCOMPLETE for unloaded chunks; approval separated from the siege (walls inside never matter; preparation resurveys; walkable-path rule, dig tiers, protected blocks and explosion limits unchanged); randomized arrivals from a per-sector spawn cache with per-spawn revalidation, crowding and player distance rules, wave directions 1 to 8, rescan and pause instead of unsafe fallback; tick scheduler with a shared 2 ms budget, read cap, four concurrent jobs and timeouts; several simultaneous proposals; `/winterbound night site survey|arena|show|debug`; night state schema 2 with in-place migration of beta.1 sites; tooltip, five quest chapters, wiki guide.
- **Files:** `kubejs/server_scripts/60_star_ward_arena.js` (new), `61_longest_night.js`, `60_longest_night_definitions.js`, `kubejs/client_scripts/52_star_ward_tooltip.js` (new), `questbook/chapters/v_storm.json`, `v_fortress.json`, `v_preparations.json`, `v_longest_night.json`, `k_field_guide.json` (generated SNBT and wiki pages rebuilt), `wiki/docs/guide/longest-night.md`, `tools/Test-StarWardArena.mjs` (new), lock and server manifest refreshed for the new overrides.
- **Tests run (agent, 2026-12-20, cloud checkout, Node 22):** Test-StarWardArena 28 (synthetic terrain: flat, hills, ward in a hollow or on a rise, lake, hazards, ledges in both directions, steep ground, trees, snow layers, unloaded chunks, sectors, swimming, slice-size independence, simultaneous jobs, node caps, ward route, spawn cache, persistence), Test-LongestNight 32, Test-ChristmasReborn 20, Test-Progression 40 + 57, Test-Commission 6, Test-DeepeningWinter 10, validate (pass with the registry note below), Build-ReleaseLock --check, Build-Server --check, Build-Wiki --check. Logic cost on synthetic hills: about 7 block reads per ring column.
- **Environment note:** the cloud checkout lacks the local registry scan, so `Build-Questbook` and `Test-Questbook` report four pre-existing quest items as unavailable (smokestack, TaCZ workbench, frozen snowman, filled magic map), exactly as on the unmodified branch; the questbook was regenerated with a temporary, uncommitted static-registry file listing only those four items. Run `node tools/Build-Questbook.mjs --check` on the device to confirm.
- **Unrun:** everything in Minecraft: KubeJS load of the new script, block classification from real collision shapes, heightmap and nanosecond-clock access through Rhino, survey timings, spawning, migration of a real beta.1 world, dedicated server and multiple players. Checklist: [STAR-WARD-ARENA-PLAYTEST.md](testing/STAR-WARD-ARENA-PLAYTEST.md).
- **Owner playtest 1 (2026-12-20):** every survey stopped on a Rhino "ambiguous method" error at `FluidState.is(TagKey)`; fixed by comparing tags by registry id (survey and siege dig checks), with world-binding regression tests. Thresholds unchanged. Owner playtest 2: surveys stopped near 80 % because KubeJS Rhino has no `Math.PI` (sectors NaN); fixed and run in the pack's real Rhino (`tools/Test-RhinoArena.mjs`). Retest R1-R7 in [STAR-WARD-ARENA-PLAYTEST.md](testing/STAR-WARD-ARENA-PLAYTEST.md).
- **Owner decision (2026-12-20):** one shared Longest Night per world (not one per FTB team); one confirmed site, any number of proposals surveyed side by side.
- **Known limits:** site confirmation still scans the build area once for stations already placed (a one-off pass on the server thread); the ward-route check at `start` runs synchronously once; surveys only see loaded chunks, so the proposer must stay near the ward; modded blocks are judged by their collision shapes only.
- **Next:** owner playtest (singleplayer sections A-D, then the dedicated server section E); tune thresholds from `site debug` figures; then build beta.2.

## Batch G: Beta.1 dedicated server and private distribution (2026-12-06)

Phase and version: **0.10.0-beta.1**, first private Beta candidate. Authorized by the owner on 2026-12-06 (ADR-066). Gameplay content and mod selection unchanged from rc4 (289 JARs, 514 quests, 42 chapters, 13 groups; all stable IDs and questbook navigation preserved). Release record: [docs/releases/0.10.0-beta.1.md](releases/0.10.0-beta.1.md).

- **Install sides (accepted as provisional):** 12 side reviews for exact bytes in `docs/inventory/server-sides.json`; 11 both sides, SimplyTooltips client only. Lock: 290 artifacts, **246 server**, 248 overrides, 6 open issues (distribution flags only); still `client-candidate`, `releaseLock` null until the owner approves it after the server checks.
- **Server package:** `server/Build-Server.mjs` (lock-driven, dependency closure, exclusions, source commit), `server/install.py`, `server/wbctl`, `server/systemd/*`, `server/README.md`. 246 server mods (242 downloaded, 4 manual), 44 excluded client artifacts, 181 server overrides; no third-party JAR in the bundle. Old alpha.4 experimental builder, installer, manifest and service example removed.
- **Version identification:** `config/winterbound/pack.json` + `kubejs/server_scripts/07_pack_version.js` (login line on dedicated servers; also logs which of `isDedicatedServer()`/`isDedicated()` Rhino resolves, because six host checks call `isDedicated()` and KubeJS 2001.6.5's server interface has no such method; to be confirmed in the server log).
- **Distribution:** [CURSEFORGE.md](CURSEFORGE.md), `tools/Compare-CurseForgeExport.mjs`, draft description in `docs/curseforge/description.md`. Nothing published; the owner uploads.
- **Tests run (agent):** validate (pass), Build-ReleaseLock --check, Build-Server --check, Test-Questbook 44, Test-Progression 40 + 57, Test-LongestNight 31, Test-ChristmasReborn 20, Test-Commission 6, Test-DeepeningWinter 10, Build-Wiki --check, MkDocs strict build; client export builder reproduces rc4 byte-for-byte after the ZIP refactor; `install.py preflight` passes and refuses a stray JAR; **`install.py stage` on Windows installed Forge 47.4.6 and all 246 mods (242 downloaded from the pinned URLs, every SHA-256 verified, 4 manual) and verified the release** (Windows, not the Linux target).
- **Unrun:** any dedicated-server boot of this selection (awaiting the owner's EULA decision for a local test boot; the Linux boot is the owner's), client join, `wbctl` and the systemd units on Linux (syntax-checked only; no Linux host or symlink support available to the agent), backups and restore, everything in [BETA1-TWO-PLAYER.md](testing/BETA1-TWO-PLAYER.md) and the siege safety test.
- **Known issues:** thermometer display (deferred); questbook group folding resets (FTB limitation); `isDedicated()` host checks may throw for non-operators on a dedicated server (to verify in the first boot log).
- **Next:** owner creates the LXC and follows `server/README.md`; first boot in a disposable world; two-player checklist; restore test; CurseForge unlisted project when ready.

## RC4: navigation, refinement and Beta preparation (2026-12-04)

Phase and version: 0.10.0-dev, client release candidate **rc4** (pack status `northern-chronicle-client-candidate-rc4`). Evidence: [rc4-01](testing/rc4-01.json), **static only**; no client was started (the owner performs gameplay testing). Accepted decision: [ADR-065](DECISIONS.md). Mod selection unchanged: 289 JARs; no mods added or removed; no questbook UI mod added.

- **Owner evidence carried in:** rc3 was played by the owner ([owner-playtest-03](testing/owner-playtest-03.json)): skis, the heating quest and powder snow passed (owner-reported); the rc3 logs show clean script loads, 4,000 points given without a daily limit and the 16-stack Last Hearth shipment collected in one trip (agent-read). The fixes from that playtest (desk sneak-use script fault, shift-clicked linings, boiler warmth 10, Rhino scope check) are in rc4 and static only.
- **Questbook navigation:** FTB Quests 2001.4.17 inspected: flat groups only, header click folds a group, groups start unfolded and folding is not saved, no chapter search, description links (`change_page`) supported. 13 groups: six acts of four chapters, Homesteading, Industry and Commerce, Steel and Sorcery, Expeditions, Christmas Traditions, Beyond the Star, Field Guide. 34 links between chapters and to and from the crafts. All 42 chapters and 514 quests with unchanged chapter, quest, task and reward IDs; Professions group ID retired, nine group IDs added. Files: `questbook/groups.json`, `questbook/chapters/*.json`, `tools/lib/quest-validation.mjs`.
- **Boiler review:** no change. At warmth 10 the boiler heats an ordinary home (2,000 blocks of air); the hearth keeps 12,000 blocks, longer reach and cooling for halls and piped systems.
- **Siege safety:** event explosions no longer break containers, the ward, stations or anything outside the arena (`kubejs/server_scripts/61_longest_night.js`, `wnBlastKeeps`).
- **Commission:** project scale and shipments unchanged. New test: a delivery survives a save and reload between trips with exact totals, and a repeated claim is refused.
- **Team play:** unchanged (party-shared completions, per-player rewards). The two-client plan now covers independent players, joining, completing together, individual claims, joining with progress, leaving and rejoining, duplicate prevention, personal accomplishments and community milestones ([MULTIPLAYER-ACCEPTANCE.md](MULTIPLAYER-ACCEPTANCE.md)); deferred.
- **Wiki:** nested act and profession navigation generated by `tools/Build-Wiki.mjs`; page paths unchanged; party progression, shift-click linings, boiler versus hearth, known issues.
- **Tests (pass):** validate, validate --instance, Build-Questbook --check, Test-Questbook 44, Test-Progression 40 + 57, Test-Commission 6, Test-LongestNight 31, Test-ChristmasReborn 20, Test-DeepeningWinter 10, Simulate-Campaign, recipe audit 613 tasks 0 flagged, Build-Wiki --check, MkDocs strict build.
- **Release candidate:** `dist/WinterBound-0.10.0-dev-rc4.zip` (local, gitignored), SHA-256 `2e4d496c2c7258425d4fb22517672b618295e8357b457181d9a4c7518e681821`, built twice identically, no developer scripts; rc3, rc2 and rc1 kept. Lock: 290 artifacts, 246 overrides, 18 open issues sorted in [LOCK-ISSUES.md](LOCK-ISSUES.md); not approved, `releaseLock` null.
- **Unrun:** everything above in a client, including the KubeJS load of the explosion handler and the questbook groups and links in FTB Quests; progress carried over from a copied rc3 world; fresh CurseForge import; the labs. Dedicated server and multiplayer deferred (ADR-017).
- **Known issues:** thermometer display (deferred by the owner); folding state of questbook groups resets each session (FTB Quests limitation).
- **Blockers before the private multiplayer Beta:** owner rc4 playtest and labs (B9, B11, I1), fresh import (B8), ChristmasPack rights (B10), lock approval with the 12 install sides (B7), then Batch G's server build, boot and two-client tests.
- **Next:** the owner imports rc4 and follows [RC4-OWNER-PLAYTEST.md](testing/RC4-OWNER-PLAYTEST.md), then [RC4-LAB.md](testing/RC4-LAB.md).

## Owner rc3 playtest and fixes (2026-12-04)

Input: the owner played the rc3 import in the CurseForge profile `WinterBound (8)` (fresh singleplayer worlds) and sent notes; the agent read that profile's KubeJS and game logs. Record: [owner-playtest-03](testing/owner-playtest-03.json). Accepted decision: [ADR-064](DECISIONS.md).

- **Passed (owner-reported):** skis listed and craftable with questbook R lookup; *Heat for the Whole House* recipe lookup and completion with a lit boiler; *Light on Powder Snow*.
- **Observed in logs (agent-read, singleplayer):** 8/8 startup, 2/2 client and 18/18 server scripts load with 0 errors; Last Hearth reached 4,000 points in six offers, single confirms of 500 and 384 items, with no daily limit; its 16-stack shipment was collected in one trip; Winter Market offers recorded.
- **Failed, fixed (static):** a Rhino "redeclaration of var state" error when sneak-using the Commission desk (30_progression_ledger.js:788), with two sibling faults (lines 338 and 761) that would hit the second new player and the second contract refusal; all nested-block `const` changed to `let`, and `tools/validate.mjs` now rejects the pattern (`tools/lib/rhino-scope.mjs`). *Lined for the Long Night* was skipped when the sewing table output was shift-clicked; the task (same ID) now reads the linings on any carried or worn armour.
- **Balance (static):** the boiler let the temperature fall below 50 on early nights; Cold Sweat `Boiler Warmth Strength` 5 -> 10 (maximum, as the hearth). Campfires unchanged, so they suffice only early.
- **Known issue, deferred by the owner:** the thermometer display is still wrong after the RC3 HUD fix; low priority for the beta; cause not identified (the shipped Inventory HUD+ rows were applied).
- **Team sharing (owner question):** FTB Quests progress is per party and rewards are claimed per player (`default_reward_team: false`), so one member completing a quest completes it for the party and each member, including later joiners, claims the rewards; joining a party is the opt-in. Read from configuration and FTB Quests 2001.4.17 class identifiers, not tested; two-client checks added to [MULTIPLAYER-ACCEPTANCE.md](MULTIPLAYER-ACCEPTANCE.md) (deferred, ADR-017).
- **Tests (pass):** validate (with the new Rhino check), validate --instance, Build-Questbook --check, Build-Wiki --check, Test-Questbook 37, Test-Progression 40 + 57, Test-Commission 5, Test-LongestNight 30, Test-ChristmasReborn 20, Test-DeepeningWinter 10, recipe audit 613 tasks 0 flagged.
- **Unrun:** the three fixes in a client (no new export was built; rc3 `fecb3bb0…` remains the latest ZIP); Part A in a copied rc2 world (A6-A9, A11); multi-trip collection, full containers and trip review; lock approval; Standard siege safety; presets.
- **Next:** build rc4 for the owner's re-check of the boiler (early night and later), shift-clicked linings and sneak-use of the desk; continue the rest of [RC3-OWNER-PLAYTEST.md](testing/RC3-OWNER-PLAYTEST.md).

## RC3: owner playtest corrections and community expansion (2026-12-04)

Input: the owner's play of the rc2 import ([owner-playtest-02](testing/owner-playtest-02.json), owner-reported with one HUD screenshot). Evidence for this batch: [rc3-01](testing/rc3-01.json), **static only** (no client was started: the owner was playing rc2 in another profile). Accepted decisions: [ADR-062](DECISIONS.md) (presentation and quests) and [ADR-063](DECISIONS.md) (community economy). The early game (pace, grace, starter sheep, clothing, armour, Deepening Winter, shelter, personal progression) is unchanged.

- **Presentation:** Inventory HUD+ inventory icon and arrow counter moved from Y 20 to Y 88 (authored `config/inventoryhud-client.toml`, client override); skis, sleds and snowboards listed per wood in JEI by `kubejs/client_scripts/51_skiing_jei.js` (no recipes changed).
- **Quests:** manual (redstone) boiler with a lit-boiler heating task and optional R-lookup entries; 33 possession advancements converted to item tasks with IDs kept; any raw fish; powder snow text; narrative audit of the Chronicle; recipe-access audit 612 tasks, 0 flagged ([report](QUEST-RECIPE-ACCESS.md)); remaining advancement tasks with reasons ([list](audit/advancement-tasks.md)).
- **Community:** daily allowance removed; Standard goals 4,000-18,000 EP; themed construction shipments at 53-59% of each goal, snapshotted at completion and collected in journalled trips into any chests or barrels at a desk; opt-in bulk offer of identical main-inventory stacks. Mod selection unchanged (289 JARs; no mods added or removed).
- **Tests (pass):** validate, validate --instance, Build-Questbook --check, Build-Wiki --check, MkDocs strict build, Test-Questbook 37, Test-Progression 40 + 57, Test-Commission 5 (new), Test-LongestNight 30, Test-ChristmasReborn 20, Test-DeepeningWinter 10, Simulate-Campaign (Standard regular group about 50 model hours of material contribution per player).
- **Release candidate:** candidate lock refreshed (290 artifacts, 246 overrides, 18 open issues; not approved, `releaseLock` null). Export `dist/WinterBound-0.10.0-dev-rc3.zip` (local, gitignored), SHA-256 `fecb3bb08d9ce8d946ae602cf10663d10940f542aa91346aec423d2a2043994c`, reproducible. rc2 `54454e32…` and rc1 `2c22e1ce…` kept.
- **Unrun:** every RC3 change in a client, including the KubeJS load of the new scripts (Rhino faults are invisible to Node tests); fresh CurseForge import of rc3; the RC1/RC2 backlog (Standard siege safety, presets, chapter inspections). Multiplayer and the dedicated server stay deferred (ADR-017); multi-player delivery collection is a server-phase test.
- **Known risks:** the HUD position is chosen from the mod's coordinate system and the screenshot, not observed; Forge's InvWrapper and KubeJS bindings for the delivery desk are exercised only by fakes; the new goals' real play time is a model estimate.
- **Next:** the owner imports rc3 and follows [RC3-OWNER-PLAYTEST.md](testing/RC3-OWNER-PLAYTEST.md) (natural Part A in the copied rc2 world, cheat Part B in a separate lab world); then approve or amend the lock and run the Standard siege safety check.

## RC2: The Deepening Winter (2026-12-03)

Input: the first owner playtest of rc1 ([owner-playtest-01](testing/owner-playtest-01.json), owner-reported): menu 5 min, spawn 3, shelter 5, cooked meal 5, winter clothing 25, iron 25, *The First Winter* 40, permanent home 60. Pacing judged solid and preserved. Evidence for this batch: [rc2-01](testing/rc2-01.json) (agent, singleplayer, 289-JAR dev client, Cold Sweat 2.4.5, world `WB-RC2-Lab-01`).

- **Passed in the client:** the Deepening Winter modifier (Overworld only, curve applied, clock persists over save and reload); the +3 C shelter bonus; manual and automatic boiler (automatic heats only when a player is actually cold; Warmth IV at the 40 h stage after a plain reload); *Heat for the Whole House* completes once its prerequisite is done and `wb_dev` is removed; ski recipes load and JEI R shows them; skis of any wood complete *Glide Over Snow*; Tips box at GUI scale 2.
- **Measured:** campfire, cabin, taiga and frozen-peak temperatures at noon and midnight, distances 1/3/5, no armour, one leather piece, full leather, iron and goat fur. Accepted decision ([ADR-061](DECISIONS.md)): closed lowland cabin with a fire is a dependable recovery point; open fires are temporary relief; full fur survives about an hour at -31 C.
- **Static:** rabbit-hide insulation; Field Guide V2 and tutorials; JEI key text; recipe-access audit (610 tasks, 0 flagged, [report](QUEST-RECIPE-ACCESS.md)); wiki pages (strict build passes).
- **Not reproduced:** the thermometer/backpack HUD overlap (GUI 2 and 3, 1600x900). No offset changed.
- **Unrun:** a brand-new world starting at 0 h in the client; boiler doors and second-room coverage; skiing motion (the harness cannot hold movement keys); GUI scale 4 and other resolutions; the RC1 backlog (11 chapter inspections, Standard siege safety, creeper and vex ownership, Herald phases, presets, Nether trade-only route); fresh CurseForge import of rc2. Multiplayer and the dedicated server stay deferred (Batch G).
- **Release candidate:** candidate lock refreshed (290 artifacts, 244 overrides, 18 open issues; not approved, `releaseLock` null). Export `dist/WinterBound-0.10.0-dev-rc2.zip` (local, gitignored), SHA-256 `54454e323927d413896c964ff9199b8eefefd9d1da0a29330372298c48e81a62`, reproducible. rc1 (`2c22e1ce347fd18787895a1bd3c4298d157b87adbf4341387e0e71aa40b7ec8b`) kept.
- **Tests:** validate and validate --instance pass; Test-DeepeningWinter 10, Test-Questbook 37, Test-Progression 33 + 57, Test-LongestNight 30, Test-ChristmasReborn 20; Build-Questbook --check passes.
- **Next:** the owner imports rc2 into a new profile and plays a fresh world ([OWNER-PLAYTEST.md](testing/OWNER-PLAYTEST.md), RC2 checks); approve or amend the lock; Standard siege safety run.

## Final client acceptance (2026-12-02, resumed session)

Evidence: [final-acceptance-01](testing/final-acceptance-01.json). Observer: agent, singleplayer, 289-JAR dev client, disposable world `WB-Dev-Final-01`.

- **Passed:** removal batch m10-final-01 on the device (289 JARs equal the inventory; 22 quarantined with matching hashes); clean script load (0 KubeJS errors); fresh registry evidence (every authored reference resolves); introductory armour accepts any single piece; Northern Commission desk, refusals, daily caps, contracts, Winter Market completion on the Small profile, construction delivery, interrupted-collection recovery, scale change and save/reload.
- **Fixed in the client:** repeated example names and finished projects listed on the Commission pages; two missing TaCZ workbench icons in *Firearms*; a dependency line across *The Christmas Festival*; the Tips box overlapping the hearts at GUI scale 3 (narrowed to 25%).
- **Partial:** 31 of 42 chapters inspected at GUI scale 3 (the rest checked statically); GUI scales 4 and 2 not observed.
- **Release candidate:** candidate lock `mods.lock.json` (290 artifacts, 242 overrides, 18 open issues; `node tools/Build-ReleaseLock.mjs`), not approved, `releaseLock` null. Export `dist/WinterBound-0.10.0-dev-rc1.zip` (local, gitignored), SHA-256 `2c22e1ce347fd18787895a1bd3c4298d157b87adbf4341387e0e71aa40b7ec8b`, reproducible; the builder refuses to run if the inventory differs from the lock.
- **Wiki:** Build-Wiki and the pinned MkDocs strict build pass; deploy defaults fixed; native Nginx steps documented. Not deployed.
- **Unrun:** fresh CurseForge import, Standard siege with safety checks (I1), presets (I3), Nether trade route (I4), new-world early-game checks (cold grace, sheep, clothing, farming, tutorials), owner playtest (B9). Multiplayer and the dedicated server stay deferred (Batch G).
- **Tests:** Test-Questbook 37, Test-Progression 33 + 57, Test-LongestNight 30, Test-ChristmasReborn 20; validate and validate --instance pass.
- **Next:** the owner imports the rc1 ZIP and plays [OWNER-PLAYTEST.md](testing/OWNER-PLAYTEST.md); approve or amend the lock; run the Standard siege safety check.

## 0.10 final batch (2026-12-03 source batch)

- **Questbook:** 42 chapters and 514 quests. The Chronicle runs as 24 story chapters across Acts I to VI, plus *Beyond the Star*.
- **Hearth and Nether:** the Cold Sweat hearth is in Act III. An optional Nether expedition opens Act III, and its main path can be traded for.
- **Deliveries and gifts:** every material project has a construction delivery of 30 to 32% of its goal, and a personal gift.
- **Northern Commission:** hardened. Previews go stale when any term changes, the desk and container are checked, collections are journalled, and the host can recover an interrupted one.
- **Mod audit:** 289 JARs remain after removal batch m10-final-01 (22 JARs), with 0 dependency problems. Applied and checked on the device on 2026-12-02 (above).
- **Siege:** an evoker's vexes are now event-owned. They drop nothing, hurt only participants and are never counted toward a wave.
- **Chocolate shortcut:** *A Sweet Production Line* now needs a mixer the player placed.
- **Tests:** Test-Progression 33 + 57, Test-Questbook 37, Test-LongestNight 30, Test-ChristmasReborn 20. The source validator passes.
- **Next:** the device checks (Blocking items B1 to B6), then the export, a fresh import, and the owner playtest.

## Current state

- **0.9.1 player experience (static-validated; first client check partial):**
  - every quest rewritten by hand to the new [style guide](QUESTBOOK-STYLE.md); five chapter groups (thirteen since RC4, ADR-065); professions and Exploring the North in five stages (ADR-054 to 056);
  - early progression rebuilt (The First Winter in four parallel lanes, no playtime quest, cocoa after the cooking pot);
  - client defaults: GUI scale 3, FPS counter off, operator sidebar buttons hidden; welcome book rewritten;
  - [progression journey review](../design/PROGRESSION-JOURNEY.md) with six shortcuts; the chocolate-bar share (`engineering_mixer`) needs a proof key before Beta;
  - fresh import of the 0.9.1 export, new survival world and UI after-shots at GUI scales 2, 3 and 4 on 2026-12-02 ([playtest-091](testing/playtest-091.json), [screenshots](testing/ui-091/after/)). The timed intro and the engineering, casual and adventure paths were **not played**: Computer Use cannot turn the camera without cheats, and input stopped reaching the game after six minutes.
- **0.9.0 balance work (static-validated, not yet played):**
  - effort-based contribution values with per-route shares, a Standard campaign of 29,000 points, and host-chosen campaign profiles (`/winterbound scale`; ADR-049);
  - Longest Night scaling for 1-10 players and the Frost Herald's escort (ADR-050);
  - contract windows and a pay cap (ADR-051);
  - skill experience exploits closed (ADR-052);
  - the Wither's armoured phase refuses bullets (ADR-053);
  - quest category labels enforced;
  - a campaign model for 1/4/6/10 players (`tools/Simulate-Campaign.mjs`).
- **Content (frozen):** 311 JARs, 356 quests in 23 chapters, seven skill trees, six-act campaign; Act VI gate open.
- **Client acceptance so far (singleplayer):** Longest Night Story and Act VI passed on 2026-12-01; title screen on 2026-12-02. 0.9.0 client smoke passed 2026-12-02 ([balance-01](testing/balance-01.json)): clean script load, in-game self-test 57/57, save migration, safe profile change, effort-valued contribution. Experimental CurseForge export imported fresh and reached a new world on 2026-12-02 ([export-01](testing/export-01.json)); the export recommends 8 GB because 4 GB runs out of memory while loading.
- **Tests:** Test-Progression 27 + 57, Test-LongestNight 27, Test-ChristmasReborn 20, Test-Questbook 29, Simulate-Campaign; the source validator passes.
- **Open gaps:**
  - client checks of the 0.9.0 changes;
  - Standard/Hard timing;
  - the residual live combat list;
  - questbook visual pass;
  - memory and benchmark measurements;
  - ChristmasPack redistribution rights.
- **Deferred (ADR-017):** all dedicated-server and multiplayer runtime.

## Recommended next steps

0. 0.9.1: play the first 30 to 60 minutes of a fresh world from the 0.9.1 export, then one engineering, one casual and one adventure path, and record times in `docs/testing/` (best done by a person; see [playtest-091](testing/playtest-091.json) for why agent play stalled). Check the loading tips show the new chapter names.
1. With client access: a 0.9.0 smoke check covering:
   - an offering message and percentage;
   - `/winterbound scale`;
   - a contract refusal;
   - a timed solo Standard night with the Herald's second phase;
   - the Wither with bullets.
2. Questbook visual pass (the MCA destiny screen already shows only winter starts).
3. Re-import the final export once (FancyMenu settings), then memory and benchmark notes.

## Earlier milestone details

The sections below are kept for history; where they conflict with the summary above, the summary is current.

## Authority, platform and selection

Active branch `claude/project-thread-nhqvuo`; authorized public source: https://github.com/chogothigon/winterbound. Main stays alpha.4 (`599cb2e`); no merge or default-branch change. The repository is the authoritative project record.

Minecraft **1.20.1**, Forge **47.4.6**, Java **17**. **311 active JARs**, unchanged from 0.5.0; [inventory](../mods.current.json), [additions](inventory/additions.json) and [removals](inventory/removals.json) remain candidates, not an approved release lock. Seven optional skill trees, Toy Workshop, Hearth Coins/Frost Tokens and Twilight Forest/Everbright/Everdawn remain. No major mod was added for the event.

## Completed source work and decisions

- Persistent, voluntary Act V controller after Observatory, Winter Guard and twelve fragments. Separate definitions and logic; eight implemented community projects including the event; stable `longest_night_survived` milestone.
- Player-built Star Ward with explicit host/operator approval of isolated ground, recorded bounds/arrivals/stations, snow-aware ground/headroom checks and runtime revalidation. Production code never generates or resets terrain. Operator abandonment/site release support recovery.
- Story/Standard/Hard: five/six/seven waves, snapshot scaling, active caps 8/14/20 and respites. Active roster: vanilla zombies, husks, strays and armoured Rime Guards; Frost Herald is a configured stray captain. Unverified Twilight wolves/yetis and structured bosses are excluded.
- Medical regeneration, component repairs, meal resistance/saturation and lantern relighting consume real supplies for bounded benefits. No-op healing/repairs refuse supplies. Positive post-mitigation combat damage, defeats and Forge shield-block events support defence. Presence earns nothing.
- Ownership/attempt/checkpoint-generation markers, bounded active queries, containment and discard cleanup; arrow expiry/block-impact protection, conversion prevention and normal drop/XP suppression. Event mobs are excluded from natural-boss, fragment, firearm-task and skill credit. Safety bindings still need complete runtime acceptance.
- Schema-3 entitlements: permanent community lantern including late joiners, medal once ever, Frost Tokens once per difficulty (1/2/3), Hard trophy. Original textures. Independent world/inventory saves remain conservative pending/review transactions.
- **310 quests / 20 chapters**, including 23 Longest Night quests and useful preparation/support objectives. Stable IDs preserved; personal Dawn accepts any difficulty. [Christmas Reborn](../design/CHRISTMAS-REBORN-DESIGN.md) is a proposal, not implemented Act VI content.
- Thirty bounded fragment sources, sixteen classified noncombat after transitive quest-gate checks. Alchemist gold and End cities reclassified; Master Chef and Shepherd added. Extra unique discoveries after twelve provide +5 starting integrity each, capped at +25. Static route independence is not runtime completion of every activity.
- Natural boss evidence replaces attempted hits with positive post-mitigation damage: minimum min(20, 5% maximum health), hit within 60 seconds, nearby/eligible at death. No killing-blow fallback. Ordinary/multipart runtime regression remains open.

Accepted for client testing: [ADR-040/041](DECISIONS.md). Standard/Hard balance and all multiplayer behaviour are provisional.

## Client and server testing

Environment: Windows, Java 17, offline integrated singleplayer, one agent-controlled identity, disposable `WB-Dev-LongestNight`. Acts II-IV, equipment/resources and an isolated sky platform were prepared fixtures. No command marked event victory.

**Passed, limited runtime:** 8/8 startup and 14/14 server scripts load without KubeJS errors; confirmed site with four valid arrivals; one infirmary/workshop/mess and four lanterns registered; clickable Story preparation and voluntary start; first two waves cleared through real enemy breaches; strays damaged the tester; integrity/drain/respite UI worked; one precision mechanism consumed for +10 integrity and two repair points; one golden carrot consumed with regeneration and two medical points.

**Passed, scoped persistence:** saved during active wave three. Reload log and persisted data show `interrupted`, same `night3` attempt/Story/scale 1, checkpoint two, integrity 7, four support points and empty queue/live map. Actual resume and loaded enemy counts are unrun; an empty map alone does not prove cleanup.

**Corrected setup/implementation issues:** initial distant-platform fill ran before chunks loaded; retry built it. Snow layers originally failed arrival validation and are now accepted over solid ground. The copied tester had severe cold exposure and no campfire shelter; an ordinary shelter fixture is prepared but unrun.

**Static/logic:** 23 Longest Night scenarios; 23 progression scenarios plus 47 embedded ledger assertions; 28 quest/campaign fixtures; deterministic generators, source and instance checks. Actual registry evidence refreshed. Final handling edits after client activity are static-only; see [report](testing/longest-night-01.json).

**Runtime blocker:** Computer Use reported a physical Escape stop. The user clarified it was unintentional and authorized resumption, but the helper returned the same stop again. Further UI control was unavailable this turn. Last observed world state: paused/interrupted at checkpoint two. Full Story victory is **unrun**, never passed.

**Unrun:** complete Story playthrough with combat and all support actions; lantern/mess clicks; successful checkpoint resume; current failure/cleanup/cooldown/retry; live reward eligibility/replay/late join; arrow/conversion/drop/XP protections; no-op station refusals; full chapter visual review; ordinary/multipart post-damage boss tests; magic and intermediate/advanced live balance.

**Deferred, neither passed nor failed:** dedicated/headless, Linux/LXC, Proxmox and multiplayer runtime, claims, simultaneous actions, physical crash/rollback and group scaling ([acceptance](MULTIPLAYER-ACCEPTANCE.md), ADR-017). No server package rebuilt.

0.5.0 follow-ups retain their scoped passes: four chapter visual reviews; 13 recipes resolve; assisted M1911 Naga kill in 21 seconds/~19 rounds; Everbright firearm adjustment measured 7.0 to 4.1, Overworld unchanged; Create press sheets to springs. Do not repeat these solely because older lists said unrun. Melee Naga ended at 23% boss health/1% tester health after interruption, not victory. No global firearm nerf was added.

## Issues, outstanding work and access limits

Full Story acceptance is the current core gate; do not expand closely dependent Act VI content yet. Safety and multipart forwarding are not certified by static validation. Unloaded/obstructed sites interrupt instead of force-loading terrain. World and inventory saves are not atomic. Inherited FTB Chunks map NPE, JER and rendering/recipe warnings remain unresolved; no clean-log claim.

Carried demonstrations: Confectionery, slicer, two-station train, powered AE2 autocrafting, Ars spell/Starbuncle, Iron's wheel, toy assembly, lens automation, counted gifts/rituals and cross-discipline recipes. Preserve the press pass; validate a powered mixer with a native recipe before wrapping paper.

Worlds, raw logs, probes and **0.6 developer fixtures remain local**, excluded from Git and release overrides. The report records private evidence paths/hashes without identifiers. Remote reviewers cannot replay the client setup from a fresh clone; the repository is not yet an independently installable client export.

## Recommended next steps and implementation references

1. Recover Computer Use in a fresh turn; reload final source, remove the developer flag, verify the recorded wave-three resume and prepare ordinary warmth. Finish Story, all stations, failure/retry, rewards/replay, safety and chapter visual checks.
2. Record ordinary/multipart damage evidence and targeted combat/machine carry-overs, updating evidence and status after each verified batch.
3. After Act V acceptance, review and implement a small Christmas Reborn batch. Keep server/multiplayer tests deferred until feature completion.

[Definitions](../kubejs/server_scripts/60_longest_night_definitions.js), [controller](../kubejs/server_scripts/61_longest_night.js), [registration](../kubejs/startup_scripts/50_longest_night.js), [Forge hooks](../kubejs/startup_scripts/45_boss_damage.js), [campaign](../kubejs/server_scripts/25_campaign_definitions.js), [ledger](../kubejs/server_scripts/30_progression_ledger.js), [tasks](../kubejs/server_scripts/35_quest_tasks.js), [chapter](../questbook/chapters/v_longest_night.json), [spec](../questbook/specs/060-longest-night.mjs), [ID history](../questbook/id-history.json), [logic tests](../tools/Test-LongestNight.mjs), [overrides](../release-overrides.json), [combat](COMBAT-TIERS.md).
