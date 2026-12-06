# Lockfile and packaging strategy

**Current (0.10.0-beta.1, 2026-12-06).** One source commit and one lock give both outputs: `node tools/Build-ClientExport.mjs`
(CurseForge client ZIP) and `node server/Build-Server.mjs --release` (private server bundle, no third-party JARs, see
[server/README.md](../server/README.md)). Both share the deterministic ZIP writer `tools/lib/zip.mjs`. The builder writes
`dist/WinterBound-<version>-artifacts.tsv`, one line per lock artifact and override with its client and server
targets, for comparing the pair. `node tools/Compare-CurseForgeExport.mjs <zip>` compares any modpack ZIP (including the
CurseForge app's own export) with the lock. Release records live in `docs/releases/`. The paragraphs below are the
historical alpha.4 description; the experimental builder and manifest they name were removed in Batch G.

Alpha.4 has **301 candidate client-distribution JARs**, an explicit 256-JAR experimental dedicated selection and **67 authored overrides**. Run `node server/Build-Experimental.mjs` for a source-only download/staging bundle; follow [Ubuntu instructions](../server/README.md). The Python installer resolves pinned HTTPS artifacts and verifies SHA-256; no third-party JARs, worlds or personal settings are bundled. `--stage-local` additionally copies verified installed bytes into the ignored isolated test runtime, refusing stale JARs until deliberately quarantined.

The [experimental manifest](../server/experimental-manifest.json) is not an approved release lock. [Side review](inventory/server-sides.json) records dedicated selections and nullable remote-client necessity; 60 included publisher-side labels remain unverified despite collective successful headless boot. This explicit experimental exception does not waive final release evidence. Linux/two clients, full client export, all inherited settings, native dependencies and rights still need acceptance. [Nested bytes](inventory/nested-libraries.json) preserve 127 embedded copies, not 127 additional distributable top-level mods.

`tools/Install-Framework.ps1` uses the additions registry (12 additions, select `-Batch m2-winter-01` for the newest four) on an existing baseline. It is not a full client installer. The original ignored manifest/profile remains local provenance; a fresh source checkout is not a complete CurseForge client export. Final approved `mods.lock.json` remains null in `pack.json`.

**Candidate lock (2026-12-02).** `node tools/Build-ReleaseLock.mjs` writes `mods.lock.json` from the verified inventory: exact filename, version, SHA-256, size, CurseForge project and file IDs, mod IDs, install targets, side evidence, resolved dependencies, nested libraries, rights and validation per artifact, plus every override hash. It follows `docs/mods-lock.schema.json` except `status`, which stays `client-candidate` until the owner approves it; its `openIssues` list what approval must settle (12 JARs updated since their side review, 6 files only the CurseForge app may install). `--check` fails when it is out of date. `node tools/Build-ClientExport.mjs` refuses to build when the inventory, shader pack or override hashes differ from the lock. rc1: `dist/WinterBound-0.10.0-dev-rc1.zip`, SHA-256 `2c22e1ce347fd18787895a1bd3c4298d157b87adbf4341387e0e71aa40b7ec8b`.

## Required lock information

Resolve every artifact to exact bytes, filename/version, SHA-256/size, source project/file ID or licensed immutable URL, mod IDs, client/server installation targets and supporting evidence. Preserve required/optional dependency ranges, relationship types and exact resolved artifacts, including nested libraries and their hashes. Include resource/shader packs as explicit artifacts rather than hiding them in overrides. Review redistribution evidence separately from whether a download URL works.

CurseForge dependency relationship numbers in observed metadata are raw evidence and must be interpreted using the official API specification during resolver work. mods.toml dependency sides do not establish installation sides. Language providers can have no normal mod ID; generated datapack wrappers may use inline TOML tables. The initial extractor covers observed table styles and keeps raw metadata; the release resolver needs proper TOML/Maven-range handling and Forge's actual resolution behavior.

The proposed JSON schema enforces shape, not dependency satisfiability, safe extraction paths, permissions or successful runtime tests. The production builder must additionally reject path traversal/case collisions, duplicate mod IDs, missing required dependencies, wrong ranges/loaders, unresolved side reviews, missing rights evidence and incomplete required runtime checks. It must validate schemas with a pinned validator. Optional/side-specific dependencies need target-specific resolution; Minecraft/Forge and provided nested libraries are valid resolution targets.

## One source, two outputs

1. Validate a clean source revision, approved lock and authored override hashes. Record the Git commit, pack version, Java major/vendor policy, Forge installer hash and build-tool versions.
2. Resolve authorized downloads into an ignored content-addressed cache. Fetch by exact project/file ID or immutable approved URL, never latest. Verify hashes before use; fail on missing/mismatched files. API credentials stay in environment/local secret storage and never appear in manifests, reports or URLs.
3. Build in fresh ignored `.winterbound/build/<version>/<target>/` staging directories, never by copying the whole live instance. Recheck paths and file hashes, and refuse overlapping output/source directories.
4. **Client:** create a CurseForge export ZIP with newly generated WinterBound manifest.json, pinned hosted file references, modlist and `overrides/` containing only reviewed allowlisted files. Reference CurseForge mods/packs through the manifest rather than bundling their ZIPs/JARs. Non-hosted artifacts require explicit permitted delivery. Original local manifest.json is provenance only.
5. **Server:** select only server artifacts and server/common reviewed overrides, plus installation instructions/installer resolution and systemd template. No Oculus/shaders, visual-only libraries or client options unless upstream evidence specifically requires a shared library. A server-specific manifest/download plan and checksums must account for every file; unknown sides prevent approved release packaging; ADR-016 permits only an explicitly labelled experimental selection with scoped headless evidence.
6. Produce artifact lists, hashes, source provenance, changelog, migration notes and test reports for both targets. Use stable ZIP entry ordering and normalized timestamps for byte-reproducible archive builds. Export the same validated input twice and compare results.
7. Install each output in a clean isolated test destination. Test fresh CurseForge import, Linux case-sensitive extraction, Java 17 Forge startup, first world creation, two-client joins, restarts and upgrades. Do not promote builds from a successful static check alone.

## Configuration ownership and upgrades

Add authored files in their real runtime directories to Git and release-overrides.json, with hashes/targets/rights evidence. A `.gitignore` exception is needed for configs outside config/winterbound/. Avoid client personal settings, voice identity/volume caches, JEI history and player/server addresses. Package reviewed preset defaults deliberately; do not silently distribute live options.txt.

Forge server configuration is per-world; shipped defaults do not automatically migrate existing worlds. Document explicit backed-up migrations and player/quest ID mappings. Stop the server before deploying or backing up mutable world data. Preserve `world/`, UUID-keyed ledgers, quest/team data, allowlists, operators and local server settings across releases; stage new artifacts separately and retain rollback pairs of world and pack versions.

## Foundation deliverable versus next work

Milestone 1 provides deterministic inventory, validation, schema proposal and private recovery. Actual dependency resolution, downloads, schema validation and client/server packaging belong to the exact-lock milestone. No installable release is generated while all side/license decisions remain unreviewed. Never use the baseline ZIP as a distributable pack.

## Experimental client export (0.9.0-dev)

`node tools/Build-ClientExport.mjs` writes `dist/WinterBound-<version>.zip`: a CurseForge `manifest.json` referencing every JAR in `mods.current.json` by project and file id, `modlist.html`, and `overrides/` with only the client-targeted entries of `release-overrides.json` (hash-checked). Entries are sorted with fixed timestamps, so the same inputs give the same bytes.

- **Memory.** The manifest sets `minecraft.recommendedRam` from `pack.json` `recommendedRamMb` (8192). Without it CurseForge uses its own default (4 GB on a stock install), and the pack runs out of heap while loading ([export-01](testing/export-01.json)). 8 GB loads normally, but an in-session resource reload once exhausted 8 GB, so players should relaunch rather than toggle resource packs.
- **Import warning.** A local ZIP import warns that the override files "aren't on CurseForge" and offers "CurseForge Files Only". Choosing that drops the quests, scripts and configs; players must pick All Files. A pack published through CurseForge review does not show this warning.
- **Not included:** inherited configuration that was never reviewed (those mods start from their defaults) and ChristmasPack until its rights are settled.
