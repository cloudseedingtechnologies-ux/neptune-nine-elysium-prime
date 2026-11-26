import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Terminal, Radio, Waves, Copy, Check } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  copied: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
    copied: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null, copied: false };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("NEPTUNE Cockpit Uncaught Exception:", error, errorInfo);
    this.setState({ errorInfo });
  }

  public handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null, copied: false });
    try {
      window.location.reload();
    } catch (e) {
      // Ignored if sandboxed
    }
  };

  public handleGoHome = () => {
    this.setState({ hasError: false, error: null, errorInfo: null, copied: false });
    window.location.hash = '#/';
  };

  public handleGoProgrammer = () => {
    this.setState({ hasError: false, error: null, errorInfo: null, copied: false });
    window.location.hash = '#/programmer';
  };

  public handleGoWaterfall = () => {
    this.setState({ hasError: false, error: null, errorInfo: null, copied: false });
    window.location.hash = '#/waterfall';
  };

  public handleCopyFault = () => {
    const text = `Fault: ${this.state.error?.toString()}\nComponent Stack:\n${this.state.errorInfo?.componentStack || ''}`;
    try {
      navigator.clipboard.writeText(text);
      this.setState({ copied: true });
      setTimeout(() => this.setState({ copied: false }), 2000);
    } catch (e) {}
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[420px] flex items-center justify-center p-6 bg-slate-950 border border-red-900/60 rounded-2xl text-slate-100 font-mono shadow-2xl">
          <div className="max-w-xl w-full space-y-4 text-center">
            <div className="inline-flex p-3 bg-red-950/80 border border-red-700/60 rounded-xl text-red-400">
              <AlertTriangle className="w-8 h-8" />
            </div>
            
            <h3 className="text-lg font-bold tracking-wide text-red-200 uppercase">
              {this.props.fallbackTitle || 'Subsystem Telemetry Isolated'}
            </h3>

            <p className="text-xs text-slate-400">
              The NEPTUNE kernel caught a fault in this view and safely isolated it. Other subsystems, hardware communication, and radio programmer functions remain fully operational.
            </p>

            {this.state.error && (
              <div className="p-3 bg-slate-900/90 border border-slate-800 rounded-lg text-left text-xs text-red-300 overflow-x-auto relative">
                <span className="text-slate-500 font-bold mr-2">FAULT:</span>
                {this.state.error.toString()}
                <button
                  onClick={this.handleCopyFault}
                  className="absolute right-2 top-2 p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[10px] flex items-center gap-1"
                  title="Copy Fault Message"
                >
                  {this.state.copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{this.state.copied ? 'COPIED' : 'COPY'}</span>
                </button>
              </div>
            )}

            <div className="pt-2 flex flex-wrap justify-center gap-2.5">
              <button
                onClick={this.handleGoProgrammer}
                className="flex items-center gap-2 px-3.5 py-2 bg-emerald-950 hover:bg-emerald-900 border border-emerald-600 text-emerald-200 text-xs rounded-lg font-bold uppercase tracking-wider transition-all"
              >
                <Radio className="w-3.5 h-3.5 text-emerald-400" />
                Baofeng Programmer
              </button>
              <button
                onClick={this.handleGoWaterfall}
                className="flex items-center gap-2 px-3.5 py-2 bg-sky-950 hover:bg-sky-900 border border-sky-700 text-sky-200 text-xs rounded-lg font-bold uppercase tracking-wider transition-all"
              >
                <Waves className="w-3.5 h-3.5 text-sky-400" />
                RF Waterfall SDR
              </button>
              <button
                onClick={this.handleGoHome}
                className="flex items-center gap-2 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs rounded-lg font-bold uppercase tracking-wider transition-all"
              >
                <Terminal className="w-3.5 h-3.5 text-slate-400" />
                Mission Cockpit
              </button>
              <button
                onClick={this.handleReset}
                className="flex items-center gap-2 px-3.5 py-2 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-400 text-xs rounded-lg uppercase tracking-wider transition-all"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Reload
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
