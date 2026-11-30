# WinterBound

Community Christmas survival sandbox for 5–10 friends. Hardcore players should have more depth, not more importance.

This repository lives inside a CurseForge development instance. **Framework and engineering storage/regression checks passed user testing. Optional Slice & Dice and train operation remain unverified; known log issues and server testing remain open.** See [current status](docs/PROJECT_STATUS.md) and the [engineering checkpoint](docs/M2-ENGINEERING-CHECKPOINT.md). The full gameplay foundation remains in progress.

Platform: **Minecraft 1.20.1 / Forge 47.4.6 / Java 17**; bundled Temurin 17.0.21.1 was observed. Version **0.2.0-alpha.3** contains **303 JARs**: original 301 plus eight additions minus six quarantined extra optimizers. All original files have curation decisions, but server sides and final release compatibility remain unapproved.

## Start here

- [Current project status](docs/PROJECT_STATUS.md) is the authoritative development handoff; maintain it with the changelog, roadmap and decision log at every meaningful milestone.
- [Design specification](design/SPECIFICATION.md) and [complete original project brief](design/PROJECT-BRIEF.md).
- [Original workspace and retained content](docs/WORKSPACE-AUDIT.md).
- [Roadmap](docs/ROADMAP.md), [decisions](docs/DECISIONS.md), [compatibility matrix](docs/COMPATIBILITY.md).
- [Research and adopted patterns](docs/RESEARCH.md).
- [Packaging and proposed lock](docs/PACKAGING.md), [separate progression prototype](docs/PROGRESSION-PROTOTYPE.md).
- [Recovery](docs/RECOVERY.md), [testing checklist](docs/TESTING.md), [foundation test record](docs/VALIDATION.md).
- [Current installed mod table](docs/inventory/current-mods.csv), [current candidate inventory](mods.current.json) and [eight additions](docs/inventory/additions.json). The [original inventory](mods.observed.json) is preserved separately.

Chronicles is a starting scaffold: inherited mods, quests and world design may be reworked around WinterBound. All current worlds are disposable. Reuse existing recovery artifacts rather than creating routine full backups. Confectionery leads the festive food-factory direction; optional slicing/trains do not block unrelated development.

## Development commands

Run from this directory using PowerShell 7 and Node.js 22+:

```powershell
node tools/validate.mjs
node tools/validate.mjs --instance
& ./tools/Update-Inventory.ps1
& ./tools/New-Baseline.ps1
```

The first command works on a source-only checkout and in CI. Instance validation also reads private launcher metadata, hashes installed artifacts, and checks every original file against its baseline or quarantine copy. Inventory refresh is an intentional source update; review its diff. Baseline creation captures private runtime files and verifies every ZIP entry; keep the game closed.

Launch the existing WinterBound profile through CurseForge for playtesting. Do not move the runtime directories. Java is absent from shell PATH, but the actual bundled runtime was verified as Java 17.0.21.1. Source validation does not prove the new scripts execute; follow the checkpoint's runtime tests.

## What Git contains

Authored project documentation, tools, sanitized metadata inventories, CI, original KubeJS smoke scripts and a single original quest chapter. Private baselines and quarantines live in ignored `.winterbound/`. Third-party JARs, packs, inherited config files/quest narratives, saves, maps, credentials, personal settings and launcher profile metadata remain local and are ignored.

A fresh Git checkout is **not yet an independently installable client or server**. Milestone 2 must finish the curated release lock, reviewed overrides and full packaging. tools/Install-Framework.ps1 can reproduce the eight pinned additions (use -Batch for one batch) on an existing baseline. Original manifest.json remains local provenance and is not a WinterBound release manifest. The authorized repository [chogothigon/winterbound](https://github.com/chogothigon/winterbound) is **public**; only reviewed source is published. Local recovery archives, personal/runtime files and third-party content stay private. See [PROJECT_STATUS.md](docs/PROJECT_STATUS.md) for the current phase and limits.
