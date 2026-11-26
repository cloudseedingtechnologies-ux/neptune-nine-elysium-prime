import React, { useState, useEffect, useRef } from 'react';
import { 
  Atom, Zap, Layers, Activity, Globe, Sparkles, 
  Terminal, ShieldCheck, Cpu, TrendingUp, Network,
  Brain, RefreshCw, Gauge, Waves, Play, Square
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { io, Socket } from 'socket.io-client';

interface ToeTelemetry {
  planck_length_res: string;
  gauge_coupling: number;
  metric_curvature: number;
  entanglement_density: number;
  simulation_epoch: number;
  unified_field_potential: number;
}

export default function TheoryOfEverything() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isActive, setIsActive] = useState(false);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [telemetry, setTelemetry] = useState<ToeTelemetry | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const [selectedModel, setSelectedModel] = useState<'lqg' | 'string' | 'causal-sets'>('lqg');

  useEffect(() => {
    const newSocket = io();
    setSocket(newSocket);

    newSocket.on('agent_telemetry', (data: any) => {
      if (!data) return;
      if (data.event === 'proof_step') {
        const metrics = data.metrics || {};
        setLogs(prev => [`[CYCLE ${data.cycle ?? 1}] ${data.thesis || 'Proof Verification'}: ${JSON.stringify(metrics)}`, ...prev.slice(0, 49)]);
        setTelemetry({
          planck_length_res: metrics.planck_resolution || '1.616e-35 m',
          gauge_coupling: 0.72,
          metric_curvature: typeof metrics.metric_curvature === 'number' ? metrics.metric_curvature : 0.00042,
          entanglement_density: typeof metrics.entanglement_density === 'number' ? metrics.entanglement_density : 0.98,
          simulation_epoch: data.cycle ?? 1,
          unified_field_potential: typeof metrics.field_potential === 'number' ? metrics.field_potential : 1.0
        });
      } else if (data.event === 'system_msg') {
        setLogs(prev => [`[SYS] ${data.message || ''}`, ...prev.slice(0, 49)]);
      }
    });

    return () => {
      newSocket.close();
    };
  }, []);

  // Animation Loop for the Unified Field Canvas
  useEffect(() => {
    if (!canvasRef.current || !isActive) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let time = 0;

    const render = () => {
      time += 0.02;
      ctx.fillStyle = '#030712';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const scale = 150;

      // Draw the "Manifold" grid
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      for (let i = -10; i <= 10; i++) {
        ctx.beginPath();
        ctx.moveTo(0, centerY + i * 20 + Math.sin(time + i) * 10);
        ctx.lineTo(canvas.width, centerY + i * 20 + Math.sin(time + i) * 10);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(centerX + i * 20 + Math.cos(time + i) * 10, 0);
        ctx.lineTo(centerX + i * 20 + Math.cos(time + i) * 10, canvas.height);
        ctx.stroke();
      }

      // Draw "Quantum Fluctuations"
      for (let i = 0; i < 40; i++) {
        const x = centerX + Math.sin(time * 0.5 + i) * scale * Math.cos(time * 0.2 + i);
        const y = centerY + Math.cos(time * 0.7 + i) * scale * Math.sin(time * 0.3 + i);
        const radius = Math.abs(Math.sin(time + i)) * 3;
        
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 0 ? '#38bdf8' : '#818cf8';
        ctx.fill();
        
        if (i % 5 === 0) {
          ctx.beginPath();
          ctx.moveTo(centerX, centerY);
          ctx.lineTo(x, y);
          ctx.strokeStyle = 'rgba(99, 102, 241, 0.1)';
          ctx.stroke();
        }
      }

      // Gravitational Well
      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, scale * 1.5);
      gradient.addColorStop(0, 'rgba(16, 185, 129, 0.05)');
      gradient.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(centerX, centerY, scale * 1.5, 0, Math.PI * 2);
      ctx.fill();

      animationFrameId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationFrameId);
  }, [isActive]);

  const toggleSimulation = () => {
    if (!socket) return;
    
    if (isActive) {
      // In this specific engine, we don't have a stop for TOE yet, just clear local state
      setIsActive(false);
      setLogs(prev => [`[${new Date().toLocaleTimeString()}] UNIFIED FIELD COLLAPSED.`, ...prev]);
    } else {
      setIsActive(true);
      setLogs(prev => [`[${new Date().toLocaleTimeString()}] EMITTING TOE DISPATCH...`, ...prev]);
      socket.emit('dispatch_agent', { 
        action: 'run_toe_simulation',
        coupling: 0.72,
        steps: 100 
      });
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto font-mono text-slate-200">
      
      {/* Header & Controls */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden shadow-xl">
        <div className="absolute -right-20 -top-20 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-emerald-400">
              <Sparkles className="w-5 h-5" />
              <h1 className="text-2xl font-bold tracking-tight text-white uppercase">The Theory of Everything (TOE)</h1>
            </div>
            <p className="text-sm text-slate-400">
              Unifying General Relativity, Quantum Mechanics, and Discrete Algorithmic Spacetime.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <select 
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value as any)}
              className="bg-slate-950 border border-slate-800 text-xs px-4 py-2.5 rounded-xl outline-none focus:border-emerald-500 transition"
            >
              <option value="lqg">Loop Quantum Gravity (LQG)</option>
              <option value="string">M-Theory / String Branes</option>
              <option value="causal-sets">Causal Sets (Algorithmic)</option>
            </select>
            <button
              onClick={toggleSimulation}
              className={`flex items-center gap-2 px-8 py-2.5 rounded-xl font-bold transition shadow-lg ${
                isActive 
                  ? 'bg-red-600 hover:bg-red-500 text-white' 
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white'
              }`}
            >
              {isActive ? <Activity className="w-4 h-4 animate-pulse" /> : <Play className="w-4 h-4" />}
              {isActive ? 'COLLAPSE FIELD' : 'ENGAGE UNIFIED FIELD'}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Unified Field Visualizer */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden relative min-h-[500px]">
            <canvas 
              ref={canvasRef}
              width={800}
              height={500}
              className="w-full h-full cursor-crosshair"
            />
            
            {/* Overlay Metrics */}
            <div className="absolute top-4 left-4 p-4 bg-slate-900/80 backdrop-blur border border-slate-800 rounded-xl space-y-3 pointer-events-none">
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Manifold Metrics</div>
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-8">
                  <span className="text-[10px] text-slate-400">PLANCK RES:</span>
                  <span className="text-xs text-sky-400 font-bold">{telemetry?.planck_length_res || '0.000e-35'}</span>
                </div>
                <div className="flex items-center justify-between gap-8">
                  <span className="text-[10px] text-slate-400">METRIC CURVATURE:</span>
                  <span className="text-xs text-emerald-400 font-bold">{telemetry?.metric_curvature.toExponential(2) || '0.00e+0'}</span>
                </div>
              </div>
            </div>

            {!isActive && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm">
                <div className="text-center space-y-4">
                  <div className="p-4 bg-slate-900 border border-slate-800 rounded-full inline-block animate-bounce">
                    <Globe className="w-8 h-8 text-emerald-400" />
                  </div>
                  <h3 className="text-xl font-bold text-white uppercase">Awaiting Unified Engagement</h3>
                  <p className="text-xs text-slate-400">Synchronizing General Relativity with Gauge Boson dynamics...</p>
                </div>
              </div>
            )}
          </div>

          {/* Core Logic Modules */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3 hover:border-sky-500/50 transition cursor-default">
              <Atom className="w-5 h-5 text-sky-400" />
              <h4 className="text-xs font-bold text-white uppercase">Cymatic Resonance</h4>
              <p className="text-[10px] text-slate-400 leading-relaxed">
                Evaluating vibrational modes of the 11D Calabi-Yau manifold using discrete Fourier transforms.
              </p>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3 hover:border-emerald-500/50 transition cursor-default">
              <Waves className="w-5 h-5 text-emerald-400" />
              <h4 className="text-xs font-bold text-white uppercase">Quantum Gravity</h4>
              <p className="text-[10px] text-slate-400 leading-relaxed">
                Applying Loop Quantum Gravity (LQG) spin-networks to resolve the interior of Schwarzschild singularities.
              </p>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3 hover:border-purple-500/50 transition cursor-default">
              <Brain className="w-5 h-5 text-purple-400" />
              <h4 className="text-xs font-bold text-white uppercase">Algorithmic Physics</h4>
              <p className="text-[10px] text-slate-400 leading-relaxed">
                Treating the universe as a self-correcting cellular automaton running on a lattice-gauge substrate.
              </p>
            </div>
          </div>
        </div>

        {/* Unified Telemetry Panel */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
            <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-indigo-500/5 rounded-full blur-2xl" />
            
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-sm font-bold text-white uppercase tracking-tight">Theory Telemetry</h2>
              <div className="flex items-center gap-1.5 px-2 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded text-[9px] font-bold">
                RTX 3090 ACCELERATED
              </div>
            </div>

            <div className="space-y-6">
              <div className="space-y-3">
                <div className="flex justify-between text-[10px]">
                  <span className="text-slate-500">UNIFIED FIELD POTENTIAL</span>
                  <span className="text-slate-200 font-bold">{telemetry?.unified_field_potential.toFixed(4) || '1.0000'}</span>
                </div>
                <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: isActive ? '82%' : '0%' }}
                    className="h-full bg-emerald-500"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between text-[10px]">
                  <span className="text-slate-500">ENTANGLEMENT DENSITY</span>
                  <span className="text-slate-200 font-bold">{telemetry?.entanglement_density.toFixed(4) || '0.0000'}</span>
                </div>
                <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: isActive ? '94%' : '0%' }}
                    className="h-full bg-sky-500"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between text-[10px]">
                  <span className="text-slate-500">GAUGE COUPLING CONSTANT</span>
                  <span className="text-slate-200 font-bold">{telemetry?.gauge_coupling.toFixed(4) || '0.7200'}</span>
                </div>
                <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: isActive ? '72%' : '0%' }}
                    className="h-full bg-indigo-500"
                  />
                </div>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-slate-900 space-y-4">
              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase">
                <Terminal className="w-3.5 h-3.5 text-indigo-400" /> Output Stream
              </div>
              <div className="h-48 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                {logs.map((log, i) => (
                  <div key={i} className="text-[10px] font-mono text-slate-400 leading-tight">
                    <span className="text-emerald-500/50 mr-2">»</span> {log}
                  </div>
                ))}
                {logs.length === 0 && <p className="text-[10px] text-slate-600 italic">No field interaction detected.</p>}
              </div>
            </div>

            <button className="w-full mt-6 flex items-center justify-center gap-2 py-3 bg-slate-900 border border-slate-800 rounded-xl text-xs font-bold text-slate-300 hover:bg-slate-800 transition">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              GENERATE FORMAL PROOF CERT
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
