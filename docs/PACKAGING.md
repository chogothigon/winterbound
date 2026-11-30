# Lockfile and packaging strategy

Milestone 2 alpha.3 checkpoint: `mods.current.json` pins 303 candidate JARs (301 originals + eight additions - six quarantined), using the original profile plus `docs/inventory/additions.json` and the removal ledger. `tools/Install-Framework.ps1` reproduces the eight additions; `-Batch m2-engineering-01` selects only the latest four and `-Install` adds missing verified files to an existing baseline. It refuses conflicting bytes. `release-overrides.json` includes 26 authored files: three scripts, one test quest and 22 recipe data repairs/disable wrappers. This is a practical batch reproduction step, not a complete CurseForge export/server build. The approved release lock and full packaging remain pending the runtime/curation gates. Never bundle the private recovery ZIP or third-party downloads.

Status: proposed; not a release implementation. `pack.json` names the authored project without modifying CurseForge's machine-specific profile. `mods.observed.json` inventories inherited files. `docs/mods-lock.schema.json` defines the proposed approved `mods.lock.json`; the observation inventory deliberately does not satisfy it. `release-overrides.json` is the explicit reviewed authored-file allowlist; it does not yet cover all inherited settings.

## Required lock information

Resolve every artifact to exact bytes, filename/version, SHA-256/size, source project/file ID or licensed immutable URL, mod IDs, client/server installation targets and supporting evidence. Preserve required/optional dependency ranges, relationship types and exact resolved artifacts, including nested libraries and their hashes. Include resource/shader packs as explicit artifacts rather than hiding them in overrides. Review redistribution evidence separately from whether a download URL works.

CurseForge dependency relationship numbers in observed metadata are raw evidence and must be interpreted using the official API specification during resolver work. mods.toml dependency sides do not establish installation sides. Language providers can have no normal mod ID; generated datapack wrappers may use inline TOML tables. The initial extractor covers observed table styles and keeps raw metadata; the release resolver needs proper TOML/Maven-range handling and Forge's actual resolution behavior.

The proposed JSON schema enforces shape, not dependency satisfiability, safe extraction paths, permissions or successful runtime tests. The production builder must additionally reject path traversal/case collisions, duplicate mod IDs, missing required dependencies, wrong ranges/loaders, unresolved side reviews, missing rights evidence and incomplete required runtime checks. It must validate schemas with a pinned validator. Optional/side-specific dependencies need target-specific resolution; Minecraft/Forge and provided nested libraries are valid resolution targets.

## One source, two outputs

1. Validate a clean source revision, approved lock and authored override hashes. Record the Git commit, pack version, Java major/vendor policy, Forge installer hash and build-tool versions.
2. Resolve authorized downloads into an ignored content-addressed cache. Fetch by exact project/file ID or immutable approved URL, never latest. Verify hashes before use; fail on missing/mismatched files. API credentials stay in environment/local secret storage and never appear in manifests, reports or URLs.
3. Build in fresh ignored `.winterbound/build/<version>/<target>/` staging directories, never by copying the whole live instance. Recheck paths and file hashes, and refuse overlapping output/source directories.
4. **Client:** create a CurseForge export ZIP with newly generated WinterBound manifest.json, pinned hosted file references, modlist and `overrides/` containing only reviewed allowlisted files. Reference CurseForge mods/packs through the manifest rather than bundling their ZIPs/JARs. Non-hosted artifacts require explicit permitted delivery. Original local manifest.json is provenance only.
5. **Server:** select only server artifacts and server/common reviewed overrides, plus installation instructions/installer resolution and systemd template. No Oculus/shaders, visual-only libraries or client options unless upstream evidence specifically requires a shared library. A server-specific manifest/download plan and checksums must account for every file; unknown sides fail packaging.
6. Produce artifact lists, hashes, source provenance, changelog, migration notes and test reports for both targets. Use stable ZIP entry ordering and normalized timestamps for byte-reproducible archive builds. Export the same validated input twice and compare results.
7. Install each output in a clean isolated test destination. Test fresh CurseForge import, Linux case-sensitive extraction, Java 17 Forge startup, first world creation, two-client joins, restarts and upgrades. Do not promote builds from a successful static check alone.

## Configuration ownership and upgrades

Add authored files in their real runtime directories to Git and release-overrides.json, with hashes/targets/rights evidence. A `.gitignore` exception is needed for configs outside config/winterbound/. Avoid client personal settings, voice identity/volume caches, JEI history and player/server addresses. Package reviewed preset defaults deliberately; do not silently distribute live options.txt.

Forge server configuration is per-world; shipped defaults do not automatically migrate existing worlds. Document explicit backed-up migrations and player/quest ID mappings. Stop the server before deploying or backing up mutable world data. Preserve `world/`, UUID-keyed ledgers, quest/team data, allowlists, operators and local server settings across releases; stage new artifacts separately and retain rollback pairs of world and pack versions.

## Foundation deliverable versus next work

Milestone 1 provides deterministic inventory, validation, schema proposal and private recovery. Actual dependency resolution, downloads, schema validation and client/server packaging belong to the exact-lock milestone. No installable release is generated while all side/license decisions remain unreviewed. Never use the baseline ZIP as a distributable pack.
