#!/usr/bin/env python3
import sys
import json
import time
import random
import math

def emit(payload):
    print(json.dumps(payload), flush=True)

def run_waterfall_sim():
    emit({"event": "sdr_status", "status": "ONLINE", "hardware": "Baofeng UV-5R via RTL-SDR", "center_freq": "146.520 MHz"})
    
    bins = 256
    
    try:
        # Stream 500 frames (~25 seconds at 20fps) then stop to prevent infinite loops in the background
        for cycle in range(500):
            fft_data = []
            
            # Simulate a sweeping signal
            sweep_idx = int((math.sin(cycle * 0.05) + 1) * 128)
            
            for i in range(bins):
                # Base noise floor (-120dBm to -100dBm)
                power = random.uniform(-120, -100)
                
                # Carrier signal at center (146.520 MHz)
                if 120 < i < 136:
                    power += math.exp(-((i - 128)**2) / 10) * 50
                
                # Intermittent frequency hopper / sweeping jammer
                if abs(i - sweep_idx) < 5:
                    power += random.uniform(30, 45)
                    
                fft_data.append(round(power, 2))
                
            emit({
                "event": "fft_frame",
                "timestamp": time.time(),
                "data": fft_data
            })
            time.sleep(0.05) # 20 FPS
            
        emit({"event": "sdr_status", "status": "OFFLINE", "message": "Simulation cycle complete."})
    except KeyboardInterrupt:
        pass

if __name__ == "__main__":
    run_waterfall_sim()
