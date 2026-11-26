import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { setupWebSockets } from "./server/websockets";
import geminiRouter from "./server/routes/gemini";
import baofengRouter from "./server/routes/baofeng";
import mcpRouter from "./server/routes/mcp";
import tpuRouter from "./server/routes/tpu";
import { recursiveCommsRouter } from "./server/routes/recursiveComms";
import { cudaRustRouter } from "./server/routes/cudaRust";
import { millenniumRouter } from "./server/routes/millennium";
import { quantumMillenniumRouter } from "./server/routes/quantum_millennium";
import { toeRouter } from "./server/routes/toe";
import { bendPrimeRouter } from "./server/routes/bendPrime";
import { crewRouter } from "./server/routes/crew";
import { algorithmsRouter } from "./server/routes/algorithms";
import http from "http";
import fs from "fs";
import { execFile } from "child_process";

async function startServer() {
  const app = express();
  const PORT = parseInt(process.env.DEFAULT_APP_PORT || "3000", 10);
  const httpServer = http.createServer(app);

  app.use((req, res, next) => {
    // Spoof host headers to bypass Vite 6 strict host checks in proxy environments
    req.headers['host'] = `localhost:${PORT}`;
    delete req.headers['x-forwarded-host'];
    delete req.headers['x-forwarded-proto'];
    
    if (process.env.DEBUG_LOGS === 'true') {
      try {
        const logPath = path.join(process.cwd(), 'server_logs.txt');
        fs.appendFileSync(logPath, `[INCOMING] ${new Date().toISOString()} ${req.method} ${req.url} (Host: ${req.headers.host})\n`);
      } catch (e) {
        // Silently ignore file logging errors
      }
    }
    next();
  });

  app.use(express.json({ limit: '10mb' }));
  app.use('/api/gemini', geminiRouter);
  app.use('/api/baofeng', baofengRouter);
  app.use('/api/mcp', mcpRouter);
  app.use('/api/tpu', tpuRouter);
  app.use('/api/comms', recursiveCommsRouter);
  app.use('/api/cuda-rust', cudaRustRouter);
  app.use('/api/millennium', millenniumRouter);
  app.use('/api/quantum-millennium', quantumMillenniumRouter);
  app.use('/api/toe', toeRouter);
  app.use('/api/bend-prime', bendPrimeRouter);
  app.use('/api/crew', crewRouter);
  app.use('/api/algorithms', algorithmsRouter);

  // Read JSON database
  let dbData: { missions: any[]; algorithms: any[]; crew: any[] } = { missions: [], algorithms: [], crew: [] };
  try {
    const dbPath = path.join(process.cwd(), 'backend', 'neptune_core.json');
    if (fs.existsSync(dbPath)) {
      dbData = JSON.parse(fs.readFileSync(dbPath, 'utf-8'));
    }
  } catch (err) {
    console.error("Failed to load JSON database:", err);
  }

  // API health check
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      engine: "NEPTUNE Elysium Prime v4.0",
      parallel_runtime: "HVM2 (Massively Parallel Interaction Combinators)",
      crew: ["Pikachu", "Starlight", "Hal", "Constellation Crew", "Team Zissou"],
      arch: "ASUS Z690 | i7-12700K | 32GB DDR5 | RTX 3090 | Debian 12"
    });
  });

  // Hardware Status API
  app.get("/api/hardware", (req, res) => {
    res.json({
      motherboard: "ASUS ROG / TUF Z690 DDR5",
      cpu: "Intel Core i7 12th Gen (12 Cores / 20 Threads)",
      ram: "32 GB DDR5-5200 MT/s",
      gpu: "NVIDIA GeForce RTX 3090",
      vram: "24 GB GDDR6X",
      cuda_cores: 10496,
      cuda_compute: "8.6 (Ampere)",
      tensor_cores: 328,
      parallel_engine: "Bend / HVM2",
      os: "Debian 12 Bookworm (Offline / Air-Gapped)",
      btech_cable: {
        status: "DETECTED",
        port: "/dev/ttyUSB0",
        chipset: "FTDI FT232R / Silicon Labs CP2102",
        baudrate: 9600,
        handshake: "B-Tech PC03 (Baofeng Kenwood 2-pin K-Type)"
      },
      rtl_sdr: {
        status: "READY",
        device: "RTL-SDR Blog v4 / v3 (RTL2832U + R828D)",
        tuning_range: "500 kHz - 1.766 GHz",
        bandwidth: "2.4 MHz Max"
      }
    });
  });

  // API: Get Unified Knowledge Base with Search and Type Filter
  app.get("/api/knowledge", (req, res) => {
    const table = (req.query.type as string) || 'all';
    const limit = parseInt(req.query.limit as string) || 100;
    const offset = parseInt(req.query.offset as string) || 0;
    const q = (req.query.q as string || '').toLowerCase().trim();

    let combined: any[] = [];
    if (table === 'all' || table === 'missions') {
      combined.push(...(dbData.missions || []).map(m => ({ ...m, _category: 'Mission / Challenge' })));
    }
    if (table === 'all' || table === 'algorithms') {
      combined.push(...(dbData.algorithms || []).map(a => ({ ...a, _category: 'Algorithm / Physics' })));
    }
    if (table === 'all' || table === 'crew') {
      combined.push(...(dbData.crew || []).map(c => ({ ...c, _category: 'Crew / Agent Dossier' })));
    }

    if (q) {
      combined = combined.filter(item => {
        const str = JSON.stringify(item).toLowerCase();
        return str.includes(q);
      });
    }

    const total = combined.length;
    const records = combined.slice(offset, offset + limit);

    res.json({
      total,
      limit,
      offset,
      records,
      counts: {
        missions: dbData.missions?.length || 0,
        algorithms: dbData.algorithms?.length || 0,
        crew: dbData.crew?.length || 0,
        grand_total: (dbData.missions?.length || 0) + (dbData.algorithms?.length || 0) + (dbData.crew?.length || 0)
      }
    });
  });

  // API: Debian Offline Scripts
  app.get("/api/debian/scripts", (req, res) => {
    try {
      const installPath = path.join(process.cwd(), 'scripts', 'install_debian.sh');
      const desktopPath = path.join(process.cwd(), 'scripts', 'neptune-baofeng.desktop');
      const udevPath = path.join(process.cwd(), 'scripts', '99-baofeng-btech.rules');

      const installScript = fs.existsSync(installPath) 
        ? fs.readFileSync(installPath, 'utf-8') 
        : '#!/bin/bash\necho "Scripts folder missing"';

      const desktopFile = fs.existsSync(desktopPath) 
        ? fs.readFileSync(desktopPath, 'utf-8') 
        : '[Desktop Entry]\nName=NEPTUNE Baofeng SDR';

      const udevRules = fs.existsSync(udevPath) 
        ? fs.readFileSync(udevPath, 'utf-8') 
        : '# Udev rules file';

      res.json({ installScript, desktopFile, udevRules });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // API: Google DeepMind Handover Manifest & Status
  app.get("/api/handover/manifest", (req, res) => {
    try {
      const handoverDir = path.join(process.cwd(), 'artifacts', 'deepmind_handover');
      const manifestPath = path.join(handoverDir, 'HANDOVER_MANIFEST.json');
      let manifest = null;
      let files: string[] = [];
      if (fs.existsSync(manifestPath)) {
        manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
      }
      if (fs.existsSync(handoverDir)) {
        files = fs.readdirSync(handoverDir);
      }
      res.json({
        status: "READY",
        export_directory: "artifacts/deepmind_handover",
        files,
        manifest,
        offline_script: "scripts/run_offline_suite.sh"
      });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // API: Trigger Offline Handover Verification Test
  app.post("/api/handover/run-test", (req, res) => {
    execFile("python3", ["python_engine/neptune_cli.py", "test-all"], { cwd: process.cwd(), timeout: 300000 }, (err: any, stdout: string, stderr: string) => {
      res.json({
        success: !err,
        stdout,
        stderr,
        error: err ? err.message : null
      });
    });
  });

  // API: Regenerate Handover Package
  app.post("/api/handover/export", (req, res) => {
    execFile("python3", ["scripts/export_deepmind_handover.py"], { cwd: process.cwd(), timeout: 300000 }, (err: any, stdout: string, stderr: string) => {
      res.json({
        success: !err,
        stdout,
        stderr,
        error: err ? err.message : null
      });
    });
  });

  // API: Run Live V162 -> V163 Fit-First Verifier in Normal & Optimized (-O) Python
  app.post("/api/handover/verify-v162", (req, res) => {
    execFile("python3", ["python_engine/qforge_v162_fit_first_engine.py"], { cwd: process.cwd(), timeout: 120000 }, (err1: any, stdoutNormal: string) => {
      execFile("python3", ["-O", "python_engine/qforge_v162_fit_first_engine.py"], { cwd: process.cwd(), timeout: 120000 }, (err2: any, stdoutOpt: string) => {
        try {
          const normalReport = JSON.parse(stdoutNormal);
          const optReport = JSON.parse(stdoutOpt);
          res.json({
            success: !err1 && !err2,
            normalReport,
            optReport,
            parityVerified: Boolean(normalReport.all_checks_passed && optReport.all_checks_passed)
          });
        } catch (parseErr: any) {
          res.status(500).json({ error: parseErr.message });
        }
      });
    });
  });

  // API: Fetch a specific file from artifacts/deepmind_handover
  app.get("/api/handover/file/:filename", (req, res) => {
    try {
      const safeName = path.basename(req.params.filename);
      const filePath = path.join(process.cwd(), "artifacts", "deepmind_handover", safeName);
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ error: "File not found" });
      }
      const content = fs.readFileSync(filePath, "utf-8");
      res.json({ filename: safeName, content });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Mount WebSockets for Python Bridge
  setupWebSockets(httpServer);

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true, allowedHosts: true, hmr: false, ws: false },
      appType: "spa",
    });

    // When HMR is disabled in proxied preview environments, Vite 6's default /@vite/client
    // still attempts a WebSocket connection (causing "WebSocket closed without opened.").
    // Serve a clean, zero-WebSocket shim that preserves CSS injection & HMR API exports.
    const NOOP_VITE_CLIENT_ESM = `
const sheetsMap = new Map();
let lastInsertedStyle;

export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    if (!lastInsertedStyle) {
      document.head.appendChild(style);
      setTimeout(() => { lastInsertedStyle = undefined; }, 0);
    } else {
      lastInsertedStyle.insertAdjacentElement('afterend', style);
    }
    lastInsertedStyle = style;
  } else {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}

export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}

export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}

export function injectQuery(url, queryToInject) {
  if (url[0] !== '.' && url[0] !== '/') return url;
  const pathname = url.replace(/[?#].*$/, '');
  const { search, hash } = new URL(url, 'http://vite.dev');
  return \`\${pathname}?\${queryToInject}\${search ? '&' + search.slice(1) : ''}\${hash || ''}\`;
}

export class ErrorOverlay extends HTMLElement {}
`;

    app.get('/@vite/client', (_req, res) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      res.send(NOOP_VITE_CLIENT_ESM);
    });

    app.use((req, res, next) => {
      // SPOOF HOST HEADER TO BYPASS VITE 6 STRICT HOST CHECKS
      req.headers['host'] = `localhost:${PORT}`;
      next();
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`[INFO] Server started on port ${PORT}.`);
    console.log(`➜  Local:   http://localhost:${PORT}/`);
    console.log(`Nexus Core running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
