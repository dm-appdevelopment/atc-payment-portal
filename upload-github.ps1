# ATC Payment Portal - GitHub Upload Helper
Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  ATC Payment Portal - GitHub Upload" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

$projectPath = "C:\Users\a\atc-payment-portal"
Set-Location $projectPath

# Check git
if (-not (Test-Path ".git")) {
    Write-Host "ERROR: Git repo nahi mila!" -ForegroundColor Red
    exit 1
}

Write-Host "Git repo ready hai." -ForegroundColor Green
Write-Host ""

# Ask for GitHub username
$username = Read-Host "Apna GitHub username daalo (jaise: agarwaltaxcon)"

if ([string]::IsNullOrWhiteSpace($username)) {
    Write-Host "Username required hai!" -ForegroundColor Red
    exit 1
}

$repoUrl = "https://github.com/$username/atc-payment-portal.git"

Write-Host ""
Write-Host "STEP 1: Pehle browser mein repo banao:" -ForegroundColor Yellow
Write-Host "  https://github.com/new" -ForegroundColor White
Write-Host ""
Write-Host "  Name: atc-payment-portal" -ForegroundColor White
Write-Host "  Public select karo" -ForegroundColor White
Write-Host "  README mat add karo - BLANK repo banao" -ForegroundColor White
Write-Host ""
Write-Host "Repo ban gaya? Enter dabao..." -ForegroundColor Yellow
Read-Host

# Remove old remote if exists
git remote remove origin 2>$null

# Add remote
git remote add origin $repoUrl
Write-Host "Remote added: $repoUrl" -ForegroundColor Green

Write-Host ""
Write-Host "STEP 2: Ab upload ho raha hai..." -ForegroundColor Yellow
Write-Host ""
Write-Host "Login popup aayega:" -ForegroundColor Cyan
Write-Host "  Username = GitHub username" -ForegroundColor White
Write-Host "  Password = Personal Access Token (GitHub password NAHI)" -ForegroundColor White
Write-Host ""
Write-Host "Token banane ke liye:" -ForegroundColor Cyan
Write-Host "  https://github.com/settings/tokens/new?scopes=repo&description=atc-portal" -ForegroundColor White
Write-Host "  'repo' tick karo -> Generate -> Token copy karo" -ForegroundColor White
Write-Host ""

git push -u origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "SUCCESS! Upload ho gaya!" -ForegroundColor Green
    Write-Host "Repo: https://github.com/$username/atc-payment-portal" -ForegroundColor Green
    Start-Process "https://github.com/$username/atc-payment-portal"
} else {
    Write-Host ""
    Write-Host "Upload fail hua. GITHUB-UPLOAD.txt file dekho help ke liye." -ForegroundColor Red
}

Write-Host ""
Read-Host "Enter dabao band karne ke liye"