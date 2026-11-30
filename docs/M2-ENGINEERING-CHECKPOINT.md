# Engineering and storage checkpoint — alpha.3

303 active JARs. This batch adds AE2 15.4.12, required GuideME 20.1.15, Slice & Dice 3.6.0 and Steam 'n' Rails 1.7.3 for Forge/Create 6. No inherited JAR is upgraded. Create remains 6.0.8. Exact publisher hashes, download references and dependency metadata are in [additions.json](inventory/additions.json) and [mods.current.json](../mods.current.json).

**Observed limited pass:** actual CurseForge startup, disposable-world load with shaders, inventory/JEI, AE2 wireless-terminal recipe, GuideME introduction and normal save/title/exit. Minecraft is closed. [Test report](testing/engineering-01.json) records exact artifact pins, logs and limits. Script loading stayed clean; FTB map/JER and visual errors remain. Source/instance validation, publisher hashes and deterministic generated outputs passed. This does not complete the functional acceptance below.

## Dependency review

| Addition | Embedded required ranges | Installed target |
|---|---|---|
| AE2 15.4.12 | Forge [47.1.3,), MC [1.20.1,1.20.2), GuideME [20.1.7,20.2.0) | 47.4.6 / 1.20.1 / 20.1.15 |
| GuideME 20.1.15 | Forge [47.1.0,), MC [1.20.1] | 47.4.6 / 1.20.1 |
| Slice & Dice 3.6.0 | Forge [47,), MC [1.20.1,), Create [6.0.7,), Kotlin for Forge [4.3.0,) | 47.4.6 / 1.20.1 / 6.0.8 / 4.12.0 |
| Steam 'n' Rails 1.7.3 | Forge [47,), MC [1.20.1], Create [6.0.7,) | 47.4.6 / 1.20.1 / 6.0.8 |

These ranges fit; they do not prove binary or multiplayer compatibility. Steam 'n' Rails uses CurseForge file **8745475**, the Create 6 release, rather than the separate Create 0.5 beta. The raw embedded declarations remain in the current inventory. All four publishers list client/server support. Dedicated-server tests remain outstanding.

## Required user functional acceptance before more gameplay batches

Use only a disposable creative world (WB-M2-Framework is available). Launch WinterBound through CurseForge.

1. Open JEI and inspect AE2, Slice & Dice and Steam 'n' Rails items/recipes. Open the AE2 guide; verify pages and recipe links render.
2. Build a tiny powered AE2 network with a terminal, drive and storage cell. Deposit and retrieve items; save/quit/reload and confirm stored contents remain.
3. Power a Slice & Dice slicer with Create and a valid knife; process a Farmer's Delight cutting recipe and confirm the expected output. Check the item's Ponder/tutorial and JEI recipe first.
4. Build and assemble a short train using a Steam 'n' Rails track/bogey option. Drive, stop and disassemble; check track/contraption rendering with the active shader and with shaders disabled.
5. Regression: inspect/craft the repaired spring rolls, marshmallow cocoa and moose-rib barbecue recipes. Check the workshop quest/sample still works. Save and reload the disposable world, then close Minecraft normally.

Report each numbered result and any crash/error. Full private logs stay local under logs/ and kubejs/logs/; the repository records sanitized evidence. Startup alone does not pass the network, cooking or train checks. Do not install further gameplay batches while a required functional check is outstanding.

## Reproduction and rollback

On an existing baseline: `& ./tools/Install-Framework.ps1 -Batch m2-engineering-01` verifies/stages these exact downloads; add `-Install` only with Minecraft closed. Omitting -Batch handles all reviewed additions. This is not a complete pack installer.

Rollback is additive: close Minecraft and quarantine only these four exact filenames after checking their hashes. Restore a pre-batch disposable-world copy if testing changed it. Never open a permanent world with experimental content. Existing private pre-stability recovery and Git commit f9b4f20 preserve the prior source and runtime baseline.
