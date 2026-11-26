import React from 'react';
import SdrWaterfall from '../components/SdrWaterfall';
import { Socket } from 'socket.io-client';

interface SdrWaterfallPageProps {
  socket: Socket | null;
  socketConnected: boolean;
}

export default function SdrWaterfallPage({ socket, socketConnected }: SdrWaterfallPageProps) {
  return (
    <div className="space-y-6">
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute -right-24 -top-24 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2 italic uppercase">
            RF <span className="text-emerald-400">WATERFALL</span> & SDR ANALYZER
          </h1>
          <p className="text-sm text-slate-400 mt-1 font-mono">
            High-Performance Canvas Rendering (22FPS) • Baofeng B-Tech Bridge • RTL-SDR 1.7GHz Scan
          </p>
        </div>
      </div>
      <SdrWaterfall socket={socket} socketConnected={socketConnected} />
    </div>
  );
}
