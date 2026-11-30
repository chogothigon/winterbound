# WinterBound project status

Updated **2026-11-30**. Version **0.2.0-alpha.3** ([pack.json](../pack.json)). Phase: **milestone 2 user storage/regression checks passed; optional slicing/train usability unverified; curation continues**. The complete curated gameplay foundation is still in progress.

The repository is authoritative. Start with [AGENTS.md](../AGENTS.md), [milestone brief](../design/MILESTONE-2-BRIEF.md), [design](../design/SPECIFICATION.md), [roadmap](ROADMAP.md), [changelog](../CHANGELOG.md) and [decisions](DECISIONS.md). The authorized [GitHub repository](https://github.com/chogothigon/winterbound) is public; local runtime/recovery data and third-party downloads remain private.

## Completed work

- Recorded [user engineering feedback](testing/engineering-02-user.json): all non-excepted checkpoint checks reported passed, including AE2 storage/save-reload and food/workshop regression. Slice & Dice could not be operated; train operation is conservatively unverified. Neither is established as a compatibility bug. No new game launch or JAR change in this feedback batch.
- Accepted the user's redesign clarification: Chronicles is a starting scaffold, all current worlds are disposable, and routine new full backups/save-continuity gates are waived. [AGENTS.md](../AGENTS.md), [recovery policy](RECOVERY.md) and ADR-014 govern future work.

- Added exact pinned AE2 **15.4.12**, required GuideME **20.1.15**, Slice & Dice **3.6.0** and Steam 'n' Rails **1.7.3 Create 6**. Inspected mandatory ranges before installation; Create stays **6.0.8**. Agent observed main menu, disposable-world load, AE2 recipe/guide and normal save/exit. [Engineering evidence](testing/engineering-01.json) and [functional checkpoint](M2-ENGINEERING-CHECKPOINT.md) distinguish the limited pass from unrun powered-network, slicing and train tests.

- Retained milestone 1 recovery/source foundation and milestone 2 framework implementation (`af759bd`). The user reported **all numbered framework tests passed**. Logs confirm startup/server scripts loaded with zero errors and all three registration markers. See [framework evidence](testing/framework-01.json).
- Reviewed **every original JAR**: 183 KEEP, 49 DEPENDENCY, 62 TEST, six REMOVE and one planned REPLACE. [Curation table](inventory/curation.csv) and [full decisions](inventory/curation.json) record versions, reasons, dependencies, required owners and side evidence. KEEP is design intent, not release certification.
- Matched 227 exact public inventory hashes to official Modrinth releases. 226 provide known publisher side candidates; **75 original JARs still have unresolved server sides**. [Normalized publisher evidence](inventory/publisher-evidence.json) is public/reproducible; no private inventory/runtime data was uploaded.
- Captured a fresh verified pre-change baseline, quarantined six optional optimizer layers, and added original data repairs for three foods plus disable wrappers for 19 already-invalid compatibility recipes.
- The agent launched the new 299-JAR client through CurseForge, observed main menu and loaded the existing disposable WB-M2-Framework world with shaders, then saved, returned to title and exited normally. All 22 targeted recipe errors were absent; startup/server script loading remained clean. [Stability evidence](testing/stability-01.json) states the limits.

## Current mod selection and significant changes

Platform remains **Minecraft 1.20.1 / Forge 47.4.6 / Temurin Java 17.0.21.1**. **303 installed JARs**: 301 originals plus eight additions minus six quarantined optimizers. [mods.current.json](../mods.current.json) and [current-mods.csv](inventory/current-mods.csv) pin current bytes; [mods.observed.json](../mods.observed.json) preserves the original 301.

Retained framework additions: KubeJS **2001.6.5-build.26**, Rhino **2001.2.3-build.10**, LootJS **1.20.1-2.13.1**, FTB Chunks **2001.3.6**. The first three are kept after user client passes; Chunks remains TEST because map-task exceptions recur despite successful UI/claim smoke tests. [Addition pins](inventory/additions.json) include exact source IDs/hashes and scoped client-test evidence; dedicated-server verification remains open.

Quarantined: AllTheLeaks **1.1.1**, BadOptimizations **2.4.1**, Fast Async World Save **2.6**, Limited Chunkloading **4.1**, Recipe Essentials **4.0** and Smooth Chunk **4.1**. [removals.json](inventory/removals.json) records full filenames, exact hashes, reasons and recovery paths. No festive, building, food, wildlife or dimension content mods were removed. TFM's bundle is a planned REPLACE, **not removed**; remove/rewrite its inherited quest/recipe references with the replacement. Legacy progression migration is not required for current disposable worlds.

[Recipe repairs](inventory/recipe-repairs.json) restore spring rolls, marshmallow cocoa and a moose-rib barbecue recipe using installed items/tags. Nineteen nonexistent-item compatibility entries are disabled individually; owning mods and valid recipes remain. All custom smoke content stays valueless/rewardless. AE2 is KEEP after the user storage/regression pass, with GuideME as its dependency; Slice & Dice and Steam 'n' Rails remain provisional TEST candidates. Already-installed Confectionery **1.1.0** is the primary festive chocolate/candy factory direction; Slice & Dice is an optional Farmer's Delight integration. No complete progression gates or balance changes were added. Connected and Copycats were researched only. New firearms, magic, skills, currency and cold-survival systems remain unimplemented.

## Architectural and gameplay decisions

[ADR-010–014](DECISIONS.md) cover public source publication, small tested batches, independent observation/current inventory, initial curation and conservative optimizer reduction. Prefer normal Forge save semantics and the established performance core; no benchmark or corruption claim justifies the reductions. Preserve casual breadth and repair integrations instead of dropping those roles.

Publisher environment labels are side candidates, not proof of safe dedicated-server installation. Unknown cases must be resolved before final server packaging. Runtime claims identify the actor and scope: user functional framework pass versus agent limited client-load/save/recipe-registration regression.

Inherited selections, quests, configurations and world design may be replaced wholesale to fit WinterBound. There is no current valuable-world migration requirement and no routine new full backup gate. Optional machine/train usability does not block unrelated work; prepare clear working demonstrations before another test handoff.

Personal FTB progression and a separate world-authoritative campaign ledger remain a **proposal** requiring the [progression prototype](PROGRESSION-PROTOTYPE.md). Currency representation, final gun/magic/skill choices, winter/fertility rules and final dimensions remain undecided. The goal remains Christmas-centered cooperative survival where hardcore players gain depth rather than greater importance.

## Known compatibility issues and bugs

- **FTB Chunks:** 47 map-task NullPointerException summaries recurred in the stability run. UI/claims passed user testing, but map rendering is not certified. No full root-cause stack was available in those summaries; do not claim optimizer removal fixed it.
- **JER villagers:** recurring trade-generation and recipe-viewer errors. A detailed trace shows a null trader in a treasure-map mixin; do not assume MCA alone is the cause. Retain TEST pending a targeted fix/replacement.
- **Recipes:** targeted 22 missing-item errors are gone. Another inherited recipe, `mobdropsrecipes_overworld:rotten_flesh`, has an uppercase/lowercase pattern-key mismatch. Several smithing recipes fall back to vanilla because KubeJS cannot parse empty templates. The user now reports the repaired-food checkpoint passed; no independent recipe-by-recipe log capture was supplied.
- **Additional alpha.3 observations:** EMF model-recreation limits and an ImmediatelyFast metadata error remain. Inspection traced the missing `compatible_features` field to the inherited Immersive Interfaces `pack.mcmeta`; the archive was not changed. No attribution of EMF messages or clean-log claim is made.
- **Visuals:** Mowzie grottol model and Amendments/Cataclysm disc-mask errors remain. Selected Euphoria patch **1.7.4** still differs from installed patcher **1.7.8**. No new visual preset was applied.
- **World:** Snowy constant snow, Serene Seasons' spring/offline fertility, actual temperature and holiday availability still need integration. Structure density and final dimensions remain unvalidated. Baseline registered Twilight Forest, Otherside and Afterdark; registration is not an exploration test.
- **Release:** 75 unresolved inherited server sides, nested dependency/version checks, rights review and runtime testing prevent an approved lock/release package. The original questbook/branding remains local alongside one original test chapter.

## Client testing results

**User report, engineering alpha.3 follow-up:** AE2 guide/JEI, storage with save/reload and repaired-food/workshop regressions passed under the user's "all tests" statement, excluding slicing and trains. Slicing was inconclusive due to setup/usability; train operation is unverified. Train rendering, dedicated server and performance are not certified. [Scoped report and interpretation](testing/engineering-02-user.json).

**Agent limited pass, engineering alpha.3:** 303-JAR startup and disposable-world load with shaders; inventory/JEI, AE2 wireless-terminal recipe and GuideME introduction opened; clean script loading; normal save/title/exit. All four additions loaded, but powered storage, slicing and trains were not exercised. [Exact artifact pins and limits](testing/engineering-01.json). These were the initial agent checks. The subsequent user report above supersedes the former blanket development gate; optional slicing/train tests remain deferred.

**User pass, framework alpha.1:** client startup, sample registration/crafting/loot, quest detection, compass recipe, FTB Chunks UI and claim/unclaim, disposable-world save/reload. Corroborated by zero script-load errors and registration markers in local logs. This is not a clean-log certification.

**Agent limited pass, stability alpha.2:** actual CurseForge startup to main menu; existing disposable-world load with shaders; clean script loading; 22 targeted recipe errors absent; normal world save/title return and client exit. Six original JARs are verified in quarantine, current hashes and original archive integrity pass. Actual repaired food crafting, post-save reopen, force-loading, PvP/graves and performance comparison are **not tested**. See [stability-01.json](testing/stability-01.json) and [checkpoint](M2-STABILITY-CHECKPOINT.md).

**Static pass:** source/inventory/override checks, deterministic curation and recipe generation, script syntax, unique smoke quest IDs, quarantine/baseline hashes and staged public-source hygiene. CI uses the same source checks and regenerates authored curation/recipe outputs; check GitHub Actions for actual run results.

## Server testing results

**Not run:** native Ubuntu LXC/systemd, headless dedicated Forge boot, two-client joins, voice audio/networking, multiplayer protection and community-state durability. [Server scaffolding](../server/README.md) is inert. No complete dedicated-server package or approved release lock exists.

## Outstanding tasks and blockers

1. Continue practical gameplay curation. Prepare small working slicing/train examples if retaining these optional integrations; verify their behavior without asking the user to solve unfamiliar setup. Diagnose FTB map/JER errors and the inherited recipe typo. Record limited passes honestly rather than waiting for every nonfatal legacy warning to disappear before unrelated research.
2. Resolve remaining server sides and nested dependencies, confirm exact Create addon compatibility, and introduce curated engineering/AE2, combat/magic, economy, winter/worldgen and visual batches with actual tests.
3. Complete reviewed overrides, approved exact lock and full client/server packaging. [release-overrides.json](../release-overrides.json) contains only authored smoke/repair data; it cannot reproduce all inherited settings. A fresh checkout remains independently unplayable.
4. Expand established-pack integration/progression research before major gameplay systems, then test native server/two clients. Use disposable seed/world tests until generation/dimension choices are validated; no important current worlds exist.
5. After the gameplay foundation, prove independent personal/community progression before full quest writing. No 350-quest generation during this milestone.

## Recommended next steps

Continue the remaining Create evaluation and combat/magic/economy/winter batches. Build the food direction around Confectionery; retain Slice & Dice and trains provisionally, with working demonstrations before any later user retest. Their deferred optional checks no longer pause unrelated changes. Rework inherited systems when justified, using current source/artifact records rather than preserving Chronicles for its own sake. All current worlds can be discarded. The 62 inherited TEST decisions and planned replacement remain explicit.

## Implementation and recovery references

- [Curation decisions](inventory/curation.json), [table](inventory/curation.csv), [publisher evidence](inventory/publisher-evidence.json), [generator](../tools/Update-Curation.mjs).
- [Quarantine tool](../tools/Quarantine-CuratedMods.ps1), [removal ledger](inventory/removals.json), [recipe ledger](inventory/recipe-repairs.json), [recipe generator](../tools/Write-RecipeRepairs.mjs), [authored data](../kubejs/data).
- [Framework scripts](../kubejs/README.md), [quest](../config/ftbquests/quests/chapters/winterbound_workshop.snbt), [current inventory](../mods.current.json), [validator](../tools/validate.mjs), [CI](../.github/workflows/validate.yml).
- [Testing](TESTING.md), [compatibility](COMPATIBILITY.md), [research](RESEARCH.md), [packaging](PACKAGING.md), [recovery](RECOVERY.md).

Original archive: `.winterbound/baselines/20261130T191530612Z.zip` (5,650 files). Pre-framework checkpoint: `20261130T195247814Z.zip` (4,743 files). Pre-stability checkpoint: `20261130T205008930Z.zip` (4,887 files). All are private verified local recovery artifacts. Logs live under ignored `.winterbound/m2/`; publish sanitized reports only. Source commits must distinguish user-tested framework, limited agent runtime regression and untested candidates.
