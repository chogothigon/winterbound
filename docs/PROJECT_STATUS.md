# WinterBound project status

Updated **2026-11-30**. Version **0.2.0-alpha.5 "Steel and Sorcery"**. Phase: **combat, firearms and magic foundation installed; limited client runtime tests passed; dedicated-server work deferred by standing instruction**. Milestone 2 continues. The repository is authoritative; start with [instructions](../AGENTS.md), [roadmap](ROADMAP.md), [decisions](DECISIONS.md) and [changelog](../CHANGELOG.md).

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

- **Controls** ([keymap](../config/winterbound/keymap.json), ADR-021): guns R/G/H/Z, Iron's V cast and X wheel, Ars C book and Y radial; voice menu Alt+V; Cataclysm abilities, quiver and Alex's Caves ability on Alt; Iris reload, Curios and dev tools unbound. Remaining overlap: Z (TaCZ attachments vs Just Zoom).
- **Settlement safety**: guns and explosive ammunition do not destroy or ignite blocks; It Takes a Pillage no longer turns village iron golems into hostile Clay Golems and has no night sieges (a Clay Golem killed our test mobs and player); Iron's ice spider patrols off.
- **Balance**: TaCZ damage multiplier 0.6 for new worlds (provisional). [Combat tiers](COMBAT-TIERS.md) list styles, tiers and found interactions (bullets ignore projectile immunities; Ignis rejects bullets/arrows).
- **Integration** ([script](../kubejs/server_scripts/20_alpha5_integration.js)): gunsmith table and 70 gun recipes tiered on Create parts; Ars apparatus can make a precision mechanism; Create heated mixing can make Source Gems; duplicate festive foods share `winterbound:`/`forge:` tags.
- **Questbook**: original navigation groups (Start Here, Our Winter, Your Craft, Field Guide, Optional Expeditions) and an 8-node [presentation test chapter](../config/ftbquests/quests/chapters/winterbound_presentation_test.snbt). Not the production questbook.
- **Progression prototype**: [API research and plan](PROGRESSION-PROTOTYPE.md): solo FTB teams for personal progress, a KubeJS persistent ledger for shared projects, XMod Compat custom tasks to display it, pending/delivered entitlements and day-window contract caps. No helper mod needed unless the probe disproves persistence.

## Testing results

**Agent client pass, limited scope** ([alpha5-01](testing/alpha5-01.json)), integrated singleplayer through an offline dev launch of the same instance (ADR-022): five launches without crashes; TaCZ firing, aiming, auto fire and reload with shaders; measured bullet, melee and spell damage; Better Combat animations; Simply Swords and Epic Knights two-handers; Iron's firebolt/fireball/heal; Ars ritual activation; integration recipes present; questbook chapter rendered with all four node shapes; keymap applied; nine bosses took melee and fire magic, and bullet damage types except Ignis (and Wroughtnaut from the front).

**Not run:** attachment refit screen, shield blocking against a live attacker, Ars spell crafting and Starbuncle transport, Iron's spell wheel, live boss fights, natural-speed ritual growth. **Deferred:** all dedicated-server and multiplayer tests. **Static:** `node tools/validate.mjs` and `--instance` pass.

## Known issues

- Z overlap (TaCZ attachments / Just Zoom). Epic Knights tin, silver and bronze shields may lack metal sources (unverified).
- Ritual of Overgrowth spreads tall grass on grass blocks near gardens.
- FTB Chunks height-scanner NPE and JER/Supplementaries null-trader errors: unchanged and still seen in logs (`VillagerWrapper` broken recipe). Not investigated further this milestone; JourneyMap remains the navigation map.
- Inherited nonfatal warnings unchanged: exclusive_weapons smithing templates, loot-table parse errors in naturalist/maidensmerrymaking/christmas_culinary/adorable_eggs, EMF model notices, Mowzie's grottol models.
- Mods rewrite authored text configs with CRLF on each launch; the validator now compares normalized text.

## Next steps

1. Ryan: optional quick play of the [alpha.5 demos](ALPHA5-DEMOS.md) for feel (guns vs melee vs magic). Not blocking.
2. Live boss fights per tier and style; decide whether bullets should respect projectile immunities.
3. Progression prototype: API probe script, then the singleplayer vertical slice.
4. Remaining integrations (equipment upgrades from exploration resources), Slice & Dice / train / Confectionery / AE2 tutorials, and the FTB Chunks / JER fixes.

## Implementation references

[Integration script](../kubejs/server_scripts/20_alpha5_integration.js), [dev probe](../kubejs/server_scripts/90_dev_probe.js), [demo functions](../tools/demos), [dev launcher](../tools/dev/Launch-DevClient.mjs), [input helper](../tools/dev/GameInput.ps1), [demo installer](../tools/dev/Install-DemoFunctions.mjs), [keymap tool](../tools/Apply-Keymap.mjs), [inventory tool (Node)](../tools/Update-Inventory.mjs), [TaCZ config](../config/tacz-common.toml), [server defaults](../defaultconfigs), [compatibility](COMPATIBILITY.md), [research](RESEARCH.md), [winter references](M2-WINTER-CHECKPOINT.md).

Existing recovery archives remain local; no new full backup (waived). Public source: [chogothigon/winterbound](https://github.com/chogothigon/winterbound).
