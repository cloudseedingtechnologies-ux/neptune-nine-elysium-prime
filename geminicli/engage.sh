#!/bin/bash
# ==============================================================================
# CONSTELLATION CREW - ENGAGE SCRIPT
# Direct Metal Uplink for Debian 12 / ASUS Z690 / RTX 3090
# ==============================================================================

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "⚡ [Constellation Uplink] Initializing environment..."

# Check Python 3
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is required but not installed. Please run: sudo apt install python3 python3-venv"
    exit 1
fi

# Ensure venv exists
if [ ! -d "venv" ]; then
    echo "🌱 Creating local virtual environment (venv) in $SCRIPT_DIR/venv..."
    python3 -m venv venv
fi

# Activate venv
source venv/bin/activate

# Install / update requirements
echo "📦 Verifying dependencies in isolated venv..."
pip install --quiet --upgrade pip
pip install --quiet -r requirements.txt

# Export GEMINI_API_KEY from .env if present
if [ -f ".env" ]; then
    export $(grep -v '^#' .env | xargs)
elif [ -f "../.env" ]; then
    export $(grep -v '^#' ../.env | xargs)
fi

echo "🚀 Launching Constellation Crew Terminal..."
python3 constellation.py "$@"
