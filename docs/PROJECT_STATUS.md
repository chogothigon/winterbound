# WinterBound project status

Last updated: **2026-11-30**. Version **0.2.0-alpha.1** ([pack.json](../pack.json)). Phase: **milestone 2 in progress; framework batch 1 installed as an experimental candidate; manual runtime test required before dependent changes**. The full curated gameplay foundation is not complete.

The repository is the authoritative development handoff. Read [AGENTS.md](../AGENTS.md), [roadmap](ROADMAP.md), [changelog](../CHANGELOG.md), [decisions](DECISIONS.md), [design](../design/SPECIFICATION.md), the [complete project brief](../design/PROJECT-BRIEF.md) and the [milestone 2 brief](../design/MILESTONE-2-BRIEF.md). The authorized repository [chogothigon/winterbound](https://github.com/chogothigon/winterbound) is now **public**, explicitly authorized by the user and confirmed through the GitHub connector. Private runtime/recovery material stays excluded.

## Completed work

- Milestone 1 foundation and authoritative status tracking: commits `0d0e10b` and `62162d3`. Original inventory, verified recovery, instructions, design/research, validation/CI and narrow reversible branding/shader cleanup are retained.
- Began milestone 2 by confirming Minecraft closed, rechecking the original recovery archive hash and verifying the actual CurseForge-bundled Temurin **17.0.21.1+2** runtime. Launched the inherited client and observed the disposable **Test** world with snow and shaders. The user reported inventory/JEI, questbook, save/quit and reload checks passed.
- Captured a fresh verified pre-batch checkpoint, then installed only the four scripting/claims additions below. No original mods were removed or upgraded.
- Added original item registration, recipe integration, loot modification and one rewardless smoke quest; added pinned batch-download reproduction and adapted validation for intentional live runtime changes.
- Stopped desktop automation when the physical Escape key stopped Computer Use. The new batch has not been launched/tested. Dependent gameplay work is held at the [framework checkpoint](M2-FRAMEWORK-CHECKPOINT.md).

## Current mod selection and significant changes

Minecraft **1.20.1**, Forge **47.4.6**, Java **17**. **305 installed JARs**: original 301 unchanged plus KubeJS Forge **2001.6.5-build.26**, Rhino Forge **2001.2.3-build.10**, LootJS Forge **1.20.1-2.13.1** and FTB Chunks Forge **2001.3.6**. These four are **TEST** candidates, not approved release selections. Existing FTB/Architectury lower bounds were inspected; actual integrated/dedicated runtime behavior remains pending.

Exact filenames, versions, source IDs, hashes, raw dependency declarations and side evidence: [mods.current.json](../mods.current.json), [current-mods.csv](inventory/current-mods.csv), [additions.json](inventory/additions.json). The [original inventory](../mods.observed.json) remains intact. Three downloads matched publisher SHA-1/SHA-512; FTB Chunks has an exact official file reference and a locally calculated initial pin, without an independent publisher checksum. Metadata installation sides for the additions are recorded; inherited sides remain unreviewed.

All-301 curation decisions have **not yet been completed**. Existing Create 6.0.8/addons, guns, magic gaps, food/building/wildlife, worldgen/dimensions, shaders and optimizers remain at the inherited baseline. No AE2, new firearms, melee/skills, magic, currency or cold-survival mods were installed. No worldgen, permanent-winter, farming or visual-preset changes were made. Existing Christmas Chronicles quest content remains local; one original WinterBound Workshop chapter was added alongside it. No complete questbook was authored.

## Architectural and gameplay decisions

[ADR-010](DECISIONS.md) authorizes reviewed source publication to the existing public repository while keeping local/private and third-party content excluded. [ADR-011](DECISIONS.md) establishes this small framework batch and its manual test gate. Original observation and current candidate inventory are separate; neither is an approved release lock.

The Workshop Sample is a valueless test item, not currency, campaign credit or an unlock. Its paper/snowball recipe and snow-block drop test scripting; the compass edit preserves the material cost while accepting the Forge iron-ingot tag. The single quest detects a sample without consuming it or granting a reward. It uses ordinary FTB team progression; independent personal/world state remains a proposal requiring the [progression prototype](PROGRESSION-PROTOTYPE.md).

The core design remains Christmas-centered cooperative survival where hardcore players gain depth rather than greater importance. Final firearms ecosystem, magic expansions, dimension roster, economy representation, winter/fertility rules and optional claim/progression party policy remain undecided. [COMPATIBILITY.md](COMPATIBILITY.md) retains the initial audit concerns.

## Known compatibility issues and bugs

- New four-mod batch and smoke scripts: **runtime untested**, including custom item registration, actual crafting/loot, quest detection and claims.
- Inherited logs: AllTheLeaks constructor initialization error; competing optimizer/worldgen/render mixins; missing Mowzie grottol models; Amendments/Cataclysm music-disc mask mismatch. These did not block the observed baseline world load; impact is unresolved.
- Create addon binary compatibility, standalone/nested dependencies and server installation sides need the comprehensive audit.
- Snowy's constant snow and Serene Seasons' spring/offline progression need a coherent temperature/fertility/holiday policy. The EuphoriaPatcher 1.7.8 versus selected generated shader patch 1.7.4 discrepancy remains unresolved.
- The inherited advent calendar uses personal playtime, and inherited titles/narratives/rewards still need replacement. Existing structure/worldgen and optimization overlap remains uncurated.
- Three extra dimensions were registered during the baseline: Twilight Forest, Otherside and Afterdark. This is runtime evidence of registrations, not a reviewed dimension selection or expedition test.

## Client testing results

**Passed, baseline:** original recovery container hash; actual bundled Java 17.0.21.1 identification; observed disposable-world load with snow/shaders; user-reported inventory/JEI, questbook, save/quit/reload. The agent did not independently observe every baseline menu/test action. No broad gameplay or performance claim follows.

**Passed, framework checkpoint static checks:** pinned artifact hashes, source validation, current 305-JAR inventory, original recovery integrity and unchanged immutable inherited files, authored override hashes, JavaScript syntax checks, quest ID collision check, source/link/whitespace review and cached-download reproduction. See [checkpoint evidence](M2-FRAMEWORK-CHECKPOINT.md), [validation record](VALIDATION.md) and [test checklist](TESTING.md).

**Not run for new batch:** main-menu startup, script event execution, custom item/recipe/loot behavior, quest detection/persistence and FTB Chunks UI/protection. Physical Escape stopped Computer Use before the new launch. Follow the numbered manual test in [M2-FRAMEWORK-CHECKPOINT.md](M2-FRAMEWORK-CHECKPOINT.md); do not treat static passes as runtime compatibility.

## Server testing results

**Not run:** dedicated Forge boot, Ubuntu LXC/systemd, two-client joins, grave/PvP/claims behavior, voice audio/networking, independent community progression, persistence crash cases and performance. The [systemd example](../server/winterbound.service.example) is still inert scaffolding. No complete server package or approved server artifact selection exists.

## Outstanding tasks and blockers

1. **Immediate gate:** manual client test of the installed framework candidate. Report numbered results and relevant private log excerpts, then close Minecraft before further mod changes. Stop and diagnose failures before installing larger systems.
2. Assign all 301 inherited mods KEEP/REMOVE/REPLACE/UPDATE/TEST/DEPENDENCY with concise reasons, exact versions, side/dependency evidence; quarantine removals reversibly. This audit remains outstanding, not silently approved by baseline boot.
3. Introduce engineering/storage, selected combat/magic/economy, winter/cold/farming, worldgen/dimension and visual batches, each with runtime checks. Preserve useful casual content. Review the specific Create addons against 6.0.8.
4. Resolve the exact approved release lock and full packaging workflow. [release-overrides.json](../release-overrides.json) includes only four authored smoke files; it cannot reproduce all inherited settings. A fresh Git checkout is not independently playable. [Install-Framework.ps1](../tools/Install-Framework.ps1) reproduces only this batch on an existing baseline.
5. Expand successful-pack research before major gameplay architecture, then run native server/two-client tests. Follow with the personal/community progression vertical slice before broad quest writing.

Original recovery remains at `.winterbound/baselines/20261130T191530612Z.zip` (5,650 files). Fresh pre-batch recovery is `.winterbound/baselines/20261130T195247814Z.zip` (4,743 files), both private and verified. Baseline logs and personal/live data are local-only; remote reviewers must use sanitized evidence and cannot reconstruct the inherited runtime from this source alone.

## Recommended next steps

Complete the framework manual test first. After it passes, resume milestone 2 curation and logical feature batches; resolve each new failure at its batch boundary. Keep permanent multiplayer worlds unfinalized until worldgen/dimension decisions have actual tests. The full playable curated foundation remains the current milestone objective, followed by the separate progression vertical slice.

## Relevant implementation files

- [Item registration](../kubejs/startup_scripts/00_workshop_sample.js), [recipes](../kubejs/server_scripts/00_workshop_recipes.js), [loot](../kubejs/server_scripts/01_workshop_loot.js), [original quest](../config/ftbquests/quests/chapters/winterbound_workshop.snbt).
- [Current inventory](../mods.current.json), [original inventory](../mods.observed.json), [addition source pins](inventory/additions.json), [mutable-state policy](inventory/development-changes.json), [authored override allowlist](../release-overrides.json).
- [Batch downloader/installer](../tools/Install-Framework.ps1), [inventory tool](../tools/Update-Inventory.ps1), [validator](../tools/validate.mjs), [source CI](../.github/workflows/validate.yml).
- [Manual checkpoint](M2-FRAMEWORK-CHECKPOINT.md), [testing](TESTING.md), [compatibility](COMPATIBILITY.md), [packaging proposal](PACKAGING.md), [research](RESEARCH.md), [recovery](RECOVERY.md).

Publish only reviewed source to https://github.com/chogothigon/winterbound. This checkpoint's source commit must be labeled **experimental / static-validated / runtime pending**. Consult Git history/remote tracking and GitHub Actions for actual publication/hosted check status; no hosted CI result is implied by this file.
