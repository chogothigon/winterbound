# Progression journey review (0.9.1)

How a player moves through WinterBound after the 0.9.1 questbook rewrite, from the first night to mastery, and where the route can be shortcut. It is a static review of the quest graph and the campaign definitions. **No timing below is measured**; the fresh-world playtest in [docs/testing](../docs/testing/) records real times when it happens.

The campaign itself is unchanged: six acts, the 29,000 EP Standard goal (600 + 1,600 + 1,800 + 4,000 + 4,500 + 4,000 + 6,500 + 6,000), and the solo, small, standard and large group profiles.

## The journey

| Phase | Where in the book | What the player learns | Gate |
|---|---|---|---|
| 1. Survive the first winter | *The First Winter* | wood and a workbench, stone tools, torches, a roof and a campfire, a bed, winter clothes, campfire cooking, a covered garden, bread | none; the first day has cold protection |
| 2. Settle | *Settling In* | iron, armour, chests, a thermometer, insulation at the sewing table, a boiler with a smokestack, a hearth, the first offering | *Through the First Night* (a self-check) |
| 3. Choose a profession | *Find Your Calling* → *Professions* | each profession's Introduction stage, a first useful thing in under ten minutes | none; professions are open from the start |
| 4. Build infrastructure | Professions, Apprentice to Expert | a belt-fed press, a chocolate line, a train on a schedule, a sorting storeroom, Starbuncles, rituals, a stall | each stage's milestone, inside its own chapter only |
| 5. Rebuild the settlement | *Rebuilding the North* | the Last Hearth, then the Market and Bakery in parallel, then the Railway | campaign milestones (shared) |
| 6. Echoes of the Star | *Rebuilding the North*, *Exploring the North*, Twilight, Skylands, Hunts | the Observatory, the Winter Guard, twelve Star Fragments from deeds across every play style | Railway connected |
| 7. The Longest Night | *The Longest Night* | the Star Ward, five stations, three difficulties | Observatory, Guard and fragments |
| 8. Restore Christmas | *Christmas Reborn* | Santa's Workshop, the festival square, the Northern Star | Longest Night survived |
| 9. Mastery | Mastery stages, *Beyond the Star*, *Legendary Hunts* | long optional goals | none |

### Why this order works

- **The first hour is about one thing at a time.** *The First Winter* runs in four parallel lanes (tools, shelter, clothes and food, garden) that meet at one milestone. Nothing waits on the clock any more: the 20-minute playtime quest became *A Bed for the Night*.
- **Farming comes before treats.** Hot cocoa now sits after the cooking pot in *Farming and Cooking*, not in the first chapter.
- **Community work starts early but never blocks a person.** The Last Hearth accepts bread, planks and lanterns, so a new player can help in their first session. No personal quest depends on a community project except the bakery delivery, which needs the contract system.
- **Professions are depth, not importance.** Every community route can be filled without engineering, magic or combat (the route caps in `25_campaign_definitions.js`, checked by `Test-Progression.mjs`). Stage milestones are signposts inside a chapter. Nothing outside the chapter requires them.
- **Casual and hardcore paths both reach the end.** A casual player can finish the story by cooking, building and offering. More than half of the fragment deeds need no fighting. The Longest Night has stations for healers, cooks, engineers and lantern bearers, and Story difficulty can be played alone.

## Profession stages at a glance

| Profession | Introduction | Apprentice | Specialist | Expert | Mastery |
|---|---|---|---|---|---|
| Farming and Cooking | cutting board | cooking pot | a feast | bakery deliveries | Master Chef |
| Building | furniture | a winter cottage | a workshop for someone else | a railway station | the village square |
| Engineering | a water wheel turning | iron sheets from a belt-fed press | a chocolate production line | a scheduled train | factory gauges |
| Storage and Logistics | a Sophisticated barrel | a storage controller | a sorting line | frogport deliveries | AE2 autocrafting |
| Magic | a Source gem | a spell you wrote | a working Starbuncle | your own ritual | five rituals |
| Arms and Armour | a blade | five blocked attacks | steel chainmail | ready for the road | the Frostmaw |
| Firearms | the gunsmith's bench | a first firearm | range day | brass-tier arms | 25 firearm defeats |
| Trade | a coin | a wallet | a working stall | a tested, restocked shop | a stall worth visiting |
| Animals and Companions | tame an animal | breed a pair | safe honey | 25 animals bred | 150 animals bred |
| Exploring the North | a waystone | an Explorer's Compass | six distant biomes | three strange caves | the outer islands |

## Progression shortcuts found

| # | Shortcut | Effect | Risk | Recommendation |
|---|---|---|---|---|
| 1 | *A Sweet Production Line* counts chocolate bars by possession, and it grants the 150 EP `engineering_mixer` share. A player who has made any mixer recipe can buy 16 bars from a friend. | Up to 150 EP per player toward the first open project. With six players that is half the Great Bakery. | Medium | Give `engineering_mixer` a proof key like the brazier and shield ones, for example bars that a mixer or spout made, before Beta. Recorded in RELEASE-READINESS. |
| 2 | One experienced explorer can be the first to finish many fragment deeds (biomes, the Gingerbread Town, both skylands, the Nether keep, the deep dark, the outer islands). | The fragments could come from one person in a few long sessions, which skips the "many hands" feel of Act IV. | Low | Intended: deeds are first-on-server by design. Watch it in multiplayer acceptance; a per-player cap would be a balance change, not a 0.9.1 change. |
| 3 | Twilight progression advancements accept a friend's trophy. | Regions unlock without fighting. | None | Intended. The boss quests still need personal credit from the fight. |
| 4 | Self-check quests (cottage, sorting line, stall) can be ticked without doing the work. | The player only fools themselves. | None | None of them carry campaign credit. Only three First Winter checkmarks and the iron sheet milestone give small item rewards (bread, coal, lanterns, andesite alloy). |
| 5 | Removing the boss chain in *Legendary Hunts* lets anyone fight the Ender Dragon or the Wither first. | Fragment and Frost Token sources were already independent of the chain. | None | This fixes a real bug: a dependency blocked credit for a boss beaten out of order. |
| 6 | Coins can buy project progress (the patrons route). | At most 10% of the Market and 5% of the Railway, capped at 30 EP a day per player. | Low | Unchanged since 0.9.0; contract pay is capped at 18 coins per 7 game days. |

## Not measured yet

- How long the first 30 to 60 minutes take in a fresh world from the export.
- Whether the engineering, casual and adventure paths feel paced in play.
- GUI fit of the new chapter layouts at GUI scales 2, 3 and 4 (the "after" screenshots).

These are in the 0.9.1 test plan and depend on time on the PC.
