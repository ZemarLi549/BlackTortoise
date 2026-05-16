$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$pythonExe = Join-Path $projectRoot ".conda311\python.exe"
$backendDir = Join-Path $projectRoot "backend_api_python"

if (-not (Test-Path $pythonExe)) {
    throw "Python not found: $pythonExe"
}

Set-Location $backendDir
Write-Host "Starting backend in $backendDir"
& $pythonExe "run.py"
