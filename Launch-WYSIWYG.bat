@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0Start-Calcpad.ps1" -OpenBrowser -AutoPort
if errorlevel 1 (
    echo.
    echo Calcpad could not start. See the error above.
    pause
    exit /b 1
)
