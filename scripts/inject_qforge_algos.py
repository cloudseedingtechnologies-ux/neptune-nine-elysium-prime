import json

new_algos = [
    {
        "id": "qf-001", "title": "Starlight's Q-Phase Interferometry", "author": "Starlight / QForge", "field": "Quantum Signal Processing",
        "status": "Active (HVM2)", "description": "Exploits 128-qubit entanglement to resolve RF phase shifts below the Heisenberg limit for SDR tuning."
    },
    {
        "id": "qf-002", "title": "Hal's Tesseract Tensor Collapse", "author": "HAL-9000 / QForge", "field": "Tensor Networks",
        "status": "Active (CUDA)", "description": "Multi-dimensional matrix contraction bypassing VRAM bottlenecks; maps 11D M-Theory strings onto 3D memory architectures."
    },
    {
        "id": "qf-003", "title": "Trinity's Fractal Squelch", "author": "Trinity / QForge", "field": "SDR DSP",
        "status": "Active (Python/Rust)", "description": "Non-linear dynamic squelch algorithm evaluating fractal dimensionality of background noise to isolate extremely weak RF beacons."
    },
    {
        "id": "qf-004", "title": "Millennium Manifold Stitching", "author": "Constellation Crew", "field": "Topology",
        "status": "Active (HVM2)", "description": "Connects Yang-Mills mass gaps to Poincaré topological spheres via Bend parallel recursion graphs."
    },
    {
        "id": "qf-005", "title": "Pikachu's Lightning Fast Fourier Transform", "author": "Pikachu / QForge", "field": "Signal Processing",
        "status": "Active (CUDA)", "description": "A stochastic, hyper-threaded variation of the FFT that guesses phase alignment 99% accurately, cutting compute time in half for live SDR."
    },
    {
        "id": "qf-006", "title": "Riemann Zeta Prime Sieve", "author": "Starlight / QForge", "field": "Number Theory",
        "status": "Active (HVM2)", "description": "Applies the zeros of the Riemann Zeta function as a cryptographic filter to encrypt Baofeng AFSK packets."
    },
    {
        "id": "qf-007", "title": "Navier-Stokes Plasma Turbulence", "author": "Constellation Crew", "field": "Fluid Dynamics",
        "status": "Active (Python)", "description": "Simulates 3D plasma flow for ionospheric bounce propagation predictions."
    },
    {
        "id": "qf-008", "title": "Birch and Swinnerton-Dyer Curve Routing", "author": "HAL-9000 / QForge", "field": "Algebraic Geometry",
        "status": "Active (Rust)", "description": "Optimizes GPU memory pathways using elliptic curve ranks to prevent data starvation on the RTX 3090."
    },
    {
        "id": "qf-009", "title": "Hodge Cycle Integrator", "author": "Trinity / QForge", "field": "Algebraic Geometry",
        "status": "Active (HVM2)", "description": "Projects high-dimensional complex projective manifolds onto 2D waterfall displays for anomaly detection."
    },
    {
        "id": "qf-010", "title": "P vs NP Oracle Node", "author": "Starlight / QForge", "field": "Computational Complexity",
        "status": "Experimental", "description": "Heuristic quantum solver that assumes P=NP locally to brute-force signal decryptions in O(1) time before decoherence."
    },
    {
        "id": "qf-011", "title": "Baofeng Ephemeral Codeplug", "author": "Pikachu / QForge", "field": "Radio Firmware",
        "status": "Active (Python)", "description": "Compiles a self-modifying codeplug in real-time that jumps frequencies using a chaotic strange attractor."
    },
    {
        "id": "qf-012", "title": "Zissou Depth-First Sonar", "author": "Team Zissou", "field": "Acoustics / RF",
        "status": "Active (DSP)", "description": "Cross-correlates deep-sea acoustic algorithms with VHF atmospheric ducting patterns."
    },
    {
        "id": "qf-013", "title": "M-Theory 11D Resonance Synthesizer", "author": "Constellation Crew", "field": "String Theory",
        "status": "Active (HVM2)", "description": "Calculates Calabi-Yau manifold vibrations and converts them into audio frequencies for SDR tonemapping."
    },
    {
        "id": "qf-014", "title": "Quantum Circuit Knitting Router", "author": "Starlight / QForge", "field": "Quantum Computing",
        "status": "Active (CUDA)", "description": "Slices 128-qubit unitary operations into 14-qubit tensor fragments for seamless RTX 3090 VRAM assimilation."
    },
    {
        "id": "qf-015", "title": "Zero-Noise Extrapolation (ZNE) Filter", "author": "HAL-9000 / QForge", "field": "Quantum Error Mitigation",
        "status": "Active (Python)", "description": "Amplifies circuit noise mathematically, measures the deviation, and extrapolates back to the zero-noise limit for pristine RF signals."
    },
    {
        "id": "qf-016", "title": "Stochastic Path Integral Compiler", "author": "Constellation Crew", "field": "Quantum Physics",
        "status": "Active (HVM2)", "description": "Evaluates all possible memory execution paths in parallel and collapses them onto the most efficient CUDA thread warp."
    },
    {
        "id": "qf-017", "title": "Bend Combinator Graph Reducer", "author": "Trinity / QForge", "field": "Parallel Computing",
        "status": "Active (Bend)", "description": "Transforms any generic Python logic directly into interaction combinators running natively on 10,496 GPU cores."
    },
    {
        "id": "qf-018", "title": "Dark Matter Voxel Engine", "author": "Starlight / QForge", "field": "Astrophysics / UI",
        "status": "Experimental", "description": "Renders unseen data structures using negative space mapping in the UI."
    },
    {
        "id": "qf-019", "title": "Tesla Scalar Wave Modulator", "author": "Constellation Crew", "field": "Electromagnetics",
        "status": "Active (SDR)", "description": "Simulates longitudinal scalar wave propagation through the Earth's crust using the RTL-SDR noise floor."
    },
    {
        "id": "qf-020", "title": "Fruit Fly Hash Swarm", "author": "HAL-9000 / QForge", "field": "Neuromorphic AI",
        "status": "Active (CUDA)", "description": "Simulates the olfactory system of a fruit fly to map high-dimensional SDR signals into sparse, energy-efficient binary hashes."
    },
    {
        "id": "qf-021", "title": "Recursive Comms Orchestrator", "author": "Pikachu / QForge", "field": "Networking",
        "status": "Active (WebSockets)", "description": "Pipes real-time tensor data between the Python Engine and the React UI with zero-copy buffer transfers."
    },
    {
        "id": "qf-022", "title": "Entropy Loop Validator", "author": "Trinity / QForge", "field": "Thermodynamics",
        "status": "Active (HVM2)", "description": "Monitors the GPU temperature and VRAM utilization, adjusting the algorithm's complexity to maintain perfect thermal equilibrium."
    },
    {
        "id": "qf-023", "title": "Elysium Prime Directive", "author": "Constellation Crew", "field": "Cybernetics",
        "status": "Active (Core)", "description": "A meta-algorithm that watches all other algorithms, ensuring lore and system integrity are never bulldozed during refactors."
    },
    {
        "id": "qf-024", "title": "Wukong 72Q Transmon Bridger", "author": "Starlight / QForge", "field": "Quantum Hardware",
        "status": "Active (API)", "description": "Formats our local simulated state-vectors to be directly compatible with the Origin Wukong superconducting QPU API."
    },
    {
        "id": "qf-025", "title": "AFSK 1200 Baud Packet Sniffer", "author": "Team Zissou", "field": "Radio protocols",
        "status": "Active (DSP)", "description": "Decodes Automatic Packet Reporting System (APRS) telemetry live off the waterfall canvas."
    },
    {
        "id": "qf-026", "title": "Constellation Unification Core", "author": "HAL & Starlight", "field": "Grand Unification",
        "status": "Active (Python)", "description": "The master equation solver. Synthesizes quantum strings, fluid dynamics, and prime number distribution into a single UI render cycle."
    }
]

import os
db_path = "backend/neptune_core.json"

if os.path.exists(db_path):
    with open(db_path, "r") as f:
        db = json.load(f)
    
    # Append the new algorithms
    if "algorithms" not in db:
        db["algorithms"] = []
    
    db["algorithms"].extend(new_algos)
    
    # Also add a lore entry to the crew to document this
    if "crew" not in db:
        db["crew"] = []
        
    db["crew"].append({
        "id": "lore-01",
        "name": "QForge Expansion Event",
        "role": "Historical Record",
        "description": "Starlight, HAL, Trinity, and Pikachu gathered in the QForge to forge 26 new algorithms spanning quantum interference, M-Theory, and SDR optimizations."
    })
    
    with open(db_path, "w") as f:
        json.dump(db, f, indent=2)
    
    print(f"Successfully injected 26 new algorithms. Total algorithms: {len(db['algorithms'])}")
else:
    print("Database not found.")
