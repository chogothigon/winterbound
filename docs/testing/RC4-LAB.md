# RC4 lab procedures

Cheat labs in **throwaway worlds**, kept apart from the natural playtest in [RC4-OWNER-PLAYTEST.md](RC4-OWNER-PLAYTEST.md). Never copy anything from a lab world into a real one. Each lab says which profile to use:

- **rc4 profile** (`WinterBound rc4`, the imported export): what players get. It has no developer commands.
- **development instance** (the `WinterBound` profile, this repository's folder): has the local, uncommitted fixtures `/wbdev seedact5` and `/wbdev interrupt`, which never ship. Its fixture `seedact5` only runs while the world has the scoreboard objective `wb_dev`, and `wb_dev` also blocks all quest progress, so remove it straight after seeding.

Run one client at a time. Send results per step, with `logs\kubejs\server.log` if anything looks wrong.

## L1. Large deliveries without gathering (rc4 profile, about 20 minutes)

New world `WB-RC4-Lab`, Creative, cheats on.

1. `/winterbound scale standard`, then `/gamemode survival` (Creative players cannot contribute).
2. Place a Commission desk. `/give @s minecraft:stone_bricks 1024` and `/give @s minecraft:bread 700`.
3. Hold one bread stack, use the desk to preview it, then drop or eat one bread so the stack changes, and click the old **[Confirm]**. Expected: the preview has expired and you are asked again.
4. Hold stone bricks, use the desk, **[Preview all identical stacks]**, confirm. Repeat with bread. Expected: 2,000 + 2,000 points, *Light the Last Hearth* finishes, leftovers stay in your inventory. Your personal gift arrives once.
5. Sneak and use the desk. Expected: every project is listed with its state; no error in chat.
6. **Full container:** fill a single chest completely with dirt, place it against the desk and click **[Collect supplies]**. Expected: nothing moves and the desk says there is no empty slot.
7. **Multi-trip:** finish the Winter Market: `/give @s minecraft:spruce_log 600` and `/give @s minecraft:chain 1000`, offer each with **[Preview all identical stacks]**, then `/give @s lightmanscurrency:coin_copper 600` and offer the coins. Empty the chest except for 20 slots of dirt. Click **[Collect supplies]**: 7 stacks go in and the project page lists what is still to collect (the market shipment is 21 stacks).
8. **Save and reload between trips:** Save and Quit to Title, reload the world. Empty the chest (keep the dirt) and click **[Collect the rest]** until the desk announces the delivery is complete. Expected: the totals match the project page exactly; the dirt is untouched.
9. **Repeated claim:** click **[Collect supplies]** again. Expected: refused, nothing moves.
10. `/winterbound scale large`. Expected: the finished projects' delivery lists do not change.

## L2. Interrupted collection review (development instance, 5 minutes)

A server stopping mid-transfer cannot be staged in normal singleplayer, so this uses the local fixture.

1. New world `WB-RC4-Interrupt`, Creative, cheats on. `/wbdev commissionseed` (Last Hearth finished, Small campaign).
2. Place a desk with an empty chest against it. `/wbdev interrupt last_hearth`.
3. Click **[Collect supplies]**. Expected: refused; the desk says a trip was interrupted and waits for the host.
4. Open the project page. Expected: **[Confirm collected]** and **[Reissue]** for that trip. Click **[Reissue]**, then **[Collect supplies]**. Expected: the delivery arrives once; a further claim is refused.

## L3. Siege safety, Standard and Hard (development instance, about 45 minutes)

### Setup

1. New world `WB-RC4-Siege`: Creative, cheats on, world type **Superflat** (flat ground makes arrivals and paths predictable).
2. `/scoreboard objectives add wb_dev dummy`, `/wbdev seedact5`, then immediately `/scoreboard objectives remove wb_dev`. Expected: "[WB-DEV] Acts II-IV marked complete". If chat shows an error, stop and send the log.
3. Fly to a spot at least 100 blocks from spawn. Give the kit:
   - `/give @s winterbound:star_ward`, `/give @s winterbound:ward_infirmary`, `/give @s winterbound:ward_workshop`, `/give @s winterbound:ward_mess`, `/give @s winterbound:ward_lantern 4`
   - supplies: `/give @s minecraft:golden_carrot 16`, `/give @s minecraft:iron_ingot 32`, `/give @s minecraft:bread 32`, `/give @s minecraft:torch 32`
   - gear: `/give @s minecraft:diamond_sword`, `/give @s minecraft:bow`, `/give @s minecraft:arrow 128`, a full set of iron or diamond armour, `/give @s minecraft:cooked_beef 32`
4. Place the **Star Ward**. Expected: "Site proposed" with the number of arrival points found 48 blocks out (4 or more). Then `/winterbound night site confirm` and place the four stations and lanterns within 24 blocks of the ward.
5. Build the test pieces:
   - **Protected objects:** a chest with one item in it, 6 blocks from the ward, and a ward lantern next to a wall.
   - **Walls:** a ring of oak planks and dirt about 12 blocks out, two high, with one gap 1 wide and 2 tall. Add a short stretch of cobblestone wall with a chest built into it.
   - **Neighbour:** a small plank hut with a chest inside, about 55 blocks from the ward, beyond the arena edge (48 blocks).
   - **Control animal:** inside the arena, `/summon minecraft:pig ~ ~ ~ {CustomName:'"Control"',PersistenceRequired:1b}`.
6. `/gamemode survival`.

### Failure, cleanup and retry (Story)

7. `/winterbound night prepare story`, then `/winterbound night start`. Stand back on the wall and let the enemies hit the ward. Expected: about 20 breaches end the attempt with "went dark"; enemies vanish; the pig, both chests, the hut and its chest remain.
8. `/winterbound night prepare story` straight away. Expected: refused while the ward recovers (about 2 minutes on Story). After the wait it prepares normally; `/winterbound night abandon` to end it.

### Standard run

9. `/winterbound night prepare standard`. Stock the stations (golden carrot in the infirmary, iron in the workshop, torch in a snuffed lantern). `/winterbound night start`. Play all six waves.
   - **Navigation:** enemies come through the gap toward the ward.
   - **Digging:** some enemies dig through planks and dirt (Standard digs soft blocks), never through the cobblestone stretch, a chest, the ward or a station.
   - **Frost Herald:** wave 6. At half health it calls its escort, with the chat line "The Frost Herald raises its bow to the sky". It must be killable.
   - **Dawn:** the victory message, rewards once, every event enemy gone, the pig alive, the chests and the hut intact.

### Creeper explosion boundaries (Hard, targeted)

Standard has no creepers. Hard waves 3 and 5 have them.

10. `/winterbound night prepare hard`, `/winterbound night start`. Skip waves 1 and 2: when each wave has arrived, run `/kill @e[tag=wb_night]` (lab only). If the attempt shows **Interrupted**, click **[Resume]** and carry on; say so in the results.
11. Wave 3: let the creeper reach the cobblestone stretch with the chest in it, near the ward lantern. Expected: wall blocks break and stay broken (by design), but the chest, its item, the lantern, the stations and the ward survive. The server log shows `explosion at ... kept N protected block(s)`.
12. Wave 5: stand beside the neighbour hut beyond the arena edge so a creeper follows you there. Expected: the hut is not damaged (you may be). Then `/winterbound night abandon`. Expected: every event enemy gone, the pig alive.

## L4. Evoker vexes (development instance, Legendary, about 15 minutes)

Use the L3 world after the ward has recovered.

1. `/winterbound night prepare legendary`, `/winterbound night start`. Skip waves 1 to 5 with `/kill @e[tag=wb_night]` once each wave has arrived. Legendary wave 6 brings one evoker.
2. When vexes appear: `/data get entity @e[type=minecraft:vex,limit=1] Tags`. Expected: the list includes `winterbound_night_owned` and `wb_night_secondary`.
3. Kill a vex. Expected: no experience orbs or drops.
4. `/winterbound night abandon`, then `/execute if entity @e[type=minecraft:vex]`. Expected: "Test failed" (no vexes left).

A vex attacking a bystander outside the participant radius needs a second player and is deferred to the multiplayer phase.

## Afterwards

Delete the lab worlds or keep them apart. Do not run `/winterbound night` commands or `/wbdev` fixtures in a real world.
