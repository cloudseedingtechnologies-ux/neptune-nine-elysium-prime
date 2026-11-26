#!/bin/bash
# ==============================================================================
# NEPTUNE ELYSIUM PRIME • DEBIAN 12 BOOKWORM AIR-GAPPED INSTALLER
# Target Hardware: ASUS Z690 | 12th Gen Intel Core i7 | 32GB DDR5 | RTX 3090
# Radio Interface: B-Tech PC03 FTDI Cable | RTL-SDR v3/v4 Dongle
# ==============================================================================
set -e

echo "🌌 NEPTUNE Elysium Prime — Debian 12 Installer"
echo "Target: ASUS Z690 | 32GB DDR5 | Intel i7 | RTX 3090 (Air-Gapped)"
APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$APP_DIR"

# 1. Install Debian System Packages (if connected or via local mirror)
if command -v apt-get &> /dev/null; then
    echo "[*] Checking Debian packages..."
    sudo apt-get update || true
    sudo apt-get install -y \
        python3-venv python3-pip python3-dev \
        librtlsdr-dev rtl-sdr libusb-1.0-0-dev \
        build-essential pkg-config || true
fi

# 2. Install Udev Rules for Non-Root B-Tech & RTL-SDR Access
echo "[*] Installing udev rules for B-Tech cable and RTL-SDR..."
if [ -f "$APP_DIR/scripts/99-baofeng-btech.rules" ]; then
    sudo cp "$APP_DIR/scripts/99-baofeng-btech.rules" /etc/udev/rules.d/99-baofeng-btech.rules
else
    cat << 'EOF' | sudo tee /etc/udev/rules.d/99-baofeng-btech.rules > /dev/null
# B-Tech FTDI / CP2102 / CH340 Cable
SUBSYSTEMS=="usb", ATTRS{idVendor}=="0403", ATTRS{idProduct}=="6001", MODE="0666", GROUP="dialout"
SUBSYSTEMS=="usb", ATTRS{idVendor}=="10c4", ATTRS{idProduct}=="ea60", MODE="0666", GROUP="dialout"
SUBSYSTEMS=="usb", ATTRS{idVendor}=="1a86", ATTRS{idProduct}=="7523", MODE="0666", GROUP="dialout"
# RTL-SDR v3 / v4 (RTL2832U)
SUBSYSTEMS=="usb", ATTRS{idVendor}=="0bda", ATTRS{idProduct}=="2838", MODE="0666", GROUP="plugdev"
SUBSYSTEMS=="usb", ATTRS{idVendor}=="0bda", ATTRS{idProduct}=="2832", MODE="0666", GROUP="plugdev"
EOF
fi

sudo udevadm control --reload-rules && sudo udevadm trigger || true
CURRENT_USER="${SUDO_USER:-$USER}"
if [ -n "$CURRENT_USER" ]; then
    sudo usermod -a -G dialout,plugdev "$CURRENT_USER" || true
fi

# 3. Create Isolated Python Virtual Environment
VENV_DIR="$APP_DIR/venv"
if [ ! -d "$VENV_DIR" ]; then
    echo "[*] Creating isolated Python 3 virtual environment in $VENV_DIR..."
    python3 -m venv "$VENV_DIR"
fi

echo "[*] Installing Python DSP & SDR modules in venv..."
source "$VENV_DIR/bin/activate"
pip install --upgrade pip
pip install numpy scipy pyserial pyrtlsdr
# Attempt CuPy for RTX 3090 CUDA 12 acceleration; fallback smoothly if offline
pip install cupy-cuda12x || echo "[!] CuPy CUDA 12 pre-build not cached, using NumPy/SciPy fallback."

# 4. Install Debian Desktop Shortcut
SHORTCUT_DIR="$HOME/.local/share/applications"
mkdir -p "$SHORTCUT_DIR"
cat << DESKTOP_EOF > "$SHORTCUT_DIR/neptune-elysium.desktop"
[Desktop Entry]
Version=1.0
Name=NEPTUNE Baofeng SDR
Comment=Baofeng Radio Programmer & RF Waterfall (RTX 3090 / Z690)
Exec=bash -c "cd $APP_DIR && npm start"
Icon=radio
Terminal=true
Type=Application
Categories=Utility;HamRadio;Development;Science;
DESKTOP_EOF

chmod +x "$SHORTCUT_DIR/neptune-elysium.desktop"

# Also place on ~/Desktop if Desktop folder exists
if [ -d "$HOME/Desktop" ]; then
    cp "$SHORTCUT_DIR/neptune-elysium.desktop" "$HOME/Desktop/"
    chmod +x "$HOME/Desktop/neptune-elysium.desktop"
fi

# 5. Create quick launcher script
cat << LAUNCHER_EOF > "$APP_DIR/launch.sh"
#!/bin/bash
cd "$APP_DIR"
if [ -f "venv/bin/activate" ]; then
    source venv/bin/activate
fi
npm start
LAUNCHER_EOF
chmod +x "$APP_DIR/launch.sh"

echo "=============================================================================="
echo "✅ Installation complete! Neptune Elysium Prime is ready for Debian 12."
echo "Launch via:   $APP_DIR/launch.sh   OR your GNOME/KDE Application Menu"
echo "=============================================================================="
