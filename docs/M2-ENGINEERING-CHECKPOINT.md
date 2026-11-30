# Engineering and storage checkpoint — alpha.3

**Current disposition, user follow-up 2026-11-30:** the user reports all non-excepted checks passed. AE2 storage/save-reload and food/workshop regressions are recorded as user passes. Slice & Dice setup was inconclusive; train operation is conservatively unverified. See [user report](testing/engineering-02-user.json). Neither is a confirmed mod failure. The former blanket pause is superseded by ADR-014: continue unrelated development, prioritize Confectionery for festive food factories, and prepare working slicing/train examples before another user retest. No current world contains important progress.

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

## Acceptance scenarios and remaining optional verification

Use only a disposable creative world (WB-M2-Framework is available). Launch WinterBound through CurseForge.

1. **User-reported pass:** JEI item/recipe inspection and AE2 guide pages/links.
2. **User-reported pass:** powered AE2 terminal/drive/cell; deposit/retrieve, save/quit/reload and persistent contents.
3. **Inconclusive setup/usability:** powered Slice & Dice processing with a valid tool and matching Farmer's Delight recipe. Developer should prepare a small working example before asking the user to retest.
4. **Unverified:** assemble/drive/stop/disassemble a Steam 'n' Rails train and check shader/contraption behavior. Developer should prepare an operational example; mastery of assembly is not required for unrelated development.
5. **User-reported pass:** repaired-food recipes, workshop/sample regression and disposable-world save/reload. The report did not include independent recipe-by-recipe captures.

Full private logs stay local under logs/ and kubejs/logs/; the repository records sanitized evidence. The earlier agent startup pass remains limited to its recorded scope. Slicing and train operation require eventual verification if retained, but do not block unrelated gameplay batches. Dedicated-server, multiplayer and performance tests remain required for release approval. No additional manual test request is pending from this checkpoint.

## Reproduction and rollback

On an existing baseline: `& ./tools/Install-Framework.ps1 -Batch m2-engineering-01` verifies/stages these exact downloads; add `-Install` only with Minecraft closed. Omitting -Batch handles all reviewed additions. This is not a complete pack installer.

Rollback is additive: close Minecraft and quarantine only these four exact filenames after checking their hashes. Current worlds are disposable and can be reset during redesign; no routine fresh full backup is required. Existing private recovery artifacts and Git commit f9b4f20 remain available as historical references.
