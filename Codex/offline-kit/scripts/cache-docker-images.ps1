param([string[]]$Images = @("node:24-alpine", "nginx:1.28-alpine"))
$ErrorActionPreference = "Stop"
$kit = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$dockerDir = Join-Path $kit "docker"
New-Item -ItemType Directory -Force -Path $dockerDir | Out-Null
foreach ($image in $Images) {
  docker pull $image
  $safe = $image.Replace(":", "_").Replace("/", "_")
  docker save $image -o (Join-Path $dockerDir "$safe.tar")
}
& (Join-Path $PSScriptRoot "generate-sha256.ps1")
