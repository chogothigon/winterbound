# WinterBound host and operator guide

For whoever runs the world. Ordinary players never need these. "Host" means an operator (permission level 2+) on a server, or the owner of a singleplayer/LAN world; LAN guests are not hosts.

## Campaign size (set this first)

Pick the profile that matches your group on day one with `/winterbound scale <profile>` (host only). `/winterbound scale` shows the current one. The default is `standard`.

| Profile | Group | Community goals | Star Fragments needed |
|---|---|---|---|
| `solo` | 1-2 players | 25% | 10 |
| `small` | 3-4 players | 55% | 12 |
| `standard` | 5-7 players | 100% | 12 |
| `large` | 8-10 players | 145% | 14 |

You can change it later. Nothing contributed is lost, finished projects stay finished and no reward is given twice. A smaller profile can finish an open project at once. A group left on the wrong profile has far more (or less) to do per person; see [campaign simulation](balance/campaign-simulation.md).

A construction delivery is fixed when its project finishes, at the profile in force then; changing the profile afterwards does not change what is owed. Goals and deliveries per profile are listed in the player wiki under *Community projects*.

**Interrupted delivery trips.** Deliveries are collected into chests and barrels next to a Commission desk, in as many trips as the chests need. If a trip is interrupted (the server stopped or a container failed mid-transfer), nobody can collect that delivery until you review it: open the desk, click **[Review]** next to the project, check the chests and choose **[Confirm collected]** if that trip's supplies arrived or **[Reissue]** if they did not. Only that trip is affected; earlier trips stay collected.

## Events and community

| Command | Who | What it does |
|---|---|---|
| `/winterbound night site confirm` / `release` | host | Approve or release the Star Ward arena (Act V). |
| `/winterbound night prepare <story|standard|hard>`, `start`, `abandon` | host | Prepare, begin or abandon a Longest Night attempt. Abandoned or failed attempts give no rewards. |
| `/winterbound festival site confirm` | host | Approve the festival square marked by a Festival Star. |
| `/winterbound festival celebrate` | host | Start the Christmas Festival celebration (first time records the milestone; later times are cosmetic). |
| `/winterbound star restore` | host | Begin the Northern Star ceremony at the Star Ward. |
| `/winterbound santa start`, `assign`, `cancel` | host | Run a Secret Santa exchange (three or more members). |
| `/winterbound snowball arena`, `open`, `start`, `stop` | host | Mark the snowball arena (16 blocks around you) and run rounds. |
| `/winterbound build open <theme>`, `award <player>`, `close` | host | Run a building competition; judges cannot award themselves. |

## Administration (operators only)

| Command | Permission | Notes |
|---|---|---|
| `/winterbound log` | 2 | Recent campaign ledger entries. |
| `/winterbound selftest` | 2 | Ledger logic self-test on isolated in-memory data. |
| `/winterbound campaign preview <act> on|off` | 2 | Testing only: opens an act that is still behind its release gate in this world. |
| `/winterbound resetledger confirm` | 4 | Erases all shared campaign progress. Never use on a world you care about. |
| `/wbdev ...` | 2 | Developer probes. Inert unless the world has the `wb_dev` scoreboard objective; not part of normal play. |

## Configuration

- Advent calendar: `config/winterbound/advent.json` (IANA timezone, default America/Denver; December 1–24, catch-up through the 31st). Unsupported values fall back to the defaults with a warning in the log.
- Default controls for new players: `config/winterbound/keymap.json`, applied with `node tools/Apply-Keymap.mjs`.

Multiplayer behaviour of every feature above is still to be accepted in the server phase; see [MULTIPLAYER-ACCEPTANCE.md](MULTIPLAYER-ACCEPTANCE.md).
- Villager AI chat (MCA): **off by default** (`enableVillagerChatAI: false` in `config/mca.json`), because it sends what players type to villagers to an outside service (api.conczin.net by default). A host who accepts that can set it to `true` and restart; tell players first.
