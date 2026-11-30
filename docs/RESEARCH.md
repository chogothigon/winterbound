# Research and adopted conventions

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
