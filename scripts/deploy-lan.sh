#!/usr/bin/env bash
# ============================================================
# NIDS Dashboard — LAN Deployment Script
# ============================================================
# Usage: ./scripts/deploy-lan.sh [port]
# Default port: 8080
#
# This script:
#   1. Builds the project for production
#   2. Starts a local HTTP server accessible on the LAN
#   3. Displays the network URL for other devices
# ============================================================

set -e

PORT="${1:-8080}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

cd "$PROJECT_DIR"

echo "🛡️  NIDS Dashboard — LAN Deployment"
echo "========================================="
echo ""

# ---- Step 1: Check prerequisites ----
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed."
    exit 1
fi

echo "✅ Node.js $(node -v)"
echo ""

# ---- Step 2: Install dependencies ----
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    echo ""
fi

# ---- Step 3: Build ----
echo "🔨 Building for production..."
npm run build
echo ""

# ---- Step 4: Get network info ----
# Try multiple methods to get the local IP
get_local_ip() {
    # Method 1: hostname -I (Linux)
    if command -v hostname &> /dev/null; then
        local ip=$(hostname -I 2>/dev/null | awk '{print $1}')
        if [ -n "$ip" ]; then echo "$ip"; return; fi
    fi

    # Method 2: ipconfig (macOS)
    if command -v ipconfig &> /dev/null; then
        local ip=$(ipconfig getifaddr en0 2>/dev/null)
        if [ -n "$ip" ]; then echo "$ip"; return; fi
    fi

    # Method 3: ip route (Linux)
    if command -v ip &> /dev/null; then
        local ip=$(ip route get 1.1.1.1 2>/dev/null | grep -oP 'src \K\S+')
        if [ -n "$ip" ]; then echo "$ip"; return; fi
    fi

    # Fallback
    echo "127.0.0.1"
}

LOCAL_IP=$(get_local_ip)

# ---- Step 5: Detect available server ----
serve_with_python() {
    echo "🐍 Using Python HTTP server..."
    cd dist
    python3 -m http.server "$PORT" --bind 0.0.0.0
}

serve_with_node() {
    echo "📦 Using npx serve..."
    npx serve dist -l "tcp://0.0.0.0:$PORT" -s
}

serve_with_php() {
    echo "🐘 Using PHP built-in server..."
    cd dist
    php -S "0.0.0.0:$PORT"
}

# ---- Step 6: Start server ----
echo "========================================="
echo "🌐 NIDS Dashboard is LIVE on your network!"
echo ""
echo "   📍 Local:   http://localhost:$PORT"
echo "   📍 Network: http://$LOCAL_IP:$PORT"
echo ""
echo "   Share the Network URL with devices on"
echo "   your local network to access the app."
echo ""
echo "   Press Ctrl+C to stop the server"
echo "========================================="
echo ""

# Try servers in order of preference
if command -v python3 &> /dev/null; then
    serve_with_python
elif command -v npx &> /dev/null; then
    serve_with_node
elif command -v php &> /dev/null; then
    serve_with_php
else
    echo "❌ No suitable HTTP server found."
    echo "   Install Python 3, Node.js, or PHP."
    exit 1
fi
