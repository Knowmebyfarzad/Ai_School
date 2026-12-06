param([switch]$RunInstallSmokeTest)

$ErrorActionPreference = "Stop"
$kit = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$manifest = Join-Path $kit "SHA256_MANIFEST.txt"
if (-not (Test-Path -LiteralPath $manifest)) { throw "Missing $manifest; run generate-sha256.ps1 first." }

$failures = 0
Get-Content -LiteralPath $manifest | Where-Object { $_ -and -not $_.StartsWith("#") } | ForEach-Object {
  $parts = $_ -split "  ", 2
  $path = Join-Path $kit $parts[1]
  if (-not (Test-Path -LiteralPath $path -PathType Leaf)) { Write-Error "Missing: $($parts[1])"; $failures++; return }
  $actual = (Get-FileHash -LiteralPath $path -Algorithm SHA256).Hash.ToLowerInvariant()
  if ($actual -ne $parts[0].ToLowerInvariant()) { Write-Error "Hash mismatch: $($parts[1])"; $failures++ }
}
if ($failures -gt 0) { throw "$failures checksum failures" }
if ($RunInstallSmokeTest) {
  & (Join-Path $PSScriptRoot "install-offline.ps1")
}
Write-Output "Offline kit verification passed."
