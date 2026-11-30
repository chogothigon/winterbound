# Narrow one-time cleanup; never guesses from filename globs.
[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$root = [IO.Path]::GetFullPath((Split-Path $PSScriptRoot -Parent))
if (Get-Process -Name java,javaw -ErrorAction SilentlyContinue) { throw 'Close Minecraft/Java before cleanup.' }
$baselineFile = Get-ChildItem -LiteralPath (Join-Path $root '.winterbound/baselines') -Filter '*.json' | Sort-Object Name | Select-Object -Last 1
if (!$baselineFile) { throw 'Create a verified baseline first.' }
$baseline = Get-Content -LiteralPath $baselineFile.FullName -Raw | ConvertFrom-Json
$archive = Join-Path $baselineFile.DirectoryName $baseline.archive
if (!$baseline.verified -or (Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash.ToLowerInvariant() -ne $baseline.sha256) { throw 'Baseline container verification failed.' }
$targets = @(
    @{path='config/fancymenu/customization/title_screen_layout.txt';reason='Inherited sponsor menu; vanilla title screen is the temporary fallback.'},
    @{path='shaderpacks/Outdated ComplementaryReimagined_r5.6.1 + EP_1.7.4';reason='Explicitly marked outdated generated shader copy; not selected by Oculus.'},
    @{path='shaderpacks/Outdated ComplementaryUnbound_r5.6.1 + EP_1.7.4';reason='Explicitly marked outdated generated shader copy; not selected by Oculus.'}
)
$prefix = $root + [IO.Path]::DirectorySeparatorChar
$quarantine = Join-Path $root '.winterbound/quarantine/foundation'
$records = [System.Collections.Generic.List[object]]::new()
# Check ALL source and destination paths and hashes before moving ANY target.
foreach ($target in $targets) {
    $source = [IO.Path]::GetFullPath((Join-Path $root $target.path))
    $destination = [IO.Path]::GetFullPath((Join-Path $quarantine $target.path))
    if (!$source.StartsWith($prefix, [StringComparison]::OrdinalIgnoreCase) -or !$destination.StartsWith($prefix, [StringComparison]::OrdinalIgnoreCase)) { throw 'Path escapes workspace.' }
    if (Test-Path -LiteralPath $destination) { throw "Already quarantined: $($target.path)" }
    if (!(Test-Path -LiteralPath $source)) { throw "Missing cleanup target: $($target.path)" }
    $item = Get-Item -LiteralPath $source -Force
    $files = if ($item.PSIsContainer) { @(Get-ChildItem -LiteralPath $source -Recurse -File -Force) } else { @($item) }
    foreach ($file in $files) {
        $path = [IO.Path]::GetRelativePath($root,$file.FullName).Replace('\','/')
        $old = @($baseline.files | Where-Object path -eq $path)
        $hash = (Get-FileHash -LiteralPath $file.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
        if ($old.Count -ne 1 -or $old[0].sha256 -ne $hash) { throw "Not recoverable from baseline: $path" }
        $records.Add([ordered]@{path=$path;sha256=$hash;reason=$target.reason})
    }
}
foreach ($target in $targets) {
    $source = Join-Path $root $target.path
    $destination = Join-Path $quarantine $target.path
    New-Item -ItemType Directory -Force -Path (Split-Path $destination -Parent) | Out-Null
    Move-Item -LiteralPath $source -Destination $destination
}
[ordered]@{schemaVersion=1;baseline=$baseline.archive;entries=$records} | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath (Join-Path $quarantine 'record.json') -Encoding utf8NoBOM
[ordered]@{schemaVersion=1;baseline=$baseline.archive;permanentlyDeleted=@();quarantined=$targets;fileCount=$records.Count;record='.winterbound/quarantine/foundation/record.json'} | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath (Join-Path $root 'docs/inventory/cleanup.json') -Encoding utf8NoBOM
Write-Output "Quarantined $($records.Count) files across $($targets.Count) targets; nothing permanently deleted."
