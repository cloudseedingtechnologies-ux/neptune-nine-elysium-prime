import React, { useState, useEffect } from 'react';
import { 
  Terminal, Download, Copy, Check, Shield, 
  FileCode, Layers, Cpu, CheckCircle2
} from 'lucide-react';

export default function DebianOfflineToolkit() {
  const [activeTab, setActiveTab] = useState<'install' | 'desktop' | 'udev'>('install');
  const [copied, setCopied] = useState<boolean>(false);
  const [scripts, setScripts] = useState<{ installScript: string; desktopFile: string; udevRules: string }>({
    installScript: '',
    desktopFile: '',
    udevRules: ''
  });

  useEffect(() => {
    fetch('/api/debian/scripts')
      .then(res => res.json())
      .then(data => setScripts(data))
      .catch(err => console.error("Error fetching debian scripts:", err));
  }, []);

  const currentContent = activeTab === 'install' 
    ? scripts.installScript 
    : (activeTab === 'desktop' ? scripts.desktopFile : scripts.udevRules);

  const handleCopy = () => {
    navigator.clipboard.writeText(currentContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const filename = activeTab === 'install' 
      ? 'install_debian.sh' 
      : (activeTab === 'desktop' ? 'neptune-baofeng.desktop' : '99-baofeng-btech.rules');
    const blob = new Blob([currentContent], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 font-mono">
      
      {/* Top Banner */}
      <div className="bg-slate-900/90 border border-emerald-900/60 rounded-xl p-5 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          
          <div className="flex items-center gap-4">
            <div className="p-3 bg-emerald-950/80 border border-emerald-700/60 rounded-lg text-emerald-400">
              <Terminal className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight text-emerald-100">
                  DEBIAN 12 BOOKWORM OFFLINE TOOLKIT
                </h2>
                <span className="px-2 py-0.5 text-xs bg-emerald-950 text-emerald-300 border border-emerald-800 rounded">
                  AIR-GAPPED READY
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                VENV Isolation • Debian Desktop Shortcut • Non-Root Udev Rules • ASUS Z690 & RTX 3090 Tested
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold rounded-lg transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copied ? 'COPIED TO CLIPBOARD' : 'COPY SCRIPT'}
            </button>

            <button
              onClick={handleDownload}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-900 hover:bg-emerald-800 border border-emerald-600 text-emerald-100 text-xs font-bold rounded-lg transition-colors shadow-lg"
            >
              <Download className="w-4 h-4 text-emerald-300" />
              DOWNLOAD FILE
            </button>
          </div>

        </div>

        {/* Script Selection Tabs */}
        <div className="mt-4 pt-4 border-t border-slate-800 flex flex-wrap items-center gap-2 text-xs">
          <button
            onClick={() => setActiveTab('install')}
            className={`px-3 py-1.5 rounded-lg border transition-colors flex items-center gap-1.5 ${
              activeTab === 'install'
                ? 'bg-emerald-950 border-emerald-600 text-emerald-300 font-bold'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
            }`}
          >
            <FileCode className="w-3.5 h-3.5" />
            install_debian.sh (Full Installer & VENV)
          </button>

          <button
            onClick={() => setActiveTab('desktop')}
            className={`px-3 py-1.5 rounded-lg border transition-colors flex items-center gap-1.5 ${
              activeTab === 'desktop'
                ? 'bg-emerald-950 border-emerald-600 text-emerald-300 font-bold'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            neptune-baofeng.desktop (Debian Shortcut)
          </button>

          <button
            onClick={() => setActiveTab('udev')}
            className={`px-3 py-1.5 rounded-lg border transition-colors flex items-center gap-1.5 ${
              activeTab === 'udev'
                ? 'bg-emerald-950 border-emerald-600 text-emerald-300 font-bold'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            99-baofeng-btech.rules (Udev USB Rules)
          </button>
        </div>
      </div>

      {/* Terminal Preview Block */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 shadow-2xl space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-900 pb-2">
          <span>SOURCE: {activeTab === 'install' ? 'install_debian.sh' : activeTab === 'desktop' ? 'neptune-baofeng.desktop' : '99-baofeng-btech.rules'}</span>
          <span className="text-emerald-400 text-[11px]">BASH / SYSTEMD COMPLIANT</span>
        </div>

        <pre className="text-xs text-emerald-300 overflow-x-auto p-3 bg-black/80 rounded-lg border border-slate-900 leading-relaxed max-h-[460px]">
          {currentContent || '# Loading script content...'}
        </pre>
      </div>

      {/* Quick Terminal Guide */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-3 text-xs">
        <h3 className="font-bold text-slate-200 flex items-center gap-2">
          <Cpu className="w-4 h-4 text-sky-400" />
          QUICK START TERMINAL EXECUTION (DEBIAN 12 BOOKWORM)
        </h3>

        <div className="space-y-2">
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
            <span className="text-slate-500 block text-[11px]">1. MAKE INSTALLER EXECUTABLE & RUN:</span>
            <code className="text-emerald-400 font-bold block">chmod +x install_debian.sh && ./install_debian.sh</code>
          </div>

          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
            <span className="text-slate-500 block text-[11px]">2. TEST REAL HARDWARE IN ISOLATED VENV:</span>
            <code className="text-sky-300 font-bold block">source venv/bin/activate && python3 python_engine/baofeng_rtlsdr_live.py</code>
          </div>

          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
            <span className="text-slate-500 block text-[11px]">3. LAUNCH LOCAL OFF-GRID COCKPIT:</span>
            <code className="text-amber-300 font-bold block">npm start # boots on http://localhost:3000</code>
          </div>
        </div>
      </div>

    </div>
  );
}
