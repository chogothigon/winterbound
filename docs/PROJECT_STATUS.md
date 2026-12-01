# WinterBound project status

Updated **2026-12-01**. Phase: **0.5.0-dev, Echoes of the Star — core content implemented and client-tested in a limited scope; live boss balance and several manual checks remain open**. Development candidate, not a release. [Milestone brief](../design/ECHOES-OF-THE-STAR-BRIEF.md) governs this milestone; [handoff](HANDOFF.md) records operations.

## Authority, platform and selection

Branch `claude/project-thread-nhqvuo`, authorized public destination https://github.com/chogothigon/winterbound. `main` intentionally remains alpha.4 at `599cb2e`; do not merge development into it.

Minecraft **1.20.1**, Forge **47.4.6**, Java **17**. **311 active JARs**, unchanged this milestone ([inventory](../mods.current.json), [additions](inventory/additions.json), [removals](inventory/removals.json); candidates, not an approved lock). Adventure content used: Twilight Forest 4.3.2508, Blue Skies 1.3.31, Cataclysm 3.16, Mowzie's 1.7.3, Iron's Spells 3.16.4, Alex's Mobs 1.22.9, Alex's Caves 2.0.2, Dungeons and Taverns 3.0.3, YUNG's suite, Simply Swords 1.70.2 (loot paced, ADR-036). Dimension roster stays Twilight Forest, Everbright, Everdawn.

## Completed work (accepted decisions in [DECISIONS](DECISIONS.md))

- **Act IV (ADR-033/034):** Northern Observatory (600; milestones `northern_observatory_lens_ground` 300 new, `northern_observatory_built` 600 stable), Winter Guard (500; `winter_guard_mustered` 250 new, `winter_guard_ready` stable) and Star Fragments (goal 12; `star_fragments_half` 6 new, `star_fragments_found` stable). Each material project has seven capped routes for different roles; fragments come only from 28 bounded sources (16 noncombat), once per world, with echoes kept before the Observatory opens. `/winterbound fragments` lists finders.
- **Boss participation:** 27 bosses in campaign data; credit to every eligible attacker within radius at death. Used by the Naga, Lich, Alpha Yeti and all new mastery hunts.
- **Frost Tokens (ADR-035):** once-per-player ledger entitlements for remarkable deeds; Frost Laurel and small keepsakes; no Hearth Coin exchange.
- **Night Sky Survey:** original Star Charts used at night under open sky, once per 512-block region; the five-region network is a research fragment source.
- **Questbook: 279 quests in 19 chapters** (was 183/15). New: Twilight Forest (21, following the mod's actual biome locks; Snow Queen central but optional; Final Castle honestly marked unfinished), Everbright and Everdawn (15, native-gear rules taught), Legendary Hunts (14, four tiers), Collections of the North (9, ownership only); First Expeditions +13 (Overworld landmarks, Alex's Caves including the Gingerbread Town, Nether, End); Act IV +10; expert objectives in eight craft chapters +14.
- **Carry-over fixes:** train tasks need 48 / 600 blocks of real travel; gift NBT and inventory hardening; Steel accomplishment needs a recorded shield block (Engineering's relies on the mixer advancement before it); skill experience behind the eligibility gate and Harvest Festival perk fix (ADR-037).
- **Balance:** Simply Swords uniques paced toward late structures; Twilight uncrafting bans for tokens, shards, laurels and gifts. [Combat roster](COMBAT-TIERS.md) rewritten from installed progression data with decisions on Wither/bullets, Ignis and TaCZ 0.6.
- **Design:** [Longest Night proposal](../design/LONGEST-NIGHT-DESIGN.md) linking Observatory, Guard and fragments to a controlled, recoverable event.

## Testing (passed / failed / unrun)

Runtime evidence is **integrated singleplayer**, agent-observed, offline developer launcher, disposable world `WB-Dev-Echoes` ([echoes-01](testing/echoes-01.json)).

- **Passed:** scripts load (5 startup, 12 server, 0 errors); ledger self-test 47/47 in game; registry dump with all 279 quests validated; Observatory and Winter Guard completed through real offerings with refusals after completion; milestone rewards and fragment applications; a real fragment from travelling to both skylands; boss participation (attributed damage), Creative refusal, a Frost Token issued once; sky survey with night, sky, region and developer checks; empty and anonymous gifts; Survival meal and hostile-kill skill experience, passive kills ignored.
- **Failed then fixed in the run:** `event.cancel()` ends KubeJS 6 handlers (survey code never ran); `level.dayTime` not numeric (now `getDayTime()`).
- **Logic:** Test-Progression 23 scenarios + 47 assertions; Test-Questbook 27 fixtures; `validate.mjs` and `--instance` pass.
- **Follow-up session (same day):** new chapters visually reviewed (Blue Skies boss icons made distinct); all 13 new recipes resolve; a live Naga fight in a sky arena with the tier-1 melee kit took it to 23% health while the tester fell to 1% before an outside game-mode change interrupted it; the pistol run produced no data.
- **Second follow-up:** live Naga pistol fight completed (21 s, ~19 rounds); Blue Skies foreign-gear penalty measured and firearm gap closed (ADR-039, verified 7.0 -> 4.1 per shot in Everbright, Overworld unchanged); Create press toy route ran (sheets -> springs); unblocked hits correctly not counted as shield blocks.
- **Unrun (residual):** a melee boss fight to completion without interruption, any magic encounter, the mixer toy route (rig fault), Blue Skies foreign-gear nerf against firearms/spells, train-ride movement, counted ritual/gift/shield/firearm tasks, token recipes and uncrafting bans, lens Create/Ars routes, unique-weapon chest sampling, visual review of the four new chapters. **Deferred (ADR-017):** all dedicated, Linux/LXC and multiplayer runtime; see [multiplayer acceptance](MULTIPLAYER-ACCEPTANCE.md).

## Known issues

- Boss participation trusts attack events before immunity checks: wounding a boss that is immune to your weapon still counts if you are present at its death. A boss that dies to any cause credits wounded players nearby. Multipart bosses (Hydra heads, dragon parts) may only credit the killer; unverified.
- Twilight Forest and Blue Skies progression advancements accept a held trophy or key by design; the book treats them as unlocks, not victories.
- Farmer's Delight cooking pots and Create machines still give no crafting experience.
- Pufferfish attribute values read NaN in `/attribute get` (display only). Inherited FTB Chunks, JER, loot, model and visual warnings unchanged.
- The background input harness only registers right-clicks reliably with `focus`, and `/reload` re-adds `wb_dev` in the dev world.

## Outstanding work

1. Live encounters per tier with each style (fixtures prepared; precise list in [COMBAT-TIERS](COMBAT-TIERS.md)); review TaCZ 0.6 with evidence.
2. Carried demonstrations: Confectionery line, Slice & Dice, two-station train (also exercises the ride tasks), powered AE2 autocrafting, Ars spell construction and Starbuncle, Iron's spell wheel, Create toy line.
3. Visual pass over the older chapters (the four new ones are done).
4. Machine execution of the new Create/Ars routes, including three cross-discipline recipes (ADR-038).

## Implementation references

[Campaign](../kubejs/server_scripts/25_campaign_definitions.js), [ledger](../kubejs/server_scripts/30_progression_ledger.js), [quest tasks and boss participation](../kubejs/server_scripts/35_quest_tasks.js), [skills](../kubejs/server_scripts/40_skills.js), [toy workshop](../kubejs/server_scripts/45_toy_workshop.js), [Echoes items, survey and tokens](../kubejs/server_scripts/55_echoes.js) + [registration](../kubejs/startup_scripts/30_echoes.js), [quest specs](../questbook/specs/), [quest source](../questbook/README.md), [ID history](../questbook/id-history.json), [validator](../tools/lib/quest-validation.mjs), [fixtures](../tools/demos/), [loot pacing](../config/simplyswords/loot.toml), [overrides](../release-overrides.json).
