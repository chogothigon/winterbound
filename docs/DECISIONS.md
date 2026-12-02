# Decision log

## ADR-041 — Fragment independence and combat evidence (accepted for testing, 2026-12-01)

Fragment classification follows transitive quest prerequisites, including boss gates. Alchemist gold and End-city access are combat paths; two bounded settlement accomplishments (Master Chef and Shepherd of the North) bring the roster to 30 sources, 16 classified noncombat. Static dependency checks establish an intended route, not runtime completion of every activity. Unique discoveries continue to be recorded after twelve; each extra gives five starting ward integrity, capped at 25. Twelve remain sufficient.

Forge `LivingDamageEvent` replaces attempted-hit credit: positive damage after immunity, armour and absorption, minimum min(20, 5% maximum health), last hit within 60 seconds, eligible player nearby in the same dimension at death. No killing-blow requirement or fallback that credits immune attempted hits. Multipart forwarding and late event cancellation remain runtime concerns; this is post-mitigation evidence, not an atomic health transaction. Forge `ShieldBlockEvent` replaces merely holding a shield. Event-owned enemies give no natural-boss, fragment, firearm-task or skill credit, normal drops or XP.

## ADR-040 — The Longest Night at a registered Star Ward (accepted for client testing, 2026-12-01)

Act V is a voluntary, persistent KubeJS event after Observatory, Winter Guard and twelve fragments. Players build the arena and registered stations; the event places no terrain. Claims cannot be certified here, so a host/operator must explicitly approve isolated Overworld ground. Arrival ground/headroom are validated, including snow over solid ground. Original bounds, arrivals and station positions are recorded; repeated attempts reuse the site. Host-only preparation/start is configurable. One campaign event can run at a time.

Story has five waves, Standard six and Hard seven, with snapshot scaling, active-enemy caps and respites. Vanilla undead and armoured Rime Guards form the active roster; the Frost Herald is a configured stray captain. Twilight wolves/yetis and natural structured bosses are excluded until arena behaviour is verified. Ownership, attempt and checkpoint-generation tags separate event entities from natural mobs. Bounded spatial queries contain active enemies; cleanup discards only owned attempt entities, preventing death credit. Arrows have bounded expiry and block-impact protection. No global time, weather, mob-griefing or winter change.

Medicine, component repairs, meals and lantern maintenance consume real supplies for real bounded benefits; no-op repairs/healing earn no points. Positive combat damage and successful shield-block events support defence without demanding the killing blow. Six participation points qualify for personal recognition; proximity alone does not. Schema-3 entitlements bound medals once ever, Frost Tokens once per difficulty (1/2/3) and a Hard trophy. Shared `longest_night_survived` permanently gives the community lantern, including late joiners, and opens the existing future Act VI identities.

Normal restart or script reload interrupts the current wave. Resume keeps the attempt, difficulty, scale, participant history and completed-wave checkpoint, increments the entity generation and restarts the unfinished wave. Missing/unloaded/obstructed sites, missing enemies and no eligible nearby players fail safely to interruption. Failure preserves the campaign and allows a timed retry; operator abandonment has no refund or reward. Unsupported saved schemas fail closed. Independent inventory/world saves and abrupt physical crashes are not atomic; pending/review entitlements remain conservative. Multiplayer, claims, concurrent actions and physical crash/rollback certification are deferred under ADR-017.

## ADR-039 — Firearms in the skylands (accepted for testing, 2026-12-01)

Measured: Blue Skies 1.3.31 cuts imported melee to about 30% in its dimensions but TaCZ bullets kept about 71%, because only the main damage share is reduced and the armour-piercing share is not, so an Overworld pistol out-damaged native skyland swords and bypassed the dimension's native-gear progression. `kubejs/startup_scripts/35_dimension_rules.js` scales damage from player-fired `tacz:bullet` entities in Everbright and Everdawn by 0.42 (measured result about 42% per shot, close to a native wooden sword). Native weapons, spells, other dimensions and non-player bullets are unaffected; firearms remain usable. Iron's Spells and Ars projectiles were not measured and are unchanged.

## ADR-038 — Selective cross-discipline recipes (accepted for testing, 2026-12-01)

Three alternative routes join expedition finds to other roles, each costing a real expedition: Iron's ice rune from a blank rune with Twilight arctic fur and blue ice, and holy rune with skyland moonstone and a golden apple (both by Ars imbuement, 1000 source); and heated Create mixing of one Hydra fiery blood with two iron into two fiery ingots. Original recipes remain. No broad recipe rewrite.

## ADR-037 — Skill experience behind the eligibility gate (accepted, 2026-12-01)

Pufferfish's data-driven craft, smelt, eat and kill sources ignored WinterBound's production eligibility (Creative, spectator, fake players, developer worlds). All experience is now granted by `40_skills.js` through `global.wbSkillXp` with the same values: meals crafted 4, cooked items smelted 1, meals eaten 3, building items 1, Create parts 2. Warrior experience counts hostile kills only, not by firearms (those go to Gunsmith), min(1 + max health/10, 25), at most 12 per player per chunk per 5 game minutes. Farmer's Delight cooking pots and Create machines still give no crafting experience because no reliable player-attributed event exists; this stays a documented limitation. The Harvest Festival perk was fixed: it called `FoodData.eat(0, x)`, which adds no saturation.

## ADR-036 — Loot pacing for unique weapons (accepted, 2026-12-01)

Simply Swords unique weapons could appear in any non-village chest (weight 0.05, hard pity 75 openings), so first dungeons yielded late-game weapons, especially with Lootr giving every player separate chests. `config/simplyswords/loot.toml` (now authored and tracked) lowers the default unique weight to 0.03, starts soft pity at 50 openings (+0.1), sets hard pity 150, removes uniques from early tables (simple dungeon, mineshaft, shipwrecks, ocean ruins, desert and jungle temples, outposts, igloo, buried treasure, bonus chest) and favours End cities, ancient cities, bastion treasure, stronghold libraries and mansions. Ordinary, rare and runic loot are unchanged; no global loot reduction. Twilight uncrafting may not unmake Frost Tokens, Star Shards, laurels or gifts. Runtime chest sampling is still unrun.

## ADR-035 — Frost Tokens (accepted for testing, 2026-12-01)

`winterbound:frost_token` recognises remarkable optional deeds. Issued only as ledger entitlements keyed by player UUID and token source (`frost:<id>`), so a source pays once per player ever, regardless of quest resets, team changes or repeated events; never from checkmarks, possession quests or repeatable contracts (validated: sources must be activity-evidence quests). Sources: mastery boss participation, the sky survey network, five rituals, the long-haul rail run, ten gifts, plus one token for everyone at the Observatory, Winter Guard and half-way fragment milestones. Uses: Frost Laurel trophy, snow globe, star topper, prismatic lights, a warp stone. No exchange with Hearth Coins in either direction; never needed for survival or the campaign. Amounts stay small while physical payout crash safety is unproven.

## ADR-034 — Star Fragments and boss participation (accepted for testing, 2026-12-01)

`star_fragments` (goal 12, reviewed and kept for 5–10 players) is a `kind: 'fragments'` project with no material routes. 28 stable sources (`frag_*`) each recover one fragment once per world for the first eligible player whose source quest completes, or when a community milestone is reached; 16 need no combat; no dimension, boss, role or player is required (validated: at least twice the goal in sources and noncombat sources alone can reach the goal). Fragments found before the Observatory is established are stored as echoes and applied in discovery order when it opens. Finders receive a Star Shard keepsake entitlement, which carries no campaign credit; physical shards cannot be offered or crafted. Boss credit uses a new participation record: the boss remembers eligible attackers, and each one still within its radius when it dies gains a count; trophies and killing blows are neither required nor sufficient. Ledger state gains an additive `fragments` map inside schema 3.

## ADR-033 — Act IV: Observatory and Winter Guard (accepted for testing, 2026-12-01)

The stable `northern_observatory`, `winter_guard` and `star_fragments` projects become active. The Observatory (600, after `northern_railway_connected`) takes masonry, glass, instruments (hand-ground Star Lens with Create and Ars alternatives), library goods, arcane supplies, other-dimension discoveries and copper coins; new intermediate milestone `northern_observatory_lens_ground` (300) pays Star Charts. The Winter Guard (500, after the Observatory) takes arms and armour, munitions, healing, provisions, warm clothing, fortification stone and coins, with new milestone `winter_guard_mustered` (250); it prepares the Longest Night and introduces no attacks on settlements. Offerings never claim a physical observatory exists; an optional self-guided build quest sits alongside. A new original Night Sky Survey (Star Chart used at night under open sky, once per 512-block region per player) gives non-combat players an astronomy role.

## ADR-032 — Questbook expansion rules and layout validation (accepted, 2026-12-01)

The 0.4.0 questbook grows from 73 to 183 quests in 15 chapters (new Storage & Logistics and Wildlife & Companions chapters under their reserved allocations). New quests are appended with `tools/Add-Quests.mjs`, which allocates unused IDs from `questbook/ids.json`, registers owners in `id-history.json` and never renumbers existing IDs. Tasks prefer evidence the game records (advancements, statistics, items, event-backed custom tasks); self-confirmed builds stay checkmarks with no rewards or credit. The validator now rejects unescaped `&` in FTB text and dependency lines that pass through another quest node. Gift Giver's self-confirmed checkmark task was retired (`5A27C4B18E939108`) and replaced by an event-backed task.

## ADR-031 — Northern Railway and Rebuilding the North chain (accepted for testing, 2026-12-01)

The stable `northern_railway` project and its `northern_railway_connected` milestone become active. Railway requires both `winter_market_raised` and `great_bakery_open` (Market and Bakery stay parallel after the Hearth); the future Northern Observatory now requires `northern_railway_connected` instead of the bakery, so Echoes of the Star begins once the line is connected. Routes: railway parts, station building, crew food (original Railway Crew Ration), lighting, arcane supplies and a capped copper-coin patronage sink; no specialisation is mandatory. A new intermediate milestone `northern_railway_surveyed` (250) pays crew rations; connection (600) pays one train schedule and unlocks a weekly freight contract. Operation (contributions) and observation (the "All Aboard" ride task) are separate quests. Proposed, not implemented: a physical station or route outcome in the world.

## ADR-030 — Epic Knights metal tiers (accepted, 2026-12-01)

Epic Knights 10.15's tin, bronze and silver items need `forge:ingots/tin|bronze|silver`, which nothing in the pack produces (no tin or silver ore). Rather than adding new metals, WinterBound removes those 87 recipes and hides the items in JEI. Steel (blasted iron), iron, gold, diamond, netherite, copper, stone and wood tiers remain. Revisit only if a curated ore mod is added for other reasons.

## ADR-029 — Original Toy Workshop and gift giving (accepted for testing, 2026-12-01)

Christmas manufacturing uses original WinterBound items and textures (drawn as code in `tools/Build-Textures.mjs`): toy parts, clockwork springs, wrapping paper, ribbon, three toys and wrapped gifts. Every item has a manual crafting route; Create offers an optional, slightly more efficient route (saw, press, mixer, mechanical crafter, sequenced assembly). Hand-wrapped gifts store the toy and wrapper. A gift counts as given only when another player unwraps it or the giver hands it to a villager (one per villager per game day); credit lives in world data and feeds the Gift Giver accomplishment through a proof key. Toys and gifts join the Winter Market festive route. Multiplayer unwrapping is a deferred acceptance test.

## ADR-028 — Optional role skills with Pufferfish's Skills (accepted for testing, 2026-12-01)

Install Pufferfish's Skills 0.19.2 (CF9101387, Modrinth SHA verified) and quarantine Default Skill Trees. Seven original trees generated by `tools/Build-Skills.mjs`: Farmer & Chef, Builder, Engineer, Explorer, Warrior, Gunsmith, Magician. Each gains experience only from its own activity: mature-crop harvests (script; immature crops give nothing), meals cooked/eaten, crafting/firing building materials, crafting Create parts, new 128-block regions, hostile kills with chunk limits, firearm kills, rate-limited spell casts. Placing or breaking player blocks never gives experience. Eight small perks per tree (at most about 10% each), implemented with attributes or tags read by KubeJS; free respec through `/winterbound skills reset <tree> confirm`. TaCZ exposes no reload/recoil attributes, so Gunsmith perks are general.

## ADR-027 — Bounded native currency pilot (accepted for testing, 2026-12-01)

Install only Lightman's Currency1.20.1-2.3.0.6 (exact Forge pin, CF9048567, publisher mirrors/hashes verified). Required platform dependencies fit existing MC1.20.1/Forge47.4.6; optional integrations not installed. Keep its own stock/ownership/payment/wallet/bank framework and tenfold main-chain denominations, with original Hearth Coin language overrides. No redundant banking script. Disable material mint/melt/mint construction, passive mob/chest coins, coin-paying villager/piglin trades, seasonal replacement/calendar payouts, interest and LC world structures. No infinite NPC buyback or configured persistent/unlimited-stock vendor. Retain optional Money Mending costs and configure auction submission1 HC/final5% fees as destroyed sinks; actual sink interactions/effective new auction values remain unrun.

Seven schema3 contracts issue modest2–6 copper payouts: five one-game-day contracts totaling at most12 HC, two seven-day contracts totaling10. Missed windows nonpunitive; ordinary crafting/building/food/community never costs coins. No repeating quest coin rewards. Existing pending reward snapshots retain their old definition. Physical save-boundary risk remains, so monetary rewards are explicitly experimental, not absolutely transaction-safe. [Economy evidence](testing/economy-01.json) verifies native singleplayer GUI/API finite transfers, pending coin2/duplicate handling and normal persistence; separate-player ownership/theft/concurrency remain deferred. Payment tutorials explicitly teach moving loose inventory coins into the shop's input container. New market source adds7 meaningful quests and a Field Guide entry,73 total; visual review remains open. Frost Tokens and Star Fragments keep their distinct future roles.


## ADR-026 — Scalable quest IDs and campaign/reward hardening (accepted for testing, 2026-12-01)

Begin 0.4.0-dev Rebuilding the North on the existing development branch; main remains alpha.4. Preserve every existing ID. New chapters receive separate four-digit suffix allocations (quest/task/reward subranges), with owner history and explicit retired IDs/prefixes. A shared validator reads campaign definitions rather than a hardcoded list of three projects, checks mirrors, rewards and dependency graphs, and verifies available registry kinds against actual integrated-client data. Public evidence contains authored references only. Item tags remain syntax-checked because enumeration crosses an inaccessible Java 17 stream in this Rhino build.

Schema 3 unifies low-value contract/milestone entitlements: pending, delivering, delivered or review; reward snapshots and monotonic contract windows prevent ordinary replay. Full inventory defers delivery; unexpected/interrupted insertion is held for operator review, never automatically redelivered. World and inventory save boundaries are still not atomic. Legacy waiting accomplishments without trusted eligibility proof migrate to review. Survival/Adventure real players only, excluding creative/spectator/fake/developer operations; quest reset/team changes cannot repeat stable UUID accomplishment IDs. Future activity adapters must apply the same actor guard and defined activity IDs.

Ambiguous offerings require a project choice before consuming anything. Automatic routing skips capped routes with an explanation; explicit selections never silently redirect. A ritual tutorial may prove observation, while the new mastery task requires activating a brazier placed by that player; only mastery grants its accomplishment. Remove continuous world-radius scans. [Scoped tests](testing/rebuilding-framework-01.json) pass for contract/routing/normal persistence; own-brazier proof still needs a live test. This supersedes earlier first-open-route/direct-contract-reward descriptions. It authorizes a small experimental monetary pilot after this hardening, not a crash-safety or multiplayer claim. CI preserves server tooling but stops routine server-package generation under ADR-017.

## ADR-025 — Generated original questbook, theme and flexible progression (accepted for testing, 2026-12-01)

The production questbook is authored as JSON in `questbook/` and generated into FTB Quests SNBT by `tools/Build-Questbook.mjs`, which validates IDs (central ranges in `questbook/ids.json`, never regenerated), dependencies, cycles, registry items, layout overlap and scope rules. The tool runs as part of `tools/validate.mjs`. Shapes carry meaning: personal = rounded square, optional = circle, community = diamond (ledger mirror, no quest rewards), mastery = hexagon. Quests prefer task types that prove use (advancements such as Create's pressing and mixing, Farmer's Delight's cutting board, Snowy Spirit's sled ride, and event-backed custom tasks) over item possession. Unverifiable goals (buildings, blocking, gifts) are explicit self-guided checkmarks. The inherited presentation test and the workshop sample chapter are retired to `questbook/archive`. An original theme (pine, parchment, brass, cranberry) ships via `kubejs/assets/ftbquests/ftb_quests_theme.txt`. Progression mode is flexible, and community bars never depend on personal quests because FTB Quests pauses tasks behind incomplete dependencies.

Economy and skills: Lightman's Currency and Pufferfish's Skills stay as plans for 0.3.x ([ECONOMY-PLAN.md](ECONOMY-PLAN.md), [SKILLS-PLAN.md](SKILLS-PLAN.md)). Valuable repeatable rewards wait for multiplayer reward durability; the inherited `default_skill_trees` data is inert and should be replaced, not activated.

## ADR-024 — Hardened ledger rules and data-driven campaign (accepted for testing, 2026-12-01)

Campaign content (acts, projects, routes, milestones, accomplishments, activities, contracts, questbook task IDs) moves to `25_campaign_definitions.js` as `global.WB_CAMPAIGN`; `30_progression_ledger.js` holds only reusable logic. Contributions consume at most what the goal and the player's daily route cap allow, clamp totals at the goal, and refuse creative, spectator and fake players and rapid repeats. Rewards stay pending until inventory space exists. Personal accomplishments credit once per player per stable ID, and community activities once per server-wide ID. Schema 2 migrates v1 data in place. Atomic inventory/ledger transactions are not claimed; the residual save-boundary risk is documented and rewards stay low-value. Boxes are interchangeable worldwide. The full rules are in PROGRESSION-PROTOTYPE.md.

## ADR-023 — KubeJS community ledger for the progression slice (accepted for testing, 2026-11-30)

Personal progress stays in FTB Quests with solo player teams. Shared community state lives in one JSON ledger in KubeJS persistent data (`winterbound_campaign`), written only by server commands in `kubejs/server_scripts/30_progression_ledger.js`: projects with alternative contribution routes and per-player daily caps, per-UUID entitlements (`pending` to `delivered` in one tick, reconciled on login), and per-UUID contract windows from persistent game time. An unreadable ledger is never overwritten. No helper mod is needed so far. Remaining before quests rely on it: FTB Quests custom-task display, a protected contribution block instead of a command, crash-window and simultaneous-contribution tests, and the deferred multiplayer acceptance list.

Amendment 2026-12-01: projects run in campaign order (`requires` a previous milestone); an item goes to the first open project that accepts it. Every operation is appended to a bounded audit log inside the ledger. Personal specialisation chapters rely on FTB Quests' per-identity solo teams; no extra state is needed for them. The crash window was tested: ledger and inventories are saved and reverted together, so consumption without credit or double rewards were not observed.

Keymap amendment: Just Zoom moves to C and Ars Nouveau's book to Alt+K (or sneak-use), so Z belongs only to TaCZ attachments; Sophisticated Backpacks inventory interaction moves to Ctrl+C. TaCZ bullet damage types are added to `minecraft:is_projectile` for consistency with vanilla ranged rules; the Wither's armored phase still accepts bullets because it only rejects arrow entities.

## ADR-022 — Offline development client and probe harness (accepted, 2026-11-30)

No desktop Computer Use tool was available, so the agent launches the same instance offline with `tools/dev/Launch-DevClient.mjs` (Forge 47.4.6 from the local CurseForge Install folder, read-only, no launcher credentials) and drives it with background window messages and window captures (`tools/dev/GameInput.ps1`). `kubejs/server_scripts/90_dev_probe.js` logs `[WB-PROBE]` damage lines only in worlds with the `wb_dev` scoreboard objective created by the demo functions; it is excluded from release overrides. Limits: guns do not fire without window focus, timing can drop keystrokes, and the offline launch is not a CurseForge UI test. Evidence recorded this way is labelled as such.

## ADR-021 — Controls, settlement safety and first integration recipes (accepted for testing, 2026-11-30)

Ship one WinterBound control scheme (`config/winterbound/keymap.json` → Default Options keybindings): TaCZ keeps R/G/H/Z while a gun is held; Iron's casts on V with its wheel on X; Ars opens its book on C and its radial on Y; voice chat menu, Cataclysm armor abilities, Supplementaries quiver and Alex's Caves ability move to Alt combinations; Iris reload, Curios, developer tools and duplicate selectors are unbound. Z still overlaps TaCZ attachments and Just Zoom.

Settlement safety: TaCZ explosive ammunition and bullets no longer destroy or ignite blocks; It Takes a Pillage no longer replaces village iron golems with hostile Clay Golems and has no night sieges; Iron's ice spider patrols are off. TaCZ server damage multiplier is a provisional 0.6 for new worlds. Integration: gunsmith table and all 70 default-pack gun recipes gain Create tiers (iron sheets; precision mechanism; sturdy sheets for heavy weapons); mages can make a precision mechanism in the enchanting apparatus and engineers can mix Source Gems, so neither specialization is mandatory; duplicate candy canes, gingerbread men, eggnog and chocolate bars share tags. Ordinary food, decoration and basic tools are unchanged. No endgame gates.

## ADR-020 — Ars Nouveau first, Iron's Spells as tested candidate (accepted for testing, 2026-11-30)

Install Ars Nouveau 4.12.7 as the primary utility-magic specialization (rituals, source, creature automation, spell crafting) and Iron's Spells 'n Spellbooks 3.16.4 with required Iron's Lib 2.4.0 as the combat/support complement. Both load together with TaCZ and Better Combat. Iron's structures are winter-relevant (ice spider den, impaled icebreaker); their density and loot remain under review, and Iron's stays TEST. Ars Creo, Ars Elemental and other addons are not installed until a specific purpose is shown; no shared-mana bridges.

## ADR-019 — Better Combat melee baseline with Simply Swords and Epic Knights (accepted for testing, 2026-11-30)

Better Combat 1.9.0 (with playerAnimator 1.0.2-rc1) is the melee baseline. Simply Swords 1.70.2 (requiring Fzzy Config 0.7.7 and client-only Simply Tooltips 0.1.5) adds weapon variety with conservative default loot; Epic Knights 10.15 adds medieval armor, heraldic shields and two-handers useful to builders as well as fighters. Combat Roll is deferred: its 2024 beta for 1.20.1 adds another key and dodge balance without a current need. Epic Fight and other competing overhauls are not installed.

## ADR-018 — TaCZ replaces Just Enough Guns (accepted for testing, 2026-11-30)

Quarantine Just Enough Guns 0.13.2 and its configuration/gun data; install TaCZ 1.2.0-hotfix with its default gun pack only. JEG's gunner patrols, durability/jamming and second workbench chain conflict with relaxed settlements; no retained mod required `jeg`. Framework and GeckoLib remain for other dependents. Better Enchanted Books still carries inert JEG book models. Additional gun packs are evaluated only for distinct progression value. Firearms stay optional: no survival or community task requires them.

## ADR-017 — Client-first development; dedicated-server testing deferred (accepted, 2026-11-30)

The user changed the development workflow for 0.2.0-alpha.5 onward: finish an enjoyable, comprehensive modpack before dedicated-server work. Dedicated-server runtime tests, Proxmox/LXC staging and per-batch experimental server rebuilds are deferred until gameplay, progression, quests, community systems and presentation are substantially complete. Gameplay evidence comes from the local CurseForge client and disposable singleplayer worlds.

Consequences: keep pinning versions, dependencies and installation sides and avoid mods that cannot support the eventual 5–10 player server. Preserve `server/` tooling and the alpha.4 headless evidence unchanged for the later phase; the alpha.4 experimental manifest is a historical selection, not the current one. Record server and multiplayer checks as **deferred** (not failed, not passed) and never let them block a milestone. Implement multi-player behaviour (claims, shared projects, team rewards) as designed and list its acceptance test for the server phase. Integrated singleplayer tests prove only singleplayer behaviour. Supersedes the multiplayer-baseline gating in earlier roadmap text; does not relax the release gate in TESTING.md.

## ADR-016 — Experimental server evidence and curated exploration (accepted for testing, 2026-11-30)

Stage a reproducible native Forge server early, using exact hosted artifact URLs/hashes and only reviewed authored overrides. Separate integrated-client distribution, dedicated selection and nullable remote-client necessity. Publisher evidence, feature-purpose review and collective headless bootstrap justify an experimental 256-JAR selection; 60 unverified upstream-side labels remain explicit rather than being relabelled as certified. Unknown evidence still prevents release approval. Record recursive embedded bytes and let the actual Forge resolver supply scoped runtime evidence. Native Ubuntu/systemd and two-client tests are required before multiplayer claims.

Retain YUNG's primary dungeon suite and bounded distinct structures; remove Dungeon Crawl's duplicate large spawner mazes and the redundant medieval Nether/End layers. Keep Moog's dimension structures and reduce 29 common Additional Structures spacings by 1.5×. Multiple generated seeds support biome/terrain diversity, not universal structure density or performance. Select Twilight Forest plus Blue Skies' two dimensions; boss/equipment balance remains open. Quarantine inherited quests rather than migrate disposable progress. Keep the original workshop chapter while a new visual/progression prototype is designed.

The winter Field Guide and demo are practical onboarding candidates. No temperature-comfort pass follows from configuration values, grace immunity or an empty headless world. The subsequent limited player test verifies lowland recovery/crops/persistence; preserve extended acceptance checks and the security-dialog manual boundary. Combat/magic/economy recommendations remain proposals for separate post-winter batches.

## ADR-015 — Winter World candidate (accepted for testing, 2026-11-30)

Use one permanent-snow authority: existing Snowy, restricted to the Overworld, plus Snow! Real Magic! for coverage and Snow Under Trees for canopy coverage. Do not add Permafrosted: its newly published experimental 1.0.0 overlaps those responsibilities without demonstrated benefit here. Add Cold Sweat 2.4.5 for a separately tunable exposure system: slow temperature change, a substantial starting grace period, accessible wool/leather protection and ordinary fires, useful heated homes, and restrained cold penalties. Do not overwrite the natural climate of other dimensions with the Overworld winter rule.

Keep Serene Seasons as a fixed winter aesthetic/compatibility clock, disable seasonal crop infertility and Dynamic Trees' seasonal growth/fruit penalties, and make Snowy Spirit holiday behavior available all year. Give Cold Sweat explicit winter temperatures rather than stacking its default seasonal offset on top. Distinguish ordinary lowland winter from optional high/cold expeditions. Configuration and runtime measurements must substantiate these targets; this ADR is not a playtest pass.

Test Tectonic 3.0.17 with exact required Lithostitched 1.4.11 alongside BWG/Geophilic/Dynamic Trees. It supplies terrain shape while BWG supplies biome identity; inspect multiple generated seeds before finalizing density. Intended dimension roster: Twilight Forest plus Blue Skies' Everbright and Everdawn (three additional dimensions). Remove the two overlapping deep-dark dimensions, Deeper and Darker/Afterdark, and the disconnected TFM equipment bundle. Aether remains a good alternative, deferred to keep the roster bounded. Rewrite/remove inherited references rather than migrating disposable quest/world progress. No combat/magic/economy ecosystem is installed in this stage.

## ADR-014 — Redesign freedom and practical acceptance (accepted, 2026-11-30)

The user confirmed Chronicles was only a base and there are no important worlds. Rework inherited systems freely when justified by WinterBound's goals. Legacy save/quest continuity is not a current constraint. Existing local recovery archives remain available; waive routine new full-instance snapshots while worlds are disposable. Source history, artifact provenance, workspace boundaries and private-data protections still apply. Revisit backup needs when persistent progress exists. This supersedes ADR-002's blanket backup requirement for the current development phase.

Use already-installed Confectionery 1.1.0 as the primary festive chocolate/candy factory path. Slice & Dice 3.6.0 automates a different task: Farmer's Delight cutting/cooking. Retain it provisionally as an optional integration, with usability unverified rather than marking it broken or pretending Confectionery provides the same automation. Retain Steam 'n' Rails provisionally for optional community transport; operating/assembly acceptance is unconfirmed. No JAR removal is implied by the user's comparison question.

The user reports the other engineering checkpoint tests passed, including AE2 storage/save-reload and food/workshop regressions. Slicing was not completed; interpret "same with the trains" conservatively as no verified train-operation pass. These are user reports, not new agent observations or dedicated-server evidence. Before another test request for unfamiliar machinery, prepare a working example with concise expected outcomes. Optional slicing/train acceptance does not block unrelated gameplay batches; this narrows ADR-013's overly broad gate. Full release certification still requires relevant compatibility and multiplayer tests.

## ADR-013 — Small engineering/storage foundation (accepted, 2026-11-30)

Add AE2 15.4.12 with required GuideME 20.1.15, Slice & Dice 3.6.0 and the Create-6 Steam 'n' Rails 1.7.3 Forge release. Their embedded mandatory ranges include Forge 47.4.6, Minecraft 1.20.1, Create 6.0.8 and existing Kotlin for Forge 4.12.0. Pin exact publisher hashes and CurseForge IDs; no inherited upgrade or broad addon installation. Digital storage is optional endgame convenience; food automation and community transport have equal design value. Leave default progression untouched until the vertical slice.

The remaining Create candidates require separate evaluation. Connected and Copycats metadata was researched but neither is installed. Central Kitchen/Enchantment Industry/New Age and decorative/trading addons are not implicitly approved. Require functional AE2 persistence, slicing and train tests before dependent gameplay additions. Client publisher labels and dependency ranges do not certify a headless server.

## ADR-001 — Live-instance repository (accepted, 2026-11-30)

Keep CurseForge's runtime layout and local metadata intact. Git tracks authored source and sanitized observations. A root allowlist plus explicit config exceptions prevents personal/runtime/generated files entering an initial commit. Inherited configs and quest narratives remain private until reviewed or replaced. Consequence: a clone is not yet playable by itself; the approved lock and reviewed overrides must close that gap in milestone 2.

## ADR-002 — Recovery before cleanup (accepted)

Use a verified full local ZIP plus per-file SHA-256 manifest outside Git, then narrow quarantine with original paths/hashes. A Git commit alone cannot recover ignored JARs, worlds or original assets. No permanent deletion in milestone 1. This is same-disk recovery, not off-machine disaster protection; external backup destination changes need authorization.

## ADR-003 — Preserve observed platform (accepted)

Retain MC 1.20.1, Forge 47.4.6, Java 17 target and Create 6.0.8 as audit anchors. Both original profile and export agree on MC/Forge, so changing them during foundation work adds avoidable compatibility work. Actual Java and Forge execution still need testing. Version changes require documented addon, runtime and world-save reasoning.

## ADR-004 — Observation separate from release approval (accepted)

mods.observed.json records installed bytes and available metadata. It is not mods.lock.json. Unknown installation sides are null/unreviewed, not guessed. Embedded dependency side means where that dependency applies, not where the owning mod can be installed. Raw dependency ranges, nested-library declarations and CF relationship records are retained for a later resolver. Never mark runtimeTested without a real test.

## ADR-005 — Personal and community state (proposed)

Use FTB Quests for individual specialization while a separate world-authoritative campaign ledger stores communal state and UUID-keyed reward entitlements. Singleton personal teams are a possible constraint; shared claims and permissions must be evaluated before adopting that constraint. Research adapters/separate progression mods before custom Java. A single global FTB party is rejected as the architecture because it conflates personal completion with shared state. No production implementation until the acceptance prototype passes.

## ADR-006 — Currency representation (deferred)

Compare KubeJS items with Lightman's Currency for ordinary trade. Physical quest tokens may be suitable for cosmetics and trade, but authoritative milestone/reward state must not depend on possession alone. Decide sources, sinks, caps, alternative delivery roles, ledger durability and exploit tests before minting currencies or repeatable contracts.

## ADR-007 — Packaging and rights (proposed)

One approved artifact lock and an explicit authored override allowlist generate client and server outputs. Client CurseForge exports reference hosted files by project/file ID; server installation resolves permitted files and verifies hashes. Do not bundle inherited packs/music/quests or JARs by default. Preserve original export/profile as local provenance, and generate new WinterBound metadata in build output. Native Linux systemd deployment is the target; no Docker layer.

## ADR-008 — Narrow branding cleanup (accepted)

Quarantine the inherited external sponsor menu layout and two explicitly obsolete generated shader folders. Expected temporary menu fallback is vanilla; verify in launcher. Retain questbook title/narrative, icons and selected shader until their replacements can be tested coherently. No large visual redesign in foundation work.

## ADR-009 — Repository state and milestone handoff (accepted, 2026-11-30)

Treat repository files as the authoritative project state across conversations. Maintain docs/PROJECT_STATUS.md as a self-contained current snapshot, updated at every meaningful development milestone with phase/version, completed work, mod selection/changes, decisions, known issues, client/server test evidence, outstanding work/blockers, next steps and implementation references. Maintain the changelog, roadmap and decision log alongside it; retain their distinct history, planning and rationale roles.

Commit meaningful work in logical batches with appropriate validation and documentation. At this decision's adoption, chogothigon/winterbound was private; visibility is superseded by ADR-010 below. Standing user authorization permits routine verified milestone pushes, subject to branch protections and without force-pushing. A different destination requires authorization. Record publication blockers honestly. Remote reviewers must distinguish observed artifacts, approved choices, proposals, static checks and runtime tests without chat history.

## ADR-010 — Public source publication (accepted, 2026-11-30)

The user intentionally made https://github.com/chogothigon/winterbound public for independent design review and authorized reviewed source pushes there. The GitHub connector confirmed public visibility and default branch main during milestone 2. Update current instructions accordingly; keep recovery archives, worlds, credentials, server/player information, personal settings, logs and unlicensed third-party content private and excluded. Review every staged public push; do not change repository visibility or destination independently.

## ADR-011 — Small framework batch and runtime gate (accepted, 2026-11-30)

Retain the 301 inherited JARs while adding only pinned KubeJS, Rhino, LootJS and FTB Chunks for the first batch. Use an original valueless sample, conservative iron-tag recipe edit, deterministic sample loot and one rewardless quest to test the integration surface before larger gameplay changes. Installed dependency lower bounds are satisfied by the inspected existing Forge/Architectury/FTB versions; actual compatibility remains pending runtime tests. No production economy or independent progression is implied.

Keep mods.observed.json as original evidence; refresh mods.current.json from current bytes and the exact additions registry. The instance validator must permit explicitly documented logs/worlds/caches/personal metadata to change during runtime tests, while continuing to verify the original archive, unchanged immutable inherited files, current artifact pins and authored override hashes. Broadly ignoring every config change is not permitted. After physical Escape stopped Computer Use, stop desktop automation and dependent gameplay changes at the manual framework-test checkpoint; label the source commit experimental/static-validated rather than runtime-tested.

## ADR-012 — Initial curation and conservative stability batch (accepted, 2026-11-30)

After user framework smoke-test passes and clean script-load evidence, assign an initial design decision to all 301 inherited JARs. Preserve valuable casual content; do not equate KEEP with fully tested release approval. Use official exact-hash publisher metadata for side candidates, retaining unresolved cases as explicit server-packaging blockers. Only public-inventory hashes were queried; publish the normalized evidence so the curation report regenerates without private caches.

Quarantine six additional optimizer/policy layers with no required retained owner: AllTheLeaks (observed constructor failure), BadOptimizations (Citadel redirect overlap), Recipe Essentials (ModernFix overlap), Fast Async World Save and Smooth Chunk (extra save paths), and Limited Chunkloading (cleanup policy during claims/force-load tests). Preserve normal Forge saving and the conservative core. Do not attribute measured performance improvement, corruption or FTB map exceptions to those mods without evidence. TFM's planned replacement remains unapplied until quest/content migration.

Repair three food integrations using installed item namespaces/tags; disable only 19 unusable compatibility recipes, not their owning mods or valid recipes. Apply original functional data overrides and keep an exact recipe-ID register. Test this batch before new gameplay systems. FTB Chunks map exceptions and JER villager-wrapper errors remain independent open issues.
