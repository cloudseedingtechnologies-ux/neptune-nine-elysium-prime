import React from 'react';
import ConstellationConsole from '../components/ConstellationConsole';
import { Socket } from 'socket.io-client';

interface CommandCenterProps {
  socket: Socket | null;
  socketConnected: boolean;
}

export default function CommandCenter({ socket, socketConnected }: CommandCenterProps) {
  return (
    <div className="space-y-6">
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute -right-24 -top-24 w-80 h-80 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2 italic uppercase">
            NEPTUNE <span className="text-sky-400">COMMAND CENTER</span> (DARPA)
          </h1>
          <p className="text-sm text-slate-400 mt-1 font-mono">
            Direct Nexus Dispatcher Terminal • PURE-PYTHON DSP Loop • Sub-Millisecond Telemetry
          </p>
        </div>
      </div>
      <ConstellationConsole socket={socket} socketConnected={socketConnected} />
    </div>
  );
}
