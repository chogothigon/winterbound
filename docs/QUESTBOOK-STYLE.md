# Questbook style guide (0.9.1)

This is how WinterBound's questbook is organised, laid out and written. It replaces the 0.3–0.9 template (Why / Do / Expected / Common mistake / Next), which made every quest read the same. The research behind these rules is in [the reference review](../design/REFERENCE-REVIEW.md). `node tools/Build-Questbook.mjs --check` enforces the mechanical rules marked ✔.

## Navigation

Five chapter groups, in this order:

| Group | Holds | Chapters |
|---|---|---|
| **The Northern Chronicle** | the story from the first night to the restored star | The First Winter · Settling In · Rebuilding the North · The Longest Night · Christmas Reborn · Beyond the Star |
| **Professions** | independent specialisations, each in five stages | Farming and Cooking · Building · Engineering · Storage and Logistics · Magic · Arms and Armour · Firearms · Trade · Animals and Companions |
| **Expeditions** | exploration, dimensions and bosses | Exploring the North · The Twilight Forest · The Skylands · Legendary Hunts |
| **Christmas** | festive crafting, traditions and collections | Christmas Spirit · Christmas Traditions · Collections of the North |
| **Field Guide** | answers to real questions | Field Guide |

- Chapter titles name a place, an activity or a goal. No "Your Craft:" or "Expedition:" prefixes: the group already says that. ✔ (no title may start with a group name)
- Chronicle chapters are gold, so the story stands out in the chapter list.
- Each chapter subtitle is one sentence that says what you will be able to do by the end.

## Stages

Every profession, and Exploring the North, runs through five stages:

| Stage | Meaning |
|---|---|
| **Introduction** | the first useful thing, in under ten minutes |
| **Apprentice** | a working setup you rely on every day |
| **Specialist** | the profession's own trick: something other players come to you for |
| **Expert** | a system that runs without you, or a hard place you can handle |
| **Mastery** | long, optional goals for people who love this profession |

- Each stage has one **milestone quest**: larger (size 1.5, or 1.7 for Mastery) and subtitled with the stage name. ✔ (exactly one milestone per stage, and its subtitle is the stage name)
- Stages run left to right. The milestone sits on the middle row, and its supporting quests sit above and below it, inside that stage's column.
- Stages are questbook signposts, not locks. Nothing outside the chapter requires them.

## Shapes and sizes

| Shape | Meaning | Size |
|---|---|---|
| Rounded square | a step for you | 1.0 (1.5 for a stage milestone) |
| Circle | a side trip worth knowing about | 1.0 |
| Diamond | a community project: the whole server fills it | 1.6–1.8 |
| Hexagon | mastery: long and demanding | 1.2 (1.7 for a Mastery milestone) |

Shape carries the meaning, so the text never needs to say "this is optional". ✔ (subtitles may not begin with "Optional" or "Mastery")

## Layout

- Leave at least half a unit of space between node edges, and a full unit between a milestone and anything else. ✔
- Dependency lines run left to right or top to bottom. A line may not pass through another node ✔, and a quest may not list the same dependency twice ✔ or a dependency it already inherits through another ✔.
- Keep chapters within about 24 × 12 units, so a laptop at GUI scale 3 can read a whole stage without scrolling.
- Only draw a dependency when it is a real need or the natural next step. Unrelated side trips hang off the hub they belong to, not off the previous quest.

## Writing

Write like a good game's tutorial: friendly, concrete and brief. The player is in the middle of a game and wants to get back to it.

1. **Lead with what to do,** then the one fact that makes it work. "Put a cooking pot on a lit campfire or stove, then add the ingredients" beats "Cooking is an important part of survival".
2. **Match the length to the job.** A craft needs one or two sentences. A machine gets short numbered steps. Nothing needs a heading.
3. **Use story for places and turning points:** arriving, the first hearth, the Observatory, the Longest Night, Santa's Workshop. Ordinary crafting gets no lore.
4. **Explain unfamiliar mods in practical terms:** which block, which key, and what you should see when it works. Mention JEI (`U` and `R`) or Ponder (`W`) only when they show something the text can't.
5. **Say what completes the quest only when it isn't obvious.** For example: "The quest finishes when a train you assembled carries you 48 blocks", or "Tick the box once your press is stamping sheets on its own." Never name internal detectors, ledgers, tags or custom tasks. ✔ (banned words list)
6. **Don't keep saying things are optional.** The shape already says it.
7. **Titles are short and specific:** an action or a result, such as "Iron Sheets by the Stack" or "Bread for the Village". Avoid puns that hide what the quest is.
8. **Subtitles are a hint or a place,** never a label like "Introduction • upgradable storage". Stage milestones are the exception: their subtitle is the stage name.
9. Use British spelling, the second person and the present tense. Colour codes only for item names you want to stand out (`&e`), never whole paragraphs.

Banned in descriptions ✔: `Why:`, `Do:`, `Expected:`, `Common mistake`, `Next:`, `custom task`, `ledger`, `detector`, `checkmark`, `this quest is optional`, `optional quest`.

## Honest completion

Owning a machine doesn't prove you can use it. In order of preference:

1. **An advancement that proves the activity,** such as Create's *Bonk!* (sheets made in a press), *Mixing It Up*, *All Aboard!*, *Conductor Instructor*, or Farmer's Delight's *A Glorious Feast*.
2. **An existing WinterBound event check:** rode a train 48 blocks, operated your own ritual brazier, blocked attacks with a shield, made an offering, gave a gift.
3. **The item that only the activity produces,** for example 16 chocolate bars from a production line.
4. **An honest self-check** whose title states the real requirement: "My press stamps iron sheets from a belt without me".

Never pretend that possession proves a skill, and never build a fragile detector just to avoid a self-check.

## Keeping progress

- Never delete a quest that has shipped; rewrite it, move it or retire it. A quest moved to another chapter keeps its ID and records its original range in `range`.
- When a checkmark's wording changes, keep its task ID so players who ticked it stay ticked. Change the ID only when the task itself changes (a different item, advancement or check).
- A dependency in FTB Quests blocks completion, not just visibility. Only add one when the earlier quest must really come first.

## Rewards

Small and useful: a stack of the material you'll need next, a few coins at milestones, decorations for mastery. No large stacks of farmable currency for tutorial steps. Community diamonds carry no quest rewards ✔; their milestone rewards come from the campaign.
