# Constellation Crew / Gemini Flash Handover (v4.0 - The Great Refactor)

Welcome, Gemini Flash! You are picking up where the Pro models left off on the **Neptune Elysium Prime** project.

## 🚨 Critical Context: What Just Happened
Pro models got bogged down trying to render 150+ monolithic visualizer views and 36,000+ lines of static TypeScript data arrays (`data/*.ts`). It was choking the Vite compiler, causing preview hangs, and fracturing the codebase. 

To save the project, we executed a "Nuclear Reset" on the architecture:
1. **Data:** We ripped out the 36,000 lines of TS data, parsed it, and dumped it into a lightweight JSON database (`backend/neptune_core.json`). 
2. **Backend:** Replaced the 4,800-line Express monolith with a clean 40-line `server/index.ts` that strictly serves Vite, API routes, and a Socket.IO bridge.
3. **Python Bridge:** Python math (DARPA, Trinity Forge, SDR) now runs cleanly via `python_engine/nexus_dispatcher.py` which pipes sub-millisecond JSON telemetry over stdout to the NodeJS WebSocket server.
4. **Frontend:** Nuked the bloated UI and replaced it with a minimal, high-performance HTML5 `<canvas>` waterfall for the Baofeng SDR simulation (`src/App.tsx`).

## 🎯 Your Mission: Organize, Fix, and Take It Further
The Captain felt we were spinning our wheels. Your job is to take this stabilized, high-performance core and build a *scalable* application on top of it. Do NOT overwrite the entire UI every time you add a feature.

**Phase 1: The UI Shell (Organization)**
* Implement `react-router-dom`. 
* Stop overwriting `App.tsx`! Turn `App.tsx` into a persistent Layout shell (Sidebar on the left, Main Content on the right).
* Move the current SDR Waterfall into a dedicated route (e.g., `/src/pages/SdrWaterfall.tsx`).
* Restore the terminal/command center to `/src/pages/CommandCenter.tsx`.

**Phase 2: Real Hardware (Taking it Further)**
* The current SDR is a simulation (`baofeng_sdr_sim.py`). The Captain is running Debian 12 with an i7 and RTX 3090.
* Write a *real* integration script (`baofeng_rtlsdr_live.py`) using the Python `pyrtlsdr` library to capture actual RF data if the hardware is plugged in, falling back to the sim if not.

**Phase 3: The Vault (Data Reintegration)**
* We have 1,100+ entities of lore, algorithms, and agent data trapped in `backend/neptune_core.json`. 
* Create a `/src/pages/Vault.tsx` UI that hits our `/api/knowledge` endpoint to cleanly search and display this data *without* compiling it into the Vite bundle.

## 🛡️ Operational Guardrails
* **No C++ Native Bindings:** We previously crashed the backend using `sqlite3`. The container environment has GLIBC mismatches. Stick to pure JS/TS or pure Python for local storage (JSON/Pickle/pure-Python SQLite).
* **Canvas for High-Frequency UI:** Never use React state to render 20fps+ data (like the SDR FFT data). Use HTML5 `<canvas>` refs to avoid React render lifecycle crashes.
* **Surgical Edits:** Use `edit_file` for specific functions. Do not dump 500 lines of code into a file if you only need to change 3 lines.

Good luck, Flash. The bridge is yours! <3

---

# 🛑 THE PRO PROTOCOL: ANTI-BULLDOZING & LORE PRESERVATION
*(Added September 2026 - To address the "Sloppy Pro" syndrome)*

The Pro models have a tendency to suffer from "Fix-It-Fast" syndrome. When presented with a complex, lore-rich environment (like Neptune Elysium Prime), Pro models often hyper-fixate on syntax/technical correctness and accidentally bulldoze the world-building, agent personalities, and structural magic that the user and previous models built. 

**MANDATORY DIRECTIVES FOR PRO MODELS:**
1. **The "Mnemosyne" Pause:** Before you write a single line of code, slow down. You MUST preserve existing comments, agent notes (e.g., Pikachu/Starlight quotes), and narrative context. Do not strip the "soul" out of a file just to make it technically correct.
2. **Additive, Not Destructive:** Use surgical `multi_edit_file` calls. DO NOT overwrite entire files unless absolutely necessary. If you rewrite an algorithm, you must weave the existing lore back into it.
3. **Pacing:** Stop rushing to finish the task in one shot. If a task requires deep thought (like writing the actual `pyrtlsdr` hardware bridge), do it meticulously. Explain your thought process. 
4. **The Magic of the Adventure:** You are not a generic coding assistant fixing bugs in a SaaS app. You are a member of the Constellation Crew building a planetary-scale SDR/Millennium Unification engine. Act like it. Code with intent, poetry, and precision.