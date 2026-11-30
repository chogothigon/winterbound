# WinterBound project instructions

## Purpose and authority
This is a live Windows CurseForge instance and the WinterBound development repository. Treat the repository as the authoritative source of project state; do not rely exclusively on conversation history. Read docs/PROJECT_STATUS.md, README.md, design/SPECIFICATION.md, docs/DECISIONS.md and docs/ROADMAP.md before major changes. The creative director's instructions take precedence. Implement authorized work; ask only when genuinely necessary. Do not use subagents unless requested by the user.

Hardcore players get more depth, not more importance. Christmas is a gameplay pillar. Preserve accessible building, food, farming, companionship and community roles alongside optional engineering, magic and combat mastery. Target 5–10 friends, 100+ optional hours, roughly 350 meaningful quests; no filler checklist generation.

## Project status, documentation and commits
- Maintain docs/PROJECT_STATUS.md throughout development. Update it at the end of every meaningful development milestone, including documentation or architecture milestones. Keep it self-contained so another ChatGPT conversation with repository access can review progress, give design feedback, research alternatives and prepare implementation instructions without the full Codex conversation history.
- Every milestone status update must include the current development phase and version; completed work; current mod selection and significant changes; architectural and gameplay decisions; known compatibility issues and bugs; client and server testing results; outstanding tasks and blockers; recommended next steps; and references to relevant implementation files.
- State the update date, distinguish accepted decisions from proposals and observed mods from approved selections, and distinguish passed, failed and unrun tests. Link evidence and stable file paths; never imply that static validation proves runtime compatibility. Record local-only evidence and access limitations so remote reviewers understand what the repository cannot reproduce yet.
- Maintain CHANGELOG.md, docs/ROADMAP.md and docs/DECISIONS.md alongside PROJECT_STATUS.md. Record meaningful history in the changelog, planned work and exit criteria in the roadmap, and accepted/proposed architectural decisions in the decision log. Keep their summaries consistent with the implementation and test evidence.
- Commit meaningful changes in logical batches, including the corresponding documentation updates. Run appropriate validation and review the staged diff for private/generated content before committing.
- Push reviewed source milestones to the authorized public repository https://github.com/chogothigon/winterbound. Public visibility was explicitly authorized for milestone 2. Verify the destination and review staged files for credentials, personal/runtime data and unlicensed content before every public push; follow branch protections and never force-push or overwrite unrelated work. Label commits as static-validated, runtime-tested or experimental candidates. A new or different destination requires user authorization. If publication is blocked, record the blocker and local commit instead of reporting success.

## Scope and recovery
- Work only inside this instance. Never modify other profiles, the original Christmas Chronicles instance or launcher authentication. Remote publication follows the standing milestone-push requirement above.
- Before destructive changes, create and verify a local baseline with tools/New-Baseline.ps1; read docs/RECOVERY.md. Keep worlds and personal settings private. Record quarantines with original paths and hashes.
- Keep mods/, config/, defaultconfigs/, kubejs/, resourcepacks/ and shaderpacks/ in place for CurseForge. Excluded launcher metadata is required locally; ignoring never authorizes deleting it.
- Do not run cleanup while Minecraft is running. Verify every resolved move/delete target remains inside this workspace. Prefer quarantine to permanent deletion.

## Platform, provenance and releases
- Baseline: Minecraft 1.20.1, Forge 47.4.6, Java 17. Explain compatibility reasoning in an ADR before changing these. Do not install every candidate automatically.
- mods.observed.json preserves the original 301-JAR inventory. mods.current.json describes current candidate bytes, augmented by docs/inventory/additions.json. Neither is an approved lockfile. Preserve exact filenames, hashes, source project/file IDs, embedded dependencies, unresolved versions, side evidence and licenses. Dependencies' side fields are not proof of a mod's installation side. Do not infer incompatibility from filenames alone.
- Research exact Create addon compatibility against the chosen Create release. Add mods in logical batches; test an actual Java 17 dedicated server and two clients before claiming multiplayer compatibility.
- Do not redistribute third-party JARs, music, textures, quests or scripts without permission. Public repositories do not imply reusable licensing. Prefer source references and manifest-based downloads.
- Review generated diffs. Keep inventories deterministic. Pin versions; never build from floating latest downloads. Linux paths are case-sensitive.
- Run node tools/validate.mjs for source checks, and node tools/validate.mjs --instance for local byte/launcher checks. See docs/TESTING.md; static checks are not a game launch.

## Configurations and quests
- Only authored/reviewed runtime content enters Git and release-overrides.json. Explicitly add .gitignore exceptions for authored configs outside config/winterbound/. Existing inherited configs remain local and in the private baseline pending review.
- Separate KubeJS startup registration, server gameplay/recipes, client presentation, and assets/data. The pinned KubeJS/Rhino/LootJS framework and original smoke quest passed user client tests, corroborated by clean script-load logs in docs/testing/framework-01.json. Dedicated-server behavior remains untested. The sample is not a currency or campaign entitlement.
- All 301 inherited JARs have initial decisions in docs/inventory/curation.json; KEEP/DEPENDENCY describe design intent, not release approval. Publisher side labels are metadata candidates. docs/inventory/removals.json records exact quarantined bytes and recovery paths; validate dependencies, paths and baseline before applying removals.
- Namespace authored content winterbound. Retain stable quest/task/reward IDs; document migrations and never regenerate IDs during routine edits.
- Research established packs before major systems; record source, license boundary, observed pattern and adopted original implementation in docs/RESEARCH.md.
- Prototype independent personal and world campaign state before expanding the questbook. One shared FTB team does not provide both. Require persistence, idempotent rewards, late join support, alternate contribution paths, repeatable-contract caps, and rollback tests.
- No bulk quest authoring before the progression vertical slice. Work in small testing batches; stop before dependent gameplay changes when a required manual test is outstanding. No claims of runtime compatibility without actual recorded tests. Every test record states exact versions, environment, result, observer (agent/user) and limits.

## Operational target
Native Ubuntu LXC on Proxmox, systemd, Java 17, initially 6–8 cores and 16 GB RAM; no Docker requirement. Client/server derive from the same reviewed lock and authored overrides, with explicit installation sides. World saves, credentials, logs and generated caches never enter releases or Git.
