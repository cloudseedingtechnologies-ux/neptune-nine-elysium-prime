import re

with open("src/components/SdrWaterfall.tsx", "r") as f:
    code = f.read()

# Make sure quantumMode can use Willow
# Let's add a button inside SdrWaterfall that bridges the SDR data into the 1024-qubit mesh
if "Willow TPU Entanglement Bridge" not in code:
    # Find the quantum controls div
    controls_pattern = r'<div className="bg-fuchsia-950/40 p-4 border-b border-fuchsia-500/30 flex items-center justify-between">(.*?)</div>'
    match = re.search(controls_pattern, code, re.DOTALL)
    if match:
        original = match.group(1)
        new_controls = original.replace(
            '<div className="flex items-center gap-4">',
            '<div className="flex items-center gap-4">\n              <button \n                onClick={() => setQuantumMode(!quantumMode)}\n                className={`flex items-center gap-2 px-3 py-1.5 font-bold rounded text-[10px] transition-all shadow-[0_0_15px_currentColor] ${quantumMode ? \'bg-fuchsia-600 text-white shadow-fuchsia-500/50\' : \'bg-slate-800 text-slate-400 hover:bg-slate-700\'}`}>\n                <Network className="w-3 h-3" />\n                WILLOW TPU ENTANGLEMENT BRIDGE\n              </button>'
        )
        code = code.replace(original, new_controls)

with open("src/components/SdrWaterfall.tsx", "w") as f:
    f.write(code)
