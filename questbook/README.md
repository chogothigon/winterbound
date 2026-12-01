# Questbook source

The production questbook is authored here and generated into `config/ftbquests/quests/` by `node tools/Build-Questbook.mjs`. Never edit the generated `.snbt` files by hand, and do not use FTB Quests' in-game editor for production chapters: rebuilding would overwrite the edits.

- `ids.json`: central ID allocations. Legacy chapter ranges retain their original `5A27C4B18E93` + one hex digit + three-digit suffix scheme. New chapters use separate prefixes under `5A27C4B2`, a four-digit chapter allocation and four-digit suffix: chapter `0000`, quests `0001–0FFF`, tasks `1000–7FFF`, rewards `8000–BFFF`. Read the exact allocation, never infer/recycle a prefix. Every active ID/owner is recorded in `id-history.json`; retire removed IDs explicitly. Never regenerate old IDs.
- `groups.json`: the five navigation groups (Start Here, Our Winter, Your Craft, Field Guide, Optional Expeditions).
- `chapters/*.json`: one file per chapter. Quest fields are `id`, `scope` (`personal` = rounded square, `optional` = circle, `community` = diamond, `mastery` = hexagon), `x`, `y`, optional `size`, `title`, `subtitle`, `icon`, `description` (lines), `deps`, `tasks`, `rewards`. Task types: `item`, `checkmark`, `custom`, `advancement`, `kill`, `dimension`, `biome`, `stat`, `location`, `observation` and `xp`; extra fields pass straight through to FTB Quests.
- New quests: write a small spec module and run `node tools/Add-Quests.mjs <spec.mjs>`; it allocates unused IDs, registers owners and skips titles that already exist.
- `archive/`: retired chapters, not loaded. These are the alpha.5 presentation test, the technical workshop sample and pre-0.3.0 copies.

Checks run by `node tools/Build-Questbook.mjs --check`, which `tools/validate.mjs` also runs:

- Duplicate IDs, IDs outside the chapter's range, missing dependencies and dependency cycles.
- Unknown groups, unsupported task types and incomplete task definitions.
- Overlapping nodes.
- Scope rules: community quests must mirror the ledger with a custom task and carry no quest rewards, and ledger mirrors may not appear in personal quests.
- Items, advancements, entities, dimensions, biomes and custom stats are checked against actual client registries in ignored `local/winterbound/registry-references.json`, obtained with `/wbdev dumpregistries`. `node tools/Update-QuestRegistryEvidence.mjs` publishes only authored references for CI in `registry-evidence.json`. Re-dump after mod changes, refresh references after authoring. Tags remain syntax-only due a Rhino/Java17 enumeration boundary. Presence does not prove gameplay compatibility.

Writing style: why it matters, what to do, what success looks like, a common mistake and where to go next. Where the book cannot detect a functional objective (a building, a blocked hit, a gift given), say so in the quest and use a checkmark task instead of pretending that owning an item proves it.

Event-backed tasks live in `kubejs/server_scripts/35_quest_tasks.js`: first offering, ritual observation, own-brazier operation and gun practice. Community bars live in `30_progression_ledger.js`; their task/tag/ID matching and dependencies are validated from campaign data. Accomplishments are defined by stable quest IDs in `25_campaign_definitions.js`. Run Test-Questbook and Test-Progression for framework changes. Author dependency edges as `deps`, never the generated SNBT key `dependencies`.
