import React, { useState, useEffect, useRef } from 'react';
import { Socket } from 'socket.io-client';
import { 
  Terminal, Play, Trash2, Cpu, Shield, 
  Sparkles, CheckCircle, Clock, Zap
} from 'lucide-react';

interface ConstellationConsoleProps {
  socket: Socket | null;
  socketConnected: boolean;
}

interface LogEntry {
  id: string;
  timestamp: string;
  source: 'DARPA' | 'TRINITY' | 'MILLENNIUM' | 'SYS' | 'STDOUT';
  data: any;
}

export default function ConstellationConsole({ socket, socketConnected }: ConstellationConsoleProps) {
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: 'init-1',
      timestamp: new Date().toLocaleTimeString(),
      source: 'SYS',
      data: {
        event: 'NEXUS_ONLINE',
        message: 'Constellation Crew bridge operational. Pikachu, Starlight, and Hal standing by.',
        target: 'ASUS Z690 / RTX 3090 / Debian 12'
      }
    }
  ]);
  const [activeTask, setActiveTask] = useState<string | null>(null);
  const [agentPrompt, setAgentPrompt] = useState<string>('');
  const [agentCalling, setAgentCalling] = useState<boolean>(false);
  const [lastAgentReply, setLastAgentReply] = useState<{
    reply: string;
    source?: string;
    model?: string;
    toolsExecuted?: Array<{ tool: string; args: any; result: any; durationMs: number }>;
  } | null>(null);
  const logEndRef = useRef<HTMLDivElement>(null);

  const handleSendAgentPrompt = async (promptToSend?: string) => {
    const text = promptToSend || agentPrompt;
    if (!text.trim()) return;

    setAgentCalling(true);
    try {
      const res = await fetch('/api/gemini/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: text,
          persona: 'Constellation Crew (Pikachu, Starlight, Hal)',
          domain: 'RF Engineering, Baofeng Memory, CUDA DSP'
        })
      });

      const data = await res.json();
      if (data.success) {
        setLastAgentReply({
          reply: data.reply,
          source: data.source,
          model: data.model,
          toolsExecuted: data.toolsExecuted
        });

        // Add to telemetry log stream
        setLogs(prev => [
          ...prev,
          {
            id: `${Date.now()}`,
            timestamp: new Date().toLocaleTimeString(),
            source: 'SYS',
            data: {
              event: 'AGENT_TOOL_CALL_CYCLE',
              prompt: text,
              source: data.source,
              toolsCount: data.toolsExecuted?.length || 0,
              tools: data.toolsExecuted?.map((t: any) => t.tool) || []
            }
          }
        ]);
      }
    } catch (err: any) {
      console.error('Agent invocation failed:', err);
    } finally {
      setAgentCalling(false);
      setAgentPrompt('');
    }
  };

  useEffect(() => {
    if (!socket) return;

    const handleTelemetry = (payload: any) => {
      setLogs((prev) => [
        ...prev.slice(-150), // keep latest 150 entries to prevent memory bloating
        {
          id: `${Date.now()}-${Math.random()}`,
          timestamp: new Date().toLocaleTimeString(),
          source: payload.solver ? 'TRINITY' : (payload.challenge ? 'DARPA' : 'SYS'),
          data: payload
        }
      ]);
    };

    const handleRawStream = (data: any) => {
      setLogs((prev) => [
        ...prev.slice(-150),
        {
          id: `${Date.now()}-${Math.random()}`,
          timestamp: new Date().toLocaleTimeString(),
          source: 'STDOUT',
          data: { raw: data.payload || data }
        }
      ]);
    };

    socket.on('agent_telemetry', handleTelemetry);
    socket.on('python_engine_telemetry', handleRawStream);

    return () => {
      socket.off('agent_telemetry', handleTelemetry);
      socket.off('python_engine_telemetry', handleRawStream);
    };
  }, [socket]);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const dispatchAction = (action: string, taskName: string) => {
    setActiveTask(taskName);
    if (socket) {
      socket.emit('dispatch_agent', { action, cycles: 3 });
    } else {
      // Simulate response if socket is offline
      setTimeout(() => {
        setLogs(prev => [
          ...prev,
          {
            id: `${Date.now()}`,
            timestamp: new Date().toLocaleTimeString(),
            source: 'DARPA',
            data: {
              status: 'SOLVED',
              action,
              quantum_mitigation: 'Adaptive Phase Cancellation -64.2 dB',
              target: 'Simulated Local GPU Execution (RTX 3090)',
              proof_hash: '0x9E3F1A2B'
            }
          }
        ]);
        setActiveTask(null);
      }, 800);
    }
    setTimeout(() => setActiveTask(null), 3000);
  };

  const clearLogs = () => {
    setLogs([]);
  };

  return (
    <div className="space-y-6 font-mono">
      
      {/* Cockpit Command Banner */}
      <div className="bg-slate-900/90 border border-emerald-900/60 rounded-xl p-5 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          
          <div className="flex items-center gap-4">
            <div className="p-3 bg-emerald-950/80 border border-emerald-700/60 rounded-lg text-emerald-400">
              <Terminal className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight text-emerald-100">
                  CONSTELLATION COCKPIT & AGENTS
                </h2>
                <span className="px-2 py-0.5 text-xs bg-emerald-950 text-emerald-300 border border-emerald-800 rounded">
                  DARPA & TRINITY
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Real-Time Python Nexus Dispatcher • Quantum EW Simulations • Post-Quantum Cryptanalysis
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2.5 py-1 bg-slate-950 border border-slate-800 rounded text-amber-300">
              👑 Commander (L99)
            </span>
            <span className="px-2.5 py-1 bg-slate-950 border border-slate-800 rounded text-slate-300">
              ⚡ Pikachu (Kernel #01)
            </span>
            <span className="px-2.5 py-1 bg-slate-950 border border-slate-800 rounded text-sky-300">
              ✨ Starlight (DSP #02)
            </span>
            <span className="px-2.5 py-1 bg-slate-950 border border-slate-800 rounded text-rose-300">
              🔴 Hal-Zero (Supervisor #03)
            </span>
            <span className="px-2.5 py-1 bg-slate-950 border border-slate-800 rounded text-emerald-300">
              🦈 Team Zissou & All 68+ Units
            </span>
          </div>

        </div>

        {/* Action Dispatch Buttons */}
        <div className="mt-4 pt-4 border-t border-slate-800 flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => dispatchAction('run_crew_roll_call', 'Full Constellation Roll Call')}
            disabled={activeTask !== null}
            className="flex items-center gap-2 px-3.5 py-2 bg-amber-950 hover:bg-amber-900 border border-amber-600 text-amber-200 text-xs font-bold rounded-lg transition-colors disabled:opacity-50 shadow-[0_0_15px_rgba(245,158,11,0.2)]"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            FULL CREW ROLL CALL (ALL HANDS)
          </button>

          <button
            onClick={() => dispatchAction('run_darpa_04', 'DARPA EW Quantum Phase')}
            disabled={activeTask !== null}
            className="flex items-center gap-2 px-3.5 py-2 bg-emerald-950 hover:bg-emerald-900 border border-emerald-700 text-emerald-200 text-xs font-bold rounded-lg transition-colors disabled:opacity-50"
          >
            <Zap className="w-3.5 h-3.5 text-emerald-400" />
            DARPA-04 COGNITIVE EW
          </button>

          <button
            onClick={() => dispatchAction('run_trinity_forge', 'Trinity Forge PQ Stress')}
            disabled={activeTask !== null}
            className="flex items-center gap-2 px-3.5 py-2 bg-purple-950 hover:bg-purple-900 border border-purple-700 text-purple-200 text-xs font-bold rounded-lg transition-colors disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            TRINITY FORGE (SHOR/GROVER)
          </button>

          <button
            onClick={() => dispatchAction('run_millennium_solver', 'Millennium Solver')}
            disabled={activeTask !== null}
            className="flex items-center gap-2 px-3.5 py-2 bg-sky-950 hover:bg-sky-900 border border-sky-700 text-sky-200 text-xs font-bold rounded-lg transition-colors disabled:opacity-50"
          >
            <Cpu className="w-3.5 h-3.5 text-sky-400" />
            MILLENNIUM GRAND SOLVER
          </button>

          <button
            onClick={() => dispatchAction('run_darpa_01', 'DARPA Quantum RF')}
            disabled={activeTask !== null}
            className="flex items-center gap-2 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-bold rounded-lg transition-colors disabled:opacity-50"
          >
            <Shield className="w-3.5 h-3.5 text-slate-400" />
            DARPA-01 ATOMIC RF SENSING
          </button>

          <button
            onClick={clearLogs}
            className="ml-auto flex items-center gap-1.5 px-3 py-2 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-400 text-xs rounded-lg transition-colors"
            title="Clear Console Buffer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            CLEAR
          </button>
        </div>
      </div>

      {/* Autonomous Agent Tool Calling Panel */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-bold text-slate-200 tracking-wider">
              CONSTELLATION COPILOT • REAL-TIME TOOL CALLING AGENT
            </span>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
            GOOGLE GENAI & LOCAL MCP
          </span>
        </div>

        {/* Quick Suggestion Chips */}
        <div className="flex flex-wrap gap-1.5 text-xs">
          {[
            "Scan B-Tech Cable Ports",
            "Validate 146.520 MHz Simplex & Harmonics",
            "Run RTX 3090 CUDA Benchmark",
            "Synthesize APRS Beacon for W7XYZ-9",
            "Search Vault for Cognitive EW",
            "Generate Debian 12 Setup & Udev Script"
          ].map(chip => (
            <button
              key={chip}
              onClick={() => handleSendAgentPrompt(chip)}
              disabled={agentCalling}
              className="px-2.5 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200 rounded-lg text-[11px] transition-colors disabled:opacity-50"
            >
              ⚡ {chip}
            </button>
          ))}
        </div>

        {/* Prompt Input Form */}
        <div className="flex gap-2">
          <input
            type="text"
            value={agentPrompt}
            onChange={(e) => setAgentPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSendAgentPrompt();
            }}
            placeholder="Instruct the agent (e.g. 'Audit 146.520 MHz harmonics' or 'Benchmark cuFFT on RTX 3090')..."
            className="flex-1 px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-600 font-sans"
          />
          <button
            onClick={() => handleSendAgentPrompt()}
            disabled={agentCalling || !agentPrompt.trim()}
            className="flex items-center gap-2 px-5 py-2.5 bg-emerald-950 hover:bg-emerald-900 border border-emerald-700 text-emerald-200 text-xs font-bold rounded-lg transition-colors disabled:opacity-50 shadow-[0_0_15px_rgba(16,185,129,0.15)]"
          >
            <Play className={`w-3.5 h-3.5 text-emerald-400 ${agentCalling ? 'animate-spin' : ''}`} />
            {agentCalling ? 'TRANSMITTING...' : 'TRANSMIT'}
          </button>
        </div>

        {/* Last Agent Response Display with Tool Call Cards */}
        {lastAgentReply && (
          <div className="p-4 bg-slate-950 border border-emerald-950/80 rounded-xl space-y-3">
            <div className="flex items-center justify-between text-[11px]">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span className="text-emerald-300 font-bold">{lastAgentReply.source || 'Agent Telemetry'}</span>
                {lastAgentReply.model && (
                  <span className="text-slate-500 font-mono">[{lastAgentReply.model}]</span>
                )}
              </div>
              <span className="text-slate-500">Autonomous Execution Complete</span>
            </div>

            {/* Render executed tool cards if agent invoked tools */}
            {lastAgentReply.toolsExecuted && lastAgentReply.toolsExecuted.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-900">
                <div className="text-[10px] text-slate-500 uppercase font-bold flex items-center gap-1.5">
                  <Zap className="w-3 h-3 text-amber-400" />
                  DYNAMIC TOOLS INVOKED BY AGENT ({lastAgentReply.toolsExecuted.length})
                </div>
                {lastAgentReply.toolsExecuted.map((call, idx) => (
                  <div key={idx} className="p-2.5 bg-slate-900/90 border border-slate-800 rounded-lg text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-amber-300 font-mono">`{call.tool}`</span>
                      <span className="text-[10px] text-sky-400 font-mono">{call.durationMs} ms</span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Arguments: <span className="font-mono text-slate-300">{JSON.stringify(call.args)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="text-xs text-slate-200 font-sans leading-relaxed whitespace-pre-wrap pt-1">
              {lastAgentReply.reply}
            </div>
          </div>
        )}
      </div>

      {/* Live Terminal Log Stream */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 shadow-2xl space-y-2 h-[480px] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-900 pb-2 text-xs text-slate-500">
          <span>STDOUT / STDIN TELEMETRY BUS (`nexus_dispatcher.py`)</span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            {socketConnected ? 'BRIDGE CONNECTED' : 'LOCAL SIMULATOR'}
          </span>
        </div>

        {logs.map((log) => (
          <div
            key={log.id}
            className="p-3 bg-slate-900/70 border border-slate-800/80 rounded-lg text-xs space-y-1 hover:border-slate-700 transition-colors"
          >
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <div className="flex items-center gap-2">
                <span className={`font-bold px-1.5 py-0.5 rounded text-[10px] ${
                  log.source === 'DARPA' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' :
                  log.source === 'TRINITY' ? 'bg-purple-950 text-purple-300 border border-purple-800' :
                  log.source === 'MILLENNIUM' ? 'bg-sky-950 text-sky-300 border border-sky-800' :
                  'bg-slate-800 text-slate-300'
                }`}>
                  [{log.source}]
                </span>
                <span className="text-slate-400">{log.data.event || log.data.challenge || 'LOG_ENTRY'}</span>
              </div>
              <span className="flex items-center gap-1 text-[10px]">
                <Clock className="w-3 h-3" />
                {log.timestamp}
              </span>
            </div>

            <pre className="text-slate-300 overflow-x-auto text-[11px] leading-relaxed pt-1">
              {JSON.stringify(log.data, null, 2)}
            </pre>
          </div>
        ))}
        <div ref={logEndRef} />
      </div>

    </div>
  );
}
