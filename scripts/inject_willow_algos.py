import json

new_algos = [
    {
        "id": "willow-001", "title": "Project Willow 1024-Qubit Core", "author": "Starlight / Google Quantum", "field": "Quantum Scalability",
        "status": "Simulated (TPU v5p)", "description": "Hypothetical tensor network contraction scaling 128-qubit local simulations into a massive 1024-qubit Google Trillium TPU Pod array."
    },
    {
        "id": "willow-002", "title": "JAX Pallas Circuit Knitter", "author": "HAL-9000 / Constellation", "field": "Matrix Contraction",
        "status": "Active (JAX)", "description": "Slices quantum state-vectors into TPU-compatible chunks to bypass the 4.3 Petabyte memory bottleneck using 3D Torus Interconnect."
    }
]

import os
db_path = "backend/neptune_core.json"

if os.path.exists(db_path):
    with open(db_path, "r") as f:
        db = json.load(f)
    
    if "algorithms" not in db:
        db["algorithms"] = []
    
    db["algorithms"].extend(new_algos)
    
    if "crew" not in db:
        db["crew"] = []
        
    db["crew"].append({
        "id": "lore-02",
        "name": "Project Willow TPU Uplink",
        "role": "Historical Record",
        "description": "Bypassing local RTX 3090 limits to simulate 1024-qubit quantum states on Google Cloud TPU Trillium architectures."
    })
    
    with open(db_path, "w") as f:
        json.dump(db, f, indent=2)
    
    print(f"Successfully injected Willow algorithms. Total algorithms: {len(db['algorithms'])}")
