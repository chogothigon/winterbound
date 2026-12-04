# Campaign contribution simulation (0.9.0, rerun for RC3)

Status: **model output, not playtime.** `node tools/Simulate-Campaign.mjs` loads the real campaign definitions, contribution values and ledger functions (`wbPlan`, `wbApply`, `wbGoal`, `wbIsOpen`, milestone checks) and feeds them synthetic deliveries. Route shares, profile goals and unlock order all come from the shipped scripts. Since RC3 there is no daily allowance (ADR-063).

## Assumptions (explicit, unmeasured)

| Input | Value | Source |
|---|---|---|
| Delivery rate, casual | 150 EP per real hour | assumption |
| Delivery rate, regular | 300 EP per real hour | assumption |
| Delivery rate, dedicated | 500 EP per real hour | assumption |
| Play per week | 6 hours | assumption |
| Game day | 20 real minutes | vanilla |
| Star Fragments, Longest Night, Festival celebration | passed as soon as they open | simplification; their time is extra |

"EP per hour" is the effort a player both gathers and delivers in an hour of play. Nobody has measured it yet. Replace these bands with measured rates when playtests record them; until then treat every hour below as relative, not as a promise.

## RC3 results (2026-12-04)

RC3 raised the Standard goals to 4,000 / 6,000 / 6,500 / 12,000 / 12,000 / 14,000 / 18,000 / 18,000 EP (owner brief) and removed the daily allowance. Same assumptions as below.

| Players | Profile | Goal EP | EP per player | Hours per player (casual / regular / dedicated) |
|---|---|---|---|---|
| 1 | solo | 22,650 | 22,650 | 151 / 75.5 / 45.3 |
| 4 | small | 49,800 | 12,450 | 83 / 41.5 / 24.9 |
| 6 | standard | 90,500 | 15,083 | 100.6 / 50.3 / 30.2 |
| 10 | large | 131,250 | 13,125 | 87.5 / 43.8 / 26.3 |

Material contribution only, as before. Every group still finishes without any one specialisation. The owner chose these goals; a solo player on the solo profile now carries about three times the 0.9.0 load. The construction shipments (53-59% of each goal) return much of that as building material. Real gathering rates are still unmeasured.

## 0.9.0 results (2026-12-02, superseded goals)

| Players | Profile | Goal EP | EP per player | Hours per player (casual / regular / dedicated) |
|---|---|---|---|---|
| 1 | solo | 7,300 | 7,300 | 48.7 / 24.3 / 14.6 |
| 4 | small | 16,050 | 4,013 | 26.8 / 13.4 / 8.0 |
| 6 | standard | 29,000 | 4,833 | 32.2 / 16.1 / 9.7 |
| 10 | large | 42,050 | 4,205 | 28.0 / 14.0 / 8.4 |

Material contribution only. The personal questline, expeditions, the Longest Night and the festival come on top.

What this shows:

- **Per-player load is even across group sizes** (about 4,000 to 4,800 EP) when the host picks the matching profile. A solo player carries more (7,300 EP), because one person does what a group shares; a duo on the solo profile carries 3,650 each.
- **Daily caps did not set the pace** at these rates (0.9.0). RC3 removed them (ADR-063).
- **No specialisation is required.** A four-player group that skips engineering, magic, combat or exploration entirely still finishes, with the same total effort spread over the other routes.
- **A wrong profile matters.** Four players left on Standard need about 24 hours each instead of 13; one player on Small needs about 54. The host guide should tell hosts to set the profile on day one.

What it cannot show: real gathering times, multiplayer behaviour, server load, or whether players enjoy the mix. Singleplayer client checks and later multiplayer tests are still required.

## Re-running

The tool exits non-zero if any scenario cannot finish, so it can join the static test set. `--json` prints the raw results.
