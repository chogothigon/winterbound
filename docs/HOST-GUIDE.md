# WinterBound host and operator guide

For whoever runs the world. Ordinary players never need these. "Host" means an operator (permission level 2+) on a server, or the owner of a singleplayer/LAN world; LAN guests are not hosts.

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
