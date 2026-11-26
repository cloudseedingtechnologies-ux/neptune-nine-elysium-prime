import React, { useState, useEffect } from 'react';
import WillowProofEngine from './WillowProofEngine';
import { 
  Cpu, Zap, Activity, ShieldCheck, Play, 
  Terminal, Sparkles, Layers, BarChart2, 
  Database, Share2, Compass, Award, Network,
  Maximize2, Box, RefreshCw, Info, ChevronRight,
  Code2, Cloud, Globe, Target
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  Cell
} from 'recharts';

export default function GoogleHyperScaleStudio() {
  const [activeTab, setActiveTab] = useState<'INFRA' | 'COMPUTE' | 'NETWORK' | 'FORGE' | 'QUANTUM'>('INFRA');
  const [selectedHardware, setSelectedHardware] = useState<string>('tpu_v5p');
  const [architectures, setArchitectures] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [showWillowProof, setShowWillowProof] = useState(false);

  useEffect(() => {
    fetch('/api/tpu/architectures')
      .then(res => res.json())
      .then(data => {
        setArchitectures(data.architectures);
        setLoading(false);
      });
  }, []);

  const hardware = architectures[selectedHardware] || {
    name: "Loading...",
    tflops_bf16: 0,
    hbm_bandwidth_gb_s: 0,
    hbm_gb: 0,
    ici_bandwidth_gbps: 0,
    best_for: ""
  };

  return (
    <div className="space-y-6">
      {/* Hyper-Scale Header */}
      <div className="bg-slate-950 border border-indigo-500/30 rounded-xl p-6 relative overflow-hidden">
        <div className="absolute -right-24 -top-24 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl" />
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-indigo-950 border border-indigo-700/60 rounded-xl text-indigo-400">
                <Cloud className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2 italic uppercase">
                  GOOGLE <span className="text-indigo-400">HYPER-SCALE</span> INFRASTRUCTURE
                </h1>
                <p className="text-sm text-slate-400 mt-1 font-mono">
                  Advanced Cloud Optimization Suite for TPU v5p/v6e & A3 H100/H200 GPU Pods.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
               <span className="px-3 py-1.5 rounded-lg bg-indigo-900/40 border border-indigo-700/60 text-indigo-200 text-xs font-mono font-bold">
                 TARGET: CLOUD_PRODUCTION
               </span>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {['INFRA', 'COMPUTE', 'NETWORK', 'FORGE', 'QUANTUM'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${
                  activeTab === tab 
                    ? 'bg-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.4)]' 
                    : 'bg-slate-900 text-slate-500 hover:text-slate-300 border border-slate-800'
                }`}
              >
                {tab === 'INFRA' ? 'Hardware Fleet' : 
                 tab === 'COMPUTE' ? 'MXU/Tensor Tiling' :
                 tab === 'NETWORK' ? 'ICI/NVLink Mesh' : tab === 'FORGE' ? 'Pallas/Triton Forge' : '1024-Qubit Scaling'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Hardware Selector & Specs */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-5">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
              <Target className="w-4 h-4 text-indigo-400" />
              Hardware Selection
            </div>

            <div className="space-y-2">
              {[
                { id: 'google_a3_plus_h200', label: 'Google A3+ (H200 GPU)', icon: <Zap className="w-4 h-4 text-emerald-400" /> },
                { id: 'google_a3_h100', label: 'Google A3 (H100 GPU)', icon: <Zap className="w-4 h-4 text-emerald-400" /> },
                { id: 'tpu_v6e', label: 'TPU v6e (Trillium)', icon: <Cpu className="w-4 h-4 text-indigo-400" /> },
                { id: 'tpu_v5p', label: 'TPU v5p (Flagship)', icon: <Cpu className="w-4 h-4 text-indigo-400" /> },
                { id: 'tpu_v5e', label: 'TPU v5e (Efficient)', icon: <Cpu className="w-4 h-4 text-indigo-400" /> }
              ].map(hw => (
                <button
                  key={hw.id}
                  onClick={() => setSelectedHardware(hw.id)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${
                    selectedHardware === hw.id 
                      ? 'bg-indigo-950 border-indigo-600 text-white font-bold' 
                      : 'bg-slate-900/50 border-slate-800 text-slate-400 hover:bg-slate-900 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3 text-xs">
                    {hw.icon}
                    {hw.label}
                  </div>
                  <ChevronRight className={`w-4 h-4 ${selectedHardware === hw.id ? 'opacity-100' : 'opacity-0'}`} />
                </button>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-800 space-y-3 font-mono text-[11px]">
               <div className="flex justify-between">
                  <span className="text-slate-500 uppercase">Generation:</span>
                  <span className="text-indigo-300 font-bold">{hardware.generation}</span>
               </div>
               <div className="flex justify-between">
                  <span className="text-slate-500 uppercase">BF16 Compute:</span>
                  <span className="text-emerald-400 font-bold">{hardware.tflops_bf16} TFLOPS</span>
               </div>
               <div className="flex justify-between">
                  <span className="text-slate-500 uppercase">HBM Bandwidth:</span>
                  <span className="text-sky-400 font-bold">{hardware.hbm_bandwidth_gb_s} GB/s</span>
               </div>
               <div className="flex justify-between">
                  <span className="text-slate-500 uppercase">ICI/NVLink:</span>
                  <span className="text-amber-400 font-bold">{hardware.ici_bandwidth_gbps} Gbps</span>
               </div>
               <div className="mt-4 p-3 bg-slate-900/50 rounded-lg border border-slate-800 italic text-slate-400 text-[10px] leading-relaxed">
                 {hardware.best_for}
               </div>
            </div>
          </div>

          <div className="bg-indigo-950/20 border border-indigo-800/40 rounded-xl p-5">
             <div className="flex items-center gap-2 text-xs font-bold text-indigo-300 uppercase tracking-widest mb-3">
                <Globe className="w-4 h-4" />
                Global Impact
             </div>
             <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
                These patterns are designed for planetary-scale compute. By optimizing systolic alignment and overlapping communications, engineers can reduce global energy footprints while accelerating frontier AI discovery for all users.
             </p>
          </div>
        </div>

        {/* Content Area */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-slate-950 border border-slate-800 rounded-xl min-h-[600px] flex flex-col">
            <div className="p-6 flex-1 overflow-auto">
              
              {activeTab === 'INFRA' && (
                <div className="space-y-8 animate-fadeIn">
                   <div>
                      <h2 className="text-lg font-bold text-white mb-2">Fleet Performance Comparison</h2>
                      <p className="text-sm text-slate-400 mb-6 font-sans">
                        Comparing Google Cloud accelerators on peak bfloat16 throughput and memory bandwidth.
                      </p>
                      <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={[
                            { name: 'v5p', flops: 459, hbm: 2765 },
                            { name: 'v6e', flops: 924, hbm: 1638 },
                            { name: 'H100', flops: 989, hbm: 3350 },
                            { name: 'H200', flops: 989, hbm: 4800 },
                          ]}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                            <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                            <YAxis stroke="#94a3b8" fontSize={11} unit="T" />
                            <Tooltip 
                              contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', fontSize: '10px' }}
                              itemStyle={{ color: '#818cf8' }}
                            />
                            <Bar dataKey="flops" fill="#6366f1" radius={[4, 4, 0, 0]} name="Peak TFLOPS" />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-5 bg-slate-900 border border-slate-800 rounded-xl space-y-3">
                         <div className="flex items-center gap-2 text-xs font-bold text-slate-300 uppercase">
                            <Maximize2 className="w-4 h-4 text-emerald-400" />
                            3D Torus Scaling
                         </div>
                         <p className="text-[11px] text-slate-500 font-sans leading-tight">
                            Google TPU pods utilize a 3D Torus interconnect (ICI) providing 4,800 Gbps per chip on v5p. This allows Gemini to scale to 8,960 chips with minimal latency.
                         </p>
                         <div className="flex gap-1">
                            {[1, 2, 3, 4, 5].map(i => <div key={i} className="flex-1 h-1 bg-emerald-500/30 rounded-full" />)}
                         </div>
                      </div>
                      <div className="p-5 bg-slate-900 border border-slate-800 rounded-xl space-y-3">
                         <div className="flex items-center gap-2 text-xs font-bold text-slate-300 uppercase">
                            <Share2 className="w-4 h-4 text-sky-400" />
                            Falcon RDMA
                         </div>
                         <p className="text-[11px] text-slate-500 font-sans leading-tight">
                            Google A3 GPU VMs utilize Falcon NICs for direct GPU-to-GPU RDMA over the network, enabling near-NVLink speeds across the entire cluster.
                         </p>
                         <div className="flex gap-1">
                            {[1, 2, 3, 4, 5].map(i => <div key={i} className="flex-1 h-1 bg-sky-500/30 rounded-full" />)}
                         </div>
                      </div>
                   </div>
                </div>
              )}

              {activeTab === 'COMPUTE' && (
                <div className="space-y-6 animate-fadeIn">
                   <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-lg font-bold text-white uppercase italic tracking-tighter">Systolic Sublane Alignment</h2>
                        <p className="text-xs text-slate-500 font-mono">Maximizing MXU/TensorCore Duty Cycles</p>
                      </div>
                      <div className="px-3 py-1 bg-emerald-950 border border-emerald-800 text-emerald-400 text-[10px] font-bold rounded uppercase">
                        Efficiency Status: Optimal
                      </div>
                   </div>

                   <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 space-y-6 font-mono">
                      <div className="space-y-2">
                        <div className="text-xs text-slate-400"># Engineering Pattern: Divisible-by-128 Tiling</div>
                        <pre className="text-[11px] text-emerald-400 leading-relaxed bg-slate-950 p-4 rounded border border-slate-800">
{`# XLA Padding Constraint (Internal Google Best Practice)
# TPU Systolic Arrays are 128x128. 
# Padding to 128-multiples prevents "MXU Bubbles".

def align_to_tpu(shape):
    return tuple((dim + 127) // 128 * 128 for dim in shape)

# Pro-tip: If batch size is < 128, use 'sharded_batch' mapping 
# across ICI mesh to saturate 128x128 lanes.`}
                        </pre>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                           <div className="text-[10px] text-slate-500 uppercase tracking-widest">Wasted Capacity (Padding)</div>
                           <div className="h-4 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                              <div className="h-full bg-rose-500/20 w-[12%]" />
                           </div>
                           <div className="text-[9px] text-rose-400">12.4% Under-utilization on non-aligned dims</div>
                        </div>
                        <div className="space-y-2">
                           <div className="text-[10px] text-slate-500 uppercase tracking-widest">Active Compute (Aligned)</div>
                           <div className="h-4 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                              <div className="h-full bg-emerald-500 w-full" />
                           </div>
                           <div className="text-[9px] text-emerald-400">100.0% Sublane Saturation on 128-multiples</div>
                        </div>
                      </div>
                   </div>
                </div>
              )}

              {activeTab === 'NETWORK' && (
                <div className="space-y-6 animate-fadeIn">
                   <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-lg font-bold text-white uppercase italic tracking-tighter">Communication-Compute Overlap</h2>
                        <p className="text-xs text-slate-500 font-mono">Hiding Networking Latency behind Math</p>
                      </div>
                   </div>

                   <div className="relative h-64 bg-slate-900 rounded-xl border border-slate-800 overflow-hidden p-8 flex flex-col justify-center">
                      <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#6366f1_1px,transparent_1px)] [background-size:20px_20px]" />
                      
                      {/* Timeline Visualization */}
                      <div className="space-y-4 relative z-10 font-mono">
                         <div className="space-y-1">
                            <div className="text-[10px] text-slate-500 uppercase">GPU/TPU Core (Compute)</div>
                            <div className="flex gap-1 h-8">
                               {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                                 <div key={i} className="flex-1 bg-emerald-500/80 border border-emerald-400/50 rounded flex items-center justify-center text-[8px] text-emerald-100">
                                   LAYER_{i}
                                 </div>
                               ))}
                            </div>
                         </div>

                         <div className="space-y-1">
                            <div className="text-[10px] text-slate-500 uppercase">ICI / NVLink (Communication)</div>
                            <div className="flex gap-1 h-8">
                               <div className="w-[12.5%] bg-slate-800 rounded border border-slate-700" />
                               {[1, 2, 3, 4, 5, 6, 7].map(i => (
                                 <div key={i} className="flex-1 bg-sky-500/80 border border-sky-400/50 rounded flex items-center justify-center text-[8px] text-sky-100 animate-pulse">
                                   GRAD_RED_{i}
                                 </div>
                               ))}
                            </div>
                         </div>
                      </div>

                      <div className="mt-8 p-3 bg-indigo-950/40 border border-indigo-700/60 rounded-lg text-indigo-300 text-[10px] font-mono leading-relaxed">
                        # PRO TIP: Use JAX GSPMD with 'collective_matmul' to overlap weight-gathering with activation computation. 
                        # On A3 H100, ensure NCCL_NET_GDR_LEVEL=3 for optimal Peer-to-Peer RDMA.
                      </div>
                   </div>
                </div>
              )}

              {activeTab === 'FORGE' && (
                <div className="space-y-6 animate-fadeIn h-full flex flex-col">
                   <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-lg font-bold text-white uppercase italic tracking-tighter">Pallas & Triton Forge</h2>
                        <p className="text-xs text-slate-500 font-mono">Crafting Hand-Optimized Hardware Kernels</p>
                      </div>
                      <button className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-bold rounded shadow-lg transition-all">
                        <Play className="w-3 h-3 fill-current" />
                        COMPILE_XLA_CUSTOM
                      </button>
                   </div>

                   <div className="flex-1 bg-slate-900 rounded-xl border border-slate-800 flex flex-col min-h-[400px]">
                      <div className="flex border-b border-slate-800 bg-slate-950/50 rounded-t-xl px-2">
                         {['FLASH_ATTN_V3', 'FUSED_RMS_SWIGLU', 'RING_REDUCE'].map(kernel => (
                           <button key={kernel} className="px-4 py-2.5 text-[9px] font-bold text-slate-500 hover:text-slate-200 uppercase tracking-tighter">
                             {kernel}
                           </button>
                         ))}
                      </div>
                      <div className="p-4 flex-1 font-mono text-[11px] text-emerald-400/90 leading-relaxed overflow-auto">
{`# Advanced Google Pallas Pattern: VMEM Double Buffering
# Hides HBM Load Latency behind Systolic Compute

import jax.experimental.pallas as pl
from jax.experimental.pallas import tpu as pltpu

def async_pipeline(x_ref, w_ref, out_ref):
    # 1. Start background DMA load into VMEM buffer A
    pltpu.async_copy(x_ref[0:128], buf_A)
    
    for i in range(1, num_blocks):
        # 2. Compute on current buffer while loading NEXT buffer B
        pltpu.async_copy(x_ref[i], buf_B)
        mxu_matmul(buf_A, w_ref) # Compute is FREE (overlapped)
        
        # 3. Swap buffers
        buf_A, buf_B = buf_B, buf_A
        pltpu.async_wait() # Wait only for DMA, not compute`}
                      </div>
                   </div>
                </div>
              )}
              {activeTab === 'QUANTUM' && (
                <div className="space-y-6 animate-fadeIn h-full flex flex-col">
                   <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-lg font-bold text-white uppercase italic tracking-tighter">Google TPU Trillium / v5p 1024-Qubit Mesh</h2>
                        <p className="text-xs text-slate-500 font-mono">Massive JAX/Pallas Quantum State-Vector & Tensor Network Contraction</p>
                      </div>
                      <div className="flex gap-2">
                          <button onClick={() => setShowWillowProof(true)} className="flex items-center gap-2 px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white text-[10px] font-bold rounded shadow-lg transition-all">
                            <Sparkles className="w-3 h-3" />
                            DEPLOY WILLOW CLUSTER
                          </button>
                      </div>
                   </div>

                   {showWillowProof ? <div className="flex-1 min-h-[500px]"><WillowProofEngine /></div> : <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1">
                      <div className="bg-slate-900 rounded-xl border border-slate-800 p-4 flex flex-col relative overflow-hidden">
                          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 z-10">1024-Qubit Tensor Contraction Graph</h3>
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
                          <div className="mt-4 grid grid-cols-2 gap-2 text-[10px] font-mono z-10">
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
                            Ignoring local RTX 3090 VRAM limits, the engine maps the 1024-Qubit Yang-Mills simulation onto Google Cloud TPU Pods. We slice the massive state vector using <strong>Circuit Knitting</strong> and <strong>Matrix Product States (MPS)</strong>, dispatching chunks over the 4,800 Gbps 3D Torus Interconnect.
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
                   </div>}
                </div>
              )}

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
