# The Deepening Winter

The first days are the mildest. As the Longest Night draws near, the outdoor air in the Overworld grows colder, step by step, until the deep of the winter. The cold never ends: even after the Northern Star is restored, winter stays.

## How it works

- The world keeps a clock of **active play**: it only counts while at least one Survival or Adventure player is in the world. Sleeping, `/time`, real-world days and an empty server do not move it.
- The clock shifts the outdoor air temperature by a few degrees. Biomes, height, day and night, caves, seasons, shelter, fires and clothing all keep working as before; only the baseline moves.
- It applies in the **Overworld only**. The Nether, the Twilight Forest and the skylands are unchanged.
- Snow and crops follow the seasons, not this offset.

## The curve

| Active play | Outdoor air |
|---|---|
| 0-1 h | 4 °C milder than usual |
| 3 h | 2 °C milder |
| 6 h | usual |
| 12 h | 3 °C colder |
| 20 h | 6 °C colder |
| 30 h | 9 °C colder |
| 40 h and later | 12 °C colder (the deep of the winter) |

Values in between are smoothed. After the Northern Star is restored the deepest cold eases by 3 °C, for good.

A closed room (a roof and walls on all four sides) adds a further 3 °C of shelter at every stage.

## What it means for you

| Stage | You will want |
|---|---|
| First hours | A campfire and a closed cabin are enough in lowland forest. |
| 6-12 h | Lined clothes outside; a heated home. |
| 20 h and later | A [boiler](boiler.md) at home, fur or lined armour for travel. |
| 40 h, mountains | Full goat fur or better. Measured: about an hour on a frozen peak before the cold hurts. |

Short journal messages mark each stage. Type `/winterbound climate` to see how far the cold has come.

## Late joiners

A friend who joins a world deep into the winter still gets the full 30 minutes of Grace. Bring them inside to the boiler, lend them clothes and they will catch up.

## For hosts

The curve, the shelter bonus, the relief after the Northern Star and the journal messages are set in `config/winterbound/deepening-winter.json`. Bad values are ignored with a warning in the server log and the defaults are used. `/winterbound climate set <hours>` (operators) moves the clock. Worlds created before the clock existed start at 6 h, the old neutral temperature.
