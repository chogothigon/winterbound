# Milestone 2 — framework batch 1 checkpoint

Version **0.2.0-alpha.1**, 2026-11-30. **Historical checkpoint: the user has now reported every numbered client test passed.** Local startup/server logs corroborate clean script loading and all three registration markers; see [framework-01.json](testing/framework-01.json). Dedicated server/two-client tests remain unrun and inherited recipe/map errors remain open. The current batch is described in [PROJECT_STATUS.md](PROJECT_STATUS.md).

## Runtime baseline

Minecraft was closed before testing and before installing this batch. The original 5,650-file recovery ZIP's SHA-256 was reverified. A fresh verified 4,743-file checkpoint was captured after baseline testing: `.winterbound/baselines/20261130T195247814Z.zip` with its adjacent per-file manifest. Different file counts reflect the earlier shader/menu quarantine and generated runtime changes; no baseline archive was overwritten.

CurseForge launched the inherited instance using its bundled `Install/java/java-runtime-gamma/bin/javaw.exe`. Executing the corresponding java.exe reported **Temurin 17.0.21.1+2**. The agent observed the disposable **Test** world loaded with snowy forest terrain and the selected Reimagined/Euphoria shader. The user created that disposable world and subsequently reported inventory/JEI, questbook, save/quit and reload checks all passed. The main-menu sequence was not independently observed by the agent; do not inflate this into a comprehensive gameplay or multiplayer pass.

The private log snapshot is `.winterbound/m2/runtime-baseline/client.log`. Raw logs contain account identifiers and local paths and must not be published. Sanitized inherited findings: AllTheLeaks constructor initialization error; optimizer/worldgen/render mixin conflicts; missing Mowzie grottol models; Amendments/Cataclysm music-disc mask mismatch; and Embeddium warnings about Oculus modifying internals. These did not prevent the observed world load; their long-term impact is unresolved. Runtime registered three extra dimensions: Twilight Forest, Otherside and Afterdark. No dimension/worldgen decision was applied in this batch.

## Installed changes

| Addition | Exact version | CurseForge project / file | Verification |
|---|---|---|---|
| KubeJS Forge | 2001.6.5-build.26 | 238086 / 8020595 | Official Modrinth version hVR2xUSr; publisher SHA-1/SHA-512 verified |
| Rhino Forge | 2001.2.3-build.10 | 416294 / 6186971 | Official Modrinth version uNALdylI; publisher SHA-1/SHA-512 verified |
| LootJS Forge | 1.20.1-2.13.1 | 570630 / 7551186 | Official Modrinth version wltVDhRB; publisher SHA-1/SHA-512 verified |
| FTB Chunks Forge | 2001.3.6 | 314906 / 6431735 | Exact official CurseForge CDN file; locally calculated SHA-256 pin, no independent publisher checksum obtained |

All original 301 JARs remain unchanged; total is **305**. Existing Architectury 9.2.14, FTB Library 2001.2.12 and FTB Teams 2001.3.1 satisfy the new files' inspected declared lower bounds. That is a metadata check, not Forge resolution or binary compatibility proof. FTB Quests/XMod Compat/Item Filters remain unchanged. Source IDs, URLs, licenses, hashes, sides and raw new dependencies are recorded in [additions.json](inventory/additions.json) and [mods.current.json](../mods.current.json). Distribute references/download plans, not these JARs.

The client distribution includes server-side scripts for integrated singleplayer. CurseForge lists these projects as Client & Server; Modrinth labels LootJS's client environment unsupported. LootJS is used on the logical server, not as a remote-client rendering feature. Actual integrated/dedicated behavior still needs the runtime gate; no server-side verification is claimed.

Authored examples:

- [Item registration](../kubejs/startup_scripts/00_workshop_sample.js): winterbound:workshop_sample using a vanilla snowball texture.
- [Recipes](../kubejs/server_scripts/00_workshop_recipes.js): paper + snowball produces one sample; compass iron inputs accept the Forge iron tag without reducing material cost.
- [Loot](../kubejs/server_scripts/01_workshop_loot.js): breaking a snow block in Survival adds a valueless sample.
- [Original quest](../config/ftbquests/quests/chapters/winterbound_workshop.snbt): WinterBound Workshop / A First Spark, detects one sample without consuming it or paying a reward. IDs remain fixed. It uses ordinary FTB team progression, not the future independent campaign architecture.

## Required manual client test — next action

Computer Use was originally stopped by physical Escape before this batch's launch. The user subsequently performed and passed all steps below, releasing the framework gate. Keep these steps as the repeatable framework regression test.

1. Launch **WinterBound** from CurseForge. Confirm Forge 47.4.6 and 305 installed JARs (Forge's displayed mod count may be higher because of nested libraries). Expected: main menu without a loader dependency error or KubeJS error screen.
2. Create a new disposable world named **WB-M2-Framework**, Creative mode with cheats enabled. Avoid opening permanent worlds. In the inventory/JEI, search **Workshop Sample** or `@kubejs`; the item uses the WinterBound namespace, so a plain name search is the reliable option. Expected: the sample appears with a snowball texture and no missing-texture checkerboard.
3. Run `/give @s minecraft:paper 2` and `/give @s minecraft:snowball 2`, then `/gamemode survival`. Use the 2x2 inventory grid to combine one paper and one snowball. Expected: one Workshop Sample; taking the output consumes both ingredients.
4. Open the questbook and select **WinterBound Workshop**. Expected: **A First Spark** detects the sample and completes. No item is consumed and no currency or reward is granted.
5. Clear only the sample with `/clear @s winterbound:workshop_sample`. Run `/give @s minecraft:iron_shovel` and `/setblock ~2 ~ ~ minecraft:snow_block`. Break that block with the shovel in Survival. Expected: ordinary snow loot plus another Workshop Sample. Confirm this is the LootJS path, not a sample left in inventory from crafting.
6. In JEI, inspect the compass recipe. Expected: the same redstone/four-iron cost with the Forge iron-ingot tag accepted. Confirm crafting still works if practical.
7. Open FTB Chunks through the inventory map/claim button. Expected: map/claim UI loads. In this disposable world, try claiming and unclaiming a chunk. This does not prove PvP, grave permissions, party independence or two-client protection.
8. Save and quit, reopen **WB-M2-Framework**, confirm the sample/quest state persists, then quit Minecraft completely. Expected: no registry-mapping error or loss/reset of quest state.

Report which numbered step failed, or that all passed. If a test fails, provide the error text and relevant excerpts from `logs/latest.log`, `kubejs/logs/startup.log`, `kubejs/logs/server.log`, `kubejs/logs/client.log` when present, and the newest crash report. Share raw logs privately; sanitize tokens, UUIDs, usernames, IP addresses and local account paths before any public issue/commit. Keep the full logs locally for troubleshooting. Do not use `/give` on the custom item to count as a successful crafting/loot test.

## Reproduction and rollback

`& ./tools/Install-Framework.ps1` downloads/verifies the four pinned artifacts into ignored staging; `-Install` adds missing JARs only with Minecraft closed and refuses different existing bytes. This reproduces this batch on an existing baseline, not a whole pack. `& ./tools/Update-Inventory.ps1` refreshes current inventory while preserving the original inventory. `node tools/validate.mjs --instance` checks original archive integrity, unchanged inherited content, current artifacts and authored overrides, while explicitly allowing documented mutable runtime data.

To revert with the game closed, move the four exact addition JARs, three authored script files and winterbound_workshop.snbt to a new ignored quarantine folder, preserving paths. Do not remove shared inherited libraries or overwrite existing worlds. Revert the corresponding source commit to restore its metadata/validation policy consistently. The fresh pre-batch checkpoint is the recovery source if needed. No rollback was executed at this checkpoint.

## Remaining scope

All-301 curation decisions, optimizer reductions, addon selection, AE2, firearms/skills, magic, economy, moderate cold/permanent winter integration, worldgen/dimension curation, visual presets and complete client/server packaging remain pending. No removals/replacements/upgrades were applied. No approved release lock or installable full release ZIP exists. Native Ubuntu server and two-client tests remain unrun. Resume these in isolated batches after the framework runtime gate.
