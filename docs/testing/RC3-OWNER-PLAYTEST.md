# RC3 owner playtest

For Ryan. Two parts: **A** is natural play with no cheats; **B** is a short cheat lab in a separate throwaway world. Keep them apart: never use cheats in the Part A world. Write results in the thread or in `docs/testing/owner-playtest-03.json`.

Everything in RC3 is static-tested only (source tests, validators, export build). Nothing below has been seen in a client yet, so every check is real.

> **Update, 2026-12-04:** the owner has since played rc3 in fresh worlds. A3, A4 and A5 passed, A2 is a deferred known issue, and the logs show A8 and A10 working (one-trip collection). See [owner-playtest-03](owner-playtest-03.json). The remaining checks continue in [RC4-OWNER-PLAYTEST.md](RC4-OWNER-PLAYTEST.md) and [RC4-LAB.md](RC4-LAB.md).

## Install

1. Check the file. In PowerShell, in the instance folder: `Get-FileHash dist\WinterBound-0.10.0-dev-rc3.zip` must print `FECB3BB08D9CE8D946AE602CF10663D10940F542AA91346AEC423D2A2043994C`.
2. CurseForge: *Create Custom Profile* > *Import* > `dist\WinterBound-0.10.0-dev-rc3.zip`. Name it `WinterBound rc3`. Memory 8 GB. Import through the CurseForge app (six mods only download there). Note any mod that fails to download.
3. **Your RC2 world can come along.** Quit the rc2 game first (do not copy a world that is open). Copy the world folder from `WinterBound (7)\saves\` into the new profile's `saves\` folder. What changes when it loads:
   - Quests you already finished stay finished. Quests that were converted to "hold the item" complete the next time the item is in your inventory.
   - Community goals are bigger. A project you already finished stays finished; one in progress keeps every point you gave but now needs the larger goal.
   - A finished project whose supplies you never collected now owes the new, larger shipment. Supplies you already collected stay collected.
   - Your boiler stops until you give it a redstone signal (see A4).
   - The Deepening Winter clock carries on where it was.

   Use a **fresh world** instead only if you also want to re-check the first hour; nothing in RC3 requires one.

## Part A: natural play (no cheats)

Allow about two hours. Order is a suggested route through the copied world.

| # | Check | Where and what you need | Steps | Expected | It is a bug if |
|---|---|---|---|---|---|
| A1 | Scripts load | Any world | Load the world, wait 30 s, read the chat. | No KubeJS error message in chat. | A KubeJS error appears. Send `logs\kubejs\server.log` and `client.log` from the rc3 profile. |
| A2 | HUD overlap | Thermometer in the hotbar, some armour on, any weather | Look at the hotbar at GUI scale 2, 3 and 4 (Options > Video). Go somewhere cold enough that the gauge shows a negative number. Screenshot (F2) each scale. | The orange bag icon with its free-slot number sits one row higher, beside the armour icons, and nothing covers the temperature number. The arrow counter moved up too. | Any number overlaps another at any scale. |
| A3 | Skis in JEI | Any wood | Search `skis` in JEI. Hover one, press R. Then hover a spruce stair, press U. Open *Glide Over Snow* (*A Place to Call Home*) and press R on the skis there. Craft a pair, place them on snow, use them to step in and ride downhill. | Nine *Skis* entries (one per wood, also nine sleds and snowboards). R shows that wood's recipe; U on the stair lists spruce skis; the questbook R works. Riding steers with the movement keys; sneak steps off. | R or U shows nothing, or JEI lists a Skis entry with no recipe. |
| A4 | Manual boiler | Boiler, smokestack, lever, coal; a closed house; *A Door That Shuts* done | Open *Heat for the Whole House*. Press R on its Boiler and Smokestack entries. Place the boiler indoors, smokestack directly on top, coal inside. Stand inside: nothing should happen. Put a lever on the boiler and flip it on. Stand under the roof within 16 blocks. Then flip it off. | R shows both recipes and the quest does not ask you to carry them. Unpowered: unlit, no fuel used. Powered: lit, Warmth after up to a minute, and the quest completes. Off: it goes out and stops using fuel. | The quest stays open while the boiler is lit and you are indoors; or the boiler lights without power. |
| A5 | Powder snow | Leather boots (the wool boots recipe makes them) | Find real powder snow: pale, soft blocks on snowy slopes and in groves, not the thin snow layer. Or fill a bucket from a cauldron left out in snowfall and place it. Wear the boots and walk across it. | You walk on top and *Light on Powder Snow* completes. | Walking across real powder snow in leather boots does not complete it. |
| A6 | Any raw fish | Any raw fish: cod, salmon, tropical, or a modded one, caught or bought | Hold it with *Fishing Through the Ice* (*Living off the Land*) open. | The quest completes and the fish stays in your inventory. | A raw fish is refused. |
| A7 | Story honesty | *A Forgotten Settlement* and *Lighting the Hearth* | Read *The Warden's Page*, *A Place for the Hall*, *Faces in the Snow*, *The Commission Desk* and *The Commission Meets Again*, and the books they give. | Nothing claims a hall, register or stairs exist in your world; you choose the hall site; villagers are described by what MCA actually lets you do (talk, gift, hire, follow, befriend). | Any text promises something you cannot find or do. Note the quest name. |
| A8 | No daily limit | A Commission desk; several stacks of something an open project takes (stone bricks, planks, bread) | Offer a stack, confirm, and repeat with more stacks in the same game day, past what RC2 allowed. Then hold one stack while carrying two more identical stacks and a renamed or enchanted one. Use the desk, click **[Preview all identical stacks]**, then confirm. | Every offer is taken until a kind of help is full, and the refusal then says the project has all it can use of that kind. No text mentions a daily allowance. The bulk offer takes only the identical stacks from your main inventory: never armour, the off hand, the renamed item or backpack contents. | Any "today"/"allowance" refusal, or the bulk offer takes something it should not. |
| A9 | Larger goals | The Commission menu | Open each unlocked project. | Standard goals: Last Hearth 4,000, Winter Market 6,000, Great Bakery 6,500 points. Each kind of help shows how much more it can use. | Old goals (600, 1,600, 1,800) or a project that reopened after being finished. |
| A10 | A real delivery | A project that finishes in your world; two double chests | When a project finishes, put chests against a desk, open it and click **[Collect supplies]**. If the desk says some is still to collect, empty the chests and click **[Collect the rest]**. Compare what arrived with the list on the project page. | All of it arrives across one or more trips, nothing goes into your inventory or on the ground, and the desk announces when it is complete. Last Hearth Standard: 256 spruce logs, 512 stone bricks, 32 lanterns, 8 campfires, 128 glass panes (16 stacks). | Missing or extra items, items dropped, or the delivery can be collected again. |
| A11 | Into Act III | Your copied world | Keep playing. Note real time for: Last Hearth lit, Winter Market raised, Great Bakery open, first quest of *An Age of Industry*. | The bigger goals feel like a shared project, not a grind wall. | You stall with nothing useful to give. Say which project and what you had. |

## Part B: cheat lab for deliveries (separate world)

Create a new creative world with cheats on, named `WB-RC3-Lab`. Never copy anything from it into Part A. It checks the big shipment and multi-trip collection quickly.

1. `/winterbound scale standard`, then `/gamemode survival` (creative players cannot contribute).
2. Place a Commission desk. `/give @s minecraft:stone_bricks 1024` and `/give @s minecraft:bread 700`.
3. Hold stone bricks, use the desk, **[Preview all identical stacks]**, confirm. Repeat with bread. Expected: 2,000 points from bricks and 2,000 from bread, *Light the Last Hearth* finishes, leftovers stay in your inventory.
4. Put **one single chest** against the desk and click **[Collect supplies]**. Expected: the Last Hearth shipment is 16 stacks, so it all fits in one trip and the desk announces the collection. Click **[Collect supplies]** again: refused, nothing moves.
5. For a multi-trip check, finish the Winter Market too: `/give @s minecraft:spruce_log 600` and `/give @s minecraft:chain 1000`, offer each with **[Preview all identical stacks]** (2,400 + 3,000 points), then `/give @s lightmanscurrency:coin_copper 600` and offer the coins for the last 600. Before collecting, fill 20 of the 27 slots of a single chest with dirt. Click **[Collect supplies]**: only 7 stacks go in, and the project page lists what is still to collect (the market shipment is 21 stacks). Empty the chest and click **[Collect the rest]** until the desk announces it is complete. Count the totals against the page; the dirt must be untouched.
6. `/winterbound scale large` after a project finished: its delivery list must not change.

Tell me the result of each step, and anything that surprised you.

## Not covered here

Dedicated server and multiplayer behaviour stay deferred (ADR-017). An interrupted trip (a server stopping mid-transfer) cannot be staged in singleplayer; it is covered by `tools/Test-Commission.mjs` only.
