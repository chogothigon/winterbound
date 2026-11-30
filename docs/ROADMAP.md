# Development roadmap

Current phase: milestone 1 foundation completed; development handoff and status tracking established at 0.1.0-dev. Milestone 2 compatibility and exact-lock work is next. See [PROJECT_STATUS.md](PROJECT_STATUS.md) for the current evidence, decisions, outstanding tasks and testing limits.

At the end of every meaningful milestone, update PROJECT_STATUS.md, CHANGELOG.md, this roadmap and DECISIONS.md together as applicable. Commit coherent batches and push verified milestones to the configured private repository under AGENTS.md's standing instructions. Repository files are the authoritative handoff between development and design-review conversations.

| Milestone | Deliverables | Exit criteria |
|---|---|---|
| 1. Foundation | Verified baseline, inventory, source repository, instructions/design, research, decisions, validation and cleanup | Original bytes recoverable; launcher structure preserved; source checked; initial local commit |
| 2. Compatibility and exact lock | Review every installed/candidate artifact, sides, dependencies/nested libraries, Create line, worldgen/optimization conflicts, licenses; curate logical batches; choose Java runtime; implement lock resolver/build tools | Approved exact lock and reproducible client/server staging; actual Java 17 client + Linux headless server boots; two-client join/restart tests; no unresolved required dependencies |
| 3. Progression vertical slice | Separate personal/world state, one introductory branch, one multi-role community project, capped contract and reward claim | Prototype acceptance matrix passes persistence, duplicate prevention, late join, party and failure tests before scaling quests |
| 4. Integrated gameplay batches | Permanent winter/cold, food/building, engineering/storage, firearms/melee/magic, dimensions/boss tiers | Each batch has upstream research, exact pins, recipes/loot checks, multiplayer tests and measured performance |
| 5. Campaign and questbook | Original six-act campaign, specialization tiers and meaningful quests toward ~350; economy, shops, calendar and catch-up | Stable quest IDs, tested alternative contributions, reward balance, no exclusive mandatory specialization |
| 6. Presentation and release | Original assets/menus/quest art, visual presets, systemd deployment, release notes and upgrade guide | Fresh CurseForge import; clean Linux install; recovery/upgrade rehearsal; 5–10 player soak and performance budget; rights review complete |

## Next working batch

Start with the 301 observed files and candidate brief rather than downloading the whole wishlist. Resolve sides and nested dependencies, identify missing APIs and redundant optimizers, establish the exact Create addon line, and make a testable minimum dedicated server. Compare Just Enough Guns with TaCZ and choose one; decide dimension/worldgen scope before producing permanent worlds. Review seasonal fertility and holiday availability alongside Snowy's constant snow.

Review every retained config into an explicit authored or licensed override. Preserve local originals until replacements are validated. Resolve music/shader/resource-pack source rights and choose tested default/high/low visual presets.

Build a throwaway client and native Linux server from the candidate lock, record actual load failures, fix them batch by batch, and then run the progression prototype. Only after it proves independent state and durable reward claims should full quest writing begin.

Milestone 1 deliberately produces neither a playable release export nor 350 quests. A clean source checkout needs milestone 2's resolver and overrides to become independently installable.
