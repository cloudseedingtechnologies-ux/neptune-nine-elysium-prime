#!/bin/bash
# Debian 12 / Local Hardware Venv Setup Script for Neptune Elysium Prime
# This script sets up a dedicated Python Virtual Environment for our backend kernels, 
# keeping the main Debian Bookworm OS clean while allowing us to run high-perf math.

echo "🌟 Initiating Constellation Hardware Venv Setup..."

APP_DIR=$(pwd)
VENV_DIR="$APP_DIR/venv"
REQS_FILE="$APP_DIR/python_engine/requirements.txt"

# 1. Ensure Python3-venv is installed (may prompt for sudo if missing)
if ! dpkg -s python3-venv >/dev/null 2>&1; then
    echo "⚠️ python3-venv is missing. Attempting to install via apt..."
    sudo apt update && sudo apt install -y python3-venv python3-pip
fi

# 2. Create the virtual environment if it doesn't exist
if [ ! -d "$VENV_DIR" ]; then
    echo "🔧 Creating Python 3 Virtual Environment at $VENV_DIR..."
    python3 -m venv "$VENV_DIR"
fi

# 3. Activate and Install dependencies
echo "⚡ Activating Venv and syncing dependencies..."
source "$VENV_DIR/bin/activate"

# Upgrade pip
pip install --upgrade pip

# Create a robust requirements.txt if none exists
if [ ! -f "$REQS_FILE" ]; then
    mkdir -p "$APP_DIR/python_engine"
    cat << REQS_EOF > "$REQS_FILE"
# Core Math & Tensors
numpy>=1.26.0
scipy>=1.11.0

# GPU & SDR (Assuming CUDA 12.x on RTX 3090)
cupy-cuda12x>=12.0.0
pyrtlsdr>=0.2.93

# WebSockets / Real-Time Comm
websockets>=12.0

# Quantum Simulation
pennylane>=0.33.0
REQS_EOF
fi

echo "📦 Installing from python_engine/requirements.txt..."
pip install -r "$REQS_FILE"

echo "✅ Virtual Environment Ready!"
echo "To manually activate it, run: source venv/bin/activate"
