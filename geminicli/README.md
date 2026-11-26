
# ELYSIUM PRIME: TERMINAL UPLINK

This folder contains the "Direct Metal" interface for the Constellation Crew. 
It runs efficiently on Debian 12 without a browser, perfect for low-latency or off-grid operations.

## Requirements
- Python 3.10+
- An internet connection (for Gemini API) OR a local LLM proxy (advanced).
- A Gemini API Key.

## Quick Start (Linux/Mac)
1. Open your terminal in this folder.
2. Run:
   ```bash
   chmod +x engage.sh
   ./engage.sh
   ```

## Manual Start
1. Create venv: `python3 -m venv venv`
2. Activate: `source venv/bin/activate`
3. Install: `pip install -r requirements.txt`
4. Run: `python3 constellation.py`

## Features
- **Deep Research**: Enable Google Search grounding to let agents browse the live web.
- **Rich UI**: Color-coded responses based on agent personality.
- **Persistent Persona**: Uses the same `crew_manifest.json` definitions as the web app.

## Hardware Note
This script is lightweight enough to run alongside the heavy React web app, even while compiling code or running local models on the RTX 3090.
