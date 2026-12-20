# Star Ward arena (0.10.0-beta.2, unreleased)

Owner spec of 2026-12-20, after multiplayer Beta reports that the eight-point arrival system found **zero valid
arrival positions** on terrain that looked suitable. Accepted decision: ADR-067 in [DECISIONS.md](../DECISIONS.md).
Code: `kubejs/server_scripts/60_star_ward_arena.js` (survey, reachability, spawn cache, scheduler),
`kubejs/server_scripts/61_longest_night.js` (sites, nights, commands), settings in
`kubejs/server_scripts/60_longest_night_definitions.js` (`WB_NIGHT.arena`). Tests: `tools/Test-StarWardArena.mjs`
(synthetic terrain), `tools/Test-LongestNight.mjs` (sites, migration). Manual playtest:
[STAR-WARD-ARENA-PLAYTEST.md](../testing/STAR-WARD-ARENA-PLAYTEST.md).

**Status: static-validated only.** Nothing here has run in Minecraft yet.

## Why the old system failed

Up to beta.1 the ward looked for exactly eight arrival points, one per compass direction, on the 48-block circle and
within 10 blocks of the ward's height. Each point had to have a full-cube block below, air or one snow layer at the
feet and plain air above. In snowy, wooded or hilly terrain all eight checks fail easily: two or more snow layers,
a tree, a slab, tall grass at head height, a slope of more than ten blocks or a bush on the exact column was enough.
The site then needed two points to confirm, and a night needed one point to stay clear.

## The arena

| Preset | Build radius (inner) | Arrival ring | Columns in the ring |
|---|---:|---:|---:|
| Compact | 16 | 16-32 | about 2,410 |
| Standard (default) | 24 | 24-48 | about 5,420 |
| Grand | 32 | 32-64 | about 9,640 |

- Distance is the true horizontal distance from the ward's block centre; chunks are only used to order the survey
  and to check what is loaded.
- Inside the build radius: the players' fortress. Stations register only there (was a fixed 24 blocks).
- The ring: every column whose centre is farther than the build radius and no farther than the outer radius is one
  arrival column. Monsters never start inside the build radius.
- The preset is chosen per proposal (`/winterbound night site arena <preset>`, or the buttons in the report) and is
  stored with the confirmed site (`site.arena`). It does not change combat difficulty.
- Derived radii: participants within outer + 24 (72 on Standard, as before), leash at outer + 16 (64 on Standard, as
  before), explosion boundary at the outer radius (48 on Standard, as before).

## The survey

A survey is a job with two phases, run by the tick scheduler under a shared time budget.

1. **Columns.** For each ring column: skip it (reason `unloaded`) if its chunk is not loaded; never load or generate
   a chunk. Read the `MOTION_BLOCKING_NO_LEAVES` heightmap (falls back to a full scan of the vertical window if the
   heightmap class is unavailable) and look up to `surfaceDepth` (6) blocks down from it for a standing position.
   The window is `up`/`down` (20/20) blocks around the ward's height; the ground does not have to match the ward.
2. **Reachability.** One reverse breadth-first search starts from the standing positions on the first ring just
   outside the build radius (distance up to inner + 1.5) and walks outward, asking for each position "which
   neighbouring positions could step onto this one?". Every ring column whose surface position is reached has a
   walking route to the fortress line. One pass answers the question for all positions at once, instead of a path
   search per position.

### Cell classification (per block, from the live world)

| Kind | Rule | Examples |
|---|---|---|
| hazard | lava fluid, or block in `hazardBlocks`/`hazardTags` | lava, fire, campfires, magma, powder snow, cactus, berry bushes, wither roses, dripstone |
| open | no collision shape, no fluid (or air) | air, one snow layer, grass, flowers |
| water | no collision shape, water fluid | water, waterlogged plants |
| no floor | in `noFloorTags`, or collision taller than 1 block | leaves, fences, walls |
| partial | collision top at most half a block | 2-4 snow layers, carpets, bottom slabs |
| solid | anything else with collision | snow blocks, ice, packed ice, stone, logs, stairs |

The block list is small and only adds dangers that collision shapes cannot show; everything else comes from the
block's collision shape. Results are cached per block type.

### Standing and moving

- **Stand** at a cell: the cell is open with a solid cell below, or the cell is partial (standing in the snow
  layers). Above it: `ceil(mobHeight) - 1` open cells (one for a 1.95-block monster), one more when standing in a
  partial cell.
- **Swim** (only for routes, never for arrivals): water with water or air above, if `swimWater`.
- **Forward moves** (four directions): level; up one block (needs an extra open cell of jump room above the start);
  or off an edge, falling up to `maxDrop` (3) blocks (the target column must be open from the falling monster's head
  height down). The reverse search applies these rules backwards, so a 3-block drop toward the ward is a route and a
  3-block climb is not.

### Approval

Percentages are of **every** ring column, not of the columns that passed earlier checks.

| Check | Default | Setting |
|---|---|---|
| Suitable terrain (columns with a standing surface) | more than 50 % | `approval.minSuitable` |
| Reachable spawn area (suitable and reached by the search) | more than 50 % | `approval.minReachable` |
| Valid directions (sectors with at least 15 % of their columns and 8 columns reachable) | at least 4 of 8 | `approval.minSectors`, `sectorMinShare`, `sectorMinColumns` |

Status `APPROVED` when all pass; `REJECTED` with reasons otherwise; `INCOMPLETE` whenever any ring column was in an
unloaded chunk (reported separately; stand nearer and survey again). Reasons shown to players: too much unsuitable
terrain, too few accessible arrival positions, too little of the ground has a route to the fortress, too few
directions, excessively steep or high terrain (at least `steepShare` 15 % of the ring outside the vertical window;
an explanation, never a rejection by itself), no route at all, part of the ring unloaded, search bound reached.

One bad column never rejects a site: it is simply one column fewer.

## Approval versus the siege

- The approval survey only asks whether arrival ground leads **to the fortress line**. Walls, trenches and towers
  inside the build radius never change the approval, and an approved site is never revoked by a later survey.
- Preparing a night (`prepare`, including resuming an interrupted night) runs a **siege survey** of the same ring
  for the terrain as it is now and replaces the spawn cache. A thinner result is reported but does not un-approve the
  site; a result with no arrival ground stops the night from starting.
- During the night the existing siege rules stay: at least one walkable path from outside the fortress to the ward
  (now a reverse search over the build area only, run in the background every 10 s and once synchronously at start),
  difficulty dig tiers, protected blocks, creeper explosions limited to the arena, stuck enemies returned to arrival
  ground.

## Spawning

- The spawn cache holds every reachable surface position, grouped by directional sector (E, SE, S, SW, W, NW, N, NE;
  sector 0 is centred on east) and stored with the confirmed site (world data `winterbound_night_arena`, split into
  parts of 30,000 characters because a Grand cache passes NBT's 64 KB string limit).
- Each wave picks its directions: with progress p through the night (0 first wave, 1 last), `spawn.directions`
  `[[0,1],[0.2,2],[0.45,3],[0.7,5],[0.9,8]]` gives 1 direction at first and all 8 at the end. 85 % of arrivals
  (`primaryShare`) come from the wave's directions, the rest from anywhere. The plan is stored with the night.
- Each monster: a random sector, a random position, revalidated against the live world right before the summon
  (chunk loaded, still a standing position with headroom, outside the build radius, no player within 6 blocks, its
  2x2 patch not used in the last 8 s). Up to 12 tries; a blocked position leaves the cache; three bad positions in one
  chunk recheck that chunk's whole cache (incremental rescan). At most 8 monsters are placed per second.
- No safe ground this second: the monster waits in the queue (enemy counts stay exact). After 20 s the arena is
  rescanned once; if there is still nothing, the night pauses (interrupted, resumable). There is no fallback inside
  the fortress.
- Between waves, if fewer than half of the surveyed positions are left, the ring is rescanned before the next wave.
- Stuck or leashed monsters return to a random arrival position (any direction), revalidated the same way.

## Performance

- Surveys run only on proposal, `site survey`, `site arena`, confirmation (when no result is in memory), event
  preparation, a stalled wave and a depleted cache. Never per tick, never per spawn.
- Budget: `survey.budgetMs` (2 ms) of survey work per server tick shared by all running jobs, measured with
  Minecraft's nanosecond clock (`Util.getNanos`, falling back to `Date.now`), plus a hard bound of
  `maxReadsPerTick` (8,000) block reads. At most `maxJobs` (4) jobs advance at once; others wait. Each job has a
  10-minute timeout and a node bound (`maxNodes` 300,000; ward route 60,000; a capped ward check counts as open).
- Logic cost on synthetic hills (Node, not Minecraft): about 7 block reads and one search node per column
  (Standard: 5,420 columns, about 37,600 reads). The in-game cost per read is unknown; `site debug` and the
  `[WinterBound arena]` log lines report real timings.
- Everything runs on the server thread from `ServerEvents.tick`.

## Persistence and migration

- Night state schema 2 (`winterbound_night`): `site.arena`, `site.survey`, `proposals` (one per placed core, at most
  `maxProposals` 8). Schema 1 saves upgrade in place: a confirmed site stays confirmed as a Standard arena (the old
  24/48 radii), keeps its eight old points as `legacyArrivals` (unused) and is marked `legacy`/`needsResurvey`; the
  survey runs when the next night is prepared. An unconfirmed old site becomes a proposal that must be surveyed.
  Attempts, checkpoints, participants, victories, history, quest progress and the campaign ledger are untouched.
- The spawn cache is tied to the site position and arena size; moving the ward or changing the size needs a survey.

## Debugging

- `/winterbound night site debug` (operators): scheduler totals (busy ticks, total and worst ms per tick, clock),
  running jobs, per site or proposal: last survey timings (columns and route phases, ticks, worst tick, reads, nodes),
  column counts with rejection reasons, per-sector reachable/total, the spawn cache by sector with invalidations,
  spawn statistics since restart (picks, tries, failures, skip reasons) and the last ward-route answer.
- `/winterbound night site show` (host): flame rings at both radii and sparks on sampled arrival positions.
- Log lines: `[WinterBound arena] approval|siege survey <id> finished: <columns>, <reads>, <nodes>, <ms> over <ticks>
  ticks (max <ms>/tick), status ...` and `[WinterBound night] site ... confirmed`, `... no safe arrival position ...;
  rescanning`. Singleplayer client: `logs/kubejs/server.log` in the CurseForge instance folder. Dedicated server
  (`server/README.md` layout): `/srv/winterbound/data/logs/kubejs/server.log` (also reachable as
  `/srv/winterbound/current/logs/kubejs/server.log`) and `/srv/winterbound/data/logs/latest.log`; `journalctl -u
  winterbound -e` for the service.

## Settings (`WB_NIGHT.arena`)

| Key | Default | Meaning |
|---|---|---|
| `defaultPreset`, `presets` | standard; 16/32, 24/48, 32/64 | Arena sizes (inner >= 8, outer <= 96, ring >= 8 wide) |
| `sectors` | 8 | Directional sectors |
| `approval.minSuitable`, `minReachable` | 0.5, 0.5 | Shares of the whole ring that must be exceeded |
| `approval.minSectors`, `sectorMinShare`, `sectorMinColumns` | 4, 0.15, 8 | When a direction counts |
| `approval.steepShare` | 0.15 | Share outside the vertical window reported as steep |
| `survey.up`, `down`, `surfaceDepth` | 20, 20, 6 | Vertical window and surface search depth |
| `survey.mobHeight`, `maxDrop`, `swimWater` | 1.95, 3, true | Movement model |
| `survey.maxNodes`, `budgetMs`, `maxReadsPerTick`, `maxJobs`, `maxProposals`, `timeoutTicks`, `progressTicks` | 300000, 2, 8000, 4, 8, 12000, 40 | Bounds |
| `hazardTags`, `hazardBlocks`, `noFloorTags` | see file | Danger and no-floor lists |
| `spawn.attempts`, `crowdSeconds`, `minPlayerDistance` | 12, 8, 6 | Per-monster placement |
| `spawn.directions`, `primaryShare` | see above, 0.85 | Wave directions |
| `spawn.stallSeconds`, `resurveyBelow`, `recheckAfter` | 20, 0.5, 3 | Recovery |
| `wardRoute.maxNodes` | 60000 | Ward route bound |

Edit `kubejs/server_scripts/60_longest_night_definitions.js` and `/reload` (or restart). Invalid values are refused
by `wnValidate`: a night will not prepare or start, and the reason is logged.

## Open questions for playtesting

- Real per-read cost in Rhino and the survey time per preset on the dedicated server.
- Whether 50 %/50 %/4 directions is right for typical WinterBound terrain (Tectonic hills, snowy forests).
- Whether 8 placements per second and the direction plan feel right; how monsters from far sectors path around the
  fort.
- Modded blocks with unusual collision (Create, Snowy Spirit decorations) in the ring.
