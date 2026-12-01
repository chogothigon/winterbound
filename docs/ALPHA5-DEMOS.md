# Alpha.5 demonstrations

Working examples for the new combat and magic systems. Everything is built by original setup functions in [tools/demos](../tools/demos); worlds stay private and disposable.

## Set up a demo world (game closed)

```powershell
node tools/dev/Install-DemoFunctions.mjs WB-Dev-Steel --from WB-Winter-World-Demo
```

This copies the winter demo world and installs the functions. Open **WB-Dev-Steel** in CurseForge (cheats are on), stand anywhere and run the commands below. Each function clears its own area first and turns on the `[WB-PROBE]` damage log in `logs/latest.log`.

| Command | Where | What to try | Expected result |
|---|---|---|---|
| `/function winterbound:alpha5_armory` | x 30–70, z −10–10 | Take the pistol or rifle from the barrel on your left. Left click fires, right click aims, R reloads, Z opens attachments, G switches fire mode | Targets and zombies take damage; the ammo counter drops and refills on reload. Workbenches behind you show the Create-tier recipes |
| `/function winterbound:alpha5_arena` | x 30–54, z 20–44 | Try each weapon on the three dummies; put a shield or Epic Knights shield in your off hand and open the north gate to spar | Each weapon has its own swing; two-handers sweep wider and hit harder; the vindicator's hits are blocked by a raised shield |
| `/function winterbound:alpha5_magic` | x −40–−20, z 20–40 | Hold the Ritual of Overgrowth tablet, use it on the brazier in the garden, then use the brazier with an empty hand. For the courier: Dominion Wand on the Starbuncle, then on the east chest (store); wand on the west chest, then on the Starbuncle (take) | Crops grow faster around the brazier. The Starbuncle carries cobblestone and logs from west to east |
| `/function winterbound:alpha5_bosses` | x 30–70, z 58–170 | Stand at x 40 facing east in any lane; compare a sword, a gun and `/cast @s irons_spellbooks:firebolt 3` | Frozen bosses show health bars. Ignis ignores bullets; the Wroughtnaut only takes damage from behind |

Support magic: `/cast @s irons_spellbooks:heal 3` restores about 9 health. A spell book for normal play comes from the Iron's inscription table and Ars scribe's table in survival.

## Known demo limits

The Starbuncle courier and spell crafting were set up but not completed by the agent. Bosses in the gallery have no AI, so this is a damage check, not a fight. These checks are singleplayer only; multiplayer behaviour is deferred (ADR-017).

## Community ledger prototype

In any world: hold bread, stone bricks or Create andesite alloy and run `/winterbound contribute`; `/winterbound project` shows the shared total. At 300 points every player receives 4 lanterns once (late joiners on login). `/winterbound contract` takes 16 bread once per game day. Operators can run `/winterbound selftest` (expect 15/15).
