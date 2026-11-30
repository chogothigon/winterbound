[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$root = [IO.Path]::GetFullPath((Split-Path $PSScriptRoot -Parent))
if (Get-Process java,javaw -ErrorAction SilentlyContinue) { throw 'Close Minecraft before changing mods.' }
$curation = Get-Content -LiteralPath (Join-Path $root 'docs/inventory/curation.json') -Raw | ConvertFrom-Json
$selected = @($curation.mods | Where-Object decision -eq 'REMOVE')
$baselineFile = Get-ChildItem -LiteralPath (Join-Path $root '.winterbound/baselines') -Filter '*.json' | Sort-Object Name | Select-Object -Last 1
$baseline = Get-Content -LiteralPath $baselineFile.FullName -Raw | ConvertFrom-Json
$archive = Join-Path $baselineFile.DirectoryName $baseline.archive
if (!$baseline.verified -or (Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash.ToLowerInvariant() -ne $baseline.sha256) { throw 'Verified pre-change baseline is required.' }
$records = @(
    foreach ($mod in $selected) {
        if ($mod.requiredBy.Count) { throw "Selected mod still has required dependents: $($mod.filename)" }
        if ([IO.Path]::GetFileName($mod.filename) -ne $mod.filename -or $mod.filename -match '[:\\/]') { throw 'Unsafe mod filename.' }
        $originalPath = 'mods/' + $mod.filename
        $quarantinePath = '.winterbound/quarantine/m2-stability-01/' + $originalPath
        $source = [IO.Path]::GetFullPath((Join-Path $root $originalPath))
        $dest = [IO.Path]::GetFullPath((Join-Path $root $quarantinePath))
        $prefix = $root + [IO.Path]::DirectorySeparatorChar
        if (!$source.StartsWith($prefix,[StringComparison]::OrdinalIgnoreCase) -or !$dest.StartsWith($prefix,[StringComparison]::OrdinalIgnoreCase)) { throw 'Quarantine path escapes workspace.' }
        if (Test-Path -LiteralPath $dest) { throw "Already quarantined: $($mod.filename)" }
        $old = @($baseline.files | Where-Object path -eq $originalPath)
        if ($old.Count -ne 1 -or $old[0].sha256 -ne $mod.sha256 -or (Get-FileHash -LiteralPath $source -Algorithm SHA256).Hash.ToLowerInvariant() -ne $mod.sha256) { throw "Baseline/current hash mismatch: $($mod.filename)" }
        [ordered]@{filename=$mod.filename;modIds=$mod.modIds;versions=$mod.versions;sha256=$mod.sha256;originalPath=$originalPath;quarantinePath=$quarantinePath;reason=$mod.reason;baseline=$baseline.archive;decision='REMOVE';runtimeResult='pending'}
    }
)
# Verify every path/hash/dependency before moving any file; never permanently delete content.
foreach ($record in $records) {
    $dest = Join-Path $root $record.quarantinePath
    New-Item -ItemType Directory -Force -Path (Split-Path $dest -Parent) | Out-Null
    Move-Item -LiteralPath (Join-Path $root $record.originalPath) -Destination $dest
}
[ordered]@{schemaVersion=1;batch='m2-stability-01';baseline=$baseline.archive;status='applied-runtime-pending';mods=$records} | ConvertTo-Json -Depth 12 | Set-Content -LiteralPath (Join-Path $root 'docs/inventory/removals.json') -Encoding utf8NoBOM
Write-Output "Quarantined $($records.Count) curated JARs; no permanent deletion."
