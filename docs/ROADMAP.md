# Development roadmap

Updated **2026-12-02**. Current: **0.9.1-dev — The Player Experience** (feature freeze).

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

## Next phases

1. Finish Act V acceptance and its runtime-tested checkpoint; update docs and push verified source batches.
2. Christmas Reborn: Santa's Workshop, festival, Northern Star, optional festive activities; progress toward roughly 350 meaningful quests and presentation polish. [Proposal](../design/CHRISTMAS-REBORN-DESIGN.md) is not accepted implementation.
3. After feature completion only: dedicated multiplayer compatibility/stabilization (ADR-017), reviewed lock, native Ubuntu LXC/systemd/Java 17, two-client acceptance and 5–10 player soak.
4. Release: reproducible client export, rights review, visual presets, persistence/recovery rehearsal.

Current worlds remain disposable; no routine full backup or legacy-save compatibility gate.
