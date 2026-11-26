import re

with open("src/components/SdrWaterfall.tsx", "r") as f:
    code = f.read()

# Make the FFT plot look cooler when quantum mode is on
code = code.replace(
    "ctx.fillStyle = '#10b981';",
    "ctx.fillStyle = qMode ? '#a855f7' : '#10b981';"
)
code = code.replace(
    "ctx.strokeStyle = '#34d399';",
    "ctx.strokeStyle = qMode ? '#c084fc' : '#34d399';"
)
code = code.replace(
    "ctx.strokeStyle = '#10b98188';",
    "ctx.strokeStyle = qMode ? '#a855f788' : '#10b98188';"
)

with open("src/components/SdrWaterfall.tsx", "w") as f:
    f.write(code)

