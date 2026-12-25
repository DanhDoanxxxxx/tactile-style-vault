@echo off
title Tactile Style Vault - Local Dev Server
cd /d "%~dp0"
echo Khoi dong Tactile Style Vault tai http://127.0.0.1:4173 ...
start "" "http://127.0.0.1:4173/"
node scripts\dev-server.js 4173
pause
