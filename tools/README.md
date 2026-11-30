# Development tools

PowerShell scripts require PowerShell 7. Node validator requires Node 22+ and Git; no npm install or third-party packages are needed.

| Tool | Purpose |
|---|---|
| New-Baseline.ps1 | Private runtime snapshot and full ZIP-entry SHA-256 verification |
| Update-Inventory.ps1 | Deterministic JAR/artifact inventory from actual bytes, embedded metadata and local CurseForge records |
| Invoke-FoundationCleanup.ps1 | One-time exact-path quarantine, verifying baseline hashes before moving anything |
| validate.mjs | Source/Git hygiene checks; add --instance for launcher, hashes and original-file preservation |

No tool downloads mods, publishes content, modifies other instances or generates the full questbook. Review inventory diffs before committing. See docs/RECOVERY.md for restoration. The baseline script excludes authored development directories; preserve those through Git, and use the private archive for original runtime content.
