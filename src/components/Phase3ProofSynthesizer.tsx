import React, { useState, useEffect, useRef } from 'react';
import { Socket } from 'socket.io-client';
import { 
  Network, GitBranch, Cpu, Zap, Server, ShieldCheck, CheckCircle2, Lock, Activity
} from 'lucide-react';

interface Phase3ProofProps {
  socket: Socket | null;
  socketConnected: boolean;
}

interface ProofTelemetry {
  proof_depth: number;
  tactics_evaluated: number;
  lattice_shortest_vector: string;
  rust_verified_nodes: number;
  formal_certainty: number;
}

export default function Phase3ProofSynthesizer({ socket, socketConnected }: Phase3ProofProps) {
  const [active, setActive] = useState(false);
  const [runtime, setRuntime] = useState<number>(0);
  const [telemetry, setTelemetry] = useState<ProofTelemetry | null>(null);
  const [history, setHistory] = useState<ProofTelemetry[]>([]);
  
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
      if (payload.event === 'phase3_proof_telemetry') {
        const data: ProofTelemetry = {
          proof_depth: payload.proof_depth,
          tactics_evaluated: payload.tactics_evaluated,
          lattice_shortest_vector: payload.lattice_shortest_vector,
          rust_verified_nodes: payload.rust_verified_nodes,
          formal_certainty: payload.formal_certainty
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

  // Canvas visualizer: Quantum Lattice Proof Search Tree
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let time = 0;
    
    // Create a static branching structure for the lattice
    const nodes: {x: number, y: number, active: boolean, depth: number}[] = [];
    const width = canvas.width;
    const height = canvas.height;
    
    for (let i = 0; i < 50; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        active: false,
        depth: Math.floor(Math.random() * 5)
      });
    }

    const draw = () => {
      time += 0.05;
      ctx.clearRect(0, 0, width, height);
      
      // Draw background grid
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      for(let i=0; i<width; i+=40) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, height); ctx.stroke();
      }
      for(let i=0; i<height; i+=40) {
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(width, i); ctx.stroke();
      }

      if (active) {
        // Draw the Quantum Lattice Search (connecting nodes)
        ctx.lineWidth = 1.5;
        
        for (let i = 0; i < nodes.length; i++) {
          for (let j = i + 1; j < nodes.length; j++) {
            const dx = nodes[i].x - nodes[j].x;
            const dy = nodes[i].y - nodes[j].y;
            const dist = Math.sqrt(dx*dx + dy*dy);
            
            if (dist < 120) {
              // Pulse the connections using time and distance
              const isActivePath = (Math.sin(time * 2 + i) > 0.8);
              
              if (isActivePath) {
                ctx.strokeStyle = '#a855f7'; // Purple (Quantum Search)
                ctx.beginPath();
                ctx.moveTo(nodes[i].x, nodes[i].y);
                ctx.lineTo(nodes[j].x, nodes[j].y);
                ctx.stroke();
                
                // Draw a Rust verification dot moving along the path
                const progress = (time % 2) / 2;
                const dotX = nodes[i].x - dx * progress;
                const dotY = nodes[i].y - dy * progress;
                ctx.fillStyle = '#10b981'; // Emerald (Rust Verifier)
                ctx.beginPath();
                ctx.arc(dotX, dotY, 3, 0, Math.PI * 2);
                ctx.fill();
              } else {
                ctx.strokeStyle = '#334155';
                ctx.beginPath();
                ctx.moveTo(nodes[i].x, nodes[i].y);
                ctx.lineTo(nodes[j].x, nodes[j].y);
                ctx.stroke();
              }
            }
          }
          
          // Draw nodes
          ctx.fillStyle = (Math.sin(time + i) > 0) ? '#a855f7' : '#475569';
          ctx.beginPath();
          ctx.arc(nodes[i].x, nodes[i].y, 4, 0, Math.PI * 2);
          ctx.fill();
        }
        
        // Highlight the "Shortest Vector" path (LWE)
        if (Math.random() > 0.3) {
          ctx.strokeStyle = '#38bdf8'; // Sky blue for Post-Quantum Path
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(width * 0.1, height * 0.5);
          ctx.lineTo(width * 0.4, height * 0.2 + Math.sin(time)*20);
          ctx.lineTo(width * 0.7, height * 0.8 + Math.cos(time)*20);
          ctx.lineTo(width * 0.9, height * 0.5);
          ctx.stroke();
        }
      }

      animationRef.current = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [active]);

  const togglePhase3 = () => {
    const nextState = !active;
    setActive(nextState);
    if (socket && socketConnected) {
      if (nextState) {
        setHistory([]);
        setRuntime(0);
        socket.emit('dispatch_agent', { action: 'start_phase3_proof' });
      } else {
        socket.emit('dispatch_agent', { action: 'stop_phase3_proof' });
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
      <div className="bg-slate-900/90 border border-purple-900/60 rounded-xl p-5 shadow-xl relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
              style={{ backgroundImage: 'linear-gradient(#a855f7 1px, transparent 1px), linear-gradient(90deg, #a855f7 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
        </div>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-950/80 border border-purple-700/60 rounded-lg text-purple-400">
              <GitBranch className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight text-purple-100 uppercase">
                  PHASE 3: FORMAL PROOF SYNTHESIZER
                </h2>
                <span className={`px-2 py-0.5 text-[10px] font-bold rounded border ${
                  active 
                    ? 'bg-purple-950 text-purple-300 border-purple-800 animate-pulse' 
                    : 'bg-slate-900 text-slate-500 border-slate-800'
                }`}>
                  {active ? '3-SAT LOGIC ENGINE ACTIVE' : 'SYSTEM STANDBY'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Target: P vs NP Logical Axioms • PURE-PYTHON CPU ENGINE
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={togglePhase3}
              className={`px-4 py-2 border text-xs font-bold rounded-lg transition-colors flex items-center gap-2 ${
                active 
                  ? 'bg-rose-950/80 border-rose-700 text-rose-200 hover:bg-rose-900' 
                  : 'bg-purple-950/80 border-purple-700 text-purple-200 hover:bg-purple-900'
              }`}
            >
              <Zap className="w-4 h-4" />
              {active ? 'ABORT PROOF SEARCH' : 'INITIATE FORMAL PROOF'}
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
            <div className={`p-4 rounded-xl border flex flex-col items-center text-center gap-2 transition-colors ${active ? 'bg-sky-950/40 border-sky-800/60' : 'bg-slate-950 border-slate-800'}`}>
              <Lock className={`w-6 h-6 ${active ? 'text-sky-400' : 'text-slate-500'}`} />
              <div className="text-[10px] text-slate-400 uppercase">Problem Generator</div>
              <div className="text-xs font-bold text-slate-200">3-SAT Generator</div>
              <div className={`text-[9px] ${active ? 'text-sky-300' : 'text-slate-600'}`}>{active ? 'Phase Transition NP-Hard' : 'Offline'}</div>
            </div>
            
            <div className={`p-4 rounded-xl border flex flex-col items-center text-center gap-2 transition-colors ${active ? 'bg-purple-950/40 border-purple-800/60' : 'bg-slate-950 border-slate-800'}`}>
              <Cpu className={`w-6 h-6 ${active ? 'text-purple-400' : 'text-slate-500'}`} />
              <div className="text-[10px] text-slate-400 uppercase">Compute Engine</div>
              <div className="text-xs font-bold text-slate-200">Local i7 CPU</div>
              <div className={`text-[9px] ${active ? 'text-purple-300' : 'text-slate-600'}`}>{active ? 'Deterministic DPLL Brute Force' : 'Offline'}</div>
            </div>

            <div className={`p-4 rounded-xl border flex flex-col items-center text-center gap-2 transition-colors ${active ? 'bg-emerald-950/40 border-emerald-800/60' : 'bg-slate-950 border-slate-800'}`}>
              <ShieldCheck className={`w-6 h-6 ${active ? 'text-emerald-400' : 'text-slate-500'}`} />
              <div className="text-[10px] text-slate-400 uppercase">Axiom Verifier</div>
              <div className="text-xs font-bold text-slate-200">Truth Tables</div>
              <div className={`text-[9px] ${active ? 'text-emerald-300' : 'text-slate-600'}`}>{active ? 'Satisfiability Logic Eval' : 'Offline'}</div>
            </div>
          </div>

          {/* Visualization Canvas */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                <GitBranch className="w-4 h-4 text-purple-400" />
                Lean 4 Tactic Tree (LWE Lattice Space)
              </div>
            </div>
            <div className="w-full bg-[#020617] rounded-lg overflow-hidden border border-slate-900 relative h-64">
              <canvas 
                ref={canvasRef} 
                width={800} 
                height={256}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2 left-2 text-[10px] text-sky-400/80 font-bold bg-slate-950/50 px-1 rounded">TRINITY SHORTEST VECTOR</div>
              {active && (
                <div className="absolute bottom-2 right-2 text-[10px] text-emerald-400/80 font-bold bg-slate-950/50 px-1 rounded">RUST NODE VERIFICATION</div>
              )}
            </div>
          </div>

          {/* Verification Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
              <div className="text-[10px] text-slate-500 uppercase mb-1">Formal Proof Certainty</div>
              <div className="text-xl font-bold text-emerald-400">
                {telemetry ? telemetry.formal_certainty.toFixed(4) : '0.0000'}%
              </div>
              <div className="text-[10px] text-slate-400 mt-1">Goal: 100.0000% (Mathematical Standard)</div>
            </div>
            <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
              <div className="text-[10px] text-slate-500 uppercase mb-1">Brute Force Operations</div>
              <div className="text-xl font-bold text-purple-300">
                {telemetry ? telemetry.tactics_evaluated.toLocaleString() : '0'}
              </div>
              <div className="text-[10px] text-slate-400 mt-1">DPLL Logic Steps</div>
            </div>
          </div>

        </div>

        {/* Right Col - Live Log */}
        <div className="space-y-4">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 shadow-xl h-full flex flex-col">
            <div className="flex items-center gap-2 mb-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
              <Activity className="w-4 h-4 text-purple-400" />
              Live Truth Table Stream
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar max-h-[500px]">
              {history.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-2 opacity-50">
                  <Lock className="w-8 h-8" />
                  <span className="text-xs text-center">Awaiting Truth Table Evaluations...</span>
                </div>
              ) : (
                history.map((log, idx) => (
                  <div key={idx} className="p-2.5 bg-slate-900 border border-slate-800 rounded flex flex-col gap-1.5">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] text-slate-500 font-bold">DEPTH #{log.proof_depth}</span>
                      <span className="text-[9px] px-1.5 py-0.5 bg-emerald-950 text-emerald-400 border border-emerald-800 rounded flex items-center gap-1">
                        <CheckCircle2 className="w-2.5 h-2.5" /> {log.rust_verified_nodes.toLocaleString()} AXIOMS
                      </span>
                    </div>
                    <div className="text-[10px] font-bold text-sky-300 break-all font-mono">
                      {log.lattice_shortest_vector}
                    </div>
                    <div className="text-[10px] text-slate-500 border-t border-slate-800/80 pt-1 mt-0.5">
                      Certainty: {log.formal_certainty.toFixed(4)}% | Ops: {log.tactics_evaluated.toLocaleString()}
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
