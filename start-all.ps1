# ============================================
# Otocare - Start All Services
# ============================================
# Menjalankan Backend, Web-Portal, dan Web-Admin
# secara bersamaan dalam window terpisah.
#
# Cara pakai: .\start-all.ps1
# Untuk stop:  Tutup semua window terminal yang terbuka
# ============================================

$root = $PSScriptRoot

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Starting Otocare Services...          " -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 1. Backend (port 3000)
Write-Host "[1/3] Starting Backend (API Server)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\backend'; Write-Host 'Backend API Server' -ForegroundColor Green; npm run dev"

Start-Sleep -Seconds 2

# 2. Web Portal (port 5173)
Write-Host "[2/3] Starting Web Portal (Customer/Mitra/Driver)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\web-portal'; Write-Host 'Web Portal' -ForegroundColor Green; npm run dev"

Start-Sleep -Seconds 1

# 3. Web Admin (port 5174)
Write-Host "[3/3] Starting Web Admin (Dashboard Admin)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\web-admin'; Write-Host 'Web Admin' -ForegroundColor Green; npm run dev"

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  All services started!                 " -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "  Backend API  : http://localhost:3000" -ForegroundColor White
Write-Host "  Web Portal   : http://localhost:5173" -ForegroundColor White
Write-Host "  Web Admin    : http://localhost:5174" -ForegroundColor White
Write-Host ""
Write-Host "  Tutup semua window terminal untuk stop." -ForegroundColor DarkGray
Write-Host ""
