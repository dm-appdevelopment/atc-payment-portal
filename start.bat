@echo off
title ATC Payment Portal
echo Starting ATC Payment Collection Portal...
echo.

start "ATC Backend" cmd /k "cd /d %~dp0backend && npm run dev"
timeout /t 2 /nobreak >nul
start "ATC Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:5173
echo.
echo Demo Login: admin@agarwaltaxcon.com / admin123
echo.
pause