@echo off
setlocal
set "ROOT=%~dp0"
set "PORTFILE=%TEMP%\calcpad-%RANDOM%%RANDOM%.port"
set "CALCPAD_WEB_ROOT=%ROOT%web"
set "CALCPAD_WYSIWYG_PICKER=1"
set "CALCPAD_DETACHED=1"
set "CALCPAD_LOG_DIR=%LOCALAPPDATA%\Calcpad\logs"
set "DOTNET_CLI_TELEMETRY_OPTOUT=1"

start "" /b powershell.exe -NoProfile -ExecutionPolicy Bypass -Command ^
  "for($i=0;$i -lt 150;$i++){ if(Test-Path '%PORTFILE%'){ $u=(Get-Content '%PORTFILE%' -Raw).Trim(); if($u -match '^http://127\.0\.0\.1:\d+$'){ Start-Process ($u + '/wysiwyg.html'); exit } }; Start-Sleep -Milliseconds 200 }"

echo Calcpad is running. Close this window to stop it.
"%ROOT%server\Calcpad.Server.exe" --port-file "%PORTFILE%"
if errorlevel 1 (
    echo.
    echo Calcpad could not start. See the error above.
    pause
)
if exist "%PORTFILE%" del "%PORTFILE%"
