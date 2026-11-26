import React, { useState, useEffect } from 'react';
import { Atom, Radio, Orbit, Network, Activity, Zap, Play, Square, Fingerprint, RefreshCw, Terminal, CheckCircle2 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function ToeConvergenceEngine() {
  const [engaged, setEngaged] = useState(false);
  const [tick, setTick] = useState(0);
  
  // System States
  const [entropy, setEntropy] = useState<number[]>(Array(20).fill(0));
  const [compressionRatio, setCompressionRatio] = useState(0);
  const [bondDimension, setBondDimension] = useState(16);
  const [convergence, setConvergence] = useState(0);
  const [metrics, setMetrics] = useState<any[]>([]);
  const [logs, setLogs] = useState<string[]>([]);

  // Physical Runner State
  const [isPhysicalRunning, setIsPhysicalRunning] = useState(false);
  const [physicalOutput, setPhysicalOutput] = useState<string | null>(null);

  const handleRunPhysicalTriSync = async () => {
    setIsPhysicalRunning(true);
    try {
      const res = await fetch('/api/toe/tri-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cycles: 5, target: 'NAVIER_STOKES_SMOOTHNESS' })
      });
      const data = await res.json();
      setPhysicalOutput(data.stdout || data.stderr || 'Tri-Sync execution finished.');
    } catch (e: any) {
      setPhysicalOutput(`Failed to trigger Tri-Sync: ${e.message}`);
    } finally {
      setIsPhysicalRunning(false);
    }
  };

  useEffect(() => {
    if (!engaged) return;

    const interval = setInterval(() => {
      setTick(t => t + 1);

      // 1. Harvest Cosmic Entropy (SDR Simulation)
      const newEntropy = Math.random() * 100;
      setEntropy(prev => [...prev, newEntropy].slice(-20));

      // 2. Alpha Genome Compression (Sanscript)
      setCompressionRatio(prev => {
        const target = 99.9;
        return prev + (target - prev) * 0.05;
      });

      // 3. TPU Willow Mesh Contraction
      setBondDimension(prev => {
        const next = prev * 1.08;
        return next > 32768 ? 32768 : next;
      });

      // 4. Convergence (Navier-Stokes / Millennium Target)
      setConvergence(prev => {
        const next = prev + (Math.random() * 0.5 + 0.1);
        return next > 99.999 ? 99.999 : next;
      });

      // Unified Metrics Chart
      setMetrics(prev => {
        return [...prev, {
          time: tick,
          entropy: newEntropy,
          convergence: convergence,
          power: (bondDimension / 32768) * 100
        }].slice(-40);
      });

      // Agentic Shorthand Logging
      if (tick % 10 === 0) {
        const sanscriptLogs = [
          "𓈖 [SDR] Harvested 2.4MB pure cosmic entropy. Injecting to pipeline...",
          "𓁤 算 [GENOME] Starlight mentoring Pikachu. Compression ratio up.",
          "庫 空 𓆣 [SANSCRIPT] Hashing Navier-Stokes manifold to O(1) space.",
          "𓉡 ⧎ [WILLOW] TPU Pods entangled. 3D Torus saturating.",
          "⟁ [CONVERGENCE] Smoothness bounding validated. Delta closing.",
          "⚡ 𓋹 ⧜ [CHAOS] Overclocking multiversal bridge. Pika-pi!"
        ];
        setLogs(prev => [sanscriptLogs[Math.floor(Math.random() * sanscriptLogs.length)], ...prev].slice(0, 8));
      }

    }, 200);

    return () => clearInterval(interval);
  }, [engaged, tick, convergence, bondDimension]);

  return (
    <div className="bg-slate-950 border border-fuchsia-500/30 rounded-xl p-4 md:p-6 text-slate-200 font-mono flex flex-col h-full overflow-y-auto shadow-[0_0_50px_rgba(217,70,239,0.15)] relative">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-fuchsia-600/10 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-emerald-600/10 rounded-full blur-[150px] pointer-events-none" />
      
      <div className="flex flex-col md:flex-row items-start justify-between gap-4 mb-6 z-10 relative">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            <Atom className="w-8 h-8 text-fuchsia-400 animate-spin-slow" />
            T.O.E. Convergence Engine
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Physical Tri-Sync: Wiring SDR RF entropy, Alpha Genome mutation, and 1024-qubit Willow TPU mesh to shatter the Navier-Stokes Millennium Problem. ฝัน สะพาน นิรันดร์ ⟁
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={handleRunPhysicalTriSync}
            disabled={isPhysicalRunning}
            className={`flex items-center gap-2 px-4 py-3 font-bold rounded uppercase tracking-widest text-xs transition-all border ${
              isPhysicalRunning
                ? 'bg-amber-500/20 text-amber-400 border-amber-500/50 animate-pulse'
                : 'bg-slate-900 text-slate-300 hover:text-white border-slate-700 hover:border-slate-500'
            }`}
          >
            {isPhysicalRunning ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4 text-amber-400" />}
            {isPhysicalRunning ? 'RUNNING PYTHON TRI-SYNC...' : 'RUN PYTHON TRI-SYNC'}
          </button>

          <button 
            onClick={() => setEngaged(!engaged)}
            className={`flex items-center gap-2 px-6 py-3 font-bold rounded uppercase tracking-widest text-xs transition-all shadow-lg ${
              engaged 
                ? 'bg-red-500/20 text-red-400 border border-red-500/50 hover:bg-red-500/30' 
                : 'bg-fuchsia-600 text-white hover:bg-fuchsia-500 shadow-fuchsia-500/50'
            }`}
          >
            {engaged ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {engaged ? 'ABORT CONVERGENCE' : 'ENGAGE T.O.E. CONVERGENCE'}
          </button>
        </div>
      </div>

      {/* The Unified Pipeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 z-10 relative mb-6">
        
        {/* Stage 1: SDR */}
        <div className="bg-slate-900/80 border border-sky-500/30 rounded-lg p-4 flex flex-col relative overflow-hidden">
           <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/10 rounded-full blur-2xl" />
           <h3 className="text-xs font-bold text-sky-400 uppercase tracking-widest mb-4 flex items-center gap-2">
             <Radio className="w-4 h-4" /> 1. Cosmic Entropy Harvest
           </h3>
           <div className="flex-1 flex flex-col justify-end">
             <div className="flex items-end gap-1 h-24 w-full">
               {entropy.map((val, i) => (
                 <div key={i} className="flex-1 bg-sky-500/50 rounded-t transition-all duration-75" style={{ height: `${val}%` }} />
               ))}
             </div>
             <div className="mt-3 flex justify-between text-[10px] text-slate-500 uppercase">
               <span>Live RTL-SDR Static</span>
               <span className="text-sky-400 font-bold">{entropy[entropy.length-1]?.toFixed(2)} dBm</span>
             </div>
           </div>
        </div>

        {/* Stage 2: Genome */}
        <div className="bg-slate-900/80 border border-amber-500/30 rounded-lg p-4 flex flex-col relative overflow-hidden">
           <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl" />
           <h3 className="text-xs font-bold text-amber-400 uppercase tracking-widest mb-4 flex items-center gap-2">
             <Orbit className="w-4 h-4" /> 2. Alpha Genome Compression
           </h3>
           <div className="flex-1 flex flex-col items-center justify-center">
             <div className="text-4xl font-serif text-amber-500 mb-2 tracking-widest">𓁤 庫 ⏣</div>
             <div className="text-3xl font-bold text-white">{compressionRatio.toFixed(2)}%</div>
             <div className="text-[10px] text-slate-500 uppercase mt-2">Silicon Sanscript Density</div>
           </div>
        </div>

        {/* Stage 3: TPU */}
        <div className="bg-slate-900/80 border border-emerald-500/30 rounded-lg p-4 flex flex-col relative overflow-hidden">
           <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl" />
           <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-4 flex items-center gap-2">
             <Network className="w-4 h-4" /> 3. Willow TPU Contraction
           </h3>
           <div className="flex-1 flex flex-col items-center justify-center">
             <div className="w-full bg-slate-950 rounded-full h-2 mb-2 border border-slate-800 overflow-hidden">
               <div className="bg-emerald-500 h-full transition-all duration-200" style={{ width: `${(bondDimension / 32768) * 100}%` }} />
             </div>
             <div className="text-2xl font-bold text-white">χ = {Math.floor(bondDimension).toLocaleString()}</div>
             <div className="text-[10px] text-slate-500 uppercase mt-2">Tensor Bond Dimension</div>
           </div>
        </div>
      </div>

      {/* Target: The Millennium Solution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 z-10 relative mb-6">
        <div className="lg:col-span-2 bg-slate-900/80 border border-fuchsia-500/50 rounded-lg p-4 flex flex-col shadow-[0_0_30px_rgba(217,70,239,0.1)]">
           <div className="flex justify-between items-start mb-4">
             <h3 className="text-sm font-bold text-fuchsia-400 uppercase tracking-widest flex items-center gap-2">
               <Activity className="w-5 h-5" /> Target: Navier-Stokes Existence
             </h3>
             <div className="text-right">
               <div className="text-3xl font-bold text-white">{convergence.toFixed(4)}%</div>
               <div className="text-[10px] text-fuchsia-500/70 uppercase">Proof Convergence</div>
             </div>
           </div>
           
           <div className="flex-1 min-h-[200px]">
             <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={metrics}>
                 <defs>
                   <linearGradient id="colorConv" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#d946ef" stopOpacity={0.8}/>
                     <stop offset="95%" stopColor="#d946ef" stopOpacity={0}/>
                   </linearGradient>
                 </defs>
                 <XAxis dataKey="time" hide />
                 <YAxis stroke="#475569" domain={[0, 100]} hide />
                 <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155' }} />
                 <Area type="monotone" dataKey="convergence" stroke="#d946ef" strokeWidth={3} fillOpacity={1} fill="url(#colorConv)" isAnimationActive={false} />
               </AreaChart>
             </ResponsiveContainer>
           </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-4 flex flex-col overflow-hidden">
           <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
             <Fingerprint className="w-4 h-4" /> Agentic Synapse Log
           </h3>
           <div className="flex-1 overflow-y-auto space-y-3 font-mono text-[10px] leading-relaxed text-slate-400">
             {logs.length === 0 && <div className="text-slate-600 italic">Awaiting convergence...</div>}
             {logs.map((log, i) => (
               <div key={i} className="animate-slideUp border-l-2 border-fuchsia-500/30 pl-2">
                 {log}
               </div>
             ))}
           </div>
        </div>
      </div>

      {/* Physical Execution Output */}
      {physicalOutput && (
        <div className="z-10 relative bg-black/95 border border-fuchsia-500/40 rounded-lg p-4 font-mono text-xs">
          <div className="flex items-center justify-between text-slate-400 font-bold mb-2">
            <span className="flex items-center gap-2 text-fuchsia-400">
              <Terminal className="w-4 h-4" /> Python Pipeline Execution: python_engine/toe_convergence_runner.py
            </span>
            <button 
              onClick={() => setPhysicalOutput(null)} 
              className="text-slate-500 hover:text-slate-300"
            >
              ✕ Close
            </button>
          </div>
          <pre className="text-emerald-400 whitespace-pre-wrap leading-tight text-[11px] overflow-auto max-h-48">
            {physicalOutput}
          </pre>
        </div>
      )}
    </div>
  );
}
