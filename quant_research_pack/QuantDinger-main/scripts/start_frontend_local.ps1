param(
    [int]$Port = 8888
)

$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$pythonExe = Join-Path $projectRoot ".conda311\python.exe"
$frontendScript = Join-Path $projectRoot "scripts\serve_frontend_proxy.py"

if (-not (Test-Path $pythonExe)) {
    throw "Python not found: $pythonExe"
}

Set-Location $projectRoot
Write-Host "Starting frontend proxy in $projectRoot on port $Port"
$env:FRONTEND_PORT = "$Port"
& $pythonExe "-u" $frontendScript
