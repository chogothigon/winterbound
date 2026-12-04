# WinterBound project status

Updated **2026-12-04**. Phase: **0.10.0-dev, The Northern Chronicle, client release candidate rc3 "Owner Playtest Corrections and Community Expansion"** (pack status `northern-chronicle-client-candidate-rc3`). The release gate is [RELEASE-READINESS.md](RELEASE-READINESS.md) and the feature audit is [FINAL-AUDIT.md](FINAL-AUDIT.md). **Not ready for release.**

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
  - every quest rewritten by hand to the new [style guide](QUESTBOOK-STYLE.md); five chapter groups; professions and Exploring the North in five stages (ADR-054 to 056);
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
