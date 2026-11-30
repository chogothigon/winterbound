# WinterBound — Next Development Stage: The Winter World

The latest GitHub commits through 1d8235f have been independently reviewed. The development direction is approved.

Continue from version 0.2.0-alpha.3 and work toward the next playable checkpoint, provisionally 0.2.0-alpha.4: The Winter World.

Read the current AGENTS.md, PROJECT_STATUS.md, ROADMAP.md, DECISIONS.md, COMPATIBILITY.md, RESEARCH.md and design specification before proceeding.

## Development approach

We are satisfied with the scripting foundation, initial mod curation, recipe repairs, Create foundation and AE2 additions.

Do not spend additional development time unnecessarily retesting completed framework features or requiring me to learn complex machines merely to verify that they work.

The previous Slice & Dice and train tests were inconclusive because of setup and usability. They are not confirmed compatibility failures and should not block unrelated development.

Keep Confectionery as the primary festive food automation direction. Retain Slice & Dice and Steam 'n' Rails provisionally until meaningful demonstrations can be prepared.

Remember:

- Christmas Chronicles was only a starting scaffold.
- All current test worlds are disposable.
- There is no requirement to preserve inherited world generation, quests, gameplay progression or balance.
- Routine additional full-instance backups have been waived.
- Existing recovery archives, source history and artifact provenance should remain available.
- Make meaningful redesign decisions independently when they are reversible.
- Prioritize actual gameplay development over excessive infrastructure and documentation.

## 1. Establish WinterBound's winter identity

The primary objective of this stage is to make the world genuinely feel like WinterBound.

Research, select, install and configure a coherent permanent winter and moderate temperature-survival system.

Evaluate:

- Snowy, currently installed.
- Permafrosted or another suitable permanent-winter solution.
- Cold Sweat.
- Snow! Real Magic!
- Snow Under Trees.
- Serene Seasons.
- Dynamic Trees.
- Existing Christmas content and seasonal mechanics.
- Compatibility with the existing and proposed biome systems.

Do not install multiple overlapping winter systems without a clear reason.

Separate the following concerns:

- Visual snow coverage.
- Actual biome temperatures.
- Player temperature and exposure.
- Seasonal mechanics.
- Agricultural fertility.
- Holiday content availability.
- Behavior in additional dimensions.

These systems need to work together intentionally.

### Intended experience

The Overworld should have a permanent Christmas/winter atmosphere while retaining substantial biome, terrain and exploration diversity.

The world should not simply consist of identical snowy plains.

Players should encounter varied frozen landscapes, forests, mountains, rivers, caves, settlements and other interesting terrain.

Snow and cold should be meaningful but not oppressive.

A new player should be able to:

- Find basic resources.
- Establish a shelter.
- Build a fire or other accessible warmth source.
- Obtain early winter clothing or equivalent protection.
- Farm and prepare food.
- Decorate their home.
- Travel reasonable distances without excessive difficulty.

A casual player should be comfortable working around a properly equipped home or village.

More extreme cold conditions can provide optional challenges during advanced expeditions.

Avoid constant debuffs, rapid freezing, tedious clothing maintenance or mechanics that make ordinary building unnecessarily difficult.

Christmas decorations, festive recipes and holiday content must remain available year-round. Real-world calendar events will be implemented separately.

## 2. Curate world generation

Review the existing world generation selection, including:

- Oh The Biomes We've Gone.
- Geophilic.
- Dynamic Trees.
- TFM Best of All Worlds.
- Existing YUNG's structure mods.
- Additional Structures.
- Dungeon Crawl.
- Dungeons and Taverns.
- Moog's structures.
- Existing medieval buildings and village changes.
- Other installed terrain, biome and structure content.

Investigate Tectonic or other alternatives where they provide meaningful improvements.

Choose a coherent world generation ecosystem rather than preserving every inherited system.

Resolve the planned TFM replacement decision.

Review overlapping structures and determine which actually offer distinct gameplay value.

We want:

- Beautiful winter terrain.
- Diverse landscapes.
- Attractive settlements.
- Moderate structure density.
- Meaningful exploration rewards.
- Space for players to construct their own villages.
- Reasonable chunk-generation performance.
- Accessible early-game resources.
- Interesting locations for optional advanced expeditions.

Do not simply install every recommended exploration mod.

Test multiple representative seeds in disposable worlds. Inspect spawn conditions, biome variety, village availability, structure density and resource accessibility.

Use actual generation evidence rather than judging worldgen exclusively from mod descriptions.

Make decisive removals and replacements when justified, recording their reasons and dependencies.

## 3. Resolve additional dimensions

Review our intended two or three additional dimensions.

Evaluate:

- Twilight Forest.
- Deeper and Darker.
- The Afterdark.
- Blue Skies.
- The Aether.

Twilight Forest remains a strong preference because its progression and snowy regions fit our storyline.

However, the other dimension choices are not finalized.

Evaluate each candidate for:

- Meaningful gameplay depth.
- Unique progression and resources.
- Boss encounters.
- Compatibility with our equipment and magic direction.
- Christmas storyline integration.
- Performance and stability.
- Dedicated server compatibility.
- Overlap with other dimensions.

Do not retain dimensions solely because they existed in Christmas Chronicles.

Choose the final intended dimension roster before important permanent worlds are created.

Ensure the winter system does not unintentionally disrupt the natural environmental mechanics of these dimensions.

## 4. Agriculture and Christmas gameplay

While implementing winter, verify that the pack remains enjoyable for casual players.

Test and configure:

- Farmer's Delight.
- Croptopia.
- Existing festive food expansions.
- Winter agriculture.
- Greenhouses or other reliable farming methods.
- Basic livestock and wildlife.
- Christmas decorations.
- Warm meals and beverages where appropriate.
- Snowy Spirit sleds and seasonal activities.
- Create Confectionery.

Ordinary farming must remain practical early in the game.

Do not introduce a winter mechanic that makes obtaining basic food unnecessarily difficult or requires advanced Create machinery.

Review duplicate crop and ingredient systems where relevant.

Ensure repaired food recipes and useful Christmas content remain obtainable following the world and survival changes.

## 5. Prepare an early dedicated-server build

Dedicated server testing is now a higher development priority.

Do not defer all multiplayer compatibility work until the full modpack is complete.

Using the current inventory and existing packaging tools:

- Resolve installation sides for remaining ambiguous mods.
- Distinguish client-only, server-only and shared content.
- Account for integrated singleplayer requirements separately from remote-client requirements.
- Resolve nested and required dependencies.
- Preserve exact artifact versions and hashes.
- Identify which inherited configurations are necessary on the server.
- Include the authored KubeJS and FTB Quests content on the correct sides.
- Exclude client rendering, shaders, personal settings and unrelated runtime files.

Produce a practical experimental server staging package or reproducible installation/download plan.

The target is a native Ubuntu LXC on Proxmox with Java 17, Forge and systemd.

I will operate the actual Proxmox environment when necessary. Do not assume you can access the production server or modify other infrastructure.

Provide exact deployment and testing instructions when the staging build is ready.

If possible, establish an isolated headless Forge startup test before handing the server package to me.

This does not need to be a polished production installer yet, but it must be reproducible and suitable for diagnosing real dedicated server compatibility.

Do not redistribute third-party artifacts without permission.

## 6. Investigate existing compatibility problems

Address significant outstanding issues where practical, without allowing cosmetic or unrelated warnings to consume the entire milestone.

Investigate:

- FTB Chunks map-task NullPointerExceptions.
- JER villager recipe/trade errors.
- The inherited rotten-flesh recipe pattern mismatch.
- Invalid smithing recipe templates where relevant.
- Important rendering errors that affect actual gameplay.

Determine root causes before claiming a fix.

For FTB Chunks, consider whether we need its map functionality alongside JourneyMap, or whether an alternative claims solution would better meet our needs.

Do not sacrifice the intended independent personal/community progression model merely to simplify land claiming.

Do not remove a dependency or existing mod solely because it appears in a stack trace.

Document deferred nonfatal warnings and distinguish them from release-blocking problems.

## 7. Improve testing demonstrations

I do not want future testing checkpoints to consist of instructions requiring me to independently learn several unfamiliar mods.

When requesting a functional test of a complex system, provide one or more of:

- A prepared disposable demonstration world.
- A small working structure or machine.
- A reusable in-game schematic where appropriate.
- Exact item names and setup instructions.
- A concise demonstration of expected behavior.

For future Create testing, prepare working examples of:

- A simple Confectionery production line.
- A functioning Slice & Dice slicer.
- A functioning train and station.
- An integrated mechanical processing system.
- A basic AE2 storage network.

These demonstrations can be useful references when we later write the engineering tutorial quests.

Do not make the optional train and slicer demonstrations prerequisites for the current winter milestone.

Keep demonstration worlds and generated runtime files local unless their distribution has been explicitly reviewed.

## 8. Continue meaningful modpack design research

The existing repository research is useful, but I want deeper investigation of actual player-facing modpack design.

Research relevant established modpacks such as:

- All the Mods 9.
- Enigmatica.
- FTB Skies.
- FTB StoneBlock.
- Create: Above and Beyond.
- Create: Astral.
- Create: Arcane Engineering.
- Other polished adventure, technology and sandbox packs.

Look beyond repository organization.

Investigate their actual questbooks and progression experience using publicly available screenshots, videos, documentation, permitted source files and in-game examples where accessible.

Pay particular attention to:

- Chapter navigation.
- Quest node shapes and sizes.
- Visual distinction between required and optional quests.
- Chapter groups.
- Backgrounds and thematic decoration.
- Icons and visual hierarchy.
- Readable dependency lines.
- Tutorial descriptions and practical examples.
- Milestone and mastery presentation.
- Reward balance.
- Integration between mods.
- Player onboarding.
- How players know what to do next without losing sandbox freedom.

Create a concise original WinterBound questbook visual style proposal based on these observations.

The eventual questbook should look like an intentional, polished game interface rather than a collection of automatically generated nodes.

Do not copy copyrighted quest text, artwork, branding or restricted scripts.

No complete production questbook implementation yet.

## 9. Prepare the next gameplay content batch

While resolving winter and worldgen, research the next major systems so they can be implemented efficiently afterward.

### Combat and adventure

Compare Just Enough Guns against TaCZ and recommend one primary in-game firearms ecosystem.

Evaluate Simply Swords, Better Combat, Combat Roll, Epic Knights and Pufferfish's Skills.

Plan how medieval weapons, firearms and magic will coexist without one invalidating all other combat styles.

Review boss progression, dangerous locations and equipment balance.

### Magic

Evaluate Ars Nouveau, Iron's Spells 'n Spellbooks and selected compatible expansions.

Magic must provide meaningful utility for noncombat players, including agriculture, construction, transportation, support and automation.

### Economy

Evaluate Lightman's Currency and other suitable existing economy/shop systems.

Do not implement production currencies, contracts or the complete community campaign before the independent progression prototype.

Research these systems during the winter stage, but install them as separate logical batches after the winter checkpoint is stable.

Avoid introducing multiple high-risk systems simultaneously.

## 10. Keep the project moving

Maintain the repository's existing development standards.

- Update the current inventory and relevant mod decisions.
- Track authored configurations and release overrides.
- Validate exact artifact hashes and dependencies.
- Run appropriate automated checks.
- Perform available runtime tests.
- Record test scope, actual outcomes and limitations.
- Keep the public repository free from credentials, personal data, private server details and unauthorized third-party assets.
- Commit coherent changes and push reviewed source updates.
- Maintain PROJECT_STATUS.md, ROADMAP.md, DECISIONS.md, COMPATIBILITY.md, RESEARCH.md and CHANGELOG.md.

Keep documentation concise and proportional to the work.

Do not pause for every reversible decision or nonfatal warning. Continue independently unless there is a genuine blocker, important creative tradeoff or required manual test.

## Acceptance criteria for the next checkpoint

The intended outcome is a playable WinterBound candidate with:

- A coherent permanent winter system.
- Manageable player temperature survival.
- Practical early-game farming and shelter.
- Diverse winter terrain.
- A curated structure and exploration ecosystem.
- A selected additional-dimension roster.
- Existing engineering and storage functionality preserved.
- Meaningful Christmas content preserved.
- A practical early dedicated-server staging approach.
- Actual client runtime evidence.
- Clear documentation of unresolved issues.
- An original questbook visual style proposal informed by successful packs.
- A concise plan for the subsequent combat and magic batch.

Do not implement the full 350-quest questbook or final Christmas campaign yet.

Finish at a coherent playable checkpoint. If manual testing is required, provide a short, precise test plan and explain what each test proves.

Begin implementation now.