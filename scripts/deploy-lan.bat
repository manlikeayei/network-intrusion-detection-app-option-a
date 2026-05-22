@echo off
REM ============================================================
REM NIDS Dashboard — LAN Deployment Script — Windows
REM ============================================================
REM Usage: scripts\deploy-lan.bat [port]
REM Default port: 8080
REM ============================================================

setlocal

set PORT=%1
if "%PORT%"=="" set PORT=8080

cd /d "%~dp0.."

echo 🛡️  NIDS Dashboard — LAN Deployment
echo =========================================
echo.

REM Check Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed.
    exit /b 1
)

for /f "tokens=*" %%v in ('node -v') do echo ✅ Node.js %%v
echo.

REM Install dependencies
if not exist "node_modules" (
    echo 📦 Installing dependencies...
    call npm install
    echo.
)

REM Build
echo 🔨 Building for production...
call npm run build
echo.

REM Get local IP
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /i "IPv4"') do (
    set LOCAL_IP=%%a
    goto :found_ip
)
:found_ip
set LOCAL_IP=%LOCAL_IP: =%

echo =========================================
echo 🌐 NIDS Dashboard is LIVE on your network!
echo.
echo    📍 Local:   http://localhost:%PORT%
echo    📍 Network: http://%LOCAL_IP%:%PORT%
echo.
echo    Share the Network URL with devices on
echo    your local network to access the app.
echo.
echo    Press Ctrl+C to stop the server
echo =========================================
echo.

REM Try Python first, then npx serve
where python >nul 2>nul
if %errorlevel% equ 0 (
    echo 🐍 Using Python HTTP server...
    cd dist
    python -m http.server %PORT% --bind 0.0.0.0
    goto :done
)

echo 📦 Using npx serve...
call npx serve dist -l tcp://0.0.0.0:%PORT% -s

:done
endlocal
