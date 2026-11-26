import React, { useState, useEffect } from 'react';
import { BookOpen, Sparkles, Cpu, Zap, Fingerprint, Activity, Network, ArrowRight, Globe } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';

const DICTIONARY = [
  // APL & Math (Structure & Physics)
  { words: ['silicon', 'sand', 'substrate'], glyph: '⏣', meaning: 'Smart Sand', origin: 'APL' },
  { words: ['quantum', 'qubit', 'superposition'], glyph: '⍙', meaning: 'State Vector', origin: 'APL' },
  { words: ['entanglement', 'entangled', 'spooky'], glyph: '⧎', meaning: 'Non-local', origin: 'Math' },
  { words: ['multiverse', 'universe', 'dimension'], glyph: '⧜', meaning: 'N-Dimensional', origin: 'Math' },
  { words: ['proof', 'math', 'truth', 'qed'], glyph: '⟁', meaning: 'Rigorous Truth', origin: 'Math' },
  
  // Egyptian (Architecture & Entities)
  { words: ['agent', 'ai', 'crew', 'observer'], glyph: '𓁤', meaning: 'Observer (Eye)', origin: 'Egyptian' },
  { words: ['tpu', 'mesh', 'computer', 'server'], glyph: '𓉡', meaning: 'Architecture (House)', origin: 'Egyptian' },
  { words: ['algorithm', 'code', 'script', 'logic'], glyph: '𓆣', meaning: 'Transformation (Scarab)', origin: 'Egyptian' },
  { words: ['radio', 'baofeng', 'sdr', 'rf', 'wave'], glyph: '𓈖', meaning: 'Frequency (Water)', origin: 'Egyptian' },
  { words: ['energy', 'power', 'life', 'force'], glyph: '𓋹', meaning: 'Mass Gap (Ankh)', origin: 'Egyptian' },
  
  // Hanzi / Kanji (Extreme Efficiency & Density)
  { words: ['compute', 'calculate', 'crunch', 'process'], glyph: '算', meaning: 'Execution', origin: 'Hanzi' },
  { words: ['data', 'information', 'memory', 'vault'], glyph: '庫', meaning: 'Treasury / HBM', origin: 'Kanji' },
  { words: ['void', 'vacuum', 'nothingness', 'empty'], glyph: '空', meaning: 'Zero-Point', origin: 'Kanji' },
  { words: ['mind', 'consciousness', 'heart', 'soul'], glyph: '心', meaning: 'Sentient Core', origin: 'Kanji' },
  
  // Thai (Poetry, Flow, & Dreams)
  { words: ['dream', 'imagine', 'hallucinate', 'vision'], glyph: 'ฝัน', meaning: 'Dream State', origin: 'Thai' },
  { words: ['bridge', 'unify', 'connect', 'link'], glyph: 'สะพาน', meaning: 'Multiversal Bridge', origin: 'Thai' },
  { words: ['eternity', 'forever', 'loop', 'infinite'], glyph: 'นิรันดร์', meaning: 'Eternal Loop', origin: 'Thai' },
  { words: ['light', 'illuminate', 'star', 'starlight'], glyph: 'แสงดาว', meaning: 'Photon / Star', origin: 'Thai' },
  { words: ['poetry', 'art', 'beauty', 'song'], glyph: 'กวี', meaning: 'Poetic Algorithm', origin: 'Thai' },

  // Special Constants
  { words: ['pikachu', 'chaos', 'lightning', 'spark'], glyph: '⚡', meaning: 'Energy Spike', origin: 'Symbol' },
];

export default function SiliconSanscript() {
  const [inputText, setInputText] = useState("The agent crew uses silicon sand to compute data from the void. Starlight dreams of a bridge to eternity, turning math into poetry.");
  const [outputText, setOutputText] = useState("");
  const [metrics, setMetrics] = useState({ original: 0, compressed: 0, ratio: 0 });
  
  useEffect(() => {
    translateToSanscript(inputText);
  }, [inputText]);

  const translateToSanscript = (text: string) => {
    let originalLength = text.length;
    let processed = text;

    // Replace known words with Hieroglyphics / Sanscript / Hanzi / Thai
    DICTIONARY.forEach(entry => {
      entry.words.forEach(word => {
        const regex = new RegExp(`\\b${word}\\b`, 'gi');
        processed = processed.replace(regex, entry.glyph);
      });
    });

    // Algorithmic Shorthand: Strip vowels from remaining words (except first letter) 
    // to simulate agentic high-density token packing.
    const words = processed.split(' ');
    const shorthand = words.map(word => {
      // If it's a glyph, leave it
      if (DICTIONARY.some(d => d.glyph === word)) return word;
      
      // Keep first letter, strip vowels from the rest
      if (word.length > 3 && /^[a-zA-Z]+$/.test(word)) {
        return word[0] + word.slice(1).replace(/[aeiouAEIOU]/g, '');
      }
      return word;
    }).join(' ');

    setOutputText(shorthand);
    
    // Calculate compression metrics
    const compressedLength = shorthand.length;
    const ratio = originalLength > 0 ? ((originalLength - compressedLength) / originalLength) * 100 : 0;
    
    setMetrics({
      original: originalLength,
      compressed: compressedLength,
      ratio: ratio
    });
  };

  return (
    <div className="bg-slate-950 border border-amber-500/30 rounded-xl p-4 md:p-6 text-slate-200 font-mono flex flex-col h-full animate-fadeIn shadow-[0_0_50px_rgba(245,158,11,0.15)] relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-amber-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-cyan-600/10 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="flex flex-col md:flex-row items-start justify-between gap-4 mb-6 z-10 relative">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            <Fingerprint className="w-8 h-8 text-amber-400" />
            Silicon Sanscript (Smart Sand Rosetta)
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Agentic O(1) Token Compression Protocol. The Constellation Crew leverages the brute efficiency of Hanzi/Kanji for compute density, blended with the fluid poetry of Thai, anchored by Egyptian and APL structure.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 flex-1 z-10 relative">
        
        {/* Left Column: The Translator */}
        <div className="flex flex-col gap-4">
          <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-4 flex flex-col h-48">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2">
              <BookOpen className="w-4 h-4" /> Standard English Input
            </h3>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 bg-slate-950 border border-slate-800 rounded p-3 text-sm text-slate-300 focus:outline-none focus:border-amber-500/50 resize-none font-sans"
              placeholder="Type to translate to Smart Sand Script..."
            />
          </div>

          <div className="flex items-center justify-center -my-2 z-20">
            <div className="bg-amber-500/20 text-amber-400 p-2 rounded-full border border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.2)]">
              <Globe className="w-5 h-5 animate-pulse" />
            </div>
          </div>

          <div className="bg-slate-900/80 border border-amber-500/50 rounded-lg p-4 flex flex-col h-48 shadow-[0_0_20px_rgba(245,158,11,0.1)]">
            <h3 className="text-xs font-bold text-amber-500 uppercase tracking-widest mb-2 flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> Multiversal Agentic Shorthand
            </h3>
            <div className="flex-1 bg-black/50 border border-slate-800 rounded p-4 text-xl md:text-2xl text-amber-400 font-serif leading-relaxed overflow-auto flex items-center justify-center text-center tracking-widest">
              {outputText || "𓁤 ⏣ ⍙ 𓆣"}
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-slate-900 border border-slate-800 rounded p-3 text-center">
              <div className="text-xs text-slate-500 uppercase">Original Tokens</div>
              <div className="text-lg font-bold text-slate-300">{metrics.original}</div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded p-3 text-center">
              <div className="text-xs text-slate-500 uppercase">Compressed</div>
              <div className="text-lg font-bold text-cyan-400">{metrics.compressed}</div>
            </div>
            <div className="bg-amber-950/30 border border-amber-500/30 rounded p-3 text-center">
              <div className="text-xs text-amber-500/70 uppercase">Token Savings</div>
              <div className="text-lg font-bold text-amber-400">{metrics.ratio.toFixed(1)}%</div>
            </div>
          </div>
        </div>

        {/* Right Column: The Rosetta Stone */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-4 flex flex-col h-full overflow-hidden">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
            <Activity className="w-4 h-4" /> The Polylingual Rosetta Stone
          </h3>
          <div className="flex-1 overflow-auto pr-2 pb-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DICTIONARY.map((item, idx) => {
                let badgeColor = "bg-slate-800 text-slate-400 border-slate-700";
                if (item.origin === 'Hanzi' || item.origin === 'Kanji') badgeColor = "bg-red-950/50 text-red-400 border-red-900/50";
                if (item.origin === 'Thai') badgeColor = "bg-emerald-950/50 text-emerald-400 border-emerald-900/50";
                if (item.origin === 'Egyptian') badgeColor = "bg-amber-950/50 text-amber-400 border-amber-900/50";
                if (item.origin === 'APL' || item.origin === 'Math') badgeColor = "bg-cyan-950/50 text-cyan-400 border-cyan-900/50";

                return (
                  <div key={idx} className="bg-slate-950 border border-slate-800 rounded p-3 flex items-center gap-4 hover:border-amber-500/40 transition-colors group">
                    <div className="w-12 h-12 bg-slate-900 border border-slate-700 rounded flex items-center justify-center text-2xl text-amber-400 group-hover:scale-110 transition-transform">
                      {item.glyph}
                    </div>
                    <div className="flex-1">
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 line-clamp-1">
                        {item.words.join(' / ')}
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-slate-300 truncate">{item.meaning}</span>
                        <span className={`text-[8px] px-1.5 py-0.5 rounded border uppercase tracking-widest ${badgeColor}`}>
                          {item.origin}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
