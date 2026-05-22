@echo off
REM ============================================================
REM NIDS Dashboard — Run Script (Development Server) — Windows
REM ============================================================
REM Usage: scripts\run.bat [port]
REM Default port: 5173
REM ============================================================

setlocal

set PORT=%1
if "%PORT%"=="" set PORT=5173

cd /d "%~dp0.."

echo 🛡️  NIDS Dashboard — Development Server
echo =========================================
echo.

REM Check Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed.
    echo    Install from: https://nodejs.org/
    exit /b 1
)

for /f "tokens=*" %%v in ('node -v') do echo ✅ Node.js %%v

REM Check npm
where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ npm is not installed.
    exit /b 1
)

for /f "tokens=*" %%v in ('npm -v') do echo ✅ npm v%%v
echo.

REM Install dependencies if needed
if not exist "node_modules" (
    echo 📦 Installing dependencies...
    call npm install
    echo.
)

REM Get local IP
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /i "IPv4"') do (
    set LOCAL_IP=%%a
    goto :found_ip
)
:found_ip
set LOCAL_IP=%LOCAL_IP: =%

echo 🚀 Starting development server...
echo.
echo    Local:   http://localhost:%PORT%
echo    Network: http://%LOCAL_IP%:%PORT%
echo.
echo    Press Ctrl+C to stop
echo =========================================
echo.

call npx vite --host 0.0.0.0 --port %PORT%

endlocal
