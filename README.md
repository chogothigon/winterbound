# WinterBound

Community Christmas survival sandbox for 5–10 friends. Hardcore players gain depth, not greater importance.

**0.2.0-alpha.4: Winter World experimental candidate.** Permanent Overworld winter, moderate Cold Sweat candidates, diverse terrain and a curated Twilight Forest/Blue Skies roster are implemented. Isolated Java 17 dedicated bootstrap/generation/save tests passed. **Limited client warmth, crop growth and save/reload checks passed; Linux/two-client certification remains open.** [Current status](docs/PROJECT_STATUS.md) is the authoritative handoff.

Platform: **Minecraft 1.20.1 / Forge 47.4.6 / Java 17**. **301 active JARs**, including twelve pinned additions and twelve recorded original removals. [Current inventory](mods.current.json) is a candidate, not an approved release lock; [original inventory](mods.observed.json) preserves the original 301.

- [Winter checkpoint and prepared demo](docs/M2-WINTER-CHECKPOINT.md), [server evidence](docs/testing/server-01.json), [generated-world samples](docs/testing/worldgen-01.json).
- [Experimental Ubuntu LXC/server setup](server/README.md); exact download plan and authored overrides, no third-party JAR redistribution.
- [Design](design/SPECIFICATION.md), [current brief](design/WINTER-WORLD-BRIEF.md), [roadmap](docs/ROADMAP.md), [decisions](docs/DECISIONS.md), [compatibility](docs/COMPATIBILITY.md), [research](docs/RESEARCH.md).
- [Original questbook style proposal](docs/QUESTBOOK-STYLE.md), [next gameplay batch](docs/NEXT-GAMEPLAY-BATCH.md), [independent progression prototype](docs/PROGRESSION-PROTOTYPE.md).
- [Testing](docs/TESTING.md), [validation](docs/VALIDATION.md), [packaging](docs/PACKAGING.md), [recovery](docs/RECOVERY.md), [instructions](AGENTS.md).

Run source checks with Node.js 22+: `node tools/validate.mjs`. Local instance checks: `node tools/validate.mjs --instance`. Build experimental server staging: `node server/Build-Experimental.mjs`. PowerShell `tools/Update-Inventory.ps1` intentionally refreshes byte inventories; review its diff. Static checks are not a game launch.

Launch the existing WinterBound profile through CurseForge. Chronicles is a scaffold, current worlds are disposable, and routine fresh full backups are waived. Confectionery remains the main festive food automation path; optional slicing/train demos are deferred. The winter pass is limited to the recorded lowland fixture; extended climate, food, travel and multiplayer balance remain open.

Git contains authored source/configuration and sanitized inventories/reports. Worlds, raw logs, launcher/authentication data, personal settings, recovery archives, third-party JARs/assets and inherited quest prose remain local. A fresh clone is not yet an independently installable client export. The authorized [public source repository](https://github.com/chogothigon/winterbound) is the project record; maintain PROJECT_STATUS.md, CHANGELOG.md, roadmap and decisions at every meaningful milestone.
