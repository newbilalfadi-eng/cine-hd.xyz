@echo off
title CineHD Local Preview
cd /d "%~dp0"
echo Starting local server...
echo Browser open hoga. Is window ko band mat karo.
echo Stop: Ctrl+C
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0OPEN-SITE.ps1"
pause
