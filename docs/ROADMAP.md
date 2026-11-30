# Development roadmap

Current: **milestone 2 in progress, 0.2.0-alpha.4 Winter World candidate**. Dedicated bootstrap and generated-world sampling passed; limited client warmth/crop/persistence tests also passed; extended climate and Linux/two-client acceptance remain open. [Status](PROJECT_STATUS.md) is authoritative. Update it with this roadmap, CHANGELOG.md and DECISIONS.md at meaningful milestones; commit logical verified batches and push reviewed source under AGENTS.md.

| Stage | Deliverables | Exit criteria / current state |
|---|---|---|
| 1. Foundation | Recoverable original inventory, repository, design and validation | Complete; existing recovery archives retained |
| 2. Curated gameplay foundation | Scripting/claims, engineering/storage, winter/worldgen/dimensions, later combat/magic; experimental packaging | Framework/storage user passes retained. Winter implemented and headless tested. Limited client comfort passed; extended play, Linux/two clients, remaining content batches and final approved lock still open |
| 3. Progression vertical slice | Independent personal/world state, introductory branch, multi-role project, capped reward | Persistence, duplicate prevention, late joins, alternate roles and rollback pass before scaling quests or minting economy |
| 4. Integrated gameplay batches | Balanced food/building, engineering, melee/firearms/magic and expeditions | Exact pins, practical demos, scoped client/server tests and measured performance per batch |
| 5. Original campaign/questbook | Six-act shared campaign, optional specializations, meaningful ~350 quests, economy/calendar | Stable IDs, tested reward scope, equal noncombat contribution and readable visual language |
| 6. Presentation/release | Original menus/art, tested visual presets, native systemd deployment, exports/upgrades | Clean installs, rights review, Linux recovery rehearsal and 5–10-player soak |

Next: finish the remaining short [winter demo checks](M2-WINTER-CHECKPOINT.md) and deploy the [experimental server](../server/README.md) in user-operated LXC. Investigate the captured FTB map null-state path and JER null-trader path without blocking all development on nonfatal warnings. Final selection has 301 active JARs; 60 included server candidates still lack verified publisher side labels despite successful collective bootstrap.

After winter acceptance, use the [combat/magic plan](NEXT-GAMEPLAY-BATCH.md): TaCZ replacement evaluation, melee baseline, Ars utility, then optional Iron's. Skills/economy depend on the independent progression prototype. Produce working Create/AE2 demonstrations before requesting complex user tests; slicing/trains do not gate unrelated work. Review the [questbook proposal](QUESTBOOK-STYLE.md) before authoring a small original tutorial slice, not hundreds of generated nodes.

All current worlds are disposable. Chronicles is a scaffold; no legacy migration or routine fresh full backup gate. Final client CurseForge export, approved lock, asset rights, visual presets and production multiplayer certification remain future deliverables.
