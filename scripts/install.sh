#!/usr/bin/env bash
# ============================================================
# NIDS Dashboard — Install Script
# ============================================================
# Usage: ./scripts/install.sh
#
# Installs all dependencies for the project:
#   - Node.js packages (npm install)
#   - Python packages (pip install) — optional
# ============================================================

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

cd "$PROJECT_DIR"

echo "🛡️  NIDS Dashboard — Install Dependencies"
echo "========================================="
echo ""

# ---- Node.js Dependencies ----
echo "📦 Node.js Dependencies"
echo "-------------------------"

if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed."
    echo "   Install from: https://nodejs.org/"
    echo "   Recommended: Node.js 18+ LTS"
    exit 1
fi

echo "✅ Node.js $(node -v)"
echo "✅ npm v$(npm -v)"
echo ""

echo "Installing npm packages..."
npm install
echo ""
echo "✅ Node.js dependencies installed"
echo ""

# ---- Python Dependencies (Optional) ----
echo "🐍 Python Dependencies (Optional)"
echo "-------------------------"

if command -v python3 &> /dev/null; then
    PYTHON_VERSION=$(python3 --version 2>&1)
    echo "✅ $PYTHON_VERSION"
    echo ""

    read -p "Install Python ML packages? (y/N): " INSTALL_PYTHON
    if [[ "$INSTALL_PYTHON" =~ ^[Yy]$ ]]; then
        echo ""
        echo "Installing Python packages..."
        pip3 install numpy pandas scikit-learn matplotlib seaborn
        echo ""
        echo "✅ Python dependencies installed"
    else
        echo "⏭️  Skipping Python packages"
        echo "   Install later with: pip3 install numpy pandas scikit-learn matplotlib seaborn"
    fi
else
    echo "⚠️  Python 3 not found (optional — needed only for ML training)"
    echo "   Install from: https://www.python.org/"
fi

echo ""
echo "========================================="
echo "✅ Installation complete!"
echo ""
echo "Next steps:"
echo "   1. Run dev server:   ./scripts/run.sh"
echo "   2. Build:            ./scripts/build.sh"
echo "   3. Deploy on LAN:    ./scripts/deploy-lan.sh"
echo ""
echo "See README.md for full documentation."
