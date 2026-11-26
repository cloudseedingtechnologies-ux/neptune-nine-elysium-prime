#!/bin/bash
# =============================================================================
# NEPTUNE ELYSIUM PRIME • AIR-GAPPED DEBIAN 12 RUNNER
# Target: ASUS Z690 | 12th Gen Intel i7 | 32GB DDR5 | NVIDIA RTX 3090
# =============================================================================

set -e

# Detect if virtual environment exists
if [ -d "venv" ]; then
    echo "🐍 Activating existing Python venv..."
    source venv/bin/activate
elif [ -d "../venv" ]; then
    echo "🐍 Activating parent Python venv..."
    source ../venv/bin/activate
fi

echo "🌌 Launching Neptune Elysium Offline Verification Suite..."
python3 python_engine/neptune_cli.py test-all

echo ""
echo "💡 Commands you can run directly in your terminal:"
echo "   • Hardware Report:     python3 python_engine/neptune_cli.py hardware"
echo "   • O(1) Attention:      python3 python_engine/neptune_cli.py attention --tokens 256"
echo "   • Reversible Logic:    python3 python_engine/neptune_cli.py reversible"
echo "   • AFSK Audio Modem:    python3 python_engine/neptune_cli.py afsk --payload 'CONSTELLATION_7F'"
echo "   • T.O.E. Tri-Sync:     python3 python_engine/neptune_cli.py toe --cycles 10"
echo "   • Bend Prime Engine:   python3 python_engine/neptune_cli.py bend-prime --depth 14"
echo "   • Baofeng Cable Scan:  python3 python_engine/neptune_cli.py baofeng-scan"
echo "   • Launch Web GUI:      npm run dev"
echo ""
