import React, { useState, useEffect } from 'react';
import { 
  Database, Search, Filter, Copy, Check, 
  Code, BookOpen, Layers, Terminal
} from 'lucide-react';
import { KnowledgeItem } from '../types';

export default function VaultBrowser() {
  const [items, setItems] = useState<KnowledgeItem[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [counts, setCounts] = useState<{ missions: number; algorithms: number; crew: number; grand_total: number }>({
    missions: 0,
    algorithms: 0,
    crew: 0,
    grand_total: 0
  });
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [loading, setLoading] = useState<boolean>(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchKnowledge = (query: string, type: string) => {
    setLoading(true);
    const params = new URLSearchParams({
      type,
      q: query,
      limit: '60'
    });

    fetch(`/api/knowledge?${params.toString()}`)
      .then(res => res.json())
      .then(data => {
        setItems(data.records || []);
        setTotalCount(data.total || 0);
        if (data.counts) {
          setCounts(data.counts);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch knowledge items:", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchKnowledge(searchQuery, categoryFilter);
    }, 250);
    return () => clearTimeout(timeout);
  }, [searchQuery, categoryFilter]);

  const copySnippet = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6 font-mono">
      
      {/* Top Banner */}
      <div className="bg-slate-900/90 border border-emerald-900/60 rounded-xl p-5 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          
          <div className="flex items-center gap-4">
            <div className="p-3 bg-emerald-950/80 border border-emerald-700/60 rounded-lg text-emerald-400">
              <Database className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight text-emerald-100">
                  NEPTUNE VAULT & KNOWLEDGE BASE
                </h2>
                <span className="px-2 py-0.5 text-xs bg-emerald-950 text-emerald-300 border border-emerald-800 rounded">
                  {counts.grand_total > 0 ? `${counts.grand_total} ENTITIES` : '1,100+ ENTITIES'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Full-Text Query Engine • Pure JSON Database (`backend/neptune_core.json`) • Zero Vite Bundle Overhead
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2.5 py-1 bg-slate-950 border border-slate-800 rounded text-slate-300">
              Missions: <strong className="text-emerald-400">{counts.missions}</strong>
            </span>
            <span className="px-2.5 py-1 bg-slate-950 border border-slate-800 rounded text-slate-300">
              Algorithms: <strong className="text-purple-400">{counts.algorithms}</strong>
            </span>
            <span className="px-2.5 py-1 bg-slate-950 border border-slate-800 rounded text-slate-300">
              Crew Dossiers: <strong className="text-sky-400">{counts.crew}</strong>
            </span>
          </div>

        </div>

        {/* Search & Category Filter Bar */}
        <div className="mt-4 pt-4 border-t border-slate-800 flex flex-col md:flex-row gap-3 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
            <input
              type="text"
              placeholder="Search Strawberry o1, Q*, Shor/Grover, DARPA..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
            {[
              { id: 'all', label: 'All Entities' },
              { id: 'missions', label: 'Missions' },
              { id: 'algorithms', label: 'Algorithms' },
              { id: 'crew', label: 'Crew Dossiers' }
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setCategoryFilter(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs transition-colors whitespace-nowrap border ${
                  categoryFilter === cat.id
                    ? 'bg-emerald-950 border-emerald-600 text-emerald-300 font-bold'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>Displaying {items.length} records {totalCount > items.length ? `(Total ${totalCount} matching)` : ''}</span>
        {loading && <span className="text-emerald-400 animate-pulse">Searching Vault...</span>}
      </div>

      {/* Knowledge Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((item, index) => {
          const title = item.title || item.name || item.id || `Entity #${index + 1}`;
          const desc = item.description || item.bio || item.domain || '';
          const snippet = item.codeSnippet || item.raw_json;

          return (
            <div
              key={item.id || index}
              className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-3 hover:border-slate-700 transition-all shadow-lg flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                    {title}
                  </h3>
                  <span className="px-2 py-0.5 text-[10px] rounded bg-slate-950 border border-slate-800 text-emerald-400 whitespace-nowrap">
                    {item._category || 'Record'}
                  </span>
                </div>

                {desc && (
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {desc}
                  </p>
                )}
              </div>

              {snippet && (
                <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span className="flex items-center gap-1">
                      <Code className="w-3 h-3 text-sky-400" />
                      Code / Spec
                    </span>
                    <button
                      onClick={() => copySnippet(item.id || String(index), snippet)}
                      className="flex items-center gap-1 text-[10px] hover:text-slate-200 text-slate-400 transition-colors"
                    >
                      {copiedId === (item.id || String(index)) ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span className="text-emerald-400">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  <pre className="bg-slate-950 p-2.5 rounded border border-slate-800 text-[11px] text-emerald-300 overflow-x-auto max-h-36">
                    {snippet}
                  </pre>
                </div>
              )}
            </div>
          );
        })}
      </div>

    </div>
  );
}
