# Reference review: questbooks and progression (0.9.1)

Reviewed 2026-12-02 for the 0.9.1 player-experience milestone. The aim was to learn how other packs teach and pace play by reading their real quest files, not their store pages. Nothing here is copied into WinterBound: no prose, artwork, layouts or scripts. The [older questbook proposal](../docs/QUESTBOOK-STYLE.md) covered ATM9, Enigmatica 9, FTB Skies and StoneBlock 3. This review adds the packs the owner named.

## Sources actually inspected

| Pack | Source (commit) | What was read |
|---|---|---|
| DeceasedCraft | `TqLxQuanZ/DeceasedCraft` @ `ff675e95` | 18 FTB Quests chapters and the 963 `quest.*` strings in `kubejs/assets/deceasedcraft/lang/en_us.json` (all quest text lives in the lang file) |
| Create: Above and Beyond | `simibubi/Above-and-Beyond` @ `f551e984` | `welcome`, `overview`, `stage_1`–`stage_5`, `professions`, `market`, `shipments` chapters |
| Create: Astral | `Laskyyy/Create-Astral` @ `42e9155c` (ARR) | chapter files and `kubejs/assets/ftbquests/lang/en_us.json`, mainly `read_the_questbook` |
| Create: Arcane Engineering | `CoolerGangster/Create-Arcane-Engineering` @ `b937e853` | chapter groups, `chapter_0_beginnings`, `progression`, `tips` |
| Enigmatica 2: Expert | `EnigmaticaModpacks/Enigmatica2Expert` @ `3b69596e` (ARR) | `config/betterquesting/DefaultQuests.json`: 21 quest lines, 700 quests; the Getting Started, Gates and Bragging Rights lines in detail |
| Terraria | terraria.wiki.gg *Guide:Game progression* and *Guide:Class setups* | stage structure, class equipment paths, how the game signals the next goal |

Limits: no reference pack was installed or played, so layouts were judged from coordinates, shapes and sizes in the files, not from in-game screenshots. Both Terraria pages are marked as under revision on the wiki.

## What each one does well

### DeceasedCraft: short text, survival first, gear in tiers

- **Survival needs come first and branch in parallel.** The *Health and Water* chapter has two separate entry hexagons (size 2): one for thirst, one for fibre. Each leads to a short chain: hemp, then string, then wool, then plasters and bandages side by side. Nothing waits on a timer.
- **Very short descriptions.** Most quests have one or two sentences of practical fact: what the item does, where to get it, one number if it matters. Examples are "leather gives 0.5 cold protection, wool 1.0" in the insulation tiers, and "you get a 5-minute grace period after respawning".
- **Gear is shown in clear tiers.** The armour chapter uses *Armor: Tier I* to *Tier IV* hub quests. Each hub has the sets of that tier arranged around it, and later tiers name where the materials come from (the wasteland, factories).
- **Questions as subtitles in the guides.** Guide quests use the player's own wish as the subtitle, such as "I want to build machines!" or "I want to fly!". The description then answers in one line and points to the mod's own manual.
- **Lore in places, not on every craft.** The story chapter collects notes from locations (hospital, police station, military base). Ordinary crafting quests carry no lore.
- **Forgiving progression.** It uses `progression_mode: "flexible"` and `dependency_requirement: "one_started"`, so later quests appear once you have started the one before.

### Create: Above and Beyond: production milestones, honestly checked

- **An overview chapter shows the whole route on one line.** Large hexagons mark the start and the end. Milestones (Andesite, Brass, Invar, Fluix machinery) sit at even 3-unit spacing, with chapter markers between them and side utilities off the main line.
- **Each stage is a list of contraptions, not items.** Stage 1 is numbered "Contraption 1" to "Contraption 8": an automatic forest, a kelp garden, sediment strainers, an andesite generator. Each quest pairs an item task with an honest checkmark titled "Automated". Owning the output is not taken as proof that a machine exists.
- **It hints rather than solving.** Descriptions give the purpose ("kelp feeds the first assembly line") and the tool to use (mechanical harvesters), then leave the design to the player.
- **Professions are a separate board** of small repeatable jobs paid in coins. They sit beside the main route, not on it.

### Create: Astral: an honest FAQ

- **A "Read the Questbook" FAQ chapter** answers the questions players actually ask, worded as questions: "How do I input to storage units?", "Where are my portals?". It also lists the ways the pack differs from what players expect, such as the smeltery being disabled or recipes moving to a different machine.
- **Large chapters** (some over 100 KB) show what happens when every recipe step becomes a quest: thorough, but hard to read on a laptop.

### Create: Arcane Engineering: separate routes, joined later

- **Chapter groups are split by approach:** tech chapters, magic chapters, a "Better Together" group and an optional "fun automations" group. A short progression chapter says which chapter opens next.
- **The beginnings chapter says plainly that you should just play Minecraft first.** It builds a house and a farm before any machine.
- **A tips chapter** holds practical advice, such as iron farms, outside the main route.

### Enigmatica 2: Expert: gates, ladders and a finish line

- **A harvest-level ladder** (Harvest level 0 to 7) tells the player exactly which tool reaches the next ore and where to find it (Y levels, dimensions).
- **A Gates line** lists in one place what opens each mod's chapter.
- **Bragging Rights** is described as finishing the pack: a clear finish line, with trophies.
- **Text is terse and factual.** It rarely explains why. It is good reference writing, but it does not teach much on its own.

### Terraria: stages announced by the world

- **Progress is a loop:** explore, improve gear, beat a boss or event, get new loot and new problems. Named stages (pre-Hardmode, the mechanical bosses, after Plantera, after Golem, the lunar events) are separated by single fights the player chooses when to take.
- **Each class has its own gear path through the same stages** (melee, ranged, magic, summoner), and off-class weapons are never punished.
- **The world tells you what comes next:** NPCs move in when conditions are met, the Guide gives advice, events start after milestones, and Hardmode visibly changes the world.
- **Optional content adds depth without being required:** re-summonable bosses, optional events, and a post-game with no end.

## Patterns WinterBound adopts (in original form)

| Pattern | Seen in | WinterBound version |
|---|---|---|
| Survival needs branch in parallel, with no timers | DeceasedCraft | *The First Winter* splits into wood and tools, shelter and fire, food and clothing; nothing waits on playtime |
| One- or two-sentence quests for simple steps | DeceasedCraft, E2E | Simple crafts get one or two lines; machines get numbered steps |
| A stage ladder with named tiers | DeceasedCraft armour, E2E harvest levels, Terraria | Every profession has five stages: Introduction, Apprentice, Specialist, Expert and Mastery. The stage name is the subtitle of a larger milestone quest |
| An overview route on one line | Above and Beyond | *The Northern Chronicle* lays the six acts left to right as large milestones |
| A demonstration plus an honest check | Above and Beyond | Machine tutorials ask for the output and an honest checkmark ("It runs on its own"); custom detectors are used where we already have them |
| Hint, don't solve | Above and Beyond | Tutorials give the purpose and the parts, plus one tip about the common pitfall |
| FAQ worded as questions | Astral, DeceasedCraft guides | The Field Guide quests are titled as player questions ("Why is my water freezing?") |
| Independent routes that later exchange outputs | Arcane Engineering | Professions stay independent; community projects accept each profession's goods |
| "Just play Minecraft first" | Arcane Engineering | The first hour teaches the winter, not mods |
| A clear finish line plus optional mastery | E2E Bragging Rights, Terraria | *Beyond the Star* is the epilogue; mastery hexagons and legendary hunts never block the story |
| The world signals what comes next | Terraria | Act openings, the Longest Night warning and Christmas Reborn are announced in chat and in the Chronicle, not hidden in side chapters |

## Patterns WinterBound avoids

- Very large chapters with a quest for every recipe (Astral). Professions keep about 12–25 quests.
- Hard gates that lock whole chapters (E2E Gates). WinterBound chapters are always visible. The story gates only community projects.
- Requiring one player to master both tech and magic (Arcane Engineering's later chapters). Our campaign accepts any mix of roles.
- Jokes and pop-culture subtitles on every quest (DeceasedCraft). A little humour is fine, but subtitles stay useful.
