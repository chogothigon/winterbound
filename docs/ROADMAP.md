# Development roadmap

Updated **2026-12-01**. Current: **0.5.0-dev Echoes of the Star**, on the existing development branch; main stays alpha.4. [Status](PROJECT_STATUS.md) describes implementation; [current brief](../design/ECHOES-OF-THE-STAR-BRIEF.md) defines the milestone.

| 0.5.0 area | State |
|---|---|
| Act IV community | Done: Observatory, Winter Guard, Star Fragments (28 sources, 16 noncombat). Tested through real offerings and real travel in singleplayer. |
| Twilight Forest | Done: 21 quests following installed biome locks; existing Naga/Lich/Yeti quests use participation. Visual review open. |
| Blue Skies | Done: 15 quests; native-gear rules taught. Foreign-gear nerf on firearms/spells unmeasured. |
| Overworld, Nether, End | Done: 13 expedition quests including Alex's Caves and the Gingerbread Town. |
| Boss progression | Roster and 14-quest Legendary Hunts done; **live AI encounter evidence open** (fixtures prepared). |
| Equipment and loot | Unique-weapon pacing and uncrafting bans done; chest sampling and cross-discipline equipment recipes open. |
| Specialisations | 14 expert objectives in eight chapters. |
| Frost Tokens and collections | Done: ledger-issued tokens, keepsake uses; 9 ownership collections. |
| Carry-overs | Train, gift, skills, accomplishment fixes done; demonstrations still open (see status). |
| Longest Night | Design proposal written; not implemented. |

Exit for 0.5.0: at least one live AI encounter per tier recorded with kit, time and damage; the four new chapters visually reviewed; train ride and one counted task exercised; remaining gaps carried into 0.6.0 explicitly.

## Next: 0.6.0 The Longest Night (recommended)

1. Implement the [Longest Night](../design/LONGEST-NIGHT-DESIGN.md) as a controlled, recoverable event at a Star Ward site, with stations for defenders, ranged/magic support, healers, engineers, cooks, builders and casual lantern bearers.
2. Singleplayer Story-difficulty prototype first; scaling and simultaneous stations recorded for the server phase.
3. Close 0.5.0 residuals: live balance, demonstrations, visual pass.

## Later stages

1. Feature completion: Christmas Reborn (workshop, festival, Northern Star), about 350 meaningful optional quests overall, presentation polish.
2. **Dedicated multiplayer compatibility and stabilization, deferred until feature completion (ADR-017):** approved lock, packaging, Ubuntu LXC/systemd/Java 17, the [multiplayer acceptance](MULTIPLAYER-ACCEPTANCE.md) list and a 5–10 player soak.
3. Release: clean client install/export, rights review, visual presets, recovery rehearsal and persistence checks.

All worlds are disposable; no legacy migration or routine full-backup gate.
