# WinterBound

Community Christmas survival sandbox for 5–10 friends. Hardcore players gain depth, not greater importance.

**0.6.0-dev: The Longest Night, experimental content candidate.** 310 original quests in 20 chapters, registered Star Ward and useful support stations, five-to-seven-wave event, persistent checkpoint recovery and bounded keepsakes. Client evidence is partial; full Story victory and safety acceptance remain open. [Current status](docs/PROJECT_STATUS.md) and [handoff](docs/HANDOFF.md) are authoritative. Active branch: `claude/project-thread-nhqvuo`; main intentionally stays alpha.4.

Platform: **Minecraft 1.20.1 / Forge 47.4.6 / Java 17**. **311 active JARs**, including 23 pinned additions and 13 recorded original removals. [Current inventory](mods.current.json) is a candidate, not an approved release lock; [original inventory](mods.observed.json) preserves the original 301.

- [Winter checkpoint and prepared demo](docs/M2-WINTER-CHECKPOINT.md), [server evidence](docs/testing/server-01.json), [generated-world samples](docs/testing/worldgen-01.json).
- [Experimental Ubuntu LXC/server setup](server/README.md); exact download plan and authored overrides, no third-party JAR redistribution.
- [Design](design/SPECIFICATION.md), [current brief](design/LONGEST-NIGHT-BRIEF.md), [roadmap](docs/ROADMAP.md), [decisions](docs/DECISIONS.md), [compatibility](docs/COMPATIBILITY.md), [research](docs/RESEARCH.md).
- [Original questbook style proposal](docs/QUESTBOOK-STYLE.md), [next gameplay batch](docs/NEXT-GAMEPLAY-BATCH.md), [independent progression prototype](docs/PROGRESSION-PROTOTYPE.md).
- [Testing](docs/TESTING.md), [validation](docs/VALIDATION.md), [packaging](docs/PACKAGING.md), [recovery](docs/RECOVERY.md), [instructions](AGENTS.md).

Run source checks with Node.js 22+: `node tools/validate.mjs`; local instance checks: `node tools/validate.mjs --instance`. Framework changes also run `node tools/Test-Progression.mjs`, `node tools/Test-Questbook.mjs` and `node tools/Test-LongestNight.mjs`. Use `node tools/Update-Inventory.mjs` to intentionally refresh byte inventories and review its diff. Static checks are not game launches. Dedicated/headless/multiplayer runtime and routine server-package rebuilds are deferred until feature completion (ADR-017); existing server tools/evidence are historical.

Launch the existing WinterBound profile through CurseForge. Chronicles is a scaffold, current worlds are disposable, and routine fresh full backups are waived. Confectionery remains the main festive food automation path; optional slicing/train demos are deferred. The winter pass is limited to the recorded lowland fixture; extended climate, food, travel and multiplayer balance remain open.

Git contains authored source/configuration and sanitized inventories/reports. Worlds, raw logs, launcher/authentication data, personal settings, recovery archives, third-party JARs/assets and inherited quest prose remain local. A fresh clone is not yet an independently installable client export. The authorized [public source repository](https://github.com/chogothigon/winterbound) is the project record; maintain PROJECT_STATUS.md, CHANGELOG.md, roadmap and decisions at every meaningful milestone.
