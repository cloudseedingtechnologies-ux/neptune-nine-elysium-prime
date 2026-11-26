import React, { useState, useEffect } from 'react';
import { 
  Terminal, Play, CheckCircle2, AlertCircle, Copy, Check,
  Cpu, Radio, Waves, Database, Layers, Search, RefreshCw,
  Zap, Code2, ArrowRight, ShieldCheck, Box, ArrowLeftRight
} from 'lucide-react';

interface McpTool {
  name: string;
  description: string;
  category: 'RF_RADIO' | 'SDR_DSP' | 'HARDWARE_CUDA' | 'TPU_XLA' | 'RECURSIVE_COMMS' | 'VAULT_KNOWLEDGE' | 'DEBIAN_OFFLINE' | 'CUDA_RUST';
  parameters?: any;
  inputSchema?: any;
}

interface ToolExecutionResult {
  tool: string;
  success: boolean;
  data?: any;
  error?: string;
  executionTimeMs: number;
}

export default function AgentToolRegistry() {
  const [tools, setTools] = useState<McpTool[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTool, setActiveTool] = useState<McpTool | null>(null);
  const [toolArgsInput, setToolArgsInput] = useState<string>('{}');
  const [executing, setExecuting] = useState<boolean>(false);
  const [executionResult, setExecutionResult] = useState<ToolExecutionResult | null>(null);
  const [copiedName, setCopiedName] = useState<string | null>(null);

  // Default arguments presets for instant testing
  const defaultArgPresets: Record<string, any> = {
    scan_radio_ports: { filter: "btech" },
    validate_frequency_plan: { rx_freq: 146.520, tx_offset: 0.0, channel_name: "CALL-2M", tone: "None" },
    read_radio_codeplug: { port: "/dev/ttyUSB0", max_channels: 16 },
    write_radio_codeplug: { port: "/dev/ttyUSB0", channel_count: 12 },
    generate_aprs_packet: { callsign: "W7XYZ-9", comment: "Neptune Rig Online", latitude: 37.7749, longitude: -122.4194 },
    export_chirp_csv: { filter: "ham" },
    query_hardware_telemetry: { component: "all" },
    run_cuda_benchmark: { benchmark_type: "pqc_lattice", dimension: 768 },
    search_vault: { query: "quantum", limit: 5 },
    get_debian_offline_toolkit: { target: "all" },
    control_sdr_waterfall: { command: "start", freq_mhz: 146.520, gain_db: 38.0 },
    get_rf_preset_catalog: { band: "simplex" },
    analyze_tpu_roofline: { tpu_model: "tpu_v5p", flops: 2000000000, bytes_transferred: 8000000, quantization: "bfloat16" },
    inspect_tpu_mxu_padding: { batch_size: 16, seq_len: 1000, hidden_dim: 4096, intermediate_dim: 11008 },
    optimize_xla_sharding: { model_params_billions: 70, tpu_generation: "tpu_v5p", pod_slice_chips: 128, mesh_tensor: 4, mesh_fsdp: 4 },
    generate_pallas_kernel: { kernel_name: "flash_attention" },
    optimize_recursive_comms: { payload_size_kb: 256, network_bandwidth_mbps: 100, compression_codec: "CUDA_FP8_E4M3" },
    dispatch_hybrid_agent_workload: { task_name: "Speculative LLM Synthesis & Reasoning", latency_bound_ms: 25, model_size_billions: 70 },
    tune_speculative_decoding: { candidate_gamma: 5, acceptance_rate: 0.82 },
    compile_cuda_rust_kernel: { kernel_id: "kernel_baofeng_fm_demod", target_arch: "sm_86", opt_level: 3 },
    benchmark_cuda_rust_dsp: { kernel_id: "kernel_baofeng_fm_demod", sample_count: 1048576 },
    inspect_cuda_rust_safety: { kernel_id: "kernel_baofeng_fm_demod" },
    compile_bend_parallel: { source_id: "parallel_millennium_v2", backend: "CUDA_HVM2", threads: 10496 },
    run_hvm2_graph_reduction: { graph_id: "interaction_lattice_72q", step_limit: 10000000 },
    verify_kind_proof: { theorem_id: "associative_sum_law", safety_level: "strict" },
    project_flyhash_sparse: { input_dim: 50, expansion_dim: 2000, agents: 100000, hardware: "TPU_V5P_MXU" },
    run_swarm_graph_reduction: { swarm_id: "neptune_drosophila_v1", hvm_threads: "massively_parallel" },
    initiate_grand_unification: { problems: "ALL_7", hardware_target: "GOOGLE_CLOUD_HYPER_SCALE_A3_V6E", convergence_threshold: 0.999 }
  };

  useEffect(() => {
    fetchTools();
  }, []);

  const fetchTools = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/mcp/tools');
      const data = await res.json();
      if (data.tools && Array.isArray(data.tools)) {
        setTools(data.tools);
        if (data.tools.length > 0 && !activeTool) {
          selectTool(data.tools[0]);
        }
      }
    } catch (e) {
      console.error('Failed to fetch MCP tools:', e);
    } finally {
      setLoading(false);
    }
  };

  const selectTool = (tool: McpTool) => {
    setActiveTool(tool);
    const preset = defaultArgPresets[tool.name] || {};
    setToolArgsInput(JSON.stringify(preset, null, 2));
    setExecutionResult(null);
  };

  const handleRunTool = async () => {
    if (!activeTool) return;
    setExecuting(true);
    setExecutionResult(null);

    let parsedArgs = {};
    try {
      parsedArgs = JSON.parse(toolArgsInput);
    } catch {
      setExecutionResult({
        tool: activeTool.name,
        success: false,
        error: "Invalid JSON in argument payload input",
        executionTimeMs: 0
      });
      setExecuting(false);
      return;
    }

    try {
      const start = performance.now();
      const res = await fetch('/api/gemini/execute-tool', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: activeTool.name,
          args: parsedArgs
        })
      });
      const duration = Math.round(performance.now() - start);
      const data = await res.json();

      setExecutionResult({
        tool: activeTool.name,
        success: data.success ?? true,
        data: data.data || data,
        error: data.error,
        executionTimeMs: data.executionTimeMs || duration
      });
    } catch (err: any) {
      setExecutionResult({
        tool: activeTool.name,
        success: false,
        error: err.message || "Failed to execute tool",
        executionTimeMs: 0
      });
    } finally {
      setExecuting(false);
    }
  };

  const copyToClipboard = (text: string, identifier: string) => {
    navigator.clipboard.writeText(text);
    setCopiedName(identifier);
    setTimeout(() => setCopiedName(null), 2000);
  };

  const filteredTools = tools.filter(tool => {
    const matchesCat = selectedCategory === 'all' || tool.category === selectedCategory;
    const matchesSearch = tool.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          tool.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'CUDA_RUST': return <Code2 className="w-3.5 h-3.5 text-emerald-400" />;
      case 'RECURSIVE_COMMS': return <ArrowLeftRight className="w-3.5 h-3.5 text-emerald-400" />;
      case 'RF_RADIO': return <Radio className="w-3.5 h-3.5 text-emerald-400" />;
      case 'SDR_DSP': return <Waves className="w-3.5 h-3.5 text-cyan-400" />;
      case 'HARDWARE_CUDA': return <Cpu className="w-3.5 h-3.5 text-amber-400" />;
      case 'TPU_XLA': return <Cpu className="w-3.5 h-3.5 text-indigo-400" />;
      case 'VAULT_KNOWLEDGE': return <Database className="w-3.5 h-3.5 text-purple-400" />;
      case 'DEBIAN_OFFLINE': return <Layers className="w-3.5 h-3.5 text-sky-400" />;
      default: return <Box className="w-3.5 h-3.5 text-slate-400" />;
    }
  };

  return (
    <div className="space-y-6 font-mono">
      
      {/* Header Banner */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-emerald-950/80 border border-emerald-700/60 rounded-lg text-emerald-400">
              <Zap className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight text-slate-100">
                  AGENT TOOL REGISTRY & ARCHITECTURE
                </h2>
                <span className="px-2 py-0.5 text-xs bg-emerald-950 text-emerald-300 border border-emerald-800 rounded font-bold">
                  MCP & WebMCP
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Model Context Protocol Standard • Direct Agent Function Calling • Hardware & Math Tools
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchTools}
              className="flex items-center gap-2 px-3 py-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs text-slate-300 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              RELOAD REGISTRY
            </button>
            <div className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-emerald-400 font-bold">
              {tools.length} REGISTERED TOOLS
            </div>
          </div>
        </div>

        {/* Architecture Walkthrough Info Strip */}
        <div className="mt-4 pt-4 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          <div className="p-2.5 bg-slate-950/60 border border-slate-800/60 rounded-lg">
            <div className="text-[10px] text-slate-500 font-bold uppercase">1. INTENT RECOGNITION</div>
            <div className="text-slate-300 font-sans mt-0.5">Gemini 3.8 / Local Offline intent resolver extracts natural goals.</div>
          </div>
          <div className="p-2.5 bg-slate-950/60 border border-slate-800/60 rounded-lg">
            <div className="text-[10px] text-emerald-500 font-bold uppercase">2. UNIFIED MCP REGISTRY</div>
            <div className="text-slate-300 font-sans mt-0.5">Strict typed schemas validate parameters across 5 domains.</div>
          </div>
          <div className="p-2.5 bg-slate-950/60 border border-slate-800/60 rounded-lg">
            <div className="text-[10px] text-sky-500 font-bold uppercase">3. SUB-MS EXECUTION</div>
            <div className="text-slate-300 font-sans mt-0.5">Direct hardware UART, RTX 3090 CUDA kernels, and JSON vault queries.</div>
          </div>
          <div className="p-2.5 bg-slate-950/60 border border-slate-800/60 rounded-lg">
            <div className="text-[10px] text-purple-500 font-bold uppercase">4. DUAL MODE COMPLIANCE</div>
            <div className="text-slate-300 font-sans mt-0.5">Runs seamlessly live via Google GenAI or 100% offline on Debian 12.</div>
          </div>
        </div>
      </div>

      {/* Main Grid: Tool List on Left, Active Tool Playground on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Category Filters, Search, Tool Cards (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Category Pills */}
          <div className="flex flex-wrap gap-1.5 p-2 bg-slate-950/80 border border-slate-800 rounded-xl">
            {[
              { id: 'all', label: 'All Tools' },
              { id: 'CUDA_RUST', label: 'CUDA-Rust' },
              { id: 'RECURSIVE_COMMS', label: 'Recursive Comms' },
              { id: 'TPU_XLA', label: 'TPU & XLA' },
              { id: 'RF_RADIO', label: 'RF Radio' },
              { id: 'HARDWARE_CUDA', label: 'Hardware/CUDA' },
              { id: 'SDR_DSP', label: 'SDR / DSP' },
              { id: 'VAULT_KNOWLEDGE', label: 'Vault' },
              { id: 'DEBIAN_OFFLINE', label: 'Debian' }
            ].map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-2.5 py-1 text-xs rounded-lg transition-colors ${
                  selectedCategory === cat.id
                    ? 'bg-emerald-950 border border-emerald-700 text-emerald-200 font-bold'
                    : 'bg-slate-900/50 hover:bg-slate-900 text-slate-400 border border-transparent'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tools by name, description..."
              className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-600"
            />
          </div>

          {/* Tool Cards Scrollable List */}
          <div className="space-y-2 max-h-[580px] overflow-y-auto pr-1">
            {filteredTools.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 bg-slate-950 border border-slate-800 rounded-xl">
                No tools found matching query.
              </div>
            ) : (
              filteredTools.map(tool => {
                const isSelected = activeTool?.name === tool.name;
                return (
                  <div
                    key={tool.name}
                    onClick={() => selectTool(tool)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 border-emerald-600/80 shadow-[0_0_15px_rgba(16,185,129,0.15)]'
                        : 'bg-slate-950/70 border-slate-800/80 hover:bg-slate-900/50 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {getCategoryIcon(tool.category)}
                        <span className={`text-xs font-bold ${isSelected ? 'text-emerald-300' : 'text-slate-200'}`}>
                          {tool.name}
                        </span>
                      </div>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                        {tool.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 font-sans mt-1 line-clamp-2">
                      {tool.description}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Interactive Tool Playground & Inspector (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {activeTool ? (
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 shadow-2xl space-y-5">
              
              {/* Tool Header & Metadata */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-emerald-300 font-mono">
                      {activeTool.name}
                    </span>
                    <button
                      onClick={() => copyToClipboard(activeTool.name, 'toolName')}
                      className="p-1 hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded"
                      title="Copy tool name"
                    >
                      {copiedName === 'toolName' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <p className="text-xs text-slate-300 font-sans mt-1">
                    {activeTool.description}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs px-2 py-1 bg-emerald-950 text-emerald-300 border border-emerald-800 rounded font-bold">
                    {activeTool.category}
                  </span>
                </div>
              </div>

              {/* Parameter Input & Playground */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-400 flex items-center gap-1.5">
                    <Code2 className="w-3.5 h-3.5 text-sky-400" />
                    ARGUMENTS PAYLOAD (JSON)
                  </span>
                  <button
                    onClick={() => {
                      const preset = defaultArgPresets[activeTool.name] || {};
                      setToolArgsInput(JSON.stringify(preset, null, 2));
                    }}
                    className="text-[11px] text-slate-500 hover:text-slate-300 underline"
                  >
                    Reset Defaults
                  </button>
                </div>

                <textarea
                  value={toolArgsInput}
                  onChange={(e) => setToolArgsInput(e.target.value)}
                  rows={5}
                  className="w-full p-3 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-emerald-300 focus:outline-none focus:border-emerald-500"
                  placeholder="{}"
                />
              </div>

              {/* Run Tool Button */}
              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={handleRunTool}
                  disabled={executing}
                  className="flex items-center gap-2 px-5 py-2.5 bg-emerald-950 hover:bg-emerald-900 border border-emerald-700 text-emerald-200 text-xs font-bold rounded-lg transition-colors disabled:opacity-50 shadow-[0_0_15px_rgba(16,185,129,0.2)]"
                >
                  <Play className={`w-3.5 h-3.5 text-emerald-400 ${executing ? 'animate-spin' : ''}`} />
                  {executing ? 'EXECUTING ON RIG...' : 'EXECUTE TOOL VIA MCP BRIDGE'}
                </button>

                <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  ASUS Z690 / RTX 3090 Verified
                </div>
              </div>

              {/* Execution Result Box */}
              {executionResult && (
                <div className="mt-4 pt-4 border-t border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      {executionResult.success ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-rose-400" />
                      )}
                      <span className={`font-bold ${executionResult.success ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {executionResult.success ? 'TOOL EXECUTION SUCCESS' : 'EXECUTION ERROR'}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-[11px] text-slate-400">
                        Duration: <span className="text-sky-300 font-bold">{executionResult.executionTimeMs} ms</span>
                      </span>
                      <button
                        onClick={() => copyToClipboard(JSON.stringify(executionResult.data || executionResult.error, null, 2), 'result')}
                        className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-200 p-1 rounded hover:bg-slate-800"
                      >
                        {copiedName === 'result' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        Copy Output
                      </button>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-900/90 border border-slate-800 rounded-lg max-h-[300px] overflow-y-auto">
                    <pre className="text-xs text-slate-200 leading-relaxed overflow-x-auto">
                      {JSON.stringify(executionResult.data || { error: executionResult.error }, null, 2)}
                    </pre>
                  </div>
                </div>
              )}

              {/* Tool Schema Details Accordion */}
              <div className="mt-4 pt-4 border-t border-slate-800 text-xs">
                <details className="group">
                  <summary className="cursor-pointer text-slate-500 hover:text-slate-300 font-bold flex items-center justify-between">
                    <span>INSPECT MCP / GOOGLE GENAI INPUT SCHEMA</span>
                    <span className="text-[10px] text-slate-600 group-open:rotate-90 transition-transform">▶</span>
                  </summary>
                  <pre className="mt-2 p-3 bg-slate-900 border border-slate-800/80 rounded-lg text-[11px] text-slate-400 overflow-x-auto">
                    {JSON.stringify(activeTool.inputSchema || activeTool.parameters, null, 2)}
                  </pre>
                </details>
              </div>

            </div>
          ) : (
            <div className="p-12 text-center text-xs text-slate-500 bg-slate-950 border border-slate-800 rounded-xl">
              Select a tool from the list to test and inspect.
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
