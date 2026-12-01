# WinterBound handoff — 2026-12-01

Read [AGENTS](../AGENTS.md), [status](PROJECT_STATUS.md), [0.4.0 brief](../design/REBUILDING-THE-NORTH-BRIEF.md), roadmap and decisions. **0.4.0-dev Rebuilding the North is in progress**. Framework hardening is the first completed batch; the full milestone remains unfinished.

- Branch `claude/project-thread-nhqvuo`; public authorized origin https://github.com/chogothigon/winterbound. Main stays alpha.4 (`599cb2e`); no merge/default-branch changes.
- MC1.20.1/Forge47.4.6/Java17,310 JARs. No mod changes in hardening. Lightman's Currency1.20.1-2.3.0.6 (CF9048567) and Pufferfish Skills0.19.2 Forge (CF9101387) are privately staged, not installed. Economy first, then skills replacing inert Default Skill Trees.
- Ledger schema3 migrates earlier data. All161 prior active IDs preserved,2 added for own-brazier mastery (65 quests). Maintain ownership history/expanded ranges; never rerun private one-off ID/ritual migration writers.
- Progression tests:16 scenarios +33 embedded assertions; quest validator:20 fixtures. CI includes these, no routine server-package rebuild.
- [Actual client evidence](testing/rebuilding-framework-01.json): contract, routing, normal save/reopen and pending delivery/replay pass. Own-brazier detection unrun. Fake/spectator/interruption coverage is adapters only. No crash-atomicity claim.
- All dedicated/headless/Linux/LXC/multiplayer runtime deferred (ADR-017), never a current blocker. Preserve historical server tools/reports.

Minecraft was saved and closed after hardening. Private disposable copy `saves/WB-Dev-M4-Hardening`, copied from WB-Dev-Alpha5. Source player was already dead from old cold exposure; agent respawned and applied long grace for ledger tests, not winter balancing evidence.

Existing offline launcher: `node tools/dev/Launch-DevClient.mjs --world WB-Dev-M4-Hardening --console`. It uses installed Java/Forge without launcher credentials, not a dedicated server. This session's Computer Use uses the installed skill's @oai/sky via Node REPL, not PowerShell UI helpers. Activate returned Minecraft window before capturing; inactive captures may show foreground apps. Never act on other apps/security dialogs.

`m4_framework` replaces inventory/progress in a disposable world. First mark wb_dev, manually run permission-4 `/winterbound resetledger confirm`, then the function. Reset deliberately cannot parse at default permission2 inside functions. `m4_persistence` follows a normal save/reopen. Inherited private demo load tags re-add wb_dev on reload; production-simulation fixtures explicitly remove it. Probe commands/fixtures are excluded from overrides. Convert StringArgumentType labels explicitly with JS String(...) in Rhino. Full registry/player dumps remain ignored under local/winterbound, never public.

Refresh authored-reference evidence with `node tools/Update-QuestRegistryEvidence.mjs` only after actual current-client `/wbdev dumpregistries`; item tags remain syntax-only due Rhino/Java17 stream access. Other supported kinds use actual registries. Re-dump after mod/content batches. Author quests in JSON and regenerate via builder; no production in-game editor.

Run Update-Overrides, source/instance validators and appropriate logic tests, review staged private/rights boundaries, commit/push logical batches. Node inventory updater is available; PowerShell7-specific tooling is not. No fresh full backups. Current acceptance backlog is in status/roadmap; old alpha.5 next-step prose is historical.
