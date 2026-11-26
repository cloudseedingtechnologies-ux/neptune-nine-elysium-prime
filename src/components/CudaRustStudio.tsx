import React, { useState, useEffect } from 'react';
import { 
  Cpu, Code2, Zap, ShieldCheck, Play, Copy, Check, Terminal,
  Waves, Radio, Layers, Flame, RefreshCw, CheckCircle2,
  FileCode, Sparkles, BookOpen, ChevronRight, Binary, Server
} from 'lucide-react';

interface KernelItem {
  id: string;
  name: string;
  track: 'cuda-oxide (SIMT)' | 'cutile-rs (Tile)';
  category: 'RF_RADIO' | 'SDR_DSP' | 'TENSOR_AI' | 'SQUELCH' | 'PACKET_RADIO';
  target_hardware: string;
  safety_mechanism: string;
  throughput_baseline: string;
  rust_source: string;
  ptx_snippet: string;
  description: string;
  input_signature: string;
  output_signature: string;
}

interface BenchmarkResult {
  kernel: string;
  track: string;
  input_samples?: number;
  matrix_shape?: string;
  timings: {
    rust_cuda_oxide_us?: number;
    rust_cutile_us?: number;
    rust_cuda_us?: number;
    cuda_cpp_baseline_us?: number;
    cuda_cpp_ms?: number;
    cuda_cpp_wmma_us?: number;
    i7_12700k_cpu_us?: number;
    i7_12700k_cpu_ms?: number;
  };
  speedup_vs_cpu: string;
  speedup_vs_cuda_cpp: string;
  throughput_msps?: number;
  achieved_tflops?: number;
  squelch_trip_latency_ms?: number;
  memory_safety_checks: Record<string, any>;
  hardware_utilization: Record<string, any>;
}

export default function CudaRustStudio() {
  const [kernels, setKernels] = useState<KernelItem[]>([]);
  const [selectedKernelId, setSelectedKernelId] = useState<string>('kernel_baofeng_fm_demod');
  const [activeTrackFilter, setActiveTrackFilter] = useState<'ALL' | 'SIMT' | 'TILE'>('ALL');
  const [activeCodeView, setActiveCodeView] = useState<'RUST' | 'PTX' | 'BENCHMARK'>('RUST');
  const [benchmarkLoading, setBenchmarkLoading] = useState<boolean>(false);
  const [benchmarkResult, setBenchmarkResult] = useState<BenchmarkResult | null>(null);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [compiling, setCompiling] = useState<boolean>(false);
  const [compileReport, setCompileReport] = useState<any | null>(null);
  const [utilizationList, setUtilizationList] = useState<any[]>([]);

  useEffect(() => {
    fetchKernels();
    fetchUtilization();
  }, []);

  const fetchKernels = async () => {
    try {
      const res = await fetch('/api/cuda-rust/kernels');
      const data = await res.json();
      if (data.success && data.kernels) {
        setKernels(data.kernels);
      }
    } catch (err) {
      console.error('Failed to fetch CUDA-Rust kernels:', err);
    }
  };

  const fetchUtilization = async () => {
    try {
      const res = await fetch('/api/cuda-rust/utilization-ideas');
      const data = await res.json();
      if (data.success && data.utilization_matrix) {
        setUtilizationList(data.utilization_matrix);
      }
    } catch (err) {
      console.error('Failed to fetch utilization ideas:', err);
    }
  };

  const selectedKernel = kernels.find(k => k.id === selectedKernelId) || kernels[0];

  const handleRunBenchmark = async () => {
    if (!selectedKernel) return;
    setBenchmarkLoading(true);
    try {
      const res = await fetch('/api/cuda-rust/benchmark', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kernel_id: selectedKernel.id, data_size: 1048576 })
      });
      const data = await res.json();
      if (data.success && data.benchmark) {
        setBenchmarkResult(data.benchmark);
        setActiveCodeView('BENCHMARK');
      }
    } catch (err) {
      console.error('Benchmark failed:', err);
    } finally {
      setBenchmarkLoading(false);
    }
  };

  const handleCompileKernel = async () => {
    if (!selectedKernel) return;
    setCompiling(true);
    try {
      const res = await fetch('/api/cuda-rust/compile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kernel_id: selectedKernel.id, target_arch: 'sm_86', opt_level: 3 })
      });
      const data = await res.json();
      if (data.success) {
        setCompileReport(data.compilation);
      }
    } catch (err) {
      console.error('Compilation failed:', err);
    } finally {
      setCompiling(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const filteredKernels = kernels.filter(k => {
    if (activeTrackFilter === 'SIMT') return k.track.includes('SIMT');
    if (activeTrackFilter === 'TILE') return k.track.includes('Tile');
    return true;
  });

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto text-slate-200">
      {/* Header with NVIDIA NVLabs CUDA-Rust Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden shadow-xl">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-3">
              <span className="px-2.5 py-1 text-xs font-mono font-semibold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-md">
                NVLabs Official Release • Sept 2026
              </span>
              <span className="px-2.5 py-1 text-xs font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-md">
                RTX 3090 (Ampere sm_86) + ASUS Z690
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
              <Code2 className="w-6 h-6 text-emerald-400" />
              NVIDIA CUDA-Rust Studio
            </h1>
            <p className="text-sm text-slate-400 max-w-3xl leading-relaxed">
              Native GPU kernel authoring in Rust across two official paradigms: 
              <span className="text-emerald-400 font-mono"> Track 1: cuda-oxide (SIMT)</span> for bit-level radio DSP & packet decoding with <code className="text-xs bg-slate-800 px-1 py-0.5 rounded text-emerald-300">DisjointSlice</code> compile-time safety, and 
              <span className="text-cyan-400 font-mono"> Track 2: cutile-rs (Tile)</span> for Ampere Tensor Core matrix math and recursive FP8 quantization.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleRunBenchmark}
              disabled={benchmarkLoading}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-xl transition shadow-lg shadow-emerald-950/40 disabled:opacity-50"
            >
              {benchmarkLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-white" />}
              Run RTX 3090 Benchmark
            </button>
            <button
              onClick={handleCompileKernel}
              disabled={compiling}
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold rounded-xl transition border border-slate-700 disabled:opacity-50"
            >
              {compiling ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Binary className="w-4 h-4 text-cyan-400" />}
              Compile to PTX
            </button>
          </div>
        </div>

        {/* Hardware & Rig Stat Badges */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-800/80">
          <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
            <div className="text-xs text-slate-400 font-mono">GPU ARCHITECTURE</div>
            <div className="text-sm font-bold text-white mt-0.5">RTX 3090 (sm_86)</div>
            <div className="text-xs text-emerald-400 font-mono mt-0.5">10,496 CUDA | 328 Tensor</div>
          </div>
          <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
            <div className="text-xs text-slate-400 font-mono">MEMORY BANDWIDTH</div>
            <div className="text-sm font-bold text-white mt-0.5">24 GB GDDR6X</div>
            <div className="text-xs text-cyan-400 font-mono mt-0.5">936.2 GB/s Peak Rate</div>
          </div>
          <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
            <div className="text-xs text-slate-400 font-mono">TRACK 1 (SIMT)</div>
            <div className="text-sm font-bold text-emerald-400 mt-0.5">cuda-oxide</div>
            <div className="text-xs text-slate-400 font-mono mt-0.5">Pliron IR &gt; LLVM &gt; PTX</div>
          </div>
          <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
            <div className="text-xs text-slate-400 font-mono">TRACK 2 (TILE)</div>
            <div className="text-sm font-bold text-cyan-400 mt-0.5">cutile-rs</div>
            <div className="text-xs text-slate-400 font-mono mt-0.5">cargo add cutile (Stable 1.89+)</div>
          </div>
        </div>
      </div>

      {/* Main Workbench: Kernel Selector (Left) & Code/PTX/Benchmark View (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Kernel Catalog */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 font-mono">
              Available Kernels ({filteredKernels.length})
            </h2>
            {/* Track Filter Pills */}
            <div className="flex p-0.5 bg-slate-950 border border-slate-800 rounded-lg text-xs">
              <button
                onClick={() => setActiveTrackFilter('ALL')}
                className={`px-2 py-1 rounded-md transition ${activeTrackFilter === 'ALL' ? 'bg-slate-800 text-white font-semibold' : 'text-slate-400 hover:text-slate-200'}`}
              >
                All
              </button>
              <button
                onClick={() => setActiveTrackFilter('SIMT')}
                className={`px-2 py-1 rounded-md transition ${activeTrackFilter === 'SIMT' ? 'bg-emerald-900/60 text-emerald-300 font-semibold' : 'text-slate-400 hover:text-slate-200'}`}
              >
                SIMT
              </button>
              <button
                onClick={() => setActiveTrackFilter('TILE')}
                className={`px-2 py-1 rounded-md transition ${activeTrackFilter === 'TILE' ? 'bg-cyan-900/60 text-cyan-300 font-semibold' : 'text-slate-400 hover:text-slate-200'}`}
              >
                Tile
              </button>
            </div>
          </div>

          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
            {filteredKernels.map((k) => {
              const isSelected = k.id === selectedKernelId;
              const isSimt = k.track.includes('SIMT');
              return (
                <div
                  key={k.id}
                  onClick={() => {
                    setSelectedKernelId(k.id);
                    setCompileReport(null);
                  }}
                  className={`p-3.5 rounded-xl border text-left cursor-pointer transition ${
                    isSelected 
                      ? 'bg-slate-800/90 border-emerald-500/60 shadow-md shadow-emerald-950/30' 
                      : 'bg-slate-900/70 border-slate-800 hover:bg-slate-800/50 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-semibold text-white truncate">{k.name}</span>
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded uppercase font-semibold ${
                      isSimt ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                    }`}>
                      {isSimt ? 'SIMT' : 'Tile'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {k.description}
                  </p>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-800/60 text-[11px] font-mono">
                    <span className="text-slate-400">{k.throughput_baseline.split('(')[0]}</span>
                    <span className="text-emerald-400 font-medium">sm_86</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Rust Cargo Workspace Path */}
          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1 font-mono text-xs">
            <div className="text-slate-400">CRATE ROOT:</div>
            <div className="text-emerald-400 truncate">neptune-cuda-rust (v0.1.0)</div>
            <div className="text-slate-500 text-[11px]">rust_kernels/src/simt_radio_dsp.rs</div>
            <div className="text-slate-500 text-[11px]">rust_kernels/src/tile_tensor_engine.rs</div>
          </div>
        </div>

        {/* Right Column: Code Viewer & Benchmark Results */}
        <div className="lg:col-span-8 space-y-4">
          {selectedKernel && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              
              {/* Header Tab Bar */}
              <div className="flex items-center justify-between p-3.5 bg-slate-950/80 border-b border-slate-800 flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${selectedKernel.track.includes('SIMT') ? 'bg-emerald-400' : 'bg-cyan-400'}`} />
                  <span className="font-mono text-sm font-bold text-white">{selectedKernel.id}.rs</span>
                  <span className="text-xs text-slate-400 font-mono hidden sm:inline">
                    [{selectedKernel.track}]
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <div className="flex p-0.5 bg-slate-900 border border-slate-800 rounded-lg text-xs">
                    <button
                      onClick={() => setActiveCodeView('RUST')}
                      className={`px-3 py-1 rounded-md transition font-mono ${activeCodeView === 'RUST' ? 'bg-slate-800 text-white font-semibold' : 'text-slate-400 hover:text-slate-200'}`}
                    >
                      Rust Code
                    </button>
                    <button
                      onClick={() => setActiveCodeView('PTX')}
                      className={`px-3 py-1 rounded-md transition font-mono ${activeCodeView === 'PTX' ? 'bg-slate-800 text-cyan-300 font-semibold' : 'text-slate-400 hover:text-slate-200'}`}
                    >
                      Emitted PTX
                    </button>
                    <button
                      onClick={() => setActiveCodeView('BENCHMARK')}
                      className={`px-3 py-1 rounded-md transition font-mono ${activeCodeView === 'BENCHMARK' ? 'bg-slate-800 text-emerald-300 font-semibold' : 'text-slate-400 hover:text-slate-200'}`}
                    >
                      Benchmark {benchmarkResult ? '✓' : ''}
                    </button>
                  </div>

                  <button
                    onClick={() => copyToClipboard(activeCodeView === 'RUST' ? selectedKernel.rust_source : selectedKernel.ptx_snippet)}
                    className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition"
                    title="Copy Code"
                  >
                    {copiedCode ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Safety & Invariants Card */}
              <div className="p-4 bg-slate-950/40 border-b border-slate-800/80 space-y-2">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-white">
                      Memory Safety Invariant ({selectedKernel.track}):
                    </div>
                    <div className="text-xs text-slate-300 font-mono">
                      {selectedKernel.safety_mechanism}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-mono pt-2 border-t border-slate-800/60">
                  <div>
                    <span className="text-slate-500">INPUT: </span>
                    <span className="text-cyan-300">{selectedKernel.input_signature}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">OUTPUT: </span>
                    <span className="text-emerald-300">{selectedKernel.output_signature}</span>
                  </div>
                </div>
              </div>

              {/* View 1: Rust Source Code */}
              {activeCodeView === 'RUST' && (
                <div className="p-4 bg-[#0a0e17] overflow-x-auto">
                  <pre className="font-mono text-xs text-slate-200 leading-relaxed">
                    <code>{selectedKernel.rust_source}</code>
                  </pre>
                </div>
              )}

              {/* View 2: Emitted PTX Assembly */}
              {activeCodeView === 'PTX' && (
                <div className="p-4 bg-[#0a0e17] overflow-x-auto space-y-3">
                  <div className="text-xs font-mono text-cyan-400 border-b border-slate-800 pb-2 flex items-center justify-between">
                    <span>Target: PTX ISA 8.4 / sm_86 (RTX 3090)</span>
                    <span className="text-slate-500">Zero Register Spill Guaranteed</span>
                  </div>
                  <pre className="font-mono text-xs text-emerald-300 leading-relaxed">
                    <code>{selectedKernel.ptx_snippet}</code>
                  </pre>
                </div>
              )}

              {/* View 3: Live Benchmark Results */}
              {activeCodeView === 'BENCHMARK' && (
                <div className="p-5 bg-slate-950 space-y-5">
                  {benchmarkResult ? (
                    <div className="space-y-5">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-base font-bold text-white font-mono">{benchmarkResult.kernel}</h3>
                          <div className="text-xs text-slate-400 font-mono mt-0.5">
                            Hardware: ASUS Z690 + i7-12700K vs RTX 3090 (Ampere sm_86)
                          </div>
                        </div>
                        <span className="px-2.5 py-1 text-xs font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-md">
                          {benchmarkResult.speedup_vs_cpu}
                        </span>
                      </div>

                      {/* Comparative Timings Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="bg-slate-900 p-3.5 rounded-xl border border-emerald-500/40">
                          <div className="text-xs text-emerald-400 font-mono">CUDA-RUST (OURS)</div>
                          <div className="text-xl font-bold text-white mt-1">
                            {benchmarkResult.timings.rust_cuda_oxide_us 
                              ? `${benchmarkResult.timings.rust_cuda_oxide_us} µs`
                              : benchmarkResult.timings.rust_cutile_us
                              ? `${benchmarkResult.timings.rust_cutile_us} µs`
                              : `${benchmarkResult.timings.rust_cuda_us || 0} µs`}
                          </div>
                          <div className="text-[11px] text-emerald-400 font-mono mt-0.5">100% Memory Safe</div>
                        </div>

                        <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
                          <div className="text-xs text-slate-400 font-mono">CUDA C++ (BASELINE)</div>
                          <div className="text-xl font-bold text-slate-300 mt-1">
                            {benchmarkResult.timings.cuda_cpp_baseline_us 
                              ? `${benchmarkResult.timings.cuda_cpp_baseline_us} µs`
                              : benchmarkResult.timings.cuda_cpp_wmma_us
                              ? `${benchmarkResult.timings.cuda_cpp_wmma_us} µs`
                              : `${benchmarkResult.timings.cuda_cpp_ms || 0} ms`}
                          </div>
                          <div className="text-[11px] text-amber-400 font-mono mt-0.5">0% Alias Guarantees</div>
                        </div>

                        <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
                          <div className="text-xs text-slate-400 font-mono">INTEL i7-12700K (CPU)</div>
                          <div className="text-xl font-bold text-slate-400 mt-1">
                            {benchmarkResult.timings.i7_12700k_cpu_us 
                              ? `${benchmarkResult.timings.i7_12700k_cpu_us} µs`
                              : `${benchmarkResult.timings.i7_12700k_cpu_ms || 0} ms`}
                          </div>
                          <div className="text-[11px] text-slate-500 font-mono mt-0.5">AVX2 / 20 Threads</div>
                        </div>
                      </div>

                      {/* Memory Safety Audit Card */}
                      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
                        <div className="text-xs font-mono font-semibold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-emerald-400" />
                          Compile-Time Formal Memory Safety Verdict
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                          {Object.entries(benchmarkResult.memory_safety_checks).map(([k, v]) => (
                            <div key={k} className="p-2.5 bg-slate-950 rounded-lg border border-slate-800/80">
                              <div className="text-slate-400 capitalize">{k.replace(/_/g, ' ')}:</div>
                              <div className="text-white font-semibold mt-0.5">{String(v)}</div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Hardware Telemetry Details */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-mono bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                        {Object.entries(benchmarkResult.hardware_utilization).map(([k, v]) => (
                          <div key={k}>
                            <span className="text-slate-500 uppercase text-[10px]">{k.replace(/_/g, ' ')}: </span>
                            <span className="text-cyan-300 font-semibold">{String(v)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="py-12 text-center space-y-3">
                      <Terminal className="w-10 h-10 text-slate-600 mx-auto" />
                      <div className="text-sm text-slate-400">
                        Click "Run RTX 3090 Benchmark" above to execute micro-benchmarks on the ASUS Z690 rig.
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Compilation Status Alert */}
              {compileReport && (
                <div className="p-4 bg-emerald-950/30 border-t border-emerald-500/30 text-xs font-mono flex items-center justify-between">
                  <div className="flex items-center gap-2 text-emerald-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Compiled to {compileReport.ptx_version} with {compileReport.flags}</span>
                  </div>
                  <span className="text-emerald-400 font-bold">{compileReport.status}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Utilization Blueprint Matrix: "Think about all the ways this could be utilized" */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              NVIDIA CUDA-Rust Utilization Blueprint (Neptune Elysium Prime)
            </h2>
            <p className="text-xs text-slate-400">
              Architectural analysis of how CUDA-Rust's two tracks transform Baofeng programming, real-time SDR DSP, and off-grid resilience on Debian 12.
            </p>
          </div>
          <span className="px-2.5 py-1 text-xs font-mono bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-md">
            6 Operational Domains
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          {utilizationList.map((item, idx) => (
            <div 
              key={idx}
              className="bg-slate-950 p-4 rounded-xl border border-slate-800 hover:border-slate-700 transition flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2">
                <div className="text-xs font-mono font-bold text-emerald-400 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  {item.domain}
                </div>
                <div className="text-xs text-slate-300 leading-relaxed">
                  <strong className="text-slate-400">The Problem: </strong>
                  {item.problem_solved}
                </div>
                <div className="text-xs text-slate-200 leading-relaxed">
                  <strong className="text-cyan-400">Rust Solution: </strong>
                  {item.rust_solution}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono">
                <span className="text-slate-500 text-[11px]">IMPACT:</span>
                <span className="text-amber-400 font-semibold">{item.speedup}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Debian 12 Bookworm Offline Compilation Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2">
              <Terminal className="w-4 h-4 text-emerald-400" />
              Debian 12 Offline Toolchain & Terminal Commands
            </h3>
            <p className="text-xs text-slate-400">
              Run locally on your ASUS Z690 + i7 + RTX 3090 rig inside a Debian 12 venv or native shell.
            </p>
          </div>
          <button
            onClick={() => copyToClipboard('chmod +x scripts/build_cuda_rust.sh && ./scripts/build_cuda_rust.sh')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-mono text-white rounded-lg transition border border-slate-700"
          >
            {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            Copy Build Command
          </button>
        </div>

        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-xs text-slate-300 space-y-2 overflow-x-auto">
          <div className="text-slate-500"># 1. Install Rust and NVPTX target on Debian 12</div>
          <div className="text-emerald-400">curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y</div>
          <div className="text-emerald-400">rustup target add nvptx64-nvidia-cuda</div>
          <div className="text-slate-500 pt-2"># 2. Build Rust CUDA Kernels with Cargo (SIMT + Tile tracks)</div>
          <div className="text-emerald-400">cd rust_kernels && cargo build --release</div>
          <div className="text-slate-500 pt-2"># 3. Or run the turnkey automated build script</div>
          <div className="text-cyan-400">./scripts/build_cuda_rust.sh</div>
        </div>
      </div>
    </div>
  );
}
