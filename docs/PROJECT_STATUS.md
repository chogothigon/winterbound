# WinterBound project status

Updated **2026-11-30**. Version **0.2.0-alpha.4**. Phase: **Winter World playable candidate; limited client warmth/crop/persistence and dedicated generation tests passed**. Milestone 2 is still in progress. The repository is authoritative; start with [instructions](../AGENTS.md), [stage brief](../design/WINTER-WORLD-BRIEF.md), [roadmap](ROADMAP.md), [decisions](DECISIONS.md) and [changelog](../CHANGELOG.md).

## Completed work and current selection

Minecraft **1.20.1**, Forge **47.4.6**, Java **17** remain unchanged. **301 active JARs = 301 originals + 12 additions − 12 removals**. [Current inventory](../mods.current.json) pins bytes; [original inventory](../mods.observed.json) remains immutable. This is not an approved release lock.

- Added Cold Sweat **2.4.5**, Tectonic **3.0.17**, required Lithostitched **1.4.11** and Blue Skies **1.3.31**, with publisher hashes, exact Forge files and mandatory ranges checked before installation. [Addition ledger](inventory/additions.json).
- Removed TFM Best of All Worlds, Deeper and Darker, Afterdark, Dungeon Crawl, Medieval Nether and Medieval End. The earlier six optimizer removals remain. Exact bytes/reasons/recovery paths are in [removals](inventory/removals.json). No required retained owner was found. Original decisions are now **183 KEEP / 49 DEPENDENCY / 57 TEST / 12 REMOVE**; KEEP denotes design intent.
- Kept BWG, Geophilic and Dynamic Trees for identity/vegetation, Tectonic for terrain, YUNG's coherent dungeon overhauls, Dungeons and Taverns, Moog's Voyager/Nether/End structures and selected surface ruins/buildings. Increased 29 common Additional Structures placement distances by 1.5×, leaving rarer sets unchanged; [spacing ledger](inventory/worldgen-spacing.json). This is a density candidate, not a completed balance benchmark.
- Intended extra-dimension roster: **Twilight Forest + Everbright + Everdawn**. Aether remains an alternative, not installed. Deep-dark dimension overlap and disconnected TFM equipment were deliberately removed rather than preserving Chronicles.
- Quarantined 40 inherited quest/data files; only the original rewardless workshop test chapter remains active. [Quarantine ledger](inventory/winter-quarantine.json). No borrowed narratives/artwork were published.

## Winter and gameplay decisions

Snowy is the single permanent Overworld snow authority; Snow! Real Magic! handles coverage and Snow Under Trees handles canopy coverage. No overlapping Permafrosted installation. Serene Seasons is a fixed mid-winter clock; its snow/weather changes and crop infertility are disabled. Dynamic Trees' seasonal growth/fruit/seed penalties are disabled. Snowy Spirit activities are enabled in every season with a year-round date fallback. Christmas Festivity's automatic date gifts/advent rewards are disabled pending an original calendar campaign; festive crafting/decorations remain.

Cold Sweat has explicit temperatures for **104 Overworld surface biomes**: gentler lowlands, colder forests and optional extreme peaks. No global dimension offset; other dimensions retain their own climate. Candidate tuning: 20-minute starting grace, 0.35× exposure rate, reduced cold penalties, wool/string recipes for naturally insulating leather clothes, a cheap boiler recipe, and warming stew/cocoa. A one-time original Field Guide explains shelter and covered farm water. **Limited lowland warmth recovery and guide delivery/persistence passed the agent client test; extended balance remains open.** [Winter checkpoint](M2-WINTER-CHECKPOINT.md) explains these limits.

Confectionery **1.1.0** remains the primary festive factory direction. AE2/GuideME and the scripting foundation retain earlier user passes. Slice & Dice and Steam 'n' Rails remain provisional; operating demonstrations are deferred and do not gate winter. No new combat/magic/economy systems were installed. [Next-batch proposal](NEXT-GAMEPLAY-BATCH.md) recommends a separately tested TaCZ replacement, then melee and Ars utility, with economy/skills after the progression prototype.

The [original questbook style proposal](QUESTBOOK-STYLE.md) includes an authored vector mockup and specific player-facing observations from established packs. It does not implement the 350-quest campaign. Independent personal/world state, durable rewards, late joins and alternate contributions still require the [prototype](PROGRESSION-PROTOTYPE.md).

## Testing results

**Dedicated server, agent-observed pass:** isolated Windows Java 17/Forge server booted, loaded three KubeJS server scripts without errors, generated/saved disposable worlds and stopped normally. Final **256-JAR** selection booted seed 731997 and a fresh seed-2026 demo. All three selected expedition dimensions generated test chunks. [Server report](testing/server-01.json).

**Actual generation evidence:** seeds 1001, 2026 and 731997 each produced 529 full Overworld chunks in their initial sampled regions. Frozen coast/tundra, orchard/birch lowlands, and diverse forest/valley/high terrain differ substantially. Seed 2026 has a plains village 248 blocks from origin; 731997 has one 1,526 blocks away and howling peaks 684 away. Two final-selection seeds verify the curated setup. Snow/ice surface samples and exact scope are in [worldgen report](testing/worldgen-01.json). Resource palette presence proves generation, not a survival mining route. No FPS/TPS benchmark, full expedition playthrough or boss completion is claimed.

**Agent client pass, limited scope:** actual CurseForge startup, snowy demo with existing shaders, four-page guide delivered/opened, wool/string boots visible in JEI, grace removed before exposure, campfire/shelter plus clothes recovering body exposure from negative to neutral, crop growth and normal save/reopen/exit. Outside air measured about −1.45°C; sheltered air about 7.63°C. The player retained full health and exactly one guide after reconnect. Nineteen of twenty wheat cells and all twenty carrot cells grew from their age-0 fixture state, including mature crops, during a 60-second accelerated diagnostic followed by normal ticks. This proves fertility, not natural-speed growth timing. [Exact client report](testing/winter-01.json) states unrun warm-food, boiler, fruit-tree, sled, long-exposure and dimension-player checks. The user handled the Windows Security prompt before UI work resumed. Earlier alpha.1–3 passes remain separately scoped.

**Static checks:** source and local instance validation passed after the client run, with reviewed generated changes pinned and source line endings normalized. Authored override hashes, original archive/quarantine integrity and current artifact bytes are checked. Raw worlds/logs remain private. CI results must be checked on the actual published commit.

## Server staging and known issues

[Server builder](../server/Build-Experimental.mjs), [exact download manifest](../server/experimental-manifest.json), Python installer and [Ubuntu/systemd instructions](../server/README.md) provide an experimental plan with **256 selected mods / 45 omitted client features / 67 authored overrides**. No third-party JAR redistribution. [Side review](inventory/server-sides.json) separates integrated-client distribution from dedicated targets and nullable remote-client requirements. Sixty included artifacts still lack independently verified publisher side labels; successful collective bootstrap is scoped evidence. [127 nested library copies](inventory/nested-libraries.json) are recorded; Forge resolved the tested selection. Linux, two-client joins and production deployment are **deferred** to the multiplayer stabilization phase (ADR-013); the tooling and evidence are preserved, not rebuilt per batch.

- FTB Chunks map-task NPEs remain unresolved. The new client run captured `state=null` in `HeightUtils.skipBlock:31`, called by `getHeight:69` and `ChunkUpdateTask.runMapTask:106`; the provider/race producing null remains unproven. Its `map_mode=none` is a valid default; disabling its visible minimap does not establish that workers stopped. Keep JourneyMap navigation and provisional Chunks claims; do not sacrifice independent personal/community progression to simplify teams.
- JER's null-trader path was traced to Supplementaries' treasure-map/quill mixin. Its config check occurs after the null dereference; disabling the quill setting or hiding JER tabs would not safely fix initialization. No such workaround is claimed. Actual villager trading still needs a player test.
- Rotten-flesh pattern key repaired while retaining wheat-seeds + beef → rotten flesh. Four authored recipe repairs and 19 targeted disabled invalid compat entries now exist. Empty-template smithing fallbacks and inherited visual/model warnings remain nonfatal review items.
- Earlier Euphoria selected patch 1.7.4 vs patcher 1.7.8, EMF/model and Immersive Interfaces metadata warnings remain. No new visual preset or clean-log certification.
- A failed initial seed-1001 bootstrap left a schematicannon mapping artifact; fresh seed 2026 resolves that item. This is not evidence that Create is generally broken.

## Outstanding tasks, blockers and next steps

1. Use the prepared demo for a short subjective comfort check and the remaining food/decoration/sled/fruit-tree tests. The agent already verified guide persistence, clothing recipe display, lowland recovery, crop growth and save/reload; do not require repeating completed framework/storage tests. See the short [checkpoint](M2-WINTER-CHECKPOINT.md).
2. **Deferred (ADR-013):** Ubuntu LXC staging, two matching clients, stop/restart and claims/graves/voice tests move to the multiplayer stabilization phase after feature completion. Recorded as deferred, neither passed nor failed; they do not block alpha.5.
3. Investigate the now-captured FTB null-state height-scanner path and evaluate narrow patches/upstream versions for FTB/JER. Keep nonfatal warnings scoped; do not delay all gameplay until every cosmetic warning disappears.
4. After winter acceptance, implement the [combat/magic plan](NEXT-GAMEPLAY-BATCH.md) in separate batches, prepare complex-machine demos and prove the independent progression prototype before production economy/quests.

## Implementation references

[Winter script](../kubejs/server_scripts/10_winter_world.js), [Cold Sweat configs](../config/coldsweat), [winter biome ledger](inventory/winter-biomes.json), [Snowy config](../config/snowy-common.toml), [season settings](../config/sereneseasons), [tree config](../config/dynamictrees-common.toml), [holiday settings](../config/snowyspirit-common.toml), [recipe ledger](inventory/recipe-repairs.json), [overrides](../release-overrides.json), [world inspector](../tools/Inspect-World.mjs), [original station function](../tools/demos/winter_station.mcfunction), [compatibility](COMPATIBILITY.md), [research](RESEARCH.md).

Existing recovery archives remain local; no routine new full backup was made. Current worlds are disposable. Public source destination remains [chogothigon/winterbound](https://github.com/chogothigon/winterbound); commits/pushes do not grant release approval.
