$kit = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$files = Get-ChildItem -LiteralPath $kit -Recurse -File -Force | Where-Object { $_.Name -ne "SHA256_MANIFEST.txt" }
$sum = ($files | Measure-Object Length -Sum).Sum
[pscustomobject]@{ Files = $files.Count; Bytes = $sum; MB = [math]::Round($sum / 1MB, 2); GB = [math]::Round($sum / 1GB, 3) }
