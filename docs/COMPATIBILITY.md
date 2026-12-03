# Compatibility and direction matrix

## Current — 0.6.0-dev experimental candidate

289 JARs since removal batch m10-final-01 (checked on the client 2026-12-02; candidate lock `mods.lock.json`); Minecraft 1.20.1 / Forge 47.4.6 / Java 17. [Status](PROJECT_STATUS.md) and [partial event evidence](testing/longest-night-01.json) supersede historical counts below. No approved release lock. Dedicated/headless/Linux/LXC/multiplayer runtime is deferred (ADR-017).

| Area | Current evidence | Outstanding |
|---|---|---|
| Star Ward/controller | Registration, Story start, two waves, repair/medicine consumption and checkpoint persistence observed | Full Story, resume, failure/retry, rewards and all safety bindings |
| Arena mobs | Vanilla zombie/husk/stray roster; configured captain; unverified Twilight mobs excluded | Projectile/loot/XP/conversion/containment regression; Standard/Hard balance |
| Boss evidence | Positive post-mitigation damage, recent/minimum share logic | Ordinary and multipart live regression; later event cancellation limitation |
| Blue Skies | Pistol 7.0 to 4.1 adjustment measured; Overworld unchanged | Iron's/Ars magic review |
| Create | Press sheets to springs passed | Native powered mixer first, then paper; assembly, food, rail and lens demos |
| Inherited warnings | FTB Chunks map NPE, JER/POI and rendering/recipe warnings persist | No fix or clean-log claim |

## Historical — 0.2.0-alpha.4

**301 active JARs; experimental 256-JAR dedicated selection.** [Server evidence](testing/server-01.json) records real Java 17 startup, clean KubeJS load, generated worlds/dimension chunks and normal save/stop. Linux and two-client behavior are untested. The [new client test](testing/winter-01.json) passed limited lowland warmth recovery, crop growth, guide/JEI and save/reopen checks. Earlier framework/AE2 user passes remain scoped historical evidence.

| Area | Evidence / decision | Remaining check |
|---|---|---|
| Winter | Snowy controls Overworld snow; fixed Serene winter; fertility and tree season penalties off; 104 explicit Cold Sweat biome climates | Lowland campfire/clothes recovery and covered crop growth passed. Extended climate, food/boiler, fruit trees and holiday activities remain open |
| New dependencies | Cold Sweat 2.4.5 Forge 47; Tectonic 3.0.17 requires Lithostitched >=1.4.11; Blue Skies 1.3.31 requires Structure Gel >=2.13.0, existing 2.16.2 fits | Full client and multiplayer gameplay; Tectonic 1.20.1 is an upstream legacy line |
| Worldgen | BWG/Geophilic/Dynamic Trees/Tectonic generated distinct seeds; 29 sparse-scatter overrides; TFM and three overlapping structure layers removed | Wider exploration, measured generation load, settlement attractiveness/resource reachability |
| Dimensions | Twilight Forest/Everbright/Everdawn generated headless chunks; no global winter dimension offset | Portals, return, natural climates, bosses and external weapon scaling |
| FTB map | New full stack: null state in `HeightUtils.skipBlock:31` via `getHeight:69` / `ChunkUpdateTask:106`. Provider/race remains unknown; source confirms `none` is a valid MapMode default, not bad config. Visible minimap off does not stop all workers | Investigate null-state producer / narrowly reviewed guard or upstream fix; no fix claimed. Retain claims provisionally alongside JourneyMap; personal/community state remains separate |
| JER | Installed trace/mixin identity and upstream 1.20.1 call path identify Supplementaries treasure-map/quill code dereferencing null trader before its setting guard | Narrow reviewed patch/upstream version test. Hiding JER tabs happens too late; quill toggle does not safely guard null. No workaround applied or fix claimed |
| Recipes | Four authored repairs + 19 disabled invalid compatibility entries. Rotten flesh preserves seeds + beef with matching key; targeted warning absent in server runs | Actual crafting of new typo repair; empty-template smithing fallbacks remain nonfatal rather than rewritten without understanding their semantics |
| Create/AE2 | User storage/regression pass retained; Confectionery primary, optional slicer/trains provisional. Fresh seed resolves schematicannon; failed initial world retained as local artifact | Prepared machinery demos later; moving contraption and multiplayer tests |
| Rendering | Existing Euphoria 1.7.4 selection vs 1.7.8 patcher, EMF/Mowzie/Amendments/Cataclysm errors and Immersive Interfaces metadata warning remain | Current snowy demo rendered with existing shaders; warnings remain. No clean-log/preset/FPS claim |
| Server sides | Explicit current installation targets; 45 client/optional client-feature omissions, 60 included upstream side labels unresolved; 127 nested copies recorded | Native Linux and two clients; individual features/remote requirements not certified by collective bootstrap |

JER primary paths: [Supplementaries treasure-map mixin](https://github.com/MehVahdJukaar/Supplementaries/blob/master/forge/src/main/java/net/mehvahdjukaar/supplementaries/mixins/forge/TreasureMapForEmeraldsMixin.java), [JER 1.20.1 registration](https://github.com/way2muchnoise/JustEnoughResources/blob/1.20.1/Common/src/main/java/jeresources/jei/JEIConfig.java). FTB sources: [MapMode](https://github.com/FTBTeam/FTB-Chunks/blob/1.20.1/main/common/src/main/java/dev/ftb/mods/ftbchunks/client/map/MapMode.java), [MapTask](https://github.com/FTBTeam/FTB-Chunks/blob/1.20.1/main/common/src/main/java/dev/ftb/mods/ftbchunks/client/map/MapTask.java). These explain the investigated path; branch sources can move and are not a tested binary patch.

## Historical starting evidence

The sections below describe earlier checkpoints and are superseded by the current table, inventories and test reports. Their then-unrun/absent states are not current claims.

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
| Melee / skills | Better Combat, Simply Swords, Epic Knights 10.15, Pufferfish's Skills 0.19.2 and Pufferfish's Attributes 0.8.0 installed; Default Skill Trees quarantined | Epic Knights tin/bronze/silver tiers have no source metal and are removed/hidden (ADR-030); skills client-tested (skills-01) | Live combat balance; dedicated-server skill sync deferred |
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

## Alpha.5 findings (2026-11-30, integrated singleplayer only)

Evidence: [alpha5-01](testing/alpha5-01.json). Multiplayer synchronization, claims and friendly fire are deferred (ADR-017).

| Area | Observation | Disposition |
|---|---|---|
| Dependencies | TaCZ embeds its own libraries; Better Combat needs playerAnimator (≥1) and Cloth Config; Simply Swords 1.70 needs Fzzy Config (needs Kotlin for Forge 4.11–4.99, installed 4.12.0) and client-side Simply Tooltips; Iron's 3.16.4 needs Iron's Lib [2,3), playerAnimator, GeckoLib ≥4.8.2, Curios ≥5.14.1; Ars bundles GeckoLib 4.4.4 and MixinExtras via JarJar (installed GeckoLib 4.8.2 wins) | All satisfied; five clean loads |
| Keybindings | TaCZ R/G/H/Z/V/C/O defaults collided with Iris reload, Iron's (R wheel, V cast), Ars (C, V, X, Z, G), Curios/GuideMe (G), voice chat (V), Cataclysm (X/C/Y/V), Just Zoom (Z) | WinterBound keymap (ADR-021); Z overlap remains |
| It Takes a Pillage | "Replace Iron Golems" turned a summoned iron golem into a hostile Clay Golem that killed test mobs and the player; night pillage sieges enabled | Both disabled |
| TaCZ damage types | `tacz:bullet*` are not `minecraft:is_projectile`; projectile immunities do not apply. Ignis ignored bullet and arrow damage types | Recorded in [combat tiers](COMBAT-TIERS.md); decide after live fights |
| TaCZ input | Guns do not fire while the window lacks focus (automation limit) | Agent limitation only |
| Ars rituals | Overgrowth spreads tall grass and flowers onto grass blocks around the brazier | Demo/tutorial guidance |
| Rhino | Repeated `const` inside loops in KubeJS server scripts throws "redeclaration" | Use helpers/`let` outside loops |
| Config rewrites | Cold Sweat, Serene Seasons, Snowy and others rewrite authored TOML with CRLF and an extra newline each launch | Validator compares normalized text |
| Shaders | Guns, spell projectiles, ritual beams and boss bars rendered with the existing Oculus shader pack; no visual corruption observed in captures | No clean-render certification |

## Follow-up (2026-11-30)

| Area | Observation | Disposition |
|---|---|---|
| FTB Chunks 2001.3.6 | `HeightUtils.skipBlock` NPE on its map worker, caught and logged by `MapTask`; 6 to 42 times per session around joins. 2001.3.8 has identical map classes | No fix available; accepted log noise |
| JER 1.4.0.247 | `VillagersHelper.getPoiBlocks` `Optional.get` on a modded profession without a job-site POI; JEI skips two villager entries | Nonfatal; no newer 1.20.1 JER |
| KubeJS runtime | `Level#getGameTime` is not callable from scripts; `level.time` works | Used by the ledger |
| Wither | The armored phase only rejects arrow entities, so bullets hit even when tagged as projectiles | Bullets stay effective against the Wither |
| Singleplayer identities | The host always loads the level.dat inventory regardless of username | Late-join tests in singleplayer prove ledger keys, not inventories |

## 0.3.0 findings (2026-12-01)

| Area | Observation | Disposition |
|---|---|---|
| FTB Quests 2001.4.17 | Tasks do not progress while dependencies are incomplete, even in flexible mode | Community bars never depend on personal quests (builder check); tutorials keep short chains |
| FTB Quests theme | `kubejs/assets/ftbquests/ftb_quests_theme.txt` overrides merge with defaults after a resource reload | Original theme shipped |
| FTB XMod Compat | `FTBQuestsEvents.completed` passes the quest object and player; custom tasks bind on quest-file load | Used for accomplishments and mirrors |
| Ars Nouveau 4.12.7 | Ritual brazier block entity: `ritualID` plus `context.started=1b` while running | Used by the running-ritual task |
| KubeJS | `JsonIO.write` needs an existing folder; creative detection via `isCreative()` works | Dev dump creates `local/winterbound/` first |

## 0.4.0 framework compatibility update — 2026-12-01

[Evidence](testing/rebuilding-framework-01.json): ledger schema3 contract/full-inventory delivery, contribution routing and normal save/reopen pass in the offline integrated client using Java17/Forge47.4.6 and current310 JARs. Actual item/advancement/entity/dimension/biome/stat registries feed quest validation. Item tags are syntax-only (Rhino cannot access the concrete Java17 stream). Own-brazier placement/activation detection remains unrun; no general compatibility or crash-atomicity claim. Existing inherited warnings/FTB map/JER missing-POI issue remain. All dedicated/Linux/two-client tests deferred. No mod changed in this batch; economy/skills artifacts are staged candidates only.

## Economy pilot compatibility — 2026-12-01

Lightman's Currency1.20.1-2.3.0.6 exact Forge file CF9048567 has mandatory MC[1.20.1,1.20.2)/Forge[47,) only; existing platform satisfies them. MATCH_VERSION and publisher client/server requirements justify both installation sides; dedicated runtime remains deferred. [economy-01](testing/economy-01.json) passes scoped integrated-client GUI/native transfers, finite stock, coin contract/persistence. No new crash/load failure observed; inherited map/JER/recipe warnings persist. Initial API purchase refusal came from an omitted coin-input container, corrected in the fixture and explained in tutorials, not a confirmed incompatibility. Wallet/bank/exchange/sinks and new chapter/lang visual checks remain unrun. No other mod changed in this isolated batch.

## 0.5.0 Echoes of the Star notes (2026-12-01)

- No JAR changes. New KubeJS content registers five original items and uses Create `sandpaper_polishing` and Ars Nouveau `imbuement` recipe types; recipe execution of those two routes is unrun.
- FTB Quests 2001.4.17 `structure` tasks are used for Twilight landmarks and the Gatekeeper house (`#blue_skies:gatekeeper_houses`); visual check of those tasks is open.
- KubeJS 2001.6.5: `event.cancel()` in item/block events throws `EventExit`; any code after it does not run.
- Blue Skies 1.3.31 weakens non-native weapons and tools in its dimensions; interaction with TaCZ bullets and Iron's spell projectiles is unmeasured.
- Twilight Forest uncrafting: WinterBound items added to `banned_uncrafting_ingredients` and `banned_uncraftables`.
