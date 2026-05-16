$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$backendLauncher = Join-Path $PSScriptRoot "start_backend_local.ps1"
$frontendLauncher = Join-Path $PSScriptRoot "start_frontend_local.ps1"

if (-not (Test-Path $backendLauncher)) {
    throw "Backend launcher not found: $backendLauncher"
}

if (-not (Test-Path $frontendLauncher)) {
    throw "Frontend launcher not found: $frontendLauncher"
}

Write-Host "Launching backend window..."
Start-Process -FilePath "powershell.exe" `
    -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-File", $backendLauncher `
    -WorkingDirectory $projectRoot

Start-Sleep -Seconds 3

Write-Host "Launching frontend window..."
Start-Process -FilePath "powershell.exe" `
    -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-File", $frontendLauncher `
    -WorkingDirectory $projectRoot

Start-Sleep -Seconds 5

Write-Host "Opening browser..."
Start-Process "http://127.0.0.1:8888/"
