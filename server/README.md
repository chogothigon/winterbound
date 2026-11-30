# Native Ubuntu server target

Version **0.2.0-alpha.4**, Minecraft **1.20.1**, Forge **47.4.6**, **Java 17**. This is an experimental staging build, not an approved production release. [Server evidence](https://github.com/chogothigon/winterbound/blob/main/docs/testing/server-01.json) records actual Windows headless bootstrap/generation tests. Native Ubuntu, systemd and two-client gameplay remain separate acceptance checks. No Proxmox infrastructure has been accessed.

Deployment target is native Ubuntu LXC on Proxmox, Java 17, Forge 47.4.6, systemd and initially 6–8 cores/16 GB RAM. Leave native/OS memory headroom when choosing the JVM heap, then tune from spark/GC measurements. This allocation is a proposed starting point, not a benchmark result.

## Obtain and install

From a complete source checkout, run `node server/Build-Experimental.mjs`. Transfer the complete generated `.winterbound/build/0.2.0-alpha.4/experimental-server/` directory to the LXC. Alternatively transfer the complete source checkout and use `server/install-experimental.py` directly. The bundle contains a manifest, installer and authored overrides; **no third-party JARs**. Do not transfer the live instance, worlds, credentials, shaders or private logs.

Provision a non-root service user and an empty installation directory. Example Ubuntu commands (review paths and account existence first):

```bash
sudo apt update
sudo apt install openjdk-17-jre-headless python3
java -version
sudo useradd --system --home-dir /srv/winterbound --create-home --shell /usr/sbin/nologin winterbound
sudo install -d -o winterbound -g winterbound /srv/winterbound/current
# Place the complete bundle at /srv/winterbound/staging, readable by winterbound.
sudo -u winterbound python3 /srv/winterbound/staging/install-experimental.py /srv/winterbound/current --accept-eula
```

Pass `--accept-eula` only after reading and accepting the [Minecraft EULA](https://aka.ms/MinecraftEULA). Without it, installation completes without accepting it. The Python standard-library installer verifies Java 17, refuses nonempty destinations, downloads pinned Forge and **256 mod artifacts**, checks SHA-256 and copies **67 authored overrides**. It is not an upgrade tool. A failed download leaves a partial installation; inspect it and choose another empty destination before retrying.

[Installation sides](https://github.com/chogothigon/winterbound/blob/main/docs/inventory/server-sides.json) distinguish integrated-client distribution, dedicated targets and unknown remote-client requirements. Forty-five client/optional client-feature artifacts are omitted. Sixty included artifacts lack independently verified publisher-side evidence; collective bootstrap supports this exact selection without certifying every feature. The [nested inventory](https://github.com/chogothigon/winterbound/blob/main/docs/inventory/nested-libraries.json) preserves 127 embedded library copies; Forge resolved the tested selection without a mandatory dependency failure.

## First boot and systemd

Installer defaults in `user_jvm_args.txt` are `-Xms2G` and `-Xmx6G`. Leave memory for native code and the OS; adjust from measurements. First run in the foreground:

```bash
cd /srv/winterbound/current
sudo -u winterbound bash run.sh nogui
```

Wait for `Done`, three KubeJS server scripts with zero errors, and the `[WinterBound winter]` marker. Type `stop`; verify all dimensions save. Then review/copy `winterbound.service.example` to `/etc/systemd/system/winterbound.service`, run `sudo systemctl daemon-reload` and `sudo systemctl enable --now winterbound`. Inspect `sudo journalctl -u winterbound -f`. Verify `systemctl stop winterbound` saves and exits gracefully before persistent use.

Keep `online-mode=true`. Review generated `server.properties` before remote access. The game defaults to TCP 25565; Simple Voice Chat normally uses UDP 24454. Match actual generated voice configuration and your chosen routing. The local agent test used loopback only; those private bind/port settings are not bundled. You operate network/firewall changes. Do not expose RCON or copy launcher credentials. Seed **2026** has a plains village about 248 blocks from origin in the sampled generation.

## Short acceptance sequence

1. Join using the matching WinterBound client. Check the Field Guide, snow, temperature HUD and covered crops. Reconnect and confirm the guide is not duplicated.
2. Join a second client. Craft wool clothing and the boiler, check recipe/quest synchronization, claim/unclaim and grave access. Preserve independent personal progression rather than solving permissions with one shared quest team.
3. Save/stop/restart. Confirm inventories, crops, claims and dimension access persist. Compare errors with [known issues](https://github.com/chogothigon/winterbound/blob/main/docs/COMPATIBILITY.md).
4. Visit Twilight Forest, Everbright and Everdawn. Check natural climates, portal return and progression. Test voice in both directions and moving contraptions separately.

Record exact pins, actor and results; keep raw logs private. Linux native libraries/case sensitivity, sustained generation, protection and temperature balance remain open. Establish off-machine backups before valuable progress exists.

Keep world data and local server configuration out of release replacement paths. Stop before consistent backups/upgrades. Voice chat generally requires its configured UDP port in addition to the Minecraft game port; confirm actual reviewed settings and network mappings during deployment. No infrastructure or firewall changes have been made.
