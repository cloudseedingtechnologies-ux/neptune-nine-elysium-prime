import React, { useState, useEffect } from 'react';
import { 
  Search, Database, Book, Users, Code, Info, 
  ChevronRight, Filter, Download, Zap, Terminal,
  Cpu, Activity, ShieldAlert, Sparkles, RefreshCw
} from 'lucide-react';

interface KnowledgeRecord {
  name: string;
  type: string;
  description: string;
  coreMechanism?: string;
  impactArea?: string;
  consensusTactic?: string;
  abstract?: string;
  targetAudience?: string;
  insight?: string;
  agent?: string;
  _category: string;
  [key: string]: any;
}

interface KnowledgeStats {
  missions: number;
  algorithms: number;
  crew: number;
  grand_total: number;
}

export default function Vault() {
  const [query, setQuery] = useState('');
  const [type, setType] = useState('all');
  const [records, setRecords] = useState<KnowledgeRecord[]>([]);
  const [stats, setStats] = useState<KnowledgeStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<KnowledgeRecord | null>(null);

  useEffect(() => {
    fetchKnowledge();
  }, [type]);

  const fetchKnowledge = async (searchQuery: string = query) => {
    setLoading(true);
    try {
      const url = new URL('/api/knowledge', window.location.origin);
      url.searchParams.append('type', type);
      if (searchQuery) url.searchParams.append('q', searchQuery);
      
      const res = await fetch(url.toString());
      const data = await res.json();
      setRecords(data.records || []);
      setStats(data.counts || null);
    } catch (err) {
      console.error('Failed to fetch vault data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchKnowledge();
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto font-mono text-slate-200">
      
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden shadow-xl">
        <div className="absolute -right-20 -top-20 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5 text-indigo-400" />
              <h1 className="text-2xl font-bold tracking-tight text-white uppercase">The Neptune Vault</h1>
            </div>
            <p className="text-sm text-slate-400">
              Querying 1,100+ entities of lore, radio algorithms, and agent dossiers from <code className="text-xs bg-slate-800 px-1 py-0.5 rounded text-indigo-300">neptune_core.json</code>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {stats && (
              <>
                <div className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg flex items-center gap-2">
                  <Book className="w-3.5 h-3.5 text-amber-400" />
                  <span className="text-xs font-bold text-slate-300">{stats.missions} Missions</span>
                </div>
                <div className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg flex items-center gap-2">
                  <Code className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="text-xs font-bold text-slate-300">{stats.algorithms} Algorithms</span>
                </div>
                <div className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-xs font-bold text-slate-300">{stats.crew} Crew Members</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="mt-6 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search algorithms, lore, crew dossiers, hardware targets..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none transition"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold rounded-xl transition shadow-lg shadow-indigo-950/40"
          >
            Search
          </button>
        </form>

        {/* Filters */}
        <div className="flex items-center gap-2 mt-4 overflow-x-auto pb-1">
          {[
            { id: 'all', label: 'All Knowledge', icon: <Database className="w-3.5 h-3.5" /> },
            { id: 'missions', label: 'Missions & Challenges', icon: <Book className="w-3.5 h-3.5" /> },
            { id: 'algorithms', label: 'Algorithms & Physics', icon: <Code className="w-3.5 h-3.5" /> },
            { id: 'crew', label: 'Crew Dossiers', icon: <Users className="w-3.5 h-3.5" /> }
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setType(f.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-all whitespace-nowrap border ${
                type === f.id
                  ? 'bg-indigo-900/60 text-indigo-200 border-indigo-700/80 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border-transparent'
              }`}
            >
              {f.icon}
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Results List */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest">
              Knowledge Entities ({records.length})
            </h2>
            {loading && <RefreshCw className="w-3 h-3 text-indigo-400 animate-spin" />}
          </div>

          <div className="space-y-2 max-h-[700px] overflow-y-auto pr-2 custom-scrollbar">
            {records.length === 0 ? (
              <div className="p-12 text-center bg-slate-900/50 border border-slate-800 border-dashed rounded-2xl text-slate-500">
                <Search className="w-10 h-10 mx-auto mb-3 opacity-20" />
                <p className="text-sm">No records found matching your query.</p>
              </div>
            ) : (
              records.map((r, i) => (
                <div
                  key={i}
                  onClick={() => setSelectedRecord(r)}
                  className={`p-4 rounded-xl border cursor-pointer transition group ${
                    selectedRecord?.id === r.id || selectedRecord?.name === (r.name || r.title) 
                      ? 'bg-indigo-950/40 border-indigo-500/50 ring-1 ring-indigo-500/20' 
                      : 'bg-slate-900/70 border-slate-800 hover:border-slate-700 hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-[10px] font-bold text-indigo-400 uppercase tracking-tight">{r._category}</div>
                      <h3 className="text-sm font-bold text-white group-hover:text-indigo-300 transition-colors">{r.name || r.title}</h3>
                    </div>
                    <ChevronRight className={`w-4 h-4 transition-transform ${selectedRecord?.id === r.id || selectedRecord?.name === (r.name || r.title) ? 'rotate-90 text-indigo-400' : 'text-slate-600 group-hover:text-slate-400'}`} />
                  </div>
                  <p className="text-xs text-slate-400 mt-2 line-clamp-2 italic leading-relaxed">
                    "{r.description || r.abstract || 'Classified neptune core entry.'}"
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Detailed View */}
        <div className="lg:col-span-7">
          {selectedRecord ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl sticky top-6">
              <div className="flex items-center justify-between mb-6">
                <div className="space-y-1">
                  <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded text-[10px] font-bold uppercase tracking-wider">
                    {selectedRecord._category}
                  </span>
                  <h2 className="text-2xl font-bold text-white tracking-tight">{selectedRecord.name || selectedRecord.title}</h2>
                </div>
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl">
                  {selectedRecord._category.includes('Algorithm') ? <Code className="w-6 h-6 text-cyan-400" /> : 
                   selectedRecord._category.includes('Crew') ? <Users className="w-6 h-6 text-emerald-400" /> : 
                   <Book className="w-6 h-6 text-amber-400" />}
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-slate-950 p-5 rounded-xl border border-slate-800/50 border-l-4 border-l-indigo-500">
                  <p className="text-sm text-slate-300 italic leading-relaxed">
                    "{selectedRecord.description || selectedRecord.abstract || 'Information restricted to constellation command level.'}"
                  </p>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                  {selectedRecord.author && (
                    <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                      <div className="text-[9px] text-slate-500 font-bold uppercase mb-1">Author</div>
                      <div className="text-xs text-emerald-400 font-bold line-clamp-1">{selectedRecord.author}</div>
                    </div>
                  )}
                  {selectedRecord.field && (
                    <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                      <div className="text-[9px] text-slate-500 font-bold uppercase mb-1">Field</div>
                      <div className="text-xs text-sky-400 font-bold line-clamp-1">{selectedRecord.field}</div>
                    </div>
                  )}
                  {selectedRecord.status && (
                    <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                      <div className="text-[9px] text-slate-500 font-bold uppercase mb-1">Status</div>
                      <div className="text-xs text-amber-400 font-bold line-clamp-1">{selectedRecord.status}</div>
                    </div>
                  )}
                  {selectedRecord.year && (
                    <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                      <div className="text-[9px] text-slate-500 font-bold uppercase mb-1">Year</div>
                      <div className="text-xs text-indigo-400 font-bold line-clamp-1">{selectedRecord.year}</div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedRecord.coreMechanism && (
                    <div className="space-y-2">
                      <div className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1.5">
                        <Zap className="w-3 h-3" /> Core Mechanism
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/50 p-3 rounded-lg border border-slate-800">
                        {selectedRecord.coreMechanism}
                      </p>
                    </div>
                  )}
                  {selectedRecord.impactArea && (
                    <div className="space-y-2">
                      <div className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1.5">
                        <Activity className="w-3 h-3" /> Impact Area
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/50 p-3 rounded-lg border border-slate-800">
                        {selectedRecord.impactArea}
                      </p>
                    </div>
                  )}
                  {selectedRecord.consensusTactic && (
                    <div className="space-y-2">
                      <div className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1.5">
                        <ShieldAlert className="w-3 h-3" /> Consensus Tactic
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/50 p-3 rounded-lg border border-slate-800">
                        {selectedRecord.consensusTactic}
                      </p>
                    </div>
                  )}
                  {selectedRecord.targetAudience && (
                    <div className="space-y-2">
                      <div className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1.5">
                        <Users className="w-3 h-3" /> Target Audience
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/50 p-3 rounded-lg border border-slate-800">
                        {selectedRecord.targetAudience}
                      </p>
                    </div>
                  )}
                </div>

                {selectedRecord.crewTakeaway && (
                  <div className="space-y-3 pt-4 border-t border-slate-800">
                    <div className="text-xs font-bold text-amber-400 flex items-center gap-2">
                      <Sparkles className="w-4 h-4" /> Agent Insight Log
                    </div>
                    <div className="bg-amber-950/10 border border-amber-900/30 p-4 rounded-xl relative">
                      <div className="absolute top-3 right-3 text-[10px] font-bold text-amber-700/50">SECURE LOG</div>
                      <p className="text-xs text-amber-200/80 leading-relaxed font-mono">
                        {selectedRecord.crewTakeaway}
                      </p>
                    </div>
                  </div>
                )}

                {/* Technical Specs Footer */}
                <div className="flex flex-wrap gap-2 pt-6">
                  {selectedRecord.hardwareTarget && (
                    <div className="px-3 py-1 bg-slate-950 border border-slate-800 rounded-lg text-[10px] text-slate-400">
                      HW: <span className="text-cyan-400">{selectedRecord.hardwareTarget}</span>
                    </div>
                  )}
                  {selectedRecord.googleDomain && (
                    <div className="px-3 py-1 bg-slate-950 border border-slate-800 rounded-lg text-[10px] text-slate-400">
                      DOMAIN: <span className="text-indigo-400">{selectedRecord.googleDomain}</span>
                    </div>
                  )}
                  {selectedRecord.type && (
                    <div className="px-3 py-1 bg-slate-950 border border-slate-800 rounded-lg text-[10px] text-slate-400">
                      TYPE: <span className="text-emerald-400">{selectedRecord.type}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[500px] bg-slate-900/30 border border-slate-800 border-dashed rounded-2xl flex flex-col items-center justify-center text-slate-500 space-y-4">
              <Database className="w-16 h-16 opacity-10" />
              <div className="text-center">
                <p className="text-lg font-bold opacity-30 uppercase tracking-widest">Select an entity</p>
                <p className="text-xs opacity-40">To view full dossier and mathematical blueprints</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
