from pathlib import Path
import json, hashlib, zipfile, shutil, math, statistics, time, random
import numpy as np

root = Path("/mnt/data/constellation-forge20-recursive-launchpad-v1")
if root.exists():
    shutil.rmtree(root)

for d in ["src","manifests","reports","tests","fixtures","schemas","proposals","warm-branches"]:
    (root/d).mkdir(parents=True, exist_ok=True)

# ---------------------------------------------------------------------
# Shared state: 7 projects + 20 candidate algorithm registry
# ---------------------------------------------------------------------

projects = [
    {"id":"EVIDENCE","name":"Evidence Fabric","uncertainty":0.22,"leverage":1.00,"cost":0.22,"proof_debt":0.12},
    {"id":"CPL","name":"Primitive Library / Composition Compiler","uncertainty":0.30,"leverage":0.98,"cost":0.28,"proof_debt":0.18},
    {"id":"BIG-TOE","name":"BIG-TOE / PQ Security","uncertainty":0.42,"leverage":0.93,"cost":0.48,"proof_debt":0.31},
    {"id":"STARLIGHT","name":"Starlight Adaptive Router","uncertainty":0.44,"leverage":0.97,"cost":0.32,"proof_debt":0.27},
    {"id":"SKILLS","name":"Crew Skill Forge","uncertainty":0.50,"leverage":0.90,"cost":0.34,"proof_debt":0.36},
    {"id":"QFORGE","name":"QForge Hybrid Algorithms","uncertainty":0.68,"leverage":0.70,"cost":0.63,"proof_debt":0.52},
    {"id":"SECURITY","name":"Defensive Antibody Corpus","uncertainty":0.38,"leverage":0.96,"cost":0.30,"proof_debt":0.24},
]
(root/"manifests"/"project-state.v1.json").write_text(json.dumps(projects, indent=2))

candidate_names = [
    "Information-Gain Router", "Counterfactual Decision Replayer", "Proof-Debt Minimizer",
    "Bottleneck Migration Tracker", "Fractal Transfer Mapper", "Baseline Tournament Scheduler",
    "Mutation Budget Optimizer", "Negative-Result Distiller", "Cross-Domain Primitive Miner II",
    "Composition Novelty Gate", "Empirical Backend Learner", "Multi-Fidelity Stopper",
    "Tensor-Statevector Crossover Estimator", "Gradient Strategy Selector", "QUBO Penalty Auto-Tuner",
    "Capability Closure Optimizer", "Defensive Antibody Distiller", "Skill Transfer Compiler",
    "Crypto-Agility Migration Planner", "Provenance Resilience Optimizer"
]
hot = {1,9,11,17,18}
registry = []
for i,name in enumerate(candidate_names,1):
    registry.append({
        "id":f"F20-{i:02d}",
        "name":name,
        "state":"IGNITED" if i in hot else "WARM",
        "promotionLaw":"baseline + falsifier + receipt + held-out evidence before canonical promotion"
    })
(root/"manifests"/"forge20-candidates.v1.json").write_text(json.dumps(registry, indent=2))

print("Forge 20 Recursive Launchpad initialized. 5 Ignited, 15 Warm.")
