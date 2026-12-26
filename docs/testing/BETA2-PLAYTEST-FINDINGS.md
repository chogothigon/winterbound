# 0.10.0-beta.2 candidate: owner playtest findings (2026-12-20)

The owner played the beta.2 candidate (commits 7c93b01 and ecd7862) in the test instance on 2026-12-20 and reported
problems with the Northern Commission and the Star Ward survey. This file records what was found and what changed.
The fixes are **static-validated only**: nobody has run them in Minecraft yet. The owner does the in-game retest.
beta.2 is **not published**.

The Star Ward survey failure from the same playtest is recorded in
[STAR-WARD-ARENA-PLAYTEST.md](STAR-WARD-ARENA-PLAYTEST.md).

## Northern Commission

### What the owner saw

- Right-clicking the Commission desk while holding stone did not place the stone, and one stone seemed to disappear
  from the inventory.
- The chat menus, contribution previews, project pages and error messages were hard to read: low contrast, long
  lines and inconsistent link colours.

### Cause of the disappearing stone (static analysis)

Evidence: `30_progression_ledger.js` (desk handler), KubeJS 2001.6.5-build.26 and Architectury 9.2.14 bytecode from
the test instance (`javap`), and the instance's `logs/kubejs/server.log` from the playtest.

1. KubeJS fires `BlockEvents.rightClicked` on whichever side has a listener. The desk handler was a **server script
   only**. On the server, `event.cancel()` becomes a cancelled Forge `RightClickBlock` with result `FAIL`, so the server
   never placed the stone and never took it.
2. The client had no listener, so it did what vanilla does: it **predicted** the placement, put a ghost block against
   the desk and shrank its own copy of the stack by one. The server reset the ghost block (vanilla sends block
   updates after every use) but sends no inventory update when its own inventory did not change. The client
   therefore showed one stone fewer until something else resynced the slot. Nothing was really lost, and the server
   log has no contribution entry from the session, which fits.
3. Only the main hand was cancelled. The off-hand click that follows was ignored but not cancelled, so a torch or
   block in the off hand could still be used on the desk.
4. Sneaking always showed the project list, so blocks could never be placed against the desk.

Other paths that took items without a confirmation step:

- If the Commission menu script was missing, the desk fell back to the old one-click offer (`wbContribute`), which
  took the held stack at once.
- `/winterbound contribute [project]` took the held stack at once.
- `[Deliver]` on a settlement contract (`/winterbound contract <id>`) took the goods at once.

### What changed

- **One right-click rule on both sides.** `kubejs/client_scripts/53_commission_desk.js` (new) and the desk handler in
  `30_progression_ledger.js` (`wbDeskAction`) apply the same rule:
  - sneaking with a placeable block in the main hand: nothing is cancelled and the block is placed normally;
  - anything else: both hands are cancelled on both sides, so the client no longer predicts a placement;
  - only the main hand opens the Commission (or, when sneaking with a non-block item or an empty hand, the
    project list).
- **Inventory resync.** After a cancelled click with an item in hand, and after every delivery or contract, the
  server resends the player's inventory (`inventoryMenu.sendAllDataToRemote()`, falling back to KubeJS
  `sendInventoryUpdate()`). A client with an older or missing client script then corrects itself at once.
- **Confirmation is the only way to give.** Right-clicking only shows a preview. Items leave only through
  `[Confirm delivery]` within one minute of the preview, at the same desk, with nothing changed in between (the
  existing preview signature). The legacy desk fallback now says the menu did not load and takes nothing.
  `/winterbound contribute` now only explains the desk. Contracts got the same preview-and-confirm step:
  `[Deliver]` shows what is taken and paid; `/winterbound contract <id> confirm` takes the goods, once.
- **Preserved:** project IDs, goals, routes, values, rewards, gifts, construction deliveries, collection journals,
  the ledger format and every quest, task and reward ID. Existing worlds keep their progress; no migration.
- **Readability.** Commission menu, project page, contribution preview, contracts, collection and every refusal:
  - a gold bold heading per card (`» The Northern Commission`, `» Delivery preview: ...`);
  - white for content, gray for labels and hints, and no dark gray anywhere in the Commission;
  - one fact per line, about 50 characters, lists three entries per line;
  - links always in the same colours: **green** confirm, give or claim; **aqua** open, preview or back;
    **gold** collect supplies; **red** cancel or a host review;
  - every refusal is one yellow sentence saying what to do, then "Nothing was taken." (or "Nothing was moved.") in gray;
  - the menu explains "To place a block on the desk: sneak and right-click."
- Quest text that told players to "click Deliver" now says to confirm too (`c_neighbours`, `e_craft_hearth`,
  `o_craft_market`; generated SNBT and wiki rebuilt).

### Tests (agent, 2026-12-20, cloud checkout, Node 22)

`node tools/Test-Commission.mjs`: 14 scenarios, 8 of them new (the desk right-click rule on both sides for sneak and
place, stone without sneaking, off hand, non-block and empty hands; preview-only right-click; a confirm used twice;
a missing menu script; the retired contribute command; contract preview, stale preview and double confirm; no dark
gray). `Test-Progression` 42, `Test-Questbook` 44, `Test-LongestNight` 32, `Test-ChristmasReborn` 20,
`Test-StarWardArena` 22 and `Test-DeepeningWinter` 10 pass. `validate`, `Build-Wiki --check`,
`Build-ReleaseLock --check` and `Build-Server --check` pass (lock and server manifest were also stale from the
Shards commit and are now current). As before, the cloud checkout had no device registry scan, so a static scan of
the four relevant JARs from the test instance was used to regenerate the questbook and then deleted.

Not run: anything in Minecraft. The fakes check the scripts' logic, not Forge's client prediction, the KubeJS client
event, Rhino's handling of `instanceof BlockItem` or the inventory packet.

### Owner retest

Use a disposable world, Survival mode, with the Last Hearth open (a fresh world is fine). Make sure the local
`92_registry_autodump.js` dev script is not running (`wb_dev` makes the desk refuse everything).

| # | Do | Expected | Result |
|---|---|---|---|
| C1 | Load the world; read `logs/kubejs/server.log` and `logs/kubejs/client.log` | `30_progression_ledger.js`, `32_commission.js` and client `53_commission_desk.js` load with 0 errors | |
| C2 | Hold 64 stone, right-click the desk (not sneaking) | The Commission opens (or "No open project needs Stone"). No ghost block, still 64 stone, no stone placed | |
| C3 | Hold 64 stone, sneak and right-click the side of the desk | Stone is placed against the desk; 63 left; no menu | |
| C4 | Sneak and right-click with an empty hand, then with bread | "Settlement projects" list; nothing placed or taken | |
| C5 | Hold stone bricks, right-click the desk several times | Only a "Delivery preview" card each time; count unchanged | |
| C6 | Press [Confirm delivery] | "Thank you! You gave 64 Stone Bricks: +128 points"; stack gone; project page opens. Pressing the same [Confirm delivery] again says "Preview the delivery first" | |
| C7 | Preview, then change the held stack (or wait over a minute) and confirm | Refused ("Something changed" or "Preview the delivery first"); nothing taken | |
| C8 | Hold a torch in the off hand and stone in the main hand; right-click the desk | Menu opens once; torch not placed | |
| C9 | [Settlement contracts] > [Deliver] on bread with 16+ bread | Contract card (Takes, Pays); bread unchanged until [Confirm delivery]; then 16 bread gone, coins given; confirm again is refused | |
| C10 | `/winterbound contribute` while holding something | Explains the desk; nothing taken | |
| C11 | Read the menu, a project page, a preview, a refusal and the contracts page | Readable: headings gold, text white, labels gray, no dark gray; links green/aqua/gold/red as above; no line wrapping mid-number | |
| C12 | Existing world from beta.1 or earlier, if you have one | Project totals, rewards waiting and delivery states unchanged | |
| C13 | (Dedicated server, later) Same as C2-C3 on a client **without** the new client script | At worst a one-frame ghost; the stone count corrects itself at once (server resync) | |

Debug commands:

- `/winterbound commission` opens the menu by command (it does not register a desk: previews need a right-click
  on a desk first).
- `/winterbound project` lists every project with its stable ID and total.
- `/winterbound log` (operator) shows the last 10 ledger operations, including each contribution and contract.
- `/winterbound claim` delivers waiting rewards.
- `/clear @s minecraft:stone 0` counts stone without removing it; compare with what the hotbar shows to spot a
  desync. Opening and closing a chest also forces a resync.
- Logs: `logs/kubejs/server.log` lines with `[WinterBound ledger]` (each gift is logged as
  `<player> gave N via <route> to <project>`) or `[WinterBound commission]`; `logs/kubejs/client.log` for the
  client script.

## Buckets blocked on every block (2026-12-26)

**Seen by the owner** on 0.10.0-beta.2, connected to a multiplayer server: right-clicking a block with a bucket does
nothing. Water can be scooped only with no block behind it. Ordinary blocks can be placed. Sneaking does not help.
Other players on the server are reported unaffected; the reason for that is unknown.

**Cause (owner's client log plus KubeJS 2001.6.5-build.26 bytecode):** `53_commission_desk.js` listened with
`BlockEvents.rightClicked('winterbound:hearth_offering', ...)`. In the log the client scripts load one second before the
block is registered. KubeJS cannot resolve the ID at that point, drops the filter without an error and calls the handler
for every block. The handler cancels the click on the client. The client still sends the block click to the server, so
ordinary blocks are placed, but it never sends the separate "use item" action that buckets need.

**Change:** the listener has no filter and compares `event.block.id` inside the handler. Server scripts load after
registration and keep their filters. `Test-Commission.mjs` now passes the client handler every click, as the game does.

**Status:** static-validated. Not run in Minecraft or in the pack's Rhino.

| # | Do | Expected | Result |
|---|---|---|---|
| D1 | Fully quit and relaunch, then place a water bucket on the ground and against a wall | Water is placed | |
| D2 | Scoop water that has a block behind it | Bucket fills | |
| D3 | Repeat C2 and C3 at the Commission desk | As in the table above | |

## Commission desk does not open (2026-12-26)

**Seen by the owner** on the 0.10.0-beta.2 dedicated server, after the bucket fix was installed on the client: buckets
and other right-clicks work, but right-clicking the Commission desk does nothing. The client log of that session has no
Commission chat line and no script error. The server log was not available.

**Cause (KubeJS 2001.6.5-build.26 bytecode):** `EventJS.cancel()` always throws `EventExit`, which ends the handler. The
desk handler of 1a2bfcd called `event.cancel()` before opening the menu, so nothing after it ran: no menu, no sneak list,
no inventory resync. It affects every player and singleplayer too. The bucket fix did not cause it.
`Test-Commission.mjs` missed it because its fake `cancel()` returned normally; it now throws, and the beta.2 script fails
the suite.

**Change:** the desk opens first (`wbDeskOpen`, errors caught and reported to the player) and `event.cancel()` is the last
call. This is a server script, so the server has to get the new `30_progression_ledger.js` and restart.

**Status:** static-validated. Not run in Minecraft or in the pack's Rhino. Retest: C2 to C8 above.
