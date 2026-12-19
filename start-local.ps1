$pythonPath = Join-Path $env:LOCALAPPDATA 'Programs\Python\Python313\python.exe'
$samPackages = Join-Path $env:USERPROFILE 'Documents\Codex\t\sam'
if (Get-Command sam -ErrorAction SilentlyContinue) {
    Set-Location $PSScriptRoot
    sam local start-api --port 3000
    exit $LASTEXITCODE
}
if (-not (Test-Path $pythonPath) -or -not (Test-Path $samPackages)) {
    throw 'Python or the local SAM installation was not found.'
}
Set-Location $PSScriptRoot
$env:PYTHONPATH = $samPackages
& $pythonPath -c 'from samcli.cli.main import cli; cli()' local start-api --port 3000
