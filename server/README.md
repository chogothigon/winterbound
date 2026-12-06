# WinterBound @PACK_VERSION@ dedicated server (private beta)

Minecraft 1.20.1, Forge 47.4.6, Java 17. Target: Ubuntu 24.04 in an unprivileged Proxmox LXC, native systemd, no Docker.
This is a **private beta** server package. It is not production-ready, and starting once is not acceptance: follow the
first-boot checks below and the two-player checklist (`docs/testing/BETA1-TWO-PLAYER.md` in the repository).

The bundle contains no third-party JAR. `install.py` downloads 242 pinned mods and the Forge installer and checks every
SHA-256; four mods must be downloaded by you (see `RESTRICTED-ARTIFACTS.md`).

## What is in the bundle

| File | Purpose |
|---|---|
| `server-manifest.json` | Exact server selection: version, source commit, lock hash, every mod with SHA-256 and source, excluded client-only artifacts, every override |
| `server-artifacts.tsv` | The same as a flat list, for comparing against the client export |
| `install.py` | `preflight`, `stage` (build a verified release in staging, then move it to `releases/`) and `verify` |
| `wbctl` | Host tool: bootstrap, preflight, install, accept-eula, activate (upgrade), rollback, backup, restore, restore-test, status |
| `systemd/` | `winterbound.service`, `winterbound.socket` (console FIFO), nightly `winterbound-backup.timer` |
| `defaults/` | First-install `server.properties`, `user_jvm_args.txt` and `/etc/winterbound/winterbound.conf` |
| `overrides/` | WinterBound's server-side files: quests, KubeJS gameplay scripts, campaign definitions, datapacks, configs and world defaults (`defaultconfigs/`) |

Developer probes, fixtures, shader packs, client options and client-only mods are excluded by the builder, and
`install.py verify` fails if any appear in a release.

## Layout on the server

```
/srv/winterbound/
  bin/            wbctl and install.py (from `wbctl bootstrap`)
  bundles/        unpacked server bundles
  manual/         the four manually downloaded JARs (exact files only)
  cache/          downloaded JARs by SHA-256 (reused by later releases)
  staging/        installs in progress, restore tests
  releases/<ver>/ complete verified releases; never copy one over another
  current -> releases/<ver>
  data/           world/, server.properties, whitelist.json, ops.json, bans, usercache, eula.txt, logs/,
                  journeymap/, local/, overlay/   (everything that survives an upgrade)
  backups/        *.tar.gz with .sha256
  state/          last-upgrade.env (the rollback pair), wbctl.lock
```

A release links its mutable paths (`world`, `server.properties`, whitelist, ops, bans, usercache, `eula.txt`, `logs`,
`crash-reports`, `journeymap`, `local`) into `data/`. Host-owned files that must replace a release file (for example
`user_jvm_args.txt` or `config/voicechat/voicechat-server.properties`) go in `data/overlay/` at the same relative path;
`wbctl activate` copies them over each release. FTB Quests progress, FTB Teams, FTB Chunks claims, the WinterBound
ledgers (UUID-keyed, in the world's persistent data), Lightman's Currency data and Forge's per-world `serverconfig/` all
live inside `world/`.

## 1. Prepare the container (owner)

Create the LXC yourself (proposal: Ubuntu 24.04, unprivileged, 6 vCPU, 16 GB RAM, 80–100 GB disk). Nothing here
assumes its address, ID or credentials. Inside it, as root:

```bash
apt update && apt install -y openjdk-17-jre-headless python3 rsync
java -version          # must say 17
timedatectl set-timezone America/Denver   # optional: nightly backup runs at 05:00 local time
```

## 2. Install the bundle

Copy `WinterBound-@PACK_VERSION@-server.zip` to the container (for example with `scp` to `/root/`). Then:

```bash
cd /root && python3 -c 'import zipfile; zipfile.ZipFile("WinterBound-@PACK_VERSION@-server.zip").extractall(".")'
chmod +x /root/WinterBound-@PACK_VERSION@-server/wbctl
/root/WinterBound-@PACK_VERSION@-server/wbctl bootstrap
```

`bootstrap` creates the `winterbound` system user (no login shell), `/srv/winterbound/…`, installs `wbctl` (also as
`/usr/local/sbin/wbctl`), the systemd units and `/etc/winterbound/winterbound.conf`. It changes no world data and is
safe to repeat; run it again from each new bundle before installing that bundle.

Download the four restricted JARs (`RESTRICTED-ARTIFACTS.md`) and put exactly those files in `/srv/winterbound/manual/`.
Then check everything without changing anything, and install:

```bash
wbctl preflight /root/WinterBound-@PACK_VERSION@-server.zip
wbctl install /root/WinterBound-@PACK_VERSION@-server.zip
```

`install` unpacks to `/srv/winterbound/bundles/`, runs `install.py stage` as `winterbound` and ends with
`releases/@PACK_VERSION@`. It downloads about 1 GB on first use (Forge libraries and mods). If it fails (network,
hash, disk), nothing live changed: fix the cause and run the same command again; it replaces only its own staging
directory.

## 3. Accept the EULA, review settings, first boot (disposable world)

```bash
wbctl accept-eula                 # shows https://aka.ms/MinecraftEULA and asks you to type "I accept"
wbctl activate @PACK_VERSION@
```

The first `activate` seeds `data/server.properties` from the release defaults: port **25567**, `online-mode=true`,
`white-list=true`, `enforce-whitelist=true`, `max-players=10`, `difficulty=normal`, view distance 8, simulation
distance 6, RCON and query off. Heap starts at `-Xms4G -Xmx10G` (`data/overlay/user_jvm_args.txt`). These are proposed
defaults, not measurements; tune them from spark data. Then it starts the service and waits for `Done`.

For the first acceptance boot, use a **disposable world**. Afterwards, before friends join, stop the server and move
the test world aside (`mv /srv/winterbound/data/world /srv/winterbound/data/world.acceptance-test`), or set
`level-name` to a new name.

First-boot checks (read the real log: `journalctl -u winterbound -e` and `/srv/winterbound/data/logs/latest.log`):

1. No missing or incompatible mod dependency, no client-only class error (`Attempted to load class … for invalid dist DEDICATED_SERVER`), no crash report in `data/crash-reports/`.
2. `/srv/winterbound/current/logs/kubejs/` is inside `data/logs/kubejs/`: `startup.log` and `server.log` show 0 errors in the load summary, **and** grep them for `ERROR` anyway (a fault in a rarely-run branch only appears when it runs).
3. The line `[WinterBound] pack version @PACK_VERSION@; isDedicatedServer=true` in the KubeJS server log.
4. FTB Quests loads every chapter (no SNBT parse errors in `latest.log`).
5. The world generates (spawn prepared) and the WinterBound winter and Deepening Winter log lines appear.
6. `/wbdev` is an unknown command on the server (developer probes are not installed).
7. `wbctl stop` saves and exits within a minute; `wbctl start` comes back.

## 4. Players, whitelist, network

```bash
wbctl console whitelist add <MinecraftName>
wbctl console op <YourName>                 # operators are hosts: /winterbound scale, night site confirm, ...
wbctl console winterbound scale standard    # 5–7 active players; `large` for 8–10
```

Forward **TCP 25567** to the container for Minecraft. Simple Voice Chat uses **UDP 24454** by default; forward it too,
or pick another port by putting `config/voicechat/voicechat-server.properties` (with `port=<n>`) in
`/srv/winterbound/data/overlay/` and re-activating. Minecraft and voice traffic are not HTTP: do not route them through
Nginx Proxy Manager. Keep `online-mode=true` and the whitelist on. The Longest Night (Act V) only starts when a host
approves its arena site (`/winterbound night site confirm`) and prepares it.

## 5. Upgrades (new beta version)

```bash
/root/WinterBound-<new>-server/wbctl bootstrap      # updates tools/units if they changed; keeps your config
wbctl install /root/WinterBound-<new>-server.zip    # staged and verified; the live server keeps running
wbctl activate <new>
```

`activate` verifies the new release, stops the server gracefully, makes a **pre-upgrade backup**, links `data/` into the
new release, applies `data/overlay/`, reports Forge `serverconfig` files whose defaults changed (never overwritten),
records the rollback pair in `state/last-upgrade.env`, switches `current`, starts and waits for `Done`. An old `mods/`
directory is never copied anywhere. Then join with a client on the **same** pack version before telling players.

## 6. Rollback and recovery

```bash
wbctl rollback
```

Rollback returns to the previous release **and** the world backup taken just before the upgrade, because a world
saved by a newer release may not load safely in an older one. Progress made since the upgrade is not in that backup;
the current `data/` is moved to `data.before-restore-<time>/`, never deleted, so it can be inspected or recovered.

| Problem | What to do |
|---|---|
| `wbctl install` failed | Nothing live changed. Read the message (hash, network, disk), fix it, re-run. |
| `activate` verification failed | Nothing switched. `wbctl verify <ver>` lists the problem; move `releases/<ver>` aside and `install` again. |
| Server will not reach `Done` after `activate` | `journalctl -u winterbound -e`; `wbctl rollback` returns to the last working pair. |
| Bad world state / corruption | `wbctl restore /srv/winterbound/backups/<archive>.tar.gz` (old data moved aside), then `wbctl start`. |
| Crash loop | `systemctl stop winterbound`; read `data/crash-reports/` and the log; nothing restarts while stopped. |

## 7. Backups

```bash
systemctl enable --now winterbound-backup.timer   # nightly at 05:00 local time
wbctl backup                                      # manual backup now (online, consistent)
```

A backup while running sends `save-off` and `save-all flush` through the console, waits for `Saved the game`, archives
`world/` and the server-local files, then `save-on`. `--offline` stops the server instead. Each archive has a `.sha256`
file. Retention (`/etc/winterbound/winterbound.conf`): 7 nightly, 4 weekly (Sunday), 5 pre-upgrade, 10 manual; the
backup in the current rollback pair is never pruned.

**Off-container copy.** Set `WB_OFFSITE_DIR` to storage outside the container (for example a Proxmox host directory
bind-mounted into it: on the host, `pct set <ctid> -mp0 /path/on/host,mp=/mnt/winterbound-offsite`, writable by the
container's root) and/or `WB_OFFSITE_RSYNC` to another machine. Each backup copies there and verifies the hash.
Proxmox `vzdump` snapshots of the container are a useful extra layer, not a replacement.

**Test a restore before relying on backups:**

```bash
wbctl backup --kind manual
systemctl stop winterbound
wbctl restore-test /srv/winterbound/backups/<that archive>.tar.gz --boot
systemctl start winterbound
```

`restore-test --boot` extracts the archive into `staging/`, checks it and boots it once as a throwaway server on port
25599 with an empty whitelist, then stops it. Record the result in the release record.

## Troubleshooting

- `wbctl status` shows the current release, installed releases, the service, the rollback pair and recent backups.
- Players see "Mod rejections" or missing mods: their CurseForge profile is a different pack version. The server
  names its version in the MOTD and at login.
- `Saved the game` never appears during a backup: the server is lagging or hung; the backup aborts and re-enables saving.
- `verify` warns "override changed since install": a mod rewrote a config. A deliberate local change belongs in
  `data/overlay/`.
- Out of memory: raise `-Xmx` in `data/overlay/user_jvm_args.txt` (leave several GB for the OS and native memory), then
  `wbctl activate <current version>` to re-apply the overlay.
