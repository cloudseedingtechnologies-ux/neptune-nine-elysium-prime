import re

with open("src/components/SdrWaterfall.tsx", "r") as f:
    code = f.read()

# Make sure quantumMode button is available and says WILLOW TPU
code = code.replace(
    "{quantumMode ? 'M-THEORY RESONANCE ACTIVE' : 'ENGAGE MULTIVERSAL SYNC'}",
    "{quantumMode ? 'WILLOW CLUSTER ACTIVE' : 'ENGAGE 1024-QUBIT BRIDGE'}"
)

code = code.replace(
    "Warning: Routing live Baofeng SDR stream into the 128-Qubit Tensor Engine. Visualizing higher-dimensional quantum phase entanglement interference.",
    "Warning: Routing live Baofeng SDR stream directly into the 1024-Qubit Willow TPU Mesh. Visualizing higher-dimensional quantum phase entanglement interference."
)

code = code.replace(
    "11D String Theory Bridge",
    "Willow 1024-Qubit TPU Bridge"
)


with open("src/components/SdrWaterfall.tsx", "w") as f:
    f.write(code)

