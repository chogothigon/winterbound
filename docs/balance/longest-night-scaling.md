# Longest Night scaling (0.9.0)

Status: **static-validated** (`node tools/Test-LongestNight.mjs`, 27 scenarios). Not yet played with these numbers, and never with more than one player.

## What changed

| Rule | 0.8.0 | 0.9.0 |
|---|---|---|
| Enemy count multiplier | 1 + 0.5 per extra player, capped at 2.5 (reached at 4 players) | table for 1-10 players: 1, 1.5, 1.9, 2.3, 2.6, 2.9, 3.2, 3.4, 3.6, 3.8 |
| Enemies on the field at once | fixed per difficulty (8 / 14 / 20) | +1 per extra player, never above 24 |
| Frost Herald health | fixed (80 / 160 / 260) | +30% of base per extra player, never above 1,000 |
| Herald finale | one tougher stray | at half health, once per final wave, it calls an escort (Story 2 strays; Standard 2 Rime Guards + 2 strays; Hard 3 + 3), scaled like the wave |
| Star Ward fragment bonus | +5 per spare fragment, up to +25 | unchanged on Story and Standard; Hard capped at +15, so Hard (80 + 15) never starts above Standard's base 100 |
| Repairs | per-wave cap 30 / 30 / 25 | unchanged: the cap does not grow with players, so a large group cannot out-repair the scaled waves |

Everything is snapshotted when the host prepares the night, from the eligible players near the ward. Players who arrive later do not change it. Retry, cooldown and checkpoint recovery are unchanged, and a Story victory still opens Act VI.

The spare-fragment count is relative to the campaign profile's fragment goal (10 / 12 / 12 / 14), so a solo group is not penalised for needing fewer.

## Enemy totals (computed from the shipped definitions)

Totals include the Herald and its full escort.

| Difficulty | 1 player | 4 players | 6 players | 10 players |
|---|---|---|---|---|
| Story | 27 (field 8, Herald 80 HP) | 63 (11, 152) | 79 (13, 200) | 100 (17, 296) |
| Standard | 50 (14, 160) | 116 (17, 304) | 148 (19, 400) | 187 (23, 592) |
| Hard | 83 (20, 260) | 191 (23, 494) | 244 (24, 650) | 310 (24, 962) |

Enemies per player fall as the group grows (Standard: 50, 29, 25, 19). That is deliberate. In a group, some players hold the infirmary, workshop, mess and lanterns instead of fighting, and lantern drain and ward repairs do not scale.

## Duration targets (not measured)

The brief's targets are Story 5-10 minutes, Standard 20-35 and Hard 30-50. No run has been timed. If one player clears about 3-4 of these enemies a minute (an **assumption**), a solo night would take:

| Difficulty | Fighting | Respites | Estimate | Target |
|---|---|---|---|---|
| Story | 7-9 min | 4 × 45 s | 10-12 min | 5-10 |
| Standard | 13-17 min | 5 × 30 s | 15-20 min | 20-35 |
| Hard | 21-28 min | 6 × 20 s | 23-30 min | 30-50 |

On these guesses Story may run long and Standard and Hard short. The wave lists are not retuned until a client run is timed. The next client test should record wall-clock time per wave for one player on each difficulty.

## Still open

- Client check of the Herald's second phase. It depends on reading the entity's health each controller tick; if health cannot be read, the phase is skipped and the night still ends normally.
- Multiplayer behaviour of the scaled waves. Multiplayer runtime testing is out of scope this milestone.
