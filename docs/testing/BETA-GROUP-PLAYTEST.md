# Beta group playtest (after the two-player acceptance)

For the owner and 5-10 friends on the long-term Beta world. Play naturally; these notes say what to watch and record.
Start only after [BETA1-TWO-PLAYER.md](BETA1-TWO-PLAYER.md) passes, including the siege safety rows.

## Setup (host)

1. Fresh long-term world (move the acceptance world aside, see `server/README.md` §3).
2. `/winterbound scale standard` for 5-7 regular players, `large` for 8-10. Change it later if the group size changes; nothing is lost.
3. spark (1.10.53) is already on client and server; no other monitoring mod is added mid-beta.
4. Tell players the pack version (the server shows it at login) and how to report bugs (below).

## What to record, weekly

| Area | How |
|---|---|
| Group progression | Which act and chapter each player is on (questbook), which community projects finished and when (`/winterbound log`) |
| Community pacing | Hours from start to each project milestone; whether goals felt too slow or too fast for the profile |
| Technology | First Create machine, first train, first spell, first firearm: who and when |
| Difficulty | Deaths and causes; cold deaths in the first nights; boss attempts |
| Questbook usability | Quests nobody could understand or complete; broken links or missing items |
| Bugs | See *Bug reports* |
| Performance | TPS/MSPT and memory, see below |

## Performance

- Every play night, the host runs `/spark tps` and `/spark health` at the start and when it feels slow, and `/spark profiler start` for 5 minutes during a busy moment, then `/spark profiler stop` (it prints a link; keep it).
- Check memory on the host: `systemctl status winterbound` (memory line) and Proxmox container graphs. Record peak RSS and whether GC pauses appear in spark.
- Chunk generation: note lag when several players explore new land at once. If generation is the main cost, consider a **controlled pregeneration** (a separate, compatibility-checked decision before adding any mod such as Chunky; nothing is added during a beta without that review).
- Tune `-Xmx`, view/simulation distance only from these measurements.

## Bug reports

Players send: pack version (login line), what they did, what happened, time (with time zone), and if possible their client `logs/latest.log`. The host keeps the server `latest.log` and `logs/kubejs/server.log` from that session. Collect them in one place (a shared folder or a GitHub issue on the repository) and hand them to the agent.

## Updates during the beta

Non-critical fixes are bundled into the next planned beta (`0.10.0-beta.2`, ...). Each update: new client file and server bundle from one commit, a pre-upgrade backup, and the upgrade procedure in `server/README.md` §5. Everyone updates their CurseForge profile before rejoining.
