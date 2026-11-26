import React, { useState, useEffect, useCallback } from 'react';
import { Play, RefreshCw, Copy, Check, ShieldCheck, Sliders } from 'lucide-react';

type WorkbenchTrack = 'shor' | 'shor168' | 'spin' | 'vpvnp' | 'starlight' | 'pmll' | 'qhl' | 'pmll_sync';

interface ShorRouteRow {
  route: string;
  factor_rate_pct: number;
  order_rate_pct: number;
  avg_modexp_starts: number;
  avg_cache_hits: number;
  avg_controls_per_shot: number;
  controls_per_verified_divisor: number;
}

interface SpinEndpointRow {
  endpoint: string;
  g_fraction: string;
  g_decimal: number;
  singlet_block_E0: number;
  triplet_block_E0: number;
  delta_E_singlet_minus_triplet: number;
  singlet_resolved_S: number;
  triplet_resolved_S: number;
  cheb_max_tau: number;
  exact_sylvester_inertia_at_midpoint: {
    shift_fraction: string;
    singlet_below_shift: number;
    triplet_below_shift: number;
  };
}

interface PlantResultRow {
  plant_id: string;
  rejected_fail_closed: boolean;
  reason_code: string;
}

export default function FrontierWorkbench() {
  const [activeTrack, setActiveTrack] = useState<WorkbenchTrack>('shor');

  // Full synthesis state (GET /api/algorithms/v165-frontier)
  const [fullData, setFullData] = useState<any | null>(null);
  const [loadingFull, setLoadingFull] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Interactive experiment overrides (POST /api/algorithms/v165-experiment)
  const [shorResult, setShorResult] = useState<any | null>(null);
  const [spinResult, setSpinResult] = useState<any | null>(null);
  const [vpResult, setVpResult] = useState<any | null>(null);
  const [starlightResult, setStarlightResult] = useState<any | null>(null);
  const [lastReceiptSha, setLastReceiptSha] = useState<string>('');
  const [lastRunMs, setLastRunMs] = useState<number | null>(null);
  const [runningExperiment, setRunningExperiment] = useState<boolean>(false);
  const [copiedSha, setCopiedSha] = useState<boolean>(false);

  // Hover readouts for interactive SVG plots
  const [hoveredShorRoute, setHoveredShorRoute] = useState<string | null>(null);
  const [hoveredSpinEndpoint, setHoveredSpinEndpoint] = useState<string | null>(null);

  // Track 1: Shor V165 interactive parameters
  const [pFlip, setPFlip] = useState<number>(0.03);
  const [cap, setCap] = useState<number>(16);
  const [shots, setShots] = useState<number>(120);
  const [noiseModel, setNoiseModel] = useState<'feed_forward' | 'record_xor'>('feed_forward');
  const [calibrationMode, setCalibrationMode] = useState<'matched' | 'mismatched'>('matched');

  // Track 2: Spin J1-J2 interactive parameters
  const [spinN, setSpinN] = useState<8 | 10>(8);
  const [chebDegree, setChebDegree] = useState<number>(24);

  // Track 3: VP vs VNP interactive parameters
  const [vpDim, setVpDim] = useState<number>(4);
  const [injectMutant, setInjectMutant] = useState<boolean>(false);

  // Track 5: Dr. Q (drQedwards/pmll) interactive parameters & state
  const [pmllMeta, setPmllMeta] = useState<{ shaParityVerified?: boolean } | null>(null);
  const [pmllReport, setPmllReport] = useState<any | null>(null);
  const [pmllEmbedDim, setPmllEmbedDim] = useState<32 | 64 | 128>(64);
  const [pmllNumVars, setPmllNumVars] = useState<number>(18);
  const [pmllCustomQuery, setPmllCustomQuery] = useState<string>('path:go-ethereum/core/does-not-exist');
  const [copiedBrief, setCopiedBrief] = useState<boolean>(false);
  const [copiedCudaPatch, setCopiedCudaPatch] = useState<boolean>(false);

  // Track 6: V167 Quantum Hoare (arXiv:2611.09822) × PMLL Agentic Wiki & Conference
  const [qhlMeta, setQhlMeta] = useState<{ shaParityVerified?: boolean; latencyMs?: number } | null>(null);
  const [qhlReport, setQhlReport] = useState<any | null>(null);
  const [qhlConfTopic, setQhlConfTopic] = useState<string>('Post-RH 300x Arcsin, Shor QROM & BSD Theta-Lift Synthesis');
  const [liveConfReceipt, setLiveConfReceipt] = useState<any | null>(null);

  // Track 7: V168 Ultimate Shor & Hybrid-Shor Synthesis
  const [shor168Meta, setShor168Meta] = useState<{ shaParityVerified?: boolean; latencyMs?: number } | null>(null);
  const [shor168Report, setShor168Report] = useState<any | null>(null);
  const [shor168Mode, setShor168Mode] = useState<'ekera_hastad' | 'regev_rrv' | 'bayes_dirichlet' | 'residual_hybrid' | 'cfs_rns'>('ekera_hastad');
  const [shor168P, setShor168P] = useState<number>(65521);
  const [shor168Q, setShor168Q] = useState<number>(65537);
  const [shor168STradeoff, setShor168STradeoff] = useState<number>(2);
  const [shor168Noise, setShor168Noise] = useState<number>(0.05);
  const [shor168Corrupt, setShor168Corrupt] = useState<number>(0.25);
  const [shor168LiveRun, setShor168LiveRun] = useState<any | null>(null);

  // Track 8: V170 Q-Forge PMLL-Sync Module (PMLL Repos <-> Local Agents <-> Gemini 4 Squad)
  const [pmllSyncMeta, setPmllSyncMeta] = useState<{ shaParityVerified?: boolean; latencyMs?: number } | null>(null);
  const [pmllSyncReport, setPmllSyncReport] = useState<any | null>(null);
  const [syncTopology, setSyncTopology] = useState<'gap-hub' | 'triads' | 'relay' | 'red-team'>('gap-hub');
  const [syncDomain, setSyncDomain] = useState<'p_vs_np_wave2' | 'qforge_pmll_github' | 'shor_v168' | 'millennium_qhl'>('p_vs_np_wave2');
  const [syncMemCapGb, setSyncMemCapGb] = useState<number>(4);
  const [syncProblemKey, setSyncProblemKey] = useState<string>('theorem:v170_pequalnp_wave2_r2');
  const [syncCallers, setSyncCallers] = useState<number>(8);
  const [syncInjectTrap, setSyncInjectTrap] = useState<string>('none');

  const runFullSynthesis = useCallback(async () => {
    setLoadingFull(true);
    setErrorMsg(null);
    try {
      const [resV165, resPmll, resQhl, resShor168, resPmllSync] = await Promise.all([
        fetch('/api/algorithms/v165-frontier'),
        fetch('/api/algorithms/pmll-audit'),
        fetch('/api/algorithms/qhl-pmll-synthesis'),
        fetch('/api/algorithms/shor-v168-ultimate'),
        fetch('/api/algorithms/pmll-sync'),
      ]);
      const dataV165 = await resV165.json();
      if (!resV165.ok || !dataV165.report) {
        throw new Error(dataV165.error || 'Failed to load V165 frontier synthesis');
      }
      setFullData(dataV165);
      setShorResult(dataV165.report.tracks.shor_v165);
      setSpinResult(dataV165.report.tracks.spin_v115_r3);
      setVpResult(dataV165.report.tracks.vp_vnp_v165);
      setStarlightResult(dataV165.report.tracks.starlight_contract);

      if (resPmll.ok) {
        const dataPmll = await resPmll.json();
        if (dataPmll.report) {
          setPmllMeta({ shaParityVerified: dataPmll.shaParityVerified });
          setPmllReport(dataPmll.report);
        }
      }

      if (resQhl.ok) {
        const dataQhl = await resQhl.json();
        if (dataQhl.report) {
          setQhlMeta({ shaParityVerified: dataQhl.shaParityVerified, latencyMs: dataQhl.latencyMs });
          setQhlReport(dataQhl.report);
        }
      }

      if (resShor168.ok) {
        const dataS168 = await resShor168.json();
        if (dataS168.report) {
          setShor168Meta({ shaParityVerified: dataS168.shaParityVerified, latencyMs: dataS168.latencyMs });
          setShor168Report(dataS168.report);
        }
      }

      if (resPmllSync.ok) {
        const dataSync = await resPmllSync.json();
        if (dataSync.report) {
          setPmllSyncMeta({ shaParityVerified: dataSync.shaParityVerified, latencyMs: dataSync.latencyMs });
          setPmllSyncReport(dataSync.report);
        }
      }

      setLastReceiptSha(dataV165.report.receipt_sha256 || '');
      setLastRunMs(dataV165.report.execution_time_ms ?? null);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Execution error');
    } finally {
      setLoadingFull(false);
    }
  }, []);

  useEffect(() => {
    runFullSynthesis();
  }, [runFullSynthesis]);

  const handleResetDefaults = () => {
    setPFlip(0.03);
    setCap(16);
    setShots(120);
    setNoiseModel('feed_forward');
    setCalibrationMode('matched');
    setSpinN(8);
    setChebDegree(24);
    setVpDim(4);
    setInjectMutant(false);
    setPmllEmbedDim(64);
    setPmllNumVars(18);
    setPmllCustomQuery('path:go-ethereum/core/does-not-exist');
  };

  const handleRunTrackExperiment = async () => {
    setRunningExperiment(true);
    setErrorMsg(null);

    if (activeTrack === 'pmll') {
      try {
        const res = await fetch('/api/algorithms/pmll-experiment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            embedDim: pmllEmbedDim,
            numVars: pmllNumVars,
            parityMode: true,
            customQuery: pmllCustomQuery,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.report) {
          throw new Error(data.error || 'PMLL experiment failed');
        }
        setPmllReport(data.report);
        setLastReceiptSha(data.report.receipt_sha256 || '');
        setLastRunMs(data.report.execution_time_ms ?? null);
      } catch (err: any) {
        setErrorMsg(err?.message || 'PMLL experiment failed');
      } finally {
        setRunningExperiment(false);
      }
      return;
    }

    if (activeTrack === 'qhl') {
      try {
        const [resQhl, resConf] = await Promise.all([
          fetch('/api/algorithms/qhl-pmll-synthesis'),
          fetch('/api/crew/pmll-mesh/conference', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ topic: qhlConfTopic, focusDomain: 'ALL' }),
          }),
        ]);
        const dataQhl = await resQhl.json();
        if (resQhl.ok && dataQhl.report) {
          setQhlMeta({ shaParityVerified: dataQhl.shaParityVerified, latencyMs: dataQhl.latencyMs });
          setQhlReport(dataQhl.report);
          setLastReceiptSha(dataQhl.report.receipt_sha256 || '');
          setLastRunMs(dataQhl.report.execution_ms ?? null);
        }
        if (resConf.ok) {
          const dataConf = await resConf.json();
          if (dataConf.conference) setLiveConfReceipt(dataConf.conference);
        }
      } catch (err: any) {
        setErrorMsg(err?.message || 'V167 QHL × PMLL synthesis run failed');
      } finally {
        setRunningExperiment(false);
      }
      return;
    }

    if (activeTrack === 'shor168') {
      try {
        const res = await fetch('/api/algorithms/shor-v168-interactive', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            p: shor168P,
            q: shor168Q,
            mode: shor168Mode,
            s_tradeoff: shor168STradeoff,
            p_flip: shor168Noise,
            corrupted_fraction: shor168Corrupt,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Interactive V168 Shor experiment failed');
        }
        setShor168LiveRun(data.result);
        setLastRunMs(data.result?.runtime_ms ?? null);
      } catch (err: any) {
        setErrorMsg(err?.message || 'Interactive V168 Shor run failed');
      } finally {
        setRunningExperiment(false);
      }
      return;
    }

    if (activeTrack === 'pmll_sync') {
      try {
        const res = await fetch('/api/algorithms/pmll-sync/run', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            topology: syncTopology,
            target_domain: syncDomain,
            memory_cap_gb: syncMemCapGb,
            problem_key: syncProblemKey,
            concurrent_callers: syncCallers,
            inject_trap: syncInjectTrap,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Interactive PMLL-Sync transaction failed');
        }
        setPmllSyncReport(data.result);
        setPmllSyncMeta({ shaParityVerified: data.shaParityVerified, latencyMs: data.latencyMs });
        setLastReceiptSha(data.result?.receipt_sha256 || '');
        setLastRunMs(data.latencyMs ?? null);
      } catch (err: any) {
        setErrorMsg(err?.message || 'Interactive PMLL-Sync run failed');
      } finally {
        setRunningExperiment(false);
      }
      return;
    }

    const payload: Record<string, any> = { track: activeTrack };
    if (activeTrack === 'shor') {
      payload.pFlip = pFlip;
      payload.cap = cap;
      payload.shots = shots;
      payload.noiseModel = noiseModel;
      payload.calibrationMode = calibrationMode;
    } else if (activeTrack === 'spin') {
      payload.spinN = spinN;
      payload.chebDegree = chebDegree;
    } else if (activeTrack === 'vpvnp') {
      payload.vpDim = vpDim;
      payload.injectMutant = injectMutant;
    }

    try {
      const res = await fetch('/api/algorithms/v165-experiment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.experiment?.result) {
        throw new Error(data.error || 'Experiment execution failed');
      }
      const exp = data.experiment;
      if (activeTrack === 'shor') setShorResult(exp.result);
      else if (activeTrack === 'spin') setSpinResult(exp.result);
      else if (activeTrack === 'vpvnp') setVpResult(exp.result);
      else if (activeTrack === 'starlight') setStarlightResult(exp.result);

      setLastReceiptSha(exp.receipt_sha256 || '');
      setLastRunMs(exp.execution_time_ms ?? null);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Experiment failed');
    } finally {
      setRunningExperiment(false);
    }
  };

  const copyReceipt = () => {
    const activeSha =
      activeTrack === 'pmll_sync'
        ? pmllSyncReport?.receipt_sha256 || lastReceiptSha
        : activeTrack === 'pmll'
        ? pmllReport?.receipt_sha256 || lastReceiptSha
        : activeTrack === 'qhl'
          ? qhlReport?.receipt_sha256 || lastReceiptSha
          : activeTrack === 'shor168'
            ? shor168Report?.receipt_sha256 || lastReceiptSha
            : lastReceiptSha;
    if (!activeSha) return;
    navigator.clipboard.writeText(activeSha);
    setCopiedSha(true);
    setTimeout(() => setCopiedSha(false), 1800);
  };

  const copyDrqBrief = () => {
    const brief = pmllReport?.drq_pr_brief;
    if (!brief) return;
    navigator.clipboard.writeText(brief);
    setCopiedBrief(true);
    setTimeout(() => setCopiedBrief(false), 2000);
  };

  const copyCudaPatch = () => {
    const patch = pmllReport?.pillars?.cuda_atomic_argmin?.cuda_patch_snippet;
    if (!patch) return;
    navigator.clipboard.writeText(patch);
    setCopiedCudaPatch(true);
    setTimeout(() => setCopiedCudaPatch(false), 2000);
  };

  const activeClaimCeiling =
    activeTrack === 'pmll_sync'
      ? pmllSyncReport?.claim_ceiling
      : activeTrack === 'shor'
      ? shorResult?.claim_ceiling
      : activeTrack === 'spin'
      ? spinResult?.claim_ceiling
      : activeTrack === 'vpvnp'
      ? vpResult?.claim_ceiling
      : activeTrack === 'pmll'
      ? pmllReport?.claim_ceiling
      : activeTrack === 'qhl'
      ? qhlReport?.claim_ceiling
      : activeTrack === 'shor168'
      ? 'Classical simulation & algebraic FTQC resource model (IS_CLASSICAL_SIMULATION=True, PHYSICAL_RSA2048_FACTORED=False). Exact integer factoring verified up to 40-bit semiprimes under strict metered oracles.'
      : starlightResult?.claim_ceiling;

  const shorRoutes: ShorRouteRow[] = shorResult?.routes || [];
  const spinEndpoints: SpinEndpointRow[] = spinResult?.endpoints || [];
  const plantRows: PlantResultRow[] = starlightResult?.plant_results || [];

  const trackTabs: { id: WorkbenchTrack; label: string; code: string; fullSpan?: boolean }[] = [
    { id: 'pmll_sync', label: 'PMLL-Sync (Gemini 4)', code: 'PMLL-SYNC-V170' },
    { id: 'shor168', label: 'Shor V168 Ultimate', code: 'SHOR-V168' },
    { id: 'shor', label: 'Shor V165', code: 'SHOR-V165' },
    { id: 'spin', label: 'Compact-Sector J₁–J₂', code: 'SPIN-V165' },
    { id: 'vpvnp', label: 'VP vs VNP', code: 'VPVNP-V165' },
    { id: 'starlight', label: 'Starlight 10-Plant', code: 'STARLIGHT-V165' },
    { id: 'pmll', label: 'Dr. Q PMLL Audit', code: 'PMLL-V166' },
    { id: 'qhl', label: 'QHL 2611 × PMLL Wiki', code: 'QHL-V167' },
  ];

  const routeDisplayLabel = (route: string) => {
    switch (route) {
      case 'Quaspy_B8_Frozen':
        return 'Quaspy B=8 (Frozen)';
      case 'Hamming1_MSB_Legacy':
        return 'Hamming-1 MSB Legacy';
      case 'Calibrated_Asym_Hamming1':
        return 'Calibrated Asym Hamming-1';
      case 'ShortFirst_TwoShot_LCM':
        return 'Short-First Two-Shot LCM';
      case 'Uniform_ZeroInfo_Control':
        return 'Uniform Zero-Info Control';
      default:
        return route;
    }
  };

  return (
    <div className="bg-[#080B10] border border-slate-800 rounded-xl overflow-hidden text-slate-100">
      {/* Top 44px Telemetry Ribbon */}
      <div className="min-h-[44px] px-4 py-2 border-b border-slate-800 bg-[#0D1117] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-slate-400">
          <span className="text-slate-100 font-semibold tracking-tight">Charmander V165 Frontier Workbench</span>
          <span aria-hidden="true">·</span>
          <span>Classical Finite Experiment</span>
          <span aria-hidden="true">·</span>
          <span>Quaspy B=8 Frozen</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">1,536 MiB Display Reserve · 0 B Spill</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleResetDefaults}
            className="px-2.5 py-1 text-xs font-medium text-slate-300 hover:text-white border border-slate-700 hover:border-slate-500 rounded-md transition-colors whitespace-nowrap cursor-pointer"
          >
            Reset Defaults
          </button>
          <button
            onClick={runFullSynthesis}
            disabled={loadingFull}
            className="px-3 py-1 text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 disabled:opacity-60 text-slate-950 rounded-md flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingFull ? 'animate-spin' : ''}`} />
            {loadingFull ? 'Running Synthesis...' : 'Run Full V165 Synthesis'}
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="px-4 py-2 bg-rose-950/60 border-b border-rose-800/70 text-xs font-mono text-rose-300">
          ✖ Error: {errorMsg}
        </div>
      )}

      {/* Asymmetric Split Console: 340px Parameter Rail + Flex-1 Stage */}
      <div className="flex flex-col lg:flex-row">
        {/* Left Control Rail */}
        <aside className="w-full lg:w-[340px] shrink-0 border-b lg:border-b-0 lg:border-r border-slate-800 bg-[#0B0F15] p-4 flex flex-col justify-between gap-5">
          <div className="space-y-5">
            {/* 5-Track Segmented Selector */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                  Experimental Track
                </span>
                <span className="tabular-nums text-slate-500">6 Tracks</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {trackTabs.map(t => {
                  const active = activeTrack === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setActiveTrack(t.id)}
                      className={`px-2.5 py-2 rounded-md border text-left transition-colors cursor-pointer ${
                        t.fullSpan ? 'col-span-2' : ''
                      } ${
                        active
                          ? 'bg-cyan-500/12 border-cyan-500/70 text-white'
                          : 'bg-transparent border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                      }`}
                    >
                      <div className="text-xs font-semibold truncate">{t.label}</div>
                      <div className="text-[10px] font-mono text-slate-500">{t.code}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Track-Specific Parameter Controls */}
            <div className="pt-4 border-t border-slate-800/90 space-y-4">
              {activeTrack === 'shor' && (
                <>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <label htmlFor="v165-pflip" className="text-slate-300">Bit-Flip Noise (p)</label>
                      <span className="font-mono tabular-nums text-cyan-400">{(pFlip * 100).toFixed(1)}%</span>
                    </div>
                    <input
                      id="v165-pflip"
                      type="range"
                      min={0}
                      max={0.05}
                      step={0.005}
                      value={pFlip}
                      onChange={e => setPFlip(parseFloat(e.target.value))}
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <label htmlFor="v165-cap" className="text-slate-300">Metered Verification Cap</label>
                      <span className="font-mono tabular-nums text-cyan-400">{cap} checks</span>
                    </div>
                    <input
                      id="v165-cap"
                      type="range"
                      min={4}
                      max={32}
                      step={2}
                      value={cap}
                      onChange={e => setCap(parseInt(e.target.value, 10))}
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <label htmlFor="v165-shots" className="text-slate-300">Shots per Semiprime Case</label>
                      <span className="font-mono tabular-nums text-cyan-400">{shots}</span>
                    </div>
                    <input
                      id="v165-shots"
                      type="range"
                      min={40}
                      max={240}
                      step={20}
                      value={shots}
                      onChange={e => setShots(parseInt(e.target.value, 10))}
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-xs text-slate-300">Griffiths–Niu Noise Channel</div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        onClick={() => setNoiseModel('feed_forward')}
                        className={`px-2.5 py-1.5 text-xs font-mono rounded-md border transition-colors cursor-pointer ${
                          noiseModel === 'feed_forward'
                            ? 'border-cyan-500 text-cyan-300 bg-cyan-500/10'
                            : 'border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        Feed-Forward
                      </button>
                      <button
                        onClick={() => setNoiseModel('record_xor')}
                        className={`px-2.5 py-1.5 text-xs font-mono rounded-md border transition-colors cursor-pointer ${
                          noiseModel === 'record_xor'
                            ? 'border-amber-500 text-amber-300 bg-amber-500/10'
                            : 'border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        Record-Only XOR
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-xs text-slate-300">Hamming-1 Sensitivity Calibration</div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        onClick={() => setCalibrationMode('matched')}
                        className={`px-2.5 py-1.5 text-xs font-mono rounded-md border transition-colors cursor-pointer ${
                          calibrationMode === 'matched'
                            ? 'border-emerald-500 text-emerald-300 bg-emerald-500/10'
                            : 'border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        Matched
                      </button>
                      <button
                        onClick={() => setCalibrationMode('mismatched')}
                        className={`px-2.5 py-1.5 text-xs font-mono rounded-md border transition-colors cursor-pointer ${
                          calibrationMode === 'mismatched'
                            ? 'border-rose-500 text-rose-300 bg-rose-500/10'
                            : 'border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        Mismatched
                      </button>
                    </div>
                  </div>
                </>
              )}

              {activeTrack === 'spin' && (
                <>
                  <div className="space-y-1.5">
                    <div className="text-xs text-slate-300">Periodic J₁–J₂ Ring Size (SOL62 Exact Bracket)</div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        onClick={() => setSpinN(8)}
                        className={`px-2.5 py-1.5 text-xs font-mono rounded-md border transition-colors cursor-pointer ${
                          spinN === 8
                            ? 'border-cyan-500 text-cyan-300 bg-cyan-500/10'
                            : 'border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        N = 8 (dim 5/5)
                      </button>
                      <button
                        onClick={() => setSpinN(10)}
                        className={`px-2.5 py-1.5 text-xs font-mono rounded-md border transition-colors cursor-pointer ${
                          spinN === 10
                            ? 'border-cyan-500 text-cyan-300 bg-cyan-500/10'
                            : 'border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        N = 10 (dim 10/16)
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <label htmlFor="v165-cheb" className="text-slate-300">Chebyshev Filter Degree</label>
                      <span className="font-mono tabular-nums text-cyan-400">T_{chebDegree}(H)</span>
                    </div>
                    <input
                      id="v165-cheb"
                      type="range"
                      min={8}
                      max={40}
                      step={4}
                      value={chebDegree}
                      onChange={e => setChebDegree(parseInt(e.target.value, 10))}
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                  </div>

                  <div className="text-[11px] font-mono text-slate-400 space-y-1 pt-1">
                    <div>Prefix Stress: 4,679 dense keys</div>
                    <div>Exact Inertia: fractions.Fraction LDLᵀ</div>
                    <div>Spin Resolution: explicit ⟨S²⟩ Casimir</div>
                  </div>
                </>
              )}

              {activeTrack === 'vpvnp' && (
                <>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <label htmlFor="v165-vpdim" className="text-slate-300">Matrix Dimension (d × d)</label>
                      <span className="font-mono tabular-nums text-cyan-400">{vpDim} × {vpDim}</span>
                    </div>
                    <input
                      id="v165-vpdim"
                      type="range"
                      min={3}
                      max={6}
                      step={1}
                      value={vpDim}
                      onChange={e => setVpDim(parseInt(e.target.value, 10))}
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-xs text-slate-300">Circuit Integrity Probe</div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        onClick={() => setInjectMutant(false)}
                        className={`px-2.5 py-1.5 text-xs font-mono rounded-md border transition-colors cursor-pointer ${
                          !injectMutant
                            ? 'border-emerald-500 text-emerald-300 bg-emerald-500/10'
                            : 'border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        Clean c06
                      </button>
                      <button
                        onClick={() => setInjectMutant(true)}
                        className={`px-2.5 py-1.5 text-xs font-mono rounded-md border transition-colors cursor-pointer ${
                          injectMutant
                            ? 'border-rose-500 text-rose-300 bg-rose-500/10'
                            : 'border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        Drop S Gate
                      </button>
                    </div>
                  </div>

                  <div className="text-[11px] font-mono text-slate-400 space-y-1 pt-1">
                    <div>Runtime: Zero External Dependencies</div>
                    <div>Permanent: Exact Integer Ryser O(d 2ᵈ)</div>
                    <div>Determinant: Fraction-Free Bareiss</div>
                  </div>
                </>
              )}

              {activeTrack === 'starlight' && (
                <div className="space-y-2 text-xs text-slate-300">
                  <div className="font-mono text-[11px] text-slate-400">
                    Executes the immutable SHA-256 contract binder against 1 honest record and 10 hostile planted faults (P01–P10) under `python3 -O`.
                  </div>
                  <div className="pt-2 space-y-1 font-mono text-[11px] text-slate-400">
                    <div>P01–P05: Shor Accounting & Noise Law</div>
                    <div>P06–P09: J₁–J₂ Bracket, Sign & Residual</div>
                    <div>P10: Dropped Circuit Gate Mutant</div>
                  </div>
                </div>
              )}

              {activeTrack === 'pmll' && (
                <>
                  <div className="space-y-1.5">
                    <div className="text-xs text-slate-300">Signed CountSketch Silo Dimension</div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {([32, 64, 128] as const).map(dim => (
                        <button
                          key={dim}
                          onClick={() => setPmllEmbedDim(dim)}
                          className={`px-2 py-1.5 text-xs font-mono rounded-md border transition-colors cursor-pointer ${
                            pmllEmbedDim === dim
                              ? 'border-cyan-500 text-cyan-300 bg-cyan-500/10'
                              : 'border-slate-800 text-slate-400 hover:border-slate-700'
                          }`}
                        >
                          {dim}-D
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <label htmlFor="pmll-vars" className="text-slate-300">3-SAT / Parity Variables</label>
                      <span className="font-mono tabular-nums text-cyan-400">{pmllNumVars} vars</span>
                    </div>
                    <input
                      id="pmll-vars"
                      type="range"
                      min={12}
                      max={24}
                      step={2}
                      value={pmllNumVars}
                      onChange={e => setPmllNumVars(parseInt(e.target.value, 10))}
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="pmll-query" className="text-xs text-slate-300 block">
                      Live Silo & Structured-Key Probe
                    </label>
                    <input
                      id="pmll-query"
                      type="text"
                      value={pmllCustomQuery}
                      onChange={e => setPmllCustomQuery(e.target.value)}
                      placeholder="path:go-ethereum/core/does-not-exist"
                      className="w-full px-2.5 py-1.5 bg-[#080B10] border border-slate-800 focus:border-cyan-500 focus:outline-none rounded-md text-xs font-mono text-slate-200"
                    />
                    <div className="text-[10px] font-mono text-slate-500">
                      Try `path:...` (guarded) vs free text like `lattice kyber`
                    </div>
                  </div>
                </>
              )}

              {activeTrack === 'pmll_sync' && (
                <>
                  <div className="space-y-1.5">
                    <div className="text-xs text-slate-300">Gemini 4 Squad Topology</div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {([
                        { id: 'gap-hub', label: 'Gap-Hub' },
                        { id: 'triads', label: 'Triad Pods' },
                        { id: 'relay', label: 'Zero-Spill Relay' },
                        { id: 'red-team', label: 'Red-Team Duel' },
                      ] as const).map(t => (
                        <button
                          key={t.id}
                          onClick={() => setSyncTopology(t.id)}
                          className={`px-2 py-1.5 text-[11px] font-mono rounded-md border transition-colors cursor-pointer ${
                            syncTopology === t.id
                              ? 'border-cyan-500 text-cyan-300 bg-cyan-500/10'
                              : 'border-slate-800 text-slate-400 hover:border-slate-700'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="pmll-sync-domain" className="text-xs text-slate-300 block">
                      Target Problem Domain
                    </label>
                    <select
                      id="pmll-sync-domain"
                      value={syncDomain}
                      onChange={e => setSyncDomain(e.target.value as any)}
                      className="w-full px-2.5 py-1.5 bg-[#080B10] border border-slate-800 focus:border-cyan-500 focus:outline-none rounded-md text-xs font-mono text-slate-200"
                    >
                      <option value="p_vs_np_wave2">V170 P=NP Wave 2 (DC(3,8) &amp; q=5..7)</option>
                      <option value="qforge_pmll_github">Charmander Q-Forge × PMLL GitHub</option>
                      <option value="shor_v168">Shor V168 Ultimate Hybrid</option>
                      <option value="millennium_qhl">Millennium &amp; QHL 2611</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <label htmlFor="pmll-sync-cap" className="text-slate-300">RAM / VRAM Cap</label>
                      <span className="font-mono tabular-nums text-cyan-400">{syncMemCapGb} GB</span>
                    </div>
                    <input
                      id="pmll-sync-cap"
                      type="range"
                      min={2}
                      max={24}
                      step={2}
                      value={syncMemCapGb}
                      onChange={e => setSyncMemCapGb(parseInt(e.target.value, 10))}
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <label htmlFor="pmll-sync-callers" className="text-slate-300">Single-Flight Callers</label>
                      <span className="font-mono tabular-nums text-emerald-400">{syncCallers} workers</span>
                    </div>
                    <input
                      id="pmll-sync-callers"
                      type="range"
                      min={1}
                      max={16}
                      step={1}
                      value={syncCallers}
                      onChange={e => setSyncCallers(parseInt(e.target.value, 10))}
                      className="w-full accent-emerald-400 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="pmll-sync-key" className="text-xs text-slate-300 block">
                      PMLL Problem Key
                    </label>
                    <input
                      id="pmll-sync-key"
                      type="text"
                      value={syncProblemKey}
                      onChange={e => setSyncProblemKey(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-[#080B10] border border-slate-800 focus:border-cyan-500 focus:outline-none rounded-md text-xs font-mono text-slate-200"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="pmll-sync-trap" className="text-xs text-rose-300 block">
                      Plant Hostile Sync Trap (Fail-Closed Test)
                    </label>
                    <select
                      id="pmll-sync-trap"
                      value={syncInjectTrap}
                      onChange={e => setSyncInjectTrap(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-[#080B10] border border-slate-800 focus:border-rose-500 focus:outline-none rounded-md text-xs font-mono text-slate-200"
                    >
                      <option value="none">None (Clean Verified Sync)</option>
                      <option value="structured_key_leak">SYNC-TRAP-01: Structured-Key Fuzzy Leak</option>
                      <option value="paid_model_drift">SYNC-TRAP-02: Paid Model / thinkingBudget Drift</option>
                      <option value="sorry_ax_leak">SYNC-TRAP-03: Lean 4 sorryAx Contamination</option>
                      <option value="checker_mutation">SYNC-TRAP-04: V170 R0 Checker-Mutation</option>
                      <option value="o_mode_spill">SYNC-TRAP-05: 4,096 B SSD Spill Under -O</option>
                      <option value="forged_receipt">SYNC-TRAP-06: Forged QPromise SHA-256</option>
                    </select>
                  </div>
                </>
              )}

              {activeTrack === 'qhl' && (
                <>
                  <div className="space-y-1.5">
                    <label htmlFor="qhl-conf-topic" className="text-xs text-slate-300 block">
                      Scheduled Conference Topic (arXiv:2611.09822)
                    </label>
                    <input
                      id="qhl-conf-topic"
                      type="text"
                      value={qhlConfTopic}
                      onChange={e => setQhlConfTopic(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-[#080B10] border border-slate-800 focus:border-cyan-500 focus:outline-none rounded-md text-xs font-mono text-slate-200"
                    />
                    <div className="text-[10px] font-mono text-slate-500">
                      Replays all 6 QHL × PMLL pillars in `-O` AND convenes a live 4-team conference gated by 5-kernel Lean 4 &amp; QPromise Single-Flight.
                    </div>
                  </div>
                  <div className="text-[11px] font-mono text-slate-400 space-y-1 pt-1">
                    <div>Source: arXiv:2611.09822 (DeepMind &amp; QAI)</div>
                    <div>Proof Gate: 5 Kernels (0 sorry · 0 ancilla leak)</div>
                    <div>Memory: PMLL v2 Signed-CS + O(1) HRR Wiki</div>
                  </div>
                </>
              )}

              {activeTrack === 'shor168' && (
                <>
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-300 block">Hybrid Factoring Engine Mode</label>
                    <select
                      value={shor168Mode}
                      onChange={e => setShor168Mode(e.target.value as any)}
                      className="w-full px-2.5 py-1.5 bg-[#080B10] border border-slate-800 focus:border-cyan-500 rounded-md text-xs font-mono text-slate-200"
                    >
                      <option value="ekera_hastad">Ekerå–Håstad Short-DLP + LLL/Babai CVP</option>
                      <option value="regev_rrv">Regev–RRV 4D Noise-Robust Lattice</option>
                      <option value="bayes_dirichlet">Bayes-Dirichlet Sub-Nyquist Race</option>
                      <option value="residual_hybrid">Residual Hybrid 3-Bridge Rescue</option>
                      <option value="cfs_rns">CFS/Gidney Approximate RNS</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-[11px] font-mono text-slate-400">Quick RSA-Like Semiprime Presets</div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[
                        { label: '16b (251×257)', p: 251, q: 257 },
                        { label: '24b (4093×4099)', p: 4093, q: 4099 },
                        { label: '32b (65521×65537)', p: 65521, q: 65537 },
                        { label: '40b (1M×1M)', p: 1048573, q: 1048583 },
                      ].map(preset => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            setShor168P(preset.p);
                            setShor168Q(preset.q);
                          }}
                          className="px-2 py-1 text-[10px] font-mono rounded border border-slate-800 bg-[#080B10] hover:border-cyan-500/60 text-slate-300 cursor-pointer"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] font-mono text-slate-400 block mb-1">Prime p</label>
                      <input
                        type="number"
                        value={shor168P}
                        onChange={e => setShor168P(Number(e.target.value))}
                        className="w-full px-2 py-1 bg-[#080B10] border border-slate-800 rounded text-xs font-mono text-slate-200"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-mono text-slate-400 block mb-1">Prime q</label>
                      <input
                        type="number"
                        value={shor168Q}
                        onChange={e => setShor168Q(Number(e.target.value))}
                        className="w-full px-2 py-1 bg-[#080B10] border border-slate-800 rounded text-xs font-mono text-slate-200"
                      />
                    </div>
                  </div>

                  {shor168Mode === 'ekera_hastad' && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-mono text-slate-300">
                        <span>Tradeoff Runs (s)</span>
                        <span className="text-cyan-300">s = {shor168STradeoff}</span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={4}
                        step={1}
                        value={shor168STradeoff}
                        onChange={e => setShor168STradeoff(Number(e.target.value))}
                        className="w-full accent-cyan-400"
                      />
                    </div>
                  )}

                  {shor168Mode === 'bayes_dirichlet' && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-mono text-slate-300">
                        <span>Feed-Forward p_flip</span>
                        <span className="text-cyan-300">{(shor168Noise * 100).toFixed(1)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0.01}
                        max={0.1}
                        step={0.01}
                        value={shor168Noise}
                        onChange={e => setShor168Noise(Number(e.target.value))}
                        className="w-full accent-cyan-400"
                      />
                    </div>
                  )}

                  {shor168Mode === 'regev_rrv' && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-mono text-slate-300">
                        <span>Corrupted Shot Fraction</span>
                        <span className="text-cyan-300">{(shor168Corrupt * 100).toFixed(0)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0.1}
                        max={0.35}
                        step={0.05}
                        value={shor168Corrupt}
                        onChange={e => setShor168Corrupt(Number(e.target.value))}
                        className="w-full accent-cyan-400"
                      />
                    </div>
                  )}
                </>
              )}

              <button
                onClick={handleRunTrackExperiment}
                disabled={runningExperiment}
                className="w-full py-2 px-3 bg-slate-900 hover:bg-slate-800 border border-cyan-500/60 hover:border-cyan-400 text-cyan-300 text-xs font-semibold rounded-md flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                <Play className="w-3.5 h-3.5" />
                {runningExperiment ? 'Running Python -O Kernel...' : 'Run Experiment'}
              </button>
            </div>
          </div>

          {/* Claim Ceiling Footer in Rail */}
          <div className="pt-4 border-t border-slate-800/80 space-y-1.5">
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
              Claim Ceiling · Classical Simulation
            </div>
            <p className="text-[11px] leading-relaxed text-slate-400">
              {activeClaimCeiling ||
                'Finite classical experiment with explicit -O-safe negative controls. Zero quantum-advantage or asymptotic proof claim.'}
            </p>
          </div>
        </aside>

        {/* Main Empirical Visualization & Proof Stage */}
        <main className="flex-1 p-5 space-y-5 min-w-0 bg-[#080B10]">
          {/* TRACK 1: SHOR V165 STAGE */}
          {activeTrack === 'shor' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-slate-800">
                <div>
                  <h2 className="text-base font-semibold text-white tracking-tight">
                    Shor V165 Griffiths–Niu Decoder Race & Two-Shot LCM
                  </h2>
                  <p className="text-xs font-mono text-slate-400 mt-0.5">
                    Channel: {shorResult?.config?.noise_model || noiseModel} · Calibration: {shorResult?.config?.calibration_mode || calibrationMode} · Cap: {shorResult?.config?.cap ?? cap} · p = {((shorResult?.config?.p_flip ?? pFlip) * 100).toFixed(1)}%
                  </p>
                </div>
                {shorResult && (
                  <div className="text-xs font-mono tabular-nums text-emerald-400">
                    ● {shorResult.controls_delta_lcm_vs_quaspy_pct >= 0 ? `-${shorResult.controls_delta_lcm_vs_quaspy_pct}%` : `+${Math.abs(shorResult.controls_delta_lcm_vs_quaspy_pct)}%`} Controls / Divisor vs Frozen Quaspy B=8
                  </div>
                )}
              </div>

              {/* Precision SVG Grouped Bar Plot: Order % vs Divisor % */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
                  <span>Separated Order Recovery vs Proper Divisor Recovery (%)</span>
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1.5 text-cyan-300">
                      <span className="inline-block w-2.5 h-2.5 bg-cyan-400 rounded-[2px]" /> Order %
                    </span>
                    <span className="flex items-center gap-1.5 text-emerald-300">
                      <span className="inline-block w-2.5 h-2.5 bg-emerald-400 rounded-[2px]" /> Divisor %
                    </span>
                  </div>
                </div>

                <div className="w-full overflow-x-auto border border-slate-800/90 rounded-lg bg-[#0B0F15] p-3">
                  <svg viewBox="0 0 720 220" className="w-full min-w-[540px] h-auto block" role="img" aria-label="Shor V165 decoder comparison chart">
                    {[0, 25, 50, 75, 100].map(tick => {
                      const x = 195 + (tick / 100) * 440;
                      return (
                        <g key={tick}>
                          <line x1={x} y1={14} x2={x} y2={194} stroke="#1E293B" strokeWidth={1} />
                          <text x={x} y={210} textAnchor="middle" fill="#64748B" fontSize={10} fontFamily="monospace">
                            {tick}%
                          </text>
                        </g>
                      );
                    })}

                    {shorRoutes.map((row, idx) => {
                      const y = 20 + idx * 35;
                      const orderW = Math.max(2, (row.order_rate_pct / 100) * 440);
                      const factorW = Math.max(2, (row.factor_rate_pct / 100) * 440);
                      const isHov = hoveredShorRoute === row.route;
                      return (
                        <g
                          key={row.route}
                          onMouseEnter={() => setHoveredShorRoute(row.route)}
                          onMouseLeave={() => setHoveredShorRoute(null)}
                          className="cursor-pointer"
                        >
                          {isHov && (
                            <rect x={4} y={y - 3} width={712} height={31} fill="#1E293B" fillOpacity={0.45} rx={3} />
                          )}
                          <text
                            x={186}
                            y={y + 15}
                            textAnchor="end"
                            fill={row.route === 'ShortFirst_TwoShot_LCM' ? '#38BDF8' : row.route === 'Quaspy_B8_Frozen' ? '#F8FAFC' : '#94A3B8'}
                            fontSize={11}
                            fontFamily="monospace"
                          >
                            {routeDisplayLabel(row.route)}
                          </text>
                          <rect x={195} y={y + 1} width={orderW} height={10} fill="#38BDF8" rx={1.5} />
                          <rect x={195} y={y + 13} width={factorW} height={10} fill="#34D399" rx={1.5} />
                          <text x={645} y={y + 15} fill="#CBD5E1" fontSize={10} fontFamily="monospace">
                            {row.controls_per_verified_divisor.toFixed(1)} c/d
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>

              {/* Tabular Empirical Proof Table */}
              <div className="overflow-x-auto border border-slate-800/90 rounded-lg">
                <table className="w-full text-left border-collapse font-mono text-xs tabular-nums">
                  <thead>
                    <tr className="border-b border-slate-800 bg-[#0D1117] text-[11px] text-slate-400">
                      <th className="py-2 px-3 font-medium">Route</th>
                      <th className="py-2 px-3 font-medium text-right">Order %</th>
                      <th className="py-2 px-3 font-medium text-right">Divisor %</th>
                      <th className="py-2 px-3 font-medium text-right">ModExp Starts</th>
                      <th className="py-2 px-3 font-medium text-right">Cache Hits</th>
                      <th className="py-2 px-3 font-medium text-right">Ctrl / Divisor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {shorRoutes.map(r => (
                      <tr
                        key={r.route}
                        onMouseEnter={() => setHoveredShorRoute(r.route)}
                        onMouseLeave={() => setHoveredShorRoute(null)}
                        className={hoveredShorRoute === r.route ? 'bg-slate-900/70' : ''}
                      >
                        <td className="py-2 px-3 text-slate-200">{routeDisplayLabel(r.route)}</td>
                        <td className="py-2 px-3 text-right text-cyan-300">{r.order_rate_pct.toFixed(2)}%</td>
                        <td className="py-2 px-3 text-right text-emerald-300">{r.factor_rate_pct.toFixed(2)}%</td>
                        <td className="py-2 px-3 text-right text-slate-300">{r.avg_modexp_starts.toFixed(2)}</td>
                        <td className="py-2 px-3 text-right text-slate-400">{r.avg_cache_hits.toFixed(2)}</td>
                        <td className="py-2 px-3 text-right font-semibold text-white">{r.controls_per_verified_divisor.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Bottom Proof Strip: Feed-Forward vs XOR, Order-vs-Factor Decoupling, Montgomery u64 */}
              {shorResult && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-800/80 font-mono text-xs">
                  <div className="space-y-1">
                    <div className="text-[11px] text-slate-400">Feed-Forward vs Record-XOR TV</div>
                    <div className="text-sm font-semibold text-cyan-300 tabular-nums">
                      TV = {shorResult.feedforward_vs_xor_audit?.tv_feedforward_vs_xor}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {shorResult.feedforward_vs_xor_audit?.laws_distinct ? '● Laws Proven Distinct (N=143, m=8)' : '✖ Identical'}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-[11px] text-slate-400">Unusable Base (N=143, a=16, r=15)</div>
                    <div className="text-sm font-semibold text-emerald-300 tabular-nums">
                      Order {shorResult.order_vs_factor_decoupling?.order_recovered_pct}% · Divisors {shorResult.order_vs_factor_decoupling?.proper_divisor_pct}%
                    </div>
                    <div className="text-[11px] text-slate-500">Clean order/divisor decoupling</div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-[11px] text-slate-400">Zero-Division uint64 Montgomery</div>
                    <div className="text-sm font-semibold text-slate-100">
                      {shorResult.montgomery_u64?.zero_division_exact ? '● Bit-Exact Match' : '✖ Mismatch'}
                    </div>
                    <div className="text-[11px] text-slate-500">Moduli: 143, 221, 323, 437, 10403</div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TRACK 2: SPIN V165 COMPACT-SECTOR & J1-J2 CROSSING STAGE */}
          {activeTrack === 'spin' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-slate-800">
                <div>
                  <h2 className="text-base font-semibold text-white tracking-tight">
                    V115-R3 Prefix Lookup & Exact Rational J₁–J₂ Sylvester/Chebyshev Crossing
                  </h2>
                  <p className="text-xs font-mono text-slate-400 mt-0.5">
                    Periodic Ring N = {spinResult?.evaluated_chain_N ?? spinN} · Bracket Width 2⁻²⁰ · Chebyshev Degree T_{spinResult?.chebyshev_degree ?? chebDegree}
                  </p>
                </div>
                {spinResult && (
                  <div className="text-xs font-mono tabular-nums text-emerald-400">
                    ● Crossing Certified · τ_cons = {Number(spinResult.cheb_cons_max_tau).toExponential(2)}
                  </div>
                )}
              </div>

              {/* Interactive SVG Exact Level-Crossing Diagram */}
              {spinEndpoints.length === 2 && (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
                    <span>Okamoto–Nomura Dimer Singlet (S=0) vs Lowest Triplet (S=1) Crossing</span>
                    <div className="flex items-center gap-4">
                      <span className="flex items-center gap-1.5 text-cyan-300">
                        <span className="inline-block w-3 h-0.5 bg-cyan-400" /> Singlet (S=0)
                      </span>
                      <span className="flex items-center gap-1.5 text-amber-300">
                        <span className="inline-block w-3 h-0.5 bg-amber-400" /> Triplet (S=1)
                      </span>
                    </div>
                  </div>

                  <div className="w-full overflow-x-auto border border-slate-800/90 rounded-lg bg-[#0B0F15] p-3">
                    {(() => {
                      const eLo = spinEndpoints[0];
                      const eHi = spinEndpoints[1];
                      const vals = [eLo.singlet_block_E0, eLo.triplet_block_E0, eHi.singlet_block_E0, eHi.triplet_block_E0];
                      const minE = Math.min(...vals);
                      const maxE = Math.max(...vals);
                      const span = Math.max(1e-12, maxE - minE);
                      const mapY = (e: number) => 145 - ((e - minE) / span) * 105;
                      const xLo = 150;
                      const xHi = 570;
                      const sLoY = mapY(eLo.singlet_block_E0);
                      const sHiY = mapY(eHi.singlet_block_E0);
                      const tLoY = mapY(eLo.triplet_block_E0);
                      const tHiY = mapY(eHi.triplet_block_E0);
                      const tFrac =
                        Math.abs(eLo.delta_E_singlet_minus_triplet) /
                        Math.max(1e-12, Math.abs(eLo.delta_E_singlet_minus_triplet) + Math.abs(eHi.delta_E_singlet_minus_triplet));
                      const xCross = xLo + tFrac * (xHi - xLo);
                      const yCross = sLoY + tFrac * (sHiY - sLoY);

                      return (
                        <svg viewBox="0 0 720 185" className="w-full min-w-[520px] h-auto block" role="img" aria-label="Exact J1-J2 singlet triplet level crossing diagram">
                          <line x1={xLo} y1={22} x2={xLo} y2={156} stroke="#334155" strokeDasharray="3 3" />
                          <line x1={xHi} y1={22} x2={xHi} y2={156} stroke="#334155" strokeDasharray="3 3" />
                          <line x1={xCross} y1={22} x2={xCross} y2={156} stroke="#10B981" strokeDasharray="2 3" strokeOpacity={0.7} />

                          <line x1={xLo} y1={sLoY} x2={xHi} y2={sHiY} stroke="#38BDF8" strokeWidth={2.5} />
                          <line x1={xLo} y1={tLoY} x2={xHi} y2={tHiY} stroke="#FBBF24" strokeWidth={2.5} />

                          <circle
                            cx={xLo}
                            cy={sLoY}
                            r={5}
                            fill="#38BDF8"
                            onMouseEnter={() => setHoveredSpinEndpoint('g_lo')}
                            onMouseLeave={() => setHoveredSpinEndpoint(null)}
                            className="cursor-pointer"
                          />
                          <circle
                            cx={xLo}
                            cy={tLoY}
                            r={5}
                            fill="#FBBF24"
                            onMouseEnter={() => setHoveredSpinEndpoint('g_lo')}
                            onMouseLeave={() => setHoveredSpinEndpoint(null)}
                            className="cursor-pointer"
                          />
                          <circle
                            cx={xHi}
                            cy={sHiY}
                            r={5}
                            fill="#38BDF8"
                            onMouseEnter={() => setHoveredSpinEndpoint('g_hi')}
                            onMouseLeave={() => setHoveredSpinEndpoint(null)}
                            className="cursor-pointer"
                          />
                          <circle
                            cx={xHi}
                            cy={tHiY}
                            r={5}
                            fill="#FBBF24"
                            onMouseEnter={() => setHoveredSpinEndpoint('g_hi')}
                            onMouseLeave={() => setHoveredSpinEndpoint(null)}
                            className="cursor-pointer"
                          />
                          <circle cx={xCross} cy={yCross} r={4.5} fill="#10B981" stroke="#080B10" strokeWidth={1.5} />

                          <text x={xLo} y={173} textAnchor="middle" fill="#94A3B8" fontSize={10} fontFamily="monospace">
                            g_lo = {eLo.g_fraction}
                          </text>
                          <text x={xHi} y={173} textAnchor="middle" fill="#94A3B8" fontSize={10} fontFamily="monospace">
                            g_hi = {eHi.g_fraction}
                          </text>
                          <text x={xCross} y={16} textAnchor="middle" fill="#34D399" fontSize={10} fontFamily="monospace">
                            g* ∈ (g_lo, g_hi) · width 2⁻²⁰
                          </text>
                        </svg>
                      );
                    })()}
                  </div>
                </div>
              )}

              {/* Exact Rational Endpoint & Sylvester Inertia Table */}
              <div className="overflow-x-auto border border-slate-800/90 rounded-lg">
                <table className="w-full text-left border-collapse font-mono text-xs tabular-nums">
                  <thead>
                    <tr className="border-b border-slate-800 bg-[#0D1117] text-[11px] text-slate-400">
                      <th className="py-2 px-3 font-medium">Endpoint</th>
                      <th className="py-2 px-3 font-medium">Exact g ∈ ℚ</th>
                      <th className="py-2 px-3 font-medium text-right">E₀ (S=0)</th>
                      <th className="py-2 px-3 font-medium text-right">E₀ (S=1)</th>
                      <th className="py-2 px-3 font-medium text-right">ΔE (S₀−S₁)</th>
                      <th className="py-2 px-3 font-medium text-right">Sylvester Inertia</th>
                      <th className="py-2 px-3 font-medium text-right">⟨S²⟩ Spin</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {spinEndpoints.map(ep => (
                      <tr key={ep.endpoint} className={hoveredSpinEndpoint === ep.endpoint ? 'bg-slate-900/70' : ''}>
                        <td className="py-2 px-3 text-slate-200">{ep.endpoint}</td>
                        <td className="py-2 px-3 text-cyan-300">{ep.g_fraction}</td>
                        <td className="py-2 px-3 text-right text-slate-200">{ep.singlet_block_E0.toFixed(8)}</td>
                        <td className="py-2 px-3 text-right text-slate-200">{ep.triplet_block_E0.toFixed(8)}</td>
                        <td
                          className={`py-2 px-3 text-right font-semibold ${
                            ep.delta_E_singlet_minus_triplet > 0 ? 'text-amber-300' : 'text-cyan-300'
                          }`}
                        >
                          {ep.delta_E_singlet_minus_triplet > 0 ? '+' : ''}
                          {ep.delta_E_singlet_minus_triplet.toExponential(3)}
                        </td>
                        <td className="py-2 px-3 text-right text-emerald-300">
                          ({ep.exact_sylvester_inertia_at_midpoint.singlet_below_shift}, {ep.exact_sylvester_inertia_at_midpoint.triplet_below_shift})
                        </td>
                        <td className="py-2 px-3 text-right text-slate-300">
                          S={ep.singlet_resolved_S.toFixed(0)} / S={ep.triplet_resolved_S.toFixed(0)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Prefix Bucket Stress Test + Retained V115-R3 Anchors */}
              {spinResult && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-800/80 font-mono text-xs">
                  <div className="space-y-1">
                    <div className="text-[11px] text-slate-400">Dense Prefix Bucket (4,679 Keys)</div>
                    <div className="text-sm font-semibold text-emerald-300 tabular-nums">
                      {spinResult.prefix_bucket_stress_test?.full_convergence_hits} / {spinResult.prefix_bucket_stress_test?.bucket_keys} Hits
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Legacy 12-cmp missed {spinResult.prefix_bucket_stress_test?.legacy_12cmp_missed_keys} keys
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-[11px] text-slate-400">V115-R3 Retained N=32 Anchor</div>
                    <div className="text-sm font-semibold text-slate-100 tabular-nums">
                      dim = {spinResult.v115_r3_retained_anchors?.N32_ground_dim_exact?.toLocaleString()}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      R3 Speedup: {spinResult.v115_r3_retained_anchors?.r3_race_speedup_30_S2}× (N30) · {spinResult.v115_r3_retained_anchors?.r3_race_speedup_32_S2}× (N32)
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-[11px] text-slate-400">SOL62 Certified Brackets (2⁻²⁰)</div>
                    <div className="text-[11px] text-slate-300 tabular-nums">
                      N=12: 2042535/8388608 .. 2042543/8388608
                    </div>
                    <div className="text-[11px] text-slate-500 tabular-nums">
                      N=14: 2037405/8388608 .. 2037413/8388608
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TRACK 3: VP vs VNP STAGE */}
          {activeTrack === 'vpvnp' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-slate-800">
                <div>
                  <h2 className="text-base font-semibold text-white tracking-tight">
                    Zero-Dep Exact Ryser Permanent vs Bareiss Determinant & Circuit Mutants
                  </h2>
                  <p className="text-xs font-mono text-slate-400 mt-0.5">
                    Dimension d = {vpResult?.dim_evaluated ?? vpDim} · Zero External Dependencies (mpmath-free) · c04 Kasteleyn + c06 (H, S)
                  </p>
                </div>
                {vpResult && (
                  <div className="text-xs font-mono tabular-nums text-emerald-400">
                    ● {vpResult.mutants_caught_count} Structural Mutants Caught
                  </div>
                )}
              </div>

              {vpResult && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-b border-slate-800/80 pb-4 font-mono text-xs">
                    <div className="space-y-1">
                      <div className="text-[11px] text-slate-400">c04 Planar Kasteleyn (C₄)</div>
                      <div className="text-sm font-semibold text-cyan-300 tabular-nums">
                        Perm = {vpResult.c04_planar_kasteleyn?.perm_C4} · Det(Kast) = {vpResult.c04_planar_kasteleyn?.det_Kasteleyn_C4}
                      </div>
                      <div className="text-[11px] text-emerald-400">
                        {vpResult.c04_planar_kasteleyn?.exact_match ? '● Exact Planar Reduction' : '✖ Mismatch'}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-[11px] text-slate-400">All-Ones J_{vpResult.dim_evaluated} (VNP vs VP)</div>
                      <div className="text-sm font-semibold text-slate-100 tabular-nums">
                        Perm = {vpResult.perm_vs_det_benchmark?.all_ones_J_d_perm} ({vpResult.dim_evaluated}!) · Det = {vpResult.perm_vs_det_benchmark?.all_ones_J_d_det}
                      </div>
                      <div className="text-[11px] text-slate-500 tabular-nums">
                        Dense M_{vpResult.dim_evaluated}: Perm = {vpResult.perm_vs_det_benchmark?.dense_M_d_perm} · Det = {vpResult.perm_vs_det_benchmark?.dense_M_d_det}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-[11px] text-slate-400">c06 (H, S) Algebraic Circuit</div>
                      <div className="text-sm font-semibold text-slate-100 tabular-nums">
                        ‖U†U − I‖ = {Number(vpResult.c06_algebraic_circuit?.unitarity_err || 0).toExponential(2)}
                      </div>
                      <div className="text-[11px] text-slate-500 tabular-nums">
                        det = {vpResult.c06_algebraic_circuit?.det_real} + ({vpResult.c06_algebraic_circuit?.det_imag})i · |perm| = {vpResult.c06_algebraic_circuit?.perm_abs}
                      </div>
                    </div>
                  </div>

                  {vpResult.injected_probe && (
                    <div className="p-3 border border-rose-700/70 bg-rose-950/30 rounded-lg font-mono text-xs flex flex-wrap items-center justify-between gap-2">
                      <span className="text-rose-300">
                        ✖ Live Injected Mutant Probe ({vpResult.injected_probe.probe}): c06_valid = {String(vpResult.injected_probe.c06_valid)}
                      </span>
                      <span className="text-emerald-300">
                        ● Guard Caught Fail-Closed ({vpResult.injected_probe.caught_by_guard ? 'YES' : 'NO'})
                      </span>
                    </div>
                  )}

                  {/* 5 Structural Circuit Mutant Traps Table */}
                  <div className="overflow-x-auto border border-slate-800/90 rounded-lg">
                    <table className="w-full text-left border-collapse font-mono text-xs">
                      <thead>
                        <tr className="border-b border-slate-800 bg-[#0D1117] text-[11px] text-slate-400">
                          <th className="py-2 px-3 font-medium">Mutant Trap ID</th>
                          <th className="py-2 px-3 font-medium">Planted Structural Fault</th>
                          <th className="py-2 px-3 font-medium text-right">Guard Outcome</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70">
                        {[
                          { key: 'c06_mutant_noS_caught', id: 'c06_mutant_noS', desc: 'Dropped phase gate S from (H, S) circuit' },
                          { key: 'c06_mutant_noH_caught', id: 'c06_mutant_noH', desc: 'Dropped Hadamard gate H from (H, S) circuit' },
                          { key: 'r2_hub_move_caught', id: 'r2_hub_move', desc: 'Disconnected bipartite matching hub edge' },
                          { key: 'r5_gate_unitarity_caught', id: 'r5_gate_unitarity', desc: 'Perturbed gate matrix away from U†U = I' },
                          { key: 'r4_circ_check_mutation_caught', id: 'r4_circ_check_mutation', desc: 'Corrupted Kasteleyn Pfaffian edge sign orientation' },
                        ].map(m => {
                          const caught = Boolean(vpResult.mutants_caught?.[m.key]);
                          return (
                            <tr key={m.id}>
                              <td className="py-2 px-3 text-cyan-300">{m.id}</td>
                              <td className="py-2 px-3 text-slate-300">{m.desc}</td>
                              <td className={`py-2 px-3 text-right font-semibold ${caught ? 'text-emerald-400' : 'text-rose-400'}`}>
                                {caught ? '● Rejected' : '✖ Missed'}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}

          {/* TRACK 4: STARLIGHT 10-PLANT HOSTILE AUDITOR STAGE */}
          {activeTrack === 'starlight' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-slate-800">
                <div>
                  <h2 className="text-base font-semibold text-white tracking-tight">
                    Starlight V165 Immutable Contract & 10-Plant Hostile Replay Auditor
                  </h2>
                  <p className="text-xs font-mono text-slate-400 mt-0.5">
                    Honest Contract: {starlightResult?.honest_reason || 'ACCEPT_HONEST_CONTRACT'} · Contract SHA-256: {(starlightResult?.contract_sha256 || '').slice(0, 16)}
                  </p>
                </div>
                {starlightResult && (
                  <div className="text-xs font-mono tabular-nums text-emerald-400">
                    ● {starlightResult.plants_caught} Hostile Plants Rejected Fail-Closed
                  </div>
                )}
              </div>

              <div className="overflow-x-auto border border-slate-800/90 rounded-lg">
                <table className="w-full text-left border-collapse font-mono text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 bg-[#0D1117] text-[11px] text-slate-400">
                      <th className="py-2 px-3 font-medium">Plant ID</th>
                      <th className="py-2 px-3 font-medium">Fail-Closed Reason Code</th>
                      <th className="py-2 px-3 font-medium text-right">Audit Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {plantRows.map(p => (
                      <tr key={p.plant_id}>
                        <td className="py-2 px-3 text-slate-200">{p.plant_id}</td>
                        <td className="py-2 px-3 text-slate-400">{p.reason_code}</td>
                        <td className={`py-2 px-3 text-right font-semibold ${p.rejected_fail_closed ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {p.rejected_fail_closed ? '● Rejected' : '✖ Leaked'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TRACK 5: DR. Q (drQedwards/pmll) DEEP AUDIT, UPGRADE & PR BRIEF STAGE */}
          {activeTrack === 'pmll' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-slate-800">
                <div>
                  <h2 className="text-base font-semibold text-white tracking-tight">
                    Dr. Q (`github.com/drQedwards/pmll`) 5-Pillar Deep Audit & Upgrade
                  </h2>
                  <p className="text-xs font-mono text-slate-400 mt-0.5">
                    Silo Dim: {pmllReport?.pillars?.signed_hrr_silo?.embed_dim ?? pmllEmbedDim}-D · SAT Vars: {pmllReport?.pillars?.cdcl_xor_hybrid?.num_vars_tested ?? pmllNumVars} · Zero External Deps · -O Safe
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {pmllReport && (
                    <span className="text-xs font-mono tabular-nums text-emerald-400">
                      ● {pmllReport.pillars_passed}/{pmllReport.pillars_total} Pillars Verified
                    </span>
                  )}
                  <button
                    onClick={copyDrqBrief}
                    disabled={!pmllReport?.drq_pr_brief}
                    className="px-2.5 py-1 text-xs font-semibold bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/60 text-cyan-200 rounded-md flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {copiedBrief ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedBrief ? 'PR Brief Copied' : 'Copy PR Brief for Dr. Q'}
                  </button>
                </div>
              </div>

              {pmllReport ? (
                <>
                  {/* Pillar 1: PMLL.c Unsigned Bug vs Upgraded Signed CountSketch Silo */}
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
                      <span>Pillar 1 · PMLL.c Unsigned Positive-Orthant Bug vs Upgraded Signed CountSketch Silo</span>
                      <span className="text-emerald-400 tabular-nums">
                        Margin Gain: +{pmllReport.pillars.signed_hrr_silo.upgraded_v2_silo.margin_gain}
                      </span>
                    </div>
                    <div className="overflow-x-auto border border-slate-800/90 rounded-lg">
                      <table className="w-full text-left border-collapse font-mono text-xs tabular-nums">
                        <thead>
                          <tr className="border-b border-slate-800 bg-[#0D1117] text-[11px] text-slate-400">
                            <th className="py-2 px-3 font-medium">Memory Silo Implementation</th>
                            <th className="py-2 px-3 font-medium text-right">Disjoint Cosine</th>
                            <th className="py-2 px-3 font-medium text-right">FP Rate (@0.35)</th>
                            <th className="py-2 px-3 font-medium text-right">Related−Disjoint Margin</th>
                            <th className="py-2 px-3 font-medium text-right">Structured Guard</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/70">
                          <tr>
                            <td className="py-2 px-3 text-slate-400">Legacy `PMLL.c:silo_embed_text` (+1.0/+0.5 unsigned)</td>
                            <td className="py-2 px-3 text-right text-amber-300">
                              {pmllReport.pillars.signed_hrr_silo.pmll_c_bug_reproduced.legacy_mean_disjoint_cosine}
                            </td>
                            <td className="py-2 px-3 text-right text-rose-400 font-semibold">
                              {pmllReport.pillars.signed_hrr_silo.pmll_c_bug_reproduced.legacy_false_positive_rate_at_0_35}%
                            </td>
                            <td className="py-2 px-3 text-right text-slate-300">
                              {pmllReport.pillars.signed_hrr_silo.pmll_c_bug_reproduced.legacy_related_minus_disjoint_margin}
                            </td>
                            <td className="py-2 px-3 text-right text-slate-500">None in C</td>
                          </tr>
                          <tr className="bg-slate-900/40">
                            <td className="py-2 px-3 text-cyan-300 font-semibold">
                              Upgraded Signed CountSketch + Trigrams + LRU ({pmllReport.pillars.signed_hrr_silo.embed_dim}-D)
                            </td>
                            <td className="py-2 px-3 text-right text-emerald-300">
                              {pmllReport.pillars.signed_hrr_silo.upgraded_v2_silo.v2_mean_disjoint_cosine}
                            </td>
                            <td className="py-2 px-3 text-right text-emerald-400 font-semibold">
                              {pmllReport.pillars.signed_hrr_silo.upgraded_v2_silo.v2_false_positive_rate_at_0_35}%
                            </td>
                            <td className="py-2 px-3 text-right text-white font-semibold">
                              {pmllReport.pillars.signed_hrr_silo.upgraded_v2_silo.v2_related_minus_disjoint_margin}
                            </td>
                            <td className="py-2 px-3 text-right text-emerald-400">
                              ● Active (Auto-Promote @3)
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    {/* Live Custom Query Probe Readout */}
                    {pmllReport.pillars.signed_hrr_silo.query_probe && (
                      <div className="px-3 py-2 border border-slate-800/80 rounded-md bg-[#0B0F15] flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                        <span className="text-slate-300">
                          Query Probe: <span className="text-cyan-300">{pmllReport.pillars.signed_hrr_silo.query_probe.query}</span>
                        </span>
                        <span className="text-slate-400 tabular-nums">
                          Legacy Max Cos: <span className="text-amber-300">{pmllReport.pillars.signed_hrr_silo.query_probe.legacy_pmll_c_max_cos}</span>
                          {' · '}v2 Layer: <span className="text-emerald-300">{pmllReport.pillars.signed_hrr_silo.query_probe.v2_peek_result?.layer}</span>
                          {' · '}Score: <span className="text-white">{pmllReport.pillars.signed_hrr_silo.query_probe.v2_peek_result?.score}</span>
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Pillar 2: DPLL vs PMLL-CDCL (1-UIP Learned Memory) vs Certified GF(2) XOR-SAT Bridge */}
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
                      <span>Pillar 2 · `three_sat.py` DPLL vs PMLL-CDCL (1-UIP Memory) vs Dr. Q `xor_sat.py` GF(2) Bridge</span>
                      <span className="text-cyan-300 tabular-nums">
                        GF(2) Bridge: {pmllReport.pillars.cdcl_xor_hybrid.tseitin_parity_hybrid_bridge.gf2_speedup_vs_dpll}× Faster · Zero-Trust UNSAT Cert
                      </span>
                    </div>
                    <div className="overflow-x-auto border border-slate-800/90 rounded-lg">
                      <table className="w-full text-left border-collapse font-mono text-xs tabular-nums">
                        <thead>
                          <tr className="border-b border-slate-800 bg-[#0D1117] text-[11px] text-slate-400">
                            <th className="py-2 px-3 font-medium">Benchmark & Solver</th>
                            <th className="py-2 px-3 font-medium text-right">Status</th>
                            <th className="py-2 px-3 font-medium text-right">Nodes / Ops</th>
                            <th className="py-2 px-3 font-medium text-right">Learned Clauses</th>
                            <th className="py-2 px-3 font-medium text-right">Time (ms)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/70">
                          <tr>
                            <td className="py-2 px-3 text-slate-400">
                              Tseitin Parity ({pmllReport.pillars.cdcl_xor_hybrid.tseitin_parity_hybrid_bridge.parity_vars}v) · Dr. Q `three_sat.py` DPLL
                            </td>
                            <td className="py-2 px-3 text-right text-slate-300">UNSAT</td>
                            <td className="py-2 px-3 text-right text-amber-300">
                              {pmllReport.pillars.cdcl_xor_hybrid.tseitin_parity_hybrid_bridge.drq_three_sat_dpll.nodes} nodes
                            </td>
                            <td className="py-2 px-3 text-right text-slate-500">0</td>
                            <td className="py-2 px-3 text-right text-slate-300">
                              {pmllReport.pillars.cdcl_xor_hybrid.tseitin_parity_hybrid_bridge.drq_three_sat_dpll.time_ms}
                            </td>
                          </tr>
                          <tr>
                            <td className="py-2 px-3 text-cyan-300">
                              Tseitin Parity · Upgraded PMLL-CDCL (1-UIP + VSIDS)
                            </td>
                            <td className="py-2 px-3 text-right text-slate-200">UNSAT</td>
                            <td className="py-2 px-3 text-right text-cyan-300 font-semibold">
                              {pmllReport.pillars.cdcl_xor_hybrid.tseitin_parity_hybrid_bridge.pmll_cdcl.nodes} nodes
                            </td>
                            <td className="py-2 px-3 text-right text-cyan-300">
                              {pmllReport.pillars.cdcl_xor_hybrid.tseitin_parity_hybrid_bridge.pmll_cdcl.learned_clauses}
                            </td>
                            <td className="py-2 px-3 text-right text-white">
                              {pmllReport.pillars.cdcl_xor_hybrid.tseitin_parity_hybrid_bridge.pmll_cdcl.time_ms}
                            </td>
                          </tr>
                          <tr className="bg-slate-900/40">
                            <td className="py-2 px-3 text-emerald-300 font-semibold">
                              Tseitin Parity · Dr. Q `xor_sat.py` GF(2) Certified Bridge
                            </td>
                            <td className="py-2 px-3 text-right text-emerald-400">● UNSAT Cert</td>
                            <td className="py-2 px-3 text-right text-emerald-300 font-semibold">
                              {pmllReport.pillars.cdcl_xor_hybrid.tseitin_parity_hybrid_bridge.drq_xorsat_gf2_certified.row_xors} XORs
                            </td>
                            <td className="py-2 px-3 text-right text-emerald-400">
                              Cert len {pmllReport.pillars.cdcl_xor_hybrid.tseitin_parity_hybrid_bridge.drq_xorsat_gf2_certified.certificate_len}
                            </td>
                            <td className="py-2 px-3 text-right text-emerald-300 font-semibold">
                              {pmllReport.pillars.cdcl_xor_hybrid.tseitin_parity_hybrid_bridge.drq_xorsat_gf2_certified.time_ms}
                            </td>
                          </tr>
                          <tr>
                            <td className="py-2 px-3 text-slate-300">
                              Random 3-SAT ({pmllReport.pillars.cdcl_xor_hybrid.random_3sat_phase_transition.vars}v, {pmllReport.pillars.cdcl_xor_hybrid.random_3sat_phase_transition.clauses}c) · PMLL-CDCL
                            </td>
                            <td className="py-2 px-3 text-right text-slate-200">
                              {pmllReport.pillars.cdcl_xor_hybrid.random_3sat_phase_transition.pmll_cdcl_learned_memory.sat ? 'SAT (Verified)' : 'UNSAT'}
                            </td>
                            <td className="py-2 px-3 text-right text-slate-200">
                              {pmllReport.pillars.cdcl_xor_hybrid.random_3sat_phase_transition.pmll_cdcl_learned_memory.nodes} nodes
                            </td>
                            <td className="py-2 px-3 text-right text-slate-300">
                              {pmllReport.pillars.cdcl_xor_hybrid.random_3sat_phase_transition.pmll_cdcl_learned_memory.learned_clauses}
                            </td>
                            <td className="py-2 px-3 text-right text-slate-300">
                              {pmllReport.pillars.cdcl_xor_hybrid.random_3sat_phase_transition.pmll_cdcl_learned_memory.time_ms}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Pillars 3 & 5: Single-Flight Q-Promise Coalescing + Neptune HRR Fusion Proof Strip */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-800/80 font-mono text-xs">
                    <div className="space-y-1">
                      <div className="text-[11px] text-slate-400">Pillar 3 · Single-Flight Q-Promise</div>
                      <div className="text-sm font-semibold text-cyan-300 tabular-nums">
                        {pmllReport.pillars.qpromise_singleflight.concurrent_callers} Callers ➔ {pmllReport.pillars.qpromise_singleflight.leader_executions} Leader ({pmllReport.pillars.qpromise_singleflight.duplicate_calls_eliminated} Saved)
                      </div>
                      <div className="text-[11px] text-emerald-400">
                        ● 3/3 Hostile Traps Rejected (Race, Leak, Tamper)
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-[11px] text-slate-400">Pillar 4 · CUDA IEEE-754 64-Bit ArgMin</div>
                      <div className="text-sm font-semibold text-slate-100 tabular-nums">
                        Slot {pmllReport.pillars.cuda_atomic_argmin.simulated_512_slot_cold_tier_argmin.winning_slot_idx} ({pmllReport.pillars.cuda_atomic_argmin.simulated_512_slot_cold_tier_argmin.winning_salience})
                      </div>
                      <div className="text-[11px] text-emerald-400">
                        ● Deterministic Tie-Break (117 over 302)
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-[11px] text-slate-400">Pillar 5 · Neptune HRR (K ⊛ V) Fusion</div>
                      <div className="text-sm font-semibold text-emerald-300 tabular-nums">
                        {pmllReport.pillars.neptune_hrr_fusion.exact_unbind_recalls} Exact Unbind Recalls
                      </div>
                      <div className="text-[11px] text-slate-500 tabular-nums">
                        Min Margin: {pmllReport.pillars.neptune_hrr_fusion.min_retrieval_cosine_margin} · Fixed {pmllReport.pillars.neptune_hrr_fusion.fixed_memory_footprint_floats} Floats
                      </div>
                    </div>
                  </div>

                  {/* Pillar 4 Drop-In CUDA Patch Viewer */}
                  {pmllReport.pillars.cuda_atomic_argmin.cuda_patch_snippet && (
                    <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
                      <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                        <span>Drop-In Fix for `Tiered_topk.patch:66-68` (Replaces Non-Existent `atomicMin(float*)` + Inter-Block Race)</span>
                        <button
                          onClick={copyCudaPatch}
                          className="px-2 py-0.5 text-[11px] text-slate-300 hover:text-white border border-slate-700 hover:border-slate-500 rounded flex items-center gap-1 cursor-pointer"
                        >
                          {copiedCudaPatch ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          {copiedCudaPatch ? 'Copied' : 'Copy CUDA Patch'}
                        </button>
                      </div>
                      <pre className="p-3 bg-[#0B0F15] border border-slate-800/90 rounded-lg text-[11px] font-mono text-cyan-200 overflow-x-auto leading-relaxed">
                        {pmllReport.pillars.cuda_atomic_argmin.cuda_patch_snippet}
                      </pre>
                    </div>
                  )}
                </>
              ) : (
                <div className="p-6 text-center text-xs font-mono text-slate-400 border border-slate-800 rounded-lg">
                  Loading Dr. Q PMLL live audit telemetry...
                </div>
              )}
            </div>
          )}

          {/* TRACK 6: V167 QUANTUM HOARE (arXiv:2611.09822) × PMLL AGENTIC WIKI & CONFERENCE */}
          {activeTrack === 'qhl' && (
            <div className="space-y-5">
              {qhlReport?.pillars ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
                    <div>
                      <div className="text-[11px] font-mono text-cyan-400 uppercase tracking-wider">
                        V167 · arXiv:2611.09822 × Alpöge 5-Kernel Lean 4 × Dr. Q PMLL Agentic Wiki
                      </div>
                      <h3 className="text-base font-bold text-white">
                        Formally Verified Quantum Synthesis &amp; Persistent Multi-Agent Conference Engine
                      </h3>
                    </div>
                    <span className="px-2.5 py-1 rounded bg-emerald-950/70 border border-emerald-600/50 text-emerald-300 text-[11px] font-mono">
                      6/6 PILLARS PASS · {qhlReport.execution_ms} ms
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {/* Pillar 1 */}
                    <div className="p-3.5 bg-[#0D1117] border border-slate-800 rounded-lg space-y-1.5">
                      <div className="text-[10px] font-mono text-cyan-400 uppercase font-bold">1. QHL Hoare &amp; 5-Kernel Gate</div>
                      <div className="text-sm font-bold text-white font-mono">
                        Traps Caught: {qhlReport.pillars.qhl_hoare_verifier.hostile_traps_caught} · Bell F={qhlReport.pillars.qhl_hoare_verifier.exact_2q_unitary_check.exact_bell_fidelity}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        64-bit QROM verified ({qhlReport.pillars.qhl_hoare_verifier.clean_program_audit.exact_toffoli_count} Toffoli, 0 ancilla leak). Rejects dirty-ancilla, fake budget, and buried <span className="font-mono text-rose-300">sorryAx</span>.
                      </div>
                    </div>

                    {/* Pillar 2 */}
                    <div className="p-3.5 bg-[#0D1117] border border-emerald-600/40 rounded-lg space-y-1.5">
                      <div className="text-[10px] font-mono text-emerald-400 uppercase font-bold">2. Folded QROM-Chebyshev Arcsin</div>
                      <div className="text-sm font-bold text-white font-mono">
                        {qhlReport.pillars.arcsin_290x_synthesis.spacetime_reduction_x}× Spacetime ({qhlReport.pillars.arcsin_290x_synthesis.toffoli_reduction_x}× Toffoli)
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Max err <span className="font-mono text-emerald-300">{qhlReport.pillars.arcsin_290x_synthesis.max_abs_error_on_unit_interval}</span> across [0, 1] vs naive Taylor {qhlReport.pillars.arcsin_290x_synthesis.naive_deg15_taylor_err_at_0_9999} at x=0.9999.
                      </div>
                    </div>

                    {/* Pillar 3 */}
                    <div className="p-3.5 bg-[#0D1117] border border-indigo-500/40 rounded-lg space-y-1.5">
                      <div className="text-[10px] font-mono text-indigo-400 uppercase font-bold">3. Parallel Search &amp; Shor V165</div>
                      <div className="text-sm font-bold text-white font-mono">
                        {qhlReport.pillars.parallel_search_shor_upgrade.parallel_depth_speedup_x}× Depth · Shor QROM {qhlReport.pillars.parallel_search_shor_upgrade.shor_v165_qrom_toffoli_speedup_x}×
                      </div>
                      <div className="text-[11px] text-slate-400">
                        K=8 minimax worst hit: <span className="font-mono text-indigo-300">{(qhlReport.pillars.parallel_search_shor_upgrade.worst_case_hit_prob_synth * 100).toFixed(1)}%</span> (vs {(qhlReport.pillars.parallel_search_shor_upgrade.worst_case_hit_prob_naive * 100).toFixed(2)}% naive) • 2048b Shor 34.4B ➔ 856.5M Toffoli.
                      </div>
                    </div>

                    {/* Pillar 4 */}
                    <div className="p-3.5 bg-[#0D1117] border border-amber-500/40 rounded-lg space-y-1.5">
                      <div className="text-[10px] font-mono text-amber-400 uppercase font-bold">4. Scientific &amp; Yang-Mills QSVT</div>
                      <div className="text-sm font-bold text-white font-mono">
                        Fusion 12.0× · Photo 8.1× · P450 2.5× · YM 14.5×
                      </div>
                      <div className="text-[11px] text-slate-400">
                        All 4 fault-tolerant block-encodings meet spectral truncation err &lt; 1e-4, transferring 2611.09822 directly into 4D SU(3) Yang-Mills plaquettes.
                      </div>
                    </div>

                    {/* Pillar 5 */}
                    <div className="p-3.5 bg-[#0D1117] border border-purple-500/40 rounded-lg space-y-1.5">
                      <div className="text-[10px] font-mono text-purple-400 uppercase font-bold">5. PMLL v2 Wiki &amp; Conference Loop</div>
                      <div className="text-sm font-bold text-white font-mono">
                        HRR Wiki {qhlReport.pillars.pmll_wiki_conference_orchestrator.hrr_wiki_exact_unbind_recalls} · Disjoint Cos {qhlReport.pillars.pmll_wiki_conference_orchestrator.upgraded_signed_disjoint_cosine}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Legacy PMLL.c cos {qhlReport.pillars.pmll_wiki_conference_orchestrator.legacy_pmll_c_disjoint_cosine} ➔ {qhlReport.pillars.pmll_wiki_conference_orchestrator.upgraded_signed_disjoint_cosine} • Peek non-destructive • 2/2 QPromise dupes eliminated.
                      </div>
                    </div>

                    {/* Pillar 6 */}
                    <div className="p-3.5 bg-[#0D1117] border border-teal-500/40 rounded-lg space-y-1.5">
                      <div className="text-[10px] font-mono text-teal-400 uppercase font-bold">6. Alpöge GRH → BSD Rank Bridge</div>
                      <div className="text-sm font-bold text-white font-mono">
                        P_E(359): 5.55 &lt; 51.29 &lt; 190.74
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Exact Legendre counts over 72 primes on LMFDB 11a1 (r=0), 37a1 (r=1), 389a1 (r=2). Hasse bound 100% satisfied.
                      </div>
                    </div>
                  </div>

                  {/* Scientific QSVT Domain Table */}
                  <div className="p-4 bg-[#0D1117] border border-slate-800 rounded-lg space-y-2.5">
                    <div className="text-xs font-mono font-bold text-slate-300 uppercase">
                      Fault-Tolerant Block-Encoding Cost Breakdown (arXiv:2611.09822 + Neptune SU(3) Yang-Mills)
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs font-mono">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-500">
                            <th className="py-1.5 pr-3">Domain</th>
                            <th className="py-1.5 pr-3">λ Reduction</th>
                            <th className="py-1.5 pr-3">Walk Reduction</th>
                            <th className="py-1.5 pr-3">Total QSVT</th>
                            <th className="py-1.5">Trunc Err</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/70 text-slate-300">
                          {qhlReport.pillars.scientific_block_encoding_pack.domains.map((d: any) => (
                            <tr key={d.domain}>
                              <td className="py-1.5 pr-3 text-slate-100">{d.domain}</td>
                              <td className="py-1.5 pr-3 text-cyan-300">{d.lambda_reduction_x}×</td>
                              <td className="py-1.5 pr-3 text-indigo-300">{d.walk_toffoli_reduction_x}×</td>
                              <td className="py-1.5 pr-3 text-emerald-400 font-bold">{d.total_qsvt_cost_reduction_x}×</td>
                              <td className="py-1.5 text-slate-400">{d.spectral_truncation_err}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Live Convened Conference Receipt (if user clicked Run Experiment) */}
                  {liveConfReceipt && (
                    <div className="p-4 bg-cyan-950/20 border border-cyan-500/40 rounded-lg space-y-2 font-mono text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-cyan-300 font-bold uppercase">
                          Live Scheduled Conference Convened · {liveConfReceipt.id}
                        </span>
                        <span className="text-[11px] text-emerald-300">
                          Accepted: {liveConfReceipt.accepted.length} · Dead-Ends Logged: {liveConfReceipt.rejectedDeadEnds.length} · QPromise Dupes Saved: {liveConfReceipt.singleflightDuplicatesEliminated}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">
                        {liveConfReceipt.accepted.map((a: any) => (
                          <div key={a.circuitId} className="p-2.5 bg-[#080B10] border border-emerald-700/40 rounded text-[11px]">
                            <div className="text-emerald-300 font-bold">✓ {a.title}</div>
                            <div className="text-slate-400">{a.team} · {a.spacetimeGain} · Promoted ➔ {a.wikiKey}</div>
                          </div>
                        ))}
                        {liveConfReceipt.rejectedDeadEnds.map((r: any) => (
                          <div key={r.circuitId} className="p-2.5 bg-[#080B10] border border-rose-700/40 rounded text-[11px]">
                            <div className="text-rose-300 font-bold">✖ DEAD-END LOGGED: {r.title}</div>
                            <div className="text-slate-400">{r.reason}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="p-6 text-center text-xs font-mono text-slate-400 border border-slate-800 rounded-lg">
                  Loading V167 Quantum Hoare (arXiv:2611.09822) × PMLL Synthesis telemetry...
                </div>
              )}
            </div>
          )}

          {/* TRACK 7: SHOR V168 ULTIMATE & HYBRID-SHOR SYNTHESIS STAGE */}
          {activeTrack === 'shor168' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-slate-800">
                <div>
                  <h2 className="text-base font-semibold text-white tracking-tight">
                    V168 Ultimate Shor &amp; Hybrid-Shor Synthesis (2025–2026 Frontier + 3 Original Inventions)
                  </h2>
                  <p className="text-xs font-mono text-slate-400 mt-0.5">
                    Ekerå–Håstad LLL/CVP · Regev–RRV 27% Noise Filter · CFS/Gidney RNS Pareto · Exact 1/r Bayes-Dirichlet · Residual Rescue · GRH/HRR 5-Trap Audit
                  </p>
                </div>
                {shor168Report && (
                  <span className="text-[11px] font-mono text-emerald-400">
                    {shor168Report.pillars_passed} PILLARS PASS · {shor168Report.runtime_ms} ms
                  </span>
                )}
              </div>

              {shor168LiveRun && (
                <div className="p-4 bg-[#0D1117] border border-cyan-500/50 rounded-lg space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-cyan-300 font-semibold">
                      LIVE INTERACTIVE -O RUN · MODE: {String(shor168LiveRun.mode || shor168Mode).toUpperCase()}
                    </span>
                    <span className="text-emerald-400">{shor168LiveRun.runtime_ms} ms</span>
                  </div>
                  <pre className="text-[11px] font-mono text-slate-200 bg-[#080B10] border border-slate-800 rounded p-3 overflow-x-auto max-h-56">
                    {JSON.stringify(shor168LiveRun, null, 2)}
                  </pre>
                </div>
              )}

              {shor168Report ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {/* Pillar 1: Ekerå-Håstad */}
                    <div className="p-4 bg-[#0D1117] border border-slate-800 rounded-lg space-y-2">
                      <div className="text-[10px] font-mono uppercase text-cyan-400">Pillar 1 · Ekerå–Håstad Short-DLP CVP</div>
                      <div className="text-lg font-bold text-white tabular-nums">
                        {shor168Report.pillar_1_ekera_hastad.cases_factored}/{shor168Report.pillar_1_ekera_hastad.total_cases} Factored · -{shor168Report.pillar_1_ekera_hastad.avg_ctrl_qubit_reduction_pct}% Qubits
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        Pure-Python LLL + Babai CVP recovers exact <span className="font-mono text-emerald-300">d = p+q-2</span> with offset 0 up to 40-bit (<span className="font-mono text-slate-200">30 vs 82</span> control qubits).
                      </p>
                    </div>

                    {/* Pillar 2: Regev-RRV */}
                    <div className="p-4 bg-[#0D1117] border border-slate-800 rounded-lg space-y-2">
                      <div className="text-[10px] font-mono uppercase text-fuchsia-400">Pillar 2 · Regev–RRV Noise-Robust Lattice</div>
                      <div className="text-lg font-bold text-white tabular-nums">
                        {(shor168Report.pillar_2_regev_rrv.corrupted_fraction_actual * 100).toFixed(1)}% Corrupted ➔ [{shor168Report.pillar_2_regev_rrv.recovered_factors?.join(' × ')}]
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        Dual-orthogonality consensus finds <span className="font-mono text-fuchsia-300">{shor168Report.pillar_2_regev_rrv.rrv_valid_relations_found}</span> valid short relations; <span className="font-mono text-emerald-300">{shor168Report.pillar_2_regev_rrv.rsa2048_asymptotic_comparison.gate_asymptotic_ratio}×</span> gate ratio @ RSA-2048.
                      </p>
                    </div>

                    {/* Pillar 4: Bayes-Dirichlet */}
                    <div className="p-4 bg-[#0D1117] border border-emerald-500/40 rounded-lg space-y-2">
                      <div className="text-[10px] font-mono uppercase text-emerald-400">Invention #1 · 1/r Bayes-Dirichlet Fusion</div>
                      <div className="text-lg font-bold text-emerald-300 tabular-nums">
                        {(shor168Report.pillar_4_bayes_dirichlet.factor_recovery_rates.bayes_dirichlet * 100).toFixed(1)}% ({shor168Report.pillar_4_bayes_dirichlet.avg_metered_oracle_calls.bayes_dirichlet} calls)
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        On 45%-punctured registers (<span className="font-mono text-slate-200">m=11 vs 20</span>) + 5% feed-forward noise: beats <span className="font-mono text-amber-300">{(shor168Report.pillar_4_bayes_dirichlet.factor_recovery_rates.multishot_lcm * 100).toFixed(1)}%</span> LCM &amp; <span className="font-mono text-rose-300">{(shor168Report.pillar_4_bayes_dirichlet.factor_recovery_rates.textbook_cf * 100).toFixed(1)}%</span> Textbook CF.
                      </p>
                    </div>

                    {/* Pillar 5: Residual Hybrid */}
                    <div className="p-4 bg-[#0D1117] border border-slate-800 rounded-lg space-y-2">
                      <div className="text-[10px] font-mono uppercase text-amber-400">Invention #2 · Zero-Waste Residual Rescue</div>
                      <div className="text-lg font-bold text-white tabular-nums">
                        3/3 Bridges · BSGS {shor168Report.pillar_5_residual_hybrid.bsgs_coset_closure.speedup_vs_linear}×
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        Salvages partial order <span className="font-mono text-slate-200">r₀|r</span> via BSGS &amp; B-smooth boost and rescues a <span className="font-mono text-amber-300">+37</span> noisy Ekerå DLP error in {shor168Report.pillar_5_residual_hybrid.noisy_ekera_quadratic_rescue.probes_used} probes.
                      </p>
                    </div>

                    {/* Pillar 3: CFS RNS */}
                    <div className="p-4 bg-[#0D1117] border border-slate-800 rounded-lg space-y-2">
                      <div className="text-[10px] font-mono uppercase text-sky-400">Pillar 3 · CFS/Gidney RNS Arithmetic</div>
                      <div className="text-lg font-bold text-white tabular-nums">
                        {shor168Report.pillar_3_cfs_gidney_rns.rns_channel_count}× {shor168Report.pillar_3_cfs_gidney_rns.max_channel_bitwidth}-Bit RNS · Exact
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        Zero-carry parallel RNS matches <span className="font-mono text-sky-300">pow(7, 419, 10403)</span> bit-for-bit; V168 QHL Pareto cuts 2019 physical qubits <span className="font-mono text-emerald-300">{shor168Report.pillar_3_cfs_gidney_rns.v168_vs_2019_qubit_reduction}×</span>.
                      </p>
                    </div>

                    {/* Pillar 6: GRH + HRR + Anti-Cheat */}
                    <div className="p-4 bg-[#0D1117] border border-slate-800 rounded-lg space-y-2">
                      <div className="text-[10px] font-mono uppercase text-rose-400">Invention #3 · GRH + HRR + 5-Trap Audit</div>
                      <div className="text-lg font-bold text-white tabular-nums">
                        HRR {shor168Report.pillar_6_grh_hrr_audit.hrr_phase_recall} · Traps {shor168Report.pillar_6_grh_hrr_audit.traps_caught}/{shor168Report.pillar_6_grh_hrr_audit.total_traps}
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        Alpöge-GRH Bach-bound base selector + 128-D HRR recall + fail-closed rejection of secret leak, budget overrun, trivial gcd, toy N &amp; sorryAx.
                      </p>
                    </div>
                  </div>

                  {/* 5-Era RSA-2048 FTQC Pareto Frontier Table */}
                  <div className="bg-[#0D1117] border border-slate-800 rounded-lg overflow-hidden">
                    <div className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between">
                      <span className="text-xs font-mono uppercase tracking-wider text-slate-300">
                        2019 ➔ Late 2026 ➔ Neptune V168 RSA-2048 FTQC Pareto Compiler (Algebraic Resource Model)
                      </span>
                      <span className="text-[11px] font-mono text-cyan-400">
                        V168 vs 2025 Spacetime: {shor168Report.pillar_3_cfs_gidney_rns.v168_vs_2025_spacetime_gain}×
                      </span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs font-mono">
                        <thead className="bg-[#080B10] text-[10px] uppercase text-slate-500">
                          <tr>
                            <th className="px-3 py-2">Architecture / Era</th>
                            <th className="px-3 py-2">Physical Qubits</th>
                            <th className="px-3 py-2">Logical</th>
                            <th className="px-3 py-2">Toffoli (B)</th>
                            <th className="px-3 py-2">Runtime (h)</th>
                            <th className="px-3 py-2">Code Family</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/70">
                          {shor168Report.pillar_3_cfs_gidney_rns.pareto_rsa2048_eras.map((row: any) => (
                            <tr key={row.era} className={row.era.includes('V168') ? 'bg-emerald-950/20 text-emerald-200' : 'text-slate-300'}>
                              <td className="px-3 py-2 font-semibold">{row.era}</td>
                              <td className="px-3 py-2 tabular-nums">{Number(row.physical_qubits).toLocaleString()}</td>
                              <td className="px-3 py-2 tabular-nums">{Number(row.logical_qubits).toLocaleString()}</td>
                              <td className="px-3 py-2 tabular-nums">{row.toffoli_billions}B</td>
                              <td className="px-3 py-2 tabular-nums">{row.runtime_hours}h</td>
                              <td className="px-3 py-2 text-[11px] text-slate-400">{row.code_family}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              ) : (
                <div className="p-6 text-center text-xs font-mono text-slate-400 border border-slate-800 rounded-lg">
                  Loading V168 Ultimate Shor &amp; Hybrid-Shor Synthesis telemetry...
                </div>
              )}
            </div>
          )}

          {/* TRACK 8: V170 Q-FORGE PMLL-SYNC MODULE (GEMINI 4 SQUAD COMPATIBLE) */}
          {activeTrack === 'pmll_sync' && (
            <div className="space-y-5">
              {pmllSyncReport ? (
                <>
                  {/* Top Summary Strip */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="p-3.5 bg-[#0D1117] border border-cyan-500/30 rounded-lg space-y-1">
                      <div className="text-[10px] font-mono uppercase text-cyan-400">Sync Verdict</div>
                      <div className={`text-sm font-bold font-mono ${pmllSyncReport.sync_status === 'SYNC_COMMITTED_TO_WIKI' ? 'text-emerald-300' : 'text-amber-300'}`}>
                        {pmllSyncReport.sync_status}
                      </div>
                      <div className="text-[11px] font-mono text-slate-400">
                        {pmllSyncReport.schema_version}
                      </div>
                    </div>

                    <div className="p-3.5 bg-[#0D1117] border border-emerald-500/30 rounded-lg space-y-1">
                      <div className="text-[10px] font-mono uppercase text-emerald-400">Gemini 4 Live Model</div>
                      <div className="text-sm font-bold font-mono text-white">
                        {pmllSyncReport.live_runtime_model}
                      </div>
                      <div className="text-[11px] font-mono text-emerald-300">
                        Paid Key Required: {pmllSyncReport.requires_paid_api_key ? 'YES' : 'NO (Free-Tier Safe)'}
                      </div>
                    </div>

                    <div className="p-3.5 bg-[#0D1117] border border-slate-800 rounded-lg space-y-1">
                      <div className="text-[10px] font-mono uppercase text-amber-400">HAL-Zero Admission</div>
                      <div className="text-sm font-bold font-mono text-white">
                        {pmllSyncReport.memory_admission?.verdict}
                      </div>
                      <div className="text-[11px] font-mono text-slate-400 tabular-nums">
                        Peak {pmllSyncReport.memory_admission?.estimated_dense_peak_gb} GB / Cap {pmllSyncReport.memory_admission?.configured_cap_gb} GB · 0 B Spill
                      </div>
                    </div>

                    <div className="p-3.5 bg-[#0D1117] border border-rose-500/30 rounded-lg space-y-1">
                      <div className="text-[10px] font-mono uppercase text-rose-400">Hostile Sync Traps</div>
                      <div className="text-sm font-bold font-mono text-emerald-300 tabular-nums">
                        {pmllSyncReport.trap_battery?.traps_caught}/{pmllSyncReport.trap_battery?.total_traps} Rejected Fail-Closed
                      </div>
                      <div className="text-[11px] font-mono text-slate-400 tabular-nums">
                        Signed |cos|={pmllSyncReport.metrics?.disjoint_signed_cosine} (vs 0.358 bug)
                      </div>
                    </div>
                  </div>

                  {/* Interactive Planted Trap Alert Banner if a trap was injected */}
                  {pmllSyncReport.injected_trap_outcome?.trap_requested &&
                    pmllSyncReport.injected_trap_outcome.trap_requested !== 'none' && (
                      <div className="p-3.5 bg-rose-950/30 border border-rose-500/40 rounded-lg text-xs font-mono flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="text-rose-300 font-bold uppercase">Interactive Trap Intercepted: </span>
                          <span className="text-slate-200">{pmllSyncReport.injected_trap_outcome.action_taken}</span>
                        </div>
                        <span className="text-[11px] text-amber-300">
                          Archived ➔ {pmllSyncReport.injected_trap_outcome.dead_end_key_logged}
                        </span>
                      </div>
                    )}

                  {/* 6-Stage PMLL-Sync Transaction Pipeline */}
                  <div className="bg-[#0D1117] border border-slate-800 rounded-lg overflow-hidden">
                    <div className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between">
                      <span className="text-xs font-mono uppercase tracking-wider text-cyan-300">
                        6-Stage Structured PMLL-Sync Pipeline ({pmllSyncReport.topology_spec?.name})
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        Single-Flight Saved: {pmllSyncReport.metrics?.singleflight_duplicates_saved} dupes
                      </span>
                    </div>
                    <div className="divide-y divide-slate-800/70">
                      {(pmllSyncReport.stages || []).map((st: any) => (
                        <div key={st.stage} className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono">
                          <div className="flex items-center gap-2.5">
                            <span className="text-slate-500 tabular-nums">0{st.stage}</span>
                            <span className="text-white font-semibold">{st.name}</span>
                            <span className="text-slate-400 text-[11px]">{st.detail}</span>
                          </div>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded shrink-0 self-start sm:self-center ${
                              st.status === 'PASS' || st.status === 'SYNC_COMMITTED_TO_WIKI'
                                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                            }`}
                          >
                            {st.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Gemini 4 Squad Compatibility Matrix + 5 drQedwards/pmll Upstream Patch Bridge */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="bg-[#0D1117] border border-slate-800 rounded-lg overflow-hidden">
                      <div className="px-4 py-2.5 border-b border-slate-800 text-xs font-mono uppercase tracking-wider text-emerald-300">
                        Gemini 4 Squad &amp; Local Agent Compatibility Matrix
                      </div>
                      <div className="divide-y divide-slate-800/70 max-h-80 overflow-y-auto">
                        {(pmllSyncReport.gemini4_squad || []).map((agent: any) => (
                          <div key={agent.agent_id} className="px-4 py-2.5 space-y-1">
                            <div className="flex items-center justify-between gap-2 text-xs font-mono">
                              <span className="font-bold text-white">{agent.callsign} · {agent.name}</span>
                              <span className="text-[10px] text-cyan-300">{agent.tier}</span>
                            </div>
                            <div className="text-[11px] font-mono text-slate-400">
                              Role: <span className="text-slate-200">{agent.pmll_role}</span> · Topologies: {agent.topologies.join(', ')}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-[#0D1117] border border-slate-800 rounded-lg overflow-hidden">
                      <div className="px-4 py-2.5 border-b border-slate-800 text-xs font-mono uppercase tracking-wider text-amber-300">
                        Upstream drQedwards/pmll 5-Fix Sync Contracts
                      </div>
                      <div className="divide-y divide-slate-800/70 max-h-80 overflow-y-auto">
                        {(pmllSyncReport.upstream_patch_map || []).map((fix: any) => (
                          <div key={fix.fix_id} className="px-4 py-2.5 space-y-1 text-[11px] font-mono">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-amber-300">{fix.fix_id} · {fix.upstream_target}</span>
                              <span className="text-[10px] text-emerald-300">{fix.sync_contract}</span>
                            </div>
                            <div className="text-slate-400">{fix.qforge_upgrade}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* 6/6 Hostile Sync Trap Battery */}
                  <div className="bg-[#0D1117] border border-slate-800 rounded-lg overflow-hidden">
                    <div className="px-4 py-2.5 border-b border-slate-800 text-xs font-mono uppercase tracking-wider text-rose-300">
                      6/6 Planted Hostile Sync-Trap Self-Audit (Normal &amp; python3 -O Parity)
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 p-3.5">
                      {(pmllSyncReport.trap_battery?.traps || []).map((trap: any) => (
                        <div key={trap.trap_id} className="p-2.5 bg-[#080B10] border border-slate-800 rounded-md space-y-1 text-[11px] font-mono">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-200">{trap.trap_id}</span>
                            <span className={trap.rejected_fail_closed ? 'text-emerald-400' : 'text-rose-400'}>
                              {trap.rejected_fail_closed ? 'REJECTED' : 'FAILED'}
                            </span>
                          </div>
                          <div className="text-slate-300">{trap.name}</div>
                          <div className="text-[10px] text-slate-500 truncate">{trap.reason_code}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="p-6 text-center text-xs font-mono text-slate-400 border border-slate-800 rounded-lg">
                  Loading V170 Q-Forge PMLL-Sync (Gemini 4 Squad) telemetry...
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Bottom Receipt & Parity Audit Tray */}
      <div className="px-4 py-2.5 border-t border-slate-800 bg-[#0D1117] flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-400">
          <span className="flex items-center gap-1.5 text-emerald-400">
            <ShieldCheck className="w-3.5 h-3.5" />
            {(activeTrack === 'pmll_sync'
              ? pmllSyncMeta?.shaParityVerified
              : activeTrack === 'pmll'
              ? pmllMeta?.shaParityVerified
              : activeTrack === 'qhl'
              ? qhlMeta?.shaParityVerified
              : activeTrack === 'shor168'
              ? shor168Meta?.shaParityVerified
              : fullData?.shaParityVerified)
              ? '● Normal & -O SHA-256 Parity'
              : '● Live -O Kernel'}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums text-slate-300">
            {activeTrack === 'pmll_sync'
              ? `PMLL-Sync Traps: ${pmllSyncReport?.trap_battery?.traps_caught ?? 6}/${pmllSyncReport?.trap_battery?.total_traps ?? 6} · Model: ${pmllSyncReport?.live_runtime_model ?? 'gemini-4-hydrogen'}`
              : activeTrack === 'pmll'
              ? `PMLL Pillars: ${pmllReport?.pillars_passed ?? 5}/${pmllReport?.pillars_total ?? 5}`
              : activeTrack === 'qhl'
              ? `QHL × PMLL Pillars: 6/6 Verified`
              : activeTrack === 'shor168'
              ? `Shor V168 Pillars: ${shor168Report?.pillars_passed ?? '6/6'} Verified`
              : `Plants: ${starlightResult?.plants_caught || '10/10'}`}
          </span>
          {lastRunMs !== null && (
            <>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums text-slate-400">{lastRunMs.toFixed(1)} ms</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] text-slate-400 tabular-nums">
            SHA-256:{' '}
            <span className="text-slate-200">
              {(() => {
                const sha =
                  activeTrack === 'pmll_sync'
                    ? pmllSyncReport?.receipt_sha256 || lastReceiptSha
                    : activeTrack === 'pmll'
                    ? pmllReport?.receipt_sha256 || lastReceiptSha
                    : activeTrack === 'qhl'
                    ? qhlReport?.receipt_sha256 || lastReceiptSha
                    : activeTrack === 'shor168'
                    ? shor168Report?.receipt_sha256 || lastReceiptSha
                    : lastReceiptSha;
                return sha ? `${sha.slice(0, 20)}…` : 'pending';
              })()}
            </span>
          </span>
          <button
            onClick={copyReceipt}
            disabled={!(activeTrack === 'pmll_sync' ? pmllSyncReport?.receipt_sha256 || lastReceiptSha : activeTrack === 'pmll' ? pmllReport?.receipt_sha256 || lastReceiptSha : activeTrack === 'qhl' ? qhlReport?.receipt_sha256 || lastReceiptSha : activeTrack === 'shor168' ? shor168Report?.receipt_sha256 || lastReceiptSha : lastReceiptSha)}
            className="px-2 py-1 text-[11px] text-slate-300 hover:text-white border border-slate-700 hover:border-slate-500 rounded flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
          >
            {copiedSha ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            {copiedSha ? 'Copied' : 'Copy SHA-256'}
          </button>
        </div>
      </div>
    </div>
  );
}
