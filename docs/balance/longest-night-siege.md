# Longest Night siege (0.9.1)

> **0.10.0-beta.2:** the arena, arrival points and path rule below are superseded by the Star Ward arena
> ([star-ward-arena.md](star-ward-arena.md), ADR-067): a build radius plus an arrival ring, a whole-ring survey and
> random arrivals. Difficulties, dig tiers and siege behaviour are unchanged.

Owner request after the first 0.9.1 playtest (2026-12-02): a bigger arena to build a fort in, monsters that rush the
ward or the players and break through, one required walkable path, and difficulty tiers up to "insanely hard".
Owner answers: radius 48 is fine for now, block damage stays, and players build whenever they like, then start.
Definitions: `kubejs/server_scripts/60_longest_night_definitions.js`. Runtime: `61_longest_night.js`. ADR-057.

## Arena

| Setting | 0.9.0 | 0.9.1 |
|---|---|---|
| Arena radius (arrival circle) | 20 | 48 |
| Arrival points | 4 | up to 8 (at least 2 to confirm) |
| Station radius | 16 | 24 |
| Leash radius | 28 | 64 |
| Participant radius | 40 | 72 |

## Difficulties

| | Story | Standard | Hard | Nightmare | Legendary |
|---|---|---|---|---|---|
| Waves | 5 | 6 | 7 | 8 | 10 |
| Dig tier | none | soft | stone | iron | any |
| Seconds stuck per dig | - | 6 | 4 | 3 | 2 |
| Field cap (10 players) | 24 | 24 | 24 | 32 | 40 |
| New enemies | | | spider, creeper | vindicator, witch | ravager, evoker |

Dig tiers: **soft** = hardness up to 3 and (hardness up to 0.8, or axe/shovel blocks, leaves, wool): wood, dirt, snow,
glass. **stone** adds pickaxe blocks that need no iron tool, hardness up to 6 (cobble, stone bricks, deepslate,
iron blocks). **iron** adds blocks that need an iron pickaxe (hardness up to 25). **any** = hardness up to 50
(obsidian). Never broken at any tier: block entities, fluids, unbreakable blocks and `winterbound:` blocks.

## Behaviour (once a second per enemy)

- **Rushers** (Rime Guard, vindicator, ravager) drop any target more than 6 blocks away and run for the ward.
- Everyone else hunts players (follow range 64); with no target they walk to the ward.
- No progress for N seconds (N = the tier's dig time): diggers, rushers and spiders break the block at head then feet
  height in front of them, toward their target or the ward. Creepers ignite against a wall. Ranged enemies hold.
- No progress for 30 seconds: walked back to a safe arrival point.

## The path rule

A bounded breadth-first search (feet positions, step up 1 with head room, drop up to 3, 12 blocks above/below the
core, 80,000 nodes) checks that something can walk from a safe arrival point to within 5 blocks of the core.
Unloaded chunks count as open; water is swimmable; lava blocks. It runs when the night starts (refused without a
path), when a respite ends (the wave waits 5 s and asks again) and every 10 s in a wave (no path: the ward loses 2).

## Not yet known

Nothing here has been played. Open questions for the next playthrough: server load with 32-40 enemies and the
route search; whether the 2 s Legendary dig is unfair; how ravagers (2 blocks wide) cope with 1-wide gaps (they
fall back to the 30 s return); evoker vexes (short-lived flyers that ignore walls and are not event enemies); whether rushers ignoring players makes melee defence feel pointless.
