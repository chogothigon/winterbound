# Development roadmap

Updated **2026-12-01**. Current: **0.4.0-dev Rebuilding the North**, on existing development branch; main stays alpha.4. [Status](PROJECT_STATUS.md) describes implementation; [current brief](../design/REBUILDING-THE-NORTH-BRIEF.md) defines the milestone. Alpha.5 and0.3.0 are completed provisional foundations, not the next work queue.

| Current batch | State / exit criteria |
|---|---|
| Framework review | Implemented: scalable stable IDs/retirement, campaign-driven mirrors/graphs, registry checks, routing, schema3 eligibility/pending contracts. Client contract/routing/save-reopen and logic tests pass. Own-brazier detection still needs a focused live check. |
| Economy | Implemented isolated pilot, scoped GUI/native trade/finite stock/pending coin/reload passes;73 quests. Remaining wallet/bank/exchange/auction/visual checks. Pinned Lightman's Currency pin/dependencies, restricted mint/melt/mob/chest/bank income, Hearth Coin denominations, finite-stock player-shop demonstration, modest capped contracts. Separate-player ownership/theft/concurrency deferred. No trivial mint/buyback loop identified; exhaustive runtime audit remains open. |
| Skills | Exact Pufferfish Skills pin; quarantine inert inherited trees. Farmer/Builder relevant XP, supported modest perks, actual effect/respec/save-reload before more supported roles. No crafting gates or casual-role combat grind. |
| Specializations/Christmas | Expand73 provisional quests toward roughly150–180 meaningful total, with substantial intermediate branches. Dedicated storage, wildlife/companionship and market paths, restaurants, original manual+automated gifts/toys, cross-mod recipes. Stable IDs/readable theme. |
| Community | Northern Railway with food/building/engineering/magic routes, bounded accomplishments, tangible optional unlocks, several game-time contracts. Observatory/workshop preparation only if useful; no finale/real-world advent calendar. |
| Demos/client acceptance | Working Confectionery, valid slicer, two-station train, powered AE2, Ars crafting/Starbuncle, Iron's wheel, shield, shop and skills. Current quests/tasks/recipes/campaign/contracts/persistence/winter regression, in-game graph review and representative AI-on encounters. Frozen gallery is not encounter balance. |

Commit logical batches with status, changelog, decisions, evidence and overrides; publish reviewed source only to the authorized branch/destination. Static checks are not launches. Optional automation limits should yield prepared precise tests, not halt unrelated work.

Following stages:

1. Adventure/boss progression: deeper dimension paths, live encounter/style balance, rare equipment and exploration rewards; preserve noncombat alternatives.
2. Feature completion: original six-act campaign, about350 meaningful optional quests/100+ optional hours overall, community/presentation and later calendar/finale. Counts flexible, never filler quotas.
3. **Dedicated multiplayer compatibility/stabilization deferred until feature completion (ADR-017):** approved lock, packaging, Ubuntu LXC/systemd/Java17, two-client claims/graves/voice/project concurrency/reward durability, Linux paths and5–10-player soak. Run [multiplayer acceptance](MULTIPLAYER-ACCEPTANCE.md). No deployment, headless tests or routine server-package rebuilds now.
4. Release: clean client install/export, rights review, visual presets, recovery rehearsal and persistence checks.

Completed foundations: original inventory/recovery, framework/storage, winter/worldgen roster, alpha.5 combat/magic/keymap/recipes,0.3.0 independent campaign/64-quest foundation. Historical evidence stays in docs/testing; it does not certify later versions. All worlds disposable; no legacy migration or routine full-backup gate.
