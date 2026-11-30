# Winter World checkpoint — 0.2.0-alpha.4

Current result: **dedicated bootstrap/generation and limited client warmth/crop/persistence passed; extended gameplay and Linux/two-client acceptance open**. Exact scope: [server evidence](testing/server-01.json), [world evidence](testing/worldgen-01.json), [current status](PROJECT_STATUS.md). The [client report](testing/winter-01.json) records actual UI, temperature queries and persistence. The initial Windows Security prompt was handled by the user.

## Prepared demonstration

Local singleplayer world: **WB-Winter-World-Demo**, seed 2026. It is disposable and not distributed. An original test station sits at **-4, 101, 3**: fire and shelter to the west, covered wheat/carrots/water to the east, open exposure platform farther east. A barrel supplies leather winter clothing, wool/string, stew, cocoa and farm items. It is a developer fixture, not a production starter reward. [Function source](../tools/demos/winter_station.mcfunction) replaces a fixed area; run only in a disposable world.

If rebuilding, copy the function to a developer datapack (pack format 15), run `/function winterbound:winter_station` as an operator, then teleport there. It is not shipped as an automatic gameplay override. Optional developer functions `winter_exposure` / `winter_shelter` compare outside versus equipped campfire conditions; `winter_crop_probe` restores normal random ticks after the scheduled accelerated crop diagnostic. The test fixture disables mob spawning; this does not establish normal survival difficulty.

## Short remaining player checks

The agent already checked guide delivery/reconnect, the boots recipe in JEI, campfire/clothes recovery after grace removal, crop growth and save/reopen. The steps below provide optional reproduction and remaining subjective/food/travel checks; they do not reopen the completed framework/storage gate.

1. **Load and orient:** open the demo. Confirm snow and temperature HUD, one WinterBound Field Guide and readable pages. Save/reopen and confirm the guide does not duplicate. This proves onboarding and player state, not just script parsing.
2. **Warmth:** wear the supplied leather set; compare the open platform with the shelter beside its lit campfire. The starting grace masks exposure for 20 minutes; in this cheats-enabled demo, use `/effect clear @s cold_sweat:grace` for an immediate test, or wait for it to expire. Do not infer success from immunity during grace. Check a few minutes of normal building and a short outside walk; note health/temperature and unwanted debuffs. Avoid standing on the fire.
3. **Food and farming:** check wool/string clothing and the furnace-plus-eight-cobblestone boiler recipe in JEI. Plant/bonemeal wheat and carrots under the roof; verify natural growth with a nearby player, unfrozen covered water, harvest/replant and fruit-tree growth. Eat stew/cocoa when allowed and compare warmth. Try a festive decoration and a sled; no Create machine is needed for basic food.
4. **Explore and persist:** inspect the nearby orchard/birch land and village near **-240, 64** (x/z), then save/reopen. Check dimension entry/return and ensure Everdawn is not globally forced into Overworld snow. Boss progression and equipment balance are later checks.

Report only what actually passed/failed; screenshots/logs stay local unless sanitized. The subsequent agent client run proves growth under an accelerated diagnostic and short lowland recovery; it does not certify natural growth timing, all climates or food consumption. Existing engineering tests are not repeated as a prerequisite. Optional slicing/train demonstrations are deferred.

## Chosen rules

- Snowy alone forces Overworld winter. Snow! Real Magic! and Snow Under Trees cover blocks/canopies. Serene Seasons is fixed mid-winter without crop infertility or overlapping snow/temperature effects.
- Cold Sweat candidate: 20-minute grace, 0.35× exposure, lowlands roughly -2..7°C, colder forests and extreme highlands. Wool clothing, ordinary fires, a simple boiler and warm food provide accessible options. Tuning is provisional until the player test above.
- Ordinary crops/fruit trees remain fertile. Cover water, clear planting snow and use a basic roof. No machine or magic prerequisite.
- Snowy Spirit is available year-round. Decorations/recipes remain; automatic calendar gifts/advent rewards are deferred to original campaign design.
- Intended expedition roster: Twilight Forest, Everbright, Everdawn. Preserve their natural dimension behavior.

Next external test: follow [native Ubuntu server instructions](../server/README.md). Two-client claims, inventory persistence, voice and native Linux behavior remain open. This checkpoint is not a final export or approved release lock.
