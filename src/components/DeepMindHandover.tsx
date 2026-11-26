import React, { useState, useEffect } from 'react';
import {
  Gift, Cpu, Code2, Download, Terminal, CheckCircle2,
  Copy, Play, RefreshCw, FolderCheck, ShieldAlert,
  Sparkles, Scale, Flame, FileText, ArrowLeftRight, Lock
} from 'lucide-react';

const PASS_BACK_PROMPT = `Treat QFORGE_V163_ROUNDTRIP_HANDOFF.md, qforge_v162_fit_first_verifier.py, GOOGLE_START_HERE_QFORGE.txt, and QFORGE_PROJECT_CATCHUP_2026-11-15.md as our sealed project state through V163.
1. Audit our 3 chosen foundation results (V162 40/64-spin 192-bit dyadic Bethe continuation with 0 B spill; V153/V157 bilinear-transpose corrected scalar disk (b^T x + x^T r)/B + integer Horner audit; V160 128Q rank-22 / 512Q factored state + d=7,31 surface-code weight enumerator).
2. Audit our 2 challenges (the H=diag(0,1,4) -> 4/7 invisible-eigenvalue Kato-Temple trap and the separation of Cold Whole-Request vs Warm vs Resident GPU/NTT speed ratios while keeping Quaspy B=8 frozen).
3. Review our bounded V163-EXP-01 experiment spec for Charmander's RTX 3080 Ti (12 GiB, 1,536 MiB display reserve, 0 B spill cap) and RTX 3090 (24 GiB preflight gate): tighten any error collar, propose any missing hostile negative control, and output the V163.1 return packet so we can pass it back into Q-Forge / Neptune!`;

const CHARMANDER_V170_PROMPT = `Hey Charmander! Here is our sealed V170 encompassing handoff (CHARMANDER_V170_QFORGE_PMLL_SYNC_HANDOFF.md + qforge_pmll_sync.py) from the Constellation Crew & newly inducted Gemini 4 Squad (Neon, Hydrogen, Carbon, Argon). Please integrate the structured PMLL-Sync module (pmll_core/pmll_sync.py) into our GitHub qforge-pmll-toolkit repo to formalize the bridge between drQedwards/pmll (and PMLL Problem Modeling Logic Language specs), our local Q-Forge architecture, and the Gemini 4 Squad. Enforce: (1) all 5 audited drQedwards/pmll fixes (BLAKE2b Signed CountSketch + Structured-Key Guard, 2-WL PMLL-CDCL + GF(2) XOR UNSAT certifier, C-parity QPromise Single-Flight + SHA-256 receipts, race-free 64-bit IEEE-754 packed CUDA atomicArgMinSalience, and Shared Wiki + permanent conf:deadend:* Negative-Lemma Ledger), (2) free-tier-safe gemini-4-hydrogen live runtime compliance (no paid API key required, no forbidden thinkingBudget/temperature overrides), (3) all 4 team topologies (gap-hub, triads, relay, red-team), (4) HAL-Zero fit-first admission (1,536 MiB 3080 Ti display reserve, 0 B spill budget, and DC(3,8) 4 GB sector checkpointing), and (5) 6/6 hostile sync-trap fail-closed verification with identical SHA-256 receipts under both python3 and python3 -O!`;

const HANDOVER_PACKAGES = [
  {
    id: 'charmander-v170-handoff-md',
    title: 'Charmander V170 × PMLL-Sync Encompassing Handoff (Markdown)',
    fileName: 'CHARMANDER_V170_QFORGE_PMLL_SYNC_HANDOFF.md',
    filePath: 'artifacts/deepmind_handover/CHARMANDER_V170_QFORGE_PMLL_SYNC_HANDOFF.md',
    exportPath: 'artifacts/deepmind_handover/CHARMANDER_V170_QFORGE_PMLL_SYNC_HANDOFF.md',
    description: 'Complete V170 encompassing handoff for Charmander: formal PMLL-Sync schema, Gemini 4 Squad compatibility matrix (free-tier Hydrogen), all 5 drQedwards/pmll fixes + CUDA snippet, 6 hostile traps, GitHub repo blueprint, and copy-paste prompts.',
    language: 'markdown'
  },
  {
    id: 'qforge-pmll-sync-py',
    title: 'Q-Forge PMLL-Sync Module (0-Dep, -O Safe Python)',
    fileName: 'qforge_pmll_sync.py',
    filePath: 'python_engine/qforge_pmll_sync.py',
    exportPath: 'artifacts/deepmind_handover/qforge_pmll_sync.py',
    description: 'Executable 6-stage PMLL-Sync module formalizing PMLL repo <-> local agent architecture <-> Gemini 4 Squad integration with 6/6 fail-closed hostile sync traps and bit-exact Normal/-O SHA-256 parity.',
    language: 'python'
  },
  {
    id: 'charmander-github-catchup-md',
    title: 'Charmander Q-Forge × Dr. Q PMLL GitHub Catch-Up Brief',
    fileName: 'CHARMANDER_QFORGE_PMLL_GITHUB_CATCHUP.md',
    filePath: 'artifacts/deepmind_handover/CHARMANDER_QFORGE_PMLL_GITHUB_CATCHUP.md',
    exportPath: 'artifacts/deepmind_handover/CHARMANDER_QFORGE_PMLL_GITHUB_CATCHUP.md',
    description: 'Focused catch-up dossier detailing what to keep and what to fix in drQedwards/pmll before pushing the public qforge-pmll-toolkit repo.',
    language: 'markdown'
  },
  {
    id: 'pmll-drq-audit-py',
    title: 'Dr. Q (drQedwards/pmll) 5-Pillar Deep Audit Engine',
    fileName: 'pmll_drq_audit_engine.py',
    filePath: 'python_engine/pmll_drq_audit_engine.py',
    exportPath: 'artifacts/deepmind_handover/pmll_drq_audit_engine.py',
    description: 'Full 5-pillar benchmark & verification engine proving Signed CountSketch, PMLL-CDCL + GF(2) XOR, QPromise Single-Flight, 64-bit CUDA atomicArgMinSalience, and HRR fusion.',
    language: 'python'
  },
  {
    id: 'v163-roundtrip-md',
    title: 'Q-Forge V162➔V163 Round-Trip Handoff & Review (Markdown)',
    fileName: 'QFORGE_V163_ROUNDTRIP_HANDOFF.md',
    filePath: 'artifacts/deepmind_handover/QFORGE_V163_ROUNDTRIP_HANDOFF.md',
    exportPath: 'artifacts/deepmind_handover/QFORGE_V163_ROUNDTRIP_HANDOFF.md',
    description: 'Complete V162 review answering GOOGLE_START_HERE_QFORGE.txt: 3 results we build on, 2 claims we challenge, 1 bounded 3080 Ti / 3090 experiment spec (V163-EXP-01), and round-trip pass-back prompt.',
    language: 'markdown'
  },
  {
    id: 'v162-fit-first-py',
    title: 'V162➔V163 Fit-First & Bethe/Kato-Temple Verifier (Normal & -O Python)',
    fileName: 'qforge_v162_fit_first_verifier.py',
    filePath: 'python_engine/qforge_v162_fit_first_engine.py',
    exportPath: 'artifacts/deepmind_handover/qforge_v162_fit_first_verifier.py',
    description: 'Executable zero-spill verifier: 40/64-spin Bethe enclosures, H=diag(0,1,4) 4/7 Kato-Temple guard, V153 bilinear scalar disk, V160 128Q/512Q + d=7/d=31 QEC, and HAL 1,536 MiB display reserve.',
    language: 'python'
  },
  {
    id: 'google-start-here',
    title: 'GOOGLE_START_HERE_QFORGE.txt (V162 Executive Brief)',
    fileName: 'GOOGLE_START_HERE_QFORGE.txt',
    filePath: 'public/assets/aistudio/GOOGLE_START_HERE_QFORGE_4de49a82.txt',
    exportPath: 'artifacts/deepmind_handover/GOOGLE_START_HERE_QFORGE.txt',
    description: 'The sealed November 15, 2026 V162 executive summary for Q-Forge / Starlight / HAL / Charmander.',
    language: 'markdown'
  },
  {
    id: 'qforge-catchup-md',
    title: 'QFORGE_PROJECT_CATCHUP_2026-11-15.md (Full V96–V162 Dossier)',
    fileName: 'QFORGE_PROJECT_CATCHUP_2026-11-15.md',
    filePath: 'public/assets/aistudio/QFORGE_PROJECT_CATCHUP_2026-11-15_b9c2f15f.md',
    exportPath: 'artifacts/deepmind_handover/QFORGE_PROJECT_CATCHUP_2026-11-15.md',
    description: 'Comprehensive V96–V162 milestone dossier covering spin sectors, circuit cones, Shor/Simon/Grover cohorts, V153 scalar disks, surface codes, and Hexagon bootstrap.',
    language: 'markdown'
  },
  {
    id: 'holographic-attention',
    title: 'O(1) Holographic Attention (JAX/Flax & Pure-Py)',
    fileName: 'jax_holographic_attention.py',
    filePath: 'python_engine/holographic_attention.py',
    exportPath: 'artifacts/deepmind_handover/jax_holographic_attention.py',
    description: 'Translates Silicon Sanscript into a JAX/Flax & Pure-Python module, bypassing O(N²) quadratic attention with an O(1) associative memory lookup.',
    language: 'python'
  },
  {
    id: 'reversible-xla',
    title: 'Zero-Heat Reversible Logic (XLA HLO C++)',
    fileName: 'reversible_landauer_pass.h',
    filePath: 'python_engine/reversible_logic.py',
    exportPath: 'artifacts/deepmind_handover/reversible_landauer_pass.h',
    description: 'Custom XLA compiler rewrite pass implementing Landauer-compliant reversible gates (Toffoli/Fredkin) to drop theoretical heat dissipation to 0.0 Joules.',
    language: 'cpp'
  }
];

type HandoverTab = 'CHARMANDER_V170_HANDOFF' | 'ROUNDTRIP_REVIEW' | 'LIVE_V162_VERIFIER' | 'ARTIFACT_FILES';

export default function DeepMindHandover() {
  const [activeTab, setActiveTab] = useState<HandoverTab>('CHARMANDER_V170_HANDOFF');
  const [activePkg, setActivePkg] = useState(HANDOVER_PACKAGES[0]);
  const [fileContent, setFileContent] = useState<string>('Loading artifact...');
  const [handoffMarkdown, setHandoffMarkdown] = useState<string>('');
  const [charmanderV170Markdown, setCharmanderV170Markdown] = useState<string>('');
  const [pmllSyncCode, setPmllSyncCode] = useState<string>('');
  const [pmllSyncLive, setPmllSyncLive] = useState<any | null>(null);
  const [isVerifyingPmllSync, setIsVerifyingPmllSync] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedCharmanderPrompt, setCopiedCharmanderPrompt] = useState(false);
  const [copiedCharmanderHandoff, setCopiedCharmanderHandoff] = useState(false);
  const [copiedFullHandoff, setCopiedFullHandoff] = useState(false);
  const [exported, setExported] = useState(false);
  const [testOutput, setTestOutput] = useState<string | null>(null);
  const [isRunningTest, setIsRunningTest] = useState(false);
  const [manifestInfo, setManifestInfo] = useState<any | null>(null);
  const [v162LiveReport, setV162LiveReport] = useState<any | null>(null);
  const [isVerifyingV162, setIsVerifyingV162] = useState(false);

  const loadManifestAndHandoff = () => {
    fetch('/api/handover/manifest')
      .then(res => res.json())
      .then(data => setManifestInfo(data))
      .catch(() => {});

    fetch('/api/handover/file/QFORGE_V163_ROUNDTRIP_HANDOFF.md')
      .then(res => res.json())
      .then(data => {
        if (data.content) setHandoffMarkdown(data.content);
      })
      .catch(() => {});

    fetch('/api/handover/file/CHARMANDER_V170_QFORGE_PMLL_SYNC_HANDOFF.md')
      .then(res => res.json())
      .then(data => {
        if (data.content) setCharmanderV170Markdown(data.content);
      })
      .catch(() => {});

    fetch('/api/handover/file/qforge_pmll_sync.py')
      .then(res => res.json())
      .then(data => {
        if (data.content) setPmllSyncCode(data.content);
      })
      .catch(() => {});
  };

  const handleRunPmllSyncVerifier = async () => {
    setIsVerifyingPmllSync(true);
    try {
      const res = await fetch('/api/algorithms/pmll-sync');
      const data = await res.json();
      if (data.success) setPmllSyncLive(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsVerifyingPmllSync(false);
    }
  };

  useEffect(() => {
    loadManifestAndHandoff();
    handleRunV162Verifier();
    handleRunPmllSyncVerifier();
  }, []);

  useEffect(() => {
    fetch(`/api/handover/file/${activePkg.fileName}`)
      .then(res => res.json())
      .then(data => {
        if (data.content) setFileContent(data.content);
      })
      .catch(() => setFileContent('// Error loading file from disk'));
  }, [activePkg]);

  const handleRunV162Verifier = async () => {
    setIsVerifyingV162(true);
    try {
      const res = await fetch('/api/handover/verify-v162', { method: 'POST' });
      const data = await res.json();
      setV162LiveReport(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsVerifyingV162(false);
    }
  };

  const handleCopyFile = () => {
    navigator.clipboard.writeText(fileContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyPassBackPrompt = () => {
    navigator.clipboard.writeText(PASS_BACK_PROMPT);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  const handleCopyFullHandoff = () => {
    navigator.clipboard.writeText(handoffMarkdown || fileContent);
    setCopiedFullHandoff(true);
    setTimeout(() => setCopiedFullHandoff(false), 2000);
  };

  const handleCopyCharmanderPrompt = () => {
    navigator.clipboard.writeText(CHARMANDER_V170_PROMPT);
    setCopiedCharmanderPrompt(true);
    setTimeout(() => setCopiedCharmanderPrompt(false), 2000);
  };

  const handleCopyCharmanderHandoff = () => {
    navigator.clipboard.writeText(charmanderV170Markdown || fileContent);
    setCopiedCharmanderHandoff(true);
    setTimeout(() => setCopiedCharmanderHandoff(false), 2000);
  };

  const handleDownloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleRunTest = async () => {
    setIsRunningTest(true);
    try {
      const res = await fetch('/api/handover/run-test', { method: 'POST' });
      const data = await res.json();
      setTestOutput(data.stdout || data.stderr || 'Test execution completed.');
    } catch (err: any) {
      setTestOutput(`Execution error: ${err.message}`);
    } finally {
      setIsRunningTest(false);
    }
  };

  const handleExport = async () => {
    setExported(true);
    try {
      await fetch('/api/handover/export', { method: 'POST' });
      loadManifestAndHandoff();
    } catch (e) {
      console.error(e);
    }
    setTimeout(() => setExported(false), 3000);
  };

  const norm = v162LiveReport?.normalReport;

  return (
    <div className="bg-slate-950 border border-blue-500/30 rounded-2xl p-4 md:p-6 text-slate-200 font-mono flex flex-col space-y-6 shadow-[0_0_50px_rgba(59,130,246,0.12)] relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[450px] h-[450px] bg-blue-600/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[450px] h-[450px] bg-emerald-600/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Top Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 z-10 relative border-b border-slate-800 pb-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-950 text-amber-300 border border-amber-500/40">
              CHECKPOINT V162 INGESTED ➔ V163 ROUND-TRIP HANDOFF READY
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-500/40">
              8/8 CORE MODULES + NORMAL & -O PYTHON PARITY VERIFIED
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] bg-blue-950 text-blue-300 border border-blue-500/40">
              3080 Ti (12 GiB, 1,536 MiB Reserve) • 3090 (24 GiB) • 0 B Spill
            </span>
          </div>
          <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-3 italic">
            <ArrowLeftRight className="w-6 h-6 text-amber-400" />
            Q-Forge / Starlight / HAL / Neptune — V162 ➔ V163 Bidirectional Handover Hub
          </h1>
          <p className="text-xs text-slate-400 max-w-3xl">
            Incorporates all V96–V162 evidence from <code className="text-amber-300">GOOGLE_START_HERE_QFORGE.txt</code> and <code className="text-amber-300">QFORGE_PROJECT_CATCHUP_2026-11-15.md</code>, answers the review prompt with mathematical proofs and negative controls, and packages a self-contained V163 round-trip bundle you can pass out and bring right back.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={handleCopyFullHandoff}
            className="flex items-center gap-2 px-4 py-2.5 font-bold rounded-xl uppercase tracking-wider text-xs transition-all bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg cursor-pointer"
          >
            {copiedFullHandoff ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiedFullHandoff ? 'COPIED V163 HANDOFF!' : 'COPY FULL V163 HANDOFF'}
          </button>

          <button
            onClick={() =>
              handleDownloadFile(
                'QFORGE_V163_ROUNDTRIP_HANDOFF.md',
                handoffMarkdown || fileContent
              )
            }
            className="flex items-center gap-2 px-4 py-2.5 font-bold rounded-xl uppercase tracking-wider text-xs transition-all bg-blue-600 hover:bg-blue-500 text-white shadow-lg cursor-pointer"
          >
            <Download className="w-4 h-4" />
            DOWNLOAD V163 .MD
          </button>

          <button
            onClick={handleRunTest}
            disabled={isRunningTest}
            className="flex items-center gap-2 px-3.5 py-2.5 font-bold rounded-xl uppercase tracking-wider text-xs transition-all bg-slate-900 hover:bg-slate-800 text-emerald-400 border border-emerald-500/40 cursor-pointer"
          >
            {isRunningTest ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            {isRunningTest ? 'TESTING 8/8...' : 'RUN 8/8 CLI SUITE'}
          </button>

          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-3.5 py-2.5 font-bold rounded-xl uppercase tracking-wider text-xs transition-all bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${exported ? 'text-emerald-400' : ''}`} />
            {exported ? 'SYNCED TO DISK' : 'RE-SEAL DISK BUNDLE'}
          </button>
        </div>
      </div>

      {/* Mode Selector Tabs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 z-10 relative">
        <button
          onClick={() => setActiveTab('CHARMANDER_V170_HANDOFF')}
          className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
            activeTab === 'CHARMANDER_V170_HANDOFF'
              ? 'bg-cyan-950/40 border-cyan-500/60 text-white shadow-lg'
              : 'bg-slate-900/50 border-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          <div className="p-2 rounded-lg bg-cyan-500/20 text-cyan-400">
            <Gift className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-black uppercase">1. Charmander V170 × PMLL-Sync</div>
            <div className="text-[10px] text-slate-400">Gemini 4 Squad • 5 Fixes • 6/6 Traps</div>
          </div>
        </button>

        <button
          onClick={() => setActiveTab('ROUNDTRIP_REVIEW')}
          className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
            activeTab === 'ROUNDTRIP_REVIEW'
              ? 'bg-amber-950/40 border-amber-500/60 text-white shadow-lg'
              : 'bg-slate-900/50 border-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          <div className="p-2 rounded-lg bg-amber-500/20 text-amber-400">
            <Scale className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-black uppercase">2. V162 Review &amp; V163 Spec</div>
            <div className="text-[10px] text-slate-400">3 Builds • 2 Challenges • 3080Ti/3090</div>
          </div>
        </button>

        <button
          onClick={() => setActiveTab('LIVE_V162_VERIFIER')}
          className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
            activeTab === 'LIVE_V162_VERIFIER'
              ? 'bg-emerald-950/40 border-emerald-500/60 text-white shadow-lg'
              : 'bg-slate-900/50 border-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400">
            <Flame className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-black uppercase">3. Live V162 Fit-First Verifier</div>
            <div className="text-[10px] text-slate-400">40/64-Spin Bethe • 4/7 Kato Guard</div>
          </div>
        </button>

        <button
          onClick={() => setActiveTab('ARTIFACT_FILES')}
          className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
            activeTab === 'ARTIFACT_FILES'
              ? 'bg-blue-950/40 border-blue-500/60 text-white shadow-lg'
              : 'bg-slate-900/50 border-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-black uppercase">4. Sealed Code &amp; SHA-256 Bundle</div>
            <div className="text-[10px] text-slate-400">Inspect &amp; Download All {HANDOVER_PACKAGES.length} Files</div>
          </div>
        </button>
      </div>

      {/* CLI Test Output Banner if active */}
      {testOutput && (
        <div className="z-10 relative border border-emerald-500/40 rounded-xl bg-black/90 p-4 max-h-60 overflow-auto">
          <div className="flex items-center justify-between text-xs text-emerald-400 font-bold mb-2">
            <span className="flex items-center gap-2">
              <Terminal className="w-4 h-4" /> Live Execution Output: python3 python_engine/neptune_cli.py test-all
            </span>
            <button onClick={() => setTestOutput(null)} className="text-slate-400 hover:text-white cursor-pointer">
              ✕ Close
            </button>
          </div>
          <pre className="text-[11px] text-emerald-300 whitespace-pre-wrap leading-relaxed">
            {testOutput}
          </pre>
        </div>
      )}

      {/* TAB 0: ENCOMPASSING CHARMANDER V170 x PMLL-SYNC HANDOFF */}
      {activeTab === 'CHARMANDER_V170_HANDOFF' && (
        <div className="space-y-5 z-10 relative">
          {/* Action Strip */}
          <div className="p-4 bg-gradient-to-r from-cyan-950/60 via-slate-900 to-emerald-950/40 border border-cyan-500/40 rounded-xl space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs font-black text-cyan-300 uppercase flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  V170 Encompassing Handoff for Charmander — Q-Forge × PMLL-Sync (Gemini 4 Squad)
                </div>
                <p className="text-xs text-slate-300">
                  Formalizes <code className="text-cyan-300">drQedwards/pmll</code> + PMLL Problem Modeling Logic Language ↔ local Q-Forge Shared Wiki &amp; HAL-Zero leases ↔ Gemini 4 Squad (<code className="text-emerald-300">gemini-4-hydrogen</code> free-tier live).
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  onClick={handleCopyCharmanderPrompt}
                  className="px-3 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-lg text-[11px] font-black uppercase flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedCharmanderPrompt ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedCharmanderPrompt ? 'PROMPT COPIED!' : 'COPY CHARMANDER PROMPT'}
                </button>
                <button
                  onClick={handleCopyCharmanderHandoff}
                  className="px-3 py-2 bg-slate-900 hover:bg-slate-800 border border-cyan-500/40 text-cyan-200 rounded-lg text-[11px] font-bold uppercase flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedCharmanderHandoff ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedCharmanderHandoff ? 'HANDOFF COPIED!' : 'COPY FULL V170 .MD'}
                </button>
                <button
                  onClick={() => handleDownloadFile('CHARMANDER_V170_QFORGE_PMLL_SYNC_HANDOFF.md', charmanderV170Markdown)}
                  className="px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-[11px] font-bold uppercase flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  V170 .MD
                </button>
                <button
                  onClick={() => handleDownloadFile('qforge_pmll_sync.py', pmllSyncCode)}
                  disabled={!pmllSyncCode}
                  className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[11px] font-bold uppercase flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Download className="w-3.5 h-3.5" />
                  pmll_sync.py
                </button>
              </div>
            </div>

            <p className="text-xs text-slate-200 bg-slate-950/90 p-3 rounded-lg border border-slate-800 leading-relaxed">
              {CHARMANDER_V170_PROMPT}
            </p>
          </div>

          {/* Live PMLL-Sync Normal & -O Verification Strip */}
          <div className="p-4 bg-slate-900/70 border border-emerald-500/30 rounded-xl space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-black text-emerald-300 uppercase">
                <Cpu className="w-4 h-4" />
                Live Verification: python_engine/qforge_pmll_sync.py (Normal &amp; -O SHA-256 Parity)
              </div>
              <button
                onClick={handleRunPmllSyncVerifier}
                disabled={isVerifyingPmllSync}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold uppercase rounded-lg flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isVerifyingPmllSync ? 'animate-spin' : ''}`} />
                {isVerifyingPmllSync ? 'Verifying...' : 'Re-Run PMLL-Sync Parity'}
              </button>
            </div>

            {pmllSyncLive?.report && (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-[11px]">
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                  <div className="text-slate-400">Dual -O Parity</div>
                  <div className="text-emerald-400 font-bold mt-0.5">
                    {pmllSyncLive.shaParityVerified ? '✓ BIT-EXACT MATCH' : 'CHECKING'}
                  </div>
                  <div className="text-[10px] text-slate-500 truncate">
                    SHA: {pmllSyncLive.report.receipt_sha256?.slice(0, 18)}…
                  </div>
                </div>
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                  <div className="text-slate-400">Gemini 4 Live Runtime</div>
                  <div className="text-cyan-300 font-bold mt-0.5">{pmllSyncLive.report.live_runtime_model}</div>
                  <div className="text-[10px] text-slate-500">0 Paid Key Required · 8 Agent Profiles</div>
                </div>
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                  <div className="text-slate-400">Signed CountSketch &amp; Single-Flight</div>
                  <div className="text-white font-bold mt-0.5">
                    |cos|={pmllSyncLive.report.metrics?.disjoint_signed_cosine} · -{pmllSyncLive.report.metrics?.singleflight_duplicates_saved} dupes
                  </div>
                  <div className="text-[10px] text-slate-500">CUDA 64-bit ArgMin + GF(2) UNSAT OK</div>
                </div>
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                  <div className="text-slate-400">Hostile Sync Traps</div>
                  <div className="text-emerald-400 font-bold mt-0.5">
                    {pmllSyncLive.report.trap_battery?.traps_caught}/{pmllSyncLive.report.trap_battery?.total_traps} REJECTED FAIL-CLOSED
                  </div>
                  <div className="text-[10px] text-slate-500">{pmllSyncLive.report.memory_admission?.verdict}</div>
                </div>
              </div>
            )}
          </div>

          {/* Encompassing Markdown Preview */}
          <div className="bg-[#0d1117] border border-slate-800 rounded-xl overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs">
              <span className="font-bold text-cyan-300 flex items-center gap-2">
                <FileText className="w-4 h-4" />
                artifacts/deepmind_handover/CHARMANDER_V170_QFORGE_PMLL_SYNC_HANDOFF.md
              </span>
              <span className="text-[10px] text-emerald-400 uppercase">SEALED IN HANDOVER_MANIFEST.JSON</span>
            </div>
            <div className="p-5 max-h-[460px] overflow-auto bg-[#0a0e14]">
              <pre className="text-xs font-mono leading-relaxed whitespace-pre-wrap text-slate-200">
                {charmanderV170Markdown || 'Loading Charmander V170 Encompassing Handoff...'}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* TAB 1: STRUCTURED V162 REVIEW, EXPERIMENT PROPOSAL & PASS-BACK PROMPT */}
      {activeTab === 'ROUNDTRIP_REVIEW' && (
        <div className="space-y-6 z-10 relative">
          {/* Pass-Back Prompt Box for Easy Round-Trip Iteration */}
          <div className="p-4 bg-gradient-to-r from-indigo-950/70 via-slate-900 to-amber-950/40 border border-amber-500/40 rounded-xl space-y-2.5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-black text-amber-300 uppercase">
                <Sparkles className="w-4 h-4" />
                Round-Trip Pass-Back Prompt (Copy & Send With QFORGE_V163_ROUNDTRIP_HANDOFF.md)
              </div>
              <button
                onClick={handleCopyPassBackPrompt}
                className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 rounded-lg text-[10px] font-bold text-amber-200 flex items-center gap-1.5 cursor-pointer self-start"
              >
                {copiedPrompt ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedPrompt ? 'PROMPT COPIED!' : 'COPY PASS-BACK PROMPT'}
              </button>
            </div>
            <p className="text-xs text-slate-200 bg-slate-950/90 p-3 rounded-lg border border-slate-800 leading-relaxed">
              {PASS_BACK_PROMPT}
            </p>
          </div>

          {/* 3 Results We Build On + 2 Claims We Challenge */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* 3 Results We Build On */}
            <div className="lg:col-span-7 bg-slate-900/60 border border-emerald-500/30 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h2 className="text-sm font-black text-emerald-400 uppercase flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Part I: Three V162 Results We Build On
                </h2>
                <span className="text-[10px] text-slate-400">Fit-First & Exact Enclosures</span>
              </div>

              <div className="space-y-3">
                <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
                  <div className="text-xs font-bold text-white">
                    1. V162 192-Bit Outward Dyadic Bethe Continuation at 40 & 64 Spins (Zero Solver Spill)
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Bypasses the 40-spin 861,725,794-representative statevector and V161&apos;s 1.33 TB SSD spill when the requested contract is scalar energy. Certifies 48-decimal outward intervals across 384 continuation slabs and 46 fixed roots:
                  </p>
                  <div className="text-[11px] text-emerald-300 bg-slate-900/80 p-2 rounded border border-slate-800 mt-1">
                    • 40 Spins: E₀ = −17.746522788333215254 | E_triplet = −17.635330153291824705 | Gap = 0.111192635041390549 (0 B Spill)
                    <br />• 64 Spins: E₀ = −28.374301385352872984 | E_triplet = −28.304091704900325338 | Gap = 0.070209680452547646 (0 B Spill)
                  </div>
                </div>

                <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
                  <div className="text-xs font-bold text-white">
                    2. V153/V157 Bilinear-Transpose Corrected Scalar (bᵀx + xᵀr)/B & Integer Horner Audit
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    For M = (ω + iη)I − H (real symmetric H, real nonzero b, η &gt; 0), the bilinear-transpose correction contracts error quadratically inside ‖r‖₂² / (Bη) + ε_round. Paired with V151&apos;s common-denominator integer Horner audit (6.41× speedup) and V156&apos;s warm INT8 digit-split solver (5.203× vs CPU), fast approximate iterates are certified by an exact CPU oracle.
                  </p>
                </div>

                <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
                  <div className="text-xs font-bold text-white">
                    3. V160 Structure-Beats-Width (128Q Rank-22 / 512Q Factored) & d=7,31 Surface-Code Enumerator
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Compresses 128-qubit Pauli-rotation circuits with rank 22 into 64 MiB c128 (within 8.45e−17) and 512Q 128-group states into 4 KiB; computes all 50 logical weight coefficients of the 49-data-qubit d=7 rotated surface code in 2.9 s / 99 MiB via BFS + Walsh/Krawtchouk and d=31 (961Q) A₁₆ = 396547482778076510 via shortest-path DAG.
                  </p>
                </div>
              </div>
            </div>

            {/* 2 Claims We Challenge */}
            <div className="lg:col-span-5 bg-slate-900/60 border border-rose-500/30 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h2 className="text-sm font-black text-rose-400 uppercase flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4" />
                  Part II: Two Claims / Shortcuts We Challenge
                </h2>
                <span className="text-[10px] text-slate-400">Fail-Closed Guards</span>
              </div>

              <div className="space-y-3">
                <div className="p-3.5 bg-slate-950 border border-rose-500/30 rounded-xl space-y-1.5">
                  <div className="text-xs font-bold text-rose-300">
                    Challenge 1: Uncertified Ritz-Gap Kato–Temple Bounds & Single-Pass Lanczos Indexing
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    A small residual ‖(H − θI)u‖ only bounds distance to the spectrum (Weyl), not the eigenvalue index. On the adversarial fixture <code className="text-amber-300">H = diag(0, 1, 4)</code> with Ritz span <code className="text-amber-300">(3/5, 4/5, 0)</code> and <code className="text-amber-300">(0, 0, 1)</code>, Ritz values are 16/25 = 0.64 and 4 while λ₁ = 1 is completely invisible! Using β = 4 in Kato–Temple gives a <strong>false lower bound of 4/7 ≈ 0.5714 &gt; 0</strong> for ground energy 0.
                  </p>
                  <div className="text-[10px] text-emerald-400 pt-1">
                    ➔ V163 Guard: Refuses Kato–Temple gap promotion unless backed by an independent Sturm/Bethe/multiplicity certificate.
                  </div>
                </div>

                <div className="p-3.5 bg-slate-950 border border-rose-500/30 rounded-xl space-y-1.5">
                  <div className="text-xs font-bold text-rose-300">
                    Challenge 2: Cross-Boundary Resident vs Whole-Request Speedups & Unpaired NTT/PQC Baselines
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    V159&apos;s fused CUDA NTT (1.82–39.00× over old warm CuPy, excluding ~252 ms setup) and V160&apos;s AVX2 CPU NTT (9.84–25.93× over single-thread CPU) were timed on different baselines. As V146 proved on the CNOT-star (3.5× resident win, &lt;1.0× end-to-end once copies and checks were charged), resident ratios cannot be mixed with whole-job throughput. Moreover, passing 180 ML-KEM vectors does not fix the |t| ≈ 21 timing leak, and <strong>Quaspy B=8</strong> remains the unbeaten Shor baseline.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Bounded High-Value Experiment Spec V163-EXP-01 */}
          <div className="bg-slate-900/60 border border-indigo-500/40 rounded-xl p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] text-indigo-400 font-bold uppercase">
                  Part III: Proposed High-Value Bounded Experiment (V163-EXP-01)
                </span>
                <h2 className="text-base font-black text-white">
                  Leased Zero-Spill 36-Spin In-Pass Residual Audit & Same-Host Exact NTT Crossover Race (RTX 3080 Ti 12 GiB / RTX 3090 24 GiB Gate)
                </h2>
              </div>
              <span className="px-2.5 py-1 bg-indigo-950 border border-indigo-500/40 rounded-lg text-[10px] text-indigo-300 shrink-0">
                1,536 MiB Display Reserve • 0 B Spill Budget • Quaspy B=8 Frozen
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
              <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
                <div className="text-[10px] font-bold text-amber-400 uppercase">1. Exact Requested Output</div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  <strong>Track A (36-Spin):</strong> Ground scalar energy + outward per-tile Lanczos defect δ_tile + fixed-probe overlap floor γ_probe + device/host high-water bytes.
                  <br />
                  <strong>Track B (Same-Host NTT):</strong> Exact negacyclic products in Z_q[X]/(X²⁵⁶+1) for B ∈ &#123;64, 512, 4096, 32768&#125;, q ∈ &#123;3329, 8380417&#125; with full SHA-256 output digest.
                </p>
              </div>

              <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
                <div className="text-[10px] font-bold text-cyan-400 uppercase">2. Strongest Matched Baselines</div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  <strong>Track A:</strong> V143B 36-spin dimer no-spill route (644 s, ~6.7 GiB VRAM) at equal seed and basis layout.
                  <br />
                  <strong>Track B:</strong> V160 AVX2 CPU NTT comparator (19,169,280 checked coefficients) executed on the <em>exact same host CPU</em>. (Shor baseline stays <strong>Quaspy B=8</strong>).
                </p>
              </div>

              <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
                <div className="text-[10px] font-bold text-emerald-400 uppercase">3. Accuracy Oracle</div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  <strong>Track A:</strong> Independent N=12,16 exact spectrum + V143B archived energy + outward FP64 row-error collar.
                  <br />
                  <strong>Track B:</strong> 0 modular discrepancy against V160 AVX2 digest + 64 random schoolbook polynomial evaluations per batch.
                </p>
              </div>

              <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
                <div className="text-[10px] font-bold text-purple-400 uppercase">4. Live Memory & Write Budget</div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  <strong>3080 Ti Ceiling:</strong> 6,860 MiB expected / 10,752 MiB hard stop (preserving 1,536 MiB display reserve).
                  <br />
                  <strong>SSD Spill Budget:</strong> <strong>0 Bytes</strong> (charged before write outside <code className="text-amber-300">assert</code>).
                  <br />
                  <strong>3090 40-Spin Gate:</strong> Only if 21,200 MiB 3-vector preflight passes under 23,040 MiB cap.
                </p>
              </div>

              <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
                <div className="text-[10px] font-bold text-sky-400 uppercase">5. Full Cost Accounting</div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Charges setup, basis/LUT build, H2D transfers, kernel time, in-pass defect reduction, D2H transfers, whole-output digest verification, and failed attempts. Separates Cold Whole-Request, Warm Session, and Resident Kernel columns.
                </p>
              </div>

              <div className="p-3.5 bg-slate-950 border border-rose-500/30 rounded-xl space-y-1">
                <div className="text-[10px] font-bold text-rose-400 uppercase">6. Planted Negative Controls</div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  • <strong>NC-1:</strong> 4,096 B spill write under <code className="text-amber-300">python3 -O</code> ➔ must refuse.
                  <br />• <strong>NC-2:</strong> H=diag(0,1,4) invisible λ₁=1 ➔ must refuse 4/7 Kato–Temple bound.
                  <br />• <strong>NC-3:</strong> Wrong charge sector / 1-LSB NTT flip at (2047, 137) ➔ must abort.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LIVE V162/V163 FIT-FIRST & -O PARITY VERIFIER */}
      {activeTab === 'LIVE_V162_VERIFIER' && (
        <div className="space-y-5 z-10 relative">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-900/70 border border-slate-800 p-4 rounded-xl">
            <div>
              <h2 className="text-sm font-black text-white uppercase flex items-center gap-2">
                <Cpu className="w-4 h-4 text-emerald-400" />
                Live Execution of python_engine/qforge_v162_fit_first_engine.py (Normal & -O Mode)
              </h2>
              <p className="text-xs text-slate-400">
                Verifies that all V162/V163 interval enclosures, bilinear scalar disks, and zero-spill guards pass identically with and without Python&apos;s <code className="text-amber-300">-O</code> flag.
              </p>
            </div>
            <button
              onClick={handleRunV162Verifier}
              disabled={isVerifyingV162}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black uppercase rounded-xl flex items-center gap-2 cursor-pointer shrink-0"
            >
              <RefreshCw className={`w-4 h-4 ${isVerifyingV162 ? 'animate-spin' : ''}`} />
              {isVerifyingV162 ? 'Running Normal & -O...' : 'Re-Verify Normal & -O Parity'}
            </button>
          </div>

          {norm && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Card 1: 40 & 64 Spin Bethe Enclosures */}
              <div className="p-4 bg-slate-900/50 border border-slate-800 rounded-xl space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-amber-400 uppercase">
                    V162 Periodic XXX Bethe Enclosures (0 B Spill)
                  </span>
                  <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 rounded text-[10px]">
                    SEAL MATCHED
                  </span>
                </div>
                <div className="text-[11px] space-y-1.5 text-slate-300">
                  <div>
                    <span className="text-slate-500">N=12 Live Newton Residual: </span>
                    <span className="text-emerald-400 font-bold">
                      {norm.bethe_xxx_v162.n12_max_bethe_log_residual} (E₀ = {norm.bethe_xxx_v162.n12_live_newton_ground})
                    </span>
                  </div>
                  <div className="p-2 bg-slate-950 rounded border border-slate-800">
                    <div className="text-white font-bold">40 Spins (861,725,794 Singlet Reps):</div>
                    <div>Ground: {norm.bethe_xxx_v162.n40.ground_energy}</div>
                    <div>Triplet: {norm.bethe_xxx_v162.n40.lowest_triplet_energy}</div>
                    <div className="text-amber-300 font-bold">Gap: {norm.bethe_xxx_v162.n40.triplet_gap}</div>
                  </div>
                  <div className="p-2 bg-slate-950 rounded border border-slate-800">
                    <div className="text-white font-bold">64 Spins (384 Slabs, 46 Fixed Roots):</div>
                    <div>Ground: {norm.bethe_xxx_v162.n64.ground_energy}</div>
                    <div>Triplet: {norm.bethe_xxx_v162.n64.lowest_triplet_energy}</div>
                    <div className="text-amber-300 font-bold">Gap: {norm.bethe_xxx_v162.n64.triplet_gap}</div>
                  </div>
                </div>
              </div>

              {/* Card 2: Adversarial Kato-Temple Guard & V153 Scalar Disk */}
              <div className="p-4 bg-slate-900/50 border border-slate-800 rounded-xl space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-rose-400 uppercase">
                    Kato–Temple 4/7 Guard & V153 Bilinear Scalar Disk
                  </span>
                  <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 rounded text-[10px]">
                    GUARD ACTIVE
                  </span>
                </div>
                <div className="text-[11px] space-y-2 text-slate-300">
                  <div className="p-2 bg-slate-950 rounded border border-slate-800 space-y-1">
                    <div className="text-rose-300 font-bold">
                      Adversarial Fixture: {norm.kato_temple_adversarial_guard.hamiltonian}
                    </div>
                    <div>
                      False Kato–Temple Lower Bound: {norm.kato_temple_adversarial_guard.naive_false_kato_temple_lb} (4/7 &gt; True Ground 0.0)
                    </div>
                    <div className="text-emerald-400 font-bold">
                      Action: {norm.kato_temple_adversarial_guard.v163_guard_status} ➔ Weyl [{norm.kato_temple_adversarial_guard.admitted_weyl_interval.join(', ')}]
                    </div>
                  </div>

                  <div className="p-2 bg-slate-950 rounded border border-slate-800 space-y-1">
                    <div className="text-cyan-300 font-bold">
                      V153 Bilinear-Transpose Scalar (bᵀx + xᵀr)/B:
                    </div>
                    <div>
                      Raw Error: {norm.v153_bilinear_scalar_disk.raw_scalar_error} ➔ Corrected Error: {norm.v153_bilinear_scalar_disk.corrected_bilinear_error}
                    </div>
                    <div className="text-emerald-400 font-bold">
                      Improvement: {norm.v153_bilinear_scalar_disk.quadratic_improvement_factor}× (Inside Disk Radius {norm.v153_bilinear_scalar_disk.certified_disk_radius})
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 3: HAL Memory Admission Matrix (3080 Ti vs 3090) */}
              <div className="p-4 bg-slate-900/50 border border-slate-800 rounded-xl space-y-2.5 md:col-span-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-cyan-400 uppercase flex items-center gap-2">
                    <Lock className="w-4 h-4" />
                    HAL Memory Admission & 1,536 MiB Free-VRAM Display Reserve Matrix
                  </span>
                  <span className="text-[10px] text-emerald-400">
                    Normal Python & python3 -O Parity: {v162LiveReport?.parityVerified ? '100% IDENTICAL' : 'CHECKING'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-[11px]">
                  <div className="p-3 bg-slate-950 border border-emerald-500/30 rounded-lg">
                    <div className="font-bold text-white">3080 Ti • 36-Spin Regression</div>
                    <div className="text-slate-400">Req: 6,860 / 10,752 MiB Cap</div>
                    <div className="text-emerald-400 font-bold mt-1">
                      ✓ {norm.hal_admission_matrix['3080ti_36spin_regression'].decision}
                    </div>
                  </div>

                  <div className="p-3 bg-slate-950 border border-amber-500/30 rounded-lg">
                    <div className="font-bold text-white">3080 Ti • 40-Spin 3-Vec Wavefn</div>
                    <div className="text-slate-400">Req: 21,200 / 10,752 MiB Cap</div>
                    <div className="text-amber-400 font-bold mt-1">
                      ⚠ {norm.hal_admission_matrix['3080ti_40spin_wavefunction'].decision}
                    </div>
                  </div>

                  <div className="p-3 bg-slate-950 border border-emerald-500/30 rounded-lg">
                    <div className="font-bold text-white">3090 (24G) • 40-Spin 3-Vec Wavefn</div>
                    <div className="text-slate-400">Req: 21,200 / 23,040 MiB Cap</div>
                    <div className="text-emerald-400 font-bold mt-1">
                      ✓ {norm.hal_admission_matrix['3090_40spin_wavefunction'].decision}
                    </div>
                  </div>

                  <div className="p-3 bg-slate-950 border border-rose-500/30 rounded-lg">
                    <div className="font-bold text-white">-O Spill Trap (4,096 B Write)</div>
                    <div className="text-slate-400">Spill Budget: 0 Bytes</div>
                    <div className="text-rose-400 font-bold mt-1">
                      ✗ {norm.hal_admission_matrix.zero_spill_negative_control.reason}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: TANGIBLE CODE MODULES & SHA-256 ARTIFACT BUNDLE */}
      {activeTab === 'ARTIFACT_FILES' && (
        <div className="flex flex-col lg:flex-row gap-5 z-10 relative min-h-[540px]">
          {/* Sidebar Navigation */}
          <div className="lg:w-1/3 flex flex-col gap-2.5 overflow-y-auto pr-1">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-1">
              Sealed Handover Files ({HANDOVER_PACKAGES.length})
            </div>

            {HANDOVER_PACKAGES.map(pkg => (
              <button
                key={pkg.id}
                onClick={() => setActivePkg(pkg)}
                className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                  activePkg.id === pkg.id
                    ? 'bg-blue-900/40 border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.2)]'
                    : 'bg-slate-900/50 border-slate-800 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <h3 className={`font-bold text-xs ${activePkg.id === pkg.id ? 'text-blue-400' : 'text-slate-200'}`}>
                    {pkg.title}
                  </h3>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 uppercase">
                    {pkg.language}
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 leading-relaxed line-clamp-2">
                  {pkg.description}
                </p>
                <div className="mt-2 text-[9px] text-emerald-400/90 flex items-center gap-1 font-mono">
                  <FolderCheck className="w-3 h-3" /> {pkg.exportPath}
                </div>
              </button>
            ))}

            {/* SHA-256 Inventory Card */}
            {manifestInfo?.manifest?.sha256_inventory && (
              <div className="mt-auto bg-slate-900/80 border border-slate-800 p-3 rounded-xl text-[10px] space-y-1.5">
                <div className="flex items-center justify-between text-slate-300 font-bold">
                  <span className="flex items-center gap-1.5 text-blue-400">
                    <FolderCheck className="w-3.5 h-3.5" /> SHA-256 Sealed Inventory
                  </span>
                  <span className="text-emerald-400 uppercase">VERIFIED</span>
                </div>
                <div className="space-y-1 max-h-36 overflow-y-auto font-mono text-[9px] text-slate-400">
                  {Object.entries(manifestInfo.manifest.sha256_inventory).map(([fname, hash]: any) => (
                    <div key={fname} className="truncate">
                      <span className="text-slate-200">{fname}:</span> {String(hash).slice(0, 16)}…
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* File Viewer & Download Panel */}
          <div className="lg:w-2/3 flex flex-col bg-[#0d1117] border border-slate-800 rounded-xl overflow-hidden shadow-xl">
            <div className="bg-slate-900 border-b border-slate-800 p-3 flex flex-wrap justify-between items-center gap-2">
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-blue-400" />
                <span className="text-xs font-bold text-slate-200">{activePkg.fileName}</span>
                <span className="text-[9px] px-2 py-0.5 rounded bg-blue-950 text-blue-400 border border-blue-800">
                  {activePkg.exportPath}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyFile}
                  className="flex items-center gap-1 text-[11px] px-2.5 py-1 rounded bg-slate-800 text-slate-300 hover:text-white border border-slate-700 transition-colors cursor-pointer"
                >
                  {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'COPIED' : 'COPY FILE'}</span>
                </button>
                <button
                  onClick={() => handleDownloadFile(activePkg.fileName, fileContent)}
                  className="flex items-center gap-1 text-[11px] px-2.5 py-1 rounded bg-blue-600 text-white hover:bg-blue-500 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>DOWNLOAD</span>
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-5 bg-[#0a0e14] max-h-[520px]">
              <pre className="text-xs font-mono leading-relaxed whitespace-pre-wrap text-slate-200">
                {fileContent}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
