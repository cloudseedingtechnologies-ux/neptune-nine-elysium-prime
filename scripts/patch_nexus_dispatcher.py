import re

with open("python_engine/nexus_dispatcher.py", "r") as f:
    code = f.read()

# Pass quantum_mode to run_sdr_stream
code = code.replace(
    'kwargs={"center_freq_mhz": center_freq, "num_frames": 2000},',
    'kwargs={"center_freq_mhz": center_freq, "num_frames": 2000, "quantum_mode": bool(cmd_data.get("quantum_mode", False))},'
)

with open("python_engine/nexus_dispatcher.py", "w") as f:
    f.write(code)

