# Owner playtest plan (natural progression, no cheats)

This plan is for Ryan, played in a fresh world from the release-candidate export.

Ground rules:

- **No cheats.** No `/give`, no creative mode and no `wb_dev`.
- Note the time when you start and whenever you finish a quest named below.
- Write the notes into `docs/testing/owner-playtest-01.json`, or send them in the thread and they will be written up for you.
- Use a new disposable world, named `WB-Owner-02` (the second playtest must start fresh, so the Deepening Winter clock starts at 0).

## Before you start

1. Import the release-candidate ZIP into CurseForge: *Create Custom Profile* > *Import* > choose `dist/WinterBound-0.10.0-dev-rc2.zip` from the instance folder (built locally, not in Git). Check it first: `Get-FileHash dist\WinterBound-0.10.0-dev-rc2.zip` must print `54454E323927D413896C964FF9199B8EEFEFD9D1DA0A29330372298C48E81A62`. Name the profile `WinterBound rc2` so it never shares a save with the development instance or the rc1 profile.
   - Set memory to 8 GB in the profile settings; 4 GB runs out of memory while loading.
   - CurseForge downloads every mod itself. Six files can only be installed by the CurseForge app (their distribution flag is off), so import through the app, not another launcher. If any mod fails to download, note its name: that is a fresh-import (B8) failure.
   - Shaders are on by default (Complementary Reimagined). If frames are poor, turn them off under Video Settings > Shader Packs before judging performance.
2. Record two times: launch to the title screen, and *Create New World* to spawn.
3. Create a survival world on default settings. Pick a winter start in MCA.

## RC2 checks (second playtest)

Play naturally; note what happens at each point.

| Check | Note |
|---|---|
| `/winterbound climate` right after spawning says about 0 hours and milder air | |
| First night: a closed cabin (roof, four walls, door shut) with a lit campfire lets your body gauge recover | |
| Standing three or more blocks from an open campfire at night still cools you | |
| Field Guide pages make the two temperatures and lining clothes clear | |
| Sewing table: iron or leather armour plus wool shows more blue cold insulation in the tooltip | |
| JEI: R on an item shows how to make it, U shows what it is used in | |
| Skis: crafted from a stair and two planks, placed on snow, ridden down a slope | |
| Boiler with a smokestack in a closed house: on a cold night you get Warmth and *Heat for the Whole House* completes | |
| Journal messages about the deepening cold appear now and then, not constantly | |
| If the thermometer number overlaps another number on screen, press F2 and send the screenshot with your GUI scale and screen resolution | |

## Session 1: the first hour (Blocking item B9)

| Check | Note |
|---|---|
| Minute the first night falls; whether you were warm enough | |
| The First Winter: time to finish each of the four lanes | |
| Commission desk crafted and opened; one contract delivered | |
| First Hearth Offering, and the % shown | |
| Anything confusing in a quest's text, or something the quest asks for that you could not find | |
| GUI scale used; anything overlapping (the Tips box, the hearts, the sidebar) | |

## Session 2: Act II to Act III (about 2 to 3 hours)

- *A Home in the Snow*: was the boiler and smokestack route clear?
- *An Age of Industry*: try the Nether expedition. Then say whether the trade-only path would have worked (quartz, blaze rod, nether brick and soul sand from villagers or the market).
- *A Hearth for the Hall*: did the hearth feel like a reward at this point?
- Finish one project's construction delivery (the Winter Market is the smallest). Check that the supplies arrive in a chest and that the gift arrives once.
- *A Sweet Production Line*: place your own mixer. Confirm that the share message appears.

## Session 3: spot checks you can do in any order

- Hand in one fur armour piece and one gold piece to the introductory armour quests. Either one alone should count.
- Press **U** and **R** on an item in JEI. They should show its uses and its recipe.
- Change the GUI scale to 2, 3 and 4. Screenshot the questbook and the HUD at each one.
- Switch between the Cozy and Performance presets. Note FPS in a busy area with each.

## Known limits of this build

- Multiplayer, land claims and the dedicated server are not tested yet (Batch G). Play singleplayer.
- The Standard Longest Night siege has not had its safety run. If anything outside the arena is destroyed, stop and report it: that blocks release.
- The ChristmasPack resource pack is not in the export (its redistribution rights are unresolved).

## What to report

For each problem, give the quest title or screen, what you expected, and what happened. A screenshot helps. Times can be rough; the aim is pacing, not speedrunning.

Bug template:

```
Where: (quest title, screen or place)
Expected:
What happened:
Time into the session:
Screenshot: (file name)
```
