import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  Activity, 
  Cpu, 
  RefreshCw, 
  ArrowRight, 
  ArrowLeftRight, 
  ShieldCheck, 
  Sparkles, 
  Layers, 
  Network, 
  CheckCircle2, 
  BarChart2, 
  Sliders, 
  Terminal, 
  Flame,
  Clock,
  Database,
  Radio
} from 'lucide-react';

interface TelemetryData {
  iteration: number;
  global_efficiency_score: number;
  effective_bandwidth_multiplier: number;
  rtt_transit_ms: number;
  gpu_compression_ratio: number;
  gpu_encode_latency_us: number;
  tpu_microbatch_size: number;
  tpu_pipeline_bubble_pct: number;
  tpu_mfu_utilization_pct: number;
  gemini_speculative_gamma: number;
  gemini_speculative_acceptance_rate: number;
  composite_token_velocity_tps: number;
  history: Array<{
    step: number;
    efficiency: number;
    token_velocity: number;
    bubble_pct: number;
    compression_ratio: number;
  }>;
}

export const RecursiveCommsOrchestrator: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'loop' | 'compression' | 'dispatch' | 'speculative'>('loop');
  const [telemetry, setTelemetry] = useState<TelemetryData | null>(null);
  const [stepping, setStepping] = useState<boolean>(false);
  const [feedbackDelta, setFeedbackDelta] = useState<any>(null);

  // Compression simulator state
  const [payloadKb, setPayloadKb] = useState<number>(256);
  const [bandwidthMbps, setBandwidthMbps] = useState<number>(100);
  const [networkRttMs, setNetworkRttMs] = useState<number>(28);
  const [compressionCodec, setCompressionCodec] = useState<string>('CUDA_FP8_E4M3');
  const [pipeResult, setPipeResult] = useState<any>(null);

  // Dispatch state
  const [taskQuery, setTaskQuery] = useState<string>('Speculative LLM Synthesis & Reasoning');
  const [dispatchResult, setDispatchResult] = useState<any>(null);

  // Speculative state
  const [candidateGamma, setCandidateGamma] = useState<number>(5);
  const [acceptanceProb, setAcceptanceProb] = useState<number>(0.82);
  const [speculativeResult, setSpeculativeResult] = useState<any>(null);

  useEffect(() => {
    fetchTelemetry();
    runPipeOptimization(payloadKb, bandwidthMbps, networkRttMs, compressionCodec);
    runHybridDispatch(taskQuery);
    runSpeculativeCalc(candidateGamma, acceptanceProb);
  }, []);

  const fetchTelemetry = async () => {
    try {
      const res = await fetch('/api/comms/telemetry');
      const data = await res.json();
      if (data.success && data.telemetry) {
        setTelemetry(data.telemetry);
      }
    } catch (err) {
      console.error('Failed to fetch comms telemetry:', err);
    }
  };

  const triggerRecursiveStep = async () => {
    setStepping(true);
    try {
      const res = await fetch('/api/comms/recursive-step', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ learning_rate: 0.15 })
      });
      const data = await res.json();
      if (data.success) {
        setTelemetry(data.telemetry);
        setFeedbackDelta(data.feedback_deltas);
      }
    } catch (err) {
      console.error('Failed to step recursive loop:', err);
    } finally {
      setStepping(false);
    }
  };

  const runPipeOptimization = async (kb: number, mbps: number, rtt: number, codec: string) => {
    try {
      const res = await fetch('/api/comms/optimize-pipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          payload_size_kb: kb,
          network_bandwidth_mbps: mbps,
          network_rtt_ms: rtt,
          compression_codec: codec
        })
      });
      const data = await res.json();
      if (data.success) {
        setPipeResult(data);
      }
    } catch (err) {
      console.error('Failed to optimize pipe:', err);
    }
  };

  const runHybridDispatch = async (task: string) => {
    try {
      const res = await fetch('/api/comms/hybrid-routing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task_description: task })
      });
      const data = await res.json();
      if (data.success) {
        setDispatchResult(data);
      }
    } catch (err) {
      console.error('Failed to run dispatch:', err);
    }
  };

  const runSpeculativeCalc = async (gamma: number, alpha: number) => {
    try {
      const res = await fetch('/api/comms/speculative-decoding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ candidate_gamma: gamma, acceptance_rate: alpha })
      });
      const data = await res.json();
      if (data.success) {
        setSpeculativeResult(data);
      }
    } catch (err) {
      console.error('Failed to calc speculative:', err);
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950/60 border border-slate-800 rounded-xl p-5 shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-emerald-950 border border-emerald-700/60 rounded-lg text-emerald-400">
                <ArrowLeftRight className="w-5 h-5" />
              </span>
              <h1 className="text-xl sm:text-2xl font-mono font-bold text-slate-100 tracking-tight">
                Recursive GPU ⇋ Cloud TPU Comms & Agentic Orchestrator
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-mono bg-emerald-950 text-emerald-300 border border-emerald-800 rounded font-bold">
                CLOSED-LOOP FEEDBACK
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 font-mono">
              Host RTX 3090 CUDA Compression • Low-Latency Network Pipe • Dynamic TPU Micro-Batching • Speculative Decoding (γ={telemetry?.gemini_speculative_gamma || 5})
            </p>
          </div>

          {/* Quick Metrics Badge */}
          <div className="flex items-center gap-3">
            {telemetry && (
              <div className="flex items-center gap-3 p-2 bg-slate-950/80 border border-slate-800 rounded-xl font-mono">
                <div className="text-right">
                  <div className="text-[10px] text-slate-400 uppercase">Global Efficiency</div>
                  <div className="text-lg font-bold text-emerald-400 flex items-center justify-end gap-1">
                    <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
                    {telemetry.global_efficiency_score}%
                  </div>
                </div>
                <div className="h-8 w-px bg-slate-800" />
                <div className="text-right">
                  <div className="text-[10px] text-slate-400 uppercase">Token Velocity</div>
                  <div className="text-lg font-bold text-indigo-300">
                    {telemetry.composite_token_velocity_tps} tps
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sub-Tabs Navigation */}
        <div className="flex items-center gap-2 mt-6 pt-4 border-t border-slate-800/80 overflow-x-auto">
          {[
            { id: 'loop', label: 'Closed-Loop Recursive Optimizer', icon: <RefreshCw className="w-4 h-4" /> },
            { id: 'compression', label: 'CUDA Comms & Pipe Simulator', icon: <Network className="w-4 h-4" /> },
            { id: 'dispatch', label: 'Hybrid Workload Dispatcher', icon: <Sliders className="w-4 h-4" /> },
            { id: 'speculative', label: 'Speculative Decoding Tuner', icon: <Zap className="w-4 h-4" /> }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`px-3.5 py-2 rounded-lg text-xs font-mono font-medium flex items-center gap-2 transition-all whitespace-nowrap ${
                activeSubTab === tab.id
                  ? 'bg-emerald-950 text-emerald-200 border border-emerald-700 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* ARCHITECTURAL FLOW PIPELINE (Visible across all tabs)                     */}
      {/* ========================================================================= */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 sm:p-5 space-y-3 font-mono">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-300 font-bold flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-400" />
            BIDIRECTIONAL DISTRIBUTED EXECUTION PIPELINE
          </span>
          <span className="text-[11px] text-slate-500">
            Step #{telemetry?.iteration || 14} • Real-time Closed Feedback Loop
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-2">
          
          {/* Node 1: Host GPU */}
          <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 relative space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-amber-400 font-bold uppercase flex items-center gap-1">
                <Cpu className="w-3.5 h-3.5" />
                1. Local Host Rig
              </span>
              <span className="text-[9px] px-1.5 py-0.5 bg-amber-950/80 text-amber-300 border border-amber-800 rounded">
                RTX 3090 24GB
              </span>
            </div>
            <div className="text-xs text-slate-200 font-bold">ASUS Z690 DDR5 + CUDA</div>
            <div className="text-[11px] text-slate-400 space-y-1">
              <div>• CUDA FP8 / Zstd Compress</div>
              <div>• 184.5 tps Draft Engine (2B)</div>
              <div>• Sub-5ms Air-Gapped Crypto/SDR</div>
            </div>
          </div>

          {/* Node 2: Network Pipe */}
          <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 relative space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-emerald-400 font-bold uppercase flex items-center gap-1">
                <Network className="w-3.5 h-3.5" />
                2. Comms Pipe
              </span>
              <span className="text-[9px] px-1.5 py-0.5 bg-emerald-950/80 text-emerald-300 border border-emerald-800 rounded">
                {telemetry?.effective_bandwidth_multiplier || 4.8}x SPEEDUP
              </span>
            </div>
            <div className="text-xs text-slate-200 font-bold">Adaptive TLS WebSocket</div>
            <div className="text-[11px] text-slate-400 space-y-1">
              <div>• RTT: <span className="text-emerald-400 font-bold">{telemetry?.rtt_transit_ms || 28.5} ms</span></div>
              <div>• Compression: <span className="text-emerald-400 font-bold">{telemetry?.gpu_compression_ratio || 4.82}x</span></div>
              <div>• Delta KV-Cache Stream</div>
            </div>
          </div>

          {/* Node 3: Cloud TPU Pod */}
          <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 relative space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-indigo-400 font-bold uppercase flex items-center gap-1">
                <Layers className="w-3.5 h-3.5" />
                3. Cloud TPU Pod
              </span>
              <span className="text-[9px] px-1.5 py-0.5 bg-indigo-950/80 text-indigo-300 border border-indigo-800 rounded">
                v5p / v6e Trillium
              </span>
            </div>
            <div className="text-xs text-slate-200 font-bold">128-Chip 3D Torus</div>
            <div className="text-[11px] text-slate-400 space-y-1">
              <div>• Microbatch: <span className="text-indigo-300 font-bold">B_µ = {telemetry?.tpu_microbatch_size || 16}</span></div>
              <div>• Pipeline Bubble: <span className="text-emerald-400 font-bold">{telemetry?.tpu_pipeline_bubble_pct || 4.2}%</span></div>
              <div>• MFU: <span className="text-indigo-300 font-bold">{telemetry?.tpu_mfu_utilization_pct || 54.8}%</span></div>
            </div>
          </div>

          {/* Node 4: Gemini Agent */}
          <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 relative space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-purple-400 font-bold uppercase flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                4. Gemini Agentic Core
              </span>
              <span className="text-[9px] px-1.5 py-0.5 bg-purple-950/80 text-purple-300 border border-purple-800 rounded">
                ORCHESTRATION
              </span>
            </div>
            <div className="text-xs text-slate-200 font-bold">Speculative Co-Pilot</div>
            <div className="text-[11px] text-slate-400 space-y-1">
              <div>• Acceptance: <span className="text-purple-300 font-bold">{((telemetry?.gemini_speculative_acceptance_rate || 0.81) * 100).toFixed(0)}%</span></div>
              <div>• Target Verify: 642 tps</div>
              <div>• Recursive Gradient: <span className="text-emerald-400 font-bold">∇η &gt; 0</span></div>
            </div>
          </div>

        </div>
      </div>

      {/* ========================================================================= */}
      {/* SUB-TAB 1: CLOSED-LOOP RECURSIVE OPTIMIZER                                */}
      {/* ========================================================================= */}
      {activeSubTab === 'loop' && (
        <div className="space-y-6 font-mono">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Control & Trigger Panel */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 text-emerald-400" />
                  Closed-Loop Feedback Controller
                </h2>
                <span className="text-[10px] text-emerald-400 font-bold">ACTIVE</span>
              </div>

              <p className="text-xs text-slate-400">
                The local GPU rig's compression efficiency is mathematically fed into the TPU XLA scheduler and Gemini speculative verification loop, and vice-versa.
              </p>

              <button
                onClick={triggerRecursiveStep}
                disabled={stepping}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold rounded-lg transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/40 disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${stepping ? 'animate-spin' : ''}`} />
                <span>{stepping ? 'Stepping Gradient ∇η...' : 'Trigger Recursive Step (θ_{t+1})'}</span>
              </button>

              {feedbackDelta && (
                <div className="p-3 bg-slate-950 border border-emerald-800/60 rounded-lg text-xs space-y-1.5 animate-fadeIn">
                  <div className="text-emerald-300 font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    Recursive Step Completed:
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300 pt-1">
                    <div>Efficiency: <span className="text-emerald-400 font-bold">{feedbackDelta.delta_efficiency}</span></div>
                    <div>Token Velocity: <span className="text-indigo-300 font-bold">{feedbackDelta.delta_token_velocity}</span></div>
                    <div>Bubble Reduction: <span className="text-emerald-400 font-bold">{feedbackDelta.pipeline_bubble_reduction}</span></div>
                    <div>Bandwidth Exp: <span className="text-indigo-300 font-bold">{feedbackDelta.bandwidth_expansion}</span></div>
                  </div>
                </div>
              )}

              {/* Mathematical Equation Card */}
              <div className="p-3.5 bg-slate-950/70 border border-slate-800 rounded-lg space-y-2 text-xs">
                <div className="text-slate-300 font-semibold flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                  Recursive Feedback Objective:
                </div>
                <div className="p-2 bg-slate-900 rounded text-emerald-400 text-[10px] leading-relaxed overflow-x-auto">
                  η_t = w₁·V_tps + w₂·C_gpu + w₃·MFU_tpu - w₄·Bubble_pct<br/>
                  θ_{'{t+1}'} = θ_t + α · ∇η_t
                </div>
                <div className="text-[10px] text-slate-400">
                  Gradient ascent converges on optimal micro-batch size B_µ and candidate tree γ to eliminate TPU pipeline starvation.
                </div>
              </div>

            </div>

            {/* Visual Convergence & Telemetry Chart */}
            <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-4">
              
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                  <BarChart2 className="w-4 h-4 text-indigo-400" />
                  Historical Convergence & Efficiency Progression
                </h3>
                <span className="text-xs text-slate-400">
                  Last 5 Iterations
                </span>
              </div>

              {/* History Table */}
              <div className="overflow-x-auto bg-slate-950 rounded-lg border border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900/80 text-slate-400 text-[11px] uppercase border-b border-slate-800">
                    <tr>
                      <th className="p-3">Step</th>
                      <th className="p-3">Global Efficiency</th>
                      <th className="p-3">Token Velocity</th>
                      <th className="p-3">TPU Bubble</th>
                      <th className="p-3">GPU Compression</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-200 text-xs">
                    {telemetry?.history.map((h, i) => (
                      <tr key={i} className={i === telemetry.history.length - 1 ? 'bg-emerald-950/20' : ''}>
                        <td className="p-3 font-bold text-indigo-400">#{h.step}</td>
                        <td className="p-3 font-bold text-emerald-400">{h.efficiency}%</td>
                        <td className="p-3 text-slate-100">{h.token_velocity} tps</td>
                        <td className="p-3 text-emerald-300">{h.bubble_pct}%</td>
                        <td className="p-3 text-indigo-300">{h.compression_ratio}x</td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-950 text-emerald-300 border border-emerald-800 font-bold">
                            OPTIMAL
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* System Architecture Details */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Host VRAM Bandwidth</span>
                  <span className="text-base font-bold text-slate-100">936 GB/s</span>
                  <span className="text-[10px] text-slate-500 block">RTX 3090 GDDR6X</span>
                </div>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">TPU HBM2e Bandwidth</span>
                  <span className="text-base font-bold text-indigo-300">2,760 GB/s</span>
                  <span className="text-[10px] text-slate-500 block">TPU v5p Per-Chip</span>
                </div>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">ICI Interconnect</span>
                  <span className="text-base font-bold text-emerald-400">4,800 Gbps</span>
                  <span className="text-[10px] text-slate-500 block">3D Torus Fabric</span>
                </div>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Speculative Gain</span>
                  <span className="text-base font-bold text-purple-300">2.8x Speedup</span>
                  <span className="text-[10px] text-slate-500 block">Host Draft + Cloud Verify</span>
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 2: CUDA COMMS & PIPE SIMULATOR                                    */}
      {/* ========================================================================= */}
      {activeSubTab === 'compression' && (
        <div className="space-y-6 font-mono">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Parameters */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-4">
              <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Network className="w-4 h-4 text-emerald-400" />
                Comms Pipe Parameters
              </h2>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1">Raw Payload Size (KB)</label>
                  <input
                    type="number"
                    value={payloadKb}
                    onChange={(e) => {
                      const v = parseFloat(e.target.value) || 1;
                      setPayloadKb(v);
                      runPipeOptimization(v, bandwidthMbps, networkRttMs, compressionCodec);
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-slate-100"
                  />
                  <div className="flex gap-1.5 mt-1.5">
                    {[
                      { l: '32 KB (Telemetry)', v: 32 },
                      { l: '256 KB (Prompt)', v: 256 },
                      { l: '1 MB (Weights/KV)', v: 1024 }
                    ].map(btn => (
                      <button
                        key={btn.l}
                        onClick={() => {
                          setPayloadKb(btn.v);
                          runPipeOptimization(btn.v, bandwidthMbps, networkRttMs, compressionCodec);
                        }}
                        className="text-[10px] px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded"
                      >
                        {btn.l}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Physical Bandwidth (Mbps)</label>
                  <input
                    type="number"
                    value={bandwidthMbps}
                    onChange={(e) => {
                      const v = parseFloat(e.target.value) || 1;
                      setBandwidthMbps(v);
                      runPipeOptimization(payloadKb, v, networkRttMs, compressionCodec);
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-slate-100"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Network RTT Roundtrip (ms)</label>
                  <input
                    type="number"
                    value={networkRttMs}
                    onChange={(e) => {
                      const v = parseFloat(e.target.value) || 1;
                      setNetworkRttMs(v);
                      runPipeOptimization(payloadKb, bandwidthMbps, v, compressionCodec);
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-slate-100"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">CUDA Hardware Codec</label>
                  <select
                    value={compressionCodec}
                    onChange={(e) => {
                      setCompressionCodec(e.target.value);
                      runPipeOptimization(payloadKb, bandwidthMbps, networkRttMs, e.target.value);
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-slate-100"
                  >
                    <option value="CUDA_FP8_E4M3">CUDA FP8 E4M3 Tensor Quantization (4.0x)</option>
                    <option value="CUDA_ZSTD_LEVEL3">CUDA Zstandard Level 3 (3.6x Lossless)</option>
                    <option value="DELTA_ATTN_KV_SPARSE">Delta Sparse Attention KV-Cache (8.4x)</option>
                    <option value="SPECULATIVE_TOKEN_TREE">Speculative Candidate DAG Packing (5.2x)</option>
                  </select>
                </div>
              </div>

            </div>

            {/* Results */}
            <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-4">
              
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  Latency & Bandwidth Acceleration Analysis
                </h3>
                {pipeResult && (
                  <span className="px-2.5 py-1 text-[11px] bg-emerald-950 text-emerald-300 border border-emerald-800 rounded font-bold">
                    {pipeResult.bandwidth.multiplier}
                  </span>
                )}
              </div>

              {pipeResult && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Raw Payload</span>
                      <span className="text-base font-bold text-slate-100">{pipeResult.raw_payload_kb} KB</span>
                      <span className="text-[10px] text-slate-500 block">Uncompressed</span>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Compressed Size</span>
                      <span className="text-base font-bold text-emerald-400">{pipeResult.compressed_payload_kb} KB</span>
                      <span className="text-[10px] text-slate-500 block">Ratio: {pipeResult.compression_ratio}x</span>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Effective Bandwidth</span>
                      <span className="text-base font-bold text-indigo-300">{pipeResult.bandwidth.effective_mbps} Mbps</span>
                      <span className="text-[10px] text-slate-500 block">Physical: {pipeResult.bandwidth.physical_mbps} Mbps</span>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Net Latency Saved</span>
                      <span className="text-base font-bold text-emerald-400">-{pipeResult.timings.net_latency_saved_ms} ms</span>
                      <span className="text-[10px] text-slate-500 block">Per Roundtrip</span>
                    </div>
                  </div>

                  {/* Timing Breakdown Breakdown */}
                  <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg space-y-2 text-xs">
                    <div className="text-slate-300 font-semibold">Transmission Pipeline Breakdown:</div>
                    <div className="space-y-1.5 text-[11px] text-slate-400">
                      <div className="flex justify-between">
                        <span>Unaccelerated Raw Network Transit:</span>
                        <span className="text-rose-400 font-bold">{pipeResult.timings.raw_network_transfer_ms} ms</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Host RTX 3090 CUDA Encode:</span>
                        <span className="text-amber-400 font-bold">+{pipeResult.timings.gpu_cuda_encode_ms} ms</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Compressed Stream Transit:</span>
                        <span className="text-emerald-400 font-bold">+{pipeResult.timings.compressed_transfer_ms} ms</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Cloud TPU Pallas Decode into VMEM:</span>
                        <span className="text-indigo-400 font-bold">+{pipeResult.timings.tpu_pallas_decode_ms} ms</span>
                      </div>
                      <div className="h-px bg-slate-800 my-1" />
                      <div className="flex justify-between font-bold text-slate-200">
                        <span>Accelerated Total End-to-End Time:</span>
                        <span className="text-emerald-400">{pipeResult.timings.total_pipeline_time_ms} ms</span>
                      </div>
                    </div>
                  </div>

                </div>
              )}

            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 3: HYBRID WORKLOAD DISPATCHER                                     */}
      {/* ========================================================================= */}
      {activeSubTab === 'dispatch' && (
        <div className="space-y-6 font-mono">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Task Selector */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-4">
              <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Sliders className="w-4 h-4 text-emerald-400" />
                Workload Evaluator
              </h2>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1">Task Query / Operation</label>
                  <input
                    type="text"
                    value={taskQuery}
                    onChange={(e) => {
                      setTaskQuery(e.target.value);
                      runHybridDispatch(e.target.value);
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-slate-100"
                  />
                </div>

                <div className="space-y-1.5 pt-2">
                  <span className="text-[10px] text-slate-500 uppercase">Standard Workload Presets</span>
                  {[
                    "Speculative LLM Synthesis & Reasoning",
                    "PQC Lattice Reduction BKZ-60 Extreme Pruning",
                    "Real-time SDR Polyphase Filter Bank 2.4 MSPS",
                    "Frontier 405B Full Pretrain Run (SPMD)",
                    "128-Channel Baofeng EEPROM Flashing"
                  ].map(preset => (
                    <button
                      key={preset}
                      onClick={() => {
                        setTaskQuery(preset);
                        runHybridDispatch(preset);
                      }}
                      className="w-full text-left p-2 rounded bg-slate-950 hover:bg-slate-800 border border-slate-800/80 text-slate-300 text-[11px] truncate block"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Routing Decision Output */}
            <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-4">
              
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Routing Decision & Execution SLA
                </h3>
                {dispatchResult && (
                  <span className={`px-2.5 py-1 text-[11px] font-bold rounded uppercase border ${
                    dispatchResult.selected_target === 'LOCAL_GPU_RTX3090'
                      ? 'bg-amber-950 text-amber-300 border-amber-800'
                      : dispatchResult.selected_target === 'CLOUD_TPU_V5P'
                      ? 'bg-indigo-950 text-indigo-300 border-indigo-800'
                      : 'bg-emerald-950 text-emerald-300 border-emerald-800'
                  }`}>
                    {dispatchResult.selected_target}
                  </span>
                )}
              </div>

              {dispatchResult && (
                <div className="space-y-4">
                  <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg space-y-2">
                    <div className="text-xs text-slate-300 font-semibold">Architectural Rationale:</div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {dispatchResult.rationale}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Local GPU Score</span>
                      <span className="text-base font-bold text-amber-400">{dispatchResult.routing_scores.local_gpu_score}/100</span>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Cloud TPU Score</span>
                      <span className="text-base font-bold text-indigo-300">{dispatchResult.routing_scores.cloud_tpu_score}/100</span>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Latency Bound</span>
                      <span className="text-base font-bold text-emerald-400">{dispatchResult.routing_scores.latency_bound_us} µs</span>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Network Transit Cost</span>
                      <span className="text-base font-bold text-slate-200">${dispatchResult.routing_scores.network_transit_cost_usd}</span>
                    </div>
                  </div>
                </div>
              )}

            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 4: SPECULATIVE DECODING TUNER                                     */}
      {/* ========================================================================= */}
      {activeSubTab === 'speculative' && (
        <div className="space-y-6 font-mono">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Parameters */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-4">
              <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Zap className="w-4 h-4 text-purple-400" />
                Speculative Decoding Engine
              </h2>

              <div className="space-y-4 text-xs">
                <div>
                  <div className="flex justify-between mb-1">
                    <label className="text-slate-400">Candidate Draft Length (γ)</label>
                    <span className="text-purple-400 font-bold">{candidateGamma} tokens</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="8"
                    value={candidateGamma}
                    onChange={(e) => {
                      const v = parseInt(e.target.value);
                      setCandidateGamma(v);
                      runSpeculativeCalc(v, acceptanceProb);
                    }}
                    className="w-full accent-purple-500"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500">
                    <span>1 (Sequential)</span>
                    <span>5 (Optimal)</span>
                    <span>8 (Aggressive)</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between mb-1">
                    <label className="text-slate-400">Draft Acceptance Rate (α)</label>
                    <span className="text-purple-400 font-bold">{(acceptanceProb * 100).toFixed(0)}%</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="95"
                    value={acceptanceProb * 100}
                    onChange={(e) => {
                      const v = parseInt(e.target.value) / 100;
                      setAcceptanceProb(v);
                      runSpeculativeCalc(candidateGamma, v);
                    }}
                    className="w-full accent-purple-500"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500">
                    <span>50%</span>
                    <span>82% (Calibrated)</span>
                    <span>95%</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-[11px] text-slate-400 space-y-1">
                  <div>Draft Engine: <span className="text-slate-200 font-bold">Local RTX 3090 FP8 (184.5 tps)</span></div>
                  <div>Verify Engine: <span className="text-slate-200 font-bold">Cloud TPU v5p Pod (642 tps)</span></div>
                </div>
              </div>

            </div>

            {/* Results */}
            <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-4">
              
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                  <BarChart2 className="w-4 h-4 text-purple-400" />
                  Speculative Throughput & Bandwidth Savings
                </h3>
                {speculativeResult && (
                  <span className="px-2.5 py-1 text-[11px] bg-purple-950 text-purple-300 border border-purple-800 rounded font-bold">
                    {speculativeResult.metrics.speedup_factor}
                  </span>
                )}
              </div>

              {speculativeResult && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Accepted / Step</span>
                      <span className="text-base font-bold text-slate-100">{speculativeResult.metrics.expected_accepted_tokens_per_step}</span>
                      <span className="text-[10px] text-slate-500 block">Tokens</span>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Effective Velocity</span>
                      <span className="text-base font-bold text-purple-300">{speculativeResult.metrics.effective_generation_tps} tps</span>
                      <span className="text-[10px] text-slate-500 block">Baseline: 42 tps</span>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Roundtrips Saved</span>
                      <span className="text-base font-bold text-emerald-400">{speculativeResult.metrics.bandwidth_savings_pct}%</span>
                      <span className="text-[10px] text-slate-500 block">Fewer Cloud Steps</span>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Step Latency</span>
                      <span className="text-base font-bold text-slate-100">{speculativeResult.metrics.total_step_latency_ms} ms</span>
                      <span className="text-[10px] text-slate-500 block">Draft + Transit + Batch</span>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg space-y-1.5 text-xs">
                    <div className="text-slate-300 font-semibold">Tuning Recommendation:</div>
                    <p className="text-slate-400 text-[11px] leading-relaxed">
                      {speculativeResult.recommendation}
                    </p>
                  </div>
                </div>
              )}

            </div>

          </div>
        </div>
      )}

    </div>
  );
};
export default RecursiveCommsOrchestrator;
