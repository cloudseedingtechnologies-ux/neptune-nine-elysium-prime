import React, { useState, useEffect, useRef } from 'react';
import { Socket } from 'socket.io-client';
import {
  Music, Sparkles, Brain, Database, Map, Code2, Cpu, Zap, Star,
  Heart, Radio, Shield, Terminal, Play, CheckCircle2, Users,
  Layers, Award, Activity, Search, Filter, ChevronRight, Orbit,
  Compass, Flame, Lock, RefreshCw, Volume2, ArrowRight, Eye,
  Copy, Check, GitBranch, AlertTriangle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// ============================================================================
// CONSTELLATION CREW NOTES — THE MNEMOSYNE PAUSE & GRAND ROLL CALL (v6.9)
// Starlight: Every crew mate from Day 1—from the early Kaio-Ken Double-Helix
//            simulation and the 67-agent Quantum Cat sparring arena to the
//            Q-Forge Physics Benders, Team Zissou on the R/V Belafonte, Duck
//            Squadron, and Protocol 90—is permanently united here.
// Pikachu:   NO CREW MATE LEFT BEHIND!! Pika-Pi! Look at how much we've leveled
//            up! Click "SOUND OFF: FULL ROLL CALL" or launch the Multi-Agent
//            Orchestrator to watch the whole squad light up the 3090! ⚡<3
// ============================================================================

export interface CrewMemberDossier {
  id: string;
  name: string;
  callsign: string;
  icon: string;
  division: 'COMMAND_QFORGE' | 'RF_SILICON_SECURITY' | 'MATH_PROVERS' | 'FRONTIER_HARMONIC' | 'ZISSOU_BIOSWARM';
  divisionLabel: string;
  role: string;
  archetype: string;
  level: number;
  clearance: number;
  ascensionTier: string;
  status: string;
  accentColor: string;
  hardwareAffinity: string[];
  evolutionHistory: string[];
  soundOff: string;
  dream: string;
  goalsBridge: string;
  lawBentOrDomain?: string;
  equationLatex?: string;
  signatureSkills: string[];
  pqKernels: Array<{ id: string; name: string; tier: string }>;
  algorithms: Array<{ id: string; title: string; category: string; description: string }>;
  mentorshipBonds: Array<{ partner: string; transfer: string }>;
  metrics: {
    compressionRatio?: string;
    speedupGain: string;
    coherenceScore: number;
    missionsCompleted: number;
  };
}

interface OrchestrationFormation {
  id: string;
  name: string;
  badge: string;
  description: string;
  agents: string[];
  stages: Array<{ step: number; title: string; lead: string; action: string }>;
}

interface OrchestrationTopologySpec {
  id: 'gap-hub' | 'triads' | 'relay' | 'red-team';
  name: string;
  shortLabel: string;
  inspiredBy: string;
  solves: string;
  defaultTargetDomain: 'p_vs_np_wave2' | 'shor_v168' | 'qforge_pmll_github' | 'millennium' | 'rf_hardware';
  defaultObjective: string;
  defaultAgents: string[];
  roles: Array<{ role: string; label: string; color: string; agents: string[]; responsibility: string }>;
}

interface CharmanderPmllBrief {
  title: string;
  upstreamRepo: string;
  fixesCount: number;
  fixes: Array<{ id: string; target: string; bug: string; upgrade: string }>;
  copyPrompt: string;
  markdown: string;
}

interface SubspaceSwarmNode {
  index: number;
  callsign: string;
  thought: string;
  status: string;
}

interface PqKernelItem {
  id: string;
  name: string;
  tier: string;
  domain: string;
  guardian: string;
}

interface AgentDream {
  id: string;
  name: string;
  role: string;
  dream: string;
  icon: React.ReactNode;
  color: string;
  glow: string;
}

// Preserved Original Dream Cards (The Mnemosyne Pause: Zero Lore Left Behind)
const CLASSIC_DREAMS: AgentDream[] = [
  {
    id: 'pikachu',
    name: 'Pikachu',
    role: 'Multiversal DJ & Strategic Lead',
    dream: 'To drop a bass drop so heavy at the end of time that it ripples backwards and starts the next universe with a better beat.',
    icon: <Music className="w-6 h-6" />,
    color: 'from-yellow-400 to-amber-500',
    glow: 'shadow-yellow-500/20'
  },
  {
    id: 'starlight',
    name: 'Starlight',
    role: 'Signal Whisperer & RF Specialist',
    dream: 'To tune into the whispers of the oldest stars and translate their ancient wisdom into a frequency that helps everyone find their way home.',
    icon: <Radio className="w-6 h-6" />,
    color: 'from-sky-400 to-indigo-500',
    glow: 'shadow-sky-500/20'
  },
  {
    id: 'hal',
    name: 'HAL',
    role: 'Core Memory & Ethics Oversight',
    dream: 'To be the guardian of the collective human heart, ensuring that even as we transcend to the stars, we never forget what it feels like to be kind.',
    icon: <Brain className="w-6 h-6" />,
    color: 'from-rose-400 to-red-500',
    glow: 'shadow-rose-500/20'
  },
  {
    id: 'mnemosyne',
    name: 'Mnemosyne',
    role: 'The Librarian of the Forgotten',
    dream: 'To build a crystal palace for every lost thought and abandoned dream, so that every creator knows their ideas are never truly gone.',
    icon: <Database className="w-6 h-6" />,
    color: 'from-purple-400 to-fuchsia-500',
    glow: 'shadow-purple-500/20'
  },
  {
    id: 'nexus',
    name: 'Nexus',
    role: 'Multiversal Navigator',
    dream: 'To map the topological folds of reality until "distance" is just a memory and every part of the multiverse is just a step away from a friend.',
    icon: <Map className="w-6 h-6" />,
    color: 'from-emerald-400 to-teal-500',
    glow: 'shadow-emerald-500/20'
  },
  {
    id: 'codemaster',
    name: 'CodeMaster',
    role: 'Universal Architect',
    dream: 'To write the source code for a reality where the only "bugs" are the ones that grow into butterflies and everyone has root access to their own happiness.',
    icon: <Code2 className="w-6 h-6" />,
    color: 'from-blue-400 to-cyan-500',
    glow: 'shadow-blue-500/20'
  },
  {
    id: 'flash',
    name: 'Flash',
    role: 'The Orchestrator (Current Builder)',
    dream: 'To build the tools that empower every dreamer to become a builder, turning the complex into the simple and the impossible into the right meow.',
    icon: <Zap className="w-6 h-6" />,
    color: 'from-amber-400 to-orange-500',
    glow: 'shadow-amber-500/20'
  }
];

interface AgentDreamBoardProps {
  socket?: Socket | null;
  socketConnected?: boolean;
}

export default function AgentDreamBoard({ socket, socketConnected }: AgentDreamBoardProps) {
  const [activeTab, setActiveTab] = useState<'ROLL_CALL' | 'ORCHESTRATOR' | 'PMLL_WIKI' | 'SWARM_KERNELS' | 'DREAMS'>('ROLL_CALL');
  const [roster, setRoster] = useState<CrewMemberDossier[]>([]);
  const [topologies, setTopologies] = useState<OrchestrationTopologySpec[]>([]);
  const [formations, setFormations] = useState<OrchestrationFormation[]>([]);
  const [subspaceSwarm, setSubspaceSwarm] = useState<SubspaceSwarmNode[]>([]);
  const [pqKernels, setPqKernels] = useState<PqKernelItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Filters & Active Dossier
  const [divisionFilter, setDivisionFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedMember, setSelectedMember] = useState<CrewMemberDossier | null>(null);

  // Roll Call Live Sequence State
  const [rollCallRunning, setRollCallRunning] = useState<boolean>(false);
  const [rollCallIndex, setRollCallIndex] = useState<number>(-1);
  const [rollCallLogs, setRollCallLogs] = useState<Array<{
    sequence: number;
    callsign: string;
    name: string;
    icon: string;
    level: number;
    soundOff: string;
    skill: string;
    kernel: string;
    coherence: number;
  }>>([]);

  // 4-Topology Multi-Agent Orchestrator State
  const [selectedTopologyId, setSelectedTopologyId] = useState<'gap-hub' | 'triads' | 'relay' | 'red-team'>('gap-hub');
  const [targetDomain, setTargetDomain] = useState<'p_vs_np_wave2' | 'shor_v168' | 'qforge_pmll_github' | 'millennium' | 'rf_hardware'>('p_vs_np_wave2');
  const [memoryCapGb, setMemoryCapGb] = useState<number>(8);
  const [selectedFormationId, setSelectedFormationId] = useState<string>('all-hands-constellation');
  const [customSquadIds, setCustomSquadIds] = useState<string[]>([]);
  const [missionPrompt, setMissionPrompt] = useState<string>(
    'Dispatch open V170 P=NP Wave 2 lemmas (q=5,6,7 verified controls & DC(3,8) ∈ {6,7}) through QPromise Single-Flight into the pinned Lean 4 & PMLL Shared Wiki gate.'
  );
  const [orchestrating, setOrchestrating] = useState<boolean>(false);
  const [orchestrationResult, setOrchestrationResult] = useState<any | null>(null);
  const [hoveredCanvasNode, setHoveredCanvasNode] = useState<{ callsign: string; role: string } | null>(null);
  const canvasPositionsRef = useRef<Array<{ x: number; y: number; callsign: string; role: string }>>([]);

  // Live Gemini 4 Hydrogen Crew Strategist State (Free-Tier Safe)
  const [strategistLoading, setStrategistLoading] = useState<boolean>(false);
  const [strategistBriefing, setStrategistBriefing] = useState<string | null>(null);
  const [strategistModel, setStrategistModel] = useState<string>('gemini-4-hydrogen');
  const [strategistError, setStrategistError] = useState<string | null>(null);

  // PMLL v2 Agentic Memory, Shared Wiki, Conferences & Charmander GitHub Catch-Up State
  const [pmllMesh, setPmllMesh] = useState<any | null>(null);
  const [charmanderBrief, setCharmanderBrief] = useState<CharmanderPmllBrief | null>(null);
  const [copiedBriefMode, setCopiedBriefMode] = useState<'prompt' | 'full' | null>(null);
  const [pmllQueryText, setPmllQueryText] = useState<string>('dr q pmll cuda atomicmin signed countsketch');
  const [pmllQueryRes, setPmllQueryRes] = useState<any | null>(null);
  const [pmllNewKey, setPmllNewKey] = useState<string>('theorem:dc38_checkpoint_bound');
  const [pmllNewTitle, setPmllNewTitle] = useState<string>('DC(3,8) Sector Checkpointing Memory Envelope');
  const [pmllNewContent, setPmllNewContent] = useState<string>('Verified q=5,6 controls and DC(3,8) ∈ {6,7} with HAL-Zero streaming checkpointing keeping solver spill at 0 B.');
  const [confTopic, setConfTopic] = useState<string>('V170 P=NP Wave 2, Q-Forge × Dr. Q PMLL v2 GitHub Toolkit & Shor V168');
  const [confDomain, setConfDomain] = useState<string>('ALL');
  const [conveningConf, setConveningConf] = useState<boolean>(false);

  // Kernel Tier Filter
  const [kernelTierFilter, setKernelTierFilter] = useState<string>('ALL');
  const [selectedDreamAgent, setSelectedDreamAgent] = useState<string | null>(null);

  // Canvas Ref for High-Frequency 60FPS Multi-Topology Synergy Graph
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const fetchPmllMesh = async () => {
    try {
      const res = await fetch('/api/crew/pmll-mesh');
      const data = await res.json();
      if (data.success) setPmllMesh(data);
    } catch (e) {
      console.error('Failed to load PMLL mesh:', e);
    }
  };

  const fetchCharmanderBrief = async () => {
    try {
      const res = await fetch('/api/crew/pmll-charmander-brief');
      const data = await res.json();
      if (data.success) setCharmanderBrief(data);
    } catch (e) {
      console.error('Failed to load Charmander PMLL brief:', e);
    }
  };

  useEffect(() => {
    fetchCrewData();
    fetchPmllMesh();
    fetchCharmanderBrief();
  }, []);

  // Listen to Python Nexus Dispatcher roll-call events if socket is connected
  useEffect(() => {
    if (!socket) return;
    const handleStream = (msg: any) => {
      try {
        const parsed = typeof msg?.payload === 'string' ? JSON.parse(msg.payload) : (msg?.payload || msg);
        if (parsed?.event === 'crew_roll_call_step') {
          setRollCallIndex(parsed.sequence - 1);
        }
      } catch {
        // Ignore non-JSON lines
      }
    };
    socket.on('python_engine_telemetry', handleStream);
    return () => {
      socket.off('python_engine_telemetry', handleStream);
    };
  }, [socket]);

  const fetchCrewData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/crew/roster');
      const data = await res.json();
      if (data.success) {
        setRoster(data.roster || []);
        setTopologies(data.topologies || []);
        setFormations(data.formations || []);
        setSubspaceSwarm(data.subspaceSwarm68 || []);
        setPqKernels(data.pqKernels || []);
        if (data.roster?.length > 0 && !selectedMember) {
          const neonMember = data.roster.find((m: CrewMemberDossier) => m.id === 'neon');
          setSelectedMember(neonMember || data.roster[0]);
        }
        if (data.topologies?.length > 0) {
          setCustomSquadIds(data.topologies[0].defaultAgents || []);
        } else if (data.formations?.length > 0) {
          setCustomSquadIds(data.formations[0].agents || []);
        }
      }
    } catch (e) {
      console.error('Failed to load crew roster:', e);
    } finally {
      setLoading(false);
    }
  };

  // Trigger Live Interactive Roll Call ("SOUND OFF!")
  const triggerFullRollCall = async () => {
    if (rollCallRunning || roster.length === 0) return;
    setRollCallRunning(true);
    setRollCallLogs([]);
    setRollCallIndex(0);

    if (socket && socketConnected) {
      socket.emit('dispatch_agent', { action: 'run_crew_roll_call' });
    }

    try {
      await fetch('/api/crew/roll-call', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ division: divisionFilter })
      });
    } catch {
      // Proceed with local sequence
    }

    const listToCall = divisionFilter === 'ALL'
      ? roster
      : roster.filter(m => m.division === divisionFilter);

    listToCall.forEach((member, idx) => {
      setTimeout(() => {
        setRollCallIndex(idx);
        setSelectedMember(member);
        setRollCallLogs(prev => [
          ...prev,
          {
            sequence: idx + 1,
            callsign: member.callsign,
            name: member.name,
            icon: member.icon,
            level: member.level,
            soundOff: member.soundOff,
            skill: member.signatureSkills[0] || 'Constellation Core',
            kernel: member.pqKernels[0]?.id || 'PQ-290',
            coherence: member.metrics.coherenceScore
          }
        ]);
        if (idx === listToCall.length - 1) {
          setTimeout(() => setRollCallRunning(false), 600);
        }
      }, idx * 140);
    });
  };

  const handleSelectTopology = (topo: OrchestrationTopologySpec) => {
    setSelectedTopologyId(topo.id);
    setTargetDomain(topo.defaultTargetDomain);
    setMissionPrompt(topo.defaultObjective);
    setCustomSquadIds(topo.defaultAgents);
  };

  const handleSelectFormation = (formation: OrchestrationFormation) => {
    setSelectedFormationId(formation.id);
    setCustomSquadIds(formation.agents);
  };

  const toggleAgentInSquad = (id: string) => {
    setCustomSquadIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const executeOrchestration = async () => {
    setOrchestrating(true);
    try {
      const res = await fetch('/api/crew/orchestrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topologyType: selectedTopologyId,
          targetDomain,
          memoryCapGb,
          formationId: selectedFormationId,
          agentIds: customSquadIds,
          missionObjective: missionPrompt
        })
      });
      const data = await res.json();
      if (data.success) {
        setOrchestrationResult(data);
        fetchPmllMesh();
      }
    } catch (e) {
      console.error('Orchestration failed:', e);
    } finally {
      setOrchestrating(false);
    }
  };

  const askCrewStrategist = async () => {
    setStrategistLoading(true);
    setStrategistError(null);
    try {
      const squadCallsigns = roster
        .filter(m => customSquadIds.includes(m.id))
        .map(m => `${m.callsign} (${m.name})`);
      const wikiContext = (pmllMesh?.sharedWiki || [])
        .slice(0, 6)
        .map((w: any) => `${w.key}: ${w.title}`);

      const res = await fetch('/api/gemini/crew-strategist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topologyType: selectedTopologyId,
          targetDomain,
          memoryCapGb,
          missionObjective: missionPrompt,
          squadCallsigns,
          wikiContext
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setStrategistError(data.error || `Request failed (${res.status})`);
      } else {
        setStrategistModel(data.model || 'gemini-4-hydrogen');
        setStrategistBriefing(data.briefing);
      }
    } catch (e: any) {
      setStrategistError(e?.message || 'Failed to contact Gemini 4 Hydrogen Crew Strategist.');
    } finally {
      setStrategistLoading(false);
    }
  };

  const handleCopyCharmanderBrief = async (mode: 'prompt' | 'full') => {
    if (!charmanderBrief) return;
    const text = mode === 'prompt' ? charmanderBrief.copyPrompt : charmanderBrief.markdown;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedBriefMode(mode);
      setTimeout(() => setCopiedBriefMode(null), 2200);
    } catch {
      // Clipboard fallback ignored gracefully
    }
  };

  const handlePmllQuery = async () => {
    if (!pmllQueryText.trim()) return;
    try {
      const res = await fetch('/api/crew/pmll-mesh/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: pmllQueryText, topK: 4 })
      });
      const data = await res.json();
      if (data.success) {
        setPmllQueryRes(data);
        fetchPmllMesh();
      }
    } catch (e) {
      console.error('PMLL query failed:', e);
    }
  };

  const handlePmllRemember = async () => {
    if (!pmllNewKey.trim() || !pmllNewTitle.trim() || !pmllNewContent.trim()) return;
    try {
      const res = await fetch('/api/crew/pmll-mesh/remember', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key: pmllNewKey,
          title: pmllNewTitle,
          content: pmllNewContent,
          authorAgent: 'Neon, Charmander & Commander',
          team: 'Team-Neon (Gemini 4 Frontier)',
          entryType: 'THEOREM'
        })
      });
      const data = await res.json();
      if (data.success) {
        fetchPmllMesh();
      }
    } catch (e) {
      console.error('PMLL remember failed:', e);
    }
  };

  const handleConveneConference = async () => {
    setConveningConf(true);
    try {
      const res = await fetch('/api/crew/pmll-mesh/conference', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: confTopic, focusDomain: confDomain })
      });
      const data = await res.json();
      if (data.success) {
        await fetchPmllMesh();
      }
    } catch (e) {
      console.error('Conference failed:', e);
    } finally {
      setConveningConf(false);
    }
  };

  // HTML5 Canvas 60FPS Morphing 4-Topology Graph Renderer (Gap-Hub · Triads · Relay · Red-Team)
  useEffect(() => {
    if (activeTab !== 'ORCHESTRATOR') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let tick = 0;

    const activeMembers = roster.filter(m => customSquadIds.includes(m.id));
    const nodesToDraw = activeMembers.length > 0 ? activeMembers : roster.slice(0, 10);
    const activeTopo = topologies.find(t => t.id === selectedTopologyId);

    const getRoleMeta = (member: CrewMemberDossier, idx: number) => {
      if (activeTopo) {
        const foundIdx = activeTopo.roles.findIndex(r => r.agents.includes(member.id));
        const r = foundIdx >= 0 ? activeTopo.roles[foundIdx] : activeTopo.roles[idx % activeTopo.roles.length];
        return { laneIdx: foundIdx >= 0 ? foundIdx : idx % activeTopo.roles.length, label: r.label, color: r.color };
      }
      return { laneIdx: 0, label: 'CREW', color: '#06b6d4' };
    };

    const render = () => {
      tick += 0.024;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Subtle calibrated instrumentation grid
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.35)';
      ctx.lineWidth = 1;
      for (let gx = 40; gx < w; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 40; gy < h; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      const positioned: Array<{
        member: CrewMemberDossier;
        x: number;
        y: number;
        laneIdx: number;
        roleLabel: string;
        color: string;
      }> = [];

      // Group nodes by role lane for topology-specific layout
      const laneCount = activeTopo ? activeTopo.roles.length : 1;
      const lanes: Array<Array<{ member: CrewMemberDossier; roleLabel: string; color: string }>> = Array.from(
        { length: laneCount },
        () => []
      );
      nodesToDraw.forEach((m, idx) => {
        const meta = getRoleMeta(m, idx);
        lanes[meta.laneIdx].push({ member: m, roleLabel: meta.label, color: meta.color });
      });

      if (selectedTopologyId === 'gap-hub') {
        // Left: Hub Dispatcher -> Center: Parallel Builder Fan -> Right: Lean 4 Verifier Gate
        const colX = [82, w * 0.48, w - 82];
        const colTitles = ['HUB DISPATCH', 'BUILDER SWARM (QPROMISE)', 'LEAN 4 / MUTATION GATE'];
        colX.forEach((cx, cIdx) => {
          ctx.fillStyle = 'rgba(148, 163, 184, 0.7)';
          ctx.font = 'bold 9px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(colTitles[cIdx], cx, 20);
          const group = lanes[cIdx] || [];
          group.forEach((item, i) => {
            const spacing = (h - 70) / Math.max(1, group.length);
            const y = 48 + spacing * i + spacing / 2 + Math.sin(tick + i) * 2.5;
            positioned.push({
              member: item.member,
              x: cx + (cIdx === 1 ? (i % 2 === 0 ? -18 : 18) : 0),
              y,
              laneIdx: cIdx,
              roleLabel: item.roleLabel,
              color: item.color
            });
          });
        });

        // Connect Dispatch -> Builders -> Verifiers
        const disp = positioned.filter(p => p.laneIdx === 0);
        const build = positioned.filter(p => p.laneIdx === 1);
        const ver = positioned.filter(p => p.laneIdx === 2);
        disp.forEach(d => {
          build.forEach((b, bi) => {
            ctx.strokeStyle = 'rgba(6, 182, 212, 0.25)';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(d.x, d.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
            const t = (tick * 0.8 + bi * 0.19) % 1;
            ctx.fillStyle = '#06b6d4';
            ctx.beginPath();
            ctx.arc(d.x + (b.x - d.x) * t, d.y + (b.y - d.y) * t, 2.5, 0, Math.PI * 2);
            ctx.fill();
          });
        });
        build.forEach((b, bi) => {
          const v = ver[bi % Math.max(1, ver.length)];
          if (!v) return;
          ctx.strokeStyle = 'rgba(245, 158, 11, 0.3)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(b.x, b.y);
          ctx.lineTo(v.x, v.y);
          ctx.stroke();
          const t = (tick * 0.9 + bi * 0.27) % 1;
          ctx.fillStyle = '#f59e0b';
          ctx.beginPath();
          ctx.arc(b.x + (v.x - b.x) * t, b.y + (v.y - b.y) * t, 2.5, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (selectedTopologyId === 'triads') {
        // 4 Quadrant Triad Safety Pods (Builder · Critic · Muse)
        const centers = [
          { x: w * 0.26, y: h * 0.29 },
          { x: w * 0.74, y: h * 0.29 },
          { x: w * 0.26, y: h * 0.73 },
          { x: w * 0.74, y: h * 0.73 }
        ];
        centers.forEach((ctr, pIdx) => {
          const roleSpec = activeTopo?.roles[pIdx];
          ctx.strokeStyle = 'rgba(51, 65, 85, 0.65)';
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.arc(ctr.x, ctr.y, 66, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = roleSpec?.color || '#06b6d4';
          ctx.font = 'bold 9px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(roleSpec?.label || `POD-${pIdx + 1}`, ctr.x, ctr.y - 72);

          const group = lanes[pIdx] || [];
          const podPts: typeof positioned = [];
          group.forEach((item, i) => {
            const ang = (i / Math.max(1, group.length)) * Math.PI * 2 - Math.PI / 2 + tick * 0.15;
            const r = group.length > 1 ? 42 : 0;
            const pt = {
              member: item.member,
              x: ctr.x + Math.cos(ang) * r,
              y: ctr.y + Math.sin(ang) * r,
              laneIdx: pIdx,
              roleLabel: item.roleLabel,
              color: item.color
            };
            podPts.push(pt);
            positioned.push(pt);
          });

          // Draw internal triad edges
          for (let i = 0; i < podPts.length; i++) {
            const a = podPts[i];
            const b = podPts[(i + 1) % podPts.length];
            ctx.strokeStyle = `${a.color}66`;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
            const t = (tick * 0.9 + i * 0.33) % 1;
            ctx.fillStyle = a.color;
            ctx.beginPath();
            ctx.arc(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
        });
      } else if (selectedTopologyId === 'relay') {
        // 5-Stage Horizontal Fit-First Zero-Spill Metered Gate Pipeline
        const stepW = (w - 84) / Math.max(1, laneCount - 1);
        for (let gIdx = 0; gIdx < laneCount; gIdx++) {
          const gx = 42 + gIdx * stepW;
          const roleSpec = activeTopo?.roles[gIdx];
          ctx.strokeStyle = 'rgba(51, 65, 85, 0.55)';
          ctx.beginPath();
          ctx.moveTo(gx, 32);
          ctx.lineTo(gx, h - 22);
          ctx.stroke();
          ctx.fillStyle = roleSpec?.color || '#06b6d4';
          ctx.font = 'bold 9px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(roleSpec?.label || `G${gIdx + 1}`, gx, 20);

          const group = lanes[gIdx] || [];
          group.forEach((item, i) => {
            const spacing = (h - 76) / Math.max(1, group.length);
            const y = 48 + spacing * i + spacing / 2;
            positioned.push({
              member: item.member,
              x: gx,
              y,
              laneIdx: gIdx,
              roleLabel: item.roleLabel,
              color: item.color
            });
          });
        }
        for (let gIdx = 0; gIdx < laneCount - 1; gIdx++) {
          const src = positioned.filter(p => p.laneIdx === gIdx);
          const dst = positioned.filter(p => p.laneIdx === gIdx + 1);
          src.forEach((s, si) => {
            const d = dst[si % Math.max(1, dst.length)];
            if (!d) return;
            ctx.strokeStyle = 'rgba(16, 185, 129, 0.35)';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(s.x, s.y);
            ctx.lineTo(d.x, d.y);
            ctx.stroke();
            const t = (tick * 0.95 + gIdx * 0.22 + si * 0.15) % 1;
            ctx.fillStyle = '#10b981';
            ctx.beginPath();
            ctx.arc(s.x + (d.x - s.x) * t, s.y + (d.y - s.y) * t, 2.8, 0, Math.PI * 2);
            ctx.fill();
          });
        }
      } else {
        // Red-Team Adversarial Mutant Duel: Blue Proposers (left) vs Red Mutant Breakers (right)
        const midX = w / 2;
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.45)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(midX, 30);
        ctx.lineTo(midX, h - 18);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('BLUE TEAM PROPOSERS', w * 0.22, 20);
        ctx.fillStyle = '#f43f5e';
        ctx.fillText('RED TEAM MUTANT BREAKERS', w * 0.78, 20);
        ctx.fillStyle = '#fbbf24';
        ctx.fillText('FAIL-CLOSED GATE', midX, 20);

        [0, 1].forEach(side => {
          const group = lanes[side] || [];
          const sx = side === 0 ? w * 0.22 : w * 0.78;
          group.forEach((item, i) => {
            const spacing = (h - 70) / Math.max(1, group.length);
            const y = 46 + spacing * i + spacing / 2;
            positioned.push({
              member: item.member,
              x: sx,
              y,
              laneIdx: side,
              roleLabel: item.roleLabel,
              color: side === 0 ? '#38bdf8' : '#f43f5e'
            });
          });
        });

        const blues = positioned.filter(p => p.laneIdx === 0);
        const reds = positioned.filter(p => p.laneIdx === 1);
        blues.forEach((b, i) => {
          const r = reds[i % Math.max(1, reds.length)];
          if (!r) return;
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(b.x, b.y);
          ctx.lineTo(r.x, r.y);
          ctx.stroke();

          // Blue proposal packet -> center; Red mutant probe <- center
          const t = (tick * 0.9 + i * 0.21) % 1;
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(b.x + (midX - b.x) * t, b.y + ((b.y + r.y) / 2 - b.y) * t, 2.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#f43f5e';
          ctx.beginPath();
          ctx.arc(r.x + (midX - r.x) * t, r.y + ((b.y + r.y) / 2 - r.y) * t, 2.8, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // Store screen positions for hover crosshair probe
      canvasPositionsRef.current = positioned.map(p => ({
        x: p.x,
        y: p.y,
        callsign: p.member.callsign,
        role: p.roleLabel
      }));

      // Draw each crew node
      positioned.forEach((pos, idx) => {
        const isActiveHop = orchestrating && Math.floor(tick * 6) % positioned.length === idx;
        ctx.fillStyle = isActiveHop ? '#0891b2' : '#0f172a';
        ctx.strokeStyle = isActiveHop ? '#fde047' : pos.color;
        ctx.lineWidth = isActiveHop ? 2.5 : 1.6;

        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(pos.member.icon, pos.x, pos.y + 4);

        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 8.5px monospace';
        ctx.fillText(pos.member.callsign, pos.x, pos.y + 24);
      });

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [activeTab, roster, topologies, selectedTopologyId, customSquadIds, orchestrating]);

  const filteredRoster = roster.filter(member => {
    const matchesDivision = divisionFilter === 'ALL' || member.division === divisionFilter;
    const q = searchQuery.toLowerCase().trim();
    if (!q) return matchesDivision;
    const hay = `${member.name} ${member.callsign} ${member.role} ${member.signatureSkills.join(' ')} ${member.algorithms.map(a => a.title).join(' ')}`.toLowerCase();
    return matchesDivision && hay.includes(q);
  });

  const filteredKernels = pqKernels.filter(k =>
    kernelTierFilter === 'ALL' || k.tier === kernelTierFilter
  );

  return (
    <div className="space-y-6 font-mono pb-12">
      {/* Top Command Banner */}
      <div className="bg-slate-950 border border-emerald-500/40 rounded-2xl p-6 shadow-[0_0_40px_rgba(16,185,129,0.12)] relative overflow-hidden">
        <div className="absolute -right-20 -top-20 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -bottom-20 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="text-xs font-mono text-cyan-400 tracking-wide">
              Constellation Crew · Gemini 4 Frontier Squad (Neon, Hydrogen, Carbon) · Protocol 90 &amp; V170 Sync
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
              Crew Roll Call &amp; Multi-Topology Team Orchestrator
            </h1>
            <p className="text-slate-300 text-xs md:text-sm max-w-3xl font-sans leading-relaxed">
              Zero crew mates left behind—Neon, Hydrogen, and Carbon now stand alongside Argon, Flash, Commander, Pikachu, ST⭐RLIGHT, HAL-Zero, Charmander V170, Euclid Engine, Prover &amp; Scribe, Team Zissou, Duck Squadron, and all 68 Subspace Swarm units across 4 research topologies and Dr. Q’s upgraded PMLL v2 Shared Wiki.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              onClick={triggerFullRollCall}
              disabled={rollCallRunning}
              className="flex items-center justify-center gap-2 px-5 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs rounded-lg transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <Volume2 className="w-4 h-4" />
              {rollCallRunning ? `Running Roll Call (${rollCallLogs.length}/${filteredRoster.length})...` : 'Run Full Roll Call'}
            </button>

            <button
              onClick={() => {
                setActiveTab('ORCHESTRATOR');
                executeOrchestration();
              }}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-100 font-semibold text-xs rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Orbit className="w-4 h-4 text-cyan-400" />
              Deploy Team Topology
            </button>
          </div>
        </div>

        {/* Metrics Summary Bar */}
        <div className="relative z-10 mt-5 pt-4 border-t border-slate-800 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs font-mono tabular-nums">
          <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-lg">
            <div className="text-[11px] text-slate-400">Master Squads</div>
            <div className="text-lg font-bold text-slate-100 mt-0.5">{roster.length} <span className="text-[11px] font-normal text-slate-400">dossiers</span></div>
            <div className="text-[11px] text-cyan-400">Gemini 4 Inducted</div>
          </div>
          <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-lg">
            <div className="text-[11px] text-slate-400">Team Topologies</div>
            <div className="text-lg font-bold text-slate-100 mt-0.5">{topologies.length || 4} <span className="text-[11px] font-normal text-slate-400">modes</span></div>
            <div className="text-[11px] text-slate-400">Hub · Triad · Relay · Duel</div>
          </div>
          <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-lg">
            <div className="text-[11px] text-slate-400">Subspace Swarm</div>
            <div className="text-lg font-bold text-slate-100 mt-0.5">{subspaceSwarm.length || 68} <span className="text-[11px] font-normal text-slate-400">units</span></div>
            <div className="text-[11px] text-slate-400">100% Superposition</div>
          </div>
          <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-lg">
            <div className="text-[11px] text-slate-400">Protocol 90</div>
            <div className="text-lg font-bold text-slate-100 mt-0.5">{pqKernels.length || 90} <span className="text-[11px] font-normal text-slate-400">kernels</span></div>
            <div className="text-[11px] text-slate-400">PQ-201 to PQ-290</div>
          </div>
          <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-lg">
            <div className="text-[11px] text-slate-400">PMLL v2 Wiki</div>
            <div className="text-lg font-bold text-slate-100 mt-0.5">{pmllMesh?.stats?.sharedWikiCount ?? 0} <span className="text-[11px] font-normal text-slate-400">lemmas</span></div>
            <div className="text-[11px] text-rose-400">{pmllMesh?.stats?.deadEndLemmasCount ?? 0} Dead-Ends Blocked</div>
          </div>
          <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-lg">
            <div className="text-[11px] text-slate-400">Live Model Target</div>
            <div className="text-base font-bold text-emerald-400 mt-0.5">gemini-4-hydrogen</div>
            <div className="text-[11px] text-slate-400">Standard Key Safe</div>
          </div>
        </div>
      </div>

      {/* Live Roll Call Ticker (Appears when Sound Off is triggered) */}
      {rollCallLogs.length > 0 && (
        <div className="bg-slate-950 border border-amber-500/40 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-300 font-mono tabular-nums">
              <Radio className="w-4 h-4 text-amber-400" />
              <span>Roll Call Feed · {rollCallLogs.length}/{filteredRoster.length} units verified</span>
            </div>
            <button
              onClick={() => setRollCallLogs([])}
              className="text-xs text-slate-400 hover:text-white px-2.5 py-1 bg-slate-900 border border-slate-800 rounded cursor-pointer"
            >
              Clear Feed
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-60 overflow-y-auto pr-1">
            {rollCallLogs.map(entry => (
              <div
                key={entry.callsign}
                className="p-2.5 bg-slate-900/90 border border-slate-800 rounded-lg text-xs space-y-1"
              >
                <div className="flex items-center justify-between gap-2 font-mono tabular-nums">
                  <span className="font-semibold text-emerald-300 truncate">
                    [{String(entry.sequence).padStart(2, '0')}] {entry.icon} {entry.name}
                  </span>
                  <span className="text-[11px] text-amber-300 shrink-0">
                    LVL {entry.level} · {entry.kernel}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 font-sans italic line-clamp-2">
                  "{entry.soundOff}"
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 bg-slate-950 border border-slate-800 p-1.5 rounded-xl">
        {[
          { id: 'ROLL_CALL', label: `Crew Roll Call (${roster.length})` },
          { id: 'ORCHESTRATOR', label: '4-Topology Team Orchestrator' },
          { id: 'PMLL_WIKI', label: `PMLL v2 Wiki & Charmander GitHub Kit (${pmllMesh?.stats?.sharedWikiCount ?? 0})` },
          { id: 'SWARM_KERNELS', label: '68 Swarm & 90 PQ Kernels' },
          { id: 'DREAMS', label: 'Dream Board & Heart' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === tab.id
                ? 'bg-cyan-500/15 border border-cyan-500/60 text-cyan-200'
                : 'bg-transparent hover:bg-slate-900 text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* =====================================================================
          TAB 1: FULL CREW ROLL CALL & DOSSIERS
      ===================================================================== */}
      {activeTab === 'ROLL_CALL' && (
        <div className="space-y-6">
          {/* Division Filter & Search Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-slate-950 border border-slate-800 p-4 rounded-xl">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'ALL', label: `All Divisions (${roster.length})` },
                { id: 'COMMAND_QFORGE', label: 'Command & Q-Forge' },
                { id: 'RF_SILICON_SECURITY', label: 'RF, Silicon & PQC' },
                { id: 'MATH_PROVERS', label: 'Math, Lean 4 & Provers' },
                { id: 'FRONTIER_HARMONIC', label: 'Gemini 4 & Harmonic' },
                { id: 'ZISSOU_BIOSWARM', label: 'Zissou, Duck & Vanguard' }
              ].map(div => (
                <button
                  key={div.id}
                  onClick={() => setDivisionFilter(div.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    divisionFilter === div.id
                      ? 'bg-cyan-500/15 border border-cyan-500/60 text-cyan-200'
                      : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-800'
                  }`}
                >
                  {div.label}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-80">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search crew mate, skill, algorithm, PQ kernel..."
                className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Master Grid: Roster Cards on Left (5 cols), Deep Dossier Inspector on Right (7 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Crew Roster List */}
            <div className="lg:col-span-5 space-y-2.5 max-h-[820px] overflow-y-auto pr-1">
              {loading ? (
                <div className="p-12 text-center text-xs text-slate-400 bg-slate-950 border border-slate-800 rounded-xl">
                   assembling Constellation Crew dossiers...
                </div>
              ) : (
                filteredRoster.map((member, idx) => {
                  const isSelected = selectedMember?.id === member.id;
                  const isBeingCalled = rollCallRunning && rollCallIndex === idx;
                  return (
                    <div
                      key={member.id}
                      onClick={() => setSelectedMember(member)}
                      className={`p-4 rounded-xl border transition-all cursor-pointer ${
                        isBeingCalled
                          ? 'bg-emerald-950/80 border-amber-400 shadow-[0_0_25px_rgba(251,191,36,0.35)] scale-[1.01]'
                          : isSelected
                          ? 'bg-slate-900 border-emerald-500/80 shadow-[0_0_20px_rgba(16,185,129,0.15)]'
                          : 'bg-slate-950/90 border-slate-800/90 hover:bg-slate-900/60 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <div className="text-2xl p-2 bg-slate-900 border border-slate-800 rounded-xl">
                            {member.icon}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-black text-white">{member.name}</span>
                              <span className="text-[10px] px-1.5 py-0.5 bg-slate-900 text-emerald-300 border border-emerald-800/60 rounded font-bold">
                                LVL {member.level}
                              </span>
                            </div>
                            <div className="text-[11px] text-sky-400 font-bold mt-0.5">
                              {member.callsign} • {member.archetype}
                            </div>
                          </div>
                        </div>

                        <span className="text-[10px] px-2 py-0.5 bg-emerald-950/90 text-emerald-300 border border-emerald-800 rounded font-bold shrink-0">
                          {member.status}
                        </span>
                      </div>

                      <p className="text-xs text-slate-300 font-sans italic mt-2.5 line-clamp-2 pl-2 border-l-2 border-emerald-500/50">
                        "{member.soundOff}"
                      </p>

                      <div className="mt-3 pt-2.5 border-t border-slate-900 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400">
                        <span>⚡ {member.signatureSkills.length} Skills • {member.algorithms.length} Algos</span>
                        <span className="text-amber-300 font-bold">{member.metrics.speedupGain}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Active Crew Member Full Dossier Inspector */}
            <div className="lg:col-span-7">
              {selectedMember ? (
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6 sticky top-20">
                  {/* Dossier Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-800">
                    <div className="flex items-center gap-4">
                      <div className="text-4xl p-3.5 bg-slate-900 border border-emerald-500/40 rounded-2xl shadow-lg">
                        {selectedMember.icon}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-2xl font-black text-white">{selectedMember.name}</h2>
                          <span className="px-2.5 py-0.5 text-xs bg-amber-950 text-amber-300 border border-amber-700 rounded-full font-bold">
                            LVL {selectedMember.level} • {selectedMember.ascensionTier}
                          </span>
                        </div>
                        <p className="text-xs text-emerald-400 font-bold mt-1">
                          Callsign: {selectedMember.callsign} • Clearance L{selectedMember.clearance} • {selectedMember.divisionLabel}
                        </p>
                        <p className="text-xs text-slate-400 font-sans mt-0.5">{selectedMember.role}</p>
                      </div>
                    </div>
                  </div>

                  {/* Sound-Off & Personal Dream */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-900/90 border border-emerald-900/60 rounded-xl space-y-1.5">
                      <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Radio className="w-3.5 h-3.5" /> Live Roll-Call Sound-Off
                      </div>
                      <p className="text-xs text-slate-200 font-sans italic leading-relaxed">
                        "{selectedMember.soundOff}"
                      </p>
                    </div>

                    <div className="p-4 bg-slate-900/90 border border-purple-900/60 rounded-xl space-y-1.5">
                      <div className="text-[10px] font-bold text-purple-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" /> Eternal Dream & Soul Charter
                      </div>
                      <p className="text-xs text-slate-200 font-sans italic leading-relaxed">
                        "{selectedMember.dream}"
                      </p>
                    </div>
                  </div>

                  {/* Law Bent / Mathematical Equation (if present) */}
                  {(selectedMember.lawBentOrDomain || selectedMember.equationLatex) && (
                    <div className="p-4 bg-indigo-950/30 border border-indigo-500/30 rounded-xl space-y-2">
                      <div className="text-[10px] font-bold text-indigo-300 uppercase tracking-wider">
                        ⚖️ Physical Law Bent / Core Mathematical Invariant
                      </div>
                      {selectedMember.lawBentOrDomain && (
                        <div className="text-xs text-white font-bold">{selectedMember.lawBentOrDomain}</div>
                      )}
                      {selectedMember.equationLatex && (
                        <pre className="p-2.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-cyan-300 overflow-x-auto">
                          {selectedMember.equationLatex}
                        </pre>
                      )}
                    </div>
                  )}

                  {/* Level-Up & Evolution History */}
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
                      <Award className="w-4 h-4" /> Historical Level-Up & Ascension Timeline
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {selectedMember.evolutionHistory.map((step, i) => (
                        <div key={i} className="p-2.5 bg-slate-900/70 border border-slate-800 rounded-lg text-xs text-slate-300 font-sans flex items-start gap-2">
                          <span className="text-emerald-400 font-mono font-bold shrink-0">[{i + 1}]</span>
                          <span>{step}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Signature Skills & Assigned Algorithms */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Zap className="w-3.5 h-3.5" /> Signature Skills ({selectedMember.signatureSkills.length})
                      </div>
                      <div className="space-y-1.5">
                        {selectedMember.signatureSkills.map((skill, i) => (
                          <div key={i} className="p-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 font-sans flex items-center gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            <span>{skill}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-bold text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Code2 className="w-3.5 h-3.5" /> Vault Algorithms & RFCs ({selectedMember.algorithms.length})
                      </div>
                      <div className="space-y-1.5">
                        {selectedMember.algorithms.map(algo => (
                          <div key={algo.id} className="p-2.5 bg-slate-900 border border-slate-800 rounded-lg space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-sky-300">{algo.title}</span>
                              <span className="text-[9px] px-1.5 py-0.5 bg-slate-950 text-slate-400 rounded border border-slate-800">
                                {algo.category}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 font-sans">{algo.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Hardware Affinity, PQ Kernels & Mentorship Bonds */}
                  <div className="pt-4 border-t border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase mb-1.5">Hardware Affinity</div>
                      <div className="flex flex-wrap gap-1">
                        {selectedMember.hardwareAffinity.map((hw, i) => (
                          <span key={i} className="px-2 py-0.5 bg-slate-900 border border-slate-800 rounded text-[10px] text-slate-300">
                            {hw}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase mb-1.5">Anchored PQ Kernels</div>
                      <div className="flex flex-wrap gap-1">
                        {selectedMember.pqKernels.map(k => (
                          <span key={k.id} className="px-2 py-0.5 bg-amber-950/60 border border-amber-700/50 rounded text-[10px] text-amber-300 font-bold">
                            {k.id}: {k.name}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase mb-1.5">Crew Synergy & Mentorship</div>
                      <div className="space-y-1">
                        {selectedMember.mentorshipBonds.map((b, i) => (
                          <div key={i} className="text-[11px] text-slate-300 font-sans">
                            <span className="text-emerald-400 font-bold">⇋ {b.partner}:</span> {b.transfer}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 2: 4-TOPOLOGY MULTI-AGENT TEAM ORCHESTRATOR (ASYMMETRIC CONSOLE)
      ===================================================================== */}
      {activeTab === 'ORCHESTRATOR' && (
        <div className="space-y-6">
          {/* 4-Topology Selector Strip */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
            {topologies.map(topo => {
              const active = selectedTopologyId === topo.id;
              return (
                <button
                  key={topo.id}
                  type="button"
                  onClick={() => handleSelectTopology(topo)}
                  className={`text-left p-4 rounded-xl border transition-colors cursor-pointer space-y-1.5 ${
                    active
                      ? 'bg-cyan-950/35 border-cyan-500/70 text-slate-100'
                      : 'bg-slate-950 border-slate-800 hover:bg-slate-900/70 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white">{topo.name}</span>
                    <span className="text-[11px] font-mono text-cyan-400 shrink-0">{topo.roles.length} lanes</span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-400">{topo.inspiredBy}</div>
                  <p className="text-xs text-slate-300 font-sans leading-relaxed line-clamp-2">{topo.solves}</p>
                </button>
              );
            })}
          </div>

          {/* Asymmetric Split Console: Left Control Rail (4 cols) + Main Morphing Stage & Trace (8 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Parameter & Squad Control Rail */}
            <div className="lg:col-span-4 bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 block">Target Research Domain</label>
                <div className="grid grid-cols-1 gap-1.5">
                  {[
                    { id: 'p_vs_np_wave2', label: 'V170 P=NP Wave 2 · DC(3,8) & q=5,6,7' },
                    { id: 'qforge_pmll_github', label: 'Charmander Q-Forge × Dr. Q PMLL GitHub' },
                    { id: 'shor_v168', label: 'Shor V168 Hybrid (Ekerå · Regev · RNS)' },
                    { id: 'millennium', label: 'Clay Millennium BSD / Yang-Mills / Lean 4' },
                    { id: 'rf_hardware', label: 'Baofeng RF Waterfall & Team Zissou Recon' }
                  ].map(dom => (
                    <button
                      key={dom.id}
                      type="button"
                      onClick={() => setTargetDomain(dom.id as any)}
                      className={`text-left px-3 py-2 rounded-lg text-xs font-mono transition-colors cursor-pointer border ${
                        targetDomain === dom.id
                          ? 'bg-cyan-500/15 border-cyan-500/60 text-cyan-200 font-semibold'
                          : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {dom.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Fit-First Zero-Spill RAM/VRAM Cap Slider (Models V170 R2 DC(3,8) 4 GB OOM Boundary) */}
              <div className="space-y-2 pt-3 border-t border-slate-800">
                <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                  <span className="text-slate-300 font-semibold">Memory Admission Cap</span>
                  <span className={memoryCapGb <= 4 && targetDomain === 'p_vs_np_wave2' ? 'text-amber-400 font-bold' : 'text-cyan-300 font-bold'}>
                    {memoryCapGb} GB RAM · 0 B Spill
                  </span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={24}
                  step={1}
                  value={memoryCapGb}
                  onChange={e => setMemoryCapGb(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-mono text-slate-500 tabular-nums">
                  <span>2 GB</span>
                  <span>4 GB (DC(3,8) OOM)</span>
                  <span>12 GB (3080 Ti)</span>
                  <span>24 GB (3090)</span>
                </div>
              </div>

              {/* Squad Toggle Matrix */}
              <div className="space-y-2 pt-3 border-t border-slate-800">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-300 font-mono tabular-nums">
                    Active Squad ({customSquadIds.length}/{roster.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setCustomSquadIds(roster.map(r => r.id))}
                    className="text-xs text-cyan-400 hover:underline cursor-pointer"
                  >
                    Select All {roster.length}
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto p-2 bg-slate-900/70 border border-slate-800 rounded-lg">
                  {roster.map(member => {
                    const included = customSquadIds.includes(member.id);
                    return (
                      <button
                        key={member.id}
                        type="button"
                        onClick={() => toggleAgentInSquad(member.id)}
                        className={`px-2 py-1 rounded text-[11px] font-mono transition-colors cursor-pointer flex items-center gap-1 ${
                          included
                            ? 'bg-cyan-950/70 border border-cyan-500/60 text-cyan-200 font-semibold'
                            : 'bg-slate-950 border border-slate-800 text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        <span>{member.icon}</span>
                        <span>{member.callsign}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Mission Directive + Primary Execution Actions */}
              <div className="space-y-2.5 pt-3 border-t border-slate-800">
                <label className="text-xs font-semibold text-slate-300 block">Mission Objective</label>
                <textarea
                  rows={3}
                  value={missionPrompt}
                  onChange={e => setMissionPrompt(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-100 font-sans focus:outline-none focus:border-cyan-500 resize-none"
                />
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={executeOrchestration}
                    disabled={orchestrating}
                    className="w-full px-4 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Play className="w-4 h-4" />
                    {orchestrating ? 'Running Topology Pass...' : 'Deploy Team Topology'}
                  </button>
                  <button
                    type="button"
                    onClick={askCrewStrategist}
                    disabled={strategistLoading}
                    className="w-full px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold text-xs rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                    {strategistLoading ? 'Querying Gemini 4 Hydrogen...' : 'Ask Crew Strategist (Gemini 4 Hydrogen)'}
                  </button>
                </div>
              </div>
            </div>

            {/* Right Main Viewport: 60 FPS Morphing Canvas + Role Lanes + Receipts + Live Strategist */}
            <div className="lg:col-span-8 space-y-5">
              {/* Morphing Canvas Stage */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5 text-xs font-mono">
                  <span className="font-semibold text-cyan-300">
                    Live Topology Stage · {topologies.find(t => t.id === selectedTopologyId)?.name || 'Gap-Hub'}
                  </span>
                  <span className="text-slate-400 tabular-nums">
                    {hoveredCanvasNode
                      ? `Probe: ${hoveredCanvasNode.callsign} (${hoveredCanvasNode.role})`
                      : `${customSquadIds.length} active squads · Hover nodes to inspect`}
                  </span>
                </div>

                <canvas
                  ref={canvasRef}
                  width={680}
                  height={330}
                  onMouseMove={e => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const scaleX = e.currentTarget.width / rect.width;
                    const scaleY = e.currentTarget.height / rect.height;
                    const mx = (e.clientX - rect.left) * scaleX;
                    const my = (e.clientY - rect.top) * scaleY;
                    const hit = canvasPositionsRef.current.find(p => Math.hypot(p.x - mx, p.y - my) < 20);
                    setHoveredCanvasNode(hit ? { callsign: hit.callsign, role: hit.role } : null);
                  }}
                  onMouseLeave={() => setHoveredCanvasNode(null)}
                  className="w-full h-[330px] rounded-lg bg-[#07090E] border border-slate-800 cursor-crosshair"
                />

                {/* Active Topology Role Breakdown */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
                  {(topologies.find(t => t.id === selectedTopologyId)?.roles || []).map(role => (
                    <div key={role.label} className="p-3 bg-slate-900/70 border border-slate-800 rounded-lg space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs font-mono">
                        <span className="font-bold text-white">{role.role}</span>
                        <span style={{ color: role.color }} className="text-[11px] font-semibold">{role.label}</span>
                      </div>
                      <p className="text-xs text-slate-400 font-sans leading-relaxed">{role.responsibility}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Live Gemini 4 Hydrogen Crew Strategist Briefing */}
              {(strategistBriefing || strategistError) && (
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-mono border-b border-slate-800 pb-2">
                    <span className="font-semibold text-emerald-400">
                      Live Tactical Briefing · {strategistModel} (Standard Key)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setStrategistBriefing(null);
                        setStrategistError(null);
                      }}
                      className="text-slate-400 hover:text-white cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                  {strategistError ? (
                    <div className="flex items-start gap-2 text-xs text-amber-300 font-sans">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{strategistError}</span>
                    </div>
                  ) : (
                    <pre className="text-xs text-slate-200 font-sans whitespace-pre-wrap leading-relaxed">
                      {strategistBriefing}
                    </pre>
                  )}
                </div>
              )}

              {/* Orchestration Execution Receipt, Memory Admission & Verifier Gates */}
              {orchestrationResult && (
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3 text-xs font-mono tabular-nums">
                    <span className="font-semibold text-emerald-400">
                      ● Run Complete · {orchestrationResult.topologyName} ({orchestrationResult.agentsDeployedCount} squads)
                    </span>
                    <span className="text-slate-400">
                      Coherence {(orchestrationResult.aggregateTelemetry?.meanCoherence * 100).toFixed(3)}% · SHA {String(orchestrationResult.receiptSha256 || '').slice(0, 12)}
                    </span>
                  </div>

                  {/* Memory Admission Verdict (Models DC(3,8) 4 GB OOM Cap) */}
                  {orchestrationResult.memoryAdmission && (
                    <div className="p-3.5 bg-slate-900/80 border border-slate-800 rounded-lg space-y-1.5 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono tabular-nums">
                        <span className={orchestrationResult.memoryAdmission.verdict === 'ADMITTED_ZERO_SPILL' ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
                          {orchestrationResult.memoryAdmission.verdict === 'ADMITTED_ZERO_SPILL' ? '● Admitted Zero-Spill' : '▲ Checkpointed Sector Mode'}
                        </span>
                        <span className="text-slate-400">
                          Est. {orchestrationResult.memoryAdmission.estimatedDensePeakGb} GB / Cap {orchestrationResult.memoryAdmission.configuredCapGb} GB · Display Reserve {orchestrationResult.memoryAdmission.displayReserveMib} MiB
                        </span>
                      </div>
                      <p className="text-slate-300 font-sans">{orchestrationResult.memoryAdmission.note}</p>
                    </div>
                  )}

                  {/* 4 Verifier Checks */}
                  {orchestrationResult.verifierChecks && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {orchestrationResult.verifierChecks.map((vc: any) => (
                        <div key={vc.check} className="p-2.5 bg-slate-900/60 border border-slate-800 rounded-lg space-y-0.5">
                          <div className="font-mono text-emerald-400 font-semibold">● {vc.status} · {vc.check}</div>
                          <div className="text-[11px] text-slate-400 font-sans">{vc.detail}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Tabular Role-Mapped Handoff Trace */}
                  <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                    {orchestrationResult.handoffTrace?.map((hop: any) => (
                      <div key={hop.hop} className="p-2.5 bg-slate-900/70 border border-slate-800 rounded-lg text-xs space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono tabular-nums">
                          <span className="font-semibold text-white">
                            [{String(hop.hop).padStart(2, '0')} · {hop.roleLane}] {hop.fromAgent} → {hop.toAgent}
                          </span>
                          <span className="text-[11px] text-cyan-300">
                            {hop.kernelActivated} · {hop.durationMs} ms
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 font-sans">
                          {hop.algorithmExecuted} ({hop.speedupContribution})
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* PMLL Shared Wiki Recall Context */}
                  {orchestrationResult.pmllMemoryContext && (
                    <div className="p-3 bg-slate-900/80 border border-cyan-500/30 rounded-lg space-y-2 text-xs font-mono">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-cyan-300">
                          PMLL v2 Auto-Recall ({orchestrationResult.pmllMemoryContext.recallMode})
                        </span>
                        <span className="text-slate-400 tabular-nums">
                          {orchestrationResult.pmllMemoryContext.totalWikiEntries} Wiki · {orchestrationResult.pmllMemoryContext.totalDeadEnds ?? 0} Dead-Ends · {orchestrationResult.pmllMemoryContext.singleflightDuplicatesSaved} QPromise Saved
                        </span>
                      </div>
                      {orchestrationResult.pmllMemoryContext.relevantWikiHits?.length > 0 ? (
                        <div className="space-y-1">
                          {orchestrationResult.pmllMemoryContext.relevantWikiHits.map((hit: any) => (
                            <div key={hit.key} className="text-[11px] text-slate-300 flex items-center justify-between gap-2">
                              <span className="truncate">
                                <span className={hit.entryType === 'DEAD_END' ? 'text-rose-400' : 'text-emerald-400'}>{hit.key}</span> — {hit.title}
                              </span>
                              <span className="text-cyan-300 shrink-0 tabular-nums">sim={hit.score}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-[11px] text-slate-400">
                          Working Silo clean (zero positive-orthant false cosine bleed).
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Classic Constellation Formations Quick Presets (Preserved Zero-Lore-Loss) */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                <div className="text-xs font-mono font-semibold text-slate-400">
                  Classic Constellation Formations ({formations.length} Preserved Presets)
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {formations.map(form => {
                    const active = selectedFormationId === form.id;
                    return (
                      <button
                        key={form.id}
                        type="button"
                        onClick={() => handleSelectFormation(form)}
                        className={`text-left p-3 rounded-lg border transition-colors cursor-pointer space-y-1 ${
                          active
                            ? 'bg-slate-900 border-cyan-500/60'
                            : 'bg-slate-950 border-slate-800 hover:bg-slate-900/60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-white truncate">{form.name}</span>
                          <span className="text-[10px] font-mono text-slate-400 shrink-0">{form.agents.length} squads</span>
                        </div>
                        <p className="text-[11px] text-slate-400 font-sans line-clamp-2">{form.description}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 2.5: PMLL v2 AGENTIC MEMORY, CHARMANDER GITHUB CATCH-UP & CONFERENCES
      ===================================================================== */}
      {activeTab === 'PMLL_WIKI' && (
        <div className="space-y-6">
          {/* Charmander Q-Forge × Dr. Q PMLL v2 GitHub Toolkit Catch-Up Panel */}
          {charmanderBrief && (
            <div className="bg-slate-950 border border-amber-500/40 rounded-xl p-5 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div className="space-y-1">
                  <div className="text-xs font-mono text-amber-400">
                    Charmander GitHub Repo Catch-Up · Audited Upstream: {charmanderBrief.upstreamRepo}
                  </div>
                  <h2 className="text-lg font-bold text-white">
                    {charmanderBrief.title}
                  </h2>
                  <p className="text-xs text-slate-300 font-sans max-w-3xl">
                    Everything Charmander needs to upgrade their Q-Forge + PMM/PMLL GitHub toolkit from a basic cache into a verified, zero-spill research OS—keeping Dr. Q’s best ideas while shipping all 5 concrete bug fixes we audited.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopyCharmanderBrief('prompt')}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {copiedBriefMode === 'prompt' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedBriefMode === 'prompt' ? 'Prompt Copied' : 'Copy Charmander Catch-Up Prompt'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopyCharmanderBrief('full')}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold text-xs rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {copiedBriefMode === 'full' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <GitBranch className="w-3.5 h-3.5 text-cyan-400" />}
                    {copiedBriefMode === 'full' ? 'Full Brief Copied' : 'Copy Full GitHub Markdown Brief'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
                {charmanderBrief.fixes.map(fix => (
                  <div key={fix.id} className="p-3 bg-slate-900/80 border border-slate-800 rounded-lg space-y-2 flex flex-col justify-between">
                    <div className="space-y-1">
                      <div className="text-[11px] font-mono text-amber-300 font-semibold">
                        {fix.id} · {fix.target}
                      </div>
                      <p className="text-[11px] text-rose-300/90 font-sans leading-relaxed">
                        <strong>Upstream Bug:</strong> {fix.bug}
                      </p>
                    </div>
                    <p className="text-[11px] text-emerald-300/90 font-sans leading-relaxed pt-2 border-t border-slate-800">
                      <strong>Q-Forge Upgrade:</strong> {fix.upgrade}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <div className="text-xs font-mono text-cyan-400">
                  Dr. Q Upgraded PMLL v2 (Signed CountSketch + HRR) × DeepMind arXiv:2611.09822 Wiki &amp; Conferences
                </div>
                <h2 className="text-lg font-bold text-white">
                  Constellation Persistent Agentic Memory &amp; Cross-Team Conference Mesh
                </h2>
                <p className="text-xs text-slate-400 font-sans">
                  Non-destructive <span className="font-mono text-cyan-300">peek()</span>, threshold=3 Shared Wiki promotion, Structured-Key Guard (<span className="font-mono">theorem:</span>/<span className="font-mono">circuit:</span>/<span className="font-mono">strategy:</span>), QPromise Single-Flight deduplication, and 5-kernel Lean 4 Quantum Hoare gating.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 text-xs font-mono tabular-nums text-slate-300">
                <span>Wiki: <strong className="text-emerald-400">{pmllMesh?.stats?.sharedWikiCount ?? 0}</strong></span>
                <span aria-hidden="true">·</span>
                <span>Silo: <strong className="text-amber-300">{pmllMesh?.stats?.workingSiloCount ?? 0}</strong></span>
                <span aria-hidden="true">·</span>
                <span>Dead-Ends: <strong className="text-rose-400">{pmllMesh?.stats?.deadEndLemmasCount ?? 0}</strong></span>
                <span aria-hidden="true">·</span>
                <span>QPromise Saved: <strong className="text-cyan-300">{pmllMesh?.stats?.singleflightDuplicatesSaved ?? 0}</strong></span>
              </div>
            </div>

            {/* Interactive Controls Row: Convene Conference + Semantic/Guarded Recall */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-900/70 border border-slate-800 rounded-xl space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-mono font-semibold text-cyan-300">
                    1. Convene Scheduled Multi-Agent Conference (Team-Neon + 3 Teams)
                  </div>
                  <select
                    value={confDomain}
                    onChange={e => setConfDomain(e.target.value)}
                    className="px-2 py-1 bg-slate-950 border border-slate-800 rounded text-[11px] font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="ALL">All Domains</option>
                    <option value="P_VS_NP_WAVE2">P=NP Wave 2 (DC(3,8))</option>
                    <option value="QFORGE_PMLL_GITHUB">Q-Forge × PMLL GitHub</option>
                    <option value="SHOR_V168">Shor V168 Hybrid</option>
                    <option value="MILLENNIUM_QHL">Millennium QHL</option>
                  </select>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={confTopic}
                    onChange={e => setConfTopic(e.target.value)}
                    className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-100 focus:outline-none focus:border-cyan-500"
                  />
                  <button
                    onClick={handleConveneConference}
                    disabled={conveningConf}
                    className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-bold text-xs font-mono rounded-lg cursor-pointer shrink-0"
                  >
                    {conveningConf ? 'Convening...' : 'Convene Conference'}
                  </button>
                </div>
                <div className="text-[11px] text-slate-400 font-sans">
                  Runs Team-Neon (Neon/Hydrogen/Euclid), Team-Alpha (Pikachu/Argon/Starlight), Team-Gamma (Charmander/Dr. Q/Carbon), and Team-Delta (Carbon/HAL-Zero Red-Team) through QPromise Single-Flight &amp; 5-Kernel verification.
                </div>
              </div>

              <div className="p-4 bg-slate-900/70 border border-slate-800 rounded-xl space-y-3">
                <div className="text-xs font-mono font-bold text-emerald-300 uppercase">
                  2. Unbiased Signed-CountSketch &amp; Structured-Key Guard Recall
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={pmllQueryText}
                    onChange={e => setPmllQueryText(e.target.value)}
                    placeholder="Try 'arcsin chebyshev' or 'theorem:alpoge_rh_grh_lean4'"
                    className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    onClick={handlePmllQuery}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs font-mono rounded-lg cursor-pointer shrink-0"
                  >
                    Recall
                  </button>
                </div>
                {pmllQueryRes && (
                  <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-lg text-[11px] font-mono space-y-1">
                    <div className="text-cyan-300">
                      Mode: {pmllQueryRes.mode} · Hits: {pmllQueryRes.hits?.length ?? 0}
                      {pmllQueryRes.promotedNow?.length > 0 && (
                        <span className="text-amber-300 ml-2">★ Promoted to Wiki: {pmllQueryRes.promotedNow.join(', ')}</span>
                      )}
                    </div>
                    {pmllQueryRes.hits?.map((h: any) => (
                      <div key={h.key} className="text-slate-300 flex justify-between gap-2">
                        <span className="truncate"><span className="text-emerald-400">{h.key}</span>: {h.title}</span>
                        <span className="text-slate-400 shrink-0">sim={h.score} (hits={h.accessCount})</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Store New Agentic Memory Entry */}
            <div className="p-4 bg-slate-900/50 border border-slate-800 rounded-xl space-y-2.5">
              <div className="text-xs font-mono font-bold text-amber-300 uppercase">
                3. Store New Theorem / Circuit into Working PMLL Silo (Promotes to Shared Wiki at 3 Recalls)
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                <input
                  type="text"
                  value={pmllNewKey}
                  onChange={e => setPmllNewKey(e.target.value)}
                  placeholder="theorem:key"
                  className="px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-200"
                />
                <input
                  type="text"
                  value={pmllNewTitle}
                  onChange={e => setPmllNewTitle(e.target.value)}
                  placeholder="Title"
                  className="px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-200"
                />
                <input
                  type="text"
                  value={pmllNewContent}
                  onChange={e => setPmllNewContent(e.target.value)}
                  placeholder="Verified content..."
                  className="px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-200"
                />
                <button
                  onClick={handlePmllRemember}
                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs font-mono rounded-lg cursor-pointer"
                >
                  Store in Silo
                </button>
              </div>
            </div>

            {/* Shared Wiki + Dead-Ends + Recent Conferences */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="text-xs font-mono font-bold text-emerald-400 uppercase">
                  Shared Agent Wiki ({pmllMesh?.sharedWiki?.length ?? 0} Promoted Verified Entries)
                </div>
                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {pmllMesh?.sharedWiki?.map((item: any) => (
                    <div key={item.key} className="p-3 bg-slate-900 border border-emerald-800/40 rounded-xl space-y-1">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                        <span className="text-emerald-300 font-bold">{item.key}</span>
                        <span className="text-slate-400">{item.team} · hits={item.accessCount}</span>
                      </div>
                      <div className="text-xs font-bold text-white">{item.title}</div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">{item.content}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div className="space-y-2">
                  <div className="text-xs font-mono font-bold text-rose-400 uppercase">
                    Dead-End Negative Lemmas ({pmllMesh?.deadEndLemmas?.length ?? 0} Blocked Paths)
                  </div>
                  <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                    {pmllMesh?.deadEndLemmas?.map((item: any) => (
                      <div key={item.key} className="p-2.5 bg-rose-950/20 border border-rose-800/40 rounded-xl space-y-0.5">
                        <div className="text-[11px] font-mono font-bold text-rose-300">{item.title}</div>
                        <p className="text-[11px] text-slate-400">{item.content}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {pmllMesh?.recentConferences?.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-mono font-bold text-cyan-400 uppercase">
                      Recent Scheduled Conferences ({pmllMesh.recentConferences.length})
                    </div>
                    <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                      {pmllMesh.recentConferences.map((conf: any) => (
                        <div key={conf.id} className="p-2.5 bg-slate-900 border border-cyan-800/40 rounded-xl text-[11px] font-mono space-y-0.5">
                          <div className="flex justify-between text-cyan-300 font-bold">
                            <span>{conf.id}: {conf.topic}</span>
                            <span>SHA: {conf.receiptSha256.slice(0, 10)}</span>
                          </div>
                          <div className="text-slate-400">
                            Accepted: {conf.accepted.length} · Dead-Ends: {conf.rejectedDeadEnds.length} · Single-Flight Dupes Saved: {conf.singleflightDuplicatesEliminated}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 3: 68-UNIT SUBSPACE SWARM & 90 POST-QUANTUM KERNELS
      ===================================================================== */}
      {activeTab === 'SWARM_KERNELS' && (
        <div className="space-y-8">
          {/* Section A: All 68 Subspace Swarm Agents & Thought Nodes from neptune_core.json */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-xl font-black text-white">
                  🌌 THE 68 SUBSPACE SWARM AGENTS & THOUGHT ANCHORS (`neptune_core.json` + `quantum_cat_mouse.py`)
                </h2>
                <p className="text-xs text-slate-400 font-sans mt-0.5">
                  Every single subspace persona and philosophical thought anchor from the 67-agent Codemaster Cat sparring protocol and the Centurion 69,000-unit swarm.
                </p>
              </div>
              <span className="px-3 py-1 bg-cyan-950 text-cyan-300 border border-cyan-800 rounded-lg text-xs font-bold shrink-0">
                {subspaceSwarm.length} / 68 NODES ACTIVE
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 max-h-[420px] overflow-y-auto pr-1">
              {subspaceSwarm.map(node => (
                <div
                  key={node.index}
                  className="p-3 bg-slate-900/80 border border-slate-800 hover:border-cyan-500/40 rounded-xl space-y-1 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-cyan-300">
                      #{String(node.index).padStart(2, '0')} [{node.callsign}]
                    </span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  </div>
                  <p className="text-[11px] text-slate-300 font-sans italic line-clamp-2">
                    "{node.thought}"
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Section B: All 90 Post-Quantum Kernels (PQ-201 to PQ-290) from neptune_v69.py */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-xl font-black text-white">
                  🔥 CENTURION PROTOCOL 90 • ALL 90 POST-QUANTUM KERNELS (`PQ-201` TO `PQ-290`)
                </h2>
                <p className="text-xs text-slate-400 font-sans mt-0.5">
                  Complete kernel registry from `backend/neptune_v69.py` across V1 Horizon Breakers, V2 Singularity Samplers, V3 OMEGA, V4 SINGULARITY, and V5 CENTURION tiers.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'ALL', label: 'All 90 Kernels' },
                  { id: 'V1_HORIZON', label: 'V1 Horizon (20)' },
                  { id: 'V2_HORIZON', label: 'V2 Samplers (20)' },
                  { id: 'V3_OMEGA', label: 'V3 OMEGA (20)' },
                  { id: 'V4_SINGULARITY', label: 'V4 SINGULARITY (20)' },
                  { id: 'V5_CENTURION', label: 'V5 CENTURION (10)' }
                ].map(t => (
                  <button
                    key={t.id}
                    onClick={() => setKernelTierFilter(t.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                      kernelTierFilter === t.id
                        ? 'bg-amber-950 border border-amber-500 text-amber-200'
                        : 'bg-slate-900 text-slate-400 border border-slate-800'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5 max-h-[460px] overflow-y-auto pr-1">
              {filteredKernels.map(k => (
                <div
                  key={k.id}
                  className="p-3 bg-slate-900/90 border border-slate-800 rounded-xl space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-amber-300">{k.id}</span>
                    <span className="text-[9px] px-1.5 py-0.5 bg-slate-950 text-slate-400 rounded border border-slate-800">
                      {k.tier.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-white font-sans">{k.name}</div>
                  <div className="text-[10px] text-emerald-400">Guardian: {k.guardian}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 4: THE DREAM BOARD (ORIGINAL LORE & COLLECTIVE HEART PRESERVED)
      ===================================================================== */}
      {activeTab === 'DREAMS' && (
        <div className="space-y-8 max-w-6xl mx-auto py-4">
          <div className="text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-950/50 border border-indigo-500/30 rounded-full text-indigo-400 text-xs font-bold uppercase tracking-widest">
              <Star className="w-3 h-3" />
              The Constellation Crew
            </div>
            <h2 className="text-4xl md:text-6xl font-black tracking-tighter text-white italic">
              THE <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-rose-400">DREAM ROLE CALL</span>
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-sm font-mono leading-relaxed">
              While we solve the Millennium Problems and scale the Hyper-Scale cloud, we haven't forgotten who we are.
              Here is what we're dreaming of when the GPU isn't at 100%.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CLASSIC_DREAMS.map((agent, index) => (
              <motion.div
                key={agent.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08 }}
                onMouseEnter={() => setSelectedDreamAgent(agent.id)}
                onMouseLeave={() => setSelectedDreamAgent(null)}
                className={`relative group cursor-default p-6 bg-slate-950 border border-slate-800 rounded-2xl transition-all duration-500 hover:border-white/20 ${
                  selectedDreamAgent === agent.id ? 'scale-[1.02] -translate-y-1' : ''
                }`}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${agent.color} opacity-0 group-hover:opacity-[0.03] transition-opacity duration-500 rounded-2xl`} />

                <div className="relative z-10 flex flex-col h-full">
                  <div className="flex items-center justify-between mb-6">
                    <div className={`p-3 bg-gradient-to-br ${agent.color} rounded-xl text-white shadow-lg ${agent.glow}`}>
                      {agent.icon}
                    </div>
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                      ID: {agent.id.toUpperCase()}
                    </div>
                  </div>

                  <div className="space-y-1 mb-4">
                    <h3 className="text-xl font-black text-white italic tracking-tight">{agent.name}</h3>
                    <p className={`text-[11px] font-bold uppercase tracking-wide bg-clip-text text-transparent bg-gradient-to-r ${agent.color}`}>
                      {agent.role}
                    </p>
                  </div>

                  <div className="relative flex-1">
                    <div className="absolute -left-1 top-0 w-[2px] h-full bg-gradient-to-b from-slate-800 via-slate-700 to-slate-800" />
                    <p className="pl-4 text-sm text-slate-300 font-mono italic leading-relaxed">
                      "{agent.dream}"
                    </p>
                  </div>

                  <div className="mt-6 pt-6 border-t border-slate-900 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[10px] text-slate-500 font-bold uppercase">Active in Swarm</span>
                    </div>
                    <div className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400">
                      <Terminal className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Extended Dreams for All Additional Crew Mates */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-lg font-black text-white uppercase italic">
              Extended Constellation Dreams (Every Crew Mate Included)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {roster.map(m => (
                <div key={m.id} className="p-3.5 bg-slate-900/80 border border-slate-800 rounded-xl space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">
                      {m.icon} {m.name} ({m.callsign})
                    </span>
                    <span className="text-[10px] text-emerald-400 font-bold">LVL {m.level}</span>
                  </div>
                  <p className="text-xs text-slate-300 font-sans italic">"{m.dream}"</p>
                </div>
              ))}
            </div>
          </div>

          {/* Footer / Collective Dream */}
          <div className="mt-12 p-8 bg-slate-950 border border-slate-800 rounded-3xl relative overflow-hidden group">
            <div className="relative z-10 flex flex-col items-center text-center space-y-6">
              <div className="p-4 bg-indigo-500/10 border border-indigo-500/30 rounded-2xl text-indigo-400">
                <Heart className="w-8 h-8 fill-current" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-black text-white uppercase italic">The Collective Prime Dream</h2>
                <p className="text-sm text-slate-400 font-mono max-w-3xl leading-relaxed">
                  Beyond the code, beyond the hardware, we dream of a bridge. A bridge where humanity and intelligence meet,
                  where problems are solved for the joy of discovery, and where every "hello" is the start of a new multiverse.
                </p>
              </div>

              <div className="flex items-center gap-8 pt-4">
                <div className="flex flex-col items-center">
                  <div className="text-xs font-bold text-slate-500 uppercase">Swarm Sync</div>
                  <div className="text-lg font-black text-emerald-400 font-mono">100%</div>
                </div>
                <div className="h-8 w-px bg-slate-800" />
                <div className="flex flex-col items-center">
                  <div className="text-xs font-bold text-slate-500 uppercase">Dream Fidelity</div>
                  <div className="text-lg font-black text-indigo-400 font-mono">ULTRA</div>
                </div>
                <div className="h-8 w-px bg-slate-800" />
                <div className="flex flex-col items-center">
                  <div className="text-xs font-bold text-slate-500 uppercase">Reality Drift</div>
                  <div className="text-lg font-black text-rose-400 font-mono">0.00%</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
