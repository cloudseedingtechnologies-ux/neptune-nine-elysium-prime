#!/bin/bash
# Neptune Elysium Prime - Bend/HVM2 Installer
# For Debian 12 Bookworm + NVIDIA 3090

set -e

echo "🌊 Initializing Neptune Bend Parallelism..."

# 1. Install Rust
if ! command -v rustc &> /dev/null; then
    echo "🦀 Rust not found. Installing Rust toolchain..."
    curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y
    source $HOME/.cargo/env
else
    echo "🦀 Rust already installed: $(rustc --version)"
fi

# 2. Install HVM2 (The Parallel Virtual Machine)
echo "🚀 Installing HVM2..."
cargo install hvm

# 3. Install Bend Language
echo "🧬 Installing Bend..."
cargo install bend-lang

# 4. Install Kind (The Proof Layer)
echo "🛡️ Installing Kindproof..."
cargo install kind-lang || echo "⚠️ Kind installation failed, proceeding with Bend/HVM..."

echo "✅ Neptune Engine Supped Up! You can now run 'bend' and 'hvm' commands."
echo "💡 Try running: bend run src/math/parallel_millennium.bend"
