param(
  [string]$Message = "Weekly Store #268 pricing & photo update"
)

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$Git = "C:\Program Files\Git\bin\git.exe"

& $Git -C $Root add .
$Status = & $Git -C $Root status --porcelain
if ([string]::IsNullOrWhiteSpace($Status)) {
  Write-Host "No local changes to deploy." -ForegroundColor Yellow
  exit 0
}

& $Git -C $Root commit -m $Message
& $Git -C $Root push origin main

Write-Host ""
Write-Host "Pushed to GitHub! Your live Galaxy S Tablet URL will update in ~15 seconds:" -ForegroundColor Green
Write-Host "  https://galaxymanstudiosdeploy.github.io/samsung-mx-268/" -ForegroundColor Cyan
