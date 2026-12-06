param(
  [switch]$IncludePreview,
  [switch]$RunChecks
)

$ErrorActionPreference = "Stop"
$kit = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$project = (Resolve-Path (Join-Path $kit "..")).Path
$cache = Join-Path $kit "npm-cache"

node --version
npm --version
Push-Location $project
try {
  npm ci --offline --cache $cache
  if ($IncludePreview) {
    Push-Location (Join-Path $project "website")
    try { npm ci --offline --cache $cache } finally { Pop-Location }
  }
  if ($RunChecks) {
    npm run typecheck
    npm test
    npm run build
  }
} finally { Pop-Location }

Write-Output "Offline installation completed from $cache"
