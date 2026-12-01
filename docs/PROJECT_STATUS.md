# WinterBound project status

Updated **2026-12-01**. **Paused for handoff: see [HANDOFF.md](HANDOFF.md).** Version **0.3.0-dev "The Last Hearth"** (on accepted 0.2.0-alpha.5 "Steel and Sorcery"). Branch `claude/project-thread-nhqvuo`; `main` intentionally stays at alpha.4. Phase: **combat, firearms and magic foundation installed; limited client runtime tests passed; progression ledger slice passing in singleplayer; dedicated-server work deferred by standing instruction**. Milestone 2 continues. The repository is authoritative; start with [instructions](../AGENTS.md), [roadmap](ROADMAP.md), [decisions](DECISIONS.md) and [changelog](../CHANGELOG.md).

## Workflow (standing, ADR-017)

Finish the modpack before dedicated-server testing. Gameplay is tested in the local client and disposable singleplayer worlds. Ubuntu LXC staging, two-client joins, multiplayer synchronization, claims/friendly-fire and server package rebuilds are **deferred**, not failed or passed, and do not block milestones. `server/` tooling and alpha.4 headless evidence are preserved unchanged; the alpha.4 experimental manifest is a historical selection.

## Current selection

Minecraft **1.20.1**, Forge **47.4.6**, Java **17**. **310 active JARs = 301 originals + 22 additions − 13 removals**. [Current inventory](../mods.current.json) pins bytes; [additions](inventory/additions.json) and [removals](inventory/removals.json) record exact files. Not an approved release lock.

Alpha.5 changes (all pinned to publisher SHA-512 with identical CurseForge bytes; licenses recorded; no JAR redistribution):

| Batch | Added | Notes |
|---|---|---|
| m5-arsenal-01 | TaCZ 1.2.0-hotfix, Better Combat 1.9.0, playerAnimator 1.0.2-rc1 | Replaced **Just Enough Guns 0.13.2** (quarantined with its 17 config/gun-data files, [ledger](inventory/arsenal-quarantine.json)). ADR-018/019 |
| m5-arsenal-02 | Simply Swords 1.70.2, Fzzy Config 0.7.7, Simply Tooltips 0.1.5 (client only), Epic Knights 10.15 | Combat Roll deferred. ADR-019 |
| m5-magic-01 | Ars Nouveau 4.12.7 | Primary utility magic. ADR-020 |
| m5-magic-02 | Iron's Spells 'n Spellbooks 3.16.4, Iron's Lib 2.4.0 | Combat/support candidate, decision TEST. ADR-020 |

Winter foundation (accepted as provisional): Snowy permanent Overworld winter, Cold Sweat, Serene Seasons fixed winter without infertility, year-round Christmas content, Twilight Forest + Everbright + Everdawn, Tectonic and curated structures. Remaining subjective comfort, warm-food, sled, boiler and natural-speed farming checks stay open and do not block other work.

## Gameplay decisions this milestone

- **Controls** ([keymap](../config/winterbound/keymap.json), ADR-021/023): guns R/G/H/Z, Iron's V cast and X wheel, Ars Alt+K book (or sneak-use) and Y radial, Just Zoom C; voice menu Alt+V; Cataclysm abilities, quiver and Alex's Caves ability on Alt; Iris reload, Curios and dev tools unbound. No in-world overlaps remain.
- **Settlement safety**: guns and explosive ammunition do not destroy or ignite blocks; It Takes a Pillage no longer turns village iron golems into hostile Clay Golems and has no night sieges (a Clay Golem killed our test mobs and player); Iron's ice spider patrols off.
- **Balance**: TaCZ damage multiplier 0.6 for new worlds (provisional). [Combat tiers](COMBAT-TIERS.md) list styles, tiers and found interactions (bullets ignore projectile immunities; Ignis rejects bullets/arrows).
- **Integration** ([script](../kubejs/server_scripts/20_alpha5_integration.js)): gunsmith table and 70 gun recipes tiered on Create parts; Ars apparatus can make a precision mechanism; Create heated mixing can make Source Gems; duplicate festive foods share `winterbound:`/`forge:` tags.
- **Questbook**: original navigation groups (Start Here, Our Winter, Your Craft, Field Guide, Optional Expeditions) and an 8-node [presentation test chapter](../config/ftbquests/quests/chapters/winterbound_presentation_test.snbt). Not the production questbook.
- **Progression prototype (ADR-023)**: the [ledger script](../kubejs/server_scripts/30_progression_ledger.js) implements the Last Hearth community project with three contribution routes, daily caps, one-time milestone entitlements with late-join catch-up and a capped daily contract. [Evidence](testing/progression-01.json): 15/15 logic tests, live contributions, milestone, contract, save/restart persistence and a second identity's catch-up. A Hearth Offering Box block takes contributions by right-click, and FTB Quests community quests mirror the shared totals (tested to completion). A second project (Winter Market) opens after the hearth, every operation goes to a bounded audit log, a force-kill test showed ledger and inventory revert together, and the first personal chapter (Your Craft: Sorcery) stays per-player. Multiplayer tests remain deferred.

## 0.3.0 progress (2026-12-01)

- **Ledger (ADR-024):** campaign data in [25_campaign_definitions.js](../kubejs/server_scripts/25_campaign_definitions.js) covers six acts. Last Hearth, Winter Market and Great Bakery are implemented; Northern Railway, Observatory, Winter Guard, Star Fragments, Santa's Workshop, Christmas Festival and Northern Star are future definitions. Rules are in [PROGRESSION-PROTOTYPE.md](PROGRESSION-PROTOTYPE.md). Evidence: [progression-02](testing/progression-02.json).
- **Questbook (ADR-025):** 64 original quests in 12 chapters, generated from [questbook/](../questbook/README.md), with an original theme and flexible progression. Six mastery quests give one-time community credit per player. Evidence: [questbook-01](testing/questbook-01.json).
- **Plans:** [economy](ECONOMY-PLAN.md), [skills](SKILLS-PLAN.md), [deferred multiplayer acceptance](MULTIPLAYER-ACCEPTANCE.md).

## Testing results

**Agent client pass, limited scope** ([alpha5-01](testing/alpha5-01.json)), integrated singleplayer through an offline dev launch of the same instance (ADR-022): five launches without crashes; TaCZ firing, aiming, auto fire and reload with shaders; measured bullet, melee and spell damage; Better Combat animations; Simply Swords and Epic Knights two-handers; Iron's firebolt/fireball/heal; Ars ritual activation; integration recipes present; questbook chapter rendered with all four node shapes; keymap applied; nine bosses took melee and fire magic, and bullet damage types except Ignis (and Wroughtnaut from the front).

**Follow-up client checks:** the attachment screen opened with Z and fitted an extended magazine; a shield raised against a live zombie (blocking damage not measurable by automation); TaCZ bullet types are tagged as projectiles and a powered Wither still takes them. **Not run:** Ars spell crafting and Starbuncle transport (binding not achievable by automation), Iron's spell wheel, live boss fights, natural-speed ritual growth. **Deferred:** all dedicated-server and multiplayer tests. **Static:** `node tools/validate.mjs` and `--instance` pass.

## Known issues

- Epic Knights tin, silver and bronze shields may lack metal sources (unverified).
- Ritual of Overgrowth spreads tall grass on grass blocks near gardens.
- FTB Chunks map-task NPE (`HeightUtils.skipBlock` reading a null block state on its background thread) is caught and logged by FTB Chunks itself, appears around joins, and the latest 2001.3.8 has identical map classes, so no upstream fix exists; accepted as log noise. JER's villager error is `VillagersHelper.getPoiBlocks` calling `Optional.get` on a modded profession without a registered job-site POI (likely MCA); JEI skips two entries and continues. The earlier Supplementaries attribution is superseded. JourneyMap remains the map.
- Inherited nonfatal warnings unchanged: exclusive_weapons smithing templates, loot-table parse errors in naturalist/maidensmerrymaking/christmas_culinary/adorable_eggs, EMF model notices, Mowzie's grottol models.
- Mods rewrite authored text configs with CRLF on each launch; the validator now compares normalized text.

## Next steps

1. Ryan: optional quick play of the [alpha.5 demos](ALPHA5-DEMOS.md) for feel (guns vs melee vs magic). Not blocking.
2. Live boss fights per tier and style; decide whether bullets should respect projectile immunities.
3. Progression: more personal chapters (Steel, Powder, Hearth), decide whether quest completions also feed the campaign, then plan the multiplayer acceptance run.
4. Remaining integrations (equipment upgrades from exploration resources), Slice & Dice / train / Confectionery / AE2 tutorials, and the FTB Chunks / JER fixes.

## Implementation references

[Integration script](../kubejs/server_scripts/20_alpha5_integration.js), [dev probe](../kubejs/server_scripts/90_dev_probe.js), [demo functions](../tools/demos), [dev launcher](../tools/dev/Launch-DevClient.mjs), [input helper](../tools/dev/GameInput.ps1), [demo installer](../tools/dev/Install-DemoFunctions.mjs), [keymap tool](../tools/Apply-Keymap.mjs), [inventory tool (Node)](../tools/Update-Inventory.mjs), [TaCZ config](../config/tacz-common.toml), [server defaults](../defaultconfigs), [compatibility](COMPATIBILITY.md), [research](RESEARCH.md), [winter references](M2-WINTER-CHECKPOINT.md).

Existing recovery archives remain local; no new full backup (waived). Public source: [chogothigon/winterbound](https://github.com/chogothigon/winterbound).
