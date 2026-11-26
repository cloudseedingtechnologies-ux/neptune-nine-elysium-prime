#!/bin/bash
# Neptune Elysium Prime - Debian 12 Off-Grid Setup
# Optimized for ASUS Z690, i7 12th Gen, 32GB DDR5, RTX 3090

set -e

echo "🌌 Initializing Neptune Elysium Prime on Debian 12 Bookworm..."
echo "Checking hardware..."
lscpu | grep "Model name"
nvidia-smi --query-gpu=name,memory.total --format=csv,noheader || echo "⚠️  NVIDIA drivers not found!"

# 1. System Dependencies
echo "📦 Installing system dependencies (Python, Node, RTL-SDR)..."
sudo apt-get update
sudo apt-get install -y python3 python3-venv python3-pip curl git rtl-sdr librtlsdr-dev htop

# 2. Python Virtual Environment
echo "🐍 Creating Python Virtual Environment..."
python3 -m venv venv
source venv/bin/activate

echo "⬇️  Installing Python packages (PyRTL-SDR, PySerial, CuPy)..."
pip install --upgrade pip
pip install pyrtlsdr pyserial numpy scipy
# Install CuPy for RTX 3090 (CUDA 12)
pip install cupy-cuda12x || echo "⚠️  CuPy failed. Ensure CUDA 12 toolkit is installed."

# 3. Node.js Environment
if ! command -v node &> /dev/null; then
    echo "🟩 Installing Node.js 20..."
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
    sudo apt-get install -y nodejs
fi

echo "📦 Installing Node dependencies..."
npm install

# 4. Bend Language Setup (Delegating to existing script)
echo "🧬 Launching Bend/HVM2 Installer..."
chmod +x install_bend.sh
./install_bend.sh

# 5. Desktop Shortcut Creation
echo "🖥️  Generating Desktop Shortcut..."
DESKTOP_FILE="$HOME/.local/share/applications/neptune-elysium.desktop"
mkdir -p "$HOME/.local/share/applications"

cat << EOF > "$DESKTOP_FILE"
[Desktop Entry]
Version=4.0
Name=Neptune Elysium Prime
Comment=Baofeng Programmer & Millennium Studio
Exec=bash -c "cd $(pwd) && source venv/bin/activate && npm run dev"
Icon=utilities-terminal
Terminal=true
Type=Application
Categories=Development;Engineering;
EOF

chmod +x "$DESKTOP_FILE"

echo "✅ Setup Complete!"
echo "You can launch 'Neptune Elysium Prime' from your Debian application menu."
echo "Or run manually: source venv/bin/activate && npm run dev"
