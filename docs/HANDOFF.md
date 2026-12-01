# Handoff: where WinterBound stopped (2026-12-01, updated after the second session)

Pausing point for another agent or conversation. Read [AGENTS.md](../AGENTS.md) and [PROJECT_STATUS.md](PROJECT_STATUS.md) first; this page only says what was in flight and how to resume.

## State

- Branch `claude/project-thread-nhqvuo` on https://github.com/chogothigon/winterbound holds all alpha.5 and progression work. `main` is still at alpha.4 (599cb2e); the owner chose to leave it there for now.
- Version 0.2.0-alpha.5 "Steel and Sorcery", 310 JARs, plus an unreleased progression slice toward 0.3.0.
- Standing rule (ADR-017): no dedicated-server, LXC or multiplayer testing until the pack is feature-complete. Record such tests as deferred.
- `node tools/validate.mjs` and `node tools/validate.mjs --instance` pass. All worlds are disposable.

## Done in the last session

1. Alpha.5 combat/magic batch (TaCZ, Better Combat, Simply Swords, Epic Knights, Ars Nouveau, Iron's Spells), controls, settlement-safety configs and integration recipes. Evidence: [alpha5-01](testing/alpha5-01.json).
2. Community progression prototype (ADR-023): [ledger script](../kubejs/server_scripts/30_progression_ledger.js), [Hearth Offering Box](../kubejs/startup_scripts/10_community_blocks.js), and a [community chapter](../config/ftbquests/quests/chapters/winterbound_community_prototype.snbt) whose custom task mirrors the shared total. Evidence: [progression-01](testing/progression-01.json): 15/15 self-tests, three contribution routes with caps, milestone and one-time rewards, daily contract, save/restart, a second identity's catch-up, box contributions and the questbook bar completing at 300/300.

## Next steps, in order

1. **Done 2026-12-01:** audit log, crash-window test, second project (Winter Market) and the Your Craft: Sorcery personal chapter. See [progression-01](testing/progression-01.json).
2. **More personal chapters:** Steel (melee), Powder (gunsmithing) and Hearth (cooking/building), 3–5 quests each, using the same structure as `winterbound_craft_sorcery.snbt`. Keep quest IDs stable: prefix `5A27C4B18E93`, with block 5xxx for Steel, 6xxx for Powder and 7xxx for Hearth. Then decide whether finishing quests should also feed community projects.
3. **Live boss fights** per tier and style, following [COMBAT-TIERS.md](COMBAT-TIERS.md).
4. **Tutorials needing a human or focused window:** Ars spell crafting and Starbuncle courier, Iron's spell wheel, shield blocking damage, and Slice & Dice, train, Confectionery and AE2 demonstrations ([ALPHA5-DEMOS.md](ALPHA5-DEMOS.md)).
5. Then economy candidates (Lightman's Currency, Pufferfish's Skills), which come after the ledger is trusted.

## How to test without Computer Use

See the [dev workflow notes](../tools/README.md) and ADR-022.

- Launch: `node tools/dev/Launch-DevClient.mjs --world WB-Dev-Alpha5 --console` (offline; the WB-Dev-Alpha5 world exists locally only. Recreate one with `node tools/dev/Install-DemoFunctions.mjs WB-Dev-<name> --from WB-Winter-World-Demo`).
- Drive it: `powershell -File tools/dev/GameInput.ps1 -Background -Steps "cmd:/winterbound project;shot:name"`. Screenshots go to `.winterbound/dev-shots/`. Steps: `cmd`, `key`, `click`, `hover`, `lmb`, `rmb`, `lmbdown`, `wait`, `shot`.
- First join of a new name shows Minecraft Comes Alive setup screens. Click Accept (800,725), Done (538,733), Somewhere (513,430), then Next (800,575) about five times.
- Evidence: `[WB-PROBE]` damage lines and `[WinterBound ledger]` lines in `logs/latest.log` and `logs/kubejs/server.log`; command errors in `logs/debug.log`.
- Gotchas:
  - TaCZ guns only fire with a focused window.
  - Typed commands sometimes drop characters, so keep waits generous.
  - Mods rewrite authored TOMLs with CRLF on every launch. Renormalize to LF before committing; the validator compares normalized text.
  - Rhino rejects `const` inside `try` and repeated in loops.
  - `level.time` gives game time (`getGameTime` is not callable).
  - After `/reload`, run `/ftbquests reload` in editing mode so custom tasks rebind.
- There is no PowerShell 7: use `tools/Update-Inventory.mjs`. Exit the game with Esc, then Save and Quit (808,620), before editing mods or configs.
