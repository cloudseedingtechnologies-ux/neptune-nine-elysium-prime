import re

with open("python_engine/baofeng_rtlsdr_live.py", "r") as f:
    code = f.read()

if "baofeng_willow_bridge" not in code:
    code = code.replace(
        "import threading",
        "import threading\nimport baofeng_willow_bridge"
    )

# Find the run_sdr_stream signature and add quantum_mode
code = code.replace(
    "def run_sdr_stream(center_freq_mhz=146.520, sample_rate=2.048e6, gain=\"auto\", num_frames=1000):",
    "def run_sdr_stream(center_freq_mhz=146.520, sample_rate=2.048e6, gain=\"auto\", num_frames=1000, quantum_mode=False):"
)


# Apply the quantum mode to the fft_data right before SIGINT classification
injection_point = """            # --- CUDA SIGINT Auto-Classifier (Simulation) ---"""
replacement = """            # --- WILLOW TPU 1024-QUBIT BRIDGE ---
            if quantum_mode:
                fft_data = baofeng_willow_bridge.process_sdr_through_willow_mesh(fft_data, phase_shift=frame_idx * 0.1)

            # --- CUDA SIGINT Auto-Classifier (Simulation) ---"""

if "baofeng_willow_bridge.process_sdr_through_willow_mesh" not in code:
    code = code.replace(injection_point, replacement)

with open("python_engine/baofeng_rtlsdr_live.py", "w") as f:
    f.write(code)

