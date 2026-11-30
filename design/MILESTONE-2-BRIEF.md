# WinterBound — Milestone 2: Curated Gameplay Foundation

An independent review of the GitHub repository has been completed. The development foundation is approved, and we are ready to proceed with actual modpack development.

Continue from the current repository state. Read AGENTS.md, PROJECT_STATUS.md, ROADMAP.md, COMPATIBILITY.md, RESEARCH.md, PACKAGING.md, the design specification, and the observed mod inventory.

## Primary objective

Transform the inherited Christmas Chronicles instance into the actual WinterBound gameplay foundation.

The previous milestone established excellent recovery, documentation, inventory, and development infrastructure. This milestone should prioritize tangible gameplay changes and a working, curated modpack.

Do not spend excessive time overengineering development tools or writing documentation instead of implementing features. Build sufficient infrastructure for reliable development, reproducibility, and testing.

## 1. Establish a runtime baseline

Before making major gameplay changes:

- Confirm Minecraft is closed before modifying files.
- Verify the existing recovery baseline.
- Verify the actual Java runtime selected by CurseForge where possible.
- Inspect existing logs for important inherited errors and warnings.
- Determine whether the current instance successfully reaches the main menu and creates a disposable test world.
- Provide precise instructions for any runtime tests I must perform manually.

Do not claim a runtime test passed unless it was actually performed.

Update the instance validator as necessary to distinguish intentional, documented development changes from unexpected changes to original files. Continue verifying the integrity of the original recovery archive.

## 2. Curate the existing 301 mods

Review the existing inventory against our design specification.

For every installed mod, assign one of the following decisions:

- KEEP — contributes directly to WinterBound.
- REMOVE — unnecessary, redundant, incompatible, or inconsistent with our vision.
- REPLACE — another mod provides a better implementation.
- UPDATE — a different exact version is justified.
- TEST — compatibility or usefulness requires investigation.
- DEPENDENCY — required by another selected mod.

Record the reason, exact version, installation side, dependencies, and relevant evidence.

Prioritize meaningful decisions rather than writing unnecessarily lengthy individual descriptions.

Investigate:

- Redundant performance mods.
- Overlapping world generation and structure mods.
- Duplicate food and ingredient systems.
- Competing combat and equipment systems.
- Excessive or poorly integrated dimensions.
- Unnecessary client-side features.
- Outdated or questionable dependencies.
- Inherited Christmas Chronicles-specific gameplay configurations.

Do not remove useful casual content simply to achieve a smaller mod count. Building, furniture, festive decorations, cooking, wildlife, and quality-of-life features are important pillars of WinterBound.

Quarantine removed content so changes remain reversible.

## 3. Resolve major gameplay systems

Research and implement the following systems in logical testing batches.

### Development and progression framework

Prioritize establishing:

- KubeJS
- Rhino
- LootJS
- FTB Quests
- FTB Teams
- FTB Library
- FTB XMod Compat
- FTB Chunks
- Other required dependencies

Verify exact Forge 1.20.1 compatibility.

Establish working examples of custom item registration, recipe modification, loot modification, and a simple original test quest.

These are technical smoke tests, not the complete WinterBound progression system.

### Engineering and automation

Use the existing Create 6.0.8 installation as the initial compatibility anchor.

Investigate exact compatible versions of:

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

Do not automatically install every addon. Evaluate gameplay value, version compatibility, redundancy, stability, and potential quest integration.

Prefer a coherent Create-centered industrial ecosystem.

Add Applied Energistics 2 as the proposed endgame digital storage system. Do not implement its complete progression gates yet.

### Firearms, melee combat, and skills

Compare the existing Just Enough Guns installation against Timeless and Classics Zero.

Evaluate:

- Gameplay quality.
- Weapon and attachment variety.
- Custom in-game recipes and manufacturing integration.
- Dedicated server compatibility.
- Performance.
- Compatibility with shaders, melee combat, and magic.
- Suitability for an extensive optional gunsmithing questline.

Choose one primary firearms ecosystem and document the decision.

Evaluate Better Combat, Simply Swords, Combat Roll, Epic Knights, and Pufferfish's Skills.

Resolve the existing incomplete skill-tree installation.

Retain multiple viable combat styles. Firearms should not automatically invalidate melee weapons, bows, or magic.

### Magic

Evaluate and introduce compatible versions of:

- Ars Nouveau
- Iron's Spells 'n Spellbooks
- Selected relevant expansions
- Create and magic integration where appropriate

Magic should provide noncombat utility, automation, exploration, support, and combat opportunities.

Avoid adding numerous competing magic ecosystems without a clear gameplay purpose.

### Economy and multiplayer

Evaluate Lightman's Currency or a suitable alternative for physical currency, player-owned shops, and trading.

Retain and verify Simple Voice Chat, Ping Wheel, Lootr, recoverable graves, and optional land protection.

Research how these systems can coexist with individual specialization progression and separate server-wide community objectives.

Do not implement the complete economy or community campaign until the progression vertical slice milestone.

## 4. Establish the WinterBound world

Permanent winter is a central gameplay requirement.

Compare the existing Snowy configuration against suitable alternatives such as Permafrosted. Evaluate compatibility with:

- Cold Sweat.
- Snow! Real Magic!
- Snow Under Trees.
- Serene Seasons.
- Existing biome generation.
- Dynamic Trees.
- Agriculture.
- Additional dimensions.
- Christmas content availability.

Resolve the interaction between visual snow, actual temperature, seasonal mechanics, crop fertility, and holiday events.

The intended result is:

- Permanent winter with substantial biome and terrain diversity.
- Moderate, manageable cold survival.
- Obtainable early-game warmth and shelter.
- Reliable farming and greenhouse options.
- More dangerous cold conditions during optional expeditions.
- No unnecessarily tedious survival requirements for casual builders.

Christmas content must remain available regardless of the real-world date.

### World generation

Review all inherited biome, terrain, village, dungeon, and structure mods.

Retain a coherent selection that provides interesting exploration without overcrowding the world.

Evaluate Oh The Biomes We've Gone, existing terrain integrations, and Tectonic if appropriate.

Test representative seeds in disposable worlds. Evaluate structure density, biome variety, spawn quality, resource accessibility, and chunk-generation performance.

Avoid adding another major world-generation system merely because it was listed as an original candidate.

### Dimensions

Review Twilight Forest, Deeper and Darker, The Afterdark, Blue Skies, and The Aether.

Our preferred target remains two or three meaningful additional dimensions.

Twilight Forest is a strong candidate because of its established boss progression and thematic suitability.

Determine the best remaining dimension selection based on gameplay depth, performance, integration, and our proposed storyline.

Do not finalize permanent multiplayer worlds until world-generation and dimension decisions have been validated.

## 5. Preserve and expand casual gameplay

Casual players are equally important to the modpack.

Review and retain a strong selection of:

- Christmas decorations and festive activities.
- Furniture and architectural blocks.
- Farming, cooking, baking, and restaurant mechanics.
- Wildlife, pets, mounts, and companions.
- Collectibles and trophies.
- Music and creative activities.
- Transportation and exploration conveniences.

Evaluate missing mods from our original candidate list that significantly improve these gameplay paths.

MineColonies remains optional and should only be included following separate performance and compatibility testing.

Avoid treating casual content as low-priority filler compared with combat and technology.

## 6. Performance and visual presentation

Review the existing optimization stack.

Begin with a conservative core of established performance mods. Investigate redundant or aggressive optimizations individually.

Preserve our goal of a substantially enhanced visual experience.

Evaluate:

- Embeddium and Oculus compatibility.
- Complementary shaders and Euphoria Patches.
- Create contraption rendering.
- Firearms and spell rendering.
- Entity models and textures.
- Ambient sound and environmental effects.

Resolve the current Euphoria Patcher version discrepancy.

Provide a high-quality default graphical configuration and an accessible lower-performance alternative.

Do not force every player to enable shaders.

## 7. Continue researching successful modpacks

The initial ATM9 and Enigmatica 9 research is a good start.

Expand our reference research to relevant established packs, including:

- Create: Above and Beyond
- Create: Astral
- Create: Arcane Engineering
- FTB Skies
- FTB StoneBlock
- Other well-designed progression and sandbox packs

Focus on practical patterns for:

- Cross-mod integration.
- Technology progression.
- Meaningful crafting gates.
- Questbook navigation and visual presentation.
- Optional specialization chapters.
- Chapter icons, backgrounds, and quest layouts.
- Progression milestones.
- Reward balance.
- Successful multiplayer gameplay.

Research how polished packs visually distinguish main progression, tutorials, optional challenges, side quests, and mastery objectives.

Document patterns we intend to adopt and why they fit WinterBound.

Do not copy proprietary quest narratives, scripts, textures, or branding.

## 8. Implement practical packaging and validation

Maintain the exact mod inventory and establish an approved release lock as compatibility decisions are made.

Record:

- Exact mod versions.
- CurseForge or other authorized project and file identifiers.
- Artifact hashes.
- Installation sides.
- Dependencies.
- Source and distribution information.

Implement a practical, reproducible client/server packaging process.

Reuse the existing inventory and validation tooling where possible rather than replacing everything with an unnecessarily complex new framework.

The process should eventually produce:

- An importable CurseForge client ZIP.
- A dedicated-server installation package or authorized download plan.
- Reviewed configuration overrides.
- A native Ubuntu/Proxmox installation workflow.
- Exact version and checksum manifests.

Explicitly exclude client-only mods from the server build, unless a verified dependency requires otherwise.

Do not redistribute third-party JARs or assets without permission.

Use isolated, ignored staging directories within the authorized workspace for experimental builds.

## 9. Development and testing workflow

Work in manageable batches:

1. Establish the runtime baseline.
2. Curate existing mods and resolve essential dependencies.
3. Install and test the scripting/progression framework.
4. Introduce or replace major gameplay systems.
5. Configure winter and world generation.
6. Test the integrated client.
7. Generate and test the dedicated server.
8. Resolve remaining compatibility problems.

Perform available automated and runtime validation between meaningful batches.

When manual CurseForge or Proxmox testing is needed, give me the exact steps, expected outcomes, and logs to provide.

Use disposable test worlds. Do not risk permanent worlds.

Do not wait until hundreds of changes have accumulated before requesting a meaningful gameplay test.

If a test requires my intervention, establish a coherent checkpoint, document what has and has not passed, and stop before dependent changes that would make troubleshooting harder.

## 10. Repository synchronization

Continue maintaining:

- AGENTS.md
- docs/PROJECT_STATUS.md
- docs/ROADMAP.md
- docs/DECISIONS.md
- docs/COMPATIBILITY.md
- docs/RESEARCH.md
- CHANGELOG.md
- Testing and inventory records

The GitHub repository has intentionally been changed to public so the separate ChatGPT design-review conversation can access it.

Update outdated references to the repository being private. Continue treating local runtime data, personal settings, credentials, private baselines, server information, and unlicensed third-party content as private.

The authorized repository remains:

https://github.com/chogothigon/winterbound

Commit logical development batches and push verified, reviewed source changes. Clearly identify whether a commit represents static validation, a runtime-tested milestone, or an experimental candidate.

Review staged changes carefully before every public push.

## Milestone deliverables

The intended outcome is an actual playable WinterBound foundation, not another documentation-only milestone.

Deliver:

- A curated mod selection.
- A documented list of added, removed, replaced, and retained mods.
- Exact compatible mod versions and dependencies.
- Working custom scripting infrastructure.
- A coherent winter world and survival system.
- Selected engineering, firearms, magic, storage, and multiplayer systems.
- A reviewed dimension and world-generation selection.
- A practical client/server packaging workflow.
- Actual runtime test evidence.
- A list of remaining problems and unresolved decisions.
- Updated project documentation and Git commits.

Do not start authoring the complete 350-quest questbook yet.

The next milestone after this will be a playable progression vertical slice demonstrating onboarding, one specialization tree, a server-wide community project, and persistent reward handling.

Make reasonable reversible decisions independently. Ask questions only when a meaningful creative decision, unavailable dependency, authorization issue, or required manual test prevents further progress.

Begin implementation now.