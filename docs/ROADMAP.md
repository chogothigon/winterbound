# Development roadmap

Updated **2026-12-02**. Current **0.7.0-dev — Christmas Reborn** (static candidate behind a preview gate); The Longest Night acceptance is still owed first. [Brief](../design/CHRISTMAS-REBORN-BRIEF.md), [status](PROJECT_STATUS.md).

| 0.7 area | State / exit criterion |
|---|---|
| Act V acceptance | Open: resume night3, failure/retry, genuine Story run, safety and reward checks, then flip `actGates.christmas_reborn` to open in a runtime-tested commit. Needs Computer Use. |
| Workshop, Festival, Star | Implemented and logic-tested. Exit: one preview-world playthrough through all three, with save/reload and duplicate checks. |
| Holidays | Implemented and logic-tested. Exit: client claims of a few advent doors, a feast basket and a building submission; multiplayer parts deferred. |
| Questbook | 356 / 23 written. Exit: registry dump, SNBT generated, visual pass of the three new chapters. |
| Demonstrations | Carried over (Confectionery, slicer, two-station train, AE2, Ars, Iron's, toy assembly, Star Lens recipes). |
| Presentation | Brief written; implementation is the next milestone. |


| 0.6 area | State / exit criterion |
|---|---|
| Controller, site, stations | Source implemented; limited client registration/start/repair/medicine checks passed. Complete all station and safety runtime checks. |
| Story sequence | Five configured waves; first two cleared, saved during wave three. Complete a genuine full Story run with modest gear and recorded assistance. |
| Recovery | Normal restart preserved checkpoint two, attempt and support points. Verify actual resume, failure, cleanup, cooldown and retry. |
| Rewards | Shared victory and bounded keyed personal rewards implemented/logic-tested. Verify live victory, no-attendance refusal, payout and replay prevention. |
| Standard / Hard | Six/seven waves and capped snapshot scaling implemented. Configuration/logic only; cooperative balance deferred. |
| Questbook | 310 quests / 20 chapters; 23-quest event chapter. Complete current-client visual/task review. |
| Fragment integrity | 30 sources, 16 classified noncombat; transitive quest-gate validation and bounded extra bonus. Representative runtime routes remain. |
| Boss evidence | Positive post-mitigation/recent/minimum share implemented. Test ordinary and multipart bosses; do not use attempted-hit fallback. |
| Christmas Reborn | Concise proposal only. Review after Act V acceptance; no full Act VI/calendar implemented. |

**Current blocker:** Computer Use remains in a reported Escape-stop state despite the user's clarification. Resume client acceptance in a fresh turn; do not mark full Story passed. Final handling changes after client activity are static-only.

## Carry-over tests

0.5 scoped passes already recorded: four new chapter visual reviews, 13 recipes resolved, assisted M1911 Naga kill, Everbright firearm adjustment, Create press route. Retain the limits; no automatic global gun nerf.

Open: complete early melee/magic encounters, representative intermediate/advanced fights, Blue Skies magic rules, Confectionery, slicer, two-station train and counted travel, powered AE2 autocrafting, Ars spells/Starbuncle, Iron's wheel, toy assembly, lens routes, counted gifts/rituals and cross-discipline recipes. Prove a known native recipe in a powered mixer before wrapping paper. Optional machinery does not block independent work.

## Next phases

1. Finish Act V acceptance and its runtime-tested checkpoint; update docs and push verified source batches.
2. Christmas Reborn: Santa's Workshop, festival, Northern Star, optional festive activities; progress toward roughly 350 meaningful quests and presentation polish. [Proposal](../design/CHRISTMAS-REBORN-DESIGN.md) is not accepted implementation.
3. After feature completion only: dedicated multiplayer compatibility/stabilization (ADR-017), reviewed lock, native Ubuntu LXC/systemd/Java 17, two-client acceptance and 5–10 player soak.
4. Release: reproducible client export, rights review, visual presets, persistence/recovery rehearsal.

Current worlds remain disposable; no routine full backup or legacy-save compatibility gate.
