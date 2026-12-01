# WinterBound — 0.5.0: Echoes of the Star (milestone brief)

Written 2026-12-01 from the creative director's 0.5.0 instructions. Continues 0.4.0-dev on `claude/project-thread-nhqvuo`; `main` stays at alpha.4. Standing rules from [AGENTS](../AGENTS.md) apply: integrated singleplayer testing only, multiplayer/dedicated checks recorded as **deferred** in [MULTIPLAYER-ACCEPTANCE](../docs/MULTIPLAYER-ACCEPTANCE.md), stable IDs, no routine full backups, logical commits pushed to the active branch.

## Objective

Give players reasons to leave their settlements: investigate the Endless Winter, explore the Twilight Forest, Everbright and Everdawn, and recover the shattered Northern Star together. Adventure is optional depth; builders, cooks, engineers, mages and gift-makers each have their own path into the investigation. Target **about 250–280 meaningful quests** (183 today), never at the expense of quality.

## Installed content this milestone builds on (verified)

Twilight Forest 4.3.2508, Blue Skies 1.3.31, L_Ender's Cataclysm 3.16, Mowzie's Mobs 1.7.3, Alex's Mobs 1.22.9, Alex's Caves 2.0.2, Iron's Spells 3.16.4, Dungeons and Taverns 3.0.3 (`nova_structures`), YUNG's suite, Moog's Voyager/Nether structures, Better Archeology, Lootr, Waystones, Explorer's/Nature's Compass. Dimensions present: Overworld, Nether, End, `twilightforest:twilight_forest`, `blue_skies:everbright`, `blue_skies:everdawn` (plus utility dimensions). No new major dimension is added.

Findings that shape the design:

- **Twilight Forest progression** follows its own advancements: Naga → Lich → (Labyrinth/Minoshroom → Hydra), (Trophy pedestal → Knight Phantoms → Ur-Ghast), (Alpha Yeti → Snow Queen); Troll caves need all three branches; the Final Plateau is unfinished content and is not promised. Its boss advancements also accept a **held trophy** (by design, for groups), so they prove progression unlock, not personal victory.
- **Blue Skies 1.3.31** has its own anti-bypass rules: non-native weapons deal reduced direct and indirect damage and non-native tools mine slower in its dimensions (`SkiesEntityHooks.nerfDamage/nerfIndirectDamage`, `PlayerHooks.modifyBreakSpeed`), and dungeons block ender pearls, chorus teleports and most block breaking/placing (`DungeonBalancingChecks`). Bosses: Summoner (Everbright blinding dungeon), Alchemist (Everdawn blinding dungeon), Starlit Crusher (nature dungeon, after Summoner), Arachnarch (poison dungeon, after Alchemist). Entry: the Gatekeeper sells the Zeal Lighter.
- FTB `kill` tasks need the killing blow, which is unfair in cooperative fights. Personal boss credit therefore uses a new server-side **participation record**.

## Act IV: three community projects (existing stable IDs)

| Project | Opens after | Goal | Milestones | Routes (each with a daily cap) |
|---|---|---|---|---|
| `northern_observatory` | `northern_railway_connected` | 600 | `northern_observatory_lens_ground` (300, new), `northern_observatory_built` (600, stable) | masonry, glass, instruments (hand-ground lenses, spyglasses, compasses, Create precision parts), library (books, maps, star charts), arcane, discoveries (other-dimension finds), coin patrons |
| `winter_guard` | `northern_observatory_built` | 500 | `winter_guard_mustered` (250, new), `winter_guard_ready` (500, stable) | arms and armour, munitions, healing, provisions, warm clothing, fortification, coin patrons |
| `star_fragments` | `northern_observatory_built` | 12 | `star_fragments_half` (6, new), `star_fragments_found` (12, stable) | **no material routes**: fragments come only from bounded accomplishment sources |

Submissions never claim a physical observatory exists; completion is thematic, and an optional self-guided build challenge sits alongside it. The Winter Guard prepares for the Longest Night without any raids on settlements.

### Star Fragments

- **27 stable fragment sources**, each recoverable **once per world**, by the first eligible player whose quest evidence completes it. 12 are needed. Sources span Twilight Forest (6), Blue Skies (6), Overworld/Nether/End (8), research and magic (2), engineering (2), festive (1) and community projects (2). 14 sources require no boss fight, so a group that avoids combat can still finish; no single dimension, boss, role or player is required.
- Evidence is **server-observed only**: boss participation, dimension/biome/structure location, sky surveys, train journeys and recorded gift giving. Item-possession or checkmark quests cannot be fragment sources (validated).
- Fragments found before the Observatory opens are "echoes": they are recorded and become recovered when the project opens. Late joiners see the list and finders with `/winterbound fragments`; nobody repeats world milestones.
- A **Star Shard** keepsake is a personal entitlement for the finder and a commemorative reward at completion. It has no campaign effect and cannot be offered.
- 12 of 27 was reviewed for 5–10 players: about half the sources, reachable through several independent route mixes in roughly the expected campaign length. Kept.

## New server-side evidence

- **Boss participation:** a player who damages a listed boss and is within range when it dies, in an eligible game mode, is recorded (`winterbound_boss_<key>` custom tasks). Covers Twilight, Blue Skies, Cataclysm, Mowzie's and vanilla bosses.
- **Sky survey:** use a Star Chart at night, under open sky; each distinct 512-block region counts once (consumes the chart). Original astronomy activity for any role.
- **Rail journey:** riding a moving Create train; the "All Aboard" task now needs 48 blocks of travel in one ride, and a 600-block journey is an engineering fragment source.

## Rewards: Frost Tokens

Original `winterbound:frost_token`, issued only through ledger entitlements keyed by player and source (once per player ever, survives quest resets): mastery-boss participation, fragment recovery, and Act IV milestone completion. Spend on original commemorative trophies (Frost Laurel), decorations and small conveniences. **No exchange with Hearth Coins, never needed for survival or the campaign**, and no checkmark or repeatable source. Physical crash-safety of payouts remains unproven, so amounts stay low.

## Content plan (about 85 new quests)

| Area | Chapter | Quests |
|---|---|---|
| Observatory, Winter Guard, Star Fragments | The Endless Winter | ~8 |
| Twilight Forest | new *Expedition: The Twilight Forest* | ~20 |
| Blue Skies | new *Expedition: Everbright and Everdawn* | ~15 |
| Overworld, Nether, End, structures | First Expeditions (extended) | ~12 |
| Tiered optional bosses | new *Legendary Hunts* | ~12 |
| Expert specialisation | existing craft chapters | ~15 |
| Collections and achievements | new *Collections of the North* | ~9 |

Tasks teach how to find a place, what blocks progress, how to prepare and what success looks like. Possession never claims an activity. Existing Twilight quests in First Expeditions keep their IDs; the Naga's kill task is retired in favour of participation credit.

## Balance and fixes

- Live encounter evidence where automation allows (AI on, no invulnerability); otherwise documented fixtures and exact residual tests. Update [COMBAT-TIERS](../docs/COMBAT-TIERS.md) into an encounter roster.
- Selective loot/equipment changes (LootJS or data overrides) only for verified progression breakers; no global loot cut.
- Carry-overs: gift NBT/eligibility hardening, Pufferfish native experience moved behind production eligibility, train-ride movement, Engineering/Steel accomplishment evidence, outstanding demonstrations as far as automation allows.

## Not in this milestone

The Longest Night event, advent calendar, Christmas Festival and Northern Star finale. A concise [Longest Night design](LONGEST-NIGHT-DESIGN.md) prepares the next milestone.
