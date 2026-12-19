@echo off
cd /d "%~dp0"
set "FOG_PYTHON=%LOCALAPPDATA%\Programs\Python\Python313\python.exe"
set "PYTHONPATH=%USERPROFILE%\Documents\Codex\t\sam"
set "SAM_CLI_TELEMETRY=0"
if not exist "%FOG_PYTHON%" (
  echo Python was not found at %FOG_PYTHON%
  pause
  exit /b 1
)
start "Fog Mode web" "%FOG_PYTHON%" -m http.server 8080 -d web
start "" http://127.0.0.1:8080
echo Starting the SAM API. Keep this window open.
"%FOG_PYTHON%" -c "from samcli.cli.main import cli; cli()" local start-api --port 3000
if errorlevel 1 (
  echo SAM could not start. Starting the development server instead.
  echo The development server does not run inside SAM.
  "%FOG_PYTHON%" dev_server.py
  pause
)
exit /b
pause
