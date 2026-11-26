#!/bin/bash
# ==============================================================================
# NEPTUNE ELYSIUM PRIME • ONE-CLICK LAUNCHER
# Target Hardware: ASUS Z690 | Intel i7 12th Gen | 32GB DDR5 | NVIDIA RTX 3090
# OS: Debian 12 Bookworm (Air-Gapped & Offline Ready)
# ==============================================================================

set -e
APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$APP_DIR"

echo "🌌 Starting Neptune Elysium Prime..."
echo "⚙️ System: ASUS Z690 | 32GB DDR5 | RTX 3090 | Debian 12 Bookworm"

# Activate virtual environment if available
if [ -d "$APP_DIR/venv" ]; then
    echo "🐍 Activating Python virtual environment ($APP_DIR/venv)..."
    source "$APP_DIR/venv/bin/activate"
elif [ -d "$APP_DIR/../venv" ]; then
    echo "🐍 Activating parent Python virtual environment..."
    source "$APP_DIR/../venv/bin/activate"
fi

# Launch backend and UI server
npm run dev
