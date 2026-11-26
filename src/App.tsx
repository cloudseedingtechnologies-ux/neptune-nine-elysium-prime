import React, { useState, useEffect, Suspense, lazy } from 'react';
import { HashRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { io, Socket } from 'socket.io-client';
import { 
  Radio, Waves, Cpu, Terminal, Database, Network,
  Layers, Shield, AlertTriangle, CheckCircle2,
  Menu, X, Laptop, Sparkles, HardDrive, Zap, ArrowLeftRight, Code2, Award, Calculator, Atom, Moon, Bug,
  Radar, Flame, Fingerprint, Orbit, Infinity, Gift, Crosshair
} from 'lucide-react';
import ErrorBoundary from './components/ErrorBoundary';

// ============================================================================
// CONSTELLATION CREW NOTES - 09/2026 (LAZY LOADING REFACTOR)
// Starlight: The bundle size was getting massive. By dynamically importing these 
//            React components using `React.lazy()`, Vite will split our app into 
//            smaller chunks. This prevents the browser from crashing on load!
// Pikachu:   Heck yes! Smaller bundles = faster UI response when we are out in 
//            the field running off a Raspberry Pi or the Z690 rig. Let's go!
// ============================================================================

// Core Mission & Hardware Pages (Directly loaded for zero-latency, solid stability)
import SdrWaterfallPage from './pages/SdrWaterfall';
import BaofengProgrammer from './components/BaofengProgrammer';
import HardwareDashboard from './components/HardwareDashboard';
import CommandCenter from './pages/CommandCenter';
import VaultPage from './pages/Vault';
import DebianOfflineToolkit from './components/DebianOfflineToolkit';
import MillenniumStudio from './components/MillenniumStudio';
import BendParallelStudio from './components/BendParallelStudio';

// Auxiliary & Advanced Research Pages (Lazy loaded for code splitting)
const AgentToolRegistry = lazy(() => import('./components/AgentToolRegistry'));
const AgentDreamBoard = lazy(() => import('./components/AgentDreamBoard'));
const AlgorithmLaboratory = lazy(() => import('./components/AlgorithmLaboratory'));
const GoogleHyperScaleStudio = lazy(() => import('./components/GoogleHyperScaleStudio'));
const FlyBrainSwarm = lazy(() => import('./components/FlyBrainSwarm'));
const MillenniumGrandUnification = lazy(() => import('./components/MillenniumGrandUnification'));
const YangMillsAscension = lazy(() => import('./components/YangMillsAscension'));
const SiliconSanscript = lazy(() => import('./components/SiliconSanscript'));
const AlphaGenomeBootstrap = lazy(() => import('./components/AlphaGenomeBootstrap'));
const ToeConvergenceEngine = lazy(() => import('./components/ToeConvergenceEngine'));
const AegisWeaponizationForge = lazy(() => import('./components/AegisWeaponizationForge'));
const PrometheusMesh = lazy(() => import('./components/PrometheusMesh'));
const DeepMindHandover = lazy(() => import('./components/DeepMindHandover'));
const RecursiveCommsOrchestrator = lazy(() => import('./components/RecursiveCommsOrchestrator'));
const CudaRustStudio = lazy(() => import('./components/CudaRustStudio'));
const QuantumMillenniumStudio = lazy(() => import('./components/QuantumMillenniumStudio'));
const TheoryOfEverything = lazy(() => import('./pages/TheoryOfEverything'));
const TeslaLab = lazy(() => import('./pages/TeslaLab'));
const Phase1EntropyLoop = lazy(() => import('./components/Phase1EntropyLoop'));
const Phase2ContinuumBridge = lazy(() => import('./components/Phase2ContinuumBridge'));
const Phase3ProofSynthesizer = lazy(() => import('./components/Phase3ProofSynthesizer'));
const Overnight = lazy(() => import('./pages/Overnight'));
const SigintAnalyzer = lazy(() => import('./components/SigintAnalyzer'));

function LoadingFallback() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] text-emerald-400 font-mono space-y-4">
      <div className="w-12 h-12 border-4 border-emerald-900 border-t-emerald-400 rounded-full animate-spin"></div>
      <div className="text-sm tracking-widest uppercase">Initializing Module...</div>
    </div>
  );
}

function AppLayout() {
  const location = useLocation();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [socketConnected, setSocketConnected] = useState<boolean>(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    let newSocket: Socket | null = null;
    try {
      newSocket = io({
        transports: ['polling', 'websocket'],
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
        timeout: 5000
      });

      newSocket.on('connect', () => {
        setSocketConnected(true);
        setConnectionError(null);
      });

      newSocket.on('connect_error', (err) => {
        setSocketConnected(false);
        setConnectionError(err.message);
      });

      newSocket.on('disconnect', () => {
        setSocketConnected(false);
      });

      setSocket(newSocket);
    } catch (err: any) {
      setConnectionError(err.message);
    }

    return () => {
      if (newSocket) {
        newSocket.close();
      }
    };
  }, []);

  const navSections = [
    {
      title: 'RADIO FREQUENCY & HARDWARE',
      items: [
        { path: '/', label: 'Baofeng Programmer', icon: <Radio className="w-4 h-4 text-emerald-400" />, badge: 'DMR 32 & UV-5R' },
        { path: '/waterfall', label: 'RF Waterfall & SDR', icon: <Waves className="w-4 h-4 text-sky-400" />, badge: 'LIVE 22FPS' },
        { path: '/sigint', label: 'CUDA SIGINT Classifier', icon: <Radar className="w-4 h-4 text-rose-400" />, badge: 'RTX 3090' },
        { path: '/hardware', label: 'ASUS Z690 & RTX 3090', icon: <Cpu className="w-4 h-4 text-amber-300" />, badge: 'CUDA 12' },
        { path: '/debian', label: 'Debian 12 Offline Pack', icon: <Layers className="w-4 h-4 text-emerald-300" />, badge: 'VENV' },
        { path: '/console', label: 'Constellation Console', icon: <Terminal className="w-4 h-4 text-cyan-300" />, badge: 'DARPA' },
        { path: '/vault', label: 'Neptune Vault', icon: <Database className="w-4 h-4 text-purple-300" />, badge: '1.1K+' }
      ]
    },
    {
      title: 'CONSTELLATION CREW & DEEPMIND',
      items: [
        { path: '/dreams', label: 'Crew Roll Call & Orchestrator', icon: <Sparkles className="w-4 h-4 text-rose-400" />, badge: 'ALL 69+' },
        { path: '/algorithms', label: 'Algorithm Roll Call & Fusion', icon: <Code2 className="w-4 h-4 text-sky-400" />, badge: '291+ ALGOS' },
        { path: '/deepmind-handover', label: 'V162➔V163 Round-Trip Handoff', icon: <Gift className="w-4 h-4 text-amber-300" />, badge: 'V162➔V163' },
        { path: '/tools', label: 'Agent Tools & MCP', icon: <Zap className="w-4 h-4 text-yellow-400" />, badge: 'MCP 28' },
        { path: '/comms', label: 'Recursive GPU ⇋ Cloud', icon: <ArrowLeftRight className="w-4 h-4" />, badge: '∇η 4.8x' },
        { path: '/hyper-scale', label: 'Google Hyper-Scale', icon: <Cpu className="w-4 h-4 text-indigo-400" />, badge: 'TPU/GPU' }
      ]
    },
    {
      title: 'MATHEMATICS & T.O.E. FRONTIER',
      items: [
        { path: '/millennium', label: 'Millennium Problems', icon: <Award className="w-4 h-4 text-amber-400" />, badge: '$1M Clay' },
        { path: '/millennium-unification', label: 'Grand Unification', icon: <Atom className="w-4 h-4 text-indigo-400" />, badge: 'ALL-7' },
        { path: '/toe-convergence', label: 'T.O.E. Convergence', icon: <Orbit className="w-4 h-4 text-emerald-300" />, badge: 'TRI-SYNC' },
        { path: '/toe', label: 'Theory of Everything', icon: <Sparkles className="w-4 h-4 text-emerald-400" />, badge: '11D M-Theory' },
        { path: '/quantum-millennium', label: 'Quantum Hybrid (PennyLane)', icon: <Atom className="w-4 h-4 text-teal-400" />, badge: 'Wukong 72Q' },
        { path: '/tesla', label: 'Tesla Wardenclyffe Lab', icon: <Zap className="w-4 h-4 text-yellow-400" />, badge: '2333 AD' },
        { path: '/cuda-rust', label: 'CUDA-Rust Studio', icon: <Code2 className="w-4 h-4" />, badge: "NVLabs '26" },
        { path: '/bend', label: 'Bend Parallel (HVM2)', icon: <Zap className="w-4 h-4 text-emerald-400" />, badge: 'MASSIVE' }
      ]
    },
    {
      title: 'ADVANCED CONTINUUM RESEARCH',
      items: [
        { path: '/phase1', label: 'Phase 1: Entropy Loop', icon: <Database className="w-4 h-4 text-amber-500" />, badge: '72H RUN' },
        { path: '/phase2', label: 'Phase 2: Continuum Bridge', icon: <Layers className="w-4 h-4 text-indigo-400" />, badge: 'FNO AI' },
        { path: '/phase3', label: 'Phase 3: Formal Proof', icon: <Network className="w-4 h-4 text-purple-400" />, badge: 'LATTICE' },
        { path: '/overnight', label: 'Overnight Strategy', icon: <Moon className="w-4 h-4 text-sky-400" />, badge: 'BATCH' },
        { path: '/aegis-forge', label: 'Aegis Weapon Forge', icon: <Crosshair className="w-4 h-4 text-rose-400" />, badge: 'ARSENAL' },
        { path: '/prometheus-mesh', label: 'Prometheus Mesh', icon: <Infinity className="w-4 h-4 text-purple-400" />, badge: 'O(1) MESH' },
        { path: '/sanscript', label: 'Silicon Sanscript', icon: <Fingerprint className="w-4 h-4 text-sky-400" />, badge: 'GLYPHS' },
        { path: '/genome', label: 'Alpha Genome', icon: <Atom className="w-4 h-4 text-teal-400" />, badge: 'EVO-32' },
        { path: '/yang-mills-ascension', label: 'Yang-Mills Ascension', icon: <Flame className="w-4 h-4 text-emerald-400" /> },
        { path: '/fly-swarm', label: 'Fruit Fly Swarm', icon: <Bug className="w-4 h-4 text-amber-400" />, badge: 'FLYHASH' }
      ]
    }
  ];

  const quickNavPills = [
    { path: '/deepmind-handover', label: 'V162➔V163 Round-Trip Handoff', icon: <Gift className="w-3.5 h-3.5 text-amber-300" /> },
    { path: '/dreams', label: 'Crew Roll Call & Orchestrator', icon: <Sparkles className="w-3.5 h-3.5 text-amber-400" /> },
    { path: '/algorithms', label: 'Algorithm Roll Call & Fusion', icon: <Code2 className="w-3.5 h-3.5 text-sky-400" /> },
    { path: '/', label: 'Baofeng Programmer', icon: <Radio className="w-3.5 h-3.5" /> },
    { path: '/waterfall', label: 'RF Waterfall SDR', icon: <Waves className="w-3.5 h-3.5" /> },
    { path: '/hardware', label: 'ASUS Z690 & RTX 3090', icon: <Cpu className="w-3.5 h-3.5" /> },
    { path: '/debian', label: 'Debian 12 Offline Pack', icon: <Layers className="w-3.5 h-3.5" /> },
    { path: '/sigint', label: 'CUDA SIGINT', icon: <Radar className="w-3.5 h-3.5" /> },
    { path: '/console', label: 'Constellation Console', icon: <Terminal className="w-3.5 h-3.5" /> },
    { path: '/vault', label: 'Neptune Vault', icon: <Database className="w-3.5 h-3.5" /> },
    { path: '/millennium', label: 'Clay Millennium', icon: <Award className="w-3.5 h-3.5" /> }
  ];

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 flex flex-col font-sans selection:bg-emerald-900 selection:text-emerald-100">
      <header className="bg-slate-950/95 border-b border-slate-800/80 sticky top-0 z-50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-slate-400 hover:text-slate-100 rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="p-2 bg-emerald-950 border border-emerald-700/60 rounded-lg text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
              <Radio className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-base tracking-wider text-slate-100">
                  NEPTUNE ELYSIUM PRIME
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono bg-emerald-950 text-emerald-300 border border-emerald-800 rounded">
                  v4.0 STABILIZED
                </span>
              </div>
              <p className="text-[11px] font-mono text-slate-400 hidden sm:block">
                Open Source Baofeng Suite • B-Tech Cable • RTX 3090 / ASUS Z690 • Debian 12 Off-Grid
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 font-mono text-xs">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-300">
              <Laptop className="w-3.5 h-3.5 text-sky-400" />
              <span>ASUS Z690 • i7 • 32GB DDR5 • RTX 3090</span>
            </div>
            <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 bg-purple-950/60 border border-purple-800/60 rounded-lg text-purple-300">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              <span>Constellation Crew (Pikachu & Starlight)</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg">
              <div className={`w-2 h-2 rounded-full ${socketConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
              <span className={`text-[11px] font-bold ${socketConnected ? 'text-emerald-400' : 'text-amber-300'}`}>
                {socketConnected ? 'BRIDGE ONLINE' : 'LOCAL ENGINE'}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex-1 flex flex-col lg:flex-row gap-6">
        <aside className={`lg:w-72 flex-shrink-0 space-y-3 font-mono text-xs ${mobileMenuOpen ? 'block mb-4' : 'hidden lg:block'}`}>
          <div className="p-3 bg-slate-950/80 border border-slate-800/80 rounded-xl space-y-4 shadow-xl">
            {navSections.map((sec, secIdx) => (
              <div key={sec.title} className="space-y-1">
                <div className="px-2 py-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between border-b border-slate-900 pb-1">
                  <span>{sec.title}</span>
                  <span className="text-[9px] text-slate-600 font-normal">({sec.items.length})</span>
                </div>
                {sec.items.map((item) => {
                  const active = location.pathname === item.path || (item.path === '/' && location.pathname === '/programmer');
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg transition-all ${
                        active
                          ? 'bg-emerald-950 border border-emerald-600/80 text-emerald-200 font-bold shadow-[0_0_15px_rgba(16,185,129,0.15)]'
                          : 'bg-transparent text-slate-400 hover:bg-slate-900 hover:text-slate-200 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className={active ? 'text-emerald-400' : 'text-slate-500'}>
                          {item.icon}
                        </span>
                        <span className="truncate">{item.label}</span>
                      </div>
                      {item.badge && (
                        <span className={`text-[9px] px-1.5 py-0.2 rounded font-bold shrink-0 ${active ? 'bg-emerald-900 text-emerald-100 border border-emerald-700' : 'bg-slate-900 text-slate-500 border border-slate-800'}`}>
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="p-3 bg-slate-950/70 border border-slate-800/80 rounded-xl space-y-2 text-[11px] text-slate-400 shadow-lg">
            <div className="flex items-center gap-2 text-slate-200 font-bold">
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
              <span>OFF-GRID STATUS</span>
            </div>
            <div className="space-y-1 text-slate-400">
              <div className="flex justify-between">
                <span>Kernel:</span>
                <span className="text-emerald-400">Linux 6.1-amd64</span>
              </div>
              <div className="flex justify-between">
                <span>B-Tech Cable:</span>
                <span className="text-slate-200">/dev/ttyUSB0</span>
              </div>
              <div className="flex justify-between">
                <span>CUDA Cores:</span>
                <span className="text-sky-300">10,496 (RTX 3090)</span>
              </div>
              <div className="flex justify-between">
                <span>Memory:</span>
                <span className="text-slate-200">32GB DDR5</span>
              </div>
            </div>
          </div>
        </aside>

        <main className="flex-1 min-w-0">
          {/* Always-Visible Quick Navigation Bar */}
          <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-1.5 mb-5 flex items-center gap-1.5 overflow-x-auto shadow-lg backdrop-blur-sm">
            <span className="text-[10px] font-mono font-bold text-slate-500 uppercase px-2 shrink-0">
              COCKPIT:
            </span>
            {quickNavPills.map((pill) => {
              const active = location.pathname === pill.path || (pill.path === '/' && location.pathname === '/programmer');
              return (
                <Link
                  key={pill.path}
                  to={pill.path}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold whitespace-nowrap transition-all shrink-0 ${
                    active
                      ? 'bg-emerald-950 border border-emerald-600 text-emerald-200 shadow-[0_0_12px_rgba(16,185,129,0.2)]'
                      : 'bg-slate-900/60 hover:bg-slate-800 border border-slate-800 text-slate-300'
                  }`}
                >
                  <span className={active ? 'text-emerald-400' : 'text-slate-400'}>{pill.icon}</span>
                  <span>{pill.label}</span>
                </Link>
              );
            })}
          </div>

          <ErrorBoundary key={location.pathname}>
            <Suspense fallback={<LoadingFallback />}>
              <Routes location={location}>
                <Route path="/" element={<BaofengProgrammer />} />
                <Route path="/programmer" element={<BaofengProgrammer />} />
                <Route path="/waterfall" element={<SdrWaterfallPage socket={socket} socketConnected={socketConnected} />} />
                <Route path="/sigint" element={<SigintAnalyzer socket={socket} socketConnected={socketConnected} />} />
                <Route path="/hardware" element={<HardwareDashboard />} />
                <Route path="/debian" element={<DebianOfflineToolkit />} />
                <Route path="/console" element={<CommandCenter socket={socket} socketConnected={socketConnected} />} />
                <Route path="/vault" element={<VaultPage />} />
                <Route path="/deepmind-handover" element={<DeepMindHandover />} />
                <Route path="/millennium" element={<MillenniumStudio />} />
                <Route path="/millennium-unification" element={<MillenniumGrandUnification />} />
                <Route path="/yang-mills-ascension" element={<YangMillsAscension />} />
                <Route path="/sanscript" element={<SiliconSanscript />} />
                <Route path="/genome" element={<AlphaGenomeBootstrap />} />
                <Route path="/toe-convergence" element={<ToeConvergenceEngine />} />
                <Route path="/aegis-forge" element={<AegisWeaponizationForge />} />
                <Route path="/prometheus-mesh" element={<PrometheusMesh />} />
                <Route path="/quantum-millennium" element={<QuantumMillenniumStudio />} />
                <Route path="/toe" element={<TheoryOfEverything />} />
                <Route path="/tesla" element={<TeslaLab />} />
                <Route path="/phase1" element={<Phase1EntropyLoop socket={socket} socketConnected={socketConnected} />} />
                <Route path="/phase2" element={<Phase2ContinuumBridge socket={socket} socketConnected={socketConnected} />} />
                <Route path="/phase3" element={<Phase3ProofSynthesizer socket={socket} socketConnected={socketConnected} />} />
                <Route path="/overnight" element={<Overnight socket={socket} />} />
                <Route path="/cuda-rust" element={<CudaRustStudio />} />
                <Route path="/bend" element={<BendParallelStudio />} />
                <Route path="/fly-swarm" element={<FlyBrainSwarm />} />
                <Route path="/hyper-scale" element={<GoogleHyperScaleStudio />} />
                <Route path="/comms" element={<RecursiveCommsOrchestrator />} />
                <Route path="/tools" element={<AgentToolRegistry />} />
                <Route path="/dreams" element={<AgentDreamBoard socket={socket} socketConnected={socketConnected} />} />
                <Route path="/crew" element={<AgentDreamBoard socket={socket} socketConnected={socketConnected} />} />
                <Route path="/algorithms" element={<AlgorithmLaboratory socket={socket} socketConnected={socketConnected} />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>

      <footer className="bg-slate-950 border-t border-slate-900 py-3 px-6 text-xs font-mono text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="text-emerald-400 font-bold">● NEPTUNE CORE v4.0</span>
          <span>Open Source Radio Community Project</span>
          <span className="hidden md:inline">• Team Zissou & Constellation Protocols</span>
        </div>
        <div className="flex items-center gap-4 text-slate-400">
          <span>Motherboard: ASUS Z690 DDR5</span>
          <span>GPU: RTX 3090 24GB</span>
          <span className="text-emerald-400 font-bold">Debian 12 Air-Gapped</span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <AppLayout />
    </HashRouter>
  );
}

