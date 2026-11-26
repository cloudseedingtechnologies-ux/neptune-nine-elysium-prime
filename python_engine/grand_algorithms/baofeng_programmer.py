#!/usr/bin/env python3
"""
=============================================================================
NEPTUNE ELYSIUM PRIME • GRAND ALGORITHMS: BAOFENG PROGRAMMER
=============================================================================
Integrates with the Baofeng Protocol Engine for channel verification,
spectral harmonic purity checks, repeater duplex offsets, and CTCSS validation.
=============================================================================
"""

import sys
from pathlib import Path

# Add parent directory for imports
ENGINE_DIR = Path(__file__).resolve().parent.parent
if str(ENGINE_DIR) not in sys.path:
    sys.path.insert(0, str(ENGINE_DIR))

from baofeng_protocol import (
    BaofengMemoryMap, 
    BaofengChannel, 
    validate_frequency, 
    CTCSS_TONES, 
    DCS_CODES,
    freq_to_bcd,
    bcd_to_freq
)

class BaofengProgrammerEngine:
    def __init__(self):
        self.memory_map = BaofengMemoryMap()

    def audit_channel_spectrum(self, ch_num: int) -> dict:
        """Analyze a channel for frequency compliance and RF harmonics."""
        if ch_num < 0 or ch_num >= len(self.memory_map.channels):
            return {"error": f"Invalid channel number {ch_num}"}
        
        ch = self.memory_map.channels[ch_num]
        if not ch.is_valid:
            return {"ch": ch_num, "status": "EMPTY"}
        
        rx_val = validate_frequency(ch.rx_freq)
        tx_freq = ch.rx_freq + ch.tx_offset
        tx_val = validate_frequency(tx_freq)
        
        # Calculate 2nd and 3rd harmonic spurs for 3090 SDR monitoring
        h2 = round(tx_freq * 2.0, 4)
        h3 = round(tx_freq * 3.0, 4)
        
        return {
            "ch": ch_num,
            "name": ch.name,
            "rx_freq": ch.rx_freq,
            "tx_freq": round(tx_freq, 6),
            "rx_band": rx_val["band"],
            "tx_band": tx_val["band"],
            "tx_legal": tx_val["tx_allowed"],
            "power": ch.power,
            "bandwidth": ch.bandwidth,
            "tone": ch.tx_tone,
            "harmonics": {
                "second_harmonic_mhz": h2,
                "third_harmonic_mhz": h3
            }
        }

    def audit_all_channels(self) -> list:
        results = []
        for i in range(len(self.memory_map.channels)):
            res = self.audit_channel_spectrum(i)
            if res.get("status") != "EMPTY":
                results.append(res)
        return results

if __name__ == "__main__":
    programmer = BaofengProgrammerEngine()
    print("Auditing Baofeng Channels...")
    active_audits = programmer.audit_all_channels()
    print(f"Audited {len(active_audits)} active channels:")
    for a in active_audits[:5]:
        print(f" - CH {a['ch']:02d} [{a['name']}]: {a['rx_freq']}MHz -> TX {a['tx_freq']}MHz ({a['tx_band']})")
