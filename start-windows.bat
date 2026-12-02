@echo off
cd /d "%~dp0"
title Storm Island Royale server
where node >nul 2>nul || (echo Node.js is not installed. Get it from https://nodejs.org & pause & exit /b)
node server.js
pause
