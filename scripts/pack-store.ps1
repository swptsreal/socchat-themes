param(
  [switch]$ProdOnly
)

$ErrorActionPreference = "Stop"
$extRoot = Split-Path -Parent $PSScriptRoot
$manifestPath = Join-Path $extRoot "manifest.json"
$manifest = Get-Content $manifestPath -Raw -Encoding UTF8 | ConvertFrom-Json

if ($manifest.description.Length -gt 132) {
  throw "manifest.json description is $($manifest.description.Length) chars (Chrome Web Store max is 132)."
}

$version = $manifest.version
$suffix = if ($ProdOnly) { "-prod" } else { "" }
$distDir = Join-Path $extRoot "dist"
New-Item -ItemType Directory -Force -Path $distDir | Out-Null

$zipName = "socchat-theme-effects-v$version$suffix.zip"
$zipPath = Join-Path $distDir $zipName
if (Test-Path $zipPath) {
  Remove-Item $zipPath -Force
}

$stagingDir = Join-Path $env:TEMP ("socchat-ext-stage-" + [guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Force -Path $stagingDir | Out-Null

try {
  $includeFiles = @(
    "manifest.json",
    "content.js",
    "effects.js",
    "popup.html",
    "popup.css",
    "popup.js",
    "picker.html",
    "picker.js"
  )
  foreach ($file in $includeFiles) {
    Copy-Item (Join-Path $extRoot $file) (Join-Path $stagingDir $file) -Force
  }

  Copy-Item (Join-Path $extRoot "shared") (Join-Path $stagingDir "shared") -Recurse -Force
  Copy-Item (Join-Path $extRoot "icons") (Join-Path $stagingDir "icons") -Recurse -Force

  if ($ProdOnly) {
    $stageManifestPath = Join-Path $stagingDir "manifest.json"
    $m = Get-Content $stageManifestPath -Raw -Encoding UTF8 | ConvertFrom-Json
    $m.host_permissions = @("https://socchat.vn/*")
    $m.content_scripts[0].matches = @("https://socchat.vn/*")
    $json = $m | ConvertTo-Json -Depth 10
    [System.IO.File]::WriteAllText($stageManifestPath, $json, (New-Object System.Text.UTF8Encoding($false)))
  }

  # Zip with forward-slash relative paths so manifest.json sits directly at zip root
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  [System.IO.Compression.ZipFile]::CreateFromDirectory($stagingDir, $zipPath, [System.IO.Compression.CompressionLevel]::Optimal, $false)

  $sizeKB = [Math]::Round((Get-Item $zipPath).Length / 1024, 1)
  Write-Host "Built Chrome Web Store package: $zipPath ($sizeKB KB)"
} finally {
  if (Test-Path $stagingDir) {
    Remove-Item $stagingDir -Recurse -Force
  }
}
