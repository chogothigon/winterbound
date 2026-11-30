# Questbook direction — proposal

Reviewed 2026-11-30. This is a visual/design proposal, not production quests or a progression-state implementation. [Original mockup](assets/questbook-proposal.svg) uses only authored vector shapes and text.

## Player-facing observations

| Inspected primary source | Observed behavior/layout | WinterBound adaptation |
|---|---|---|
| [ATM9 welcome chapter](https://github.com/AllTheMods/ATM-9/blob/main/config/ftbquests/quests/chapters/welcome.snbt), blob `94f2f221d8a61ac0456e957231e9ae70c9fbaf4e` | A large central diamond (size 3), smaller rounded-square onboarding nodes (mostly 1.5), and positioned branches establish a clear hub | One visually dominant welcome node; short branches for warmth, food, navigation and finding friends. Keep a concise next-action subtitle |
| [Enigmatica 9 groups](https://github.com/EnigmaticaModpacks/Enigmatica9/blob/master/config/ftbquests/quests/chapter_groups.snbt), blob `19c6b4d5d2e38a7d4d3f34ba1f543cf20e7c9506` | Discovery and technology/magic learning groups are distinct from expert progression | Separate Field Guide from specialization mastery; no expectation to complete every learning chapter |
| [Above and Beyond overview](https://github.com/simibubi/Above-and-Beyond/blob/main/config/ftbquests/quests/chapters/overview.snbt), blob `2d191fc104d5395cdbd16644c9768835d3a21f4a`, and [stage 1](https://github.com/simibubi/Above-and-Beyond/blob/main/config/ftbquests/quests/chapters/stage_1.snbt), blob `28474a5b48f84dedbb66c3034566f515e5bc3c25` | Large hexagonal milestones and regularly spaced overview nodes show the route; detailed chapters branch recipes at separate positions | A compact campaign overview, with small readable role chapters rather than a single giant dependency graph. Our campaign accepts alternate contributions instead of requiring every factory path |
| [Astral groups](https://github.com/Laskyyy/Create-Astral/blob/Astral-Experimental/config/ftbquests/quests/chapter_groups.snbt), blob `a317751bdc82164d6878dc1c6d661f60c29c3b8e` | Side quests have an explicit navigation group | Optional discovery and challenges have clear labels and never masquerade as compulsory campaign gates |
| [Arcane Engineering groups](https://github.com/CoolerGangster/Create-Arcane-Engineering/blob/dev/overrides/config/ftbquests/quests/chapter_groups.snbt), blob `4386aa263bf2400ff8de2aff55efd74fe5484123`, and [author's design description](https://www.curseforge.com/minecraft/modpacks/create-arcane-engineering) | Tech, magic, cooperative integration and optional automation groups; the author explains initially independent routes that later exchange outputs | Teach one practical capability at a time, then offer cooperative projects where different roles exchange useful outputs. Do not adopt its eventual requirement that one player master both routes |
| [FTB Skies official presentation](https://www.feed-the-beast.com/modpacks/103-ftb-skies) | An airship onboarding location, island choice and custom trading orient the player in a physical place | A welcoming village/workshop and concrete examples should complement the book. This is onboarding research, not a complete audit of Skies' node art |
| [Java StoneBlock 3 changelog](https://www.feed-the-beast.com/modpacks/100/changelog/2280) | An optional command disables quest rewards | Keep tutorial rewards modest and consider a reward opt-out. Its reward amounts, detailed chapter layout and artwork were not audited |

Source inspection establishes the listed fields, not an in-game visual audit of every reference. FTB promotional galleries and current docs can differ from our 1.20.1 Quests release. No borrowed quest prose, artwork, layouts, scripts or branding enters the pack; ATM9's explicit quest redistribution restriction is respected.

## Original WinterBound interface

Use warm parchment over pine-green navigation, charcoal text, restrained cranberry and brass accents, and a faint original snowflake border outside the graph. Never put detailed artwork behind text or dependency lines. Keep icons centered and recognisable at normal GUI scale; prefer installed item icons before commissioning original chapter art.

Navigation groups: **Start Here**, **Our Winter** (shared campaign overview), **Your Craft** (independent roles), **Field Guide**, **Optional Expeditions**. A chapter opens with a two-sentence purpose, an expected outcome and a legend. Pin the next useful action rather than filling the screen with unavailable nodes. Titles describe accomplishments, not lists of mod names.

| Node | Meaning | Relative size |
|---|---|---|
| Rounded square | Ordinary personal task/tutorial | 1.0 |
| Circle, labelled Optional | Useful side path/discovery | 0.85 |
| Diamond, labelled Community | Shared project milestone | 1.6 |
| Hexagon, labelled Mastery | Optional advanced capability | 1.4 |

Shape and text carry meaning; color alone does not. Reserve muted green/check marks for completed tasks, brass outlines for milestones and cranberry for a selected quest. Use consistent spacing, thin dependency lines behind nodes, few crossings, and visible prerequisite lines only when they convey a real gate. Personal/shared labels describe intended scope; actual state separation must pass the progression prototype before these nodes become authoritative.

Tutorial descriptions follow **why → exact setup → expected result → common mistake → next option**, usually 60–120 original words plus a small diagram or linked working example. A slicer tutorial must show a powered slicer, matching tool and matching basin recipe; a train tutorial needs an assembled train and a station. Item detection alone must not claim that a machine works.

Rewards: small consumables for onboarding, attractive decorations/trophies for mastery, and capped entitlements for future community contracts. Do not pay large quantities of farmable currency for repeatable introductions. Building, food and companionship contributions receive the same campaign importance as combat/engineering. Review the first five original quests at actual GUI scales before expanding; no bulk quest generation is authorized here.
