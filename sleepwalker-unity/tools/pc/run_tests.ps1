# Runs every Unity test in batch mode and prints the totals. Exit code 1 if anything failed.
# Usage (from sleepwalker-unity): powershell -File tools/pc/run_tests.ps1
$ErrorActionPreference = 'Continue'
$project = Resolve-Path (Join-Path $PSScriptRoot '..\..')
$out = Join-Path $project 'Logs\tests'
New-Item -ItemType Directory -Force $out | Out-Null
$failed = 0
foreach ($mode in 'EditMode', 'PlayMode') {
    $xml = Join-Path $out "$mode.xml"
    Remove-Item $xml -ErrorAction SilentlyContinue
    unity test $project --mode $mode --output $xml -- -logFile (Join-Path $out "$mode.log") *>$null
    if (-not (Test-Path $xml)) { Write-Host "${mode}: no results (compile error? see Logs/tests/${mode}.log)"; $failed++; continue }
    [xml]$x = Get-Content $xml
    $r = $x.'test-run'
    Write-Host ("{0}: {1}/{2} passed" -f $mode, $r.passed, $r.total)
    foreach ($t in $x.SelectNodes("//test-case[@result='Failed']")) { Write-Host "  FAILED $($t.fullname)"; $failed++ }
}
if ($failed) { exit 1 }
