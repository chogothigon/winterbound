# Foundation validation record

## Winter World candidate — 0.2.0-alpha.4

Current automated entry points: `node tools/validate.mjs`, `node tools/validate.mjs --instance`, `node server/Build-Server.mjs --check`; syntax-check the winter script, builder and Python installer. The instance pass verifies current 301 artifact bytes, original archive/quarantines and 67 authored overrides. [Server report](testing/server-01.json) and [worldgen report](testing/worldgen-01.json) are runtime evidence separate from static checks. Limited client warmth/crop/persistence passed in [winter-01](testing/winter-01.json); extended balance, native Ubuntu and two-client verification remain open. Older counts/statuses below describe historical tests only.

Current alpha.3: [agent engineering evidence](testing/engineering-01.json) and [subsequent user report](testing/engineering-02-user.json). User reports storage/save-reload and non-excepted food/workshop checks passed. Slicing setup was inconclusive and train operation is unverified. Prepare working demonstrations before later retests; these optional checks do not block unrelated development. Dedicated-server tests remain unrun.

Current alpha.2 evidence: [user framework pass](testing/framework-01.json), [limited agent stability regression](testing/stability-01.json) and [checkpoint](M2-STABILITY-CHECKPOINT.md). The framework gate is released. Historical milestone 1/alpha.1 statements below remain records of what was known at those checkpoints, not current untested claims.

Historical milestone 1 results below remain as recorded. Current milestone 2 framework results and exact manual test steps are in [M2-FRAMEWORK-CHECKPOINT.md](M2-FRAMEWORK-CHECKPOINT.md) and [PROJECT_STATUS.md](PROJECT_STATUS.md). The inherited client now has an observed world load plus user-reported smoke-test passes; the newly installed framework candidate remains runtime untested.

Date: 2026-11-30. Environment: Windows live CurseForge instance, PowerShell 7 and Node.js. Minecraft was not launched by this task. Exact game artifact evidence is in mods.observed.json; the private baseline records original runtime hashes.

## Recoverable baseline — passed

Created `.winterbound/baselines/20261130T191530612Z.zip` before cleanup. Read back and SHA-256 checked all 5,650 ZIP entries. Retained per-file path/size/hash and archive hash manifest. Quarantine preflight checked all selected source hashes before any move; post-cleanup instance validation verified original bytes in place or quarantine. No permanent deletions.

## Mod and asset inventory — passed

301 installed JARs matched local CurseForge addon records and original manifest IDs. All 301 SHA-1 values matched metadata. No unmatched JARs, missing addon JARs or hash discrepancies. Calculated SHA-256 for each installed JAR and 12 asset ZIPs. Recorded embedded metadata, source URLs, CF IDs and raw dependencies where available. Kotlin for Forge is a language provider without normal mods.toml entries; inline lowcodefml wrappers are extracted separately. Exact dependency resolution, nested-library inventory completion and installation-side review remain pending.

Repeated tools/Update-Inventory.ps1 and compared hashes of all four generated outputs: identical bytes.

## Source validation — passed

`node tools/validate.mjs` checked platform/inventory agreement, record/hash/source fields, reconciliation, release override rules and Git-eligible path/size/credential patterns. No third-party binaries or private runtime files were eligible for the initial source commit. This is a targeted heuristic credential check plus path review, not a comprehensive secret scanner. Source-only CI uses the same command; the workflow has not run on GitHub and no remote was configured.

## CurseForge instance structure — passed

`node tools/validate.mjs --instance` verified profile name/platform/valid flag, original manifest platform, .curseclient marker, runtime directory locations, actual JAR/asset bytes, selected shader existence, baseline archive hash and every original file's unchanged/quarantined bytes. minecraftinstance.json, manifest.json, saves, all JARs, existing quest definitions and personal options remained byte-identical to baseline.

This establishes structural preservation, not a successful post-change game launch. Vanilla-menu fallback after moving the FancyMenu layout still requires the smoke test.

## Git and documentation review — passed before initial commit

Tracked scope is authored documentation, tools, CI, inert KubeJS README, project metadata and sanitized inventory. Inherited configs/quests, downloaded mods/packs, worlds, maps, logs, player caches, server lists, launcher metadata and private baseline/quarantine remain ignored. Reviewed staged paths and whitespace before committing. Authored relative documentation links were checked after this record was created.

## Runtime compatibility — not run

- CurseForge launch/main-menu/world smoke test.
- Verification of launcher's actual Java 17 runtime (Java was absent from shell PATH).
- Forge loader dependency/range resolution and exact Create addon runtime compatibility.
- Ubuntu LXC headless server boot, systemd stop/save, two-client multiplayer and voice networking.
- Independent personal/community progression prototype, reward durability and late-join behavior.
- Worldgen density, recipe/reward balance, performance and visual preset tests.

Use docs/TESTING.md to record these separately. No installed mod or full questbook changes were made. The initial release lock, downloadable client/server release build and production progression system are next-milestone work.
