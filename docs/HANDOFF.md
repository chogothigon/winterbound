# WinterBound handoff — 2026-12-01

Read [AGENTS](../AGENTS.md), [status](PROJECT_STATUS.md), [0.5.0 brief](../design/ECHOES-OF-THE-STAR-BRIEF.md), [roadmap](ROADMAP.md) and [decisions](DECISIONS.md). **0.5.0-dev Echoes of the Star: core content implemented**; live boss balance, demonstrations and visual review remain (see status).

- Branch `claude/project-thread-nhqvuo`; public origin https://github.com/chogothigon/winterbound. Main stays alpha.4 (`599cb2e`); no merge or default-branch change.
- MC 1.20.1 / Forge 47.4.6 / Java 17, 311 JARs (unchanged in 0.5.0).
- 279 quests / 19 chapters. Quest specs for 0.5.0 live in `questbook/specs/050-*.mjs`; add quests with `node tools/Add-Quests.mjs <spec.mjs>` (skips existing titles), then `node tools/Build-Questbook.mjs`. Never renumber IDs; retire replaced task IDs in `questbook/ids.json`. New chapter allocations: twilight, skies, hunts, collections.
- Campaign data in `25_campaign_definitions.js`: projects, `bosses` (participation radius/count), `activityAdvancements` (advancements verified as activity evidence), `fragmentSources`, `frostTokens`. The validator rejects possession/checkmark quests as fragment or token sources.
- New custom quest task families (35_quest_tasks.js; registry in `tools/lib/quest-inputs.mjs`): `winterbound_boss_<key>`, `winterbound_sky_survey_<n>`, `winterbound_gifts_<n>`, `winterbound_rituals_<n>`, `winterbound_shield_blocks_<n>`, `winterbound_gun_kills_<n>`, `winterbound_contributed_<project>`, `winterbound_fragment_finder`, `winterbound_rail_journey`; FTB `structure` tasks are allowed (syntax-checked).
- Skill trees: edit `tools/Build-Skills.mjs`; all experience is now script-granted in `40_skills.js`. Textures: `tools/Build-Textures.mjs`.
- **KubeJS 6 pitfalls:** `event.cancel()` throws and ends the handler; call it last. In startup `ForgeEvents`, raw Mojang method names (e.g. `getDirectEntity`) are not remapped; use KubeJS accessors (`source.immediate`, `source.actual`, `entity.type`, `level.dimension`).
- Background input cannot hold a shield up or reliably switch hotbar slots; swap weapons with `/item replace entity @s weapon.mainhand ...` instead. Twilight bosses fully heal when they lose their target, so fight them in one continuous run.

## Client testing

Launch: `node tools/dev/Launch-DevClient.mjs --world WB-Dev-Echoes --console`; wait for `logged in with entity` in `logs/latest.log`. Drive with `tools/dev/GameInput.ps1 -Background -Steps "..."` (keys: `ESC`, not `ESCAPE`; left click is `click:x:y`). **Click coordinates are client-area (screenshot x−8, y−31). Item right-clicks need a `focus` step first.** Send one command per harness call when reliability matters; typed commands sometimes drop.

- `/reload` re-runs the dev datapack, which re-adds `wb_dev`; remove it again (`/scoreboard objectives remove wb_dev`) before anything that should earn progress, and use Survival. `wb_probe` enables damage logs without blocking progress.
- Act IV fixture: `/wbdev seedcampaign` (with wb_dev), remove wb_dev, Survival, `/function winterbound:m5_act4_00`. Boss mechanism: `/function winterbound:m5_boss_probe`. Live encounter: `/function winterbound:m5_live_naga` (assisted aim) on flat ground. Install fixtures into a world with `node tools/dev/Install-DemoFunctions.mjs WB-Dev-<name> [--from <world>]`.
- KubeJS player data is under `KubeJSPersistentData` (`/data get entity @s KubeJSPersistentData.winterbound_bosses`).
- `WB-Dev-Echoes` has keepInventory on and the Act IV ledger completed.

Refresh registry evidence after content changes: `/scoreboard objectives add wb_dev dummy`, `/wbdev dumpregistries`, then `node tools/Update-QuestRegistryEvidence.mjs`. Mods rewrite configs with CRLF; run `node tools/Update-Overrides.mjs` before committing.

All dedicated, headless, Linux/LXC and multiplayer runtime testing is deferred (ADR-017); record such checks in `docs/MULTIPLAYER-ACCEPTANCE.md`. No routine full backups. Minecraft was saved and closed at the end of this session.
