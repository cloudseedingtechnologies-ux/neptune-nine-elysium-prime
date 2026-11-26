import React, { useState, useEffect, useRef } from 'react';
import { Socket } from 'socket.io-client';
import { 
  Radio, Cpu, Database, Activity, Target, Zap, Waves, Server, Signal, CheckCircle2, AlertTriangle, ShieldCheck
} from 'lucide-react';

interface Phase1EntropyLoopProps {
  socket: Socket | null;
  socketConnected: boolean;
}

interface RiemannVerification {
  id: number;
  zero_index: string; // Formatting large numbers like "1,000,000,042"
  t_value: string;
  sdr_entropy_seed: number;
  variance_deviation: number;
  critical_line_hit: boolean;
}

export default function Phase1EntropyLoop({ socket, socketConnected }: Phase1EntropyLoopProps) {
  const [active, setActive] = useState(false);
  const [runtime, setRuntime] = useState<number>(0);
  const [zerosVerified, setZerosVerified] = useState<number>(0);
  const [logs, setLogs] = useState<RiemannVerification[]>([]);
  
  // Real-time canvas for the entropy wave
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);

  useEffect(() => {
    if (!active) return;
    const interval = setInterval(() => {
      setRuntime(r => r + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [active]);

  useEffect(() => {
    if (!socket) return;
    
    const handleTelemetry = (payload: any) => {
      if (payload.event === 'phase1_riemann_verification') {
        setZerosVerified(payload.total_verified);
        
        const tFormatted = typeof payload.t_value === 'number' 
          ? payload.t_value.toFixed(8) 
          : String(payload.t_value || '14.13472514');
        const entropySeed = typeof payload.sdr_entropy_seed === 'number'
          ? payload.sdr_entropy_seed
          : (parseFloat(payload.sdr_entropy_seed) || 0.428571);
        const varianceDev = typeof payload.variance_deviation === 'number'
          ? payload.variance_deviation
          : (parseFloat(payload.variance_deviation) || 0.0001);
        
        const newLog: RiemannVerification = {
          id: Date.now(),
          zero_index: payload.zero_index || 0,
          t_value: tFormatted,
          sdr_entropy_seed: entropySeed,
          variance_deviation: varianceDev,
          critical_line_hit: !!payload.critical_line_hit
        };
        
        setLogs(prev => [newLog, ...prev].slice(0, 50));
      }
    };
    
    socket.on('agent_telemetry', handleTelemetry);
    
    return () => {
      socket.off('agent_telemetry', handleTelemetry);
    };
  }, [socket]);

  // Canvas visualizer for the RF entropy stabilizing the Riemann zeta function
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let time = 0;
    const draw = () => {
      time += 0.05;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const width = canvas.width;
      const height = canvas.height;
      const midY = height / 2;

      ctx.beginPath();
      ctx.strokeStyle = active ? '#f43f5e' : '#334155'; // Rose when active, slate when idle
      ctx.lineWidth = 2;

      for (let i = 0; i < width; i++) {
        // Simulating the Riemann Zeta Function's chaotic oscillation stabilized by RF entropy
        const x = i;
        const normalizedX = (i / width) * 20; 
        
        // Base sine waves
        let yOffset = Math.sin(normalizedX * 2 + time) * 20;
        yOffset += Math.sin(normalizedX * 3.4 - time * 1.5) * 15;
        
        // Add "RF Chaos" from Baofeng simulation if active
        if (active) {
          yOffset += (Math.random() - 0.5) * 10; // RF Noise
          
          // Periodically "snap" to the critical line (y=0) to visualize verification
          if (i % 50 === 0 && Math.random() > 0.5) {
             yOffset = 0; 
             ctx.fillStyle = '#10b981'; // Emerald dot for critical line hit
             ctx.fillRect(x - 2, midY - 2, 4, 4);
          }
        }

        if (i === 0) {
          ctx.moveTo(x, midY + yOffset);
        } else {
          ctx.lineTo(x, midY + yOffset);
        }
      }
      ctx.stroke();

      // Draw the critical line Re(s) = 1/2
      ctx.beginPath();
      ctx.strokeStyle = '#10b981'; // Emerald
      ctx.setLineDash([5, 5]);
      ctx.moveTo(0, midY);
      ctx.lineTo(width, midY);
      ctx.stroke();
      ctx.setLineDash([]);

      animationRef.current = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [active]);

  const togglePhase1 = () => {
    const nextState = !active;
    setActive(nextState);
    if (socket && socketConnected) {
      if (nextState) {
        setLogs([]);
        setRuntime(0);
        setZerosVerified(0);
        socket.emit('dispatch_agent', { action: 'start_phase1_entropy' });
      } else {
        socket.emit('dispatch_agent', { action: 'stop_phase1_entropy' });
      }
    }
  };

  const formatRuntime = (seconds: number) => {
    const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${h}h ${m}m ${s}s`;
  };

  return (
    <div className="space-y-6 font-mono">
      {/* Header Panel */}
      <div className="bg-slate-900/90 border border-amber-900/60 rounded-xl p-5 shadow-xl relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
              style={{ backgroundImage: 'linear-gradient(#f59e0b 1px, transparent 1px), linear-gradient(90deg, #f59e0b 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
        </div>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-amber-950/80 border border-amber-700/60 rounded-lg text-amber-400">
              <Database className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight text-amber-100 uppercase">
                  PHASE 1: ENTROPY FEEDBACK LOOP
                </h2>
                <span className={`px-2 py-0.5 text-[10px] font-bold rounded border ${
                  active 
                    ? 'bg-amber-950 text-amber-300 border-amber-800 animate-pulse' 
                    : 'bg-slate-900 text-slate-500 border-slate-800'
                }`}>
                  {active ? '72-HOUR VERIFICATION ACTIVE' : 'SYSTEM STANDBY'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Target: The Riemann Hypothesis (Dirichlet Eta Approximation) • PURE-PYTHON CPU ENGINE
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={togglePhase1}
              className={`px-4 py-2 border text-xs font-bold rounded-lg transition-colors flex items-center gap-2 ${
                active 
                  ? 'bg-rose-950/80 border-rose-700 text-rose-200 hover:bg-rose-900' 
                  : 'bg-emerald-950/80 border-emerald-700 text-emerald-200 hover:bg-emerald-900'
              }`}
            >
              <Zap className="w-4 h-4" />
              {active ? 'ABORT PHASE 1' : 'INITIATE 72H LOOP'}
            </button>
          </div>
        </div>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Col - Visualizer and Metrics */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Hardware Pipeline */}
          <div className="grid grid-cols-3 gap-4">
            <div className={`p-4 rounded-xl border flex flex-col items-center text-center gap-2 transition-colors ${active ? 'bg-indigo-950/40 border-indigo-800/60' : 'bg-slate-950 border-slate-800'}`}>
              <Cpu className={`w-6 h-6 ${active ? 'text-indigo-400' : 'text-slate-500'}`} />
              <div className="text-[10px] text-slate-400 uppercase">Compute Engine</div>
              <div className="text-xs font-bold text-slate-200">Local i7 CPU</div>
              <div className={`text-[9px] ${active ? 'text-indigo-300' : 'text-slate-600'}`}>{active ? '100% Taxed (Eta Approx)' : 'Offline'}</div>
            </div>
            
            <div className={`p-4 rounded-xl border flex flex-col items-center text-center gap-2 transition-colors ${active ? 'bg-sky-950/40 border-sky-800/60' : 'bg-slate-950 border-slate-800'}`}>
              <Server className={`w-6 h-6 ${active ? 'text-sky-400' : 'text-slate-500'}`} />
              <div className="text-[10px] text-slate-400 uppercase">Memory Allocation</div>
              <div className="text-xs font-bold text-slate-200">32GB DDR5</div>
              <div className={`text-[9px] ${active ? 'text-sky-300' : 'text-slate-600'}`}>{active ? 'Handling Sequence Arrays' : 'Offline'}</div>
            </div>

            <div className={`p-4 rounded-xl border flex flex-col items-center text-center gap-2 transition-colors ${active ? 'bg-amber-950/40 border-amber-800/60' : 'bg-slate-950 border-slate-800'}`}>
              <Server className={`w-6 h-6 ${active ? 'text-amber-400' : 'text-slate-500'}`} />
              <div className="text-[10px] text-slate-400 uppercase">Verification Goal</div>
              <div className="text-xs font-bold text-slate-200">Riemann Zeros</div>
              <div className={`text-[9px] ${active ? 'text-amber-300' : 'text-slate-600'}`}>{active ? '|ζ(1/2 + it)| = 0' : 'Offline'}</div>
            </div>
          </div>

          {/* Visualization Canvas */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                <Waves className="w-4 h-4 text-emerald-400" />
                Riemann Zeta Re(s) = 1/2 Convergence
              </div>
              {active && <div className="text-[10px] text-amber-400 animate-pulse flex items-center gap-1"><Signal className="w-3 h-3"/> Injecting RF Chaos</div>}
            </div>
            <div className="w-full bg-[#020617] rounded-lg overflow-hidden border border-slate-900 relative h-48">
              <canvas 
                ref={canvasRef} 
                width={800} 
                height={200}
                className="w-full h-full object-cover opacity-80"
              />
              <div className="absolute top-2 left-2 text-[10px] text-emerald-400/50">Re(s) = 1/2 Critical Line</div>
              <div className="absolute bottom-2 right-2 text-[10px] text-rose-400/50">Im(s) Phase Extrapolation</div>
            </div>
          </div>

          {/* Verification Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
              <div className="text-[10px] text-slate-500 uppercase mb-1">Continuous Runtime</div>
              <div className="text-xl font-bold text-slate-200">{formatRuntime(runtime)}</div>
              <div className="text-[10px] text-slate-400 mt-1">Target: 72h 00m 00s</div>
            </div>
            <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
              <div className="text-[10px] text-slate-500 uppercase mb-1">Zeros Found (Local CPU)</div>
              <div className="text-xl font-bold text-emerald-400">{zerosVerified.toLocaleString()}</div>
              <div className="text-[10px] text-slate-400 mt-1">Starting from t = 14.0</div>
            </div>
          </div>

        </div>

        {/* Right Col - Live Verification Log */}
        <div className="space-y-4">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 shadow-xl h-full flex flex-col">
            <div className="flex items-center gap-2 mb-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
              <Activity className="w-4 h-4 text-amber-400" />
              Live CPU Mathematics Stream
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar max-h-[500px]">
              {logs.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-2 opacity-50">
                  <Database className="w-8 h-8" />
                  <span className="text-xs">Awaiting Zeta Magnitude Calculations...</span>
                </div>
              ) : (
                logs.map((log) => (
                  <div key={log.id} className="p-2.5 bg-slate-900 border border-slate-800 rounded flex flex-col gap-1.5">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] text-slate-500 font-bold">ZERO #{log.zero_index}</span>
                      {log.critical_line_hit ? (
                        <span className="text-[9px] px-1.5 py-0.5 bg-emerald-950 text-emerald-400 border border-emerald-800 rounded flex items-center gap-1">
                          <CheckCircle2 className="w-2.5 h-2.5" /> RE(S) = 1/2
                        </span>
                      ) : (
                        <span className="text-[9px] px-1.5 py-0.5 bg-rose-950 text-rose-400 border border-rose-800 rounded flex items-center gap-1">
                          <AlertTriangle className="w-2.5 h-2.5" /> DEVIATION
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-bold text-slate-300">
                      t = {log.t_value}
                    </div>
                    <div className="flex justify-between text-[9px] text-slate-500 border-t border-slate-800/80 pt-1 mt-0.5">
                      <span>SDR Entropy: {typeof log.sdr_entropy_seed === 'number' ? log.sdr_entropy_seed.toFixed(6) : String(log.sdr_entropy_seed)}</span>
                      <span>Var: {typeof log.variance_deviation === 'number' ? log.variance_deviation.toExponential(2) : String(log.variance_deviation)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
