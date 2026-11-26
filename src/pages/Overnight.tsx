import React, { useState, useEffect } from 'react';
import { 
  Moon, Sun, Play, Square, Activity, Database, 
  Terminal, ShieldCheck, Zap, TrendingUp, Clock,
  ChevronRight, Brain, Cpu, Sparkles, RefreshCw
} from 'lucide-react';

interface OvernightStats {
  start_time: number;
  riemann_zeros_found: number;
  ns_timesteps: number;
  ns_max_enstrophy: number;
  sat_instances_solved: number;
  sat_conflicts: number;
  total_ops: number;
}

export default function Overnight({ socket }: { socket: any }) {
  const [isActive, setIsActive] = useState(false);
  const [telemetry, setTelemetry] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [logs, setLogs] = useState<string[]>([]);

  useEffect(() => {
    if (!socket) return;

    const handleTelemetry = (data: any) => {
      if (data.event === 'overnight_telemetry') {
        setTelemetry(data);
        setHistory(prev => [...prev.slice(-49), data]);
      } else if (data.event === 'system_msg') {
        setLogs(prev => [`[${new Date().toLocaleTimeString()}] ${data.message}`, ...prev.slice(0, 99)]);
      }
    };

    socket.on('agent_telemetry', handleTelemetry);
    return () => {
      socket.off('agent_telemetry', handleTelemetry);
    };
  }, [socket]);

  const toggleBatch = () => {
    if (!socket) return;
    if (isActive) {
      socket.emit('dispatch_agent', { action: 'stop_overnight_batch' });
      setIsActive(false);
    } else {
      socket.emit('dispatch_agent', { action: 'start_overnight_batch' });
      setIsActive(true);
      setLogs(prev => [`[${new Date().toLocaleTimeString()}] INITIATING OVERNIGHT BATCH RUN...`, ...prev]);
    }
  };

  const stats: OvernightStats = telemetry?.stats || {
    start_time: 0,
    riemann_zeros_found: 0,
    ns_timesteps: 0,
    ns_max_enstrophy: 0,
    sat_instances_solved: 0,
    sat_conflicts: 0,
    total_ops: 0
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto font-mono text-slate-200">
      
      {/* Header & Controls */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden shadow-xl">
        <div className="absolute -right-20 -top-20 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-indigo-400">
              <Moon className="w-5 h-5" />
              <h1 className="text-2xl font-bold tracking-tight text-white uppercase">Overnight Batch Strategy</h1>
            </div>
            <p className="text-sm text-slate-400">
              Engaging mass-scale iterative solving across Millennium boundaries on local RTX 3090.
            </p>
          </div>

          <button
            onClick={toggleBatch}
            className={`flex items-center gap-2 px-8 py-3 rounded-xl font-bold transition shadow-lg ${
              isActive 
                ? 'bg-red-600 hover:bg-red-500 text-white shadow-red-900/40' 
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-950/40'
            }`}
          >
            {isActive ? <Square className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
            {isActive ? 'STOP OVERNIGHT RUN' : 'START OVERNIGHT RUN'}
          </button>
        </div>

        {/* Phase Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-8">
          {[
            { label: 'Riemann Search', icon: <RefreshCw className="w-4 h-4 text-amber-400" />, detail: 'Critical Line Sweep' },
            { label: 'Navier-Stokes', icon: <Activity className="w-4 h-4 text-cyan-400" />, detail: 'BKM Stress Test' },
            { label: '3-SAT Hardness', icon: <Brain className="w-4 h-4 text-emerald-400" />, detail: 'Phase Transition Probe' },
            { label: 'Lattice SU(3)', icon: <Cpu className="w-4 h-4 text-indigo-400" />, detail: 'HMC Mass Gap Sweeps' }
          ].map((phase, i) => (
            <div key={i} className="p-4 bg-slate-950/50 border border-slate-800 rounded-xl space-y-2">
              <div className="flex items-center gap-2">
                {phase.icon}
                <span className="text-xs font-bold text-slate-300">{phase.label}</span>
              </div>
              <p className="text-[10px] text-slate-500 uppercase">{phase.detail}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Real-time Metrics */}
        <div className="lg:col-span-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative group overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <TrendingUp className="w-12 h-12 text-white" />
              </div>
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                <Clock className="w-3 h-3" /> Runtime Telemetry
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-xs text-slate-400">Total Operations</span>
                  <div className="text-xl font-bold text-white">{(stats.total_ops / 1e6).toFixed(2)}M</div>
                </div>
                <div className="space-y-1">
                  <span className="text-xs text-slate-400">Elapsed Time</span>
                  <div className="text-xl font-bold text-indigo-400">
                    {telemetry ? `${Math.floor(telemetry.elapsed_seconds / 60)}m ${telemetry.elapsed_seconds % 60}s` : '0s'}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative group overflow-hidden">
               <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                <Activity className="w-3 h-3 text-cyan-400" /> Mathematical Targets
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-xs text-slate-400">Riemann Zeros Found</span>
                  <div className="text-xl font-bold text-amber-400">{stats.riemann_zeros_found}</div>
                </div>
                <div className="space-y-1">
                  <span className="text-xs text-slate-400">SAT Instances</span>
                  <div className="text-xl font-bold text-emerald-400">{stats.sat_instances_solved}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Visual Activity Log */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <Sparkles className="w-3 h-3 text-indigo-400" /> Deep Search Stream
              </div>
              {isActive && <div className="flex items-center gap-1.5 px-2 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded text-[10px] font-bold">
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-pulse" /> LIVE
              </div>}
            </div>

            <div className="h-[400px] overflow-y-auto pr-2 custom-scrollbar space-y-2">
              {logs.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-600">
                  <Terminal className="w-12 h-12 opacity-10 mb-4" />
                  <p className="text-xs italic">System idle. Awaiting command execution...</p>
                </div>
              ) : (
                logs.map((log, i) => (
                  <div key={i} className="p-3 bg-slate-950/50 border border-slate-800/50 rounded-lg text-xs font-mono group hover:border-slate-700 transition">
                    <span className="text-indigo-500 opacity-50 mr-2">➜</span>
                    <span className="text-slate-300">{log}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Tactical Summary */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 shadow-2xl">
            <h2 className="text-sm font-bold text-white mb-6 uppercase tracking-tight">Active Batch Strategy</h2>
            
            <div className="space-y-4">
              <div className="p-4 bg-slate-900/50 border border-slate-800 rounded-xl space-y-3">
                <div className="flex items-center gap-2 text-amber-400">
                  <RefreshCw className="w-4 h-4" />
                  <span className="text-xs font-bold">Riemann Zeta Scan</span>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-slate-500">CURRENT T</span>
                    <span className="text-slate-200">{telemetry?.current_t || '14.1347'}</span>
                  </div>
                  <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-500/50 w-2/3" />
                  </div>
                </div>
              </div>

              <div className="p-4 bg-slate-900/50 border border-slate-800 rounded-xl space-y-3">
                <div className="flex items-center gap-2 text-cyan-400">
                  <Activity className="w-4 h-4" />
                  <span className="text-xs font-bold">Navier-Stokes Stress</span>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-slate-500">MAX ENSTROPHY</span>
                    <span className="text-slate-200">{stats.ns_max_enstrophy.toFixed(6)}</span>
                  </div>
                  <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-cyan-500/50 w-1/3" />
                  </div>
                </div>
              </div>

              <div className="p-4 bg-slate-900/50 border border-slate-800 rounded-xl space-y-3">
                <div className="flex items-center gap-2 text-emerald-400">
                  <Brain className="w-4 h-4" />
                  <span className="text-xs font-bold">SAT Conflict Analysis</span>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-slate-500">CONFLICTS TRACED</span>
                    <span className="text-slate-200">{stats.sat_conflicts}</span>
                  </div>
                  <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500/50 w-1/2" />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-800 space-y-4">
              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" /> Persistence Layer
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-900/50 border border-slate-800 rounded-xl">
                 <div className="flex items-center gap-2">
                    <Database className="w-4 h-4 text-slate-400" />
                    <span className="text-xs text-slate-300">overnight_results.json</span>
                 </div>
                 <div className="text-[10px] text-emerald-500 font-bold">SYNC ACTIVE</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
