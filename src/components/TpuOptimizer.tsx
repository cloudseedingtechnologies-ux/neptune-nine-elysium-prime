import React, { useState, useEffect } from 'react';
import { 
  Cpu, 
  Zap, 
  Activity, 
  CheckCircle, 
  AlertTriangle, 
  Copy, 
  ArrowRight, 
  ShieldCheck, 
  RefreshCw, 
  BarChart2, 
  Layers, 
  Play, 
  Terminal, 
  Sparkles,
  Info,
  Maximize2
} from 'lucide-react';

interface TpuSpec {
  id: string;
  name: string;
  generation: string;
  tflops_bf16: number;
  tops_int8: number;
  hbm_gb: number;
  hbm_bandwidth_gb_s: number;
  ridge_point_flops_per_byte: number;
  interconnect: string;
  ici_bandwidth_gbps: number;
  max_pod_chips: number;
  mxu_dimension: string;
  cost_per_chip_hour_usd: number;
  spot_cost_per_chip_hour_usd: number;
  best_for: string;
}

interface PallasKernel {
  id: string;
  name: string;
  category: string;
  description: string;
  arithmetic_intensity: string;
  memory_savings: string;
  target_hardware: string[];
  code: string;
}

type SubTab = 'roofline' | 'mxu' | 'sharding' | 'pallas' | 'cost';

export const TpuOptimizer: React.FC = () => {
  const [subTab, setSubTab] = useState<SubTab>('roofline');
  const [architectures, setArchitectures] = useState<Record<string, TpuSpec>>({});
  const [kernels, setKernels] = useState<PallasKernel[]>([]);
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Roofline State
  const [selectedTpu, setSelectedTpu] = useState<string>('tpu_v5p');
  const [workloadFlops, setWorkloadFlops] = useState<number>(2000000000); // 2 GFLOPs
  const [workloadBytes, setWorkloadBytes] = useState<number>(8000000);   // 8 MB HBM
  const [quantization, setQuantization] = useState<string>('bfloat16');
  const [rooflineResult, setRooflineResult] = useState<any>(null);

  // MXU Alignment State
  const [batchSize, setBatchSize] = useState<number>(16);
  const [seqLen, setSeqLen] = useState<number>(1000);
  const [hiddenDim, setHiddenDim] = useState<number>(4096);
  const [intermediateDim, setIntermediateDim] = useState<number>(11008);
  const [mxuResult, setMxuResult] = useState<any>(null);

  // Sharding State
  const [modelParamsB, setModelParamsB] = useState<number>(70);
  const [shardingTpu, setShardingTpu] = useState<string>('tpu_v5p');
  const [podChips, setPodChips] = useState<number>(128);
  const [meshTp, setMeshTp] = useState<number>(4);
  const [meshFsdp, setMeshFsdp] = useState<number>(4);
  const [shardingResult, setShardingResult] = useState<any>(null);

  // Pallas Selected Kernel
  const [selectedKernelId, setSelectedKernelId] = useState<string>('flash_attention_tpu');

  // Cost Estimator State
  const [costParamsB, setCostParamsB] = useState<number>(70);
  const [costTokensB, setCostTokensB] = useState<number>(2000);
  const [costTpu, setCostTpu] = useState<string>('tpu_v5p');
  const [costSliceChips, setCostSliceChips] = useState<number>(512);
  const [targetMfu, setTargetMfu] = useState<number>(48);
  const [isSpot, setIsSpot] = useState<boolean>(false);
  const [costResult, setCostResult] = useState<any>(null);

  // Fetch initial architectures & kernels
  useEffect(() => {
    fetchArchitectures();
    fetchKernels();
    runRooflineAnalysis('tpu_v5p', workloadFlops, workloadBytes, quantization);
    runMxuInspection(batchSize, seqLen, hiddenDim, intermediateDim);
    runShardingCalc(modelParamsB, shardingTpu, podChips, meshTp, meshFsdp);
    runCostEstimation(costParamsB, costTokensB, costTpu, costSliceChips, targetMfu, isSpot);
  }, []);

  const fetchArchitectures = async () => {
    try {
      const res = await fetch('/api/tpu/architectures');
      const data = await res.json();
      if (data.success) {
        setArchitectures(data.architectures);
      }
    } catch (err) {
      console.error('Failed to fetch TPU specs:', err);
    }
  };

  const fetchKernels = async () => {
    try {
      const res = await fetch('/api/tpu/pallas-kernels');
      const data = await res.json();
      if (data.success) {
        setKernels(data.kernels);
      }
    } catch (err) {
      console.error('Failed to fetch Pallas kernels:', err);
    }
  };

  const runRooflineAnalysis = async (tpu: string, flops: number, bytes: number, quant: string) => {
    try {
      const res = await fetch('/api/tpu/roofline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tpu_model: tpu, flops, bytes_transferred: bytes, quantization: quant })
      });
      const data = await res.json();
      if (data.success) {
        setRooflineResult(data);
      }
    } catch (err) {
      console.error('Failed to run roofline:', err);
    }
  };

  const runMxuInspection = async (b: number, s: number, h: number, i: number) => {
    try {
      const res = await fetch('/api/tpu/mxu-alignment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ batch_size: b, seq_len: s, hidden_dim: h, intermediate_dim: i })
      });
      const data = await res.json();
      if (data.success) {
        setMxuResult(data);
      }
    } catch (err) {
      console.error('Failed to inspect MXU:', err);
    }
  };

  const runShardingCalc = async (params: number, tpu: string, chips: number, tp: number, fsdp: number) => {
    try {
      const dp = Math.max(1, Math.floor(chips / (tp * fsdp)));
      const res = await fetch('/api/tpu/sharding-calculator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model_params_billions: params,
          tpu_generation: tpu,
          pod_slice_chips: chips,
          mesh_data: dp,
          mesh_fsdp: fsdp,
          mesh_tensor: tp,
          mesh_pipeline: 1
        })
      });
      const data = await res.json();
      if (data.success) {
        setShardingResult(data);
      }
    } catch (err) {
      console.error('Failed to calc sharding:', err);
    }
  };

  const runCostEstimation = async (params: number, tokens: number, tpu: string, chips: number, mfu: number, spot: boolean) => {
    try {
      const res = await fetch('/api/tpu/cost-estimate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model_params_billions: params,
          training_tokens_billions: tokens,
          tpu_generation: tpu,
          slice_chips: chips,
          target_mfu_pct: mfu,
          is_spot: spot
        })
      });
      const data = await res.json();
      if (data.success) {
        setCostResult(data);
      }
    } catch (err) {
      console.error('Failed to calc cost:', err);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const autoAlignMxu = () => {
    const align128 = (x: number) => Math.ceil(x / 128) * 128;
    const newSeq = align128(seqLen);
    const newH = align128(hiddenDim);
    const newI = align128(intermediateDim);
    setSeqLen(newSeq);
    setHiddenDim(newH);
    setIntermediateDim(newI);
    runMxuInspection(batchSize, newSeq, newH, newI);
  };

  const selectedKernel = kernels.find(k => k.id === selectedKernelId) || kernels[0];

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/70 border border-slate-800 rounded-xl p-5 shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-indigo-950 border border-indigo-700/60 rounded-lg text-indigo-400">
                <Cpu className="w-5 h-5" />
              </span>
              <h1 className="text-xl sm:text-2xl font-mono font-bold text-slate-100 tracking-tight">
                Google Cloud TPU & XLA Optimization Suite
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-mono bg-indigo-950 text-indigo-300 border border-indigo-800 rounded">
                v4 • v5e • v5p • v6e Trillium
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 font-mono">
              Systolic Array MXU Tiling • XLA Kernel Fusion • JAX SPMD Sharding • Google Pallas Custom Kernels
            </p>
          </div>

          {/* Quick Hardware Spec Pills */}
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
            <div className="px-3 py-1.5 bg-slate-950/80 border border-slate-800 rounded-lg">
              <span className="text-slate-400">TPU v5p: </span>
              <span className="text-emerald-400 font-semibold">459 TFLOPS • 95GB HBM2e</span>
            </div>
            <div className="px-3 py-1.5 bg-slate-950/80 border border-slate-800 rounded-lg">
              <span className="text-slate-400">Trillium v6e: </span>
              <span className="text-indigo-400 font-semibold">924 TFLOPS • Native FP8</span>
            </div>
            <div className="px-3 py-1.5 bg-slate-950/80 border border-slate-800 rounded-lg">
              <span className="text-slate-400">Host Rig: </span>
              <span className="text-amber-400 font-semibold">RTX 3090 24GB VRAM</span>
            </div>
          </div>
        </div>

        {/* Sub-Navigation Tabs */}
        <div className="flex items-center gap-2 mt-6 pt-4 border-t border-slate-800/80 overflow-x-auto">
          {[
            { id: 'roofline', label: 'Roofline Model & Intensity', icon: <BarChart2 className="w-4 h-4" /> },
            { id: 'mxu', label: '128x128 MXU Tiling Inspector', icon: <Layers className="w-4 h-4" /> },
            { id: 'sharding', label: 'JAX SPMD Pod Sharding', icon: <Zap className="w-4 h-4" /> },
            { id: 'pallas', label: 'Pallas Kernel Forge', icon: <Terminal className="w-4 h-4" /> },
            { id: 'cost', label: 'Pod Scaling & Cost Estimator', icon: <Activity className="w-4 h-4" /> }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setSubTab(tab.id as SubTab)}
              className={`px-3.5 py-2 rounded-lg text-xs font-mono font-medium flex items-center gap-2 transition-all whitespace-nowrap ${
                subTab === tab.id
                  ? 'bg-indigo-900/60 text-indigo-200 border border-indigo-700/80 shadow-sm'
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
      {/* SUBTAB 1: ROOFLINE MODEL & ARITHMETIC INTENSITY                           */}
      {/* ========================================================================= */}
      {subTab === 'roofline' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Control Panel */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-4">
              <h2 className="text-sm font-mono font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-indigo-400" />
                Workload & Hardware Target
              </h2>

              <div className="space-y-3 font-mono text-xs">
                <div>
                  <label className="text-slate-400 block mb-1">Target Accelerator</label>
                  <select
                    value={selectedTpu}
                    onChange={(e) => {
                      setSelectedTpu(e.target.value);
                      runRooflineAnalysis(e.target.value, workloadFlops, workloadBytes, quantization);
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-slate-100 focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="tpu_v5p">Google TPU v5p (459 TFLOPS • 2.76 TB/s HBM)</option>
                    <option value="tpu_v6e">Google TPU v6e Trillium (924 TFLOPS • 1.64 TB/s)</option>
                    <option value="tpu_v5e">Google TPU v5e (197 TFLOPS • 819 GB/s)</option>
                    <option value="tpu_v4">Google TPU v4 (275 TFLOPS • 1.20 TB/s)</option>
                    <option value="rtx_3090">Host Rig: NVIDIA RTX 3090 (71 TFLOPS • 936 GB/s)</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Total Kernel FLOPs</label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={workloadFlops}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 1;
                        setWorkloadFlops(val);
                        runRooflineAnalysis(selectedTpu, val, workloadBytes, quantization);
                      }}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-slate-100"
                    />
                  </div>
                  <div className="flex gap-1.5 mt-1.5">
                    {[
                      { label: '500M (Norm)', val: 500000000 },
                      { label: '2G (Attn Tile)', val: 2000000000 },
                      { label: '10G (FFN Tile)', val: 10000000000 },
                      { label: '100G (Dense)', val: 100000000000 }
                    ].map(btn => (
                      <button
                        key={btn.label}
                        onClick={() => {
                          setWorkloadFlops(btn.val);
                          runRooflineAnalysis(selectedTpu, btn.val, workloadBytes, quantization);
                        }}
                        className="text-[10px] px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded"
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">HBM Memory Traffic (Bytes Load/Store)</label>
                  <input
                    type="number"
                    value={workloadBytes}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value) || 1;
                      setWorkloadBytes(val);
                      runRooflineAnalysis(selectedTpu, workloadFlops, val, quantization);
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-slate-100"
                  />
                  <div className="flex gap-1.5 mt-1.5">
                    {[
                      { label: '1 MB (Fused)', val: 1000000 },
                      { label: '8 MB (Tile)', val: 8000000 },
                      { label: '32 MB (Unfused)', val: 32000000 }
                    ].map(btn => (
                      <button
                        key={btn.label}
                        onClick={() => {
                          setWorkloadBytes(btn.val);
                          runRooflineAnalysis(selectedTpu, workloadFlops, btn.val, quantization);
                        }}
                        className="text-[10px] px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded"
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Precision / Quantization</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['bfloat16', 'fp8', 'int8'].map(q => (
                      <button
                        key={q}
                        onClick={() => {
                          setQuantization(q);
                          runRooflineAnalysis(selectedTpu, workloadFlops, workloadBytes, q);
                        }}
                        className={`py-1.5 px-2 rounded border text-center font-mono text-xs uppercase ${
                          quantization === q
                            ? 'bg-indigo-950 border-indigo-600 text-indigo-300 font-bold'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              {/* Hardware Spec Box */}
              {architectures[selectedTpu] && (
                <div className="p-3 bg-slate-950/70 border border-slate-800/80 rounded-lg space-y-1.5 font-mono text-[11px]">
                  <div className="text-indigo-400 font-bold">{architectures[selectedTpu].name}</div>
                  <div className="text-slate-400 flex justify-between">
                    <span>HBM Bandwidth:</span>
                    <span className="text-slate-200">{architectures[selectedTpu].hbm_bandwidth_gb_s} GB/s</span>
                  </div>
                  <div className="text-slate-400 flex justify-between">
                    <span>Peak Compute:</span>
                    <span className="text-slate-200">{architectures[selectedTpu].tflops_bf16} TFLOPS</span>
                  </div>
                  <div className="text-slate-400 flex justify-between">
                    <span>Ridge Point:</span>
                    <span className="text-amber-400 font-bold">{architectures[selectedTpu].ridge_point_flops_per_byte.toFixed(1)} FLOPs/byte</span>
                  </div>
                  <div className="text-slate-400 flex justify-between">
                    <span>Interconnect:</span>
                    <span className="text-emerald-400">{architectures[selectedTpu].ici_bandwidth_gbps} Gbps ICI</span>
                  </div>
                </div>
              )}
            </div>

            {/* Visual Roofline Chart & Analysis */}
            <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-4 flex flex-col justify-between">
              
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-mono font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-400" />
                    Log-Log Roofline Curve & Operating Point
                  </h3>
                  {rooflineResult && (
                    <span className={`px-2.5 py-1 text-[11px] font-mono rounded font-bold uppercase border ${
                      rooflineResult.regime === 'COMPUTE_MXU_BOUND'
                        ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                        : 'bg-amber-950 text-amber-300 border-amber-800'
                    }`}>
                      {rooflineResult.regime === 'COMPUTE_MXU_BOUND' ? '● COMPUTE (MXU) BOUND' : '▲ MEMORY BANDWIDTH BOUND'}
                    </span>
                  )}
                </div>

                {/* SVG Visual Roofline */}
                <div className="w-full h-56 bg-slate-950 border border-slate-800 rounded-lg p-3 relative overflow-hidden flex flex-col justify-between">
                  <div className="absolute top-2 right-3 text-[10px] font-mono text-slate-500">
                    Log Scale: Arithmetic Intensity vs Attainable TFLOPS
                  </div>

                  {/* SVG Diagram */}
                  <svg className="w-full h-full" viewBox="0 0 500 200" preserveAspectRatio="none">
                    {/* Grid lines */}
                    <line x1="40" y1="20" x2="490" y2="20" stroke="#1e293b" strokeDasharray="3,3" />
                    <line x1="40" y1="70" x2="490" y2="70" stroke="#1e293b" strokeDasharray="3,3" />
                    <line x1="40" y1="120" x2="490" y2="120" stroke="#1e293b" strokeDasharray="3,3" />
                    <line x1="40" y1="170" x2="490" y2="170" stroke="#334155" />
                    <line x1="40" y1="20" x2="40" y2="170" stroke="#334155" />

                    {/* Slanted Memory Bandwidth Line */}
                    <path
                      d="M 40 170 L 250 40 L 490 40"
                      fill="none"
                      stroke="#6366f1"
                      strokeWidth="3"
                    />

                    {/* Ridge Point Vertical Marker */}
                    <line x1="250" y1="40" x2="250" y2="170" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="4,4" />
                    <text x="255" y="165" fill="#f59e0b" fontSize="10" fontFamily="monospace">Ridge Point</text>

                    {/* Dynamic Workload Marker */}
                    {rooflineResult && (
                      <g>
                        {/* Calculate marker coordinate */}
                        {(() => {
                          const intensity = rooflineResult.operational_intensity_flops_per_byte || 100;
                          const ridge = rooflineResult.ridge_point_flops_per_byte || 200;
                          let cx = 40 + (Math.log10(Math.max(0.1, intensity)) / 4) * 450;
                          cx = Math.max(50, Math.min(480, cx));
                          const cy = intensity < ridge ? 170 - ((cx - 40) / (250 - 40)) * 130 : 40;
                          return (
                            <>
                              <circle cx={cx} cy={cy} r="6" fill="#10b981" stroke="#ffffff" strokeWidth="2" />
                              <text x={cx + 8} y={cy - 5} fill="#10b981" fontSize="11" fontWeight="bold" fontFamily="monospace">
                                {intensity.toFixed(1)} FLOPs/B
                              </text>
                            </>
                          );
                        })()}
                      </g>
                    )}

                    {/* Axis Labels */}
                    <text x="45" y="32" fill="#94a3b8" fontSize="10" fontFamily="monospace">Peak Compute Ceiling</text>
                    <text x="70" y="130" fill="#818cf8" fontSize="10" fontFamily="monospace" transform="rotate(-30 70 130)">HBM Bandwidth Slope</text>
                    <text x="420" y="185" fill="#64748b" fontSize="10" fontFamily="monospace">Intensity →</text>
                  </svg>
                </div>
              </div>

              {/* Metrics Output Cards */}
              {rooflineResult && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="text-[10px] font-mono text-slate-400 block">Arithmetic Intensity</span>
                    <span className="text-base font-mono font-bold text-slate-100">
                      {rooflineResult.operational_intensity_flops_per_byte.toFixed(1)}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 block">FLOPs / Byte</span>
                  </div>

                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="text-[10px] font-mono text-slate-400 block">Attainable TFLOPS</span>
                    <span className="text-base font-mono font-bold text-indigo-300">
                      {rooflineResult.attainable_tflops.toFixed(1)}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 block">Peak: {rooflineResult.peak_tflops}</span>
                  </div>

                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="text-[10px] font-mono text-slate-400 block">MXU Saturation</span>
                    <span className={`text-base font-mono font-bold ${
                      rooflineResult.hardware_utilization_pct > 75 ? 'text-emerald-400' : 'text-amber-400'
                    }`}>
                      {rooflineResult.hardware_utilization_pct}%
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 block">Hardware Efficiency</span>
                  </div>

                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="text-[10px] font-mono text-slate-400 block">Kernel Execution Time</span>
                    <span className="text-base font-mono font-bold text-slate-100">
                      {rooflineResult.execution_time_us} µs
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 block">Sub-millisecond</span>
                  </div>
                </div>
              )}

              {/* XLA Compiler Recommendations */}
              {rooflineResult && rooflineResult.recommendations && (
                <div className="bg-slate-950/70 border border-slate-800/80 rounded-lg p-3 space-y-1.5 font-mono text-xs">
                  <div className="text-slate-300 font-semibold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                    OpenXLA & JAX Compiler Optimization Directives:
                  </div>
                  <ul className="space-y-1 text-slate-400 text-[11px] list-disc list-inside">
                    {rooflineResult.recommendations.map((rec: string, i: number) => (
                      <li key={i}>{rec}</li>
                    ))}
                  </ul>
                </div>
              )}

            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUBTAB 2: 128x128 MXU SYSTOLIC TILING & PADDING INSPECTOR                 */}
      {/* ========================================================================= */}
      {subTab === 'mxu' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Dimensions Input Panel */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-mono font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                  <Layers className="w-4 h-4 text-indigo-400" />
                  Tensor Matrix Dimensions
                </h2>
                <button
                  onClick={autoAlignMxu}
                  className="px-2.5 py-1 bg-indigo-950 hover:bg-indigo-900 text-indigo-300 border border-indigo-800 rounded text-[11px] font-mono flex items-center gap-1"
                >
                  <Sparkles className="w-3 h-3" />
                  Auto-Align (128x)
                </button>
              </div>

              <p className="text-xs text-slate-400 font-mono">
                Google TPUs perform matrix multiplication on hardwired 128x128 systolic arrays. Dimensions not divisible by 128 waste execution cycles on zero-padding.
              </p>

              <div className="space-y-3 font-mono text-xs">
                <div>
                  <label className="text-slate-400 block mb-1">Batch Size (B)</label>
                  <input
                    type="number"
                    value={batchSize}
                    onChange={(e) => {
                      const val = parseInt(e.target.value) || 1;
                      setBatchSize(val);
                      runMxuInspection(val, seqLen, hiddenDim, intermediateDim);
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-slate-100"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Sequence Length (S)</label>
                  <input
                    type="number"
                    value={seqLen}
                    onChange={(e) => {
                      const val = parseInt(e.target.value) || 1;
                      setSeqLen(val);
                      runMxuInspection(batchSize, val, hiddenDim, intermediateDim);
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-slate-100"
                  />
                  <div className="text-[10px] text-slate-500 mt-1">
                    Rows M = Batch × Seq = <span className="text-indigo-400 font-bold">{batchSize * seqLen}</span>
                  </div>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Hidden Embedding Dimension (K)</label>
                  <input
                    type="number"
                    value={hiddenDim}
                    onChange={(e) => {
                      const val = parseInt(e.target.value) || 1;
                      setHiddenDim(val);
                      runMxuInspection(batchSize, seqLen, val, intermediateDim);
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-slate-100"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Intermediate / FFN Dimension (N)</label>
                  <input
                    type="number"
                    value={intermediateDim}
                    onChange={(e) => {
                      const val = parseInt(e.target.value) || 1;
                      setIntermediateDim(val);
                      runMxuInspection(batchSize, seqLen, hiddenDim, val);
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-slate-100"
                  />
                </div>
              </div>

              {/* Standard Model Preset Buttons */}
              <div className="space-y-1.5 pt-2 border-t border-slate-800">
                <span className="text-[10px] font-mono text-slate-500 block uppercase">Standard Architecture Shapes</span>
                <div className="grid grid-cols-2 gap-1.5 font-mono text-[10px]">
                  <button
                    onClick={() => {
                      setBatchSize(16); setSeqLen(2048); setHiddenDim(4096); setIntermediateDim(11008);
                      runMxuInspection(16, 2048, 4096, 11008);
                    }}
                    className="p-1.5 bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded text-left"
                  >
                    LLaMA-2 7B
                  </button>
                  <button
                    onClick={() => {
                      setBatchSize(8); setSeqLen(4096); setHiddenDim(8192); setIntermediateDim(28672);
                      runMxuInspection(8, 4096, 8192, 28672);
                    }}
                    className="p-1.5 bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded text-left"
                  >
                    LLaMA-3 70B
                  </button>
                  <button
                    onClick={() => {
                      setBatchSize(32); setSeqLen(1024); setHiddenDim(2048); setIntermediateDim(8192);
                      runMxuInspection(32, 1024, 2048, 8192);
                    }}
                    className="p-1.5 bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded text-left"
                  >
                    Gemini Nano 2B
                  </button>
                  <button
                    onClick={() => {
                      setBatchSize(4); setSeqLen(1000); setHiddenDim(4000); setIntermediateDim(11000);
                      runMxuInspection(4, 1000, 4000, 11000);
                    }}
                    className="p-1.5 bg-rose-950/40 hover:bg-rose-950/70 text-rose-300 border border-rose-800/60 rounded text-left"
                  >
                    Unaligned (Waste)
                  </button>
                </div>
              </div>
            </div>

            {/* Visual Systolic Array Tile Grid & Metrics */}
            <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-4">
              
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-mono font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  Systolic Sublane Packing & Padding Overhead
                </h3>
                {mxuResult && (
                  <span className={`px-2.5 py-1 text-[11px] font-mono rounded font-bold uppercase border ${
                    mxuResult.alignment_status.fully_aligned
                      ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                      : 'bg-rose-950 text-rose-300 border-rose-800'
                  }`}>
                    {mxuResult.alignment_status.fully_aligned ? '✓ 100% 128x128 ALIGNED' : '⚠ PADDING OVERHEAD DETECTED'}
                  </span>
                )}
              </div>

              {/* Metrics Header */}
              {mxuResult && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="text-[10px] font-mono text-slate-400 block">MXU Efficiency</span>
                    <span className={`text-base font-mono font-bold ${
                      mxuResult.mxu_efficiency_pct > 95 ? 'text-emerald-400' : 'text-rose-400'
                    }`}>
                      {mxuResult.mxu_efficiency_pct}%
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 block">Core Utilization</span>
                  </div>

                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="text-[10px] font-mono text-slate-400 block">Wasted FLOPs</span>
                    <span className={`text-base font-mono font-bold ${
                      mxuResult.padding_waste_pct === 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}>
                      {mxuResult.padding_waste_pct}%
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 block">Zero-Padding</span>
                  </div>

                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="text-[10px] font-mono text-slate-400 block">Systolic 128x128 Tiles</span>
                    <span className="text-base font-mono font-bold text-indigo-300">
                      {mxuResult.tiles.total_tiles}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 block">{mxuResult.tiles.m_tiles}M × {mxuResult.tiles.n_tiles}N</span>
                  </div>

                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="text-[10px] font-mono text-slate-400 block">Compute Volume</span>
                    <span className="text-base font-mono font-bold text-slate-100">
                      {mxuResult.raw_gflops.toFixed(1)} GFLOPs
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 block">Padded: {mxuResult.padded_gflops.toFixed(1)}</span>
                  </div>
                </div>
              )}

              {/* Visual 128x128 Systolic Array Tile Grid Representation */}
              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span>Physical MXU Systolic Grid Visualization:</span>
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 bg-emerald-500 rounded-sm inline-block" />
                      Active Compute (Dense Data)
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 bg-rose-500 rounded-sm inline-block" />
                      Wasted Cycles (Zero-Padded Rows/Cols)
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-8 gap-1.5 p-2 bg-slate-900/50 rounded border border-slate-800/60">
                  {Array.from({ length: 32 }).map((_, idx) => {
                    const isWaste = mxuResult && mxuResult.padding_waste_pct > 0 && (idx % 8 === 7 || idx >= 24);
                    return (
                      <div
                        key={idx}
                        className={`h-9 rounded flex flex-col items-center justify-center font-mono text-[9px] border transition-all ${
                          isWaste
                            ? 'bg-rose-950/60 border-rose-700/60 text-rose-300'
                            : 'bg-emerald-950/60 border-emerald-700/60 text-emerald-300'
                        }`}
                      >
                        <span>128×128</span>
                        <span className="text-[8px] opacity-70">{isWaste ? 'PAD' : 'MXU'}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Concrete Suggestions */}
              {mxuResult && (
                <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-lg space-y-1.5 font-mono text-xs">
                  <div className="text-slate-200 font-semibold flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-indigo-400" />
                    Geometry Alignment Diagnostics:
                  </div>
                  <ul className="space-y-1 text-slate-400 text-[11px]">
                    {mxuResult.suggestions.map((sug: string, i: number) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-indigo-400 font-bold">•</span>
                        <span>{sug}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUBTAB 3: JAX SPMD POD SHARDING & MESH TOPOLOGY                           */}
      {/* ========================================================================= */}
      {subTab === 'sharding' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Sharding Parameters Panel */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-4">
              <h2 className="text-sm font-mono font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Zap className="w-4 h-4 text-indigo-400" />
                Cluster & Model Partitioning
              </h2>

              <div className="space-y-3 font-mono text-xs">
                <div>
                  <label className="text-slate-400 block mb-1">Model Parameter Scale</label>
                  <select
                    value={modelParamsB}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setModelParamsB(val);
                      runShardingCalc(val, shardingTpu, podChips, meshTp, meshFsdp);
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-slate-100"
                  >
                    <option value={7}>7 Billion Parameters (Llama-2/3 7B, Mistral)</option>
                    <option value={13}>13 Billion Parameters</option>
                    <option value={70}>70 Billion Parameters (Llama-3 70B)</option>
                    <option value={405}>405 Billion Parameters (Frontier Scale)</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Target TPU Pod Slice</label>
                  <select
                    value={shardingTpu}
                    onChange={(e) => {
                      setShardingTpu(e.target.value);
                      runShardingCalc(modelParamsB, e.target.value, podChips, meshTp, meshFsdp);
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-slate-100"
                  >
                    <option value="tpu_v5p">TPU v5p (95 GB HBM per chip, 3D Torus)</option>
                    <option value="tpu_v6e">TPU v6e Trillium (32 GB HBM per chip)</option>
                    <option value="tpu_v5e">TPU v5e (16 GB HBM per chip)</option>
                    <option value="tpu_v4">TPU v4 (32 GB HBM per chip)</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Total Pod Chips</label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[16, 64, 128, 256].map(chips => (
                      <button
                        key={chips}
                        onClick={() => {
                          setPodChips(chips);
                          runShardingCalc(modelParamsB, shardingTpu, chips, meshTp, meshFsdp);
                        }}
                        className={`py-1.5 rounded border text-center font-mono text-xs ${
                          podChips === chips
                            ? 'bg-indigo-950 border-indigo-600 text-indigo-300 font-bold'
                            : 'bg-slate-950 border-slate-800 text-slate-400'
                        }`}
                      >
                        {chips}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Tensor Parallelism (TP Degree)</label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[1, 2, 4, 8].map(tp => (
                      <button
                        key={tp}
                        onClick={() => {
                          setMeshTp(tp);
                          runShardingCalc(modelParamsB, shardingTpu, podChips, tp, meshFsdp);
                        }}
                        className={`py-1.5 rounded border text-center font-mono text-xs ${
                          meshTp === tp
                            ? 'bg-indigo-950 border-indigo-600 text-indigo-300 font-bold'
                            : 'bg-slate-950 border-slate-800 text-slate-400'
                        }`}
                      >
                        {tp}x
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">FSDP Sharding Degree</label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[1, 4, 8, 16].map(fsdp => (
                      <button
                        key={fsdp}
                        onClick={() => {
                          setMeshFsdp(fsdp);
                          runShardingCalc(modelParamsB, shardingTpu, podChips, meshTp, fsdp);
                        }}
                        className={`py-1.5 rounded border text-center font-mono text-xs ${
                          meshFsdp === fsdp
                            ? 'bg-indigo-950 border-indigo-600 text-indigo-300 font-bold'
                            : 'bg-slate-950 border-slate-800 text-slate-400'
                        }`}
                      >
                        {fsdp}x
                      </button>
                    ))}
                  </div>
                </div>
              </div>

            </div>

            {/* Sharding Output & JAX Code Generator */}
            <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-4">
              
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-mono font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  Per-Chip Memory Footprint & Headroom
                </h3>
                {shardingResult && (
                  <span className={`px-2.5 py-1 text-[11px] font-mono rounded font-bold uppercase border ${
                    shardingResult.fits_in_hbm
                      ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                      : 'bg-rose-950 text-rose-300 border-rose-800'
                  }`}>
                    {shardingResult.fits_in_hbm ? '✓ FITS IN HBM' : '⚠ OUT OF MEMORY (OOM)'}
                  </span>
                )}
              </div>

              {/* Memory Cards */}
              {shardingResult && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                      <span className="text-[10px] font-mono text-slate-400 block">Total Weights</span>
                      <span className="text-base font-mono font-bold text-slate-100">
                        {shardingResult.total_weights_gb} GB
                      </span>
                      <span className="text-[10px] font-mono text-slate-500 block">bfloat16 Master</span>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                      <span className="text-[10px] font-mono text-slate-400 block">Weights / Chip</span>
                      <span className="text-base font-mono font-bold text-indigo-300">
                        {shardingResult.per_chip.weights_gb} GB
                      </span>
                      <span className="text-[10px] font-mono text-slate-500 block">Sharded (TP×FSDP)</span>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                      <span className="text-[10px] font-mono text-slate-400 block">Optimizer / Chip</span>
                      <span className="text-base font-mono font-bold text-indigo-300">
                        {shardingResult.per_chip.optimizer_gb} GB
                      </span>
                      <span className="text-[10px] font-mono text-slate-500 block">AdamW (16 B/param)</span>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                      <span className="text-[10px] font-mono text-slate-400 block">HBM Headroom</span>
                      <span className={`text-base font-mono font-bold ${
                        shardingResult.per_chip.headroom_for_activations_gb > 2.0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}>
                        {shardingResult.per_chip.headroom_for_activations_gb} GB
                      </span>
                      <span className="text-[10px] font-mono text-slate-500 block">For Activations & KV</span>
                    </div>
                  </div>

                  {/* Visual HBM Bar */}
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1.5">
                    <div className="flex justify-between text-[11px] font-mono text-slate-400">
                      <span>Per-Chip HBM Allocation ({shardingResult.chip_hbm_gb} GB Total):</span>
                      <span className="text-slate-200 font-bold">{shardingResult.per_chip.total_state_gb} GB used</span>
                    </div>
                    <div className="w-full h-3.5 bg-slate-900 rounded-full overflow-hidden flex border border-slate-800">
                      <div
                        style={{ width: `${Math.min(100, (shardingResult.per_chip.weights_gb / shardingResult.chip_hbm_gb) * 100)}%` }}
                        className="bg-indigo-600"
                        title="Weights"
                      />
                      <div
                        style={{ width: `${Math.min(100, (shardingResult.per_chip.optimizer_gb / shardingResult.chip_hbm_gb) * 100)}%` }}
                        className="bg-purple-600"
                        title="Optimizer States"
                      />
                      <div
                        style={{ width: `${Math.max(0, (shardingResult.per_chip.headroom_for_activations_gb / shardingResult.chip_hbm_gb) * 100)}%` }}
                        className="bg-emerald-600/60"
                        title="Headroom"
                      />
                    </div>
                    <div className="flex items-center gap-4 text-[10px] font-mono text-slate-400 pt-1">
                      <span className="flex items-center gap-1"><span className="w-2 h-2 bg-indigo-600 rounded-full" /> Weights</span>
                      <span className="flex items-center gap-1"><span className="w-2 h-2 bg-purple-600 rounded-full" /> Optimizer</span>
                      <span className="flex items-center gap-1"><span className="w-2 h-2 bg-emerald-600 rounded-full" /> Free Headroom</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Generated JAX Code Box */}
              {shardingResult && shardingResult.generated_jax_code && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono text-slate-300">
                    <span className="flex items-center gap-1.5">
                      <Terminal className="w-3.5 h-3.5 text-indigo-400" />
                      Generated Production JAX NamedSharding Code:
                    </span>
                    <button
                      onClick={() => copyToClipboard(shardingResult.generated_jax_code, 'sharding_code')}
                      className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[11px] font-mono flex items-center gap-1"
                    >
                      {copiedId === 'sharding_code' ? <CheckCircle className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      {copiedId === 'sharding_code' ? 'Copied' : 'Copy JAX Code'}
                    </button>
                  </div>
                  <pre className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-[11px] font-mono text-slate-300 overflow-x-auto max-h-56 leading-relaxed">
                    {shardingResult.generated_jax_code}
                  </pre>
                </div>
              )}

            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUBTAB 4: PALLAS KERNEL FORGE                                             */}
      {/* ========================================================================= */}
      {subTab === 'pallas' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Kernel Selector */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-3">
              <h2 className="text-sm font-mono font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Terminal className="w-4 h-4 text-indigo-400" />
                Verified Pallas Kernels
              </h2>

              <p className="text-xs text-slate-400 font-mono">
                Google Pallas is JAX's GPU/TPU kernel language, controlling TPU Vector Memory (VMEM), DMAs, and systolic sublanes without compiler roundtrips.
              </p>

              <div className="space-y-2 pt-2">
                {kernels.map(kernel => (
                  <button
                    key={kernel.id}
                    onClick={() => setSelectedKernelId(kernel.id)}
                    className={`w-full text-left p-3 rounded-lg border transition-all font-mono ${
                      selectedKernelId === kernel.id
                        ? 'bg-indigo-950/80 border-indigo-600 text-slate-100 shadow-md'
                        : 'bg-slate-950/60 border-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                    }`}
                  >
                    <div className="text-xs font-bold text-slate-200">{kernel.name}</div>
                    <div className="text-[10px] text-indigo-400 mt-0.5">{kernel.category}</div>
                    <div className="text-[10px] text-slate-500 mt-1 flex justify-between">
                      <span>{kernel.arithmetic_intensity}</span>
                      <span className="text-emerald-400">{kernel.memory_savings}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Kernel Viewer & Compiler Directives */}
            <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-4">
              
              {selectedKernel && (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                    <div>
                      <h3 className="text-base font-mono font-bold text-slate-100">
                        {selectedKernel.name}
                      </h3>
                      <p className="text-xs font-mono text-slate-400 mt-0.5">
                        {selectedKernel.description}
                      </p>
                    </div>
                    <button
                      onClick={() => copyToClipboard(selectedKernel.code, selectedKernel.id)}
                      className="px-3 py-1.5 bg-indigo-950 hover:bg-indigo-900 text-indigo-300 border border-indigo-800 rounded text-xs font-mono flex items-center gap-1.5 self-start"
                    >
                      {copiedId === selectedKernel.id ? <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedId === selectedKernel.id ? 'Copied to Clipboard' : 'Copy Kernel'}
                    </button>
                  </div>

                  {/* Architecture Badges */}
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                    <span className="px-2 py-0.5 bg-slate-950 border border-slate-800 rounded text-slate-400">
                      Intensity: <strong className="text-indigo-400">{selectedKernel.arithmetic_intensity}</strong>
                    </span>
                    <span className="px-2 py-0.5 bg-slate-950 border border-slate-800 rounded text-slate-400">
                      Savings: <strong className="text-emerald-400">{selectedKernel.memory_savings}</strong>
                    </span>
                    <span className="px-2 py-0.5 bg-slate-950 border border-slate-800 rounded text-slate-400">
                      Targets: <strong className="text-slate-200">{selectedKernel.target_hardware.join(', ')}</strong>
                    </span>
                  </div>

                  {/* Code Editor Preview */}
                  <div className="relative">
                    <pre className="p-4 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-300 overflow-x-auto max-h-96 leading-relaxed">
                      {selectedKernel.code}
                    </pre>
                  </div>

                  {/* TPU Architectural Guidance Box */}
                  <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-lg font-mono text-xs space-y-1.5">
                    <span className="text-indigo-300 font-semibold flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      OpenXLA Runtime Environment Flags for TPU:
                    </span>
                    <pre className="text-[10px] text-slate-400 bg-slate-900/90 p-2 rounded border border-slate-800 overflow-x-auto">
{`export XLA_FLAGS="--xla_tpu_enable_latency_hiding_scheduler=true --xla_tpu_opt_profile=true"
export JAX_PLATFORMS="tpu"
# To profile with TensorBoard / Vertex AI:
jax.profiler.start_trace("/tmp/tensorboard_trace")`}
                    </pre>
                  </div>
                </>
              )}

            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUBTAB 5: POD SCALING & COST ESTIMATOR (CHINCHILLA LAWS)                  */}
      {/* ========================================================================= */}
      {subTab === 'cost' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Parameters */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-4">
              <h2 className="text-sm font-mono font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Activity className="w-4 h-4 text-indigo-400" />
                Training Run Parameters
              </h2>

              <div className="space-y-3 font-mono text-xs">
                <div>
                  <label className="text-slate-400 block mb-1">Model Parameters (Billion)</label>
                  <input
                    type="number"
                    value={costParamsB}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value) || 1;
                      setCostParamsB(val);
                      runCostEstimation(val, costTokensB, costTpu, costSliceChips, targetMfu, isSpot);
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-slate-100"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Training Tokens (Billion)</label>
                  <input
                    type="number"
                    value={costTokensB}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value) || 1;
                      setCostTokensB(val);
                      runCostEstimation(costParamsB, val, costTpu, costSliceChips, targetMfu, isSpot);
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-slate-100"
                  />
                  <div className="text-[10px] text-slate-500 mt-1">
                    Standard: 2,000B (2 Trillion) Tokens
                  </div>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">TPU Generation</label>
                  <select
                    value={costTpu}
                    onChange={(e) => {
                      setCostTpu(e.target.value);
                      runCostEstimation(costParamsB, costTokensB, e.target.value, costSliceChips, targetMfu, isSpot);
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-slate-100"
                  >
                    <option value="tpu_v5p">TPU v5p (Performance Flagship - $4.20/chip-hr)</option>
                    <option value="tpu_v6e">TPU v6e Trillium ($2.10/chip-hr)</option>
                    <option value="tpu_v5e">TPU v5e (Cost Efficiency - $1.20/chip-hr)</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Slice Size (Chips)</label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[64, 128, 512, 1024].map(chips => (
                      <button
                        key={chips}
                        onClick={() => {
                          setCostSliceChips(chips);
                          runCostEstimation(costParamsB, costTokensB, costTpu, chips, targetMfu, isSpot);
                        }}
                        className={`py-1.5 rounded border text-center font-mono text-xs ${
                          costSliceChips === chips
                            ? 'bg-indigo-950 border-indigo-600 text-indigo-300 font-bold'
                            : 'bg-slate-950 border-slate-800 text-slate-400'
                        }`}
                      >
                        {chips}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Target MFU (Model FLOPs Utilization %)</label>
                  <input
                    type="range"
                    min="30"
                    max="65"
                    value={targetMfu}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      setTargetMfu(val);
                      runCostEstimation(costParamsB, costTokensB, costTpu, costSliceChips, val, isSpot);
                    }}
                    className="w-full accent-indigo-500"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>30% (Unoptimized)</span>
                    <span className="text-indigo-400 font-bold">{targetMfu}% MFU</span>
                    <span>65% (Pallas/Fused)</span>
                  </div>
                </div>

                <div className="pt-2">
                  <label className="flex items-center gap-2 text-xs font-mono text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isSpot}
                      onChange={(e) => {
                        setIsSpot(e.target.checked);
                        runCostEstimation(costParamsB, costTokensB, costTpu, costSliceChips, targetMfu, e.target.checked);
                      }}
                      className="accent-indigo-500 rounded"
                    />
                    <span>Use Google Cloud Spot Pricing (~70% discount)</span>
                  </label>
                </div>
              </div>

            </div>

            {/* Results Display */}
            <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-4">
              
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-mono font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                  <BarChart2 className="w-4 h-4 text-emerald-400" />
                  Budget, Training Duration & Token Economics
                </h3>
                {costResult && (
                  <span className="px-2.5 py-1 text-[11px] font-mono bg-indigo-950 text-indigo-300 border border-indigo-800 rounded font-bold uppercase">
                    {costResult.pricing_tier}
                  </span>
                )}
              </div>

              {costResult && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                      <span className="text-[10px] font-mono text-slate-400 block">Total Training Run Cost</span>
                      <span className="text-lg font-mono font-bold text-emerald-400">
                        ${costResult.total_cost_usd.toLocaleString()}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500 block">${costResult.cost_per_million_tokens_usd} / 1M tokens</span>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                      <span className="text-[10px] font-mono text-slate-400 block">Training Wall Time</span>
                      <span className="text-lg font-mono font-bold text-indigo-300">
                        {costResult.training_duration.days} Days
                      </span>
                      <span className="text-[10px] font-mono text-slate-500 block">({costResult.training_duration.hours} Hours)</span>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                      <span className="text-[10px] font-mono text-slate-400 block">Hourly Burn Rate</span>
                      <span className="text-lg font-mono font-bold text-slate-100">
                        ${costResult.total_hourly_burn_rate_usd.toLocaleString()} / hr
                      </span>
                      <span className="text-[10px] font-mono text-slate-500 block">{costResult.slice_chips} Chips @ ${costResult.hourly_rate_per_chip_usd}/hr</span>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                      <span className="text-[10px] font-mono text-slate-400 block">Target MFU</span>
                      <span className="text-lg font-mono font-bold text-amber-400">
                        {costResult.target_mfu_pct}%
                      </span>
                      <span className="text-[10px] font-mono text-slate-500 block">Model FLOPs Util</span>
                    </div>
                  </div>

                  {/* Theoretical Formula Breakdown */}
                  <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg space-y-2 font-mono text-xs">
                    <div className="text-slate-300 font-semibold">Scaling Law Compute Equation (Chinchilla / Kaplan Formulation):</div>
                    <div className="p-2.5 bg-slate-900 rounded border border-slate-800 text-indigo-300 text-xs">
                      FLOPs = 6 × P × D = 6 × ({costParamsB} × 10⁹) × ({costTokensB} × 10⁹) = {(6 * costParamsB * costTokensB).toLocaleString()} × 10¹⁸ FLOPs ({(6 * costParamsB * costTokensB / 1000).toFixed(2)} ZettaFLOPs)
                    </div>
                    <p className="text-[11px] text-slate-400">
                      By optimizing with Pallas FlashAttention and aligning tensor shapes to 128x128 MXU boundaries, MFU improves from typical 32% to 48%+, saving ~33% of the total cluster runtime and budget.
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
export default TpuOptimizer;
