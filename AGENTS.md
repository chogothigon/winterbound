# WinterBound project instructions

## Purpose and authority
This is a live Windows CurseForge instance and the WinterBound development repository. Read README.md, design/SPECIFICATION.md, docs/DECISIONS.md and docs/ROADMAP.md before major changes. The creative director's instructions take precedence. Implement authorized work; ask only when genuinely necessary. Do not use subagents unless requested by the user.

Hardcore players get more depth, not more importance. Christmas is a gameplay pillar. Preserve accessible building, food, farming, companionship and community roles alongside optional engineering, magic and combat mastery. Target 5–10 friends, 100+ optional hours, roughly 350 meaningful quests; no filler checklist generation.

## Scope and recovery
- Work only inside this instance. Never modify other profiles, the original Christmas Chronicles instance or launcher authentication. No remote push without confirmed destination and initial changes.
- Before destructive changes, create and verify a local baseline with tools/New-Baseline.ps1; read docs/RECOVERY.md. Keep worlds and personal settings private. Record quarantines with original paths and hashes.
- Keep mods/, config/, defaultconfigs/, kubejs/, resourcepacks/ and shaderpacks/ in place for CurseForge. Excluded launcher metadata is required locally; ignoring never authorizes deleting it.
- Do not run cleanup while Minecraft is running. Verify every resolved move/delete target remains inside this workspace. Prefer quarantine to permanent deletion.

## Platform, provenance and releases
- Baseline: Minecraft 1.20.1, Forge 47.4.6, Java 17. Explain compatibility reasoning in an ADR before changing these. Do not install every candidate automatically.
- mods.observed.json describes inherited bytes, not an approved lockfile. Preserve exact filenames, hashes, CurseForge project/file IDs, embedded dependencies, unresolved versions, side evidence and licenses. Dependencies' side fields are not proof of a mod's installation side. Do not infer incompatibility from filenames alone.
- Research exact Create addon compatibility against the chosen Create release. Add mods in logical batches; test an actual Java 17 dedicated server and two clients before claiming multiplayer compatibility.
- Do not redistribute third-party JARs, music, textures, quests or scripts without permission. Public repositories do not imply reusable licensing. Prefer source references and manifest-based downloads.
- Review generated diffs. Keep inventories deterministic. Pin versions; never build from floating latest downloads. Linux paths are case-sensitive.
- Run node tools/validate.mjs for source checks, and node tools/validate.mjs --instance for local byte/launcher checks. See docs/TESTING.md; static checks are not a game launch.

## Configurations and quests
- Only authored/reviewed runtime content enters Git and release-overrides.json. Explicitly add .gitignore exceptions for authored configs outside config/winterbound/. Existing inherited configs remain local and in the private baseline pending review.
- Separate KubeJS startup registration, server gameplay/recipes, client presentation, and assets/data. KubeJS is not currently installed; scaffolding is inert.
- Namespace authored content winterbound. Retain stable quest/task/reward IDs; document migrations and never regenerate IDs during routine edits.
- Research established packs before major systems; record source, license boundary, observed pattern and adopted original implementation in docs/RESEARCH.md.
- Prototype independent personal and world campaign state before expanding the questbook. One shared FTB team does not provide both. Require persistence, idempotent rewards, late join support, alternate contribution paths, repeatable-contract caps, and rollback tests.
- No bulk quest authoring during milestone 1. No claims of runtime compatibility without actual recorded tests. Every test record states exact versions, environment, result and limits.

## Operational target
Native Ubuntu LXC on Proxmox, systemd, Java 17, initially 6–8 cores and 16 GB RAM; no Docker requirement. Client/server derive from the same reviewed lock and authored overrides, with explicit installation sides. World saves, credentials, logs and generated caches never enter releases or Git.
