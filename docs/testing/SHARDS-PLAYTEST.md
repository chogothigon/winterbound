# Shards of the Fallen Star: owner playtest (0.10.0-beta.2 candidate)

Static-validated 2026-12-20; nothing here has been run in game. Use a disposable world with cheats on.
Record results (pass, fail or not run, with versions and observer) alongside the other owner playtests.

1. **Load:** after the world loads, the KubeJS server log has no errors from `30_progression_ledger.js` or
   `35_quest_tasks.js` (look for `redeclaration` or `ReferenceError`). `/winterbound fragments` prints.
2. **Chapter:** open Shards of the Fallen Star. Six rows of circles to the right of the story quests, no overlaps,
   nothing behind a lock. Hover a few: subtitle says the place and "a fight" or "no fighting".
3. **Directions:** open three circles from different rows. The text says what to do; the gold link opens the right
   quest in its own chapter.
4. **Chat list:** `/winterbound fragments` shows grouped deeds with a how-to line under each missing one; as an
   operator, the last line lists the grant command and source names. `/winterbound fragments missing` hides found ones.
5. **Grant one:** `/winterbound fragments grant tf_quest_ram`. Chat confirms; within two seconds the Questing Ram
   circle ticks. Before the Observatory is established the list shows it as an echo.
6. **Real deed:** complete a source quest normally (or `/ftbquests change_progress @s complete <quest id>`) and check
   that its circle ticks and the gold announcement appears.
7. **Grant all:** `/winterbound fragments grant all`. Every circle ticks; the community diamond reaches its goal once
   the Observatory is established; `/winterbound claim` delivers keepsakes to the named finder.
8. **Not an operator:** on a second account or with cheats off, `grant` is refused and the operator line is hidden.
