# Development tools

PowerShell scripts require PowerShell 7. Node validator requires Node 22+ and Git; no npm install or third-party packages are needed.

| Tool | Purpose |
|---|---|
| New-Baseline.ps1 | Private runtime snapshot and full ZIP-entry SHA-256 verification |
| Update-Inventory.ps1 | Refresh mods.current.json/current-mods.csv from bytes, embedded metadata, CurseForge and additions.json; preserve original mods.observed.json |
| Install-Framework.ps1 | Download and verify the four pinned framework additions into ignored staging; -Install adds only missing files with Minecraft closed |
| Update-Curation.mjs | Regenerate all-301 decisions/table from tracked publisher evidence and reviewed design rules |
| Quarantine-CuratedMods.ps1 | Apply dependency-safe REMOVE decisions with verified baseline hashes and checked recovery paths; refuses existing destinations |
| Write-RecipeRepairs.mjs | Regenerate original scoped recipe data from the reviewed repair ledger |
| Invoke-FoundationCleanup.ps1 | One-time exact-path quarantine, verifying baseline hashes before moving anything |
| Update-Inventory.mjs | Node port of Update-Inventory.ps1 for machines without PowerShell 7; same outputs |
| Apply-Keymap.mjs | Apply config/winterbound/keymap.json to Default Options keybindings (`--live` also updates options.txt, `--check` lists conflicts) |
| dev/Launch-DevClient.mjs | Offline development launch of this instance into a named disposable save (`--world`, `--console`); no launcher credentials |
| dev/GameInput.ps1 | Background key/click/chat-command input and window captures for the dev client (Windows PowerShell 5.1) |
| dev/Install-DemoFunctions.mjs | Copy a world to WB-Dev-<name> and install tools/demos functions; optional one-time autorun |
| Build-Questbook.mjs | Generate FTB Quests SNBT from questbook/*.json and validate IDs, dependencies, items, layout and scope (`--check` validates only) |
| Update-Overrides.mjs | Refresh release-overrides.json hashes (normalizing text) and add entries with `--add <path>` |
| validate.mjs | Source/Git hygiene checks; add --instance for launcher, hashes and original-file preservation |

The framework installer downloads only the four recorded artifacts; no tool publishes content, modifies other instances or generates the full questbook. Review inventory diffs before committing. See docs/RECOVERY.md for restoration. The baseline script excludes authored development directories; preserve those through Git, and use the private archive for original runtime content. This batch still requires the manual tests in docs/M2-FRAMEWORK-CHECKPOINT.md.
