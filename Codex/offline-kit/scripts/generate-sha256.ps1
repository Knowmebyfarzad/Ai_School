$ErrorActionPreference = "Stop"
$kit = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$output = Join-Path $kit "SHA256_MANIFEST.txt"
$lines = @("# SHA-256 manifest for offline-kit; generated $(Get-Date -Format o)")
Get-ChildItem -LiteralPath $kit -Recurse -File -Force |
  Where-Object { $_.FullName -ne $output } |
  Sort-Object FullName |
  ForEach-Object {
    $relative = $_.FullName.Substring($kit.Length + 1).Replace("\", "/")
    $lines += "{0}  {1}" -f (Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash.ToLowerInvariant(), $relative
  }
Set-Content -LiteralPath $output -Value $lines -Encoding utf8
Write-Output "Generated $output"
