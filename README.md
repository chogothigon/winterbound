# WinterBound

Community Christmas survival sandbox for 5–10 friends. Hardcore players gain depth, not greater importance.

**0.10.0-dev: The Northern Chronicle, client release candidate under acceptance.** 514 original quests in 42 chapters, the Northern Commission, six story acts from the first winter to the Northern Star, and optional professions and expeditions. Client acceptance is partial and the owner's natural playtest is still owed; dedicated-server and multiplayer testing are deferred to Batch G. [Current status](docs/PROJECT_STATUS.md), [release readiness](docs/RELEASE-READINESS.md) and [handoff](docs/HANDOFF.md) are authoritative. Active branch: `claude/project-thread-nhqvuo`; `main` intentionally stays at alpha.4. Clone with `git clone --branch claude/project-thread-nhqvuo https://github.com/chogothigon/winterbound.git`.

Platform: **Minecraft 1.20.1 / Forge 47.4.6 / Java 17**. **289 active JARs** ([current inventory](mods.current.json)); [mods.lock.json](mods.lock.json) is the exact client release-candidate lock (not yet approved; `pack.json` `releaseLock` stays null until the owner approves). The [original inventory](mods.observed.json) preserves the inherited 301.

- [Winter checkpoint and prepared demo](docs/M2-WINTER-CHECKPOINT.md), [server evidence](docs/testing/server-01.json), [generated-world samples](docs/testing/worldgen-01.json).
- [Experimental Ubuntu LXC/server setup](server/README.md); exact download plan and authored overrides, no third-party JAR redistribution.
- [Design](design/SPECIFICATION.md), [current brief](design/LONGEST-NIGHT-BRIEF.md), [roadmap](docs/ROADMAP.md), [decisions](docs/DECISIONS.md), [compatibility](docs/COMPATIBILITY.md), [research](docs/RESEARCH.md).
- [Original questbook style proposal](docs/QUESTBOOK-STYLE.md), [next gameplay batch](docs/NEXT-GAMEPLAY-BATCH.md), [independent progression prototype](docs/PROGRESSION-PROTOTYPE.md).
- [Testing](docs/TESTING.md), [validation](docs/VALIDATION.md), [packaging](docs/PACKAGING.md), [recovery](docs/RECOVERY.md), [instructions](AGENTS.md).

Run source checks with Node.js 22+: `node tools/validate.mjs`; local instance checks: `node tools/validate.mjs --instance`. Framework changes also run `node tools/Test-Progression.mjs`, `node tools/Test-Questbook.mjs` and `node tools/Test-LongestNight.mjs`. Use `node tools/Update-Inventory.mjs` to intentionally refresh byte inventories and review its diff. Static checks are not game launches. Dedicated/headless/multiplayer runtime and routine server-package rebuilds are deferred until feature completion (ADR-017); existing server tools/evidence are historical.

Launch the existing WinterBound profile through CurseForge. Chronicles is a scaffold, current worlds are disposable, and routine fresh full backups are waived. Confectionery remains the main festive food automation path; optional slicing/train demos are deferred. The winter pass is limited to the recorded lowland fixture; extended climate, food, travel and multiplayer balance remain open.

Git contains authored source/configuration and sanitized inventories/reports. Worlds, raw logs, launcher/authentication data, personal settings, recovery archives, third-party JARs/assets and inherited quest prose remain local. A fresh clone is not yet an independently installable client export. The authorized [public source repository](https://github.com/chogothigon/winterbound) is the project record; maintain PROJECT_STATUS.md, CHANGELOG.md, roadmap and decisions at every meaningful milestone.
