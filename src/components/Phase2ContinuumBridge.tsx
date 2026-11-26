import React, { useState, useEffect, useRef } from 'react';
import { Socket } from 'socket.io-client';
import { 
  Network, Box, Activity, Cpu, Zap, Server, ChevronRight, CheckCircle2, ShieldCheck
} from 'lucide-react';

interface Phase2ContinuumBridgeProps {
  socket: Socket | null;
  socketConnected: boolean;
}

interface FnoTelemetry {
  epoch: number;
  fno_loss: number;
  continuum_convergence: number;
  grid_resolution: string;
}

export default function Phase2ContinuumBridge({ socket, socketConnected }: Phase2ContinuumBridgeProps) {
  const [active, setActive] = useState(false);
  const [runtime, setRuntime] = useState<number>(0);
  const [telemetry, setTelemetry] = useState<FnoTelemetry | null>(null);
  const [history, setHistory] = useState<FnoTelemetry[]>([]);
  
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
      if (payload.event === 'phase2_fno_telemetry') {
        const data: FnoTelemetry = {
          epoch: payload.epoch,
          fno_loss: payload.fno_loss,
          continuum_convergence: payload.continuum_convergence,
          grid_resolution: payload.grid_resolution
        };
        setTelemetry(data);
        setHistory(prev => [data, ...prev].slice(0, 15));
      }
    };
    
    socket.on('agent_telemetry', handleTelemetry);
    
    return () => {
      socket.off('agent_telemetry', handleTelemetry);
    };
  }, [socket]);

  // Canvas visualizer: Discrete Grid vs Continuous Manifold
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let time = 0;
    const draw = () => {
      time += 0.02;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const width = canvas.width;
      const height = canvas.height;
      const midY = height / 2;

      // 1. Draw Discrete TPU Grid (Background)
      ctx.beginPath();
      ctx.strokeStyle = active ? '#334155' : '#1e293b';
      ctx.lineWidth = 1;
      const gridSize = 20;
      for (let x = 0; x < width; x += gridSize) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // 2. Draw Discrete Step Function (Raw TPU Output)
      ctx.beginPath();
      ctx.strokeStyle = active ? '#f43f5e' : '#475569'; // Rose
      ctx.lineWidth = 2;
      for (let x = 0; x < width; x += gridSize) {
        const normalizedX = (x / width) * 10;
        const yOffset = Math.sin(normalizedX + time * 2) * 40;
        
        if (x === 0) ctx.moveTo(x, midY + yOffset);
        else {
          ctx.lineTo(x, midY + yOffset);
          ctx.lineTo(x + gridSize, midY + yOffset); // Step
        }
      }
      ctx.stroke();

      // 3. Draw FNO Continuous Smoothing (The Bridge)
      if (active) {
        ctx.beginPath();
        ctx.strokeStyle = '#10b981'; // Emerald
        ctx.lineWidth = 3;
        // Shadow for glowing effect
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#10b981';
        
        for (let x = 0; x < width; x++) {
          const normalizedX = (x / width) * 10;
          // Smooth sine wave matching the discrete steps perfectly
          const yOffset = Math.sin(normalizedX + time * 2) * 40;
          
          if (x === 0) ctx.moveTo(x, midY + yOffset);
          else ctx.lineTo(x, midY + yOffset);
        }
        ctx.stroke();
        
        // Reset shadow
        ctx.shadowBlur = 0;
      }

      animationRef.current = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [active]);

  const togglePhase2 = () => {
    const nextState = !active;
    setActive(nextState);
    if (socket && socketConnected) {
      if (nextState) {
        setHistory([]);
        setRuntime(0);
        socket.emit('dispatch_agent', { action: 'start_phase2_fno' });
      } else {
        socket.emit('dispatch_agent', { action: 'stop_phase2_fno' });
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
      <div className="bg-slate-900/90 border border-indigo-900/60 rounded-xl p-5 shadow-xl relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
              style={{ backgroundImage: 'linear-gradient(#6366f1 1px, transparent 1px), linear-gradient(90deg, #6366f1 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
        </div>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-950/80 border border-indigo-700/60 rounded-lg text-indigo-400">
              <Network className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight text-indigo-100 uppercase">
                  PHASE 2: FLUID DYNAMICS (FDM)
                </h2>
                <span className={`px-2 py-0.5 text-[10px] font-bold rounded border ${
                  active 
                    ? 'bg-indigo-950 text-indigo-300 border-indigo-800 animate-pulse' 
                    : 'bg-slate-900 text-slate-500 border-slate-800'
                }`}>
                  {active ? 'BURGERS EQ SOLVER ACTIVE' : 'SYSTEM STANDBY'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Target: Navier-Stokes Smoothness (1D Proxy) • PURE-PYTHON CPU ENGINE
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={togglePhase2}
              className={`px-4 py-2 border text-xs font-bold rounded-lg transition-colors flex items-center gap-2 ${
                active 
                  ? 'bg-rose-950/80 border-rose-700 text-rose-200 hover:bg-rose-900' 
                  : 'bg-indigo-950/80 border-indigo-700 text-indigo-200 hover:bg-indigo-900'
              }`}
            >
              <Zap className="w-4 h-4" />
              {active ? 'ABORT PHYSICS SOLVER' : 'INITIATE PHYSICS SOLVER'}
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
            <div className={`p-4 rounded-xl border flex flex-col items-center text-center gap-2 transition-colors ${active ? 'bg-amber-950/40 border-amber-800/60' : 'bg-slate-950 border-slate-800'}`}>
              <Cpu className={`w-6 h-6 ${active ? 'text-amber-400' : 'text-slate-500'}`} />
              <div className="text-[10px] text-slate-400 uppercase">Physics Engine</div>
              <div className="text-xs font-bold text-slate-200">Local i7 CPU</div>
              <div className={`text-[9px] ${active ? 'text-amber-300' : 'text-slate-600'}`}>{active ? 'Finite Difference Method' : 'Offline'}</div>
            </div>
            
            <div className="flex items-center justify-center">
              <ChevronRight className={`w-8 h-8 ${active ? 'text-indigo-400 animate-pulse' : 'text-slate-700'}`} />
            </div>

            <div className={`p-4 rounded-xl border flex flex-col items-center text-center gap-2 transition-colors ${active ? 'bg-emerald-950/40 border-emerald-800/60' : 'bg-slate-950 border-slate-800'}`}>
              <Server className={`w-6 h-6 ${active ? 'text-emerald-400' : 'text-slate-500'}`} />
              <div className="text-[10px] text-slate-400 uppercase">Data Structure</div>
              <div className="text-xs font-bold text-slate-200">1D Grid Array</div>
              <div className={`text-[9px] ${active ? 'text-emerald-300' : 'text-slate-600'}`}>{active ? 'Tracking Advection/Diffusion' : 'Offline'}</div>
            </div>
          </div>

          {/* Visualization Canvas */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                <Box className="w-4 h-4 text-indigo-400" />
                Continuum Limit Interpolation (Grid vs. Smooth)
              </div>
            </div>
            <div className="w-full bg-[#020617] rounded-lg overflow-hidden border border-slate-900 relative h-48">
              <canvas 
                ref={canvasRef} 
                width={800} 
                height={200}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2 left-2 text-[10px] text-rose-400/80 font-bold bg-slate-950/50 px-1 rounded">DISCRETE TPU TILE</div>
              {active && (
                <div className="absolute top-2 right-2 text-[10px] text-emerald-400/80 font-bold bg-slate-950/50 px-1 rounded">SMOOTH FNO MANIFOLD</div>
              )}
            </div>
          </div>

          {/* Verification Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
              <div className="text-[10px] text-slate-500 uppercase mb-1">Convergence Certainty</div>
              <div className="text-xl font-bold text-emerald-400">
                {telemetry ? telemetry.continuum_convergence.toFixed(4) : '0.0000'}%
              </div>
              <div className="text-[10px] text-slate-400 mt-1">Goal: 99.9999% (Mathematical Proof)</div>
            </div>
            <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
              <div className="text-[10px] text-slate-500 uppercase mb-1">Total Kinetic Energy</div>
              <div className="text-xl font-bold text-indigo-300">
                {telemetry ? telemetry.fno_loss.toExponential(4) : 'N/A'}
              </div>
              <div className="text-[10px] text-slate-400 mt-1">Viscous Dissipation Error</div>
            </div>
          </div>

        </div>

        {/* Right Col - Live Log */}
        <div className="space-y-4">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 shadow-xl h-full flex flex-col">
            <div className="flex items-center gap-2 mb-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
              <Activity className="w-4 h-4 text-indigo-400" />
              FDM Physics Solver Log
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar max-h-[500px]">
              {history.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-2 opacity-50">
                  <Network className="w-8 h-8" />
                  <span className="text-xs text-center">Awaiting Fluid Dynamics Telemetry...</span>
                </div>
              ) : (
                history.map((log, idx) => (
                  <div key={idx} className="p-2.5 bg-slate-900 border border-slate-800 rounded flex flex-col gap-1.5">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] text-slate-500 font-bold">EPOCH #{log.epoch.toLocaleString()}</span>
                      <span className="text-[9px] px-1.5 py-0.5 bg-indigo-950 text-indigo-400 border border-indigo-800 rounded flex items-center gap-1">
                        <ShieldCheck className="w-2.5 h-2.5" /> GRID {log.grid_resolution}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-emerald-300">
                      Convergence: {log.continuum_convergence.toFixed(4)}%
                    </div>
                    <div className="text-[10px] text-slate-500 border-t border-slate-800/80 pt-1 mt-0.5">
                      Energy: {log.fno_loss.toExponential(4)}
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
