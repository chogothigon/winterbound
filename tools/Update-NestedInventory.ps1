[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$inventory = Get-Content -LiteralPath (Join-Path $root 'mods.current.json') -Raw | ConvertFrom-Json
$rows = [Collections.Generic.List[object]]::new()
function Inspect-Nested($zip, $owner, $chain, $depth) {
    if ($depth -gt 8) { throw 'Unexpected nesting depth.' }
    $metadata = $zip.GetEntry('META-INF/jarjar/metadata.json')
    if (!$metadata) { return }
    $reader = [IO.StreamReader]::new($metadata.Open())
    try { $data = $reader.ReadToEnd() | ConvertFrom-Json } finally { $reader.Dispose() }
    foreach ($jar in ($data.jars | Sort-Object path)) {
        $entry = $zip.GetEntry($jar.path)
        if (!$entry) { throw "Nested dependency missing: $owner/$($jar.path)" }
        $buffer = [IO.MemoryStream]::new()
        $stream = $entry.Open()
        try { $stream.CopyTo($buffer) } finally { $stream.Dispose() }
        try {
            $buffer.Position = 0
            $pin = (Get-FileHash -InputStream $buffer -Algorithm SHA256).Hash.ToLowerInvariant()
            $rows.Add([ordered]@{
                owner=$owner; container=$chain; path=$jar.path; bytes=$entry.Length; sha256=$pin
                group=$jar.identifier.group; artifact=$jar.identifier.artifact
                requiredRange=$jar.version.range; providedVersion=$jar.version.artifactVersion
                delivery='embedded in pinned parent JAR; no separate redistribution'
            })
            $buffer.Position = 0
            $child = [IO.Compression.ZipArchive]::new($buffer, [IO.Compression.ZipArchiveMode]::Read, $true)
            try { Inspect-Nested $child $owner ($chain + '!/' + $jar.path) ($depth+1) } finally { $child.Dispose() }
        } finally { $buffer.Dispose() }
    }
}
foreach ($mod in $inventory.mods) {
    $zip = [IO.Compression.ZipFile]::OpenRead((Join-Path (Join-Path $root 'mods') $mod.filename))
    try { Inspect-Nested $zip $mod.filename $mod.filename 0 } finally { $zip.Dispose() }
}
[ordered]@{
    schemaVersion=1
    note='Exact embedded bytes and declared Maven ranges. Forge chooses compatible duplicate providers at launch; actual headless resolution is recorded separately, not inferred from this table.'
    libraries=@($rows)
} | ConvertTo-Json -Depth 12 | Set-Content -LiteralPath (Join-Path $root 'docs/inventory/nested-libraries.json') -Encoding utf8NoBOM
Write-Output "Pinned $($rows.Count) embedded libraries across $($inventory.mods.Count) top-level artifacts."
