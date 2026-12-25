@echo off
rem Hariiro installer: double-click for the window. With options (see Install-Hariiro.ps1) it runs in the console.
if not exist "%~dp0Install-Hariiro.ps1" goto extract
if not "%~1"=="" goto console
if not exist "%~dp0Install-Hariiro-Window.ps1" goto console
start "" powershell -NoProfile -ExecutionPolicy Bypass -STA -WindowStyle Hidden -File "%~dp0Install-Hariiro-Window.ps1"
exit /b 0

:console
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0Install-Hariiro.ps1" %*
pause
exit /b

:extract
echo Please extract the whole ZIP first, then start Install-Hariiro.cmd from the extracted folder.
pause
exit /b 1
