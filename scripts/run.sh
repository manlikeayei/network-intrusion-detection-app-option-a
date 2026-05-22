#!/usr/bin/env bash
# ============================================================
# NIDS Dashboard — Run Script (Development Server)
# ============================================================
# Usage: ./scripts/run.sh [port]
# Default port: 5173
# ============================================================

set -e

PORT="${1:-5173}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

cd "$PROJECT_DIR"

echo "🛡️  NIDS Dashboard — Development Server"
echo "========================================="
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed."
    echo "   Install from: https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node -v)
echo "✅ Node.js $NODE_VERSION"

# Check npm
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed."
    exit 1
fi

NPM_VERSION=$(npm -v)
echo "✅ npm v$NPM_VERSION"
echo ""

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    echo ""
fi

# Get local IP for LAN access
LOCAL_IP=$(hostname -I 2>/dev/null | awk '{print $1}' || echo "localhost")

echo "🚀 Starting development server..."
echo ""
echo "   Local:   http://localhost:$PORT"
echo "   Network: http://$LOCAL_IP:$PORT"
echo ""
echo "   Press Ctrl+C to stop"
echo "========================================="
echo ""

# Run Vite dev server with LAN access
npx vite --host 0.0.0.0 --port "$PORT"
