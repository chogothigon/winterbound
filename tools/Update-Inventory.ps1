[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$meta = Get-Content -LiteralPath (Join-Path $root 'minecraftinstance.json') -Raw | ConvertFrom-Json
$manifest = Get-Content -LiteralPath (Join-Path $root 'manifest.json') -Raw | ConvertFrom-Json
$additions = (Get-Content -LiteralPath (Join-Path $root 'docs/inventory/additions.json') -Raw | ConvertFrom-Json).mods
$removed = (Get-Content -LiteralPath (Join-Path $root 'docs/inventory/removals.json') -Raw | ConvertFrom-Json).mods
$curation = (Get-Content -LiteralPath (Join-Path $root 'docs/inventory/curation.json') -Raw | ConvertFrom-Json).mods
$sideReviews = (Get-Content -LiteralPath (Join-Path $root 'docs/inventory/server-sides.json') -Raw | ConvertFrom-Json).mods
$out = Join-Path $root 'docs/inventory'
New-Item -ItemType Directory -Force -Path $out | Out-Null
function Read-ZipText($zip, $path) {
    $entry = $zip.GetEntry($path)
    if (!$entry) { return $null }
    $reader = [IO.StreamReader]::new($entry.Open())
    try { return $reader.ReadToEnd() } finally { $reader.Dispose() }
}
function Match-Value($text, $key, [switch]$Inline) {
    $prefix = if ($Inline) { '(?:^|[,{])\s*' } else { '(?m)^\s*' }
    $match = [regex]::Match($text, $prefix + [regex]::Escape($key) + '\s*=\s*(?:"((?:\\.|[^"\\\r\n])*)"|''([^''\r\n]*)'')')
    if ($match.Success) { if ($match.Groups[1].Success) { return $match.Groups[1].Value } else { return $match.Groups[2].Value } }
    return $null
}
$mods = @(
    foreach ($file in (Get-ChildItem -LiteralPath (Join-Path $root 'mods') -File -Filter '*.jar' | Sort-Object Name)) {
        $matches = @($meta.installedAddons | Where-Object { $_.installedFile.fileName -eq $file.Name -or $_.fileNameOnDisk -eq $file.Name })
        if ($matches.Count -gt 1) { throw "Ambiguous CurseForge match for $($file.Name)" }
        $addon = if ($matches.Count) { $matches[0] } else { $null }
        $addition = @($additions | Where-Object filename -eq $file.Name)
        if ($addition.Count -gt 1) { throw "Ambiguous additional source: $($file.Name)" }
        $addition = if ($addition.Count) { $addition[0] } else { $null }
        $reviewed = $curation | Where-Object filename -eq $file.Name | Select-Object -First 1
        $targetReview = $sideReviews | Where-Object filename -eq $file.Name | Select-Object -First 1
        if (!$addon -and $addition) {
            $addon = [PSCustomObject]@{
                addonID=$addition.projectId; name=$addition.name; webSiteURL=$addition.sourceUrl; allowModDistribution=$null
                installedFile=[PSCustomObject]@{id=$addition.fileId;downloadUrl=$addition.downloadUrl;gameVersion=@('1.20.1','Forge');dependencies=@();hashes=@([PSCustomObject]@{type=1;value=$addition.sha1})}
            }
        }
        $zip = [IO.Compression.ZipFile]::OpenRead($file.FullName)
        try {
            $toml = Read-ZipText $zip 'META-INF/mods.toml'
            $mf = Read-ZipText $zip 'META-INF/MANIFEST.MF'
            $nested = Read-ZipText $zip 'META-INF/jarjar/metadata.json'
            $entries = @([regex]::Matches([string]$toml, '(?ms)^\s*\[\[mods\]\](.*?)(?=^\s*\[|\z)') | ForEach-Object {
                $body = $_.Groups[1].Value
                $version = Match-Value $body 'version'
                $resolved = if ($version -eq '${file.jarVersion}') {
                    $vm = [regex]::Match([string]$mf, '(?m)^Implementation-Version: (.+)')
                    if ($vm.Success) { $vm.Groups[1].Value.Trim() } else { $null }
                } else { $version }
                [ordered]@{ modId=(Match-Value $body 'modId'); displayName=(Match-Value $body 'displayName'); declaredVersion=$version; resolvedVersion=$resolved }
            })
            # Modrinth-generated lowcodefml wrappers use inline TOML tables instead.
            if (!$entries.Count -and $toml -match '(?m)^mods\s*=\s*\[') {
                $entries = @([regex]::Matches($toml, '(?m)^\s*\{\s*modId\s*=.*$') | ForEach-Object {
                    $body = $_.Value
                    $version = Match-Value $body 'version' -Inline
                    [ordered]@{modId=(Match-Value $body 'modId' -Inline);displayName=(Match-Value $body 'displayName' -Inline);declaredVersion=$version;resolvedVersion=$version}
                })
            }
            $sha1 = (Get-FileHash -LiteralPath $file.FullName -Algorithm SHA1).Hash.ToLowerInvariant()
            $sha256 = (Get-FileHash -LiteralPath $file.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
            if ($targetReview -and $targetReview.sha256 -ne $sha256) { throw "Side review targets different bytes: $($file.Name)" }
            if ($addition -and $sha256 -ne $addition.sha256) { throw "New artifact differs from reviewed download pin: $($file.Name)" }
            $expected = @($addon.installedFile.hashes | Where-Object type -eq 1 | ForEach-Object value)
            $modsEntry = [ordered]@{
                filename=$file.Name; bytes=$file.Length
                sha256=$sha256
                sha1=$sha1; metadataSha1=if ($expected.Count) { $expected[0] } else { $null }
                metadataHashMatches=if ($expected.Count) { $sha1 -eq $expected[0] } else { $null }
                mods=$entries
                additionalSource=$addition
                curseforge=if ($addon) { [ordered]@{
                    projectId=$addon.addonID; fileId=$addon.installedFile.id; name=$addon.name
                    sourceUrl=$addon.webSiteURL; downloadUrl=$addon.installedFile.downloadUrl
                    versionLabels=@($addon.installedFile.gameVersion); dependencies=@($addon.installedFile.dependencies)
                    manifestEntryPresent=(@($manifest.files | Where-Object { $_.projectID -eq $addon.addonID -and $_.fileID -eq $addon.installedFile.id }).Count -gt 0)
                    distributionFlag=$addon.allowModDistribution
                } } else { $null }
                embedded=[ordered]@{ license=(Match-Value $toml 'license'); modLoader=(Match-Value $toml 'modLoader'); loaderVersion=(Match-Value $toml 'loaderVersion'); modsToml=$toml; jarjarMetadata=$nested; languageProvider=($null -ne $zip.GetEntry('META-INF/services/net.minecraftforge.forgespi.language.IModLanguageProvider')) }
                installSide=if ($targetReview) { [ordered]@{client=$targetReview.clientDistribution;server=$targetReview.dedicatedServer;remoteClientRequired=$targetReview.remoteClientRequired;status=$targetReview.status;upstreamSideVerified=$targetReview.upstreamSideVerified;evidence=$targetReview.evidence;serverBootEvidence=$targetReview.serverBootEvidence} } elseif ($addition) { $addition.installSide } elseif ($reviewed) { [ordered]@{client=$true;server=$reviewed.installationSide.serverDistribution;status=$reviewed.installationSide.status;evidence=$reviewed.installationSide.evidence} } else { [ordered]@{ client=$null; server=$null; status='unreviewed'; evidence=@() } }
                review=[ordered]@{ status=if($addition){'candidate'}else{'inherited'}; decision=if($addition){$addition.decision}elseif($reviewed){$reviewed.decision}else{'TEST'}; redistribution=if($addition){'reference-only'}else{'unreviewed'}; runtimeTested=([bool]$addition.clientTestEvidence); runtimeScope=if($addition.clientTestEvidence){'integrated-client'}else{'none'}; testEvidence=$addition.clientTestEvidence }
            }
            $modsEntry
        } finally { $zip.Dispose() }
    }
)
$inventory = [ordered]@{
    schemaVersion=1; status='candidate-not-approved'; platform=[ordered]@{ minecraft=$meta.gameVersion; forge=$meta.baseModLoader.forgeVersion; java=17 }
    provenance='Current local JAR bytes, embedded metadata, CurseForge profile plus reviewed additions registry. mods.observed.json retains the original 301-JAR inventory. Not an approved release lock.'
    extractionLimits='Lightweight extraction of mods tables, inline mod tables and manifest versions, not a general TOML parser. Raw mods.toml and JarJar metadata retained. Language providers may have no mod IDs. Dependency ranges and nested libraries require the milestone 2 resolver.'
    mods=$mods
}
$inventory | ConvertTo-Json -Depth 30 | Set-Content -LiteralPath (Join-Path $root 'mods.current.json') -Encoding utf8NoBOM
$mods | ForEach-Object { [PSCustomObject]@{
    filename=$_.filename; modIds=($_.mods.modId -join ';'); versions=($_.mods.resolvedVersion -join ';')
    name=$_.curseforge.name; projectId=$_.curseforge.projectId; fileId=$_.curseforge.fileId
    sha256=$_.sha256; metadataHashMatches=$_.metadataHashMatches; sideReview=$_.installSide.status
} } | Export-Csv -LiteralPath (Join-Path $out 'current-mods.csv') -NoTypeInformation -Encoding utf8NoBOM
$assets = @(foreach ($folder in @('resourcepacks','shaderpacks')) {
    foreach ($file in (Get-ChildItem -LiteralPath (Join-Path $root $folder) -File | Sort-Object Name)) {
        $addon = $meta.installedAddons | Where-Object { $_.installedFile.fileName -eq $file.Name } | Select-Object -First 1
        [ordered]@{path="$folder/$($file.Name)";bytes=$file.Length;sha256=(Get-FileHash -LiteralPath $file.FullName -Algorithm SHA256).Hash.ToLowerInvariant();projectId=$addon.addonID;fileId=$addon.installedFile.id;sourceUrl=$addon.webSiteURL;redistribution='unreviewed'}
    }
})
$assets | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath (Join-Path $out 'assets.json') -Encoding utf8NoBOM
$unmatched = @($meta.installedAddons | Where-Object { $_.installedFile.fileName -like '*.jar' -and $_.installedFile.fileName -notin $mods.filename -and $_.installedFile.fileName -notin $removed.filename } | ForEach-Object { [ordered]@{name=$_.name;filename=$_.installedFile.fileName;projectId=$_.addonID;fileId=$_.installedFile.id} })
[ordered]@{jarCount=$mods.Count;addonRecords=$meta.installedAddons.Count;registeredAdditions=$additions.Count;unmatchedJars=@($mods | Where-Object { !$_.curseforge } | ForEach-Object filename);hashMismatches=@($mods | Where-Object { $_.metadataHashMatches -eq $false } | ForEach-Object filename);missingAddonJars=$unmatched} | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath (Join-Path $out 'current-reconciliation.json') -Encoding utf8NoBOM
Write-Output "Inventoried $($mods.Count) JARs and $($assets.Count) asset archives with reviewed experimental installation targets; release compatibility remains unapproved."
