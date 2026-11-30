# Reproduce reviewed additions on an existing baseline; never bundle third-party JARs.
[CmdletBinding()]
param([switch]$Install, [string]$Batch)
$ErrorActionPreference = 'Stop'
$root = [IO.Path]::GetFullPath((Split-Path $PSScriptRoot -Parent))
$registry = Get-Content -LiteralPath (Join-Path $root 'docs/inventory/additions.json') -Raw | ConvertFrom-Json
$selected = @($registry.mods | Where-Object { !$Batch -or $_.batch -eq $Batch })
if (!$selected.Count) { throw "No additions recorded for batch: $Batch" }
if ($Install -and (Get-Process java,javaw -ErrorAction SilentlyContinue)) { throw 'Close Minecraft before installing this batch.' }
$stage = Join-Path $root '.winterbound/m2/downloads'
New-Item -ItemType Directory -Force -Path $stage | Out-Null
$prepared = @(
    foreach ($mod in $selected) {
        if ([IO.Path]::GetFileName($mod.filename) -ne $mod.filename -or $mod.filename -match '[:\\/]' -or $mod.filename -notlike '*.jar') { throw 'Unsafe artifact filename.' }
        $url = [uri]$mod.downloadUrl
        if ($url.Scheme -ne 'https' -or $url.Host -notin @('cdn.modrinth.com','edge.forgecdn.net')) { throw 'Unapproved download host.' }
        $path = Join-Path $stage $mod.filename
        if (!(Test-Path -LiteralPath $path)) { Invoke-WebRequest -Uri $url -OutFile $path }
        if ((Get-FileHash -LiteralPath $path -Algorithm SHA256).Hash.ToLowerInvariant() -ne $mod.sha256) { throw "Artifact pin mismatch: $($mod.filename)" }
        if ($mod.sha512 -and (Get-FileHash -LiteralPath $path -Algorithm SHA512).Hash.ToLowerInvariant() -ne $mod.sha512) { throw "Publisher hash mismatch: $($mod.filename)" }
        $destination = [IO.Path]::GetFullPath((Join-Path (Join-Path $root 'mods') $mod.filename))
        if (!$destination.StartsWith((Join-Path $root 'mods') + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) { throw 'Install path escapes mods.' }
        if ((Test-Path -LiteralPath $destination) -and (Get-FileHash -LiteralPath $destination -Algorithm SHA256).Hash.ToLowerInvariant() -ne $mod.sha256) { throw "Refusing to overwrite different installed bytes: $($mod.filename)" }
        [PSCustomObject]@{source=$path;destination=$destination;filename=$mod.filename}
    }
)
# Finish all verification before adding any missing files; never remove or overwrite a different JAR.
if ($Install) {
    if (Get-Process java,javaw -ErrorAction SilentlyContinue) { throw 'Minecraft started during preflight; installation cancelled.' }
    foreach ($mod in $prepared) {
        if (!(Test-Path -LiteralPath $mod.destination)) { Copy-Item -LiteralPath $mod.source -Destination $mod.destination }
    }
}
Write-Output "Verified $($prepared.Count) pinned additions. Install requested: $Install. Run the checkpoint runtime tests before further gameplay changes."
