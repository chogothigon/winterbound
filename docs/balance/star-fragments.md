# Star Fragments review (0.9.0)

Status: **static review.** No sources were removed and no fragment IDs changed.

## Sources

31 unique sources; each counts once for the whole campaign, whoever earns it.

| Category | Need no combat | Need combat |
|---|---|---|
| Overworld | 5 | 5 |
| Blue Skies | 2 | 5 |
| Twilight Forest | 2 | 4 |
| Community milestones | 2 | 0 |
| Festive | 3 | 0 |
| Research | 2 | 0 |
| Engineering | 1 | 0 |
| **Total** | **17** | **14** |

0.9.0 added one noncombat source: three hidden worlds in the Overworld (quest `5A27C4B18E93E00C`).

## Requirement by profile

| Profile | Fragments | Noncombat sources left over |
|---|---|---|
| solo | 10 | 7 |
| small | 12 | 5 |
| standard | 12 | 5 |
| large | 14 | 3 |

**Decision: keep Standard at 12.** The brief asked us to evaluate 16-18. That is only safe once a group that never fights can still reach it with room to spare, and 17 noncombat sources leaves a margin of one at 16 and none at 17. Raise it only after at least 21 noncombat sources exist. Candidates that would each add one have been checked against the installed jars (2026-12-02): `create:factory_gauge`, `create:long_travel` and `ae2:main/recursive` all exist. Each needs a quest to carry it, so adding them is new content and waits until after the feature freeze.

The large profile asks for 14, still leaving three noncombat spares. A ten-player group naturally covers more of the combat sources.

## Star Ward bonus

Every fragment beyond the profile's goal adds 5 starting integrity to the Longest Night ward, up to +25 (+15 on Hard). See [Longest Night scaling](longest-night-scaling.md). The bonus rewards exploration without letting it erase the difficulty: Hard with every spare fragment (95) still starts below Standard's base (100).
