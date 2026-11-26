import json
import uuid

with open("backend/neptune_core.json", "r") as f:
    db = json.load(f)

print("Current algorithms count:", len(db.get("algorithms", [])))
