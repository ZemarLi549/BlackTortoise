$ErrorActionPreference = "Stop"

$scriptPath = Join-Path $PSScriptRoot "start_frontend_local.ps1"

if (-not (Test-Path $scriptPath)) {
    throw "Frontend launcher not found: $scriptPath"
}

& $scriptPath -Port 8890
