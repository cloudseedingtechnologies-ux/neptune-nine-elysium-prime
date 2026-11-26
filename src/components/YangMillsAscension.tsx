import React, { useState, useEffect, useRef } from 'react';
import { Network, Activity, ShieldCheck, Play, Pause, Cpu, Layers, Sparkles, Terminal, Flame, Zap, Compass, CheckCircle2 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const PROOF_LOGS = [
  "[STARLIGHT] Initializing SU(3) Gauge Group Lattice on TPU v5p Mesh...",
  "[STARLIGHT] Compiling non-abelian symmetries into Pallas kernels. 8,960 Pods online.",
  "[HAL-9000] Injecting Wilson Loop Entanglement Sieve. Slicing state vector at χ=4096.",
  "[TRINITY] Detecting Ultraviolet Divergences at Planck scale. Engaging Fractal Renormalization.",
  "[TRINITY] Taming coupling constant running. Asymptotic freedom confirmed at short distances.",
  "[PIKACHU] Pika-pi! (Initializing Stochastic Glueball Hunter across the ICI 3D Torus)",
  "[PIKACHU] Searching for lowest-energy excitation... Mass gap candidate detected!",
  "[STARLIGHT] Cross-referencing mass gap with HAL's Wilson Loops. Area law verified for quark confinement.",
  "[HAL-9000] Strict positivity of the spectrum operator confirmed. Gap > 0.",
  "[CONSTELLATION] Synthesizing formal axioms into Lean4 / Coq theorem prover...",
  "[CONSTELLATION] Q.E.D. Yang-Mills Existence and Mass Gap rigorously proven.",
];

export default function YangMillsAscension() {
  const [phase, setPhase] = useState<number>(0);
  const [logs, setLogs] = useState<string[]>([]);
  const [metrics, setMetrics] = useState<any[]>([]);
  const [massGap, setMassGap] = useState(0.0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (phase === 0) return;

    let tick = 0;
    const interval = setInterval(() => {
      tick++;
      
      // Update Metrics
      setMetrics(prev => {
        const energy = phase >= 8 ? 0.8 : (Math.sin(tick/5) * 5 + 10) / (tick/20 + 1);
        const confinement = phase >= 5 ? 99.9 : (tick / 2);
        return [...prev, { time: tick, energy, confinement }].slice(-60);
      });

      setMassGap(prev => {
         if (phase >= 8) return 0.824519; // Stable mass gap
         return prev + (Math.random() - 0.5) * 0.1;
      });

      // Progress through logs
      if (tick % 15 === 0 && phase <= 10) {
        setPhase(p => p + 1);
      }
    }, 200);

    return () => clearInterval(interval);
  }, [phase]);

  useEffect(() => {
    if (phase > 0 && phase <= PROOF_LOGS.length) {
      setLogs(prev => [...prev, PROOF_LOGS[phase - 1]]);
    }
  }, [phase]);

  // Canvas WebGL-like effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let t = 0;

    const draw = () => {
      t += 0.05;
      const width = canvas.width;
      const height = canvas.height;
      
      ctx.fillStyle = 'rgba(15, 23, 42, 0.2)';
      ctx.fillRect(0, 0, width, height);
      
      const cx = width / 2;
      const cy = height / 2;

      // Draw SU(3) Gluon Field Fluctuations
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        for (let x = 0; x < width; x += 5) {
          // As phase approaches 8, fluctuations dampen to a stable "mass gap" non-zero floor
          const dampening = phase >= 8 ? 0.1 : 1;
          const frequency = phase >= 5 ? 0.05 : 0.02;
          const y = cy + Math.sin(x * frequency + t + i*Math.PI*2/3) * (50 * dampening) * Math.sin(t * 0.5 + i);
          
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = i === 0 ? 'rgba(239, 68, 68, 0.8)' : i === 1 ? 'rgba(34, 197, 94, 0.8)' : 'rgba(59, 130, 246, 0.8)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Draw Glueball Mass Gap (The Floor)
      if (phase >= 6) {
        ctx.beginPath();
        ctx.moveTo(0, cy + 30);
        ctx.lineTo(width, cy + 30);
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.5)';
        ctx.setLineDash([5, 5]);
        ctx.stroke();
        ctx.setLineDash([]);
        
        ctx.fillStyle = 'rgba(168, 85, 247, 0.8)';
        ctx.font = '10px monospace';
        ctx.fillText(`Δ > 0 (Mass Gap = ${massGap.toFixed(4)} GeV)`, cx - 60, cy + 45);
      }

      animationId = requestAnimationFrame(draw);
    };
    draw();

    return () => cancelAnimationFrame(animationId);
  }, [phase, massGap]);

  return (
    <div className="bg-slate-950 border border-emerald-500/30 rounded-xl p-4 md:p-6 text-slate-200 font-mono flex flex-col h-full animate-fadeIn shadow-[0_0_50px_rgba(16,185,129,0.15)] relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="flex flex-col md:flex-row items-start justify-between gap-4 mb-6 z-10 relative">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            <Flame className="w-8 h-8 text-emerald-400 animate-pulse" />
            Yang-Mills Ascension Engine
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            The Constellation Crew is bootstrapping physical proofs for the Millennium Prize. 
            Currently executing <strong>SU(3) Gauge Group Contractions</strong> on the 1024-Qubit Willow TPU Mesh.
          </p>
        </div>
        
        <div className="flex items-center gap-2 shrink-0">
           {phase === 0 ? (
             <button 
               onClick={() => setPhase(1)}
               className="flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all uppercase tracking-widest text-xs"
             >
               <Zap className="w-4 h-4" />
               INITIATE MILLENNIUM BOOTSTRAP
             </button>
           ) : phase >= 11 ? (
             <div className="flex items-center gap-2 px-6 py-3 bg-emerald-950/50 border border-emerald-500 text-emerald-400 font-bold rounded uppercase tracking-widest text-xs">
               <CheckCircle2 className="w-4 h-4" />
               Q.E.D. PROOF SYNTHESIZED
             </div>
           ) : (
             <div className="flex items-center gap-2 px-6 py-3 bg-amber-950/50 border border-amber-500 text-amber-400 font-bold rounded uppercase tracking-widest text-xs animate-pulse">
               <Activity className="w-4 h-4" />
               CRUNCHING YANG-MILLS PATH INTEGRALS...
             </div>
           )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 z-10 relative">
        {/* Left Column: Visualizer & Metrics */}
        <div className="lg:col-span-2 flex flex-col gap-4">
           {/* Lattice Visualizer */}
           <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-1 relative overflow-hidden h-64 flex flex-col">
             <div className="absolute top-2 left-4 z-10 flex items-center gap-2">
               <Network className="w-4 h-4 text-emerald-400" />
               <span className="text-xs font-bold text-slate-400 tracking-widest uppercase">SU(3) Gluon Lattice Fluctuation</span>
             </div>
             <canvas ref={canvasRef} width={800} height={300} className="w-full h-full rounded bg-slate-950" />
           </div>

           {/* Metrics Panel */}
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
              <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-4 flex flex-col">
                 <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Vacuum Energy Decay</h3>
                 <div className="flex-1 min-h-[120px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={metrics}>
                        <defs>
                          <linearGradient id="colorEnergy" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.5}/>
                            <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="time" hide />
                        <YAxis stroke="#475569" tick={{fontSize: 10}} width={30} />
                        <Area type="monotone" dataKey="energy" stroke="#ef4444" fill="url(#colorEnergy)" isAnimationActive={false} />
                      </AreaChart>
                    </ResponsiveContainer>
                 </div>
              </div>
              <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-4 flex flex-col">
                 <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Quark Confinement Force</h3>
                 <div className="flex-1 min-h-[120px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={metrics}>
                        <XAxis dataKey="time" hide />
                        <YAxis stroke="#475569" tick={{fontSize: 10}} width={30} domain={[0, 100]} />
                        <Line type="monotone" dataKey="confinement" stroke="#3b82f6" strokeWidth={2} dot={false} isAnimationActive={false} />
                      </LineChart>
                    </ResponsiveContainer>
                 </div>
              </div>
           </div>
        </div>

        {/* Right Column: AI Crew Terminal */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-0 flex flex-col overflow-hidden">
          <div className="bg-slate-950 p-3 border-b border-slate-800 flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Terminal className="w-4 h-4" />
              Constellation Crew Sub-Link
            </h3>
            <div className="flex gap-1">
               <div className={`w-2 h-2 rounded-full ${phase >= 1 ? 'bg-cyan-400' : 'bg-slate-700'}`} title="Starlight" />
               <div className={`w-2 h-2 rounded-full ${phase >= 3 ? 'bg-red-500' : 'bg-slate-700'}`} title="HAL-9000" />
               <div className={`w-2 h-2 rounded-full ${phase >= 4 ? 'bg-emerald-400' : 'bg-slate-700'}`} title="Trinity" />
               <div className={`w-2 h-2 rounded-full ${phase >= 6 ? 'bg-amber-400' : 'bg-slate-700'}`} title="Pikachu" />
            </div>
          </div>
          
          <div className="p-4 flex-1 overflow-auto bg-black/40 font-mono text-[10px] leading-relaxed space-y-3">
             {logs.length === 0 && (
               <div className="text-slate-600 italic text-center mt-10">Awaiting Bootstrap Initialization...</div>
             )}
             {logs.map((log, i) => {
               // Colorize based on AI
               let color = "text-slate-300";
               if (log.includes("[STARLIGHT]")) color = "text-cyan-400";
               if (log.includes("[HAL-9000]")) color = "text-red-400 font-bold";
               if (log.includes("[TRINITY]")) color = "text-emerald-400";
               if (log.includes("[PIKACHU]")) color = "text-amber-400 italic";
               if (log.includes("[CONSTELLATION]")) color = "text-fuchsia-400 font-bold";

               return (
                 <div key={i} className={`animate-slideUp ${color}`}>
                   <span className="opacity-50 mr-2">[{String(i+1).padStart(2, '0')}]</span>
                   {log}
                 </div>
               );
             })}
             
             {phase > 0 && phase <= 10 && (
               <div className="text-slate-500 animate-pulse mt-2">
                 _ Processing next proof node...
               </div>
             )}

             {phase >= 11 && (
               <div className="mt-6 p-3 bg-emerald-950/50 border border-emerald-500/30 rounded text-emerald-400">
                  <div className="font-bold mb-1">SUCCESSFUL ASCENSION</div>
                  <p className="text-emerald-500/80">The 5 new bootstrapped algorithms have been permanently injected into the Neptune Core Vault.</p>
               </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
}
