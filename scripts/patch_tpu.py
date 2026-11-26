import re

with open("src/components/GoogleHyperScaleStudio.tsx", "r") as f:
    code = f.read()

# Replace useState
code = code.replace(
    "const [activeTab, setActiveTab] = useState<'INFRA' | 'COMPUTE' | 'NETWORK' | 'FORGE'>('INFRA')",
    "const [activeTab, setActiveTab] = useState<'INFRA' | 'COMPUTE' | 'NETWORK' | 'FORGE' | 'QUANTUM'>('INFRA')"
)

# Add to map array
code = code.replace(
    "{['INFRA', 'COMPUTE', 'NETWORK', 'FORGE'].map(tab => (",
    "{['INFRA', 'COMPUTE', 'NETWORK', 'FORGE', 'QUANTUM'].map(tab => ("
)

# Update the button text
code = code.replace(
    "tab === 'NETWORK' ? 'ICI/NVLink Mesh' : 'Pallas/Triton Forge'}",
    "tab === 'NETWORK' ? 'ICI/NVLink Mesh' : tab === 'FORGE' ? 'Pallas/Triton Forge' : '1024-Qubit Scaling'}"
)

# Now, add the QUANTUM content right after the FORGE content
# Find where FORGE content ends
quantum_content = """
              {activeTab === 'QUANTUM' && (
                <div className="space-y-6 animate-fadeIn h-full flex flex-col">
                   <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-lg font-bold text-white uppercase italic tracking-tighter">Google TPU Trillium / v5p 1024-Qubit Mesh</h2>
                        <p className="text-xs text-slate-500 font-mono">Massive JAX/Pallas Quantum State-Vector & Tensor Network Contraction</p>
                      </div>
                      <div className="flex gap-2">
                          <button className="flex items-center gap-2 px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white text-[10px] font-bold rounded shadow-lg transition-all">
                            <Sparkles className="w-3 h-3" />
                            DEPLOY WILLOW CLUSTER
                          </button>
                      </div>
                   </div>

                   <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1">
                      <div className="bg-slate-900 rounded-xl border border-slate-800 p-4 flex flex-col relative overflow-hidden">
                          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5" />
                          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">1024-Qubit Tensor Contraction Graph</h3>
                          <div className="flex-1 flex items-center justify-center relative">
                             <div className="absolute inset-0 flex items-center justify-center opacity-30">
                               <div className="w-64 h-64 border border-purple-500/30 rounded-full animate-ping" style={{ animationDuration: '3s' }} />
                               <div className="absolute w-48 h-48 border border-cyan-500/30 rounded-full animate-ping" style={{ animationDuration: '2s' }} />
                               <div className="absolute w-32 h-32 border border-emerald-500/30 rounded-full animate-ping" style={{ animationDuration: '1s' }} />
                             </div>
                             
                             <div className="z-10 grid grid-cols-8 gap-1.5 p-4 bg-slate-950/80 rounded-xl border border-slate-800 backdrop-blur-sm">
                                {Array.from({ length: 64 }).map((_, i) => (
                                  <div key={i} className="w-4 h-4 bg-purple-500/20 border border-purple-500/50 rounded-sm relative overflow-hidden">
                                     <div className="absolute inset-0 bg-purple-400 animate-pulse" style={{ opacity: Math.random() * 0.8, animationDelay: `${Math.random() * 2}s` }} />
                                  </div>
                                ))}
                             </div>
                          </div>
                          <div className="mt-4 grid grid-cols-2 gap-2 text-[10px] font-mono">
                             <div className="bg-slate-950 p-2 rounded border border-slate-800">
                               <span className="text-slate-500 block">JAX Devices (Pods)</span>
                               <span className="text-purple-400 font-bold text-sm">8,960 (v5p)</span>
                             </div>
                             <div className="bg-slate-950 p-2 rounded border border-slate-800">
                               <span className="text-slate-500 block">Memory Footprint</span>
                               <span className="text-cyan-400 font-bold text-sm">4.3 Petabytes</span>
                             </div>
                          </div>
                      </div>

                      <div className="space-y-4 flex flex-col">
                        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex-1">
                          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Quantum Architecture Bridge</h3>
                          <p className="text-xs text-slate-300 leading-relaxed mb-4">
                            Ignoring local RTX 3090 VRAM limits, the engine maps the 1024-Qubit Yang-Mills simulation onto Google Cloud TPU Pods. We slice the massive $2^{1024}$ state vector using <strong>Circuit Knitting</strong> and <strong>Matrix Product States (MPS)</strong>, dispatching chunks over the 4,800 Gbps 3D Torus Interconnect.
                          </p>
                          <div className="space-y-2">
                             <div className="flex justify-between text-[10px] font-mono p-2 bg-slate-950 rounded border border-slate-800">
                                <span className="text-slate-500">TPU Generation</span>
                                <span className="text-emerald-400 font-bold">Google Trillium (v6e)</span>
                             </div>
                             <div className="flex justify-between text-[10px] font-mono p-2 bg-slate-950 rounded border border-slate-800">
                                <span className="text-slate-500">Interconnect (ICI)</span>
                                <span className="text-emerald-400 font-bold">3D Torus (4,800 Gbps)</span>
                             </div>
                             <div className="flex justify-between text-[10px] font-mono p-2 bg-slate-950 rounded border border-slate-800">
                                <span className="text-slate-500">Framework</span>
                                <span className="text-emerald-400 font-bold">JAX + Google Pallas</span>
                             </div>
                             <div className="flex justify-between text-[10px] font-mono p-2 bg-slate-950 rounded border border-slate-800">
                                <span className="text-slate-500">Max Entanglement Cut</span>
                                <span className="text-emerald-400 font-bold">128-Qubit Chunks</span>
                             </div>
                          </div>
                        </div>
                      </div>
                   </div>
                </div>
              )}
"""

# Replace the closing div of FORGE with closing div + QUANTUM tab content
# Need a robust replacement strategy
parts = code.split("{activeTab === 'FORGE' && (")
if len(parts) == 2:
    # find the matching closing tag for FORGE tab
    # Assuming FORGE is the last one in the file. Let's see the structure.
    pass

with open("src/components/GoogleHyperScaleStudio.tsx", "w") as f:
    f.write(code)

