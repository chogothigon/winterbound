# Balance report (0.9.0 Progression, Difficulty and Balance)

Branch `claude/project-thread-nhqvuo`, 2026-12-02. Design reference: [BALANCE-BRIEF](../../design/BALANCE-BRIEF.md).

**Evidence level:** static-validated. Every change below passes the logic suites (Progression 27 scenarios + 57 ledger assertions, Longest Night 27, Christmas Reborn 20, Questbook 29, the campaign model and `validate.mjs`). A first singleplayer client smoke check passed on 2026-12-02 ([balance-01](../testing/balance-01.json)): scripts load cleanly, the ledger self-test passes in game, an old save migrates, profile changes keep finished projects finished, and effort values credit as designed. The rest is logic-tested only. Nothing here is multiplayer evidence.

## Records

| Topic | Record | Main change |
|---|---|---|
| Contribution values and profiles | [contribution-values.md](contribution-values.md) | effort points per item, route shares, solo/small/standard/large |
| Group capacity model | [campaign-simulation.md](campaign-simulation.md) | 1/4/6/10 players on the real ledger |
| Star Fragments | [star-fragments.md](star-fragments.md) | keep 12 at Standard; 17 noncombat sources |
| Longest Night | [longest-night-scaling.md](longest-night-scaling.md) | 1-10 player scaling, Herald escort, Hard fragment cap |
| Economy | [../ECONOMY-PLAN.md](../ECONOMY-PLAN.md) | short windows, 18 HC per seven game days |
| Skills | [skills.md](skills.md) | gunsmith farm limit, cast limit, reach trim |
| Engineering, AE2, firearms | [engineering-and-firearms.md](engineering-and-firearms.md) | Wither refuses bullets while armoured |
| Exploits | [exploits.md](exploits.md) | fixes list; Tombstone accepted as minor |

## Group simulation (summary)

Material contribution only, at an assumed "regular" 300 effort points per player-hour:

| Players | Profile | Goal | Hours per player |
|---|---|---|---|
| 1 | solo | 7,300 | 24.3 |
| 4 | small | 16,050 | 13.4 |
| 6 | standard | 29,000 | 16.1 |
| 10 | large | 42,050 | 14.0 |

Per-player load stays close to even when the profile matches the group. A wrong profile roughly doubles or halves it. Any one specialisation can be skipped. Hours scale inversely with the assumed rate (half the rate, twice the hours). See the full table for the casual and dedicated bands.

## Longest Night (summary)

| Difficulty | 1 player | 4 | 6 | 10 |
|---|---|---|---|---|
| Story | 27 enemies | 63 | 79 | 100 |
| Standard | 50 | 116 | 148 | 187 |
| Hard | 83 | 191 | 244 | 310 |

Totals include the Herald and its escort. The solo duration estimate suggests Story may run slightly over its 5-10 minute target and Standard and Hard under theirs, but no run has been timed. The waves stay as they are until one is.

## Acceptance status against the brief

| Criterion | Status |
|---|---|
| Contribution audit, effort tiers, commodity limits, no mandatory mod | done (static) |
| Campaign profiles, safe to change | done (static) |
| Star Fragment and Star Ward review | done; requirement kept at 12 with reasons |
| Longest Night 1-10 scaling, snapshot, repair limits, Herald climax | done (static); durations unmeasured |
| Economy windows and caps; Frost Token scarcity | done (static) |
| Skills curves, exploits, cumulative bonuses | done (static) |
| Engineering, AE2 and firearm audit | done, including jar checks |
| Exploits including Tombstone | done; Tombstone accepted (no API exclusion exists) |
| Questbook categories | labels and shapes now agree, and the validator enforces it; visual review pending |
| Simulation for 1/4/6/10 players | done |
| Live combat, magic and boss tests; benchmarks; resource-reload memory | **pending client access** |
| MCA desert/savanna onboarding | done (static): destiny starts limited to anywhere, snowy or taiga villages |
| Clean CurseForge export and fresh-import smoke test | **pending client access** |
