# Development roadmap

Updated **2026-12-04**. This is the single roadmap. Current: **0.10.0-dev, The Northern Chronicle, client release candidate rc4** (owner playtests of rc1, rc2 and rc3 done and answered; rc4 is static-validated. Exit: the owner's rc4 playtest ([RC4-OWNER-PLAYTEST.md](testing/RC4-OWNER-PLAYTEST.md)) and labs ([RC4-LAB.md](testing/RC4-LAB.md)) pass, the lock is approved, a fresh import of the approved export, the Standard siege safety run; then Batch G, the dedicated-server Beta, on the owner's approval). Feature classes are in [FINAL-AUDIT.md](FINAL-AUDIT.md), and the release gate is in [RELEASE-READINESS.md](RELEASE-READINESS.md) (Blocking, Important, Optional).

## Path to 1.0

| Step | What | State |
|---|---|---|
| A | Northern Chronicle Acts I to VI, hearth in Act III, Nether expedition, deliveries and gifts, Commission hardening | Done (static) |
| B | Mod audit and removal batch m10-final-01 | Recorded; to apply on the device |
| C | Siege safety, bypass review, script performance review | Done (static) |
| D | Device checks: quarantine, registry dump, script load, questbook, Commission, GUI scales, presets | Next |
| E | Wiki (MkDocs Material) built from the pack source; Nginx/LXC deploy files | In progress |
| F | Release lock, client export, fresh CurseForge import, hashes recorded | After D |
| G | Dedicated server and multiplayer beta | **Needs the owner's approval**; plan only |
| H | Owner playtest (no cheats), fixes, 1.0 tag | In progress: rc1 and rc2 played and answered (rc2, rc3); rc3 owner test owed |
| H3 | RC3 community expansion: no daily allowance, 4,000-18,000 EP goals, large shipments collected in trips, bulk offer (ADR-063) | Done; owner rc3 logs show large offers and a one-trip collection; multi-trip collection and A8-A11 in a copied world owed |
| H4 | Owner rc3 playtest fixes: desk script fault, shift-click lining quest, boiler strength (ADR-064) | Done (static); in rc4, owner re-check C5-C7 |
| H5 | RC4 navigation: 13 questbook groups, chapter links, siege explosion boundaries, lock issue classification (ADR-065) | Done (static); owner checks C2-C4, C10 and labs L3-L4 |

Earlier stages are below for history.

| 0.9.1 exit criterion | State |
|---|---|
| Reference research, style guide, five groups, five stages | Done |
| Every quest rewritten by hand; early progression rebuilt | Done (static-validated) |
| Honest completion (advancements, event checks, self-checks) | Done (static-validated) |
| Progression journey review and shortcuts | Done; chocolate-bar proof key open |
| UI fixed and checked at several GUI scales, before and after | Partial: defaults fixed and checked at 2, 3 and 4; tips overlap at scale 4 |
| Fresh-world playtest of intro, engineering, casual and adventure paths | Unrun (needs a person; [playtest-091](testing/playtest-091.json)) |

Previous: 0.9.0-dev — Progression, Difficulty and Balance. Balance work is static-validated; see the [balance report](balance/README.md) for its acceptance table.

| 0.9.0 exit criterion | State |
|---|---|
| Contribution values, route shares, campaign profiles | Static-validated |
| Group simulation 1/4/6/10 | Done (model with stated assumptions) |
| Longest Night 1-10 scaling and Herald finale | Static-validated; durations unmeasured |
| Economy, skills, exploits, engineering and firearm audits | Static-validated; jar checks listed |
| Live combat, magic and boss tests; benchmarks | Blocked (client access) |
| MCA onboarding; questbook visual review | Blocked (client access) |
| Clean CurseForge export and fresh import | Unrun |

Previous: 0.8.0-dev — The Christmas Edition. Backlog: [RELEASE-READINESS.md](RELEASE-READINESS.md). Status: [PROJECT_STATUS.md](PROJECT_STATUS.md).

| 0.8.0 exit criterion | State |
|---|---|
| The Longest Night full Story acceptance and runtime-tested Act V commit | **Passed** (Story, singleplayer; [longest-night-02](testing/longest-night-02.json)); Standard/Hard unrun |
| Act VI preview-world run; production gate opened | **Passed**; gate `'open'` ([christmas-reborn-02](testing/christmas-reborn-02.json)) |
| Representative holiday checks (advent, baskets, building) | **Passed** singleplayer paths; two bugs fixed; multiplayer parts deferred |
| Original branding visible on title and loading screens | Partial: wordmark and loading art seen; edition ribbon, splashes and tips overridden by inherited packs |
| Questbook visual and writing pass over all 23 chapters | Writing pass done for internal terms; visual pass blocked |
| Engineering, storage and magic demonstrations turned into tutorials | Blocked |
| Cozy and Performance presets measured | Unrun |
| Audio | Kept by owner decision (2026-12-02) |
| Clean client export and first launch | Unrun |

**Next stage after 0.8.0: Beta** — exact release lock, dedicated-server packaging, Ubuntu LXC deployment, real multiplayer compatibility, performance testing and release stabilization (ADR-017). Not started during 0.8.0.

## Carry-over tests

0.5 scoped passes already recorded: four new chapter visual reviews, 13 recipes resolved, assisted M1911 Naga kill, Everbright firearm adjustment, Create press route. Retain the limits; no automatic global gun nerf.

Open: complete early melee/magic encounters, representative intermediate/advanced fights, Blue Skies magic rules, Confectionery, slicer, two-station train and counted travel, powered AE2 autocrafting, Ars spells/Starbuncle, Iron's wheel, toy assembly, lens routes, counted gifts/rituals and cross-discipline recipes. Prove a known native recipe in a powered mixer before wrapping paper. Optional machinery does not block independent work.

## Batch G: private multiplayer Beta (active since 2026-12-06)

Exit criteria for leaving Beta.1: clean Linux dedicated boot of the exact selection with real log review; two-player checklist and siege safety test ([BETA1-TWO-PLAYER.md](testing/BETA1-TWO-PLAYER.md)); a tested restore; the 12 provisional install sides confirmed; owner approval of the lock. Then natural group play with spark measurements ([BETA-GROUP-PLAYTEST.md](testing/BETA-GROUP-PLAYTEST.md)), fixes bundled into 0.10.0-beta.2, and the Unlisted CurseForge project ([CURSEFORGE.md](CURSEFORGE.md)). No new content milestone during Batch G.

Beta.2 (built 2026-12-24; the exit checks below are still open except the approved survey): Star Ward arena rework (ADR-067). Exit: the owner's [STAR-WARD-ARENA-PLAYTEST.md](testing/STAR-WARD-ARENA-PLAYTEST.md) passes in singleplayer and on the dedicated server, survey timings stay within the 2 ms budget, a beta.1 world upgrades; then build and record `0.10.0-beta.2`. Open: the owner's choice between one shared night and per-team nights.

## Next phases (historical list; item 3 is now Batch G)

1. Finish Act V acceptance and its runtime-tested checkpoint; update docs and push verified source batches.
2. Christmas Reborn: Santa's Workshop, festival, Northern Star, optional festive activities; progress toward roughly 350 meaningful quests and presentation polish. [Proposal](../design/CHRISTMAS-REBORN-DESIGN.md) is not accepted implementation.
3. After feature completion only: dedicated multiplayer compatibility/stabilization (ADR-017), reviewed lock, native Ubuntu LXC/systemd/Java 17, two-client acceptance and 5–10 player soak.
4. Release: reproducible client export, rights review, visual presets, persistence/recovery rehearsal.

Current worlds remain disposable; no routine full backup or legacy-save compatibility gate.
