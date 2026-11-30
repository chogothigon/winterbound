# Original workspace and retention audit

Inspected 2026-11-30. Full private baseline: `.winterbound/baselines/20261130T191530612Z.zip`, with adjacent per-file hash manifest. It covers 5,650 files and excludes `.git` and development-output directories. Every ZIP entry was read back and compared with its source SHA-256 before cleanup.

## Observed state

- CurseForge profile name WinterBound; original export name The Christmas Chronicles (1), V 1.3.5 Release, author djk1223. Local profile reports valid. Preserve its GUID and launcher management state rather than rewriting it into release metadata.
- Both profile and export: Minecraft 1.20.1, Forge 47.4.6. Original manifest recommends 8,128 MB. No Java executable on the shell PATH; launcher's Java 17 selection remains to test.
- Git already initialized on unborn master, with no commits and no remote. User identity exists. No prior authored project instructions or KubeJS project were found.
- 301 JARs, approximately 806 MiB. All match CurseForge filename/project/file records and recorded SHA-1. All 301 also appear in the original manifest. No missing addon JAR records. 312 installed addon records include packs; this is not the mod count.
- 465 config files, three defaultconfigs, 34 FTB quest chapter files, seven chapter groups and four reward tables. Structural count is approximately 76 quests; this count is based on the inherited indentation, not a semantic SNBT parser.
- No files in datapacks/, patchouli_books/, downloads/, schematics/ or trees/. No KubeJS scripts installed. Several generated configs refer to apparently absent mods; audit before assuming they are needed or stale.
- Eight resource-pack ZIPs total approximately 488 MiB; two music packs account for most of it. Four base shader ZIPs plus six extracted/generated shader directories were present.
- Original selected preset: ComplementaryReimagined r5.6.1 + EuphoriaPatches 1.7.4, shaders enabled. EuphoriaPatcher installed is 1.7.8; generated 1.7.8 versions also exist. Preserve active selection until a visual test can choose the final preset.
- Existing saves (153 MiB), JourneyMap data (258 MiB), screenshot, logs, personal options, server lists, player caches and launcher metadata are private runtime state. No authentication files outside the instance were inspected.

See [original-workspace.json](inventory/original-workspace.json) for every original top-level entry with count/size, [inherited-config-files.csv](inventory/inherited-config-files.csv) for config paths/hashes, [mods.csv](inventory/mods.csv) for mod names/versions/IDs, and [assets.json](inventory/assets.json) for archive hashes/source IDs where available.

## Reusable patterns and content

Retain the holiday content suite for audit: Snowy Spirit, Snowy, Frosted Friends, Festivity, Mama's Merrymaking, ManyIdeas, Macaw's, MOA, Christmas food and wildlife. Retain existing Create 6.0.8, three addons plus Interiors, sophisticated storage/backpacks, Farmer's Delight/Croptopia bridge, FTB suite, boss content, graves, voice/pings and visual foundation pending exact-version tests.

The existing FTB chapter groups, explicit stable hexadecimal IDs, separate reward tables and small chapter files are useful format references. Preserve original definitions privately for migration/reference; write new WinterBound narrative and quest structure. The playtime-based day1.snbt rewards include advanced/themed items and a Just Enough Guns item. It is neither a server calendar nor an approved balanced reward system.

Snowy has constant snow enabled and temperature noise disabled; Serene Seasons starts in early spring and continues when nobody is online. This is a concrete winter/fertility/holiday-date integration issue, not proof that permanent winter has already been solved. defaultconfigs/ provides examples of shipped defaults, while config/defaultoptions/ contains inherited options/keybindings requiring deliberate preset review.

## Cleanup and replacement register

| Content | Milestone 1 handling | Next action |
|---|---|---|
| FancyMenu title layout with external sponsor link | Quarantined, expected vanilla menu fallback | Create original branding after review |
| Two shader folders explicitly prefixed Outdated | Quarantined; selected folder retained | Resolve shader/patch version and presets |
| Questbook title TheChristmasChronicles and inherited narratives/rewards | Retained locally, excluded from Git/releases | Original questbook after progression prototype |
| Original manifest.json and modlist.html | Preserved locally, excluded | Generate WinterBound export from approved lock |
| cf-modpack.ico and profile PNG | Preserved locally, excluded | Review/replace with original assets later |
| Music/resource packs | Preserved locally, catalogued, excluded | Source, license and distribution audit |
| Generated caches/logs/maps/worlds/personal settings | Retained locally, ignored | No release inclusion |
| Apparently stale configs (e.g. NoChatReports) | Retained, catalogued | Compare mod IDs/dependencies before removal |

Cleanup moved 1,027 files across three exact targets to `.winterbound/quarantine/foundation/`. No permanent deletion; see [cleanup.json](inventory/cleanup.json). No JARs, resource-pack archives, base shaders, worlds, quest files or launcher metadata were altered. Quarantines and baseline include third-party/private material and must remain out of Git.
