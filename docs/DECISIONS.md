# Decision log

## ADR-001 — Live-instance repository (accepted, 2026-11-30)

Keep CurseForge's runtime layout and local metadata intact. Git tracks authored source and sanitized observations. A root allowlist plus explicit config exceptions prevents personal/runtime/generated files entering an initial commit. Inherited configs and quest narratives remain private until reviewed or replaced. Consequence: a clone is not yet playable by itself; the approved lock and reviewed overrides must close that gap in milestone 2.

## ADR-002 — Recovery before cleanup (accepted)

Use a verified full local ZIP plus per-file SHA-256 manifest outside Git, then narrow quarantine with original paths/hashes. A Git commit alone cannot recover ignored JARs, worlds or original assets. No permanent deletion in milestone 1. This is same-disk recovery, not off-machine disaster protection; external backup destination changes need authorization.

## ADR-003 — Preserve observed platform (accepted)

Retain MC 1.20.1, Forge 47.4.6, Java 17 target and Create 6.0.8 as audit anchors. Both original profile and export agree on MC/Forge, so changing them during foundation work adds avoidable compatibility work. Actual Java and Forge execution still need testing. Version changes require documented addon, runtime and world-save reasoning.

## ADR-004 — Observation separate from release approval (accepted)

mods.observed.json records installed bytes and available metadata. It is not mods.lock.json. Unknown installation sides are null/unreviewed, not guessed. Embedded dependency side means where that dependency applies, not where the owning mod can be installed. Raw dependency ranges, nested-library declarations and CF relationship records are retained for a later resolver. Never mark runtimeTested without a real test.

## ADR-005 — Personal and community state (proposed)

Use FTB Quests for individual specialization while a separate world-authoritative campaign ledger stores communal state and UUID-keyed reward entitlements. Singleton personal teams are a possible constraint; shared claims and permissions must be evaluated before adopting that constraint. Research adapters/separate progression mods before custom Java. A single global FTB party is rejected as the architecture because it conflates personal completion with shared state. No production implementation until the acceptance prototype passes.

## ADR-006 — Currency representation (deferred)

Compare KubeJS items with Lightman's Currency for ordinary trade. Physical quest tokens may be suitable for cosmetics and trade, but authoritative milestone/reward state must not depend on possession alone. Decide sources, sinks, caps, alternative delivery roles, ledger durability and exploit tests before minting currencies or repeatable contracts.

## ADR-007 — Packaging and rights (proposed)

One approved artifact lock and an explicit authored override allowlist generate client and server outputs. Client CurseForge exports reference hosted files by project/file ID; server installation resolves permitted files and verifies hashes. Do not bundle inherited packs/music/quests or JARs by default. Preserve original export/profile as local provenance, and generate new WinterBound metadata in build output. Native Linux systemd deployment is the target; no Docker layer.

## ADR-008 — Narrow branding cleanup (accepted)

Quarantine the inherited external sponsor menu layout and two explicitly obsolete generated shader folders. Expected temporary menu fallback is vanilla; verify in launcher. Retain questbook title/narrative, icons and selected shader until their replacements can be tested coherently. No large visual redesign in foundation work.

## ADR-009 — Repository state and milestone handoff (accepted, 2026-11-30)

Treat repository files as the authoritative project state across conversations. Maintain docs/PROJECT_STATUS.md as a self-contained current snapshot, updated at every meaningful development milestone with phase/version, completed work, mod selection/changes, decisions, known issues, client/server test evidence, outstanding work/blockers, next steps and implementation references. Maintain the changelog, roadmap and decision log alongside it; retain their distinct history, planning and rationale roles.

Commit meaningful work in logical batches with appropriate validation and documentation. The configured private GitHub destination is chogothigon/winterbound, default branch main; privacy was confirmed through the authenticated GitHub CLI. Standing user authorization permits routine verified milestone pushes once the remote is configured, subject to branch protections and without force-pushing. A different destination requires authorization. Record publication blockers honestly. Remote reviewers must be able to distinguish observed artifacts, approved choices, proposals, static checks and actual runtime tests without relying on chat history.
