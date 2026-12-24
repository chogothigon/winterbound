# Star Ward arena playtest (0.10.0-beta.2 candidate)

For the owner. Design: [star-ward-arena.md](../balance/star-ward-arena.md). Nothing below has been run yet; record
results in the last column and keep the logs. Use **disposable worlds** (siege damage is permanent). Operator
rights help: `/winterbound night site debug` and `/winterbound night site show`.

Logs to keep afterwards: singleplayer `logs/kubejs/server.log` and `logs/latest.log` in the instance folder; dedicated
server `/srv/winterbound/data/logs/kubejs/server.log` and `/srv/winterbound/data/logs/latest.log`. Search them for
`ERROR` and for `[WinterBound arena]` (one line per finished survey with its timings).

Fast setup in a creative test world: give yourself `winterbound:star_ward` (`/give @s winterbound:star_ward`), and to
run nights mark the Act IV prerequisites the usual way for labs ([RC4-LAB.md](RC4-LAB.md)), then switch to Survival
at the ward. Surveys and site confirmation work in Creative; nights need Survival participants.


## Log evidence after the second fix (2026-12-20, 17:17-17:21 local, read by the agent on 2026-12-24)

Owner's session in the profile `WinterBound (2)` with the scripts of commit c6a755e: 8/8 startup, 20/20 server and
4/4 client scripts loaded with 0 errors. A Star Ward at -4850 69 -3439 (Standard) finished its survey: 5,420 columns,
792 ms over 261 ticks (worst tick 22.9 ms), suitable 95 %, reachable 94 %, 8/8 directions, **APPROVED**. The site was not
confirmed and no night was run in that session, so sections B to E stay open. The session has no Commission or Shards
chat lines, so those retests are open too.

## Owner playtest 1 (2026-12-20, instance "WinterBound (2)", export 7c93b01): survey failed

**Finding.** Every approval survey stopped about 2 s after the core was placed (Standard and Compact, three runs),
before any terrain was judged. `logs/kubejs/server.log` and `logs/latest.log` show the cause:
`InternalError: The choice of Java method net.minecraft.world.level.material.FluidState.m_205070_ matching JavaScript
argument types (net.minecraft.tags.TagKey) is ambiguous; candidate methods are: is(TagKey), is(Fluid)` at
`60_star_ward_arena.js#452`, the first fluid check of the block reader. KubeJS type wrappers let Rhino convert a
`TagKey` to a `Fluid`, so `FluidState.is(FluidTags.LAVA)` cannot be resolved. The scheduler caught the error and ended
the survey, and the raw Java message was shown in chat. The approval thresholds were never reached, so they are
unchanged. Timings before the fault: 5,420 columns, 11,408 reads in 71-121 ms over 35-50 ticks; worst tick 8.7 ms on
the first survey (class loading), 2.4 ms afterwards.

**Same risk elsewhere.** `BlockState.is(TagKey)` has the same overload shape. The reader used it for hazard and leaf
tags (silently treated as "not tagged" because each call was wrapped in try/catch, so leaves would have counted as
floor), and the siege dig code (`wnBlockInfo` in `61_longest_night.js`: tool tags, leaves, wool, needs-iron/diamond)
called it unguarded.

**Fix (static-validated).**
- No overloaded `is(...)` calls remain. Tag membership is read once per tag from the registry
  (`Registry.getTagOrEmpty(TagKey)`, then `Registry.getKey`) into sets of ids, and blocks and fluids are compared by
  registry id. The siege dig checks use the same sets.
- Other calls the reader makes were reviewed for overloads of the same arity: `Level.hasChunk(int, int)`,
  `Level.getHeight(Heightmap.Types, int, int)`, `Level.getBlockState(BlockPos)`, `BlockState.getFluidState()`,
  `FluidState.isEmpty()` / `getType()`, `BlockState.isAir()`, `BlockState.getCollisionShape(BlockGetter, BlockPos)`
  (the 3-argument form differs by arity), `VoxelShape.isEmpty()` / `bounds().maxY`, `TagKey.create`. None has a
  same-arity overload; the retest below confirms this in the game.
- One unreadable block no longer stops a survey: it counts as "no floor", is logged once, and the survey goes on.
  More than 64 unreadable blocks stop it as a script fault.
- A stopped survey now tells the player what happened in plain words (internal error and where the log is, ran out
  of time, dimension not loaded); the technical reason stays in the log and in `/winterbound night site debug`.
- Snow and ice (unchanged rules, now covered by tests through the real reader): 1 snow layer is open air, 2-5 layers
  are walked in (one extra block of headroom), 6-8 layers, snow blocks, ice, packed and blue ice are solid floor; a
  frozen lake (ice over water) is ordinary arrival ground; powder snow and lava are hazards; open water is not arrival
  ground (swimming is off by default).
- Regression tests in `tools/Test-StarWardArena.mjs` load the script against mocked Minecraft classes whose block and
  fluid states have no `is()` method and drive the real reader, tag sets and scheduler: block classification, snowy
  plains with drifts and a large frozen lake (approved), one broken block (approved), all blocks broken (stopped with
  the plain message), a normal scheduled survey within the read bound, and a source check that no `.is(` call
  remains.

## Owner playtest 2 (2026-12-20, same instance, fix 9b7965a): survey stopped near 80 %

**Finding.** The terrain pass now finished (5,420 columns, 37,888 reads, 5,138 route nodes, 490-580 ms over 190-215
ticks), then both surveys stopped with `TypeError: Cannot read property "total" from undefined` while totalling the
result. Reproduced outside the game by running the script in the pack's own Rhino JAR
(`rhino-forge-2001.2.3-build.10.jar`): **KubeJS's Rhino has no `Math.PI` (nor `Math.E`)**, so the direction (sector) of
every column was `NaN` and the per-direction tally failed. Node has `Math.PI`, which is why the Node tests passed.
The same constant was used by `/winterbound night site show` (ring markers) and the Christmas Reborn ceremony ring
(`70_christmas_reborn.js`, pre-existing).

**Fix (static-validated, also run in the real Rhino).** A literal pi constant replaces `Math.PI` in all three scripts.
New checks: `tools/Test-StarWardArena.mjs` fails if any KubeJS script uses a `Math` constant, and
`tools/Test-RhinoArena.mjs` runs the arena logic inside the pack's Rhino (all three sizes approved 8/8 on hills, cache
save and reload, wave directions, spawn picks, ward route open and closed). It needs the Rhino JAR from `mods/` plus
Gson and Commons Lang 3 on `WB_RHINO_CLASSPATH`, and is skipped in CI. Checked in that Rhino as well: `Math.abs`,
`atan2`, `ceil`, `cos`, `floor`, `hypot`, `max`, `min`, `random`, `round`, `sin`, `Number.isInteger`, `toFixed`,
template strings, `>>` on negatives. Rhino writes whole numbers as `1.0` in `JSON.stringify`; the saved spawn cache
reads back correctly.

**Timing note.** The worst tick was 13.5 ms on the first survey after loading (classes and tag sets loading), 7.3 ms on
the second; the average was about 2.5 ms per tick. Watch R6.

### Retest after the fixes

| # | Do | Expected | Result |
|---|---|---|---|
| R1 | Copy the new scripts (or import the new export); load the world; read `logs/kubejs/server.log` | Both arena scripts load, 0 errors | |
| R2 | Place a Star Ward on ordinary snowy ground | Report within a few seconds: Suitable and Reachable well above 50 %, 8/8 or nearly 8/8 directions, APPROVED; no `ambiguous` or `unreadable` line in the log | |
| R3 | Place one next to or on a frozen lake | Ice counts as suitable; APPROVED unless open water covers most of the ring | |
| R4 | Place one in spruce forest | Ground under the trees counts; `site show` puts no sparks on the canopy | |
| R5 | Place one by a lava pool or campfire | Those spots are excluded; a site is not rejected for one small hazard | |
| R6 | `/winterbound night site debug` | Timings with no `unreadable blocks`; worst ms/tick near 2-3 ms after the first survey | |
| R7 | Confirm, prepare and start a Story night; build a small wall inside the build radius | Monsters arrive from 1-2 directions first, then more; diggers break through the wall per the dig tier, with no script error in the log | |

## A. Load and survey (singleplayer)

| # | Do | Expected | Result |
|---|---|---|---|
| A1 | Load a world; read `logs/kubejs/server.log` | `60_star_ward_arena.js` and `61_longest_night.js` load with no errors; no `invalid definitions` line | |
| A2 | Place a Star Ward on open, gently hilly snow | Chat: "Site proposed: Standard arena..." with size buttons; action bar shows "Surveying ... %" if it takes more than 2 s; then the report (Arena, Build radius 24, Monster arrival radius 24-48, Suitable, Reachable, Valid directions with coloured E/SE/...); status APPROVED | |
| A3 | `/winterbound night site debug` | Survey timings (ms, ticks, worst ms/tick near or below 2-3 ms), reads, nodes, rejection counts, 8 sector figures | |
| A4 | `/winterbound night site show` | Orange flames at 24 blocks, blue flames at 48 blocks, white sparks only between them, none inside the inner circle | |
| A5 | Click [Compact 16/32], then [Grand 32/64] | A new survey each time; report shows the new radii; Grand takes longer; flames in `site show` move | |
| A6 | Place a ward with a lake or the sea over most of the ring | REJECTED: "Too much unsuitable terrain"; water counted in debug | |
| A7 | Place a ward on a mesa edge or with a cliff wall all around beyond 30 blocks | REJECTED with a route reason (too little ground with a route) or steep terrain | |
| A8 | Place a ward in dense forest | Ground under the canopy counts; trunks are obstructions; tree tops never get sparks in `site show` | |
| A9 | Place a ward where a single tall pillar or house stands in the ring | Still APPROVED if the rest is fine (one bad spot never rejects a site) | |
| A10 | Place a ward, then fly 200 blocks away before the survey finishes (or use a short render distance) | INCOMPLETE with "Part of the ring was not loaded"; no chunk is generated by the survey | |
| A11 | Survey again near the ward (`/winterbound night site survey`) | Completes normally | |

## B. Confirmation and fortress

| # | Do | Expected | Result |
|---|---|---|---|
| B1 | On an APPROVED proposal: click the confirm link (or `/winterbound night site confirm`) | "Site confirmed (Standard arena)..."; status shows build radius and arrival positions | |
| B2 | Confirm while a survey is still running | "confirmed as soon as the survey passes"; confirmation happens by itself when it finishes | |
| B3 | Try to confirm a REJECTED proposal | Refused, pointing to the reasons | |
| B4 | Place stations at 10 and at 30 blocks (Standard) | 10: registered; 30: "Too far ... within 24 blocks, the fortress area" | |
| B5 | Build a closed stone wall ring at about 20 blocks, then `/winterbound night site survey` | Site stays confirmed; report says arrival ground READY (the fort never affects approval) | |
| B6 | Try `/winterbound night site arena grand` on the confirmed site | Refused: a confirmed site keeps its arena (release first) | |

## C. A night (Story, then Standard)

| # | Do | Expected | Result |
|---|---|---|---|
| C1 | `/winterbound night prepare story` | "The ward reads the arrival ground"; report afterwards (Arrival ground READY, N positions) | |
| C2 | `/winterbound night start` immediately | If the survey still runs: "still reading the arrival ground (x%)"; then starts normally | |
| C3 | With the closed wall from B5 still closed, start | Refused: no walkable path from outside the fortress; open a 1x2 gate and it starts | |
| C4 | Watch wave 1 | "Wave 1 comes from the dark (N)" names one direction; monsters appear spread over that side of the ring, never inside the walls, never on top of you | |
| C5 | Later waves | Wave messages name more directions (2, 3, then 5, finally all 8 on the last wave); arrivals spread around the ring | |
| C6 | Stand in the ring where monsters arrive | No monster appears within about 6 blocks of you | |
| C7 | Mid-wave, fill a large part of the ring with blocks (e.g. a wall across one side) | Arrivals avoid the filled area; debug shows invalidated positions; nothing spawns inside the fort | |
| C8 | Cover the whole ring (cheat lab: `/fill` a slab layer over everything between 24 and 48) mid-wave | After about 20 s: "re-reads the terrain"; if the rescan finds no ground, about 20 s later the night pauses (interrupted) with an explanation; `/winterbound night` offers [Resume] | |
| C9 | Standard: hide behind the wall | Stuck diggers break soft blocks as before; creepers blow holes inside the arena but never chests, stations or anything past 48 blocks | |
| C10 | Win or abandon | Dawn rewards as before; `site debug` shows spawn statistics (picks, tries, skip reasons) | |

## D. Saves and upgrades

| # | Do | Expected | Result |
|---|---|---|---|
| D1 | Stop the world mid-wave, reload | Interrupted as before; resume re-reads the ground and continues from the checkpoint | |
| D2 | Restart with a confirmed Grand site | `site debug` lists the spawn cache with all positions (cache survives restarts) | |
| D3 | Copy a beta.1 world that has a confirmed site (old eight-point system) and load it with this build | Site still confirmed, shown as Standard; status says arrival ground is surveyed when the next night is prepared; `prepare` surveys it; quest progress and ledger unchanged | |
| D4 | Same with a beta.1 world whose site was proposed but not confirmed | It is a proposal that needs a survey before confirmation | |

## E. Dedicated server (two or more players)

| # | Do | Expected | Result |
|---|---|---|---|
| E1 | Players A and B each place a Star Ward far apart at the same time | Both surveys run (each sees only their own progress and report); neither overwrites the other; `site debug` shows both | |
| E2 | A non-operator runs `site confirm` | Refused (host or operator only) | |
| E3 | Operator confirms A's site near A's ward | A's site confirmed; B's proposal stays a proposal; confirming B is refused while A's is confirmed | |
| E4 | `site debug` during surveys | Worst ms/tick stays near the 2 ms budget; server TPS stays at 20 (`/forge tps`) | |
| E5 | Run a Standard night with 2+ players | As section C; record TPS and `site debug` spawn statistics | |
| E6 | Restart the server after confirming | Site and spawn cache persist | |

Report back: which rows passed or failed, any `ERROR` lines, the `[WinterBound arena]` timing lines, and screenshots of
surprising reports.
