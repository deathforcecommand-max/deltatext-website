@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Please install Node.js 22 or newer from https://nodejs.org/
  echo Then double-click this file again.
  pause
  exit /b 1
)
echo Starting your local DeltaText website.
echo Open http://127.0.0.1:4173/ after the Local message appears.
echo Press Ctrl+C to stop the preview.
echo.
node scripts/serve.mjs
if errorlevel 1 pause
