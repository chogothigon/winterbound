# Server and multiplayer beta plan (Batch G, started 2026-12-06)

The owner authorized Batch G on 2026-12-06: dedicated-server preparation and private multiplayer Beta testing with
five to ten friends on a self-hosted Proxmox server, distributed through CurseForge (ADR-066). No address, domain,
container ID or credential is assumed anywhere; the owner creates the container and its network access.

## 1. Server package (built)

- `node server/Build-Server.mjs --release` builds `dist/WinterBound-<version>-server.zip` from the exact candidate
  lock (`mods.lock.json`) and the server-targeted overrides. The bundle holds a download plan with SHA-256 for every
  mod, the Forge installer pin, the authored overrides, `install.py`, `wbctl`, systemd units and documentation, and
  **no third-party JAR**. The committed `server/server-manifest.json` shows the selection for review; `--check` fails
  when it is stale.
- The builder refuses: a lock out of step with the inventory or overrides, a shader or resource pack on the server,
  a server mod whose required (non-client) dependency is not met on the server, a download host outside the reviewed
  list, developer probes or fixtures, unsafe paths, a missing pack version marker, and (with `--release`) a dirty tree.
- Selection for 0.10.0-beta.1: **246 server JARs** (242 downloaded, 4 manual), **44 client-only artifacts excluded**
  (43 JARs and the shader pack), **181 server overrides**. The twelve sides reviewed in Batch G are recorded in
  `docs/inventory/server-sides.json` and stay provisional until a dedicated boot and a client join confirm them
  ([LOCK-ISSUES.md](LOCK-ISSUES.md)).
- Four server-required mods have CurseForge's distribution flag off. The installer accepts them only from a local
  folder the owner fills from the official CurseForge pages, checks their hashes in preflight and refuses extra JARs.
- `server/install.py` (`preflight`, `stage`, `verify`) installs one complete release into a staging directory and moves
  it into `releases/<version>` only after verification. `server/wbctl` installs, activates (upgrades), rolls back,
  backs up and restores. Operator guide: [server/README.md](../server/README.md).

## 2. Host: Ubuntu LXC (proposed defaults, not benchmarks)

| Item | Proposal |
|---|---|
| Container | Ubuntu 24.04 unprivileged LXC, 6 vCPU, 16 GB RAM, 80–100 GB disk (owner's host capacity permitting) |
| Java | OpenJDK 17 (`openjdk-17-jre-headless`) |
| Heap | `-Xms4G -Xmx10G`, G1 (in `data/overlay/user_jvm_args.txt`) |
| Service | `winterbound.service` (native systemd, user `winterbound`, no login shell), console FIFO `winterbound.socket`, graceful stop through `stop` |
| Layout | `/srv/winterbound/{releases,staging,data,backups,current}` plus `bin`, `cache`, `bundles`, `manual`, `state` |
| Network | Minecraft TCP **25567**; Simple Voice Chat UDP **24454**. Not HTTP, so never through Nginx Proxy Manager. |
| World | `online-mode=true`, whitelist on and enforced, 10 players, Normal; campaign profile `standard` (5–7 active) or `large` (8–10) |
| Events | The Longest Night needs host site approval and a host start (already enforced in scripts) |
| Backups | Nightly 05:00 online backup (save-off / flush / archive / save-on), retention 7 nightly, 4 weekly, 5 pre-upgrade, 10 manual; off-container copy to a bind mount or rsync target; restore test before relying on it |

## 3. Acceptance order

1. Clean boot of the exact selection in a disposable world; inspect the real logs (server README §3).
2. Two-player checklist and siege safety: [BETA1-TWO-PLAYER.md](testing/BETA1-TWO-PLAYER.md).
3. Backup restore test (`wbctl restore-test --boot`).
4. Natural group play: [BETA-GROUP-PLAYTEST.md](testing/BETA-GROUP-PLAYTEST.md), with spark measurements.
5. The rest of [MULTIPLAYER-ACCEPTANCE.md](MULTIPLAYER-ACCEPTANCE.md) as play reaches each feature.

A first successful boot is not production readiness.

## 4. Open decisions for the owner

- Container sizing on the actual host; the LAN address and external forwarding.
- Off-container backup destination (Proxmox bind mount or another machine).
- Whether Krypton stays (it was on the investigate list for network conflicts); decide from the first sessions' logs.
- Friendly-fire policy for parties (record in the two-player test).
- CurseForge project creation and uploads ([CURSEFORGE.md](CURSEFORGE.md)).
