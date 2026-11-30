# WinterBound — Minecraft Modpack Development Project

## Your role

Act as the lead developer, game designer, modpack engineer, and technical architect for WinterBound, a comprehensive custom Christmas Minecraft modpack.

I will act as the creative director, server administrator, and playtester. I have a technical background in cybersecurity, programming, Linux, Git, and Proxmox, so you can use proper software development practices and automation.

I want you to handle as much of the actual implementation as possible rather than simply giving me instructions to perform repetitive work manually.

## Existing workspace

The currently opened directory is a copy of the Christmas Chronicles CurseForge modpack instance, renamed WinterBound.

This is our development workspace and a playable CurseForge client instance. You have permission to inspect, modify, replace, reorganize, and remove unnecessary files within this directory.

Preserve useful existing content where appropriate, but do not assume that the original modpack's decisions are correct. We are building our own modpack, not merely renaming Christmas Chronicles.

Before destructive changes, establish a recoverable baseline. Do not modify the original Christmas Chronicles instance, other CurseForge profiles, launcher authentication files, or files outside this project without approval.

Maintain compatibility with the CurseForge launcher so I can launch and test the development instance directly.

## Overall vision

WinterBound is a community-focused Christmas survival sandbox designed for a group of approximately 5–10 friends with widely varying levels of Minecraft experience, available playtime, and interest in complex progression.

It should combine:

- The freedom of a kitchen-sink modpack.
- The depth of a well-designed progression modpack.
- Extensive Christmas and winter-themed gameplay.
- Meaningful cooperative objectives.
- Accessible casual gameplay.
- Challenging optional hardcore progression.
- Strong mod integration.
- Excellent visual presentation.
- Reliable dedicated server compatibility.

The central design principle is that hardcore players should have more depth, not more importance.

Someone who spends their time building a Christmas bakery should be just as valuable to the community as someone manufacturing endgame weapons, automating factories, or defeating difficult bosses.

## Established design requirements

### Overall gameplay

- Christmas is central to progression, not merely an aesthetic.
- No arbitrary mod count limit, provided every mod adds value.
- At least 100 hours of meaningful optional gameplay.
- Developed Christmas adventure storyline.
- Soft progression gates for advanced equipment.
- Players retain freedom to pursue their own interests.

### Quests and progression

- Approximately 200–400 meaningful quests, initially targeting 350.
- Short introductory questline everyone is expected to complete.
- Extensive branching specialization trees.
- Easy introductory objectives that showcase what each mod can do.
- Intermediate, advanced, expert, and mastery challenges.
- Custom currencies, trophies, rewards, and unlocks.
- Individual specialization progression.
- Separate server-wide community progression.
- Daily and weekly repeatable contracts.
- Avoid unnecessary crafting checklists and meaningless filler quests.

### Christmas and winter

- Permanent winter with substantial biome diversity.
- Moderate cold survival mechanics.
- Extensive Christmas crafting, decorating, food, gifts, and events.
- Server-wide advent calendar.
- Holiday competitions, snowball fights, gift exchanges, and scavenger hunts.
- Major Christmas storyline culminating in a community event.
- Catch-up opportunities for players who miss scheduled events.

### Technology

- Create-focused mechanical engineering.
- Advanced factories, automation, mass production, and supply chains.
- Trains, sleds, and Waystones.
- Digital storage as an advanced or endgame convenience.
- Extensive custom recipe integration between mods.

### Combat

- Challenging bosses and optional difficult areas.
- Medieval weapons, magic, and advanced firearms.
- Dedicated in-game gunsmithing and manufacturing progression.
- Optional character skill trees.
- Tiered boss progression and community raid encounters.
- Recoverable graves containing all equipment.
- PvP enabled with community rules and appropriate protections.

### Exploration

- Extensive custom terrain and biomes.
- Moderate structure and dungeon density.
- Two or three curated additional dimensions.
- Tiered loot and progression-based rewards.
- Extensive optional magic progression.

### Casual gameplay

- Extensive building blocks, furniture, and decorations.
- Deep farming, cooking, and restaurant gameplay.
- Extensive wildlife, pets, mounts, and companions.
- Collections, trophies, and achievements.
- Optional settlement management such as MineColonies, subject to performance and compatibility.
- Meaningful noncombat mastery challenges.

### Multiplayer

- Shared central Christmas village with individual player bases.
- Extensive server-wide community campaign.
- Multiple interchangeable contribution types and roles.
- Custom currency and player-owned shops.
- Optional land claiming.
- Proximity voice chat and player pings.
- Scheduled holiday events, competitions, and community raids.

### Presentation and performance

- Strict stability and dedicated server compatibility requirements.
- Target relatively high-end gaming computers.
- Substantial visual overhaul enabled by default.
- Optional lower-performance graphical presets.
- Custom branding, menus, loading screens, quest icons, and presentation.
- Git-based development with automated validation and packaging.

## Storyline

Working storyline: The Endless Winter.

The Northern Star, an ancient source of warmth and Christmas magic, has shattered, trapping the world in an unnatural winter. Its fragments are scattered throughout dangerous locations and dimensions.

Players establish a settlement and work together to restore the North and eventually restore the Northern Star.

The proposed campaign acts are:

1. A Cold Beginning
2. The Last Hearth
3. Rebuilding the North
4. Echoes of the Star
5. The Longest Night
6. Christmas Reborn

Restoring the Northern Star concludes the main storyline but does not remove the Christmas atmosphere or end sandbox gameplay.

The storyline, naming, and specific narrative details are working concepts that can be improved during development.

## Questbook architecture

Initial chapter targets:

| Chapter | Approximate quests |
|---|---:|
| Getting Started | 15 |
| The Christmas Spirit | 25 |
| Winter Survival | 15 |
| Building and Decoration | 25 |
| Agriculture and Culinary Arts | 30 |
| Wildlife and Companions | 15 |
| Engineering and Automation | 45 |
| The Northern Arsenal | 30 |
| Magic and Enchanting | 30 |
| Exploration and Dimensions | 35 |
| Bosses and Legendary Equipment | 30 |
| Storage and Logistics | 20 |
| Community Campaign | 25 |
| Mastery and Collections | 10 |

These targets total 350 quests and can be adjusted based on meaningful available content.

Each specialization should generally progress through:

- Introduction
- Apprentice
- Specialist
- Expert
- Master

Players should not need to complete every specialization to participate in community activities or complete the Christmas storyline.

## Community progression

Proposed community projects include:

- The Last Hearth
- Christmas Market
- Great Bakery
- Northern Railway
- Santa's Workshop
- Northern Observatory
- Winter Guard
- Restoration of the Star

Community projects should accept contributions from different playstyles, including building, farming, manufacturing, exploration, magic, and combat.

Research how best to implement genuinely separate personal and server-wide progression. Do not assume that putting every player in one FTB team will accomplish this correctly.

Prototype this system before implementing the entire questbook.

Progress must persist through restarts, prevent duplicate reward claims, and accommodate late-joining players.

## Economy

Proposed currencies:

- Hearth Coins: Ordinary quests, contracts, trade, and deliveries.
- Frost Tokens: Advanced challenges and mastery accomplishments.
- Star Fragments: Major storyline milestones and legendary progression.

Evaluate whether these should be custom KubeJS items, integrated with an existing economy mod, or implemented through another reliable mechanism.

Avoid progression-breaking quest rewards and easily exploitable currency generation.

## Technical platform

Our initial platform target is:

- Minecraft 1.20.1
- Forge 47.4.x, exact version to be resolved
- Java 17
- Windows CurseForge development client
- Native Ubuntu LXC dedicated server on Proxmox
- systemd service management
- No Docker requirement
- Approximately 5–10 simultaneous players
- Initial server allocation of 6–8 CPU cores and 16 GB RAM, subject to testing
- Client and server releases generated from the same version-controlled source

Do not change Minecraft or Forge versions without documenting the compatibility reasoning.

## Initial mod candidates

These are proposed candidates, not a finalized mod list. Research their exact versions, dependencies, compatibility, installation sides, and suitability before committing to them.

### Christmas and winter

- Snowy Spirit
- Frosted Friends
- Christmas Festivity
- Mama's Merrymaking
- Macaw's Holidays
- Christmas Culinary and Decorations
- ManyIdeas Christmas
- MOA Decor: Holidays
- Christmas Delight
- Festive Delight
- Christmas Music Discs
- Cold Sweat
- Snow! Real Magic!
- Snow Under Trees
- Permafrosted or Snowy

### Technology

- Create, preferably a compatible 6.x release
- Create: Steam 'n' Rails
- Create Crafts & Additions
- Create Confectionery
- Create Deco
- Create Interiors
- Create Enchantment Industry
- Create Central Kitchen
- Create Slice & Dice
- Create Connected
- Create New Age
- Create Copycats+
- Create Bells & Whistles
- Create Trading Floor

Verify all Create addons against the exact selected Create version. Remove redundant or incompatible addons.

### Storage and transportation

- Sophisticated Backpacks
- Sophisticated Storage
- Functional Storage
- Applied Energistics 2
- Waystones
- EnderStorage
- Tom's Simple Storage, if justified

### Combat

- Timeless and Classics Zero (TaCZ)
- Simply Swords
- Better Combat
- Combat Roll
- Epic Knights
- Artifacts
- Relics
- Pufferfish's Skills
- L_Ender's Cataclysm
- Mowzie's Mobs
- Mutant Monsters
- Illager Invasion
- It Takes a Pillage

Prefer a single coherent firearms ecosystem. Ensure firearms, magic, and melee combat remain viable alternatives rather than making one strictly superior.

### Magic

- Ars Nouveau
- Iron's Spells 'n Spellbooks
- Ars Creo
- Ars Elemental
- Ars Additions
- Apotheosis, only if its balance can be controlled

### World generation and exploration

- Oh The Biomes We've Gone
- Tectonic
- Selected YUNG's structure mods
- Dungeons and Taverns
- When Dungeons Arise
- ChoiceTheorem's Overhauled Village
- Alex's Caves
- Nature's Compass
- Explorer's Compass
- Lootr

Avoid excessively dense structures and overlapping world-generation systems.

### Dimensions

- Twilight Forest
- Blue Skies
- The Aether as an alternative

The initial preference is Twilight Forest and Blue Skies, providing three additional dimensions.

### Farming and cooking

- Farmer's Delight
- Christmas Delight
- Festive Delight
- Farmer's Respite
- Selected Farmer's Delight expansions
- Croptopia
- Cooking for Blockheads
- Aquaculture 2
- Brewin' and Chewin'
- RightClickHarvest
- AppleSkin
- Spice of Life: Carrot Edition

Resolve duplicate ingredients and conflicting recipes.

### Building and decorations

- Selected Macaw's mods
- Chipped
- Handcrafted
- Supplementaries
- Supplementaries Squared
- Amendments
- MrCrayfish's Refurbished Furniture
- FramedBlocks
- Rechiseled
- Connected Glass
- Diagonal Fences, Walls, and Windows
- Joy of Painting
- Immersive Melodies
- Effortless Building

### Wildlife and settlements

- Alex's Mobs
- Naturalist
- Critters and Companions
- Companions!
- Goblin Traders
- Snow Pig
- Snuffles
- Snowmancy
- Ecologics
- Doggy Talents Next
- MCA Reborn
- MineColonies, subject to testing

### Multiplayer and development

- FTB Quests
- FTB Teams
- FTB Chunks
- FTB Library
- FTB XMod Compat
- Simple Voice Chat
- Ping Wheel
- Lootr
- Lightman's Currency
- Corail Tombstone
- Comforts
- Carry On
- Polymorph
- KubeJS
- Rhino
- LootJS
- Item Filters
- GameStages, if needed
- Patchouli

### Performance

Start with a conservative, established optimization foundation:

- ModernFix
- FerriteCore
- spark
- Embeddium
- Entity Culling
- ImmediatelyFast
- Clumps
- Chunky

Evaluate additional optimization mods individually rather than stacking numerous potentially conflicting optimizations.

### Visuals

- Oculus
- Complementary Unbound shaders
- Euphoria Patches, if compatible
- AmbientSounds
- Sound Physics Remastered
- Not Enough Animations
- Entity Model Features
- Entity Texture Features
- Visuality
- Falling Leaves
- Better Third Person
- FancyMenu
- Christmas resource packs
- Custom WinterBound branding

Include appropriate quality-of-life mods and required libraries as well.

## Research existing successful modpacks

This is an important standing requirement throughout development.

Before implementing major systems, research how established modpacks solve similar problems. Examples worth investigating include:

- All the Mods 9
- Enigmatica 9
- FTB Skies
- FTB StoneBlock 3
- Create: Above and Beyond
- Create: Astral
- Create: Arcane Engineering
- Better Minecraft
- Prominence II
- Other relevant, polished progression modpacks

These are reference candidates, not requirements to imitate every pack.

Investigate their approaches to:

- FTB Quests chapter organization.
- Questbook navigation and visual layout.
- Quest icons, dependencies, descriptions, and presentation.
- Custom recipe integration.
- Progression gating.
- Reward balancing.
- Mod compatibility.
- Server packaging.
- Configuration management.
- KubeJS project structure.
- Version control and release practices.
- Player onboarding.
- Multiplayer progression.

Learn from established conventions rather than reinventing proven systems.

Use publicly accessible repositories, documentation, licensed resources, and permitted configuration examples. Do not copy copyrighted quest narratives, branding, textures, or proprietary content wholesale.

Document useful reference sources and which design patterns we adopt.

## Development philosophy

Treat this like a maintainable software project.

- Research before making major architectural decisions.
- Use exact pinned versions rather than unspecified latest releases.
- Track every mod's source, project ID, file ID, version, hash, dependencies, and client/server requirements when available.
- Maintain a reproducible client/server build process.
- Preserve stable quest IDs across releases.
- Write automated validation tools.
- Document important design decisions and known issues.
- Keep changes organized and reviewable.
- Add mods in logical testing batches.
- Avoid unlicensed redistribution of third-party mod JARs.
- Never claim that runtime compatibility has been verified without an actual test.
- Prefer existing mods and proven integrations over custom Java development where practical.

## Git and workspace requirements

We are using a live CurseForge instance as our development workspace, so design the repository layout accordingly.

Do not relocate runtime directories such as mods, config, defaultconfigs, kubejs, or resourcepacks in a way that breaks CurseForge.

Create appropriate development directories alongside those runtime directories.

The proposed supporting structure is:

```
WinterBound/
├── AGENTS.md
├── README.md
├── CHANGELOG.md
├── .gitignore
├── .gitattributes
├── docs/
├── design/
├── tools/
├── server/
├── .github/
├── mods/
├── config/
├── defaultconfigs/
├── kubejs/
├── resourcepacks/
└── shaderpacks/
```

Adapt this structure based on the actual directory contents.

Version-control authored configurations, scripts, quest definitions, manifests, build tools, and documentation.

Generally exclude third-party JARs, downloaded binaries, generated caches, logs, crash reports, test worlds, credentials, personal client settings, and other unnecessary runtime files.

Inspect CurseForge metadata before deciding which files should be tracked, preserved locally, generated, or excluded.

Do not accidentally delete necessary CurseForge profile metadata simply because it is excluded from Git.

Do not push to a remote repository until the destination and initial changes have been confirmed.

## First development milestone

For this initial task, focus on establishing a clean, reproducible development foundation rather than implementing the entire modpack.

Perform the following:

1. Inspect the entire current WinterBound workspace.
2. Identify the current Minecraft and Forge versions, installed mods, configuration directories, quest files, resource packs, shaders, scripts, and CurseForge metadata.
3. Establish a recoverable baseline before deleting or replacing files.
4. Initialize Git if it is not already initialized.
5. Create an appropriate .gitignore and .gitattributes.
6. Create AGENTS.md containing persistent project instructions and development conventions.
7. Create the documentation structure and record the complete project vision in a design specification.
8. Create an initial mod inventory using the actual installed JAR filenames and available metadata.
9. Compare existing mods against our proposed direction.
10. Research useful development and quest-design practices from established modpacks.
11. Identify reusable configuration patterns and existing content worth retaining.
12. Identify obsolete Christmas Chronicles-specific branding, quests, configurations, and other files that should be replaced or removed.
13. Safely clean up unnecessary files, keeping a recoverable record of removed content.
14. Establish a proposed mod lockfile schema and client/server packaging strategy.
15. Create a development roadmap, compatibility matrix, decision log, and testing checklist.
16. Validate that the directory still represents a usable CurseForge instance.
17. Review Git status to ensure that unnecessary binaries, credentials, and generated files will not be committed.
18. Prepare an initial local Git commit or explain what must be resolved before committing.

Do not begin generating all 350 quests yet.

Do not blindly install every proposed mod. The next milestone will be a comprehensive compatibility audit and exact version lock.

At the end, provide:

- A summary of the original workspace.
- Changes made.
- Files created.
- Files removed or quarantined.
- Current mod inventory status.
- Important technical decisions.
- Compatibility concerns.
- Git status.
- Any tests I should run.
- Recommended next development milestone.

Start by inspecting the workspace and proceed with implementation of this initial milestone. Ask me questions only when genuinely necessary, and make reasonable documented decisions independently when they are reversible.
