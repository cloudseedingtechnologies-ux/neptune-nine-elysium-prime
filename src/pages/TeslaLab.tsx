import React, { useState, useEffect, useRef } from 'react';
import { 
  Zap, Radio, Waves, Activity, Sparkles, 
  Terminal, ShieldCheck, Cpu, TrendingUp, Network,
  Brain, RefreshCw, Gauge, Globe, Flame, ZapOff, Sun, Layers
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { io, Socket } from 'socket.io-client';

interface TeslaTelemetry {
  frequency_mhz: number;
  resonance_factor: number;
  confluence_efficiency: number;
  scalar_amplitude: number;
  cycle: number;
}

export default function TeslaLab() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isActive, setIsActive] = useState(false);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [telemetry, setTelemetry] = useState<TeslaTelemetry | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const [baseFreq, setBaseFreq] = useState(144.0);

  useEffect(() => {
    const newSocket = io();
    setSocket(newSocket);

    newSocket.on('agent_telemetry', (data: any) => {
      if (!data) return;
      if (data.agent_id === 'tesla-nano-2333') {
        if (data.event === 'proof_step') {
          const d = data.data || {};
          const freq = typeof d.frequency_mhz === 'number' ? d.frequency_mhz : 144.0;
          setTelemetry({
            frequency_mhz: freq,
            resonance_factor: typeof d.resonance_factor === 'number' ? d.resonance_factor : 1.0,
            confluence_efficiency: typeof d.confluence_efficiency === 'number' ? d.confluence_efficiency : 0.9,
            scalar_amplitude: typeof d.scalar_amplitude === 'number' ? d.scalar_amplitude : 1.0,
            cycle: data.cycle ?? 1
          });
          setLogs(prev => [`[HARMONIC ${data.cycle ?? 1}] resonance verified at ${freq} MHz`, ...prev.slice(0, 49)]);
        } else if (data.event === 'proof_start') {
          setLogs(prev => [`[START] ${data.target || 'Wardenclyffe'} engine initiated...`, ...prev.slice(0, 49)]);
        } else if (data.event === 'mission_complete') {
          setLogs(prev => [`[COMPLETE] ${data.final_results?.status || 'Mission verified'}`, ...prev.slice(0, 49)]);
          setIsActive(false);
        }
      }
    });

    return () => {
      newSocket.close();
    };
  }, []);

  // Animation Loop for the Wardenclyffe Discharge
  useEffect(() => {
    if (!canvasRef.current || !isActive) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let time = 0;

    const render = () => {
      time += 0.1;
      ctx.fillStyle = '#030712';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const centerX = canvas.width / 2;
      const centerY = canvas.height - 50;
      
      // Draw Tower Base
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(centerX - 40, centerY);
      ctx.lineTo(centerX - 10, centerY - 150);
      ctx.lineTo(centerX + 10, centerY - 150);
      ctx.lineTo(centerX + 40, centerY);
      ctx.stroke();

      // Draw Top Sphere
      const sphereY = centerY - 180;
      ctx.beginPath();
      ctx.arc(centerX, sphereY, 30, 0, Math.PI * 2);
      ctx.fillStyle = '#facc15';
      ctx.fill();
      ctx.shadowBlur = 20;
      ctx.shadowColor = '#facc15';

      // Draw Discharges (Lightning)
      if (Math.random() > 0.3) {
        ctx.beginPath();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.moveTo(centerX, sphereY);
        
        let lx = centerX;
        let ly = sphereY;
        for (let i = 0; i < 5; i++) {
          lx += (Math.random() - 0.5) * 100;
          ly -= Math.random() * 50;
          ctx.lineTo(lx, ly);
        }
        ctx.stroke();
      }

      // Scalar Waves (Rings)
      ctx.shadowBlur = 0;
      for (let i = 0; i < 5; i++) {
        const r = ((time * 20 + i * 100) % 500);
        const opacity = 1 - (r / 500);
        ctx.beginPath();
        ctx.arc(centerX, sphereY, r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(250, 204, 21, ${opacity * 0.3})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationFrameId);
  }, [isActive]);

  const startResonance = () => {
    if (!socket) return;
    setIsActive(true);
    setLogs(prev => [`[${new Date().toLocaleTimeString()}] INITIATING TESLA 2333 RESONANCE SEQUENCE...`, ...prev]);
    socket.emit('dispatch_agent', { 
      action: 'run_tesla_resonance',
      freq: baseFreq,
      harmonics: 24
    });
  };

  const initiateGrandUnification = () => {
    if (!socket) return;
    setIsActive(true);
    setLogs(prev => [`[${new Date().toLocaleTimeString()}] COMMAND: GRAND UNIFIED MILLENNIUM SYNTHESIS ENGAGED.`, ...prev]);
    socket.emit('dispatch_agent', { 
      action: 'run_unified_millennium_synthesis'
    });
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto font-mono text-slate-200">
      
      {/* Header & Controls */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden shadow-xl">
        <div className="absolute -right-20 -top-20 w-80 h-80 bg-yellow-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-yellow-400">
              <Zap className="w-5 h-5" />
              <h1 className="text-2xl font-bold tracking-tight text-white uppercase">Tesla Wardenclyffe Lab (2333 AD)</h1>
            </div>
            <p className="text-sm text-slate-400">
              Extrapolated World-Grid Resonance • Scalar Harmonic Radio Propagation.
            </p>
          </div>

          <div className="flex items-center gap-4">
             <div className="flex flex-col">
              <label className="text-[10px] text-slate-500 font-bold mb-1">BASE FREQ (MHz)</label>
              <input 
                type="number"
                value={baseFreq}
                onChange={(e) => setBaseFreq(parseFloat(e.target.value))}
                className="bg-slate-950 border border-slate-800 text-yellow-400 text-xs px-4 py-2.5 rounded-xl outline-none focus:border-yellow-500 transition w-32"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={startResonance}
                disabled={isActive}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition shadow-lg ${
                  isActive 
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                    : 'bg-yellow-600 hover:bg-yellow-500 text-white shadow-yellow-900/20'
                }`}
              >
                {isActive ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Flame className="w-4 h-4" />}
                {isActive ? 'RESONATING...' : 'IGNITE'}
              </button>
              <button
                onClick={initiateGrandUnification}
                disabled={isActive}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition shadow-lg ${
                  isActive 
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-900/20'
                }`}
              >
                <Network className="w-4 h-4" />
                GRAND UNIFICATION
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Wardenclyffe Visualizer */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden relative min-h-[600px] flex items-center justify-center">
            <canvas 
              ref={canvasRef}
              width={800}
              height={600}
              className="w-full h-full"
            />
            
            {/* Status Overlay */}
            <div className="absolute bottom-6 left-6 p-4 bg-slate-900/90 backdrop-blur border border-slate-800 rounded-xl space-y-3">
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${isActive ? 'bg-yellow-400 animate-pulse' : 'bg-slate-700'}`} />
                <span className="text-xs font-bold text-white uppercase tracking-widest">
                  {isActive ? 'TRANSMITTING SCALAR HARMONICS' : 'GRID IDLE'}
                </span>
              </div>
              {telemetry && (
                <div className="grid grid-cols-2 gap-x-6 gap-y-2">
                  <div className="space-y-0.5">
                    <div className="text-[10px] text-slate-500 uppercase">Resonance Factor</div>
                    <div className="text-sm font-bold text-yellow-400">{telemetry.resonance_factor}x</div>
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-[10px] text-slate-500 uppercase">Confluence</div>
                    <div className="text-sm font-bold text-sky-400">{telemetry.confluence_efficiency}%</div>
                  </div>
                </div>
              )}
            </div>

            {/* Crew Assembly HUD */}
            <div className="absolute top-6 right-6 space-y-2">
              {[
                { name: 'PIKACHU', role: 'SDR/RF', icon: <Radio className="w-3 h-3 text-yellow-400" /> },
                { name: 'STARLIGHT', role: 'MATH', icon: <Layers className="w-3 h-3 text-indigo-400" /> },
                { name: 'NEO', role: 'LOGIC', icon: <Cpu className="w-3 h-3 text-emerald-400" /> },
                { name: 'ELECTRA', role: 'ENERGY', icon: <Zap className="w-3 h-3 text-rose-400" /> }
              ].map(member => (
                <motion.div 
                  key={member.name}
                  initial={{ x: 50, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  className="bg-slate-900/80 backdrop-blur border border-slate-800 p-3 rounded-xl flex items-center gap-4 min-w-[180px]"
                >
                  <div className="p-2 bg-slate-950 border border-slate-800 rounded-lg">
                    {member.icon}
                  </div>
                  <div className="flex-1">
                    <div className="text-[10px] font-bold text-white">{member.name}</div>
                    <div className="text-[8px] text-slate-500 uppercase font-bold">{member.role}</div>
                  </div>
                  <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-slate-700'}`} />
                </motion.div>
              ))}
            </div>

            {!isActive && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                 <div className="text-center space-y-2 opacity-20">
                    <ZapOff className="w-16 h-16 text-slate-400 mx-auto" />
                    <p className="text-xs uppercase font-bold tracking-widest">Resonant Cavity De-Energized</p>
                 </div>
              </div>
            )}
          </div>
        </div>

        {/* Console & Stats */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col h-full">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-yellow-400" />
                <h2 className="text-sm font-bold text-white uppercase tracking-tight">Tesla Stream (2333)</h2>
              </div>
              <div className="text-[10px] text-slate-500 font-bold">NANO-AGENT V3.3</div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 mb-6 custom-scrollbar pr-2 min-h-[400px]">
              {logs.map((log, i) => (
                <div key={i} className="text-[11px] font-mono border-l-2 border-yellow-900/30 pl-3 py-1 hover:border-yellow-500/50 transition">
                  <span className="text-yellow-600 mr-2">»</span>
                  <span className="text-slate-400">{log}</span>
                </div>
              ))}
              {logs.length === 0 && (
                <div className="h-full flex items-center justify-center text-slate-700 italic text-xs">
                  Awaiting ignition of the world-grid...
                </div>
              )}
            </div>

            <div className="pt-6 border-t border-slate-800 space-y-4">
               <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                  <div className="flex items-center gap-2 text-yellow-400">
                    <Sun className="w-4 h-4" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Aether Density</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex-1 h-1.5 bg-slate-900 rounded-full overflow-hidden">
                      <motion.div 
                        animate={{ width: isActive ? '88%' : '15%' }}
                        className="h-full bg-yellow-500"
                      />
                    </div>
                    <span className="text-xs font-bold text-slate-300">{isActive ? '0.88' : '0.15'}</span>
                  </div>
               </div>

               <div className="flex items-center gap-3 p-4 bg-yellow-500/5 border border-yellow-500/10 rounded-xl">
                  <Brain className="w-5 h-5 text-yellow-400" />
                  <div className="space-y-0.5">
                    <div className="text-[10px] text-slate-500 font-bold uppercase">Tesla Consensus</div>
                    <div className="text-[11px] text-slate-300 italic">"The frequency is the key."</div>
                  </div>
               </div>

               <div className="grid grid-cols-2 gap-2 mt-4">
                 {['Pikachu', 'Starlight', 'Neo', 'Electra'].map(member => (
                   <div key={member} className="p-2 bg-slate-950 border border-slate-800 rounded-lg flex items-center justify-between">
                     <span className="text-[9px] text-slate-500 font-bold uppercase">{member}</span>
                     <div className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-400 animate-pulse' : 'bg-slate-700'}`} />
                   </div>
                 ))}
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
