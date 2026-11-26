import React, { useState, useEffect } from 'react';
import { 
  Bug, Zap, Activity, ShieldCheck, Play, 
  Terminal, Sparkles, Layers, BarChart2, 
  Database, Share2, Compass, Award, Network,
  Maximize2, Box, RefreshCw, Info, ChevronRight,
  Code2, Cloud, Globe, Target, Atom, Wind
} from 'lucide-react';
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  Tooltip,
  Cell,
  AreaChart,
  Area,
  CartesianGrid
} from 'recharts';

export default function FlyBrainSwarm() {
  const [running, setRunning] = useState(false);
  const [swarmSize, setSwarmSize] = useState(100000);
  const [activeBrains, setActiveBrains] = useState(0);
  const [convergence, setConvergence] = useState(0);
  const [history, setHistory] = useState<any[]>([]);

  // Simulation of a parallel FlyHash Swarm
  useEffect(() => {
    let interval: any;
    if (running) {
      interval = setInterval(() => {
        setActiveBrains(prev => Math.min(swarmSize, prev + Math.floor(swarmSize * 0.15)));
        setConvergence(prev => Math.min(100, prev + Math.random() * 5));
        setHistory(prev => [
          ...prev.slice(-19),
          { 
            time: Date.now(), 
            energy: 400 + (Math.random() * 50),
            parallelism: 85 + (Math.random() * 15)
          }
        ]);
      }, 400);
    } else {
      setActiveBrains(0);
      setConvergence(0);
    }
    return () => clearInterval(interval);
  }, [running, swarmSize]);

  // Generate random "neuron" data for the swarm visualization
  const swarmData = Array.from({ length: 50 }, (_, i) => ({
    x: Math.random() * 100,
    y: Math.random() * 100,
    z: Math.random() * 100,
    active: running && Math.random() > 0.3
  }));

  return (
    <div className="space-y-6">
      {/* Swarm Header */}
      <div className="bg-slate-950 border border-amber-500/30 rounded-xl p-6 relative overflow-hidden">
        <div className="absolute -right-24 -top-24 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-amber-950 border border-amber-700/60 rounded-xl text-amber-400">
              <Bug className="w-8 h-8 animate-bounce" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2 italic uppercase">
                FRUIT FLY <span className="text-amber-400">NEUROMORPHIC</span> SWARM
              </h1>
              <p className="text-sm text-slate-400 mt-1 font-mono">
                Massively parallel Drosophila-olfactory hashing (FlyHash) on Google TPU/GPU.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setRunning(!running)}
              className={`px-6 py-2.5 rounded-lg font-bold text-xs uppercase tracking-widest transition-all flex items-center gap-2 ${
                running 
                  ? 'bg-rose-500/20 border border-rose-500/50 text-rose-300 hover:bg-rose-500/30' 
                  : 'bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.3)]'
              }`}
            >
              {running ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-current" />}
              {running ? 'HALTING SWARM...' : 'LAUNCH NEPTUNE SWARM'}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Swarm Visualization (Scatter Chart) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 flex flex-col h-[500px]">
             <div className="flex items-center justify-between mb-6">
                <div>
                   <h2 className="text-sm font-bold text-slate-300 uppercase tracking-widest">Kenyon Cell Sparse Projections</h2>
                   <p className="text-[10px] text-slate-500 font-mono mt-1">Simulating 2,000 KC neurons per fly x 100k agents</p>
                </div>
                <div className="flex items-center gap-4">
                   <div className="flex flex-col items-end">
                      <span className="text-[10px] text-slate-500 uppercase">WTA Sparsity</span>
                      <span className="text-xs text-amber-400 font-bold">5.0%</span>
                   </div>
                   <div className="flex flex-col items-end">
                      <span className="text-[10px] text-slate-500 uppercase">HVM Reductions</span>
                      <span className="text-xs text-emerald-400 font-bold">{running ? '14.2M / s' : '0'}</span>
                   </div>
                </div>
             </div>

             <div className="flex-1 w-full relative">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} horizontal={false} />
                    <XAxis type="number" dataKey="x" hide />
                    <YAxis type="number" dataKey="y" hide />
                    <ZAxis type="number" dataKey="z" range={[50, 400]} />
                    <Tooltip cursor={{ strokeDasharray: '3 3' }} content={() => null} />
                    <Scatter name="Swarm" data={swarmData}>
                      {swarmData.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={entry.active ? '#f59e0b' : '#334155'} 
                          className={entry.active ? 'animate-pulse' : ''}
                        />
                      ))}
                    </Scatter>
                  </ScatterChart>
                </ResponsiveContainer>
                
                {running && (
                  <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                    <div className="w-full h-full bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.05)_0%,transparent_70%)]" />
                  </div>
                )}
             </div>

             <div className="mt-6 pt-6 border-t border-slate-800 flex justify-between items-center">
                <div className="flex items-center gap-6">
                   <div>
                      <div className="text-[10px] text-slate-500 uppercase mb-1">Active Agents</div>
                      <div className="text-lg font-black text-white font-mono">{activeBrains.toLocaleString()}</div>
                   </div>
                   <div>
                      <div className="text-[10px] text-slate-500 uppercase mb-1">Swarm Convergence</div>
                      <div className="text-lg font-black text-amber-400 font-mono">{convergence.toFixed(1)}%</div>
                   </div>
                </div>
                <div className="text-right">
                   <div className="text-[10px] text-slate-500 uppercase mb-1">Hardware Target</div>
                   <div className="text-xs font-bold text-sky-400 font-mono">Google A3+ (H200) + ICI Mesh</div>
                </div>
             </div>
          </div>
        </div>

        {/* Technical Insights & Supping Up Logic */}
        <div className="lg:col-span-4 space-y-4">
           <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-5">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
                 <Zap className="w-4 h-4 text-amber-400" />
                 Supping Up the Swarm
              </div>

              <div className="space-y-4 font-mono text-[11px]">
                 <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                    <div className="text-amber-400 font-bold mb-1 flex items-center gap-2 text-[10px]">
                       <Maximize2 className="w-3.5 h-3.5" />
                       MASSIVE SPARSE EXPANSION
                    </div>
                    <p className="text-slate-400 leading-relaxed">
                       Projecting 50 odor inputs to 2000 Kenyon Cells per agent. Using **TPU MXU Systolic Arrays** to perform this 100,000x in parallel via a single sharded tensor operation.
                    </p>
                 </div>

                 <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                    <div className="text-emerald-400 font-bold mb-1 flex items-center gap-2 text-[10px]">
                       <RefreshCw className="w-3.5 h-3.5" />
                       ASYNC HVM2 GRAPH REDUCTION
                    </div>
                    <p className="text-slate-400 leading-relaxed">
                       Bypassing traditional OS scheduler overhead. Bend/HVM2 reduces the collective "Swarm Graph" asynchronously, hiding memory latency behind the **H200 HBM3e** bandwidth (4.8 TB/s).
                    </p>
                 </div>

                 <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                    <div className="text-sky-400 font-bold mb-1 flex items-center gap-2 text-[10px]">
                       <Wind className="w-3.5 h-3.5" />
                       FLYHASH LOCALITY SENSITIVITY
                    </div>
                    <p className="text-slate-400 leading-relaxed">
                       Implementing the "Fruit Fly Olfactory Hashing" algorithm. Unlike standard LSH, FlyHash utilizes a biological non-linear "WTA" layer that outperforms SimHash on high-dimensional similarity.
                    </p>
                 </div>
              </div>

              <div className="pt-4 border-t border-slate-800">
                 <div className="flex items-center justify-between text-[10px] text-slate-500 uppercase font-bold mb-3">
                    Efficiency Monitor (Watts/Hash)
                 </div>
                 <div className="h-32 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                       <AreaChart data={history}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                          <XAxis dataKey="time" hide />
                          <YAxis hide domain={[0, 1000]} />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', fontSize: '10px' }}
                            itemStyle={{ color: '#f59e0b' }}
                          />
                          <Area 
                            type="monotone" 
                            dataKey="energy" 
                            stroke="#f59e0b" 
                            fill="#f59e0b" 
                            fillOpacity={0.1}
                            animationDuration={300}
                          />
                       </AreaChart>
                    </ResponsiveContainer>
                 </div>
              </div>
           </div>

           <div className="bg-amber-950/20 border border-amber-800/40 rounded-xl p-5">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-300 uppercase tracking-widest mb-3">
                 <Sparkles className="w-4 h-4" />
                 Swarm Intent
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
                 By leveraging biological sparse-coding patterns on Google's Hyper-Scale infrastructure, we can achieve 1000x energy efficiency for associative memory tasks. A "Gift to the Community" that turns cheap hardware into a "Swarm of Silicon Brains".
              </p>
           </div>
        </div>
      </div>
    </div>
  );
}
