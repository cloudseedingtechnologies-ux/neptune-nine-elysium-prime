import json
import os

db_path = "backend/neptune_core.json"
new_algo = {
    "id": "lore-004-sanscript", "title": "Silicon Sanscript Compression (Smart Sand)", "author": "Constellation Crew", "field": "Agentic Protocol",
    "status": "Active (TPU Mesh)", "description": "O(1) Token Compression Protocol encoding multiversal concepts into APL symbols and Egyptian Hieroglyphics to bypass TPU interconnect bandwidth limits."
}

if os.path.exists(db_path):
    with open(db_path, "r") as f:
        db = json.load(f)
    
    db["algorithms"].append(new_algo)
    
    with open(db_path, "w") as f:
        json.dump(db, f, indent=2)
    
    print("Injected Sanscript lore.")
