# Native Ubuntu server target

No production server bundle is built or installed in milestone 1. Use docs/PACKAGING.md and docs/TESTING.md for the exact-lock and runtime gates.

Deployment target is native Ubuntu LXC on Proxmox, Java 17, Forge 47.4.6, systemd and initially 6–8 cores/16 GB RAM. Leave native/OS memory headroom when choosing the JVM heap, then tune from spark/GC measurements. This allocation is a proposed starting point, not a benchmark result.

server/winterbound.service.example is inert scaffolding. Provision a non-root winterbound user, working directory and reviewed Forge installer separately; the generated Forge run.sh must exist and be executable. Set JVM memory in Forge's user_jvm_args.txt, not by modifying generated library argument files. Run Forge in the foreground for systemd and verify graceful SIGTERM shutdown/save in the target environment. Accept the Minecraft EULA deliberately before first production boot.

Keep world data and local server configuration out of release replacement paths. Stop before consistent backups/upgrades. Voice chat generally requires its configured UDP port in addition to the Minecraft game port; confirm actual reviewed settings and network mappings during deployment. No infrastructure or firewall changes have been made.
