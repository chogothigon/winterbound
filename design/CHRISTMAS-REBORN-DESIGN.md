# Christmas Reborn (Act VI) — design for 0.7.0 (proposal, not implemented)

Written 2026-12-01 during 0.6.0. For the creative director's review. Stable project IDs already reserved: `santas_workshop` (`santas_workshop_restored`), `christmas_festival` (`christmas_festival_ready`), `northern_star` (`northern_star_restored`). Act VI opens after `longest_night_survived`.

## Campaign

1. **Santa's Workshop restored** — community project with routes for toys (Toy Workshop items, automated lines welcome), wrapping, machinery (Create parts), magic (enchanted ornaments) and food for the elves. Milestones unlock workshop recipes (new toys, a sleigh decoration set).
2. **The Christmas Festival** — a gathering project: decorations, music (Immersive Melodies), feast dishes, lights and a festival square that players build and register like the Star Ward. A festival day can be started by an operator vote.
3. **The Northern Star restored** — finale at the Star Ward site: the recovered fragments are set into the ward in a short ceremony (no combat). Every participant of earlier acts is credited; the sky changes only locally (particles, beacon-style beam), not world rules.

## Seasonal activities (replayable after the story)

- **Gift exchanges and Secret Santa** — opt-in pairing by command, wrapped gifts delivered through the existing gift system; credit only when the recipient unwraps.
- **Snowball competitions** — arena registered like the Star Ward; hits counted on players who joined the round; no damage.
- **Building competitions** — plots registered by operators; votes by players; cosmetic trophies.
- **Festive food challenges** — timed cooking lists using Farmer's Delight and festive mods; ledger-recorded once per season.
- **Holiday collections** — extend Collections of the North with seasonal sets.
- **Post-story challenges** — Hard Longest Night replays, festival hosting, festive mastery.

## Original advent calendar

- Server-wide, 24 doors, real-world dates **December 1–24** in an **explicit configured timezone** (default UTC, set by the operator).
- Each door is a personal once-per-season entitlement (small festive items, recipes, a cosmetic). **Catch-up:** missed doors stay claimable until the season ends; no streaks or penalties.
- Outside December the calendar is hidden; the story remains fully playable all year.
- Implemented in KubeJS with the ledger's entitlement model, not Lightman's Currency's seasonal rewards (which stay disabled).

## Not decided

Whether the festival needs its own arena, how voting works on a dedicated server, and how long the season lasts after December 25 are left for the creative director.
