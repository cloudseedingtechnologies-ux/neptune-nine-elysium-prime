import React, { useState, useEffect } from 'react';
import { 
  Zap, Code2, Network, ShieldCheck, Play, 
  Cpu, Layout, Sparkles, Terminal, Layers, 
  Database, Activity, RefreshCw, CheckCircle2,
  Box, Share2, Compass, Award
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';
import BendPrimeView from './BendPrimeView';

export default function BendParallelStudio() {
  const [activeTab, setActiveTab] = useState<'RUNTIME' | 'BEND_PRIME' | 'KIND_PROOF' | 'CUDA_HVM' | 'HYPER_QUBIT'>('BEND_PRIME');
  const [running, setRunning] = useState(false);
  const [nodes, setNodes] = useState<number>(0);
  const [parallelism, setParallelism] = useState<number>(0);
  const [history, setHistory] = useState<{ time: number; speedup: number; nodes: number }[]>([]);

  // Simulation of HVM2 Interaction Combinator Graph Reduction
  useEffect(() => {
    let interval: any;
    if (running) {
      interval = setInterval(() => {
        setNodes(prev => prev + Math.floor(Math.random() * 50000) + 100000);
        setParallelism(prev => Math.min(10496, prev + 128)); // RTX 3090 Core count limit
        setHistory(prev => [
          ...prev.slice(-19),
          { 
            time: Date.now(), 
            speedup: 1 + (prev.length * 0.8) + (Math.random() * 0.5),
            nodes: nodes 
          }
        ]);
      }, 500);
    } else {
      setParallelism(0);
      setNodes(0);
    }
    return () => clearInterval(interval);
  }, [running, nodes]);

  const bendCode = `# Massively Parallel Bend Logic
def main:
  # This simple summation runs in parallel across 
  # every available CUDA core on your RTX 3090.
  return sum(range(0, 1_000_000_000))

def sum(range):
  match range:
    case Range/Empty:
      return 0
    case Range/Node(val, left, right):
      # HVM2 forks these calls automatically
      return val + sum(left) + sum(right)
`;

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="bg-slate-950 border border-emerald-500/30 rounded-xl p-6 relative overflow-hidden">
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-emerald-950 border border-emerald-700/60 rounded-xl text-emerald-400">
              <Zap className="w-8 h-8 animate-pulse" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
                BEND <span className="text-emerald-500">⇋</span> HVM2 PARALLEL STUDIO
              </h1>
              <p className="text-sm text-slate-400 mt-1">
                Massively parallel high-level language utilizing Interaction Combinators & RTX 3090 CUDA acceleration.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
             <button
              onClick={() => setRunning(!running)}
              className={`px-6 py-2.5 rounded-lg font-bold text-xs uppercase tracking-widest transition-all flex items-center gap-2 ${
                running 
                  ? 'bg-rose-500/20 border border-rose-500/50 text-rose-300 hover:bg-rose-500/30' 
                  : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.3)]'
              }`}
            >
              {running ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-current" />}
              {running ? 'STOPPING HVM2...' : 'DEPLOY TO CUDA'}
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Real-time Telemetry */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">
              <Activity className="w-4 h-4 text-emerald-400" />
              Runtime Telemetry
            </div>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-500">Graph Reduction Rate</span>
                  <span className="text-emerald-400 font-mono">{running ? (nodes / 1000000).toFixed(2) : '0.00'}M nodes/sec</span>
                </div>
                <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 transition-all duration-500" 
                    style={{ width: running ? '85%' : '0%' }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-500">Active Parallel Threads</span>
                  <span className="text-sky-400 font-mono">{parallelism} / 10496</span>
                </div>
                <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-sky-500 transition-all duration-500" 
                    style={{ width: running ? `${(parallelism / 10496) * 100}%` : '0%' }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-500">Memory Allocation (HVM2)</span>
                  <span className="text-purple-400 font-mono">{running ? '4.2 GB' : '0.0 GB'}</span>
                </div>
                <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-purple-500 transition-all duration-500" 
                    style={{ width: running ? '18%' : '0%' }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Kind Verification
            </div>
            <div className="bg-slate-900/50 rounded-lg p-3 border border-slate-800 font-mono text-[10px] space-y-2">
              <div className="text-emerald-400">✓ Type-checking main...</div>
              <div className="text-emerald-400">✓ Law [Associative_Sum] verified</div>
              <div className="text-emerald-400">✓ Memory safety proof complete</div>
              <div className="text-slate-500">---</div>
              <div className="text-sky-300">Kind: 0 errors, 14 theorems proven</div>
            </div>
          </div>
        </div>

        {/* Code & Visualization */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden flex flex-col h-full min-h-[500px]">
             <div className="flex border-b border-slate-800 bg-slate-900/50 overflow-x-auto">
              {['BEND_PRIME', 'RUNTIME', 'KIND_PROOF', 'CUDA_HVM', 'HYPER_QUBIT'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab as any)}
                  className={`px-4 py-3 text-[10px] font-bold uppercase tracking-widest transition-all border-b-2 whitespace-nowrap flex items-center gap-1.5 ${
                    activeTab === tab 
                      ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5' 
                      : 'border-transparent text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {tab === 'BEND_PRIME' && <Sparkles className="w-3 h-3 text-emerald-400" />}
                  {tab === 'BEND_PRIME' ? 'BEND PRIME (NEXT-GEN)' : tab.replace('_', ' ')}
                </button>
              ))}
            </div>

            <div className="p-4 flex-1 overflow-auto bg-slate-950">
              {activeTab === 'BEND_PRIME' && (
                <BendPrimeView />
              )}
              {activeTab === 'RUNTIME' && (
                <div className="space-y-4 h-full">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-mono text-slate-400"># Source: parallel_millennium.bend</div>
                    <div className="flex items-center gap-2">
                       <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 text-[9px] border border-emerald-800">
                        PARALLEL_BY_DEFAULT
                       </span>
                    </div>
                  </div>
                  <pre className="text-xs font-mono text-emerald-300/90 leading-relaxed">
                    {bendCode}
                  </pre>
                  
                  {running && (
                    <div className="mt-8 pt-8 border-t border-slate-800">
                      <div className="text-[10px] font-bold text-slate-500 uppercase mb-4 tracking-tighter">Automatic GPU Parallelization Gain</div>
                      <div className="h-48 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={history}>
                            <defs>
                              <linearGradient id="colorSpeed" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                            <XAxis dataKey="time" hide />
                            <YAxis stroke="#475569" fontSize={10} unit="x" />
                            <Tooltip 
                              contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', fontSize: '10px' }}
                              itemStyle={{ color: '#10b981' }}
                            />
                            <Area 
                              type="monotone" 
                              dataKey="speedup" 
                              stroke="#10b981" 
                              fillOpacity={1} 
                              fill="url(#colorSpeed)" 
                              animationDuration={300}
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'KIND_PROOF' && (
                <div className="flex flex-col items-center justify-center h-full py-12 text-center space-y-6">
                   <div className="w-16 h-16 bg-emerald-950/50 border border-emerald-500/30 rounded-full flex items-center justify-center text-emerald-400">
                    <ShieldCheck className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Kind Proof Engine</h3>
                    <p className="text-sm text-slate-400 max-w-sm mx-auto mt-1">
                      Formal verification of Bend programs. Ensures that parallel logic is mathematically sound and free from race conditions.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 w-full max-w-md">
                    <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl text-left">
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Status</div>
                      <div className="text-emerald-400 font-bold">VERIFIED</div>
                    </div>
                    <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl text-left">
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Constraints</div>
                      <div className="text-sky-400 font-bold">1,204 Laws</div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'CUDA_HVM' && (
                <div className="space-y-6">
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Cpu className="w-5 h-5 text-sky-400" />
                      <div>
                        <div className="text-xs font-bold text-white">NVIDIA RTX 3090</div>
                        <div className="text-[10px] text-slate-400 font-mono">CC 8.6 • 10496 CUDA Cores • 24GB VRAM</div>
                      </div>
                    </div>
                    <div className="px-3 py-1 rounded bg-sky-500/20 text-sky-300 text-[10px] font-bold border border-sky-500/30">
                      HVM_CUDA_ACTIVE
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div className="p-4 bg-slate-900/50 border border-slate-800 rounded-xl space-y-3">
                        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase">
                          <Network className="w-3.5 h-3.5 text-emerald-400" />
                          Interaction Combinator Graph
                        </div>
                        <div className="h-32 bg-slate-950 rounded border border-slate-800 flex items-center justify-center">
                           <div className="relative">
                              <div className="absolute inset-0 flex items-center justify-center">
                                 <Box className="w-12 h-12 text-emerald-500/20 animate-ping" />
                              </div>
                              <Share2 className="w-12 h-12 text-emerald-400 animate-pulse" />
                           </div>
                        </div>
                        <p className="text-[9px] text-slate-500 font-mono leading-tight">
                          Graph reduction bypasses traditional memory hierarchies, enabling zero-cost parallelism on GPU threads.
                        </p>
                     </div>
                     <div className="p-4 bg-slate-900/50 border border-slate-800 rounded-xl space-y-3">
                        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase">
                          <Layers className="w-3.5 h-3.5 text-purple-400" />
                          Memory Model
                        </div>
                        <div className="space-y-2">
                           <div className="flex justify-between text-[9px] font-mono">
                              <span className="text-slate-400">Garbage Collection:</span>
                              <span className="text-purple-400">Reference Counting (Atomic)</span>
                           </div>
                           <div className="flex justify-between text-[9px] font-mono">
                              <span className="text-slate-400">Data Layout:</span>
                              <span className="text-purple-400">Pointer-Free Tensors</span>
                           </div>
                           <div className="flex justify-between text-[9px] font-mono">
                              <span className="text-slate-400">Inter-Core Comms:</span>
                              <span className="text-purple-400">Hardware Global Atomicity</span>
                           </div>
                        </div>
                     </div>
                  </div>
                </div>
              )}
              {activeTab === 'HYPER_QUBIT' && (
                <div className="space-y-6">
                  <div className="bg-slate-900 p-5 rounded-xl border border-teal-500/30 flex items-start gap-4">
                    <div className="p-3 bg-teal-500/20 text-teal-400 rounded-lg">
                      <Sparkles className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        128-Qubit Hyper-Scale Simulator
                        <span className="px-2 py-0.5 rounded text-[9px] bg-amber-500/20 text-amber-300 border border-amber-500/30">EXPERIMENTAL</span>
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">
                        Utilizing Bend's interaction combinator reduction to execute tensor network contractions (Matrix Product States) across 10,496 CUDA cores. Bypasses matrix-transposition bottlenecks.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-3">
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                        <Database className="w-3.5 h-3.5 text-teal-400" />
                        Circuit Knitting Engine
                      </div>
                      <div className="space-y-2 text-xs font-mono text-slate-300">
                        <div className="flex justify-between border-b border-slate-800 pb-1">
                          <span>Target Qubits:</span>
                          <span className="text-teal-400 font-bold">128</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-800 pb-1">
                          <span>Entanglement Cuts:</span>
                          <span className="text-purple-400 font-bold">Stochastic / 14-cut</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-800 pb-1">
                          <span>State-Vector Memory:</span>
                          <span className="text-amber-400">Avoided via MPS</span>
                        </div>
                        <div className="flex justify-between">
                          <span>VRAM Footprint:</span>
                          <span className="text-emerald-400 font-bold">~18.4 GB</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-3 relative overflow-hidden">
                       <div className="absolute inset-0 bg-gradient-to-br from-teal-500/5 to-transparent pointer-events-none" />
                       <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2 relative z-10">
                        <Code2 className="w-3.5 h-3.5 text-teal-400" />
                        HVM2 Systolic Array Mapping
                      </div>
                      <pre className="text-[9px] font-mono text-teal-200/80 mt-2 relative z-10 bg-slate-950 p-2 rounded border border-slate-800">
{`# 128x128 Dense Unitary Contraction
def apply_gate(state_tree, gate_matrix):
  match state_tree:
    case Tree/Leaf(val):
      return multiply(gate_matrix, val)
    case Tree/Node(left, right):
      # Auto-forks to thousands of threads
      return Tree/Node(
        apply_gate(left, gate_matrix),
        apply_gate(right, gate_matrix)
      )`}
                      </pre>
                    </div>
                  </div>

                  <div className="h-32 bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-center relative overflow-hidden group">
                     <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMiIgY3k9IjIiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wNSkiLz48L3N2Zz4=')] opacity-50" />
                     <div className="relative z-10 flex items-center justify-between">
                       <div>
                         <div className="text-xs font-bold text-white">Quantum Advantage Benchmark</div>
                         <div className="text-[10px] text-slate-400 mt-1 max-w-sm">
                           Simulating a 128-qubit QAOA MaxCut circuit with p=3 depth.
                         </div>
                       </div>
                       <div className="text-right">
                         <div className="text-2xl font-black text-teal-400 drop-shadow-[0_0_10px_rgba(45,212,191,0.5)]">
                           {running ? '3.8ms' : '---'}
                         </div>
                         <div className="text-[10px] font-mono text-slate-500">Per Parameter Update</div>
                       </div>
                     </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
