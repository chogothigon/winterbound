# WinterBound release-readiness checklist

The single authoritative list. Updated **2026-12-02** at 0.9.1-dev (questbook rewrite static-validated; first client check in [playtest-091](testing/playtest-091.json)). 0.9.0 balance changes are static-validated only; see the [balance report](balance/README.md). Historical evidence stays in `docs/testing/` with its own limits; this page states what is true now. Status words: **Passed**, **Partial**, **Failed**, **Unrun**, **Blocked** (needs client access: Computer Use), **Deferred** (multiplayer/server phase, ADR-017).

**Verdict: not ready for Beta.** Acts V and VI passed singleplayer client acceptance on 2026-12-01; presentation, export and all multiplayer work remain.

## Essential client acceptance

| Area | Status | Evidence / what is missing |
|---|---|---|
| Fresh startup (dev launcher) | Passed (limited) | 0.8.0 sources: 8 startup + 18 server scripts load with 0 errors (2026-12-02, no UI interaction); earlier [christmas-reborn-01](testing/christmas-reborn-01.json). Not a fresh CurseForge import |
| Fresh CurseForge import and first launch | Passed (smoke, experimental export) | 0.9.1 re-import passed 2026-12-02: title in about 2.5 min, scripts 0 errors, spawn 48.6 s ([playtest-091](testing/playtest-091.json)). [export-01](testing/export-01.json): 311 mods downloaded, title screen, new world, winter-only MCA starts, self-test 57/57. The first import ran out of memory at CurseForge's 4 GB default; the export now recommends 8 GB |
| New survival world, warmth, shelter, farming | Partial | [winter-01](testing/winter-01.json); extended comfort and balance open |
| Questbook onboarding | Partial | 0.9.1 rewrite: chapter list, The First Winter, Snowfall and Engineering checked in game at GUI scales 2, 3 and 4 ([ui-091/after](testing/ui-091/after/)). Other chapters not opened; the timed first hour unplayed |
| 0.9.1 play paths (intro, engineering, casual, adventure) | Unrun | Need a person at the PC; agent play cannot turn the camera without cheats ([playtest-091](testing/playtest-091.json)) |
| Chocolate-bar shortcut (`engineering_mixer`, 150 EP by possession) | Open | Add a proof key before Beta ([journey review](../design/PROGRESSION-JOURNEY.md), shortcut 1) |
| HUD and menus at GUI scales 2 to 4 | Partial | FPS counter, sidebar and default scale fixed. Tips box still overlaps hearts at scale 4 |
| Community offerings and projects | Passed (limited); 0.9.0 values and profiles unrun | Acts I–IV in [rebuilding-framework-01](testing/rebuilding-framework-01.json) and later; Act VI routes logic-tested only |
| Skills | Passed (limited) | [skills-01](testing/skills-01.json); four trees not exercised live. 0.9.0 experience limits and reach trim unrun ([skills review](balance/skills.md)) |
| Economy pilot | Passed (limited) | [economy-01](testing/economy-01.json); wallet/bank/auction screens unrun. 0.9.0 contract windows and pay cap unrun |
| Engineering tutorials | Partial | Create press route passed; mixer, Confectionery, Slice & Dice, trains, sequenced assembly **Blocked** |
| Magic tutorials | Partial | Ritual observation earlier; spell construction, Starbuncle, Iron's wheel, Star Lens imbuement **Blocked** |
| Storage (AE2) | Blocked | Powered network and autocrafting demo |
| Dimensions | Partial | Twilight/Everbright entries and a Naga kill recorded; most bosses unrun |
| Original festive crafting | Passed (limited) | Toy wrapping, villager gifting, JEI routes (rebuilding-north-01); Create toy line **Blocked** |
| **The Longest Night** | **Passed (Story, singleplayer)** | [longest-night-02](testing/longest-night-02.json): checkpoint resume, failure, cleanup, cooldown/retry, all four stations, combat, death/interrupt, owner-played Story victory with Frost Herald, rewards, duplicate prevention, save/reload. Gaps: Corail Tombstone/vanilla advancements still credit event kills; Standard/Hard unrun. **0.9.1 siege rework (48-block arena, digging, route check, Nightmare and Legendary) is static-validated only and needs a new playthrough** |
| **Christmas Reborn (Act VI)** | **Passed (singleplayer)** | [christmas-reborn-02](testing/christmas-reborn-02.json): gate, contributions and caps, milestones, festival square, celebration, ceremony (Star Shards kept), duplicate prevention, save/reload. Gate now `'open'` |
| Advent calendar | Passed (singleplayer) | Craft, place, door UI, claims, future/repeat refusal, full inventory → pending claim, config validation, timezone, reload ([christmas-reborn-02](testing/christmas-reborn-02.json)); timezone bug fixed |
| Secret Santa, snowball, building, baskets | Partial / Deferred | Baskets and building-contest host paths passed; Secret Santa refuses under three members; pair/round play Deferred (multiplayer) |
| Save/reload persistence | Passed (limited) | Skills, economy, Act V checkpoint and victory, Act VI and advent state across reloads |
| Original visual presentation | Runtime-checked 2026-12-02 (title screen) | WinterBound wordmark, CHRISTMAS EDITION ribbon, original snowy-valley panorama and original splash text all show on the title screen (ADR-048). Village loading art shows. Three loading screens showed only WinterBound tips (crafts, advent, Christmas crafting) ([presentation-01](testing/presentation-01.json)). MCA onboarding still offers desert/savanna starts |
| Cozy / Performance presets | Unrun | Proposed in [PRESENTATION.md](PRESENTATION.md); no measurements |

## Release blockers outside gameplay

| Item | Status |
|---|---|
| Audio: Christmas Music Discs and two music resource packs | Passed (owner decision 2026-12-02: keep; the music is fine) |
| Inherited ChristmasPack panorama/edition and other Christmas Chronicles branding | Done on the title screen (shadowed by winterbound_title, ADR-048); ChristmasPack's in-game textures kept, redistribution rights still unreviewed |
| Client export (CurseForge manifest + reviewed overrides only) | Experimental: `tools/Build-ClientExport.mjs` builds a byte-reproducible ZIP (311 references, 219 overrides, 8 GB recommended); unreviewed inherited configs and ChristmasPack not included; `releaseLock` is null |
| Exact release lock (`mods.lock.json`) | Unrun (Beta) |
| Developer content out of the release | Partial: workshop smoke test retired; probes inert without `wb_dev`; 91_/92_ fixtures gitignored; overrides contain no fixtures |
| Inherited warnings (FTB Chunks map, JER, models, invalid recipes) | Partial; documented in [COMPATIBILITY.md](COMPATIBILITY.md) |

## Deferred to Beta (multiplayer and server)

Everything in [MULTIPLAYER-ACCEPTANCE.md](MULTIPLAYER-ACCEPTANCE.md): dedicated packaging, Ubuntu LXC/systemd/Java 17, two-client joins, concurrency of offerings and events, Secret Santa and snowball rounds with real players, festival and ceremony witnesses, performance soak.
