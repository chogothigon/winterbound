# WinterBound handoff — 2026-12-01

Read [AGENTS](../AGENTS.md), [status](PROJECT_STATUS.md), [0.4.0 brief](../design/REBUILDING-THE-NORTH-BRIEF.md), [roadmap](ROADMAP.md) and [decisions](DECISIONS.md). **0.4.0-dev Rebuilding the North is substantially implemented**; demonstrations and some live checks remain (see status).

- Branch `claude/project-thread-nhqvuo`; public origin https://github.com/chogothigon/winterbound. Main stays alpha.4 (`599cb2e`); no merge or default-branch change.
- MC 1.20.1 / Forge 47.4.6 / Java 17, 311 JARs. Pufferfish's Skills 0.19.2 and Lightman's Currency installed; Default Skill Trees quarantined under `.winterbound/quarantine/m4-skills-01/`.
- 183 quests / 15 chapters. Add quests with `node tools/Add-Quests.mjs <spec.mjs>` (spec format in the tool header; it allocates and registers IDs and skips titles that already exist), then `node tools/Build-Questbook.mjs`. Never renumber existing IDs; retire replaced task IDs in `questbook/ids.json` (Gift Giver's old checkmark `5A27C4B18E939108` is retired).
- Skill trees: edit `tools/Build-Skills.mjs`, run it, commit the generated `kubejs/data/puffish_skills/`. Item textures: edit the character maps in `tools/Build-Textures.mjs`. Both have `--check` modes run by `tools/validate.mjs`.
- New custom quest tasks must also be listed in `tools/lib/quest-inputs.mjs` (customTasks). Current: first offering, ritual running/operated, gun practice, gift given, rode train, shield block, `winterbound_contract_<id>`.

## Client testing

Launch: `node tools/dev/Launch-DevClient.mjs --world WB-Dev-M4-Hardening --console` (the launcher returns once Java starts; wait for `logged in with entity` in `logs/latest.log`). Drive with `tools/dev/GameInput.ps1 -Background -Steps "..."`. **Click coordinates are client-area coordinates: subtract about 8 px (x) and 31 px (y) from screenshot positions.** New steps: `rclick:x:y`, `sclick:x:y`.

- The world re-adds the `wb_dev` objective on load; remove it (`/scoreboard objectives remove wb_dev`) before testing anything that should earn progress, then use Survival.
- Startup-script changes need a full client restart; server scripts reload with `/reload`; quests with `/ftbquests editing_mode true`, `/ftbquests reload`, then `editing_mode false`.
- Typed commands occasionally drop characters or a stray key opens another screen (TaCZ config, pause menu); screenshot when output is missing.
- Shield tests: the save holds a private datapack `wbtest` with `function wbtest:hit` (one zombie-sourced `/damage`); schedule it, then hold right-click.
- Rhino: never `const` inside loops or `try` blocks; prefer `forEach` callbacks.
- Mods rewrite authored configs with CRLF and extra newlines on launch; normalize (LF, single trailing newline) before committing and run `node tools/Update-Overrides.mjs`.

Refresh registry evidence after content changes: `/scoreboard objectives add wb_dev dummy` if absent, `/wbdev dumpregistries`, then `node tools/Update-QuestRegistryEvidence.mjs`. Full dumps stay in ignored `local/winterbound/`.

All dedicated, headless, Linux/LXC and multiplayer runtime testing is deferred (ADR-017); record such checks in `docs/MULTIPLAYER-ACCEPTANCE.md`. No routine full backups. Minecraft was saved and closed at the end of this session.
