$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
    $projectPython = Join-Path $PSScriptRoot '.venv\Scripts\python.exe'
    if (-not (Test-Path -LiteralPath $projectPython)) {
        throw 'Environment belum tersedia. Ikuti instalasi Python 3.10-3.12 di README.md terlebih dahulu.'
    }
    & $projectPython -c "import flask, tensorflow, lime, pandas"
    if ($LASTEXITCODE -ne 0) { throw 'Python/dependensi belum siap. Ikuti petunjuk instalasi README.md.' }
    Push-Location (Join-Path $PSScriptRoot 'frontend')
    try {
        if (-not (Test-Path -LiteralPath 'node_modules')) {
            & npm.cmd ci
            if ($LASTEXITCODE -ne 0) { throw 'Instalasi frontend gagal.' }
        }
        & npm.cmd run build
        if ($LASTEXITCODE -ne 0) { throw 'Build frontend gagal.' }
    } finally { Pop-Location }
    Write-Host 'Buka http://127.0.0.1:5000. Tekan Ctrl+C untuk menghentikan server.'
    & $projectPython app.py
} finally { Pop-Location }
