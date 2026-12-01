# Questbook source

The production questbook is authored here and generated into `config/ftbquests/quests/` by `node tools/Build-Questbook.mjs`. Never edit the generated `.snbt` files by hand, and do not use FTB Quests' in-game editor for production chapters: rebuilding would overwrite the edits.

- `ids.json`: central ID ranges. Each chapter owns one hex digit after the prefix `5A27C4B18E93`. Quests use `x001–x0FF`, tasks `x100–x1FF`, rewards `x200–x2FF`, and the chapter itself `x000`. IDs are written by hand and never regenerated or reused.
- `groups.json`: the five navigation groups (Start Here, Our Winter, Your Craft, Field Guide, Optional Expeditions).
- `chapters/*.json`: one file per chapter. Quest fields are `id`, `scope` (`personal` = rounded square, `optional` = circle, `community` = diamond, `mastery` = hexagon), `x`, `y`, optional `size`, `title`, `subtitle`, `icon`, `description` (lines), `deps`, `tasks`, `rewards`. Task types: `item`, `checkmark`, `custom`, `advancement`, `kill`, `dimension`, `biome`, `stat`, `location`, `observation` and `xp`; extra fields pass straight through to FTB Quests.
- `archive/`: retired chapters, not loaded. These are the alpha.5 presentation test, the technical workshop sample and pre-0.3.0 copies.

Checks run by `node tools/Build-Questbook.mjs --check`, which `tools/validate.mjs` also runs:

- Duplicate IDs, IDs outside the chapter's range, missing dependencies and dependency cycles.
- Unknown groups, unsupported task types and incomplete task definitions.
- Overlapping nodes.
- Scope rules: community quests must mirror the ledger with a custom task and carry no quest rewards, and ledger mirrors may not appear in personal quests.
- Item IDs are checked against `local/winterbound/registry-items.json`. Regenerate that file in a dev world with `/wbdev dumpitems`; without it only the syntax is checked.

Writing style: why it matters, what to do, what success looks like, a common mistake and where to go next. Where the book cannot detect a functional objective (a building, a blocked hit, a gift given), say so in the quest and use a checkmark task instead of pretending that owning an item proves it.

Event-backed tasks live in `kubejs/server_scripts/35_quest_tasks.js` (`winterbound_first_offering`, `winterbound_ritual_running`, `winterbound_gun_practice`). Community bars live in `30_progression_ledger.js`. Personal accomplishments that give one-time community credit are listed in `25_campaign_definitions.js` by quest ID.
