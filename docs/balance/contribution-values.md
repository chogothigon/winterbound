# Contribution values and campaign profiles (0.9.0)

Status: **static-validated** (logic suites only). Not yet played at these numbers. No playtime figures here are measured.

## Effort points (EP)

One effort point is about the work of one plank or one cobblestone-grade block. Every accepted item is valued by what it costs to make, not by the route that accepts it. Values live in `kubejs/server_scripts/26_contribution_values.js`:

1. an exact item ID in `items`, else
2. the first matching tag in `tags` (in order), else
3. the route's `points` (only coins and test fixtures).

| Tier | EP | Examples |
|---|---|---|
| basic | 1-2 | planks, glass pane, wheat, sugar, arrows, cobble wall |
| processed | 3-6 | bread, iron sheet, lantern, source gem, wool goods |
| crafted | 8-20 | tools, armour pieces, meals, instruments, cooking pot, station blocks |
| advanced | 24-60 | precision mechanism (40), wrapped gift (24), Christmas tree (24) |
| rare | 60+ | recovery compass (60); echo shard sits at 30 because it is also a fragment-route item |

Values are whole numbers and the ledger never credits part of an item.

## Route shares

Each route has `maxShare`: the fraction of a project's goal it can supply. No route can finish a project alone, and every specialist role (engineering, magic, combat, exploration) can be left out entirely: the shares of the other routes still sum to at least 100%. `Test-Progression` checks both properties for every material project. When a route is full the player is told to try another kind of help and nothing is taken.

There is no per-player daily allowance since RC3 (ADR-063); each route is bounded only by its share of the goal (`maxShare`).

## Standard goals

| Project | 0.8.0 goal | 0.9.0 Standard EP | Milestones |
|---|---|---|---|
| Last Hearth | 240 | 600 | lit 600 |
| Winter Market | 800 | 1,600 | raised 1,600 |
| Great Bakery | 900 | 1,800 | open 1,800 |
| Northern Railway | 1,500 | 4,000 | surveyed 1,600, connected 4,000 |
| Northern Observatory | 1,800 | 4,500 | lens ground 2,000, built 4,500 |
| Winter Guard | 1,500 | 4,000 | mustered 1,800, ready 4,000 |
| Santa's Workshop | 3,700 | 6,500 | tooled 2,800, restored 6,500 |
| Christmas Festival | 3,000 | 6,000 | ready 6,000 |
| **Total** | | **29,000** | |

The brief proposed about 28,300. The 0.8.0 column counted items at the old flat route points and is not directly comparable.

Accomplishment awards scale with the profile (150 and 120 EP at Standard).

## Campaign profiles

| Profile | Players (guidance) | Goal scale | Star fragments |
|---|---|---|---|
| solo | 1-2 | 0.25 | 10 |
| small | 3-4 | 0.55 | 12 |
| standard | 5-7 | 1.0 | 12 |
| large | 8-10 | 1.45 | 14 |

Goals are rounded to 50. The profile is stored in the campaign state (schema 4), defaults to Standard, and is changed only by the host with `/winterbound scale <profile>` (permission level 2, or the owner of a singleplayer world). `/winterbound scale` shows the current profile.

Changing the profile is safe:

- contributions are never erased;
- a project that reached its final milestone stays complete even if the new goal is higher;
- milestones already granted are never revoked and their rewards are never offered again;
- a lower goal can complete an open project immediately, which grants its milestone once.

## Materials do not certify construction

Project milestones record that the community **supplied** a project. The pack has no placed-structure check, so a milestone never claims that a player built anything in the world. Milestone IDs such as `northern_observatory_built` are kept for save compatibility (stable IDs); player-facing text describes them as the village finishing the work with the supplies. Builds players make themselves stay optional and uncredited.

## Open items

- Group capacity simulation for 1/4/6/10 players (planned `tools/Simulate-Campaign.mjs`).
- Questbook wording review for any text that implies the player built a structure (part of the questbook pass).
- Runtime check of the new messages and the questbook percentage display.
