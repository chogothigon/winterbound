# Server and multiplayer beta plan (Batch G)

**This is a plan only.** Nothing in it has been run. Batch G starts only after two things: the client checkpoint (the Blocking items in [RELEASE-READINESS.md](RELEASE-READINESS.md)) has passed, and the owner has approved it explicitly (ADR-017). No domain or IP address is assumed. Wherever this plan says `<host>`, the owner supplies the value.

## 1. Server pack

1. Regenerate `server/experimental-manifest.json` from the final inventory with `node server/Build-Experimental.mjs`. The current file still lists the JARs that removal batch m10-final-01 takes out.
2. Leave out every JAR whose reviewed install side is client-only (`docs/inventory/server-sides.json`). The 75 JARs with an unresolved side are each booted once on a headless server. Each one is then marked server or client.
3. `server/install-experimental.py` downloads only files the manifest allows and checks every SHA-256. No JAR is ever committed.

## 2. Host: Ubuntu LXC behind Nginx Proxy Manager

| Item | Plan |
|---|---|
| Container | Ubuntu 24.04 LXC, 4 vCPU, 10 GB RAM (8 GB heap), 40 GB disk |
| Java | Temurin 17 |
| Service | `server/winterbound.service.example` under systemd, running as a dedicated `winterbound` user with no login shell. Graceful stop through `stop`. |
| Network | The Minecraft port (25565/TCP) is forwarded directly. Minecraft traffic is not HTTP, so it does not go through Nginx Proxy Manager. NPM serves only the wiki container (see [wiki/README.md](../wiki/README.md)). |
| Backups | A nightly world archive, with `save-off`, then `save-all flush`, the archive, then `save-on`. Keep 7 archives. Test a restore once before the beta. |
| Pre-generation | Chunky, if a 1.20.1 Forge build is confirmed ([RESEARCH.md](RESEARCH.md)). Pre-generate a 3,000-block radius before players join. |

## 3. Beta acceptance

The full list is in [MULTIPLAYER-ACCEPTANCE.md](MULTIPLAYER-ACCEPTANCE.md). In order:

1. Two clients join and leave. The ledger and quest progress stay personal.
2. Two players offer to the last points of a project at the same moment. The milestone is granted exactly once.
3. Two players use the Commission: simultaneous previews and confirms, and a collection interrupted by a disconnect.
4. A Longest Night with 2 to 4 players: Herald scaling, participant credit, and a bystander outside the arena who takes no damage.
5. Secret Santa, a snowball round, and the festival ceremony with witnesses.
6. A soak test with 5 to 10 players for 2 hours. Record TPS and MSPT with spark, and memory, every 10 minutes.

## 4. Decisions waiting on the owner

- Approval to start Batch G.
- The host's sizing and its address.
- Whether Krypton stays: it is on the investigate list for network conflicts.
- A whitelist or an open server for the beta.
