# Private recovery and quarantine

**Current policy, 2026-11-30:** the user confirmed there are no important worlds or saved progress. All current worlds are disposable. Chronicles is only a starting scaffold; save compatibility and repeated full ZIP snapshots must not obstruct redesign. Reuse the existing archives as historical recovery/reference; do not create another full baseline for routine batches. Keep ordinary source commits and accurate artifact records. When valuable worlds or a persistent server exist, establish backups appropriate to those assets before migrations. Do not delete existing archives merely because routine snapshots are waived. The procedures below remain available when recovery is actually needed.

The original baseline is `.winterbound/baselines/20261130T191530612Z.zip` and adjacent `.json`. It contains 5,650 original files, including mods, configs, saves, personal settings and CurseForge metadata. Every archive entry was read back and SHA-256 checked. The JSON records each original relative path/size/hash plus the ZIP container hash. Keep these private and out of source releases.

Quarantine contains 1,027 files under `.winterbound/quarantine/foundation/`, preserving original relative paths. Its record.json lists per-file hashes/reasons; the public cleanup summary is docs/inventory/cleanup.json. No permanent deletions were performed.

## Restore a quarantined component

Close Minecraft and CurseForge before restoration. Find the original path in record.json; verify the quarantined bytes against its SHA-256. If the destination now exists, preserve it separately and compare changes before replacing it. Copy the selected file/directory from the quarantine tree to the same relative location in this instance. Keep the recovery copy intact. Restoring the old menu also restores its sponsor link; restoring obsolete shaders is optional.

## Restore original content from the ZIP

Verify the ZIP with Get-FileHash against its JSON manifest. Extract into a fresh ignored directory such as `.winterbound/restore/original/`, not directly over the working instance. Compare the extracted files with their manifest hashes and copy only the necessary components back while the game/launcher are closed. Do not overwrite newly authored tooling/docs or `.git`. Restore a world with its associated mod/config version; do not pair a pre-change world with an arbitrary newer pack.

The source commit does not contain JARs, worlds, maps, personal files or original quest narratives. Recovery of those depends on this private archive. This archive is inside the instance on the same disk, so it protects against development mistakes rather than disk loss. Do not relocate it or copy private contents outside this project without authorization.

## Create future baselines

When a baseline is useful, run `& ./tools/New-Baseline.ps1` with the game closed. It snapshots runtime entries and top-level files, excluding .git, .winterbound and development directories listed in the script. Commit authored source separately. Check the tool's verified result before relying on it. This is optional during the current disposable-world phase. `Invoke-FoundationCleanup.ps1` is a narrow one-time migration and refuses existing quarantine destinations; it is not a general cleanup command.
