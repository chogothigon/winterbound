# Development roadmap

Current: **0.3.0 "The Last Hearth" in progress** (questbook, community campaign, specialisations), building on the accepted 0.2.0-alpha.5 "Steel and Sorcery" (combat, firearms and magic foundation) on the accepted alpha.4 Winter World foundation. [Status](PROJECT_STATUS.md) is authoritative. Update it with this roadmap, CHANGELOG.md and DECISIONS.md at meaningful milestones; commit logical verified batches and push reviewed source under AGENTS.md.

**Standing workflow (ADR-017, 2026-11-30):** build the complete modpack first. Gameplay is tested in the local CurseForge client and disposable singleplayer worlds. Dedicated-server, Linux/LXC and multi-client tests are **deferred** to stage 6, recorded as deferred rather than failed, and never block earlier milestones. Server tooling in `server/` and alpha.4 headless evidence are preserved but not rebuilt per batch.

| Stage | Deliverables | Exit criteria / current state |
|---|---|---|
| 1. Foundation | Recoverable original inventory, repository, design and validation | Complete; existing recovery archives retained |
| 2. Curated gameplay foundation | Scripting/claims, engineering/storage, winter/worldgen/dimensions, combat/firearms/magic | Framework/storage user passes retained. Winter accepted as provisional foundation (remaining comfort/food/sled/boiler/natural-speed farming checks open, non-blocking). Alpha.5 adds TaCZ, melee, Ars Nouveau and an Iron's Spells candidate with client evidence |
| 3. Progression vertical slice | Independent personal/world state, introductory branch, multi-role project, capped reward | Source validation, automated logic tests and integrated singleplayer tests pass for persistence, duplicate prevention, late joins (simulated), alternate roles and rollback. Multi-player acceptance recorded for stage 6 |
| 4. Integrated gameplay batches | Balanced food/building, engineering, combat/magic tiers, expeditions, skills/economy candidates | Exact pins, practical demos, scoped client tests per batch |
| 5. Original campaign/questbook | Six-act shared campaign, optional specializations, meaningful ~350 quests, economy/calendar | Stable IDs, tested reward scope, equal noncombat contribution and readable visual language |
| 6. Multiplayer compatibility and stabilization | Approved lock, server package, native Ubuntu LXC/systemd deployment, two-client and 5–10-player tests | Deferred until stages 2–5 are substantially complete. Runs every deferred server/multiplayer test recorded in PROJECT_STATUS.md |
| 7. Presentation/release | Original menus/art, tested visual presets, client export, upgrades | Clean installs, rights review, Linux recovery rehearsal and soak |

## Alpha.5 batches and exit criteria (state 2026-11-30)

1. **Firearms (done, limited client pass)**: quarantine Just Enough Guns with a full reference audit; install pinned TaCZ base content only. Exit: client crafting, ammo, reload, aim, attachments, keybinds and shader rendering observed in a disposable world.
2. **Melee (done, limited client pass; shields vs live attacker open)**: Better Combat baseline, then Simply Swords and Epic Knights, Combat Roll only if justified. Exit: swords/axes, shields, two-handers, reach, animations, armor and firearm coexistence observed.
3. **Magic (installed; ritual and Iron's casting observed; spell crafting and Starbuncle open)**: Ars Nouveau with a working noncombat demonstration; Iron's Spells candidate after Ars passes. Exit: spell creation, source, farming/transport utility and support spell observed.
4. **Balance and integration (tier draft, frozen-boss damage gallery and first recipes done; live fights open)**: preliminary boss tier table, representative encounter tests, a small set of original cross-mod recipes and shared tags.
5. **Presentation and planning (done)**: 5–8 node original questbook visual test chapter inspected in game; progression prototype API plan.
6. **Stability**: keybinding scheme done; FTB Chunks / JER fixes still open.

Next milestone (0.3.0 progression slice): ledger prototype passing in singleplayer (ADR-023). Remaining: FTB Quests community-quest display, protected contribution block, crash and concurrency tests, live boss tier tests, remaining tutorials. See [status](PROJECT_STATUS.md).

Deferred to stage 6: Ubuntu LXC staging, two-client joins, claims/graves/voice, multiplayer sync of firearms/spells, raid balancing. Previously deferred Slice & Dice, train, Confectionery and AE2 demonstrations remain future tutorial material and do not block alpha.5.

All current worlds are disposable. Chronicles is a scaffold; no legacy migration or routine fresh full backup gate. One approved artifact lock and an explicit authored override allowlist will generate client and server outputs; client exports reference hosted files by project/file ID and server installation resolves permitted files and verifies hashes. Native Linux systemd deployment is the target; no Docker layer.

## 0.3.0 The Last Hearth (state 2026-12-01)

Done: hardened ledger and data-driven campaign; 64 original quests (Start Here 10, Winter Survival 5, The Endless Winter 5, Christmas Spirit 8, Hearth 6, Architecture 5, Engineering 7, Sorcery 5, Steel 4, Powder 4, Field Guide 3, First Expeditions 2); authoring tool; theme; economy and skills plans; deferred multiplayer list.
Open: live boss baselines (need a human or a focused window), demonstrations for Confectionery, Slice & Dice, trains and AE2, the economy pilot, the skills prototype, and a full in-game read-through of every quest.
