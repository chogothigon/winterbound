# Research and adopted conventions

## Engineering/storage batch and expanded reference review

Reviewed 2026-11-30. Exact Forge 1.20.1 publisher releases: [AE2 15.4.12](https://www.curseforge.com/minecraft/mc-mods/applied-energistics-2/files/9357405), [GuideME 20.1.15](https://www.curseforge.com/minecraft/mc-mods/guideme/files/8204776), [Slice & Dice 3.6.0](https://www.curseforge.com/minecraft/mc-mods/slice-and-dice/files/7184951) and [Steam 'n' Rails 1.7.3 Create 6](https://www.curseforge.com/minecraft/mc-mods/create-steam-n-rails/files/8745475). Modrinth publisher SHA-512/SHA-1 and embedded mandatory dependency ranges were checked before installation. [Checkpoint](M2-ENGINEERING-CHECKPOINT.md) records exact installed targets. This selects a small storage/food/transport batch without new progression gates.

The [official Above and Beyond source](https://github.com/simibubi/Above-and-Beyond) separates configs, defaults, KubeJS and additional data loading. The [Arcane Engineering repository](https://github.com/CoolerGangster/Create-Arcane-Engineering) separates overrides and server files. These are structural observations; their scripts and progression recipes were not audited or copied. Adopt a reviewed separation between gameplay source and server operations, while keeping WinterBound's optional specializations.

[Astral's contribution guide](https://github.com/Laskyyy/Create-Astral/blob/Astral-Experimental/CONTRIBUTING.md) organizes recipe work by namespace/type, centralizes removals, and uses translation keys for quest text. It targets a different platform (1.18.2 Fabric), so it supplies organization patterns only. WinterBound will keep exact recipe-ID repair records and later group original gameplay integrations by system. Data-only repairs remain valid here; Astral's repository preferences are not our technical requirements. No third-party code, quest text or assets were imported. The broader quest-visual/progression research, including deeper A&B/Arcane Engineering and FTB Skies/StoneBlock inspection, remains open before full quest work.

## Curation and scoped recipe repair

Official Modrinth release metadata was matched to 227 hashes read directly from the public GitHub original inventory; 226 projects expose known environment labels. The [normalized evidence](inventory/publisher-evidence.json) records the exact release IDs and labels. These labels inform target candidates, not runtime approval; 75 original JARs retain unresolved server sides. Initial TOML and CurseForge `addonId`/`type` dependency records are interpreted alongside publisher dependencies and explicit quest-data ownership.

Original recipe overrides use Forge's [conditional data serializer](https://docs.minecraftforge.net/en/1.20.1/resources/server/conditional/) to disable individual invalid compatibility entries. Three food recipes were re-expressed with installed item/tag IDs, rather than removing their casual content mods. All 22 targeted recipe errors disappeared in the observed client load; physical crafting remains a separate test. [FTB's MapTask source](https://github.com/FTBTeam/FTB-Chunks/blob/1.20.1/main/common/src/main/java/dev/ftb/mods/ftbchunks/client/map/MapTask.java) catches and prints arbitrary map-task exceptions, so the summary alone cannot identify the cause; no optimizer-removal fix is claimed.

## Milestone 2 framework sources

The first batch uses the exact Forge 1.20.1 files for [KubeJS build.26](https://www.curseforge.com/minecraft/mc-mods/kubejs/files/8020595), [Rhino build.10](https://www.curseforge.com/minecraft/mc-mods/rhino/files/6186971), [LootJS 2.13.1](https://www.curseforge.com/minecraft/mc-mods/lootjs/files/7551186) and [FTB Chunks 2001.3.6](https://www.curseforge.com/minecraft/mc-mods/ftb-chunks-forge/files/6431735). Publisher Modrinth metadata supplied SHA-1/SHA-512 for the three scripting files; exact version/project IDs are retained in inventory/additions.json. FTB Chunks was downloaded from the exact official CDN file and locally pinned without an independent publisher checksum.

Original examples follow [KubeJS item registration](https://kubejs.com/wiki/tutorials/item-registry), [recipe editing](https://kubejs.com/wiki/tutorials/recipes) and the [official LootJS 1.20.1 wiki](https://github.com/AlmostReliable/lootjs/wiki/1.20.1). Startup registration, server recipe edits and logical-server loot modifiers remain separate. A rewardless sample quest tests integration without introducing economy or campaign state. The user passed the integrated-client framework tests, corroborated by script-load logs; dedicated-server execution remains untested.

Broader Create: Above and Beyond/Astral/Arcane Engineering and FTB Skies/StoneBlock research is still required before the later gameplay batches. This checkpoint does not claim those investigations are complete.

## Foundation research

Reviewed 2026-11-30. These are structural references, not permission to copy content. Branch URLs can move; pin the exact reviewed source revision before adapting any actual code in later work. No third-party quest prose, scripts, textures or branding was copied into WinterBound.

| Primary source | Observation | WinterBound decision |
|---|---|---|
| [ATM9 official repository](https://github.com/AllTheMods/ATM-9) and [ignore rules](https://github.com/AllTheMods/ATM-9/blob/main/.gitignore) | Maintains configs, defaults and scripts while excluding downloaded/runtime material | Keep the live-instance layout and explicitly track authored source; use a narrower initial allowlist |
| [ATM9 KubeJS layout](https://github.com/AllTheMods/ATM-9/tree/main/kubejs) | Distinguishes startup, server and client scripts plus assets/data | Use these directory conventions; author integrations independently |
| [ATM9 welcome chapter](https://github.com/AllTheMods/ATM-9/blob/main/config/ftbquests/quests/chapters/welcome.snbt) | Separate onboarding topics, positioned quest nodes and icon metadata | Plan a concise onboarding hub with readable branches and stable IDs; do not copy narratives/layout wholesale |
| [ATM9 quest rights notice](https://github.com/AllTheMods/ATM-9/blob/main/config/ftbquests/quests/README.md) | Restricts redistribution of its quest, script and menu content | Study behavior and organization only; no imported content |
| [Enigmatica 9 repository and setup](https://github.com/EnigmaticaModpacks/Enigmatica9) | Uses a live CurseForge instance workflow, automation, defaults and separate server support folders | Preserve launcher usability and keep authored operations beside runtime directories; reference is MC 1.19 and does not establish 1.20.1 compatibility |
| [Enigmatica automation directory](https://github.com/EnigmaticaModpacks/Enigmatica9/tree/master/automation) and [KubeJS directory](https://github.com/EnigmaticaModpacks/Enigmatica9/tree/master/kubejs) | Separates automation from gameplay scripts | Put inventory, recovery and validation in tools/, with CI invoking the same checks |
| [FTB quest navigation docs](https://docs.feed-the-beast.com/mod-docs/mods/suite/Quests/Player/Questbook/Navigating/) | Documents chapter navigation, pinned quests and team completion/reward behavior | Make the book navigable; distinguish shared completion and reward claim scope. Current docs target a newer line, so validate installed 2001.x behavior |
| [FTB individual tracking request](https://github.com/FTBTeam/FTB-Mods-Issues/issues/1234) | Explicitly describes personal tracking limitations within shared teams | Treat independent personal/world state as an unresolved architecture test, not a team-setting assumption |
| [KubeJS recipe documentation](https://kubejs.com/wiki/tutorials/recipes) | Recipe modification belongs in server scripts | Separate server recipes from startup item registration; verify exact installed API version before use |
| [Forge configuration documentation](https://docs.minecraftforge.net/en/latest/misc/config/) | Client, common and server configs have distinct loading/sync locations | Audit config ownership/side and world migration behavior instead of copying every config into server releases |
| [CurseForge export instructions](https://support.curseforge.com/support/solutions/articles/9000198500-exporting-a-modpack-for-curseforge-project-submission) | Describes manifest/override format and hosted-file references | Generate a new export from pinned IDs and reviewed overrides; do not ZIP the live instance |

## Design patterns to implement and test

Use a short onboarding hub that explains roles, quest navigation, safety/warmth, graves, voice, transport and community contribution. Give specializations clear visual tiers and optional mastery branches. Reward introductions with modest practical help and later challenges with appropriate cosmetics/trophies/limited currency. Recipe gates should demonstrate production capabilities rather than force unrelated branches.

Keep each recipe family in an independently reviewable server script with winterbound IDs and tags. Curate ingredient equivalence and balance loops before adding currency rewards. Keep client presentation out of server gameplay logic. Preserve quest IDs and write migrations when definitions change.

These are WinterBound proposals informed by the references; the inspected repositories do not prove our desired economy, progression separation or reward durability. Before those systems, extend the research into relevant factory progression packs and inspect their permitted recipe/quest structures. FTB Skies/StoneBlock and other brief examples remain reference candidates, not sources already audited here. Do not claim to have reviewed proprietary source or reuse material without license evidence.
