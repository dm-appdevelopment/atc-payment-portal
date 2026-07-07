@echo off
title Push ATC Portal to GitHub
echo ============================================
echo   ATC Payment Portal - GitHub Upload
echo ============================================
echo.

where gh >nul 2>&1
if %errorlevel% neq 0 (
    echo GitHub CLI not found. Install from: https://cli.github.com
    pause
    exit /b 1
)

gh auth status >nul 2>&1
if %errorlevel% neq 0 (
    echo Step 1: Login to GitHub...
    echo Browser khulega - login karo aur authorize karo.
    echo.
    gh auth login -w -p https
    echo.
)

echo Step 2: Creating GitHub repository...
gh repo create atc-payment-portal --public --source=. --remote=origin --push --description "ATC Payment Collection Portal - Agarwal Taxcon Pvt. Ltd."

if %errorlevel% equ 0 (
    echo.
    echo SUCCESS! Repo GitHub par upload ho gaya.
    echo.
    gh repo view --web
) else (
    echo.
    echo Agar repo pehle se hai, ye command chalao:
    echo   git remote add origin https://github.com/YOUR_USERNAME/atc-payment-portal.git
    echo   git push -u origin main
)

echo.
pause