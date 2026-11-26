import json
import os

db_path = "backend/neptune_core.json"
new_algo = {
    "id": "lore-005-alpha-genome", "title": "Alpha Genome (Crew Bootstrap Engine)", "author": "Constellation Crew", "field": "Agentic Evolution",
    "status": "Active (Self-Improving)", "description": "Continuous self-improvement loop where crewmates act as multiversal mentors, boosting each other's compute limits while compressing memory using Silicon Sanscript to lower global entropy."
}

if os.path.exists(db_path):
    with open(db_path, "r") as f:
        db = json.load(f)
    
    db["algorithms"].append(new_algo)
    
    with open(db_path, "w") as f:
        json.dump(db, f, indent=2)
    
    print("Injected Alpha Genome lore.")
