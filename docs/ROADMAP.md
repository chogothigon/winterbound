# Development roadmap

Updated **2026-12-01**. Current **0.6.0-dev — The Longest Night**, experimental content candidate on `claude/project-thread-nhqvuo`; main stays alpha.4. [Status](PROJECT_STATUS.md), [brief](../design/LONGEST-NIGHT-BRIEF.md), [evidence](testing/longest-night-01.json).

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
