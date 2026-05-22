@echo off
REM ============================================================
REM NIDS Dashboard — Build Script (Production) — Windows
REM ============================================================
REM Usage: scripts\build.bat
REM Output: dist\index.html
REM ============================================================

setlocal

cd /d "%~dp0.."

echo 🛡️  NIDS Dashboard — Production Build
echo =========================================
echo.

REM Check Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed.
    exit /b 1
)

for /f "tokens=*" %%v in ('node -v') do echo ✅ Node.js %%v
for /f "tokens=*" %%v in ('npm -v') do echo ✅ npm v%%v
echo.

REM Install dependencies if needed
if not exist "node_modules" (
    echo 📦 Installing dependencies...
    call npm install
    echo.
)

REM Clean previous build
if exist "dist" (
    echo 🧹 Cleaning previous build...
    rmdir /s /q dist
)

REM Build
echo 🔨 Building for production...
echo.
call npm run build

echo.
echo =========================================
if exist "dist\index.html" (
    echo ✅ Build complete!
    echo.
    echo 📄 Output: dist\index.html
    echo.
    echo To preview: npm run preview
    echo To deploy:  See DEPLOYMENT.md
) else (
    echo ❌ Build failed — dist\index.html not found
    exit /b 1
)

endlocal
