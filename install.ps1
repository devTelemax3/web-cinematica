# Instala (o actualiza) la skill web-cinematica en Windows: %USERPROFILE%\.claude\skills\web-cinematica
#   powershell -ExecutionPolicy Bypass -File install.ps1
$ErrorActionPreference = 'Stop'
$Repo = if ($env:WEB_CINEMATICA_REPO) { $env:WEB_CINEMATICA_REPO } else { 'https://github.com/devTelemax3/web-cinematica.git' }
$Dest = Join-Path $HOME '.claude\skills\web-cinematica'
$Src  = $PSScriptRoot

New-Item -ItemType Directory -Force -Path (Split-Path $Dest) | Out-Null

if (Test-Path (Join-Path $Dest '.git')) {
  Write-Host "-> Actualizando $Dest"
  git -C $Dest pull --ff-only
} elseif ($Src -and (Test-Path (Join-Path $Src 'SKILL.md')) -and ($Src -ne $Dest)) {
  if (Test-Path $Dest) { Remove-Item -Recurse -Force $Dest }
  if (Test-Path (Join-Path $Src '.git')) {
    Write-Host "-> Clonando desde la copia local $Src"
    git clone --quiet $Src $Dest
    $origin = git -C $Src remote get-url origin 2>$null
    if (-not $origin) { $origin = $Repo }
    git -C $Dest remote set-url origin $origin
  } else {
    Write-Host "-> Copiando $Src a $Dest"
    Copy-Item -Recurse $Src $Dest
  }
} else {
  Write-Host "-> Clonando $Repo"
  git clone --quiet $Repo $Dest
}

Write-Host ""
Write-Host "OK: skill instalada en $Dest"
Write-Host "Dependencias opcionales: Node 18+, ffmpeg (winget install ffmpeg), Playwright (npm i -g playwright; npx playwright install chromium)"
Write-Host "Usala en Claude Code con /web-cinematica"
