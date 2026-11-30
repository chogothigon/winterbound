# WinterBound

Community Christmas survival sandbox for 5–10 friends. Hardcore players should have more depth, not more importance.

This repository lives inside a playable CurseForge development instance. Milestone 1 establishes recovery, provenance and development conventions. It is not a finished WinterBound release. The inherited gameplay and questbook are still active; the inherited sponsor title layout has been quarantined, with the vanilla title screen as the expected fallback pending launch verification.

Platform: **Minecraft 1.20.1 / Forge 47.4.6 / Java 17**. No mod versions were changed. The observed instance contains **301 mod JARs**, eight resource-pack archives and four base shader archives. Installation sides and runtime compatibility are not yet approved.

## Start here

- [Current project status](docs/PROJECT_STATUS.md) is the authoritative development handoff; maintain it with the changelog, roadmap and decision log at every meaningful milestone.
- [Design specification](design/SPECIFICATION.md) and [complete original project brief](design/PROJECT-BRIEF.md).
- [Original workspace and retained content](docs/WORKSPACE-AUDIT.md).
- [Roadmap](docs/ROADMAP.md), [decisions](docs/DECISIONS.md), [compatibility matrix](docs/COMPATIBILITY.md).
- [Research and adopted patterns](docs/RESEARCH.md).
- [Packaging and proposed lock](docs/PACKAGING.md), [separate progression prototype](docs/PROGRESSION-PROTOTYPE.md).
- [Recovery](docs/RECOVERY.md), [testing checklist](docs/TESTING.md), [foundation test record](docs/VALIDATION.md).
- [Installed mod table](docs/inventory/mods.csv) and [machine inventory](mods.observed.json).

## Development commands

Run from this directory using PowerShell 7 and Node.js 22+:

```powershell
node tools/validate.mjs
node tools/validate.mjs --instance
& ./tools/Update-Inventory.ps1
& ./tools/New-Baseline.ps1
```

The first command works on a source-only checkout and in CI. Instance validation also reads private launcher metadata, hashes installed artifacts, and checks every original file against its baseline or quarantine copy. Inventory refresh is an intentional source update; review its diff. Baseline creation captures private runtime files and verifies every ZIP entry; keep the game closed.

Launch the existing WinterBound profile through CurseForge for playtesting. Do not move the runtime directories. Java was not available on the shell PATH during setup; the launcher's selected Java runtime still needs verification.

## What Git contains

Authored project documentation, tools, sanitized metadata inventory, CI, inert KubeJS layout and future explicitly reviewed runtime overrides. Private baselines and quarantines live in ignored `.winterbound/`. Third-party JARs, packs, inherited config files, existing quest narratives, saves, maps, credentials, personal settings and launcher profile metadata remain local and are ignored.

A fresh Git checkout is **not yet an independently installable client or server**. Milestone 2 must resolve the exact release lock, review inherited settings/assets and implement downloading and packaging. The original manifest.json remains locally unchanged as provenance; it still identifies Christmas Chronicles and is not a WinterBound release manifest. The configured private repository is [chogothigon/winterbound](https://github.com/chogothigon/winterbound); standing instructions authorize pushing verified milestones there. See PROJECT_STATUS.md for the current phase, evidence and remaining limits.
