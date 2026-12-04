# Advancement tasks kept in the questbook

RC3 (owner playtest of RC2): quests that only checked that you *had* an item now use item tasks, so the questbook shows the item and JEI opens its recipe. 33 advancement tasks were converted with their task IDs unchanged, so progress already made stays complete. *Fishing Through the Ice* accepts any raw fish through the `forge:raw_fishes` tag.

The advancement tasks below remain on purpose: each checks an action, a visit, a defeat or a working machine that an item task cannot observe. Their quest text says what to do. Gathered from the advancement files in the local mod JARs on 2026-12-03 (not redistributed); 85 advancement IDs used by 90 quests.

Owner RC3 playtest: *Lined for the Long Night* no longer uses `cold_sweat:insulate_armor`, which Cold Sweat 2.4.5 grants only when the sewing table result is taken by hand, not shift-clicked. A custom task (`winterbound_armor_lined`, same task ID) checks the linings on any armour you carry or wear.

Documented special case: *Light on Powder Snow* keeps Minecraft's "Light as a Rabbit" advancement, which is granted while walking on powder snow in leather boots. No KubeJS or Cold Sweat hook gives a more reliable signal; the quest text explains the exact action.

## Working machinery (Create detects the running machine) (20)

| Quest | Advancement |
|---|---|
| A Wheel in the Stream; Turning Power | `create:water_wheel` |
| Shifting Gears | `create:shifting_gears` |
| Bonk! | `create:mechanical_press` |
| Mixing It Up | `create:mechanical_mixer` |
| Crushing Wheels | `create:crushing_wheel` |
| Brass Casing | `create:brass_casing` |
| A Helping Hand | `create:deployer` |
| Mechanical Crafting | `create:mechanical_crafter` |
| Steam Power | `create:steam_engine` |
| Belted | `create:belt` |
| The Mechanical Arm | `create:mechanical_arm` |
| A Glazing Line | `create:spout` |
| Packages | `create:packager` |
| Stock Keeping | `create:stock_ticker` |
| A Factory That Plans | `create:factory_gauge` |
| All Aboard | `create:train` |
| All Aboard | `create:conductor` |
| Field Trip | `create:long_travel` |
| Frogport Deliveries | `create:frogport` |
| Full Steam | `create:steam_engine_maxed` |

## Do an action (breed, tame, trade, sleep, use a block, equip) (16)

| Quest | Advancement |
|---|---|
| Two by Two; Two by Two | `minecraft:husbandry/breed_an_animal` |
| A Bed for the Night | `minecraft:adventure/sleep_in_bed` |
| Gold for the Piglins | `minecraft:nether/distract_piglin` |
| A Fair Trade | `minecraft:adventure/trade` |
| The Cutting Board | `farmersdelight:main/use_cutting_board` |
| A Familiar at Your Side | `ars_nouveau:familiar` |
| A Book in Hand | `irons_spellbooks:irons_spellbooks/spell_book_equip` |
| A Loyal Friend | `minecraft:husbandry/tame_an_animal` |
| A Bear with a Sweet Tooth | `naturalist:husbandry/feed_bear_honeycomb` |
| Falconry | `alexsmobs:alexsmobs/tame_bald_eagle` |
| A Bear of Your Own | `alexsmobs:alexsmobs/tame_grizzly_bear` |
| The Questing Ram | `twilightforest:quest_ram` |
| The Ghast Trap | `twilightforest:ghast_trap` |
| Native Tools | `blue_skies:everbright/use_tool_box` |
| Alchemy | `blue_skies:everdawn/alchemy_gold` |
| Two of Everything | `minecraft:husbandry/bred_all_animals` |

## Visit a place (15)

| Quest | Advancement |
|---|---|
| Light on Powder Snow | `minecraft:adventure/walk_on_powder_snow_with_leather_boots` |
| The Dark Fortress; The Fortress | `minecraft:nether/find_fortress` |
| Into the Skylands; Two Skies | `blue_skies:thinking_with_portals` |
| Dungeon Delving | `irons_spellbooks:irons_spellbooks/enter_catacombs` |
| The Frosted Prison | `cataclysm:find_frosted_prison` |
| A Warm Tavern | `nova_structures:adventure/find_tavern` |
| The Gingerbread Town | `alexscaves:alexscaves/gingerbread_town` |
| Remnants of a Bastion | `minecraft:nether/find_bastion` |
| Snow in the Nether | `nova_structures:nether/powder_snow_keep` |
| The Outer Islands | `minecraft:end/find_end_city` |
| Honey Without Stings | `minecraft:husbandry/safely_harvest_honey` |
| A Wizard's Tower | `blue_skies:enter_blinding_dungeon` |
| Heart of Nature | `blue_skies:everbright/enter_nature_dungeon` |
| The Spider's Lair | `blue_skies:everdawn/enter_poison_dungeon` |
| Every Corner of the World | `minecraft:adventure/adventuring_time` |

## Eat or drink, or feel an effect (7)

| Quest | Advancement |
|---|---|
| A Hearth for the Hall | `cold_sweat:use_hearth` |
| Sizzle | `farmersdelight:main/use_skillet` |
| Comfort Food | `farmersdelight:main/eat_comfort_food` |
| Cooked from Scratch | `croptopia:eatcrafted` |
| Master Chef | `farmersdelight:main/master_chef` |
| A Twilight Dinner | `twilightforest:twilight_dinner` |
| A Balanced Diet | `minecraft:husbandry/balanced_diet` |

## Action (TaCZ gun-pack advancement: craft at a bench, hit a target, fill a rack) (7)

| Quest | Advancement |
|---|---|
|  | `tacz:ammo_workbench` |
|  | `tacz:ammo_reserve` |
|  | `tacz:attachment_workbench` |
|  | `tacz:craft_first_attachment` |
|  | `tacz:target_hit` |
|  | `tacz:range_time` |
|  | `tacz:pegboard_place_gun` |

## Place or plant something in the world (5)

| Quest | Advancement |
|---|---|
| A Roof and a Fire | `farmersdelight:main/place_campfire` |
| A Covered Garden | `minecraft:husbandry/plant_seed` |
| Over the Fire | `farmersdelight:main/place_cooking_pot` |
| A Feast for the Settlement | `farmersdelight:main/place_feast` |
| Rice in Shallow Water | `farmersdelight:main/plant_rice` |

## Defeat a boss or enemy (5)

| Quest | Advancement |
|---|---|
| The Ferrous Wroughtnaut | `mowziesmobs:kill_ferrous_wroughtnaut` |
| The Frostmaw | `mowziesmobs:kill_frostmaw` |
| Hollow Hills | `twilightforest:hill1` |
| Troll Caves | `twilightforest:troll` |
| Every Cataclysm Boss | `cataclysm:kill_all_bosses` |

## Twilight Forest progression gate (the mod unlocks the next area with it) (5)

| Quest | Advancement |
|---|---|
| The Yeti's Lair | `twilightforest:progress_yeti` |
| The Lich Tower | `twilightforest:progress_lich` |
| A Trophy on the Pedestal | `twilightforest:progress_trophy_pedestal` |
| The Highlands | `twilightforest:progress_merge` |
| The Lamp of Cinders | `twilightforest:progress_troll` |

## Hold a complete set at once, or a mixed check (4)

| Quest | Advancement |
|---|---|
| Unearthed | `minecraft:adventure/salvage_sherd` (brush a sherd out of suspicious sand or gravel, or loot one) |
| An ME Network | `ae2:main/presses` (all four inscriber presses; one item task cannot require several items together) |
| Penguin Pairs | `ecologics:husbandry/breed_penguin` (breeding penguins; a feather also counts) |
| Naga Scale Armour | `twilightforest:naga_armors` (both Naga armour pieces at once) |

## Granted by WinterBound code (the sled speed check) (1)

| Quest | Advancement |
|---|---|
| Downhill!; Deliveries by Sled | `snowyspirit:adventure/ride_sled_fast` |
