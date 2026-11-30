# WinterBound project status

Last updated: **2026-11-30**. Project version: **0.1.0-dev** ([pack metadata](../pack.json)). Current phase: **milestone 1 foundation completed; development status and handoff requirements established; milestone 2 compatibility audit and exact lock next**.

This file is the current development handoff. Treat the repository and its implementation/test evidence as authoritative rather than relying exclusively on conversation history. Read this with the [changelog](../CHANGELOG.md), [roadmap](ROADMAP.md), [decision log](DECISIONS.md), [design specification](../design/SPECIFICATION.md) and [complete project brief](../design/PROJECT-BRIEF.md). Update it at the end of every meaningful milestone under [AGENTS.md](../AGENTS.md).

## Completed work

- Established a live-instance Git layout, source allowlist, text conventions, persistent project instructions, design documentation, CI and development tools. Foundation implementation commit: `0d0e10b`.
- Inspected the original instance and catalogued installed mods, pack archives, configuration paths and metadata. Created a private baseline of 5,650 original files, verifying every ZIP entry with SHA-256 before cleanup.
- Quarantined the inherited sponsor title layout and two explicitly outdated generated shader folders (1,027 files); nothing permanently deleted. Worlds, all mod JARs, existing quests, launcher metadata and personal options were preserved. See [workspace audit](WORKSPACE-AUDIT.md), [cleanup record](inventory/cleanup.json) and [recovery instructions](RECOVERY.md).
- Documented compatibility concerns, established-pack research, proposed lock/packaging strategy and acceptance requirements for independent personal/community progression. Created inert KubeJS layout and native-systemd server example; neither installs a gameplay system.
- Added this status handoff, synchronized documentation conventions and standing authorization to commit logical batches and push verified milestones to the configured private repository.

## Current mod selection and significant changes

Platform retained: **Minecraft 1.20.1 / Forge 47.4.6 / Java 17 target**. Java runtime selection still needs an actual launch check. **301 inherited JARs** are observed, with exact filenames, source project/file IDs, hashes and available embedded dependency metadata in [mods.observed.json](../mods.observed.json) and [mods.csv](inventory/mods.csv). All 301 match their recorded CurseForge SHA-1 and original manifest entries; [reconciliation](inventory/reconciliation.json) reports no missing/unmatched JARs or hash mismatches.

The observed inventory is **not an approved final mod selection or release lock**. No mods were added, removed or upgraded during foundation or this documentation milestone. Eight resource-pack archives and four base shader archives are catalogued in [assets.json](inventory/assets.json). Their inclusion in a release remains subject to source/rights review.

Significant existing content includes Create 6.0.8 with Crafts & Additions 1.3.3, Confectionery 1.1.0, Deco 2.0.3 and Interiors 0.6.0; extensive holiday content; Farmer's Delight/Croptopia; Sophisticated storage/backpacks; FTB Quests/Teams; boss and wildlife content; Twilight Forest; Just Enough Guns; Corail Tombstone; voice/pings; and an extensive visual/optimization stack. KubeJS/Rhino/LootJS, AE2, Cold Sweat, TaCZ, Ars Nouveau, Iron's Spells, Blue Skies, FTB Chunks and Lightman's Currency are among the proposed systems absent from this baseline. Use the [compatibility matrix](COMPATIBILITY.md) and complete inventory for exact evidence rather than treating this summary as a full lock.

## Architectural and gameplay decisions

Accepted decisions are recorded in [ADR-001–009](DECISIONS.md): preserve the live CurseForge layout and observed platform; keep private runtime state and inherited content outside Git; require verified recovery before destructive cleanup; distinguish observation from release approval; and maintain repository-based milestone handoffs with verified private-repository publication.

The design principle remains: **hardcore players gain more depth, not more importance**. Target a Christmas-centered cooperative sandbox for 5–10 friends, meaningful casual and advanced roles, roughly 350 branching quests and 100+ optional hours. Foundation work does not implement those gameplay targets.

Personal FTB progression plus a separate world-authoritative campaign ledger is a **proposal**, requiring a tested prototype for persistence, duplicate claims, party changes, late joins and crash consistency. A global FTB party is insufficient for independent personal progression. Currency representation, firearms ecosystem, final dimension roster and many exact mod choices are **undecided**. See [progression prototype](PROGRESSION-PROTOTYPE.md), [packaging proposal](PACKAGING.md) and [lock schema proposal](mods-lock.schema.json).

## Known compatibility issues and bugs

- **No post-foundation runtime verification:** dedicated-server sides, nested dependencies, actual Forge resolution and binary compatibility remain unreviewed; do not interpret valid hashes as compatibility approval.
- **Create addons:** check exact compatibility against 6.0.8. Confectionery lacks a declared Create dependency in the inspected metadata; Deco's version declaration and placeholder license need upstream review.
- **Winter integration:** Snowy constant snow and Serene Seasons' early-spring start/offline progression need coherent fertility, winter and holiday-date behavior.
- **Shaders:** EuphoriaPatcher 1.7.8 is installed while the selected generated Reimagined shader uses patch 1.7.4. Its existing selection was retained pending visual testing.
- **Questbook and branding:** inherited Christmas Chronicles title/narratives/rewards remain local. Its advent calendar measures player playtime, not shared real calendar dates. Vanilla title-menu fallback after sponsor-layout quarantine is expected but untested.
- **Content/performance:** overlapping structures/worldgen, numerous extra optimizers, Naturalist prerelease content and NPC/pathfinding load require curation and measurement. Default Skill Trees exists without the proposed Pufferfish's Skills mod.

These are audit concerns, design gaps or untested behaviors, not confirmed new runtime regressions. No new game crash was observed because the game was not launched during these milestones. Details: [COMPATIBILITY.md](COMPATIBILITY.md).

## Client testing results

- **Passed, foundation:** local structural validation of CurseForge metadata/platform, runtime directories, installed JAR/pack hashes, selected shader existence and all 5,650 original files unchanged in place or recoverable in quarantine. All archived entries were separately verified when creating the baseline.
- **Passed, foundation:** inventory regeneration produced byte-identical outputs. Source validation checked inventory consistency, Git hygiene and credential patterns; documentation links and staged whitespace were reviewed. Evidence: [VALIDATION.md](VALIDATION.md) and [validator](../tools/validate.mjs).
- **Passed, status-documentation update:** source validation, relative Markdown link checks and diff/whitespace review. Runtime files and mod selection were not changed.
- **Not run:** actual CurseForge startup, Java 17 runtime confirmation, main-menu fallback, disposable world creation/reload, shader/recipe/grave smoke tests and performance profiling. Use [TESTING.md](TESTING.md).

## Server testing results

**Not run:** native Ubuntu LXC headless Forge boot, actual server artifact-side resolution, systemd stop/save, two-client join/restart, voice networking, shared progression, reward durability and multiplayer performance. The [server example](../server/winterbound.service.example) is inert and not a tested deployment. No reproducible server package exists yet. See [server notes](../server/README.md) and [test checklist](TESTING.md).

## Outstanding tasks and blockers

1. Complete exact compatibility/dependency/side/license review and produce an approved release lock. [mods.observed.json](../mods.observed.json) is evidence, not that lock; [release-overrides.json](../release-overrides.json) is deliberately empty.
2. Review or replace inherited configurations/assets, then implement authorized downloading and reproducible client/server packaging. A fresh source checkout is not yet independently playable.
3. Run the client smoke test and establish a disposable Linux server with two matching clients before claiming runtime compatibility. Actual runtime selection and environments still need verification.
4. Prototype independent personal/community progression before writing the full questbook, currencies, contracts or calendar.
5. Curate worldgen/dimensions, winter/fertility, Create addons, gun ecosystem, magic, optimization stack and visual presets in logical testing batches; replace inherited branding/quests with original content afterward.
6. Ensure any separate reviewing ChatGPT conversation has access to the private repository. This session's GitHub connector returned 404 for it; authenticated local GitHub CLI access verified the repository successfully. A connector-access failure must not be mistaken for missing source.

Private baseline/quarantine and the playable inherited instance are local-only and intentionally excluded from Git. Remote reviewers can inspect sanitized inventory and test reports but cannot reproduce the runtime solely from this repository until milestone 2's lock and reviewed overrides are implemented.

## Recommended next steps

Begin [roadmap milestone 2](ROADMAP.md): audit the 301 observed artifacts and relevant candidates, resolve exact Create/support-library versions and installation sides, curate initial worldgen and optimization choices, and build an isolated candidate client/server pair. Run real startup/join/restart tests and record failures. Then prove the personal/community progression vertical slice before scaling gameplay and quest authoring.

For immediate playtesting, launch the existing WinterBound CurseForge profile and follow the client smoke tests in [TESTING.md](TESTING.md). Keep permanent worlds protected by the private baseline.

## Repository and implementation references

Private GitHub repository: [chogothigon/winterbound](https://github.com/chogothigon/winterbound). `origin` is configured there; `main` tracks `origin/main`. Repository privacy and default branch were confirmed through the authenticated GitHub CLI on 2026-11-30. Standing instructions authorize pushing verified milestones; consult Git history/branch status for publication state and GitHub Actions for hosted CI results. Local checks do not imply a hosted workflow passed.

| Implementation / evidence | Reference |
|---|---|
| Project version and platform | [pack.json](../pack.json) |
| Standing development and documentation rules | [AGENTS.md](../AGENTS.md) |
| Full requirements and design | [PROJECT-BRIEF.md](../design/PROJECT-BRIEF.md), [SPECIFICATION.md](../design/SPECIFICATION.md) |
| Current artifact inventory and differences from direction | [mods.observed.json](../mods.observed.json), [mods.csv](inventory/mods.csv), [COMPATIBILITY.md](COMPATIBILITY.md) |
| Inventory regeneration | [Update-Inventory.ps1](../tools/Update-Inventory.ps1) |
| Baseline creation and narrow quarantine | [New-Baseline.ps1](../tools/New-Baseline.ps1), [Invoke-FoundationCleanup.ps1](../tools/Invoke-FoundationCleanup.ps1) |
| Validation and CI | [validate.mjs](../tools/validate.mjs), [workflow](../.github/workflows/validate.yml), [VALIDATION.md](VALIDATION.md) |
| Release inputs and proposed schema | [release-overrides.json](../release-overrides.json), [mods-lock.schema.json](mods-lock.schema.json), [PACKAGING.md](PACKAGING.md) |
| Gameplay scripting scaffold | [kubejs/README.md](../kubejs/README.md) — no KubeJS mod or active scripts installed |
| Progression acceptance gate | [PROGRESSION-PROTOTYPE.md](PROGRESSION-PROTOTYPE.md) |
| Server scaffolding | [server/README.md](../server/README.md), [service example](../server/winterbound.service.example) |
| Research, history, decisions and planned work | [RESEARCH.md](RESEARCH.md), [CHANGELOG.md](../CHANGELOG.md), [DECISIONS.md](DECISIONS.md), [ROADMAP.md](ROADMAP.md) |
