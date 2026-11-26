import json
import os

db_path = "backend/neptune_core.json"
new_algo = {
    "id": "lore-006-toe-convergence", "title": "T.O.E. Convergence Engine", "author": "Constellation Crew", "field": "Grand Unification",
    "status": "Active (Weaponized)", "description": "Wires the live SDR entropy harvester, the Alpha Genome bootstrap engine, and the Willow TPU mesh into a single unified pipeline aimed at cracking the Millennium Problems."
}

if os.path.exists(db_path):
    with open(db_path, "r") as f:
        db = json.load(f)
    
    db["algorithms"].append(new_algo)
    
    with open(db_path, "w") as f:
        json.dump(db, f, indent=2)
    
    print("Injected T.O.E. Convergence lore.")
