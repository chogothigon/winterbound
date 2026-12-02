# Campaign contribution simulation (0.9.0)

Status: **model output, not playtime.** `node tools/Simulate-Campaign.mjs` loads the real campaign definitions, contribution values and ledger functions (`wbPlan`, `wbApply`, `wbGoal`, `wbIsOpen`, milestone checks) and feeds them synthetic deliveries. Daily caps, route shares, profile goals and unlock order all come from the shipped scripts.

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

## Results (2026-12-02)

| Players | Profile | Goal EP | EP per player | Hours per player (casual / regular / dedicated) |
|---|---|---|---|---|
| 1 | solo | 7,300 | 7,300 | 48.7 / 24.3 / 14.6 |
| 4 | small | 16,050 | 4,013 | 26.8 / 13.4 / 8.0 |
| 6 | standard | 29,000 | 4,833 | 32.2 / 16.1 / 9.7 |
| 10 | large | 42,050 | 4,205 | 28.0 / 14.0 / 8.4 |

Material contribution only. The personal questline, expeditions, the Longest Night and the festival come on top.

What this shows:

- **Per-player load is even across group sizes** (about 4,000 to 4,800 EP) when the host picks the matching profile. A solo player carries more (7,300 EP), because one person does what a group shares; a duo on the solo profile carries 3,650 each.
- **Daily caps do not set the pace** at these rates. A group finishes in 27 to 146 game days, and no player runs into a route cap before their hour ends, so the caps only stop single-session dumping.
- **No specialisation is required.** A four-player group that skips engineering, magic, combat or exploration entirely still finishes, with the same total effort spread over the other routes.
- **A wrong profile matters.** Four players left on Standard need about 24 hours each instead of 13; one player on Small needs about 54. The host guide should tell hosts to set the profile on day one.

What it cannot show: real gathering times, multiplayer behaviour, server load, or whether players enjoy the mix. Singleplayer client checks and later multiplayer tests are still required.

## Re-running

The tool exits non-zero if any scenario cannot finish, so it can join the static test set. `--json` prints the raw results.
