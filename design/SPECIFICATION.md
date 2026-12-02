# WinterBound design specification

Status: working design, updated 2026-12-01 for the 0.6.0-dev Longest Night experimental candidate. The [complete project brief](PROJECT-BRIEF.md) remains the comprehensive design register; the [Longest Night brief](LONGEST-NIGHT-BRIEF.md) directs this stage and [current status](../docs/PROJECT_STATUS.md) records actual implementation/test limits. Candidates are not an approved install list.

## Product and audience

Development clarification, 2026-11-30: Christmas Chronicles is a disposable starting scaffold. Its mod list, recipes, quests, configurations and world generation can be reworked wholesale around WinterBound's goals. No important current worlds require compatibility. Keep the Christmas/community/casual-player goals; justify systems by their value rather than their presence in the inherited pack. Confectionery is the primary festive food-factory direction; Slice & Dice is an optional Farmer's Delight automation extension. Train expertise is optional and does not gate unrelated development.

A community Christmas survival sandbox for approximately 5–10 friends with varied experience, playtime and appetite for complexity. Combine kitchen-sink freedom, strong integrations, a developed Christmas adventure and meaningful cooperative projects. Provide at least 100 hours of optional depth. Building a bakery must contribute as meaningfully as engineering weapons or defeating bosses. Hardcore players gain depth rather than exclusive importance.

Christmas must drive recipes, community supplies, events, gifts and narrative rather than serving only as decoration. Keep casual farming, building, wildlife and collection satisfying independently. Let experienced players pursue optional raids, expert factories, magic and mastery. Use soft gates for advanced conveniences and equipment; nobody must finish all specializations to join the campaign.

## World, survival and story

Permanent winter with diverse terrain and biomes; moderate, accessible cold survival with readily available warmth. Curate moderate structure/dungeon density and two or three dimension mods. Initial dimension preference is Twilight Forest plus Blue Skies, yielding three extra dimensions from those two mods. Audit existing Twilight Forest, Deeper and Darker and Afterdark content before expanding or removing dimensions. Keep overworld biomes varied rather than converting everything to one snow biome.

Working story: **The Endless Winter**. The Northern Star has shattered, trapping the world in unnatural winter. Players build a settlement, recover fragments from dangerous locations/dimensions and restore warmth and Christmas magic. Acts: A Cold Beginning; The Last Hearth; Rebuilding the North; Echoes of the Star; The Longest Night; Christmas Reborn. The restoration culminates in a community event while preserving winter/Christmas atmosphere and ongoing sandbox play. Names and narrative can improve during development.

## Quest and progression architecture

Target 200–400 meaningful quests, initially 350. Use a short shared expectation of onboarding, then optional branching specializations with Introduction, Apprentice, Specialist, Expert and Master tiers. Introductions showcase enjoyable capabilities. Avoid recipe-by-recipe checklists and arbitrary grind. Use stable authored IDs, readable layouts, useful descriptions, custom icons and original prose.

| Chapter | Target |
|---|---:|
| Getting Started | 15 |
| The Christmas Spirit | 25 |
| Winter Survival | 15 |
| Building and Decoration | 25 |
| Agriculture and Culinary Arts | 30 |
| Wildlife and Companions | 15 |
| Engineering and Automation | 45 |
| The Northern Arsenal | 30 |
| Magic and Enchanting | 30 |
| Exploration and Dimensions | 35 |
| Bosses and Legendary Equipment | 30 |
| Storage and Logistics | 20 |
| Community Campaign | 25 |
| Mastery and Collections | 10 |
| **Total** | **350** |

Keep personal specialization state independent from world campaign state. Prototype the separation, restart persistence, contribution accounting, duplicate reward prevention and late joins before full quest authoring. Do not put everyone into one FTB team and assume it meets these requirements. Daily and weekly contracts require explicit reset periods, caps and replay protection. A server-wide advent calendar uses real event dates and catch-up rules, rather than elapsed player playtime.

## Community and economy

Shared central Christmas village plus independent bases. Proposed projects: The Last Hearth, Christmas Market, Great Bakery, Northern Railway, Santa's Workshop, Northern Observatory, Winter Guard and Restoration of the Star. Each accepts interchangeable building, cooking, farming, factory, exploration, magic or combat contributions. Avoid mandatory dependence on a single rare playstyle or player.

Proposed currencies: Hearth Coins for ordinary quests/trade/contracts; Frost Tokens for advanced challenges/mastery; Star Fragments for story and legendary progress. Evaluate custom KubeJS items against Lightman's Currency integration. A collectible token and an authoritative campaign entitlement may need separate representations. Do not make valuable progression depend on freely duplicable/tradable physical fragments alone. Cap repeatable issuance, control reward power, model sources/sinks and prevent hand-in/reward loops.

Support player-owned shops, optional claiming, PvP with community rules and protections, proximity voice and pings. Schedule gift exchanges, scavenger hunts, snowball fights, competitions and optional community raids. Players missing events need catch-up paths. Advent rewards must not reward account creation or reset exploits.

## Gameplay pillars

- **Engineering:** Create-centered mechanics, advanced factories and supply chains, trains/sleds/Waystones, and digital storage as an advanced convenience. Integrate recipes between mods; choose addons against the exact Create version.
- **Combat:** Viable melee, magic and one firearms ecosystem. Dedicated gunsmithing/manufacturing progression, optional skill trees, tiered bosses/loot/legendary equipment and optional hard areas. Recoverable graves must protect all equipment. Test graves and PvP/claim interactions together.
- **Exploration and magic:** Curated terrain, structures, loot, dimensions and extensive optional magic. Match boss power to firearms and spells rather than assuming vanilla balance.
- **Food and casual mastery:** Deep agriculture, cooking/restaurants, fishing, building/furniture/decorations, collections, trophies, wildlife/pets/mounts/companions. Resolve duplicate ingredients and recipes. Provide meaningful noncombat mastery challenges.
- **Settlements:** Evaluate MCA and optional MineColonies only with NPC/pathfinding and server performance evidence.

All candidate mods are listed in PROJECT-BRIEF.md by category. Research exact files, dependencies, side requirements, support and usefulness before committing to any. Remove redundancy based on measured value rather than an arbitrary mod count.

## Presentation and operations

High-end gaming PCs are the main client target, with a substantial visual overhaul enabled by default and accessible lower-cost presets. Plan original WinterBound menus, loading screens, quest art and branding. Audit shaders, Euphoria patch compatibility, music rights and keybind conflicts. Current inherited visuals are an observation, not the approved preset.

Initial platform: Minecraft 1.20.1, Forge 47.4.x (retain observed 47.4.6 for now), Java 17, Windows CurseForge client and native Ubuntu LXC on Proxmox with systemd. Start server testing around 6–8 cores and 16 GB RAM; measure before final allocation. No Docker requirement. Dedicated-server stability is mandatory.

Use Git, stable IDs, exact version pins, provenance and hashes, documented decisions, logical mod batches, automated validation and client/server builds from one reviewed source. Separate generated/private data from authored content. Respect third-party licenses. Learn from established packs before major systems and document adopted patterns. Never describe runtime compatibility as verified without a recorded actual test.

## Milestone boundaries

Milestone 1 creates the recoverable development foundation, audits inherited content and defines the next work. It installs no new mods and does not generate the full questbook. Milestone 2 resolves compatibility and exact versions, then proves personal/community progression before production story, economy and quest implementation.
