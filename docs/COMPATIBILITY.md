# Compatibility and direction matrix

## Current — 0.2.0-alpha.3

**303 active JARs**: 301 originals plus eight additions minus six quarantined optimizers. Framework user smoke tests passed; stability/recipe and engineering batches have limited agent client evidence. [Engineering report](testing/engineering-01.json) records startup, disposable-world load, AE2 recipe/GuideME UI and save/exit. The subsequent [user report](testing/engineering-02-user.json) passes storage/save-reload and the non-excepted regressions. Slicing setup was inconclusive; train operation and dedicated-server behavior remain unverified. Optional slicing/trains do not block unrelated development.

AE2 15.4.12 / GuideME 20.1.15 / Slice & Dice 3.6.0 / Steam 'n' Rails 1.7.3 (Create 6) are exact pinned candidates. Mandatory ranges fit Forge 47.4.6, MC 1.20.1, Create 6.0.8 and Kotlin for Forge 4.12.0; raw declarations remain in the current inventory. No inherited upgrades or full progression gates. Confectionery 1.1.0 remains installed as the primary festive food-factory path; Slice & Dice provides a different optional Farmer's Delight automation role. Other addons are not automatically approved.

All 301 original decisions remain: 183 KEEP, 49 DEPENDENCY, 62 TEST, six REMOVE and one unapplied REPLACE. Publisher sides cover 226 originals; 75 remain unresolved. FTB map/JER trade errors, the rotten-flesh typo, smithing fallbacks and visual errors remain. Alpha.3 also records EMF model limits and an ImmediatelyFast metadata mismatch traced to inherited Immersive Interfaces. No clean-log, benchmark or multiplayer approval. Original matrix below is historical starting evidence, superseded by current inventory/curation and test reports.

## Milestone 2 batch 1 — 0.2.0-alpha.1

At this historical checkpoint the count was **305**: all 301 inherited JARs unchanged plus KubeJS 2001.6.5-build.26, Rhino 2001.2.3-build.10, LootJS 1.20.1-2.13.1 and FTB Chunks 2001.3.6. Each addition is a TEST candidate, with exact source IDs/hashes, raw dependency declarations and proposed installation sides in [additions.json](inventory/additions.json) and [mods.current.json](../mods.current.json). The new lower bounds are satisfied by inspected existing Forge 47.4.6, Architectury 9.2.14, FTB Library 2001.2.12 and Teams 2001.3.1; no runtime resolution is claimed.

The baseline client loaded a disposable snowy world; the user reported inventory/JEI, questbook and save/reload passed. Baseline logs include an AllTheLeaks constructor initialization error and optimizer/worldgen/render mixin conflicts, plus Mowzie model and Amendments/Cataclysm texture-mask errors. They did not prevent the observed load. Actual baseline registrations include Twilight Forest, Otherside and Afterdark; dimension selection remains undecided.

The four additions and authored scripts/quest **have not been runtime tested**. Computer Use was stopped by physical Escape before launch; the [manual checkpoint](M2-FRAMEWORK-CHECKPOINT.md) is required before dependent changes. No inherited mod was curated out, updated or replaced yet. The full per-mod curation/side audit remains outstanding; the original matrix below is retained as the starting evidence.

## Initial inherited audit

2026-11-30. **Observed is not approved.** All 301 installed JARs have filename, SHA-256, CurseForge project/file IDs, metadata SHA-1 checks, source links, embedded mods.toml (where present), JarJar declarations and raw CurseForge dependency records in ../mods.observed.json. Client/server installation flags deliberately remain unknown. The lightweight extractor is not a dependency resolver; nested libraries and Forge version-range semantics still need an exact audit.

| Area | Installed evidence | Direction / concern | Milestone 2 action |
|---|---|---|---|
| Platform | MC 1.20.1, Forge 47.4.6 | Matches initial target; retain | Verify Java 17 client and headless Forge boot |
| Create | 6.0.8 | Suitable audit anchor, not final selection | Resolve every addon and test recipes/contraptions |
| Crafts & Additions | 1.3.3; embedded Create range [6.0.3,) | Range includes baseline | Actual load and automation test |
| Interiors | 0.6.0; Create [6,) | Range includes baseline | Seating/contraption test |
| Create Deco | 2.0.3; bare Create version 6.0.2 in metadata | Do not interpret bare string as an exact pin without Forge semantics; placeholder license text | Upstream file/version/license and runtime review |
| Confectionery | 1.1.0; no declared Create dependency in inspected mods.toml | Metadata alone cannot establish binary compatibility | Test against 6.0.8 and check upstream |
| More Create addons | Steam 'n' Rails, Central Kitchen, Slice & Dice, Connected, New Age, Copycats+, Bells & Whistles, Trading Floor, Enchantment Industry absent | Proposed only; do not batch-install | Compare exact supported Create lines and redundancy |
| Christmas suite | Large overlap with proposed holiday mods | High retention priority | Side, recipe and loot review |
| Winter | Snowy 2.2.1, Snow! Real Magic! 10.6.5, Snow Under Trees 1.4.12, Serene Seasons 9.1.0.2 | Constant snow vs seasonal fertility/date behaviors unresolved | Choose coherent permanent winter rules |
| Cold survival | Cold Sweat absent | Moderate cold still to implement | Small isolated batch; warmth onboarding first |
| Firearms | Just Enough Guns 0.13.2; TaCZ absent | Existing gun ecosystem differs from preference | Compare ecosystems; choose one before arsenal quests |
| Melee / skills | Better Combat, Simply Swords, Combat Roll, Epic Knights and Pufferfish's Skills absent; Default Skill Trees 1.1 and Pufferfish's Attributes present | Default tree data alone does not provide Skills | Audit usefulness and firearm/melee balance |
| Magic | Ars Nouveau family, Iron's Spells and Apotheosis absent | Major optional specialization work remains | Compare performance and overlapping power systems |
| Bosses | Cataclysm 3.16, Mowzie's 1.7.3, Mutant Monsters 8.0.8, Illager Invasion and It Takes a Pillage present | Good breadth; no tested firearm/spell balance | Tier encounters/loot and test multiplayer credit |
| Storage | Sophisticated Backpacks 3.24.15.1445, Storage 1.4.16.1387, Iron Chests | Retain pending balance; AE2, Functional Storage, EnderStorage and Tom's absent | Make advanced convenience optional; avoid redundant systems |
| Travel | Waystones 14.1.17, Skiing, sled content | Train addons still absent | Costs, claims, dimension travel and chunkloading audit |
| Terrain | BWG 1.7.2, Geophilic 3.4.5, Dynamic Trees and TFM Best of All Worlds | Several interacting systems; Tectonic absent | Seed samples, tree integration, biome diversity |
| Structures | YUNG's suite, Additional Structures, Dungeon Crawl, Dungeons and Taverns, Moog's and medieval structures | Density likely needs curation; CTOV/When Dungeons Arise absent | Measure spacing and loot overlap before additions |
| Dimensions | Twilight Forest 4.3.2508 plus Deeper and Darker/Afterdark content; Blue Skies absent | Content exceeds simple initial preference; verify actual dimension registrations | Choose curated set before making worlds disposable/non-disposable |
| Food | Farmer's Delight 1.2.9, Croptopia 3.0.4, farmer bridge 3.2.0, holiday addons, Aquaculture | Strong baseline; several suggested restaurant/food mods absent | Resolve equivalent ingredients and renewable reward loops |
| Building | Macaw's suite, Chipped, Handcrafted, Supplementaries, Refurbished, diagonals, Connected Glass | Broad casual foundation | Check recipes, duplication, visuals and licenses |
| Wildlife / settlements | Alex's Mobs/Caves, Naturalist 5.0pre2, Companions, Critters, MCA 7.6.13 and winter animals | Naturalist prerelease; NPC/pathfinding load needs evidence; MineColonies absent | Profile NPC load before optional settlements |
| Quests | FTB Quests 2001.4.17, Teams 2001.3.1, Library 2001.2.12, XMod Compat 2.1.3, Item Filters | Retain toolkit; inherited calendar is personal playtime | Prototype separate personal/world state first |
| Claims / currency | FTB Chunks, Lightman's Currency and GameStages absent | No approved claims/economy/gating system | Evaluate without conflating team and personal state |
| Scripting | KubeJS, Rhino and LootJS absent | Scaffolding only, no live scripts | Pin compatible files and prove restart persistence APIs |
| Death / multiplayer | Corail Tombstone 9.0.9, voice 2.6.9, Ping Wheel 1.12.0, Lootr | Strong fit; not yet dedicated-server tested | Grave/PvP/claim access and UDP voice tests |
| Optimization | ModernFix, FerriteCore, spark, Embeddium, EntityCulling, ImmediatelyFast, Clumps plus many extra optimizers | Inherited stack is larger than intended conservative foundation; Chunky absent | Profile/remove in isolated reversible batches |
| Broad-range filenames | ImmediatelyFast filename mentions 1.20.4; Fast IP Ping mentions 1.20.4 | Their embedded MC ranges include 1.20.1; filename is not rejection evidence | Still verify real client and server sides |
| AzureLib | Filename says neo, embedded Forge dependency [47.1,) and MC [1.20.1,1.20.2) | Filename alone is insufficient to reject | Upstream file and actual load test |
| Visuals | Oculus 1.8.0, Embeddium 0.3.31, EuphoriaPatcher 1.7.8, EMF/ETF and sound/animation suite | Selected generated shader uses patch 1.7.4 | Test 1.7.8 presets and low-cost fallback before switching |
| Licensing | Third-party assets and inherited narratives remain local | CurseForge distribution flags and embedded license strings are evidence, not blanket permission | Complete source/license/delivery review |

Library/dependency decisions are deferred alongside their owning features; the complete inventory includes them rather than treating every JAR as gameplay content. No JAR was removed or upgraded in this milestone. For candidate names not shown individually above, use the complete brief and exact inventory; absence of a standalone filename does not prove absence of a nested dependency.
