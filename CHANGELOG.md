# Changelog

## 0.2.0-alpha.1 — 2026-11-30 — experimental framework candidate

- Started milestone 2 with an observed inherited-world load and user-reported inventory/JEI, questbook, save/reload baseline passes; verified actual bundled Temurin 17.0.21.1 and the original recovery archive, then captured a fresh verified checkpoint.
- Added four exact pinned JARs: KubeJS 2001.6.5-build.26, Rhino 2001.2.3-build.10, LootJS 1.20.1-2.13.1 and FTB Chunks 2001.3.6. Preserved all 301 inherited JARs.
- Added original item/recipe/loot smoke scripts and one stable-ID quest with no currency or reward. Runtime behavior is untested; Computer Use was stopped with physical Escape before this batch's launch, so dependent gameplay work waits at an explicit manual test gate.
- Preserved original inventory separately from current candidate inventory; recorded reviewed addition pins, a repeatable batch installer and intentional mutable-runtime validation policy while retaining original archive integrity checks.
- Updated current instructions for the user-authorized public GitHub repository. Local runtime data, baselines, personal settings and third-party content remain excluded.

## 0.1.0-dev — 2026-11-30

- Added authoritative docs/PROJECT_STATUS.md and standing instructions to update it with the changelog, roadmap and decision log after every meaningful milestone, commit logical batches and push verified milestones to the configured repository (then private; public publication authorized for milestone 2).
- Established WinterBound development foundation without changing Minecraft, Forge or mod versions.
- Created and verified a private full-instance baseline before cleanup.
- Inventoried 301 JARs with SHA-256, CurseForge IDs/SHA-1 and embedded mod/dependency metadata; catalogued asset archives and inherited configurations.
- Added project instructions, design specification, roadmap, decisions, research, compatibility matrix, progression prototype acceptance plan and packaging proposal.
- Added PowerShell recovery/inventory/cleanup tooling, Node static and local instance validation, and source validation CI.
- Quarantined inherited sponsor title layout and two explicitly outdated generated shader directories; no permanent deletions.
- Kept existing worlds, quests, settings, all mods and launcher metadata in place. No game launch or dedicated-server compatibility claim.
