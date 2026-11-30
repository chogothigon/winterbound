# Requires PowerShell 7. Creates a private, complete pre-change snapshot, excluding development outputs.
[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$out = Join-Path $root '.winterbound/baselines'
New-Item -ItemType Directory -Force -Path $out | Out-Null
$stamp = [DateTime]::UtcNow.ToString('yyyyMMddTHHmmssfffZ')
$archive = Join-Path $out "$stamp.zip"
$excluded = @('.git', '.winterbound', 'tools', 'docs', 'design', 'server', '.github')
$files = @(Get-ChildItem -LiteralPath $root -Force | Where-Object Name -notin $excluded | ForEach-Object {
    if ($_.PSIsContainer) { Get-ChildItem -LiteralPath $_.FullName -Recurse -File -Force } else { $_ }
} | Sort-Object FullName)
$records = [System.Collections.Generic.List[object]]::new()
$zip = [IO.Compression.ZipFile]::Open($archive, [IO.Compression.ZipArchiveMode]::Create)
try {
    foreach ($file in $files) {
        if ($file.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw "Refusing linked file: $($file.FullName)" }
        $relative = [IO.Path]::GetRelativePath($root, $file.FullName).Replace('\','/')
        $before = (Get-FileHash -LiteralPath $file.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
        [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $file.FullName, $relative, [IO.Compression.CompressionLevel]::Fastest) | Out-Null
        $records.Add([ordered]@{ path=$relative; bytes=$file.Length; sha256=$before })
    }
} finally { $zip.Dispose() }
# Verify every archived entry, not just the ZIP container.
$zip = [IO.Compression.ZipFile]::OpenRead($archive)
try {
    foreach ($record in $records) {
        $entry = $zip.GetEntry($record.path)
        $stream = $entry.Open()
        $sha = [Security.Cryptography.SHA256]::Create()
        try { $actual = [Convert]::ToHexString($sha.ComputeHash($stream)).ToLowerInvariant() }
        finally { $sha.Dispose(); $stream.Dispose() }
        if ($actual -ne $record.sha256) { throw "Archive verification failed: $($record.path). Stop the game before retrying." }
    }
} finally { $zip.Dispose() }
$manifest = [ordered]@{
    schemaVersion=1; capturedUtc=$stamp; archive=[IO.Path]::GetFileName($archive)
    sha256=(Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash.ToLowerInvariant()
    verified=$true; excludedTopLevel=$excluded; files=$records
}
$manifest | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath (Join-Path $out "$stamp.json") -Encoding utf8NoBOM
Write-Output "Verified baseline: $archive ($($files.Count) files)"
