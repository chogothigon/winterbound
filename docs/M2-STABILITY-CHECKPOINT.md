# Milestone 2 stability checkpoint — 0.2.0-alpha.2

2026-11-30. The framework alpha.1 gate **passed all user tests**, corroborated by clean script loading; see [framework report](testing/framework-01.json). This batch has an **agent-observed limited client pass with open issues**, not final milestone/release approval. See [stability report](testing/stability-01.json).

## Changes and evidence

- All 301 original JARs have initial decisions in [curation.csv](inventory/curation.csv) / [curation.json](inventory/curation.json): 183 KEEP, 49 DEPENDENCY, 62 TEST, six REMOVE and one planned REPLACE. Exact versions, dependency ranges, required owners and side evidence are recorded. Side candidates exist for 226 original files; 75 are unresolved. No original JAR is silently approved for server packaging.
- Six extra optimizer/policy layers were quarantined after all path/hash/dependency checks and a verified fresh baseline. [removals.json](inventory/removals.json) names every file/version/hash, reason and recovery path. Current installed count is 299. No casual content or dimension mod was removed; TFM's future replacement is still unapplied.
- Three original functional data overrides repair Festive Delight spring rolls (wheat dough tag), Christmas Delight marshmallow cocoa (installed namespace) and Alex's Delight barbecue (installed cooked loose moose rib). Nineteen already-unusable compatibility entries are disabled through empty Forge conditional alternatives, leaving valid recipes and owning mods in place. [recipe-repairs.json](inventory/recipe-repairs.json) gives every exact recipe ID.
- The agent launched through CurseForge, observed main menu and loaded the existing disposable **WB-M2-Framework** world with shaders. Startup/server scripts loaded cleanly. All 22 targeted missing-item recipe errors were absent. The world saved, returned to title and the client exited normally.

## Limits and open issues

Actual cooking/crafting of the repaired foods, a full post-save reopen cycle of this batch, performance comparison, dedicated server and two-client tests are unrun. This is not a clean-log or stability certification.

The run still emitted 47 FTB map-task exception summaries, JER villager trade/viewer errors, empty-template smithing fallbacks, model/disc-mask errors and one malformed rotten-flesh recipe. Removing the extra optimizers did not resolve the map issue. A detailed JER stack implicates a null trader in a treasure-map mixin; MCA is not established as the cause. Investigate these independently before final release.

## Reproduction and rollback

Run `node tools/Update-Curation.mjs` and `node tools/Write-RecipeRepairs.mjs` to regenerate reviewed outputs from tracked evidence. Run `& ./tools/Update-Inventory.ps1` and `node tools/validate.mjs --instance` to refresh/check local bytes. The original inventory stays immutable. CI regenerates curation and recipe files and checks their diff.

With Minecraft closed, restore the six exact files from their quarantine paths to mods/ to reverse the optimizer reduction. Revert the corresponding source commit/data overrides and inventory policy consistently; never delete or overwrite worlds. Pre-batch archive `.winterbound/baselines/20261130T205008930Z.zip` contains the prior 305-JAR state. No permanent deletion occurred.

## Useful follow-up playtests

In a disposable world, cook spring rolls in a Farmer's Delight pot, craft marshmallow cocoa with the Christmas Delight marshmallows, and craft the moose-rib barbecue variant. Confirm ordinary output/container behavior and no duplicate value loops. Also inspect FTB map rendering before/after a world reload and note visible symptoms separately from log exceptions. These tests complement the passed framework checks; they do not replace dedicated-server/multiplayer tests.
