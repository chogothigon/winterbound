# 0.7.0 Christmas Reborn — milestone brief

Approved 2026-12-02 by the creative director (refines [the design proposal](CHRISTMAS-REBORN-DESIGN.md)). Final major gameplay milestone; presentation follows (see [presentation brief](PRESENTATION-BRIEF.md)).

## Order of work

1. **Finish The Longest Night acceptance** (resume `night3`, failure/retry, a genuine Story run, safety and reward checks) and make a runtime-tested Act V commit. Uses Computer Use only through its supported interface; if it is unavailable, record the blocker and keep Act VI behind its preview gate.
2. **Act VI, Christmas Reborn**, requiring `longest_night_survived`, in order: Santa's Workshop → Christmas Festival (prepare, then celebrate) → Northern Star. No new mandatory combat.

## Act VI

| Step | Stable IDs | What players do |
|---|---|---|
| Santa's Workshop | `santas_workshop` / `santas_workshop_restored` (+ new `santas_workshop_tooled`) | Nine routes: handmade toys, workshop parts (automation-friendly), wrapping, wrapped gifts and hampers, machinery, ornaments, magic, treats, construction and lighting. |
| Festival preparation | `christmas_festival` / `christmas_festival_ready` | Eight routes: decorations, feast food, toys and gifts, lighting, music, building, manufactured decorations, magical ornaments. Supplies are preparation, not proof of a built square. |
| Festival celebration | new event project `festival_celebration` / `christmas_festival_celebrated` | Players build a festival square, place the original Festival Star marker and the host confirms it; the host starts a short, local, peaceful celebration. |
| Northern Star | `northern_star` / `northern_star_restored` | A deliberate ceremony at the existing Star Ward. Reads recorded fragment progress from the ledger; consumes nothing. Once per world; personal keepsakes are keyed entitlements. |

Act VI ships behind a **preview gate** (`actGates.christmas_reborn = 'preview'`): its projects stay closed in normal play until Act V acceptance passes, unless an operator opts a test world in. Flip the gate to `open` in the runtime-tested Act V commit.

Permanent winter and the Christmas identity remain after the finale. Ordinary decorations, toy crafting and casual participation are never locked behind any project.

## Seasonal and social activities

- **Advent calendar:** original block, 24 doors, Dec 1–24 in a configured IANA timezone (default America/Denver), catch-up through Dec 31, personal once-per-season keyed entitlements (`advent:<season>:<door>`), small festive rewards, no streaks. Date logic is separate and tested with injected dates.
- **Gift exchange and Secret Santa:** opt-in, host-assigned derangement (no self-assignment), private recipient lookup, delivery counted only when the assigned recipient unwraps the giver's hand-wrapped gift, stable exchange IDs, once-per-exchange rewards. Villager gifts remain the singleplayer route for ordinary gifting quests.
- **Competitions:** opt-in snowball rounds at a registered arena (hits only between joined players, bounded rounds, no damage), host-judged building submissions (no self-voting rewards, cosmetic recognition), festive food baskets supplied once per season at three sizes.
- **Post-story:** optional mastery quests and visible storyline-completion recognition separate from questbook completion.

## Questbook

About 45 new quests (≈355 total): Workshop, Festival, finale, traditions, exchanges and competitions, post-story mastery. No per-door advent quests.

## Rewards and currency

Small, festive, keyed rewards; no Hearth Coin issuance from seasonal content; commemorative items are cosmetic. No atomicity claims.

## Testing

Logic tests (`tools/Test-ChristmasReborn.mjs`) for the act chain, gates, ceremony replay, advent dates (Nov 30, Dec 1, future doors, Dec 24/25/31, Jan 1, rollover, rollback, timezone boundaries, repeated claims), Secret Santa membership and pairing, competitions. Integrated-client checks where Computer Use allows; all multiplayer behaviour recorded as deferred.
