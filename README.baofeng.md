# Baofeng Forge

Open-source Baofeng programmer with CUDA-accelerated waterfall capabilities.

## Installation

Run the provided script to set up the local `venv`, install dependencies (including CuPy for the NVIDIA 3090), and create a `.desktop` shortcut for Debian 12:

```bash
cd baofeng-forge
chmod +x install.sh
./install.sh
```

## Launch
You can launch it from your Desktop Applications menu, or via terminal:

```bash
cd baofeng-forge
source venv/bin/activate
python3 baofeng_forge.py
```
