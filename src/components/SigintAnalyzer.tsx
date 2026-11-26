import React, { useState, useEffect } from 'react';
import { Socket } from 'socket.io-client';
import { 
  Radar, Cpu, Target, Activity, ShieldAlert,
  Wifi, Zap, ChevronRight, Crosshair, Terminal
} from 'lucide-react';

interface SigintAnalyzerProps {
  socket: Socket | null;
  socketConnected: boolean;
}

interface SigintSignal {
  freq: number;
  type: string;
  power: number;
  confidence: number;
  bandwidth: string;
}

export default function SigintAnalyzer({ socket, socketConnected }: SigintAnalyzerProps) {
  const [signals, setSignals] = useState<SigintSignal[]>([]);
  const [cudaStatus, setCudaStatus] = useState<string>("RTX 3090 IDLE");
  const [engineActive, setEngineActive] = useState<boolean>(true);
  const [history, setHistory] = useState<{timestamp: string; log: string}[]>([]);

  useEffect(() => {
    if (!socket) return;

    const handleSigint = (payload: any) => {
      if (!engineActive) return;
      
      if (payload.signals) {
        setSignals(payload.signals);
        
        // Push a history log if there's a high confidence new signal
        payload.signals.forEach((sig: SigintSignal) => {
          if (sig.confidence > 90 && Math.random() > 0.8) {
            setHistory(prev => {
              const newLog = {
                timestamp: new Date().toLocaleTimeString(),
                log: `INTERCEPT: ${sig.type} on ${sig.freq.toFixed(4)} MHz (${sig.power} dBm)`
              };
              return [newLog, ...prev].slice(0, 15);
            });
          }
        });
      }
      if (payload.cuda_status) {
        setCudaStatus(payload.cuda_status);
      }
    };

    socket.on('sigint_classification', handleSigint);

    return () => {
      socket.off('sigint_classification', handleSigint);
    };
  }, [socket, engineActive]);

  return (
    <div className="space-y-6 font-mono selection:bg-rose-900 selection:text-rose-100">
      
      {/* Top Header */}
      <div className="bg-slate-900/90 border border-rose-900/60 rounded-xl p-5 shadow-xl relative overflow-hidden">
        {/* Decorative Grid Background */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
             style={{ backgroundImage: 'linear-gradient(#f43f5e 1px, transparent 1px), linear-gradient(90deg, #f43f5e 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-rose-950/80 border border-rose-700/60 rounded-lg text-rose-400">
              <Radar className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight text-rose-100 uppercase">
                  CUDA SIGINT AUTO-CLASSIFIER
                </h2>
                <span className={`px-2 py-0.5 text-xs font-bold rounded border ${
                  engineActive 
                    ? 'bg-rose-950 text-rose-300 border-rose-800 animate-pulse' 
                    : 'bg-slate-900 text-slate-500 border-slate-800'
                }`}>
                  {engineActive ? 'SCANNING' : 'STANDBY'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Real-Time RF Pattern Recognition • Fast Fourier Transform Feature Extraction • ASUS Z690 Rig
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs flex items-center gap-2">
              <Cpu className={`w-4 h-4 ${engineActive ? 'text-emerald-400' : 'text-slate-500'}`} />
              <span className="text-slate-300 font-bold">{cudaStatus}</span>
            </div>

            <button
              onClick={() => setEngineActive(!engineActive)}
              className={`px-4 py-2 border text-xs font-bold rounded-lg transition-colors flex items-center gap-2 ${
                engineActive 
                  ? 'bg-rose-950/80 border-rose-700 text-rose-200 hover:bg-rose-900' 
                  : 'bg-emerald-950/80 border-emerald-700 text-emerald-200 hover:bg-emerald-900'
              }`}
            >
              <Zap className="w-4 h-4" />
              {engineActive ? 'HALT CUDA ENGINE' : 'ENGAGE CUDA ENGINE'}
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Live Targets */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 shadow-xl">
            <div className="flex items-center gap-2 mb-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
              <Crosshair className="w-4 h-4 text-sky-400" />
              Live Target Intercepts
            </div>
            
            <div className="space-y-3 min-h-[300px]">
              {signals.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-48 text-slate-500 space-y-2">
                  <Radar className="w-8 h-8 opacity-20" />
                  <span className="text-xs">No targets currently above squelch threshold.</span>
                </div>
              ) : (
                signals.map((sig, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-slate-900/60 border border-slate-800/80 rounded-lg group hover:border-slate-600 transition-colors">
                    
                    <div className="flex items-center gap-4">
                      <div className="flex flex-col items-center justify-center w-14 h-14 bg-slate-950 rounded border border-slate-800 relative">
                        <span className="text-xs font-bold text-slate-300 absolute top-1">{sig.confidence}%</span>
                        <Activity className="w-4 h-4 text-rose-400 absolute bottom-1.5" />
                      </div>
                      
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold text-slate-100">{sig.freq.toFixed(4)} <span className="text-xs text-slate-500 font-normal">MHz</span></span>
                          {sig.power > -50 && <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />}
                        </div>
                        <div className="text-xs text-rose-400 font-bold">{sig.type}</div>
                      </div>
                    </div>
                    
                    <div className="text-right hidden sm:block">
                      <div className="text-xs text-slate-400 uppercase">{sig.bandwidth}</div>
                      <div className="text-sm font-bold text-slate-300">{sig.power} <span className="text-[10px] text-slate-500">dBm</span></div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Telemetry & Log */}
        <div className="space-y-4">
          
          {/* Signal Intelligence Log */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 shadow-xl h-full max-h-[500px] flex flex-col">
            <div className="flex items-center gap-2 mb-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
              <Terminal className="w-4 h-4 text-emerald-400" />
              SIGINT Event Log
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-2.5 pr-2 custom-scrollbar">
              {history.length === 0 ? (
                <div className="text-[10px] text-slate-600">Awaiting significant intercepts...</div>
              ) : (
                history.map((h, i) => (
                  <div key={i} className="text-[11px] leading-relaxed border-l-2 border-emerald-900 pl-2">
                    <span className="text-slate-500 mr-2">[{h.timestamp}]</span>
                    <span className="text-emerald-300">{h.log}</span>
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
