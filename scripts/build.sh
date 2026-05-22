#!/usr/bin/env bash
# ============================================================
# NIDS Dashboard — Build Script (Production)
# ============================================================
# Usage: ./scripts/build.sh
# Output: dist/index.html
# ============================================================

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

cd "$PROJECT_DIR"

echo "🛡️  NIDS Dashboard — Production Build"
echo "========================================="
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed."
    exit 1
fi

echo "✅ Node.js $(node -v)"
echo "✅ npm v$(npm -v)"
echo ""

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    echo ""
fi

# Clean previous build
if [ -d "dist" ]; then
    echo "🧹 Cleaning previous build..."
    rm -rf dist
fi

# Build
echo "🔨 Building for production..."
echo ""
npm run build

echo ""
echo "========================================="
echo "✅ Build complete!"
echo ""

# Show output
if [ -f "dist/index.html" ]; then
    SIZE=$(du -h dist/index.html | cut -f1)
    echo "📄 Output: dist/index.html ($SIZE)"
    echo ""
    echo "To preview: npm run preview"
    echo "To deploy:  See DEPLOYMENT.md"
else
    echo "❌ Build failed — dist/index.html not found"
    exit 1
fi
