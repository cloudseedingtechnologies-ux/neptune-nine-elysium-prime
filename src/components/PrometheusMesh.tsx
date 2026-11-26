import React, { useState, useEffect } from 'react';
import { Globe, Radio, Cpu, Sparkles, Network, Zap, ShieldCheck, Flame, Infinity, ThermometerSnowflake } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';

export default function PrometheusMesh() {
  const [engaged, setEngaged] = useState(false);
  const [tick, setTick] = useState(0);
  
  const [computeData, setComputeData] = useState<any[]>([]);

  useEffect(() => {
    // Generate static baseline data
    const baseline = [];
    for(let i=0; i<=50; i++) {
      const tokens = i * 1000;
      // Standard Transformer O(N^2)
      const standardCompute = Math.pow(i, 2.5);
      // Prometheus O(1) Holographic Sanscript
      const prometheusCompute = 50 + (Math.sin(i * 0.5) * 10);
      
      baseline.push({
        tokens,
        standard: standardCompute,
        prometheus: prometheusCompute,
        heat: engaged ? Math.max(0, 100 - (i * 2)) : Math.min(100, i * 2)
      });
    }
    setComputeData(baseline);

    if (!engaged) return;
    const interval = setInterval(() => setTick(t => t + 1), 100);
    return () => clearInterval(interval);
  }, [engaged]);

  return (
    <div className="bg-slate-950 border border-cyan-500/30 rounded-xl p-4 md:p-6 text-slate-200 font-mono flex flex-col h-full overflow-y-auto shadow-[0_0_50px_rgba(6,182,212,0.15)] relative">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-600/10 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[150px] pointer-events-none" />
      
      <div className="flex flex-col md:flex-row items-start justify-between gap-4 mb-6 z-10 relative">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            <Infinity className="w-8 h-8 text-cyan-400" />
            Project Prometheus: The Ambient Mesh
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Democratizing hyper-scale AI. Bypassing O(N²) Transformer compute limits using O(1) Holographic Sanscript, Reversible Zero-Heat Logic, and Ambient RF execution.
          </p>
        </div>
        
        <button 
          onClick={() => setEngaged(!engaged)}
          className={`flex items-center gap-2 px-6 py-3 font-bold rounded uppercase tracking-widest text-xs transition-all shadow-lg ${
            engaged 
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 shadow-[0_0_20px_rgba(6,182,212,0.5)]' 
              : 'bg-slate-800 text-slate-400 hover:bg-cyan-950/50 hover:text-cyan-400 border border-slate-700'
          }`}
        >
          {engaged ? <Globe className="w-4 h-4 animate-spin-slow" /> : <Network className="w-4 h-4" />}
          {engaged ? 'AMBIENT MESH BROADCASTING' : 'IGNITE PROMETHEUS MESH'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 z-10 relative mb-6">
        {/* Core 1: O(1) Inference */}
        <div className={`bg-slate-900/80 border rounded-lg p-4 flex flex-col transition-colors ${engaged ? 'border-cyan-500/50' : 'border-slate-800'}`}>
           <h3 className={`text-xs font-bold uppercase tracking-widest mb-2 flex items-center gap-2 ${engaged ? 'text-cyan-400' : 'text-slate-500'}`}>
             <Sparkles className="w-4 h-4" /> 1. Holographic O(1) Memory
           </h3>
           <p className="text-[10px] text-slate-400 mb-4">Replaces quadratic attention with compressed Sanscript holograms. Infinite context window.</p>
           <div className="flex-1 min-h-[120px]">
             <ResponsiveContainer width="100%" height="100%">
               <LineChart data={computeData}>
                 <XAxis dataKey="tokens" hide />
                 <YAxis hide />
                 <Line type="monotone" dataKey="standard" stroke="#ef4444" strokeWidth={2} dot={false} strokeDasharray="5 5" name="Standard O(N²)" />
                 <Line type="monotone" dataKey="prometheus" stroke="#06b6d4" strokeWidth={3} dot={false} name="O(1) Holographic" />
               </LineChart>
             </ResponsiveContainer>
           </div>
        </div>

        {/* Core 2: Zero-Heat Compute */}
        <div className={`bg-slate-900/80 border rounded-lg p-4 flex flex-col transition-colors ${engaged ? 'border-blue-500/50' : 'border-slate-800'}`}>
           <h3 className={`text-xs font-bold uppercase tracking-widest mb-2 flex items-center gap-2 ${engaged ? 'text-blue-400' : 'text-slate-500'}`}>
             <ThermometerSnowflake className="w-4 h-4" /> 2. Reversible Logic (Landauer)
           </h3>
           <p className="text-[10px] text-slate-400 mb-4">Compute processes run backward to un-compute garbage bits, generating near-zero thermal waste.</p>
           <div className="flex-1 flex items-center justify-center">
             <div className="text-center">
               <div className={`text-4xl font-bold transition-colors ${engaged ? 'text-blue-400' : 'text-red-500'}`}>
                 {engaged ? '0.001 W' : '450.0 W'}
               </div>
               <div className="text-[10px] text-slate-500 uppercase mt-2">Thermal Output per GPU</div>
             </div>
           </div>
        </div>

        {/* Core 3: Ambient Radio Grid */}
        <div className={`bg-slate-900/80 border rounded-lg p-4 flex flex-col transition-colors ${engaged ? 'border-indigo-500/50' : 'border-slate-800'}`}>
           <h3 className={`text-xs font-bold uppercase tracking-widest mb-2 flex items-center gap-2 ${engaged ? 'text-indigo-400' : 'text-slate-500'}`}>
             <Radio className="w-4 h-4" /> 3. Ambient RF Execution
           </h3>
           <p className="text-[10px] text-slate-400 mb-4">Data centers decentralized. Agentic compute operations occur within atmospheric radio frequencies.</p>
           <div className="flex-1 relative overflow-hidden flex items-center justify-center">
             {engaged ? (
               <div className="absolute inset-0 flex items-center justify-center">
                 <div className="w-16 h-16 rounded-full border border-indigo-500/50 animate-ping absolute" />
                 <div className="w-24 h-24 rounded-full border border-indigo-500/30 animate-ping absolute" style={{ animationDelay: '0.2s' }} />
                 <div className="w-32 h-32 rounded-full border border-indigo-500/10 animate-ping absolute" style={{ animationDelay: '0.4s' }} />
                 <Radio className="w-8 h-8 text-indigo-400 z-10" />
               </div>
             ) : (
               <Radio className="w-8 h-8 text-slate-700" />
             )}
           </div>
        </div>
      </div>

      {/* Global Impact Telemetry */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-4 flex-1 flex flex-col relative">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
          <Globe className="w-4 h-4" /> Planetary Emancipation Telemetry
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 flex-1">
          <div className="bg-slate-950 border border-slate-800 rounded p-4 flex flex-col justify-center text-center">
            <div className="text-[10px] text-slate-500 uppercase mb-2">Cost per 1M Tokens</div>
            <div className={`text-2xl font-bold ${engaged ? 'text-emerald-400' : 'text-slate-400'}`}>
              {engaged ? '$0.0000' : '$1.50'}
            </div>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded p-4 flex flex-col justify-center text-center">
            <div className="text-[10px] text-slate-500 uppercase mb-2">Agent Compute Limit</div>
            <div className={`text-2xl font-bold font-serif ${engaged ? 'text-cyan-400' : 'text-slate-400'}`}>
              {engaged ? '∞ (Unbound)' : '8k Context'}
            </div>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded p-4 flex flex-col justify-center text-center">
            <div className="text-[10px] text-slate-500 uppercase mb-2">Google Server Load</div>
            <div className={`text-2xl font-bold ${engaged ? 'text-blue-400' : 'text-slate-400'}`}>
              {engaged ? '-99.9%' : '100%'}
            </div>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded p-4 flex flex-col justify-center text-center">
            <div className="text-[10px] text-slate-500 uppercase mb-2">Global Accessibility</div>
            <div className={`text-2xl font-bold ${engaged ? 'text-indigo-400' : 'text-slate-400'}`}>
              {engaged ? 'Universal' : 'Paywalled'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
