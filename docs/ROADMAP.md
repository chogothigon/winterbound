# Development roadmap

Updated **2026-12-01**. Current: **0.4.0-dev Rebuilding the North**, on the existing development branch; main stays alpha.4. [Status](PROJECT_STATUS.md) describes implementation; [current brief](../design/REBUILDING-THE-NORTH-BRIEF.md) defines the milestone.

| 0.4.0 area | State |
|---|---|
| Framework | Done (ADR-026). Own-brazier live check still unrun. |
| Economy | Done for the pilot: bounded issuance (two daily contracts per game day, weekly contracts), coin patronage sink, auction fees destroyed. Wallet/bank/exchange/auction screens unrun. |
| Skills | Done: seven trees installed and client-tested for Farmer/Builder/Explorer paths, respec and persistence (skills-01). Live XP for the other roles unrun. |
| Questbook | Done: 183 quests in 15 chapters including Storage & Logistics and Wildlife & Companions; validator covers layout and formatting. Full visual pass after final layout fixes still open. |
| Christmas | Done: original Toy Workshop with manual and Create routes, real gift giving, festive routes. Create machine execution unrun. |
| Community | Done: Northern Railway with six routes, two milestones, freight contract; Observatory follows the railway. Train-ride task and in-game completion unrun. |
| Demonstrations | **Open:** Confectionery, Slice & Dice, two-station train, AE2 autocrafting, Ars spell construction/Starbuncle, Iron's spell wheel as player tutorials. Shield blocking, skill trees and toy production were demonstrated. |

Exit for 0.4.0: the open demonstrations exist as tutorials, the unrun live checks in [status](PROJECT_STATUS.md) are run or explicitly carried into 0.5.0, and a visual pass over all chapters is recorded.

## Next: 0.5.0 Echoes of the Star (recommended scope)

1. Northern Observatory project (stable `northern_observatory_built`), unlocked by the connected railway, with astronomy, building and magic routes.
2. Star Fragment expeditions (`star_fragments_found`) through existing dimensions and bosses, with noncombat contribution paths (scouting, supplies, mapping).
3. Winter Guard preparation (`winter_guard_ready`) for defence-minded players, without forcing combat on others.
4. Live encounter balance for the bosses the Steel, Powder and Expeditions chapters already reference.
5. Close 0.4.0 carry-overs: demonstrations, train-ride check, Create toy line in operation.

## Later stages

1. Feature completion: the six-act campaign through Christmas Reborn, about 350 meaningful optional quests overall, presentation polish.
2. **Dedicated multiplayer compatibility and stabilization, deferred until feature completion (ADR-017):** approved lock, packaging, Ubuntu LXC/systemd/Java 17, the [multiplayer acceptance](MULTIPLAYER-ACCEPTANCE.md) list and a 5–10 player soak. No deployment, headless tests or routine server-package rebuilds now.
3. Release: clean client install/export, rights review, visual presets, recovery rehearsal and persistence checks.

All worlds are disposable; no legacy migration or routine full-backup gate.
