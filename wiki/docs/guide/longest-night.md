# The Longest Night

Act V ends in a siege. Your group builds a **Star Ward**, chooses ground for it, fortifies the arena around it, and holds it through the night.

## The arena

The Star Ward sits at the centre of a round arena with two parts:

- **The build radius** (inner circle): your fortress. Walls, trenches, towers and the four stations all go here. Monsters never appear inside it.
- **The arrival ring** (between the build radius and the arena's edge): open ground where monsters arrive, at random places that change every wave. Early waves come from one or two sides; later waves come from all around.

| Arena size | Build radius | Arrival ring |
|---|---:|---:|
| Compact | 16 blocks | 16-32 blocks |
| Standard (default) | 24 blocks | 24-48 blocks |
| Grand | 32 blocks | 32-64 blocks |

The size changes the space you have, not the difficulty.

## Choosing and approving a site

1. Craft the Star Ward and place it away from homes. It surveys the arrival ring for a few seconds (stay nearby so the whole ring is loaded) and reports:

    ```
    Star Ward Site Survey
    Arena: Standard
    Build radius: 24 blocks
    Monster arrival radius: 24-48 blocks
    Suitable terrain: 72%
    Reachable spawn area: 64%
    Valid directions: 7/8
    Site status: APPROVED
    ```

2. A site is approved when **more than half of the arrival ring** is ground a monster can stand on *and* walk from to the fortress, spread over **at least four of the eight directions**. Hills, snow and uneven ground are fine; the ground does not have to be level with the ward. Lakes, lava, cliffs, dense forest and ground far above or below the ward do not count.
3. If the survey refuses the site, it says why: too much unsuitable terrain, too few routes, too few directions, steep ground, or part of the ring not loaded. Click another arena size in the report, or try other ground.
4. Once it says APPROVED, the host confirms the site (the link in the report, or `/winterbound night site confirm` near the ward). Several players can propose and survey their own sites at the same time; the host confirms one for the world's night.

## Before the night

1. Build your fortress inside the build radius. Building there never undoes the approval. Keep at least one walkable path to the ward, 1 block wide and 2 blocks tall. A ward that is walled in weakens, and the next wave waits until a path is open.
2. Keep the arrival ring open. Walls or pits out there take arrival places away; if none are left, the night pauses until the ring is cleared.
3. Place the stations inside the build radius:
    - **Infirmary:** uses medicine to heal.
    - **Workshop:** uses parts to repair the ward.
    - **Mess:** uses meals for resistance.
    - **Lanterns:** relight them when the dark snuffs them.
4. Preparing a night (`/winterbound night prepare <difficulty>` or the core's buttons) re-reads the arrival ring for the terrain as it is now. Begin once it has finished (a few seconds).

## During the night

- Monsters arrive in the arrival ring and walk in. Any that reach the ward strike it.
- On Standard and above, a monster that gets stuck breaks the block in its way. That damage stays after the night.
- The Frost Herald leads the last wave.
- Monsters from the event drop nothing and give no experience. They can only hurt the people taking part, and anyone outside the arena is safe.

## Commands

| Command | Who | What it does |
|---|---|---|
| `/winterbound night` | everyone | Status, survey results and difficulty buttons |
| `/winterbound night site` | everyone | The latest survey report for the site you stand near |
| `/winterbound night site arena compact\|standard\|grand` | proposer or host | Change an unconfirmed site's arena size and survey again |
| `/winterbound night site survey` | proposer or host | Survey again after changing the terrain |
| `/winterbound night site confirm` | host or operator | Confirm the approved site you stand near |
| `/winterbound night site show` | host or operator | Flames mark the build radius and the arena edge; sparks mark sample arrival places |
| `/winterbound night site release` | host or operator | Forget the confirmed site (terrain and progress untouched) |
| `/winterbound night site debug` | operator | Survey timings, counts, rejection reasons, sectors and spawn statistics |

## Difficulties

Story, Standard and Hard are the main difficulties. Nightmare and Legendary are for groups who want more. Your first victory on a difficulty earns Frost Tokens. Hard and above also earn the Star Ward Trophy.

Losing costs nothing the settlement has built. Rest, rebuild and try again.
