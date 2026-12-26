# Changelog

## Unreleased: the Commission desk did not open (2026-12-26, static-validated)

- **The desk opens again (not yet replayed):** in 0.10.0-beta.2 the server script `30_progression_ledger.js` called
  `event.cancel()` before opening the menu. In KubeJS 6 that call ends the handler, so a right-click on the desk showed
  nothing. The menu now opens first and the cancel comes last. The server needs this file; updating clients alone does
  not help. Details: [docs/testing/BETA2-PLAYTEST-FINDINGS.md](docs/testing/BETA2-PLAYTEST-FINDINGS.md).

## Unreleased: buckets blocked by the Commission desk client script (2026-12-26, static-validated)

- **Buckets work on blocks again (not yet replayed):** in 0.10.0-beta.2, `kubejs/client_scripts/53_commission_desk.js`
  cancelled right-clicks on every block on the client, not only on the Commission desk, so a bucket could not be placed
  or filled against a block. Client scripts load before the desk block is registered, and KubeJS then drops the block
  filter. The handler now checks the block ID itself. Details and retest:
  [docs/testing/BETA2-PLAYTEST-FINDINGS.md](docs/testing/BETA2-PLAYTEST-FINDINGS.md).

## 0.10.0-beta.2 (2026-12-24, private Beta)

Built for the owner's CurseForge upload; mod selection unchanged from beta.1 (289 JARs). Release record with the player
changelog and what is still unplayed: [docs/releases/0.10.0-beta.2.md](docs/releases/0.10.0-beta.2.md). It contains the
three sections below (Commission desk, Shards of the Fallen Star, Star Ward arena).

- **Star Ward survey seen working in game** (owner's session of 2026-12-20, 17:20 local, read from the logs of the
  test profile): Standard arena APPROVED, 95 % suitable, 94 % reachable, 8 of 8 directions; all scripts load with 0 errors.
- **Host commands:** the same log shows KubeJS resolves `server.isDedicated()` (and not `isDedicatedServer()`), so the
  host checks need no change. The version announcement in `07_pack_version.js` relied on the other spelling and would
  never have shown on a dedicated server; it now uses `isDedicated()`.

## 0.10.0-beta.2: Northern Commission playtest fixes (2026-12-20, static-validated)

Owner playtest of the beta.2 candidate, 2026-12-20. Not yet replayed; not published. Findings and retest:
[docs/testing/BETA2-PLAYTEST-FINDINGS.md](docs/testing/BETA2-PLAYTEST-FINDINGS.md).

- **Stone "vanishing" at the desk:** the desk right-click was cancelled only on the server, so the client predicted a
  placement and shrank its own copy of the stack (nothing was really taken). A new client script
  (`kubejs/client_scripts/53_commission_desk.js`) applies the same rule as the server, both hands are cancelled, and
  the server resends the inventory after a cancelled click and after every delivery.
- **Sneak to place:** sneaking with a placeable block now places it against the desk. Sneaking with anything else
  still shows the project list.
- **Confirmation only:** items leave only through [Confirm delivery] after a fresh preview. The desk's one-click
  fallback and `/winterbound contribute` no longer take anything; contracts now preview what they take and pay and
  need `/winterbound contract <id> confirm`. Projects, rewards, deliveries and the ledger format are unchanged.
- **Readability:** Commission menu, project pages, previews, contracts, collection and refusals rewritten: gold
  headings, white text, gray labels, no dark gray, short lines, one colour per kind of action (green confirm, aqua
  open or back, gold collect, red cancel), and every refusal says what to do and that nothing was taken.
- Quest text for contracts mentions the confirm step. Test-Commission gains 8 scenarios (14).

## 0.10.0-beta.2: Shards of the Fallen Star rework (2026-12-20, static-validated)

Owner feedback of 2026-12-20: the chapter had only a few quests, and half of the Star Fragment deeds could not be worked
out, even with `/winterbound fragments`. Not yet played; not published. Playtest:
[docs/testing/SHARDS-PLAYTEST.md](docs/testing/SHARDS-PLAYTEST.md).

- **One circle per shard:** the chapter now shows all 31 fragment sources as circles in six rows (community and
  research, crafts and kindness, exploring the North, Twilight Forest, Skylands, legendary hunts), peaceful deeds
  first. Each circle says what to do, the steps before it, whether it is a fight, and has a gold link that opens the
  quest that actually recovers the shard. A circle fills for everyone once anyone recovers that shard (echoes too), and
  has no prerequisites, so progress shows from the first day. The seven existing quests keep their IDs and rewards
  and were re-laid out; the introduction now explains the rows. Source: `questbook/specs/101-shards-rework.mjs`.
- **`/winterbound fragments`:** grouped like the chapter, with a count of deeds left and how many need no fighting;
  each missing deed gets a one-line how-to and the chapter and quest that recover it. `/winterbound fragments missing`
  lists only what is left.
- **Operator commands (permission 2):** `/winterbound fragments grant <source|all> [player]` records a shard through
  the normal path (echo before the Observatory, keepsake for the named finder, milestones, chapter circles). Source
  names may omit `frag_`. It does not complete the deed's own quest; `/ftbquests change_progress` still does that.
- **Data and checks:** every fragment source now carries `how` and `where` text (`25_campaign_definitions.js`); the
  validator requires exactly one tracker per source and that `where` matches the real chapter and quest title. New
  world-wide task `winterbound_shard_<source>` in `35_quest_tasks.js`. Test-Progression gains two scenarios (42).

## 0.10.0-beta.2: Star Ward arena (2026-12-20, survey seen in game, siege static-validated)

Owner spec of 2026-12-20 after Beta reports of sites with zero arrival points (ADR-067). First owner run found a survey fault (fixed, see below); not
published. Design and settings: [docs/balance/star-ward-arena.md](docs/balance/star-ward-arena.md). Playtest:
[docs/testing/STAR-WARD-ARENA-PLAYTEST.md](docs/testing/STAR-WARD-ARENA-PLAYTEST.md).

- **Fix after owner playtest 1:** every survey stopped at once with a Rhino "ambiguous method" error on
  `FluidState.is(TagKey)`. Tags are now compared by registry id (survey and siege dig checks), one unreadable block
  no longer stops a survey, and a stopped survey explains itself in plain words. Snowy ground and frozen lakes are
  covered by new binding tests. Findings: [STAR-WARD-ARENA-PLAYTEST.md](docs/testing/STAR-WARD-ARENA-PLAYTEST.md).
- **Fix after owner playtest 2:** surveys stopped near 80 % because KubeJS's Rhino has no `Math.PI`, so every
  column's direction was NaN. A literal constant replaces it (arena, `site show`, Christmas Reborn ceremony ring); a new
  source check forbids `Math` constants, and `tools/Test-RhinoArena.mjs` runs the arena logic in the pack's own Rhino.
- **Arena:** the Star Ward now has a build radius for the fortress and stations and an arrival ring beyond it:
  Compact 16/32, Standard 24/48 (default), Grand 32/64. The size is chosen per site and stored with it.
- **Site survey:** placing a core surveys every block column of the arrival ring over a few seconds (snow layers,
  ice, slopes, trees, water, lava and other hazards, headroom, unloaded chunks) and reports suitable terrain,
  reachable spawn area, valid directions and APPROVED, REJECTED or INCOMPLETE with reasons. One bad spot never rejects
  a site. A host confirms an approved site.
- **Routes:** one reverse search from the fortress line finds every arrival position a walking monster can lead to
  the fortress from (drops of up to 3 blocks, steps of 1, swimming).
- **Approval and siege separated:** walls, trenches and towers inside the build radius never undo an approval.
  Preparing a night re-reads the arrival ring for the terrain as it is now; the walkable-path rule, dig tiers,
  protected blocks and explosion limits are unchanged.
- **Random arrivals:** monsters arrive at random surveyed places across the ring, checked again right before each
  arrival, spread out and never next to a player; early waves come from one or two sides, the last from all around.
  No ground: a rescan, then a pause; never inside the fort.
- **Several proposals at once:** each placed core is its own proposal with its own survey and size; one confirmed site
  and one shared night per world (per-team nights are an open owner decision).
- **Commands:** `/winterbound night site [survey|arena <size>|confirm|show|release|debug]`; `debug` shows survey
  timings, counts, rejection reasons, sectors and spawn statistics.
- **Performance:** surveys run on the server thread under a shared 2 ms per tick budget, never every tick and never
  per spawn; at most four at once; chunks are never loaded for a survey.
- **Saves:** existing worlds upgrade in place (night state schema 2). Confirmed beta.1 sites stay confirmed as
  Standard arenas and are surveyed when the next night is prepared; quest progress and the campaign are untouched.
- **Texts:** Star Ward tooltip; quests in *The Coming Storm*, *A Fortress in the Snow*, *The Final Preparations*, *The Longest
  Night* and the Field Guide; wiki guide with the survey report, sizes and commands.
- **Tests:** new `tools/Test-StarWardArena.mjs` (28 scenarios: synthetic terrain plus world-binding regressions); `Test-LongestNight` 32.

## 0.10.0-beta.1 (2026-12-06, private Beta, Batch G)

First private multiplayer Beta candidate (ADR-066). Gameplay content is unchanged from rc4. Release record:
[docs/releases/0.10.0-beta.1.md](docs/releases/0.10.0-beta.1.md).

- **Version marker**: `config/winterbound/pack.json`; on a dedicated server each player is told the server's pack version at login (`kubejs/server_scripts/07_pack_version.js`), and the MOTD names it.
- **Install sides**: the 12 JARs updated since their last review are recorded for their exact bytes (11 both sides, SimplyTooltips client only); the lock has 246 server artifacts, 6 open issues. Provisional until the dedicated boot and a client join.
- **Server package**: `server/Build-Server.mjs` builds `dist/WinterBound-<version>-server.zip` from the lock (no third-party JARs; dependency closure checked; developer probes, shaders and client settings excluded; source commit and lock hash recorded) plus a client/server artifact comparison list. Replaces the alpha.4 experimental builder.
- **Installer and host tools**: `server/install.py` (`preflight`, `stage`, `verify`; content-addressed download cache; restricted JARs from a local folder with exact hashes) and `server/wbctl` (bootstrap, preflight, install, accept-eula, activate, rollback, backup, restore, restore-test). systemd service, console socket and nightly backup timer. Operator guide `server/README.md`.
- **Distribution**: `docs/CURSEFORGE.md` (direct ZIP now; Unlisted CurseForge project later, uploaded by the owner), `tools/Compare-CurseForgeExport.mjs`, draft project description.
- **Testing guides**: `docs/testing/BETA1-TWO-PLAYER.md` (two-player and siege safety), `docs/testing/BETA-GROUP-PLAYTEST.md`.
- **Wiki**: *Joining the private Beta*, a player changelog, updated known issues.
- Client export builder now shares `tools/lib/zip.mjs` with the server builder (rc4 still rebuilds byte-identically).

## 0.10.0-dev rc4 (2026-12-04)

Export `dist/WinterBound-0.10.0-dev-rc4.zip`, SHA-256 `2e4d496c2c7258425d4fb22517672b618295e8357b457181d9a4c7518e681821` ([rc4-01](docs/testing/rc4-01.json)). **Static-validated**; not yet played. It includes the rc3 owner playtest fixes below.

- **Questbook navigation:** thirteen chapter groups instead of five: six story acts of four chapters each, then *Homesteading*, *Industry and Commerce*, *Steel and Sorcery*, *Expeditions*, *Christmas Traditions*, *Beyond the Star* and the *Field Guide*. Click a group name to fold it. No quest, task or reward ID changed, so existing worlds keep their progress.
- **Chapter links:** the last quest of each story chapter has a gold link to the next chapter; story quests link to the crafts that teach the same machines (Engineering, trains, Magic, Arms and Armour, Firearms, the Toy Workshop) and the crafts link back.
- **Siege safety:** a Longest Night creeper still blows holes in walls inside the arena, but no longer destroys chests, machines, the Star Ward or its stations, or anything outside the arena.
- **Text fixes:** *Arms and Armour* pointed to a chapter that no longer exists; the Field Guide and *The First Workshop* named the old groups.
- **Wiki:** the questbook section follows the acts and the three craft groups; links between chapter pages; party progression explained; shift-click linings; boiler and hearth compared; known issues listed.
- **Tests:** questbook group and link validation (Test-Questbook 44), delivery save and reload between trips (Test-Commission 6), explosion boundaries (Test-LongestNight 31).
- **Owner tests:** [RC4-OWNER-PLAYTEST.md](docs/testing/RC4-OWNER-PLAYTEST.md) in a copied rc3 world; cheat labs for deliveries, the interrupted trip, the siege and evoker vexes in [RC4-LAB.md](docs/testing/RC4-LAB.md).
- **Lock:** 18 open issues classified in [LOCK-ISSUES.md](docs/LOCK-ISSUES.md); still unapproved.

## 0.10.0-dev rc3 owner playtest fixes (2026-12-04, unreleased)

From the owner's play of the rc3 import ([owner-playtest-03](docs/testing/owner-playtest-03.json)) and the agent's reading of that profile's logs. Skis in JEI and the questbook, *Heat for the Whole House* and *Light on Powder Snow* passed. The changes below are **static-validated**; no new export was built.

- **Commission desk script fault fixed**: sneaking and using the desk (the all-projects status list) threw a Rhino "redeclaration of var state" error. Two more spots had the same fault (a player's first sighting by the ledger, a refused contract) and would have thrown for the second new player and the second refusal. `tools/validate.mjs` now rejects any `const` inside a nested block (ADR-064).
- **Lined for the Long Night** completes when any armour you carry or wear has a lining, however you took it from the sewing table (shift-click no longer skips it). Same task ID.
- **Boiler at full strength**: Cold Sweat boiler warmth 5 -> 10, equal to the hearth, so a lit boiler keeps a closed home warm through the early nights. Campfires are unchanged and fall behind as the winter deepens.
- **Team play answered**: party members share FTB Quests progress and each claims every reward, later joiners included; recorded as a deferred two-client test.
- **Known issue (deferred)**: the thermometer display is still wrong; low priority for the beta, cause not yet identified.
- Logs from the rc3 profile: all KubeJS scripts load with 0 errors; the Last Hearth took 4,000 points in six large offers with no daily limit and its 16-stack shipment was collected in one trip.

## 0.10.0-dev rc3, owner playtest corrections and community expansion (2026-12-04)

Response to the owner's play of rc2 ([owner-playtest-02](docs/testing/owner-playtest-02.json), owner-reported). Everything below is **static-validated** ([rc3-01](docs/testing/rc3-01.json)); no client was run for RC3. The early game is unchanged.

- **HUD overlap fixed at the source** (ADR-062): the number covering the thermometer was Inventory HUD+'s inventory icon count. An authored `config/inventoryhud-client.toml` keeps the mod defaults but moves the inventory icon and arrow counter one row up (Y 20 to 88).
- **Skis, sleds and snowboards in JEI**: JEI listed only bare entries that match no recipe. A KubeJS client script hides them and lists the nine wood variants; R and U work in JEI and the questbook. No recipe added.
- **Manual boiler**: Automatic Boiler off; the boiler runs while powered by redstone (a lever). *Heat for the Whole House* needs a lit boiler and lists the boiler and smokestack as optional entries you can press R on without carrying them. Wiki boiler page rewritten.
- **Fewer vanilla advancements**: 33 possession checks became item tasks with their IDs kept (*Carols by the Fire* no longer completes from a copper ingot); *Fishing Through the Ice* takes any raw fish. The 91 remaining advancement IDs are listed with reasons in [docs/audit/advancement-tasks.md](docs/audit/advancement-tasks.md). *Light on Powder Snow* explains real powder snow and leather boots.
- **Honest narrative**: the Chronicle no longer claims an existing hall, a register beneath broken stairs or villagers with story dialogue. You choose where the new hall stands (new reward: *Commission Register, page 1*); *Faces in the Snow* teaches the real MCA interactions.
- **No daily contribution allowance** (ADR-063): give as much as you like; route shares still bound each project. **Bulk offer**: *Preview all identical stacks* gives every identical stack in the main inventory, never armour, the off hand, variants or backpack contents.
- **Bigger community goals** (Standard): Last Hearth 4,000, Winter Market 6,000, Great Bakery 6,500, Northern Railway 12,000, Northern Observatory 12,000, Winter Guard 14,000, Santa's Workshop 18,000, Christmas Festival 18,000 EP; profiles scale as before. Finished projects stay finished.
- **Large construction deliveries**: themed shipments worth 53-59% of each goal (Last Hearth: 256 spruce logs, 512 stone bricks, 32 lanterns, 8 campfires, 128 glass panes). Fixed when the project finishes, collected into chests and barrels around a desk in as many trips as needed, journalled per trip, never handed to the player. New `tools/Test-Commission.mjs`.
- **Wiki**: generated *Community projects* page (goals per profile, kinds of help, milestones, shipments per profile, gifts, collection); boiler, skiing, recipes, powder snow, story and community pages updated; strict build passes.
- **Release candidate rc3** (static; not yet imported): candidate lock 290 artifacts, 246 overrides, 18 open issues, not approved. `dist/WinterBound-0.10.0-dev-rc3.zip`, SHA-256 `fecb3bb08d9ce8d946ae602cf10663d10940f542aa91346aec423d2a2043994c`, reproducible. rc2 and rc1 kept. Owner test plan: [RC3-OWNER-PLAYTEST.md](docs/testing/RC3-OWNER-PLAYTEST.md).

## 0.10.0-dev rc2, The Deepening Winter (2026-12-03)

Response to the first owner playtest ([owner-playtest-01](docs/testing/owner-playtest-01.json)): launch to menu 5 min, world to spawn 3, shelter 5, cooked meal 5, winter clothing 25, iron 25, *The First Winter* 40, permanent home 60. The owner found the pacing solid; nothing below slows it. Runtime evidence in [rc2-01](docs/testing/rc2-01.json) (singleplayer, agent-observed) unless marked static.

- **The Deepening Winter** (runtime-tested): an Overworld-only Cold Sweat world-temperature modifier driven by active play time, +4 C at the start to -12 C after 40 hours, smoothed; 3 C relief after the Northern Star; host-configurable in `config/winterbound/deepening-winter.json`; journal messages at 3, 6, 12, 20, 30 and 40 h; `/winterbound climate`. Existing worlds start at 6 h. Two Rhino faults found in the client and fixed (the offset was silently 0; the unit conversion was 7% short).
- **Shelter bonus** (runtime-tested): +3 C for a player under a roof with walls on all four sides, so a closed lowland cabin with a campfire is a dependable recovery point; an open campfire stays temporary relief. Measured campfire, cabin, taiga and mountain results are in the evidence file.
- **Boiler** (runtime-tested): Automatic Boiler on. It heats (Warmth IV) and burns fuel only while a player in its area is colder than their comfortable range, which is why it looked idle in the first playtest. *Heat for the Whole House* is now a custom task (indoors, within 16 blocks of a boiler you placed, smokestack on top, fuel inside) and completed in the client; quest text has a troubleshooting note.
- **Insulation** (static, values measured): rabbit hide now insulates against cold (1) and heat (0.5); Field Guide V2 explains air versus body temperature, grace, insulation and the sewing table; veterans receive the revised guide once (a plain book, nothing farmable).
- **Skis** (partly runtime-tested): ski icon on *Glide Over Snow*; native recipes exist for every wood and JEI R shows them; the task accepts any wood. Controls text made generic; riding is a second-playtest step.
- **JEI keys** corrected everywhere: R shows recipes, U shows uses.
- **Recipe access audit**: `tools/Audit-QuestRecipeAccess.mjs` classifies all 610 quest tasks (recipe, variant, found or traded, advancement, custom) and flags any item without a recipe or a stated source. The last nine (TaCZ firearms and ammunition, four Twilight trophies, Frostfall, two Longest Night keepsakes) now say where they come from; 0 flagged. Report: [docs/QUEST-RECIPE-ACCESS.md](docs/QUEST-RECIPE-ACCESS.md).
- **Wiki**: new pages on staying warm (temperature, insulation, campfire, sewing table), the boiler with troubleshooting, the Deepening Winter, skiing and finding recipes. Strict MkDocs build passes.
- HUD overlap between the thermometer and the backpack number was **not reproduced** at GUI scales 2 and 3; no offset changed. The second playtest asks for a screenshot.
- Client export rc2 (static; not yet imported): `dist/WinterBound-0.10.0-dev-rc2.zip`, SHA-256 `54454e323927d413896c964ff9199b8eefefd9d1da0a29330372298c48e81a62`, reproducible. rc1 is kept unchanged.

## 0.10.0-dev, final client acceptance and rc1 (2026-12-02)

Runtime-tested in singleplayer unless stated; evidence in [final-acceptance-01](docs/testing/final-acceptance-01.json).

- Removal batch m10-final-01 applied and checked on the device: 289 JARs, clean script load, fresh registry evidence.
- Introductory armour quests accept any single piece (checked piece by piece).
- Northern Commission accepted end to end on the Small profile, including the Winter Market, construction delivery, interrupted-collection recovery, scale change and reload. Fixed: project pages repeated example names; holding an item only finished projects take listed them all as locked.
- Questbook: the Ammunition and Attachment Bench icons in *Firearms* rendered as missing textures (TaCZ needs a BlockId tag); the *Celebrate the Festival* dependency line crossed the whole chapter. Both fixed.
- Pause-menu Tips box narrowed from 35% to 25% of the screen so it clears the hearts at GUI scale 3.
- New `tools/Build-ReleaseLock.mjs` writes the candidate lock `mods.lock.json` (290 artifacts, 242 overrides, 18 open issues; not approved). `Build-ClientExport` refuses to build when the inventory differs from the lock.
- Client export rc1 built (static; not yet imported): SHA-256 `2c22e1ce347fd18787895a1bd3c4298d157b87adbf4341387e0e71aa40b7ec8b`.
- Wiki: deploy and clone defaults now use the development branch (main has no wiki); native Nginx instructions added; strict MkDocs build passes. Not deployed.
- Developer input harness: extended keys and mouse wheel.

## 0.10.0-dev, final design batch (2026-12-03)

Owner brief: final design, optimisation and release preparation. Everything below is **static-validated** (questbook, campaign and logic tests); nothing here has been seen in the client yet.

- **The whole Northern Chronicle is written:** 42 chapters and 514 quests. The story group now runs as 24 chapters: Act I (4), Act II (4: *A Forgotten Settlement*, *Lighting the Hearth*, *Neighbours in the Snow*, *A Town Worth Saving*), Act III (4: *The Winter Market*, *The Great Bakery*, *An Age of Industry*, *The Forgotten Railway*), Act IV (4: *The Silent Observatory*, *Beyond the Mountains*, *Shards of the Fallen Star*, *Preparing the Winter Guard*), Act V (4: *The Coming Storm*, *A Fortress in the Snow*, *The Final Preparations*, *The Longest Night*), Act VI (4: *The Forgotten Workshop*, *Gifts for the North*, *The Christmas Festival*, *The Northern Star*), then the optional *Beyond the Star*. 109 new quests; 45 existing quests moved into their act chapters with their IDs, tasks and rewards unchanged. Tobias Fenn's letters, Marta Brightloaf's recipe cards, the market charter, Corwin Hale's journal and the Clerk's register entries are written books given as rewards.
- **The Cold Sweat hearth moved from Act I to Act III.** It needs nether brick and soul sand. *A Home in the Snow* now needs the boiler and smokestack; the hearth is *A Hearth for the Hall* in *An Age of Industry*. Heating now runs campfire, boiler and smokestack, fur-lined clothes, then the hearth.
- **A proper Nether expedition** opens Act III in *An Age of Industry*: packing (any gold armour piece), obsidian, the portal, nether brick, soul sand, quartz, a blaze rod, the blaze burner, the mixer and basin, brass and the first precision mechanism. Visiting the Nether, finding a fortress and bartering with piglins are optional circles; the main path asks only for tradeable items, so nobody has to go.
- **Recipe prerequisite audit:** new `tools/Audit-Recipes.mjs` walks 27,349 recipes, item tags and loot tables from the JARs and flags any early quest that transitively needs Nether, End, diamond or rare materials. It found the hearth and the market stall (a trading core needs a comparator, which needs quartz). Report: [docs/audit/recipe-prerequisites.md](docs/audit/recipe-prerequisites.md). Early chapters now have no unexplained flags.
- **Construction deliveries and personal gifts for all eight material projects**, 30-32% of each goal's value, once per world, scaled by campaign size (Market purse, Marta's first loaf, a conductor's pocket watch, Corwin's spyglass, a Winter Guard hood, a wrapped toy, an ornament set). A new test checks every project's share, item values and gift size.
- **Northern Commission hardening:** a preview records every term it showed and goes stale if any changes; confirm and collect recheck that you stand at a desk that still exists; supplies go only into a plain chest, trapped chest or barrel; every stack is simulated into its own empty slot before anything moves; a collection is journalled first, and an interrupted one waits for the host to confirm or reissue it instead of being given twice. Settlement contracts have their own clickable page, so no contract needs typing. The error message no longer claims nothing was taken when that is not known.
- Static registry scan (`tools/Scan-StaticRegistry.mjs`) lets the questbook check new item, advancement and biome references between client dumps; the check says when it relied on it.
- Fixed a garbled description in *A Delivery for the Bakery*.
- **Mod audit of every JAR** (`tools/Audit-Mods.mjs`): one row per JAR with version, mod IDs, purpose, install side, mandatory dependencies both ways, quest/KubeJS/config references, recipe, loot and worldgen counts read from the JARs, profiling notes and a final decision. Report: [docs/audit/mod-audit.md](docs/audit/mod-audit.md) and `.csv`; decisions and reasons in [docs/inventory/final-decisions.json](docs/inventory/final-decisions.json). 268 keep, 7 configure, 14 investigate; no kept JAR depends on a removed one.
- **Removal batch m10-final-01 (22 JARs, recorded, not yet applied on the device):** Iron Chests, Traveler's Compass, Epic Power Bracelets, Exclusive Weapons and Super Ore Block (EW-Forge, SOB-Forge), More Bows and Arrows, Better Pickaxe Trims (3x3 mining, ore glow and double drops bypass progression), Trim Effects, Peaceful Hunger, Longer Following Time, Time on Display, Weapon Master, ItemPhysic, Just Enough Resources and JE Archaeology, the three Mob Drops Recipes packs, More Useful Copper, and the orphan libraries AzureLib Neo, BlockUI and libIPN. JARs go to `.winterbound/quarantine/m10-final-01/`, never deleted; each needs a fresh-world boot before the batch is marked passed. The rotten-flesh recipe repair and the Weapon Master keybind went with them.

## 0.10.0-dev — The Northern Chronicle (in progress, 2026-12-02)

Owner brief: a deeper story, much more personal progression, and community projects that give something physical back. ADR-058. Plan for all six acts: [Northern Chronicle outline](design/NORTHERN-CHRONICLE.md). This first batch is the vertical slice; everything is **static-validated** and not yet seen in the client.

- **Act I is four chapters:** *The First Winter* (plus *Fuel for the Night*), *A Place to Call Home* (stone walls, glass, a door, storage, heating; closes with *A Home in the Snow*), *Living off the Land* (vegetables, berries, wool, a pen, breeding, ice fishing, the smoker, hot bowls, a waterskin; closes with *A Full Larder*) and *The First Workshop* (the old *Settling In* chapter: iron tools, armour, shield, bucket, anvil, blast furnace, insulated clothes; closes with the first page of the Warden's journal). Every *Settling In* quest kept its ID.
- **Act II slice:** *A Forgotten Settlement* (the old road, villagers, a first trade, the Commission desk, the first delivery and the Warden's second page) and *Lighting the Hearth* (bread, timber and lanterns for the fire, your share, the hall building objective and a seating challenge, the shared supplies, the Ember gift, and the Warden's last page).
- **The Northern Commission:** the Hearth Offering Box (same block and recipe) is now the Northern Commission desk. Right-click with an empty hand for a clickable menu of projects; each project page shows why it matters, what it takes with example values, how much more of each kind it can use, your daily allowance, and what it gives back. Right-click while holding something to preview exactly what would be taken and for how many points, then confirm. Sneak-click still lists everything.
- **Construction delivery:** a finished Last Hearth releases *Hearth hall supplies* once per world (16 spruce logs, 48 stone bricks, 6 lanterns, 2 campfires, 8 glass panes at Standard; 34% of the goal's value; scaled by campaign size). A helper or the host collects it into a chest placed against a Commission desk.
- **Personal gift:** everyone who gave 24+ points to the Last Hearth gets the *Ember of the Last Hearth* (a named lantern) and 4 hot cocoa, once. Players who arrive after it was lit earn it by giving 24 points to any project. Gifts wait through full inventories and offline time.
- **Armour objectives accept any single piece:** *Dressed for Snow* (any leather piece), *Knightmetal* and *Arctic Fur* use `winterbound:armor/<tier>` tags; task IDs unchanged.
- Journals are real written books given as rewards: three pages of Warden Ilse Marrow's journal so far.
- Shaders now work on the very first launch: the default is the plain Complementary Reimagined pack. Euphoria Patcher builds its patched copy only after Oculus has already started, so pointing at the patched copy left shaders off until the second launch. The patched pack is still there to pick under Video Settings > Shader Packs.

## 0.9.1-dev — The Player Experience (in progress, 2026-12-02)

Feature freeze continues. ADR-054 to ADR-057. 311 JARs; 368 quests in 23 chapters (12 new since 0.8.0, mostly early-game steps in the first two chapters).

- **Static-validated:** every quest rewritten by hand in a plain, game-tutorial voice. The Why/Do/Expected template is gone. See [QUESTBOOK-STYLE](docs/QUESTBOOK-STYLE.md).
- Chapters are grouped as the Northern Chronicle, Professions, Expeditions, Christmas and Field Guide, without "Your Craft:" or "Expedition:" prefixes.
- The first hour follows arrival, tools, shelter and fire, food and clothes, a covered garden, then iron, storage and a heated homestead. The 20-minute playtime quest is gone; hot cocoa now follows the cooking pot.
- Every profession and Exploring the North have five stages (Introduction to Mastery) with one large milestone each. Engineering teaches a belt-fed iron sheet press, a chocolate line, a scheduled train and factory gauges.
- Quests that only proved you owned something now ask for the activity or an honest self-check. Advancement descriptions were checked against the mods (Field Trip is 5,000 blocks; Order Up needs a seated clerk).
- Legendary Hunts are all open from the start: beating a boss out of order now counts.
- Clearer client defaults: no FPS counter over the HUD, no operator buttons in the inventory sidebar, GUI scale 3, and the welcome book points to L, U/R, W and K.
- New [progression journey review](design/PROGRESSION-JOURNEY.md) and [reference review](design/REFERENCE-REVIEW.md); before screenshots in `docs/testing/ui-091/before/`.
- Loading-screen tips now name The First Winter and the new professions.
- **Owner playtest fixes (static-validated, 2026-12-02):** the crafting table, stone pickaxe and torches are one quest (*Tools for the Snow*); *A Bed for the Night* says you must sleep at night; glow lights moved to Settling In after Iron (they need amethyst); the coat quest says wool is the safe route and leather is at your own risk; the campfire supper takes any four cooked meat.
- New players get 30 minutes of cold immunity; a death in that time gives the rest back, and every later respawn gives five minutes. Each new player finds four sheep nearby after their first minute, and cold biomes spawn more sheep.
- Firearms quest icons show a real gun, ammunition and sight instead of blank items.
- The export now lists Complementary Reimagined r5.6.1, and shaders (Complementary + Euphoria Patches) are on by default.
- **The Longest Night is now a siege (static-validated, ADR-057):** a 48-block arena to fortify, up to eight arrival points, rushers that go for the ward, monsters that break walls from Standard up (the damage stays), creepers that blow holes and spiders that climb. Players can build any time; a walkable path to the ward must stay open. New Nightmare (8 waves) and Legendary (10 waves) difficulties with their own questbook mastery quests. See [Longest Night siege](docs/balance/longest-night-siege.md).
- **Runtime-tested (partial, 2026-12-02):** the 0.9.1 export imports fresh, loads with 0 script errors, and reaches a new survival world; after screenshots at GUI scales 2, 3 and 4 in `docs/testing/ui-091/after/` ([playtest-091](docs/testing/playtest-091.json)). The timed first hour and the engineering, casual and adventure paths have not been played yet.

## 0.9.0-dev — Progression, Difficulty and Balance (in progress, 2026-12-02)

Feature freeze continues. ADR-049 to ADR-053.

- **Static-validated:** community contributions now count effort points by item (a log is worth four planks; a precision mechanism forty cogwheel-grade parts). See [contribution values](docs/balance/contribution-values.md).
- Each kind of help can supply only part of a project, so every project needs a mix and no mod is mandatory.
- Community goals rescaled (Standard total 29,000 points); the questbook shows project progress as a percentage.
- New host command `/winterbound scale <solo|small|standard|large>` sets the campaign size; changing it never erases progress or repeats rewards.
- **Static-validated:** the Longest Night now scales smoothly from one to ten players (more enemies, a bigger field and a tougher Herald, all fixed when the night is prepared). At half health the Frost Herald calls a small escort once. Hard's spare-fragment bonus is capped at +15. See [Longest Night scaling](docs/balance/longest-night-scaling.md).
- **Static-validated:** short contracts reopen every three game days (about an hour), and contract pay is capped at 18 Hearth Coins per player per seven game days. Refusals now say which limit applied.
- **Static-validated:** firearm kills now share the warrior's anti-farming limit; spell casts give experience at most every 10 seconds and 150 per game day; farmer and engineer reach perks are +0.25 blocks. See [skills review](docs/balance/skills.md).
- **Static-validated:** the Wither's armoured phase now turns away bullets as well as arrows. See [engineering and firearms audit](docs/balance/engineering-and-firearms.md).
- MCA villager AI chat is off by default (it sent chat to an outside service); see the host guide to turn it back on.
- New players choose only winter starts (anywhere, a snowy village or a taiga village) on the MCA destiny screen.
- **Experimental:** `tools/Build-ClientExport.mjs` builds a reproducible CurseForge client ZIP. It asks CurseForge for 8 GB of memory, because the 4 GB default runs out of memory while loading, and it ships FancyMenu settings so new installs skip FancyMenu's welcome screen. A fresh import reached a new world ([export-01](docs/testing/export-01.json)).
- New balance model `tools/Simulate-Campaign.mjs` ([results](docs/balance/campaign-simulation.md)); [Star Fragments review](docs/balance/star-fragments.md).
- Railway crews no longer accept plain bread; a seventeenth noncombat star-fragment source (three hidden worlds).

## 0.8.0-dev — The Christmas Edition (in progress, 2026-12-02)

Feature freeze. ADR-045/046/047. 311 JARs and 356 quests / 23 chapters unchanged.

- **Runtime-tested (2026-12-01, singleplayer client via Computer Use):** The Longest Night Story acceptance ([longest-night-02](docs/testing/longest-night-02.json)) and Act VI, advent and holiday checks ([christmas-reborn-02](docs/testing/christmas-reborn-02.json)).
- **Act VI opened:** `actGates.christmas_reborn` is now `'open'`; Christmas Reborn still starts only after the Longest Night is survived. The operator preview command remains for any future gated act.
- Fixed: the advent calendar ignored `config/winterbound/advent.json` timezones (every zone was refused and replaced by America/Denver).
- Fixed: festive basket messages showed raw tag names ("any winterbound:gingerbread men").
- **Runtime-checked (2026-12-02):** original title screen. A new `winterbound_title` resource pack (ordered above ChristmasPack) carries the wordmark, Christmas Edition ribbon, a code-drawn snowy-valley panorama and 40 original splash lines; the Blue Skies panorama is turned off; loading screens show only WinterBound tips. ChristmasPack's in-game textures are kept (ADR-048).

- Fixes: projectile-impact snowball scoring; advent configuration validation; celebration/ceremony stop safely when their marker vanishes; Secret Santa reconciliation for offline givers; integrated-world host check.
- Original branding drawn in code: title wordmark, Christmas Edition ribbon, star-and-pine emblem, snowy village loading background; eleven original loading tips.
- Controls: questbook on L, skills on K, conflicts with backpacks and shader toggles removed; new [controls reference](docs/CONTROLS.md) and [host guide](docs/HOST-GUIDE.md).
- Retired the Milestone 2 workshop smoke-test item, recipe and snow-block loot from production.
- Player-facing quest wording cleaned of remaining internal terms.
- New [release-readiness checklist](docs/RELEASE-READINESS.md) and [presentation notes](docs/PRESENTATION.md) with an audio-rights review and proposed client presets.

## 0.7.0-dev — Christmas Reborn (static-validated, in progress, 2026-12-02)

[Brief](design/CHRISTMAS-REBORN-BRIEF.md), ADR-042/043/044. 311 JARs unchanged. **The Longest Night live acceptance is still outstanding**: Computer Use was not available in this session, so Act VI ships behind a preview gate.

- Act VI: Santa's Workshop (nine routes, tooled and restored milestones), Christmas Festival preparation (eight routes), a host-started celebration at a confirmed festival square, and the Northern Star ceremony at the Star Ward. Peaceful, once-per-world records, keyed personal keepsakes, cosmetic replays.
- Holidays: original advent calendar (24 doors, configurable timezone, catch-up, keyed per season), Secret Santa exchanges, snowball rounds, building competitions and festive food baskets.
- Twelve original items and blocks with code-drawn textures: Wooden Rocking Horse, Festive and Enchanted Ornaments, Gift Hamper, Festival Star, Advent Calendar, Workshop Plaque, Northern Star Topper, Festival Ribbon, Northern Star Keepsake, Snowball Cup, Builder's Rosette.
- Questbook: 46 new quests in three chapters (Christmas Reborn, Christmas Traditions, Beyond the Star): 356 quests / 23 chapters. Stable IDs preserved.
- `tools/Test-ChristmasReborn.mjs`: 16 logic scenarios (chain and gate, single recorded events, advent dates and timezone boundaries, Secret Santa pairing/membership, competitions).
- Fixed a Rhino redeclaration in the Longest Night definitions check that made the committed 0.6.0 definitions report as invalid at runtime.
- Presentation brief for the following milestone: [design/PRESENTATION-BRIEF.md](design/PRESENTATION-BRIEF.md).

## 0.6.0-dev — The Longest Night (experimental candidate, 2026-12-01)

[Brief](design/LONGEST-NIGHT-BRIEF.md), [partial client evidence](docs/testing/longest-night-01.json), ADR-040/041. 311 JARs unchanged. **Full Story acceptance is outstanding.**

- Persistent voluntary Act V event, registered isolated Star Ward, useful consumed-supply stations, Story/Standard/Hard configurations, wave checkpoints, failure/retry and bounded commemorative entitlements.
- Vanilla undead arena roster and Frost Herald captain; unverified Twilight arena mobs excluded. Ownership/generation containment, discard cleanup, arrow/conversion/drop/XP protections and event farming exclusions implemented; safety runtime acceptance remains open.
- 310 original quests / 20 chapters, including 23 Longest Night quests; original keepsake textures and a support-only victory objective. Stable IDs retained; any difficulty counts for personal Dawn.
- Thirty bounded fragments, sixteen classified noncombat using transitive quest gates; two settlement sources; modest capped extra-fragment ward bonus. Natural boss credit now requires positive recent post-mitigation damage and a minimum share; ordinary/multipart regression remains unrun.
- Limited client checks passed registration/start, first two waves, real repair/medicine consumption and normal restart preserving checkpoint two. Computer Use remained stopped after an unintentional Escape; full victory, rewards, complete safety and remaining stations are unrun. No dedicated/multiplayer tests.
- Version corrected from stale 0.4.0-dev, registry/overrides refreshed, 23 event logic scenarios and CI checks added; Christmas Reborn remains a proposal. New developer fixtures stay private.

## 0.5.0-dev — Echoes of the Star (in progress, 2026-12-01)

[Brief](design/ECHOES-OF-THE-STAR-BRIEF.md). No JAR changes (311). Evidence: [echoes-01](docs/testing/echoes-01.json).

- **Act IV community campaign** (ADR-033/034): Northern Observatory (7 routes, milestones at 300 and 600), Winter Guard (7 routes, milestones at 250 and 500) and Star Fragments (28 bounded sources, goal 12, 16 noncombat). Echoes found before the Observatory are kept; `/winterbound fragments` shows who found what.
- **Boss participation** credit for 27 bosses across Twilight Forest, Blue Skies, Cataclysm, Mowzie's, Iron's Spells and vanilla; replaces the Naga killing-blow task (retired `5A27C4B18E93E102`) and adds participation to the Lich and Alpha Yeti quests.
- **Frost Tokens** (ADR-035): once-per-player ledger entitlements for remarkable deeds; spent on the Frost Laurel and small keepsakes; no Hearth Coin exchange.
- **Original items**: Hand-Ground Star Lens (hand, Create sandpaper, Ars imbuement), Blank Star Chart and the Night Sky Survey, Frost Token, Star Shard Keepsake, Frost Laurel.
- **Questbook**: 279 quests in 19 chapters (+96). New chapters *Expedition: The Twilight Forest* (21), *Expedition: Everbright and Everdawn* (15), *Legendary Hunts* (14), *Collections of the North* (9); First Expeditions extended with Overworld, caves, Nether and End (13); Act IV quests (10); expert objectives in eight craft chapters (14). New task kinds: structure, boss participation, sky surveys, rail journeys, counted gifts/rituals/shield blocks/firearm kills, project contribution, fragment finder.
- **Fixes**: train rides now need 48 blocks of real travel (600 for the Long Haul Express); empty or invalid gifts unwrap to paper only and cannot be gifted to villagers; unwrapping never drops items; Ready for the Road needs a recorded shield block; skill experience now respects production eligibility and the Harvest Festival perk works (ADR-037); KubeJS 6 `event.cancel()` ordering bug avoided in new handlers.
- **Loot**: Simply Swords uniques paced toward late structures (ADR-036); Twilight uncrafting cannot unmake tokens, shards, laurels or gifts.
- **Docs**: [Combat roster](docs/COMBAT-TIERS.md) rewritten from installed progression data; [Longest Night design](design/LONGEST-NIGHT-DESIGN.md) proposal.
- **Follow-up**: cross-discipline recipes (ice and holy runes from expedition finds, Hydra-blood fiery ingots by heated mixing; ADR-038); distinct Blue Skies boss icons; sky-arena, kit, live-aim, Everbright nerf-range and Create toy-line fixtures; a partial live Naga melee encounter recorded.
- **Skyland firearms** (ADR-039): player bullets in Everbright/Everdawn scaled to match Blue Skies' native-gear rule (measured 71% -> 42% of Overworld damage). Live pistol Naga fight and Create press route recorded.
- **Tools**: validator rules for fragment/token evidence, boss tags and structure tasks; 27 questbook fixtures, 23 progression scenarios plus 47 ledger assertions; disposable fixtures `m5_act4_*`, `m5_boss_probe`, `m5_live_naga`; `/wbdev seedcampaign` and a `wb_probe` logging flag that does not block progress.

## 0.4.0-dev — Rebuilding the North (in progress, 2026-12-01)

First batch: scalable quest IDs preserving all existing IDs, explicit ownership/retirement, campaign-driven mirror/graph/registry validation and obsolete-output checks. Schema 3 routes ambiguous/capped contributions explicitly and unifies contract/milestone pending rewards with eligibility, snapshots, replay guards and interrupted-delivery review holds. Ritual observation and own-brazier mastery now have distinct criteria; 65 quests in 12 chapters. Added progression/validator fixtures and reusable disposable client probes; CI no longer routinely rebuilds server packages. Actual integrated-client contract/routing/normal save-reopen evidence passes within its recorded scope; mastery detector and physical crash windows remain unrun. Economy, skills and substantial content expansion are still outstanding. No JAR changes in this batch; no dedicated or multiplayer runtime tests.

### Skills, toys, railway and questbook expansion — 2026-12-01

- Installed Pufferfish's Skills 0.19.2 and quarantined Default Skill Trees (311 JARs). Seven original optional role trees with activity-specific experience, small perks and free respec ([skills-01](docs/testing/skills-01.json), ADR-028).
- Original Toy Workshop: toy parts, springs, paper, ribbon, Nutcracker Soldier, Wind-up Toy Train, Plush Bear and wrapped gifts with manual and Create routes, real gift-giving credit (ADR-029).
- Northern Railway community project with five routes, a coin patronage sink, two milestones and a weekly freight contract; Observatory now follows the railway (ADR-031).
- Questbook: 183 quests in 15 chapters, including new Storage & Logistics and Wildlife & Companions chapters; Gift Giver now event-backed; new shield-block, train-ride and contract tasks; layout and formatting validation (ADR-032).
- Economy: at most two daily contracts per player per game day; copper coins offered to projects are destroyed as a sink.
- Ritual detector uses world game time and session-local throttling; placed-brazier ownership moved to world data and is removed when a brazier is broken.
- Epic Knights tin/bronze/silver tiers removed and hidden (no source metals; ADR-030).

### Economy pilot batch — 2026-12-01

Pinned Lightman's Currency1.20.1-2.3.0.6 as the only added JAR (311 candidates). Restricted mint/melt/loot/villager/interest/calendar sources, original Hearth Coin names, seven capped daily/weekly game-time contracts and optional native currency sinks. Native finite-stock player-owned stall demonstrated through the actual GUI and API, with buying/selling/refusal and normal save/reopen evidence. Coin2 pending delivery/replay passed. Added7 original market quests plus1 payment tutorial (73 total/13 chapters), registry/ID validated; visual/lang/wallet/bank/exchange/auction/repair checks remain open. Dedicated/multiplayer runtime deferred. See economy-01 and ADR-027.

## 0.3.0-dev — 2026-12-01 — The Last Hearth (in progress)

- Hardened the community ledger and split campaign content into `25_campaign_definitions.js`, covering six acts, the Great Bakery, future project definitions, personal accomplishments and community activities (ADR-024). 33/33 self-tests; partial acceptance, creative refusal and full-inventory pending rewards verified in game.
- Original questbook: 64 quests in 12 chapters across the five navigation groups, generated from `questbook/` by `tools/Build-Questbook.mjs`. Validation is part of `tools/validate.mjs`. Added event-backed tasks (first offering, running ritual, firearm practice), an original theme and flexible progression (ADR-025). Retired the presentation test and workshop sample chapters.
- Economy (Hearth Coins with Lightman's Currency) and optional skills (Pufferfish's Skills) are documented as plans. Added a deferred multiplayer acceptance list.

## Unreleased — progression slice (toward 0.3.0)

- Added the KubeJS community ledger prototype: Last Hearth project with three contribution routes and daily caps, one-time milestone entitlements with late-join catch-up, a capped daily contract, `/winterbound` commands and 15 self-tests. Passed in singleplayer including save/restart ([progression-01](docs/testing/progression-01.json)).
- Controls: Just Zoom on C, Ars book on Alt+K, backpack interaction on Ctrl+C; Z is now TaCZ attachments only. TaCZ bullets tagged as projectiles.
- Added a second community project (Raise the Winter Market, opens after the hearth), a bounded audit log with `/winterbound log`, 21 ledger self-tests, a force-kill crash test, and the first personal chapter (Your Craft: Sorcery).
- Added the Hearth Offering Box block and an Our Winter community prototype chapter whose custom task mirrors the ledger (tested to 300/300 completion). Quest text uses readable light gray.
- Verified TaCZ attachment fitting in game. Magic demo garden floor is stone so Overgrowth stays in the beds. Traced FTB Chunks and JER log errors to handled causes with no upstream fix.

## 0.2.0-alpha.5 — 2026-11-30 — Steel and Sorcery (client candidate)

- Standing workflow change: dedicated-server, LXC and multiplayer tests deferred until the pack is feature-complete; recorded as deferred, never blocking (ADR-017). Server tooling preserved.
- Replaced Just Enough Guns with TaCZ 1.2.0-hotfix (default pack only); added Better Combat 1.9.0, playerAnimator, Simply Swords 1.70.2 (+ Fzzy Config, Simply Tooltips), Epic Knights 10.15, Ars Nouveau 4.12.7, Iron's Spells 3.16.4 + Iron's Lib. 310 JARs. Combat Roll deferred.
- Added a WinterBound control scheme, settlement-safe TaCZ/It Takes a Pillage/Iron's settings and a provisional 0.6 gun damage multiplier.
- Added first integration recipes: Create-tiered gunsmithing (70 recipes), Ars route to precision mechanisms, Create route to Source Gems, shared festive food tags.
- Added questbook navigation groups and an original 8-node presentation test chapter; drafted combat tiers and the progression prototype implementation plan.
- Added an offline dev launcher, background input helper, damage probe, demo-world installer and four demo functions (firearms range, melee arena, magic garden, boss gallery); Node port of the inventory tool; validator compares normalized text for mod-rewritten configs.
- Agent client tests passed in limited scope ([alpha5-01](docs/testing/alpha5-01.json)); live boss fights, Ars spell crafting/Starbuncle transport and all multiplayer checks are open or deferred.

## 0.2.0-alpha.4 — 2026-11-30 — experimental Winter World / headless checkpoint

- Added pinned Cold Sweat 2.4.5, Tectonic 3.0.17, Lithostitched 1.4.11 and Blue Skies 1.3.31. Removed TFM, Deeper and Darker, Afterdark, Dungeon Crawl and two redundant Nether/End medieval structure packs; 301 active JARs. Quarantined inherited quests; retained the authored technical chapter.
- Authored permanent Overworld snow, fixed winter without crop/tree infertility, year-round Snowy Spirit, moderate cold candidates, wool clothing/boiler recipes, warm food and an original first-login Field Guide. Deferred automatic calendar gifts/advent rewards. Increased 29 common Additional Structures spacings.
- Ran isolated Java 17 headless Forge generation/save/stop tests across three seeds, with final 256-JAR selection tested on two seeds and chunks generated in all three expedition dimensions. Prepared a local winter station. Agent client checks passed startup, guide/JEI, lowland cold-to-neutral recovery, covered crop growth and save/reopen without guide duplication. Extended gameplay and Linux/two-client tests remain open.
- Added exact experimental server download plan, Python installer, Ubuntu/systemd handoff, explicit side selections and 127 embedded-library records. No JAR redistribution; Linux/two-client certification remains open.
- Repaired rotten-flesh pattern matching; traced JER's null-trader path without claiming a config fix. FTB map and nonfatal smithing/visual warnings remain open.
- Added original questbook visual proposal based on actual source fields/onboarding evidence, and researched the next firearms/melee/magic/economy batch without installing it.

## 0.2.0-alpha.3 — 2026-11-30 — engineering/storage client smoke checkpoint

- Follow-up: user reports non-excepted engineering checks passed, including AE2 storage/save-reload and food/workshop regression. Slice & Dice setup was inconclusive and train operation is unverified; no unsupported failure or success claim.
- Accepted broad redesign freedom: Chronicles is a starting scaffold, all current worlds are disposable and routine fresh full backups are waived. Confectionery leads festive food automation; optional slicing/train checks no longer block unrelated development. Keep exact provenance and prepare working examples before unfamiliar-machine retests. No JAR changes in this feedback batch.

- Added AE2 15.4.12, GuideME 20.1.15, Slice & Dice 3.6.0 and Steam 'n' Rails 1.7.3 for Create 6, pinned to publisher hashes and exact CurseForge files. Create stays 6.0.8; 303 JARs active.
- Verified mandatory embedded ranges against installed Forge/MC/Create/Kotlin. Added batch selection to the existing installer and exact-artifact test references.
- Agent observed actual main menu, disposable-world load with shaders, AE2 recipe/guide UI and normal save/exit. Script loading stayed clean; existing compatibility errors remain. Powered storage persistence, slicing, trains and dedicated-server tests are explicitly pending at the functional checkpoint.
- Expanded primary-source pack organization research without importing external scripts, quest text or assets. No complete progression gates or further addon installs.

## 0.2.0-alpha.2 — 2026-11-30 — stability and recipe candidate

- Recorded user passes for every framework smoke test; local logs confirm startup/server script loading without errors and all three registration markers. Dedicated server remains untested; the pass does not certify clean inherited logs.
- Completed initial decisions for all 301 inherited JARs: 183 KEEP, 49 DEPENDENCY, 62 TEST, six REMOVE and one planned REPLACE. Matched 227 exact public artifact hashes to publisher releases; 226 provide known side candidates and 75 original JARs still need side resolution.
- Quarantined AllTheLeaks, BadOptimizations, Fast Async World Save, Limited Chunkloading, Recipe Essentials and Smooth Chunk; preserved exact bytes and paths. Current count: 299 JARs. No festive/building/food/wildlife/dimension content mods removed.
- Added original data overrides repairing three food recipes and disabling 19 already-invalid compatibility recipes that reference absent items. Runtime validation of this new batch is separate from the framework pass.
- Recorded repeated FTB Chunks map-task exceptions and JER villager recipe-viewer errors for follow-up; no unsupported claim that the optimizer reductions fix those issues.

## 0.2.0-alpha.1 — 2026-11-30 — experimental framework candidate

- Started milestone 2 with an observed inherited-world load and user-reported inventory/JEI, questbook, save/reload baseline passes; verified actual bundled Temurin 17.0.21.1 and the original recovery archive, then captured a fresh verified checkpoint.
- Added four exact pinned JARs: KubeJS 2001.6.5-build.26, Rhino 2001.2.3-build.10, LootJS 1.20.1-2.13.1 and FTB Chunks 2001.3.6. Preserved all 301 inherited JARs.
- Added original item/recipe/loot smoke scripts and one stable-ID quest with no currency or reward. Runtime behavior is untested; Computer Use was stopped with physical Escape before this batch's launch, so dependent gameplay work waits at an explicit manual test gate.
- Preserved original inventory separately from current candidate inventory; recorded reviewed addition pins, a repeatable batch installer and intentional mutable-runtime validation policy while retaining original archive integrity checks.
- Updated current instructions for the user-authorized public GitHub repository. Local runtime data, baselines, personal settings and third-party content remain excluded.

## 0.1.0-dev — 2026-11-30

- Added authoritative docs/PROJECT_STATUS.md and standing instructions to update it with the changelog, roadmap and decision log after every meaningful milestone, commit logical batches and push verified milestones to the configured repository (then private; public publication authorized for milestone 2).
- Established WinterBound development foundation without changing Minecraft, Forge or mod versions.
- Created and verified a private full-instance baseline before cleanup.
- Inventoried 301 JARs with SHA-256, CurseForge IDs/SHA-1 and embedded mod/dependency metadata; catalogued asset archives and inherited configurations.
- Added project instructions, design specification, roadmap, decisions, research, compatibility matrix, progression prototype acceptance plan and packaging proposal.
- Added PowerShell recovery/inventory/cleanup tooling, Node static and local instance validation, and source validation CI.
- Quarantined inherited sponsor title layout and two explicitly outdated generated shader directories; no permanent deletions.
- Kept existing worlds, quests, settings, all mods and launcher metadata in place. No game launch or dedicated-server compatibility claim.
