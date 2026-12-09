# Adds a LEDGER.csv row for every file under Assets/ that has none, guessing the source from its folder.
# Only use it for files we made; anything from outside must get its real source and licence by hand.
# Run from sleepwalker-unity/:  powershell -File tools/ledger_add_missing.ps1
$root = (Resolve-Path "$PSScriptRoot\..").Path
$ledgerPath = Join-Path $root 'LEDGER.csv'
$lines = [IO.File]::ReadAllLines($ledgerPath)
$known = @{}
foreach ($l in $lines | Select-Object -Skip 1) { if ($l) { $known[($l -split '","')[0].Trim('"')] = $true } }

function Get-Source($f) {
    switch -regex ($f) {
        '^Assets/Sleepwalker/Characters/' { 'code-built in Blender by the Sleepwalker character generator (project files sleepwalker/characters/src)'; break }
        '^Assets/Sleepwalker/Textures/'   { 'painted in code by Editor/TextureForge.cs'; break }
        '^Assets/Sleepwalker/Materials/'  { 'made in code by Editor/DreamDresser.cs and NightSceneBuilder.cs'; break }
        '^Assets/Sleepwalker/(Prefabs|Scenes)/' { 'built in code by Editor/NightSceneBuilder.cs'; break }
        '^Assets/Sleepwalker/'            { 'written for Sleepwalker'; break }
        default { $null }
    }
}

$added = @(); $unknown = @()
Get-ChildItem (Join-Path $root 'Assets') -Recurse -File | Where-Object { $_.Extension -ne '.meta' } | ForEach-Object {
    $rel = $_.FullName.Substring($root.Length + 1) -replace '\\', '/'
    if ($known[$rel]) { return }
    $src = Get-Source $rel
    if (-not $src) { $unknown += $rel; return }
    $added += ('"{0}","{1}","own work","Sleepwalker project"' -f $rel, $src)
}
$keep = $lines | Where-Object { $_ -and ($_ -eq $lines[0] -or (Test-Path (Join-Path $root (($_ -split '","')[0].Trim('"'))))) }
$out = @($keep[0]) + (@($keep | Select-Object -Skip 1) + $added | Sort-Object)
[IO.File]::WriteAllLines($ledgerPath, $out, (New-Object Text.UTF8Encoding $false))
"added $($added.Count) rows, dropped $($lines.Count - $keep.Count) stale"
if ($unknown) { "NEEDS A HAND-WRITTEN ROW:"; $unknown }
