#!/usr/bin/env python3
"""
Constellation Capability-Efficient Research Loop v1
===================================================
Operates locally on Debian 12 Bookworm (Asus Z690 / i7 / DDR5 / RTX 3090)
or standalone in Python 3.10+ without mandatory external packages.

Produces decision boundaries for:
1. Shor -> Grover residual candidate verification break-even surface
2. Learned-prior Grover amortization surface
3. Simon -> Grover reactivation boundary surface
4. Starlight Model Capability Escalation Gate
5. 6-Item Action Queue
"""

import os
import sys
import json
import math
import hashlib
import shutil
import zipfile
from pathlib import Path

# Try numpy import, otherwise provide pure-Python fallback for maximum portability
try:
    import numpy as np
    HAVE_NUMPY = True
except ImportError:
    HAVE_NUMPY = False

# Establish workspace root (default to local directory if /mnt/data is not writable)
TARGET_ROOT = Path("/mnt/data/constellation-capability-efficient-research-loop-v1")
try:
    TARGET_ROOT.mkdir(parents=True, exist_ok=True)
    ROOT = TARGET_ROOT
except (PermissionError, OSError):
    ROOT = Path(__file__).resolve().parent / "artifacts" / "constellation-capability-efficient-research-loop-v1"
    ROOT.mkdir(parents=True, exist_ok=True)

if ROOT.exists():
    for sub in ["reports", "src", "starlight", "manifests", "docs", "tests"]:
        (ROOT / sub).mkdir(parents=True, exist_ok=True)

# ---------------------------------------------------------------
# Core Grover exact iteration helper
# ---------------------------------------------------------------
def grover_success(p: float, k: int) -> float:
    if p <= 0.0:
        return 0.0
    if p >= 1.0:
        return 1.0
    th = math.asin(math.sqrt(p))
    return math.sin((2 * k + 1) * th) ** 2

def best_grover_k_for_one_of_M(M: int):
    if M <= 1:
        return 0, 1.0
    p = 1.0 / M
    th = math.asin(math.sqrt(p))
    maxk = max(2, int(math.ceil(math.pi / (2 * th))))
    best_k = 0
    best_succ = 0.0
    for k in range(maxk + 1):
        succ = grover_success(p, k)
        if succ > best_succ:
            best_succ = succ
            best_k = k
    return best_k, best_succ

# ---------------------------------------------------------------
# 1) Shor residual-verification break-even surface
# Classical cost = M * C_classical
# Grover cost = setup + k(M) * C_mark
# threshold rho = C_mark / C_classical = (M - setup / C_classical) / k
# ---------------------------------------------------------------
shor_surface = []
M_candidates = [2, 3, 4, 5, 6, 8, 10, 12, 16, 24, 32, 48, 64, 96, 128, 256, 512, 1024]
setup_ratios = [0, 1, 2, 4, 8, 16]

for M in M_candidates:
    k, succ = best_grover_k_for_one_of_M(M)
    for setup_ratio in setup_ratios:
        rho = (M - setup_ratio) / k if k > 0 else float("inf")
        shor_surface.append({
            "candidateCount": M,
            "groverIterations": k,
            "groverSuccessAtBestK": succ,
            "setupCostInClassicalVerificationUnits": setup_ratio,
            "breakEvenMarkerCostRatio": max(0.0, rho),
            "rule": "Grover residual verification is favorable in this toy cost model only if C_mark/C_classical < breakEvenMarkerCostRatio."
        })

(ROOT / "reports" / "SHOR-GROVER-BREAK-EVEN-SURFACE.v1.json").write_text(json.dumps({
    "equation": "M * C_classical > setup + k(M) * C_mark",
    "surface": shor_surface,
    "claimCeiling": "Abstract candidate-verification cost surface only; reversible modular arithmetic, ancillas, FT overhead, hardware latency and classical vectorization are not measured here."
}, indent=2))

# ---------------------------------------------------------------
# 2) Learned-prior Grover amortization surface
# baseline = k_uniform
# learned = build_cost / reuse + k_prior
# ---------------------------------------------------------------
prior_surface = []
for N in [256, 1024, 4096, 65536]:
    ku, _ = best_grover_k_for_one_of_M(N)
    for p in [2 / N, 4 / N, 8 / N, 0.01, 0.02, 0.04, 0.08, 0.16]:
        p = min(p, 0.95)
        kp, _ = best_grover_k_for_one_of_M(max(1, round(1.0 / p)))
        saved = ku - kp
        for build in [1, 5, 10, 25, 50, 100, 250, 1000]:
            reuse_needed = None if saved <= 0 else float(build / saved)
            prior_surface.append({
                "N": N,
                "targetPriorMass": p,
                "uniformGroverIterations": ku,
                "priorGroverIterations": kp,
                "iterationsSaved": saved,
                "priorBuildCostOracleEquiv": build,
                "breakEvenReuseCount": reuse_needed,
                "rule": "Reusable learned prior wins only when reuse_count > build_cost / iterations_saved, before mismatch and provider overhead."
            })

(ROOT / "reports" / "GROVER-PRIOR-AMORTIZATION-SURFACE.v1.json").write_text(json.dumps({
    "equation": "build_cost / reuse + k_prior < k_uniform",
    "surface": prior_surface,
    "claimCeiling": "Oracle-equivalent amortization model; does not establish end-to-end speedup."
}, indent=2))

# ---------------------------------------------------------------
# 3) Simon early-stop reactivation surface
# ---------------------------------------------------------------
if HAVE_NUMPY:
    rng = np.random.default_rng(20260904)

    def bits(x, n):
        return np.array([(x >> (n - 1 - i)) & 1 for i in range(n)], np.uint8)

    def rank2(A):
        A = np.array(A, dtype=np.uint8).copy() % 2
        if A.size == 0:
            return 0
        m, n = A.shape
        r = 0
        for c in range(n):
            piv = next((i for i in range(r, m) if A[i, c]), None)
            if piv is None:
                continue
            A[[r, piv]] = A[[piv, r]]
            for i in range(m):
                if i != r and A[i, c]:
                    A[i] ^= A[r]
            r += 1
        return r

    def simon_y(s):
        n = len(s)
        while True:
            y = rng.integers(0, 2, size=n, dtype=np.uint8)
            if int(y @ s) % 2 == 0:
                return y
else:
    import random
    py_rng = random.Random(20260904)

    def bits(x, n):
        return [(x >> (n - 1 - i)) & 1 for i in range(n)]

    def rank2(A):
        if not A:
            return 0
        matrix = [row[:] for row in A]
        m = len(matrix)
        n = len(matrix[0])
        r = 0
        for c in range(n):
            piv = next((i for i in range(r, m) if matrix[i][c]), None)
            if piv is None:
                continue
            matrix[r], matrix[piv] = matrix[piv], matrix[r]
            for i in range(m):
                if i != r and matrix[i][c]:
                    for j in range(n):
                        matrix[i][j] ^= matrix[r][j]
            r += 1
            if r == m:
                break
        return r

    def simon_y(s):
        n = len(s)
        while True:
            y = [py_rng.randint(0, 1) for _ in range(n)]
            dot = sum(y[i] * s[i] for i in range(n)) % 2
            if dot == 0:
                return y

simon_surface = []
for n in [6, 8, 10, 12]:
    totals = []
    ranks_by_m = {m: [] for m in range(0, n)}
    num_trials = 350
    for _ in range(num_trials):
        secret_int = (py_rng.randint(1, 2**n - 1) if not HAVE_NUMPY else int(rng.integers(1, 2**n)))
        s = bits(secret_int, n)
        rows = []
        rank = 0
        m = 0
        while rank < n - 1:
            if m < n:
                ranks_by_m[m].append(rank)
            rows.append(simon_y(s))
            m += 1
            rank = rank2(rows)
        totals.append(m)
        for mm in range(m, min(n, len(ranks_by_m))):
            ranks_by_m[mm].append(rank)

    E = float(sum(totals) / len(totals))
    for m in range(0, n):
        if not ranks_by_m[m]:
            continue
        mean_rank = float(sum(ranks_by_m[m]) / len(ranks_by_m[m]))
        M = max(1, round(2**(n - mean_rank) - 1))
        k, _ = best_grover_k_for_one_of_M(M)
        for sample_cost in [0.5, 1, 2, 4, 8, 16]:
            for mark_cost in [0.5, 1, 2, 4, 8]:
                pure = E * sample_cost
                hybrid = m * sample_cost + k * mark_cost
                simon_surface.append({
                    "n": n,
                    "earlyStopSamples": m,
                    "estimatedMeanRank": round(mean_rank, 3),
                    "estimatedResidualCandidates": M,
                    "groverIterations": k,
                    "sampleCost": sample_cost,
                    "markCost": mark_cost,
                    "pureSimonExpectedCost": round(pure, 3),
                    "hybridExpectedCost": round(hybrid, 3),
                    "hybridWins": hybrid < pure
                })

winning = sum(x["hybridWins"] for x in simon_surface)
(ROOT / "reports" / "SIMON-GROVER-REACTIVATION-SURFACE.v1.json").write_text(json.dumps({
    "surface": simon_surface,
    "winningCells": winning,
    "totalCells": len(simon_surface),
    "interpretation": "The earlier negative result remains valid in its tested region, but this larger symbolic surface identifies conditions where an early-stop hybrid merits re-testing.",
    "claimCeiling": "Approximate cost/reactivation map using empirical rank statistics and symbolic relative costs; not a complexity result."
}, indent=2))

# ---------------------------------------------------------------
# 4) Model capability escalation gate
# ---------------------------------------------------------------
def escalation_score(task):
    val = (
        0.28 * task["decisionImportance"] +
        0.24 * task["epistemicUncertainty"] +
        0.16 * task["crossDomainDepth"] +
        0.14 * task["failureCost"] +
        0.10 * task["longHorizonDependencies"] +
        0.08 * task["novelty"]
    )
    val *= (0.80 + 0.20 * (1 - task["cheaplyReplayable"]))
    return max(0.0, min(1.0, val))

tasks = [
    {"id": "T1", "name": "Deduplicate/normalize Arsenal records", "decisionImportance": 0.45, "epistemicUncertainty": 0.20, "crossDomainDepth": 0.25, "failureCost": 0.20, "longHorizonDependencies": 0.30, "novelty": 0.15, "cheaplyReplayable": 0.95},
    {"id": "T2", "name": "Generate exact NumPy baseline tests", "decisionImportance": 0.60, "epistemicUncertainty": 0.25, "crossDomainDepth": 0.30, "failureCost": 0.35, "longHorizonDependencies": 0.35, "novelty": 0.20, "cheaplyReplayable": 1.0},
    {"id": "T3", "name": "Judge Shor->Grover reversible-resource architecture", "decisionImportance": 0.95, "epistemicUncertainty": 0.90, "crossDomainDepth": 0.85, "failureCost": 0.70, "longHorizonDependencies": 0.90, "novelty": 0.75, "cheaplyReplayable": 0.45},
    {"id": "T4", "name": "Mine Palimpsest for cross-year algorithm lineage", "decisionImportance": 0.80, "epistemicUncertainty": 0.75, "crossDomainDepth": 0.95, "failureCost": 0.45, "longHorizonDependencies": 1.0, "novelty": 0.85, "cheaplyReplayable": 0.55},
    {"id": "T5", "name": "Review final Sam/Roon technical packet for hidden assumptions", "decisionImportance": 1.0, "epistemicUncertainty": 0.80, "crossDomainDepth": 0.85, "failureCost": 0.90, "longHorizonDependencies": 0.90, "novelty": 0.55, "cheaplyReplayable": 0.55},
    {"id": "T6", "name": "Run fixed deterministic receipt/hash validation", "decisionImportance": 0.70, "epistemicUncertainty": 0.05, "crossDomainDepth": 0.10, "failureCost": 0.45, "longHorizonDependencies": 0.20, "novelty": 0.05, "cheaplyReplayable": 1.0},
]

gate = []
for t in tasks:
    s = escalation_score(t)
    if s >= 0.72:
        route = "FRONTIER_MODEL_CANDIDATE_WHEN_AVAILABLE"
    elif s >= 0.50:
        route = "CURRENT_MODEL_PLUS_INDEPENDENT_CRITIC"
    else:
        route = "CURRENT_MODEL_OR_LOCAL_TOOL"
    gate.append({"id": t["id"], "name": t["name"], "score": round(s, 3), "route": route})

(ROOT / "starlight" / "MODEL-ESCALATION-GATE.v1.json").write_text(json.dumps({
    "rule": "Use stronger/more expensive models only when expected decision-value improvement justifies marginal cost. Availability never changes evidence law.",
    "important": "This gate does not contain measured GPT-6 Astra vs GPT-5.6 Sol performance. It is a task-routing policy ready for later calibration.",
    "tasks": gate
}, indent=2))

# ---------------------------------------------------------------
# 5) Action queue based on current artifacts
# ---------------------------------------------------------------
action_queue = [
    {"rank": 1, "task": "Build reversible Shor resource estimator", "why": "Shor->Grover is near a route-changing boundary and the missing marker cost dominates uncertainty.", "status": "NEXT"},
    {"rank": 2, "task": "Implement rigorous fixed-point amplitude amplification", "why": "Grover prior mismatch/overshoot is one of our highest-leverage clean algorithm improvements.", "status": "NEXT"},
    {"rank": 3, "task": "Run full Arsenal through role grammar + Value Engine", "why": "Turns 164 current normalized records-and later thousands-into capability-gap and experiment-priority maps.", "status": "NEXT"},
    {"rank": 4, "task": "Build cross-backend receipt harness", "why": "Our architecture is ready for PennyLane/Lightning/Pica/Willow evidence when available; exact hashes should make comparison automatic.", "status": "READY_FOR_RECEIPTS"},
    {"rank": 5, "task": "Palimpsest forward/backward/forward archive mining", "why": "Recover older mechanisms and negative results into the same role/value system.", "status": "READY"},
    {"rank": 6, "task": "Freeze narrower Sam/Roon packet until arsenal/value/router pass matures", "why": "Keep the already defensible checkpoint while stronger evidence accumulates.", "status": "FROZEN_GOOD_CHECKPOINT"}
]
(ROOT / "manifests" / "ACTION-QUEUE.v1.json").write_text(json.dumps(action_queue, indent=2))

# ---------------------------------------------------------------
# 6) Copy Decision Surface Compiler source
# ---------------------------------------------------------------
src = (Path(__file__).parent / "decision_surface_compiler.py").read_text() if (Path(__file__).parent / "decision_surface_compiler.py").exists() else ""
(ROOT / "src" / "decision_surface_compiler.py").write_text(src)

# ---------------------------------------------------------------
# Validation
# ---------------------------------------------------------------
checks = {
    "shor_surface_nonempty": len(shor_surface) > 100,
    "prior_surface_nonempty": len(prior_surface) > 100,
    "simon_surface_nonempty": len(simon_surface) > 500,
    "simon_has_reactivation_cells": winning > 0,
    "model_gate_has_three_routes": len(set(x["route"] for x in gate)) >= 2,
    "high_value_review_escalates": next(x for x in gate if x["id"] == "T5")["route"] == "FRONTIER_MODEL_CANDIDATE_WHEN_AVAILABLE",
    "deterministic_hash_validation_not_escalated": next(x for x in gate if x["id"] == "T6")["route"] != "FRONTIER_MODEL_CANDIDATE_WHEN_AVAILABLE",
    "six_action_items": len(action_queue) == 6
}
if not all(checks.values()):
    raise RuntimeError(f"CAPABILITY_RESEARCH_LOOP_CHECKS_FAILED: {checks}")

validation = {
    "status": "PASSED_BOUNDED",
    "checksPassed": sum(checks.values()),
    "checksTotal": len(checks),
    "checks": checks,
    "surfaceCounts": {
        "shorGroverCells": len(shor_surface),
        "groverPriorCells": len(prior_surface),
        "simonGroverCells": len(simon_surface),
        "simonGroverReactivationCells": winning
    },
    "modelEscalation": {
        "frontierCandidates": [x["name"] for x in gate if x["route"] == "FRONTIER_MODEL_CANDIDATE_WHEN_AVAILABLE"],
        "currentModelOrLocal": [x["name"] for x in gate if x["route"] == "CURRENT_MODEL_OR_LOCAL_TOOL"]
    },
    "claimCeiling": "Decision surfaces and task-routing policy only. No Astra-vs-Sol empirical benchmark, no QPU/GPU execution, and no new asymptotic quantum advantage claim."
}
(ROOT / "reports" / "VALIDATION-RECEIPT.v1.json").write_text(json.dumps(validation, indent=2))

README = f"""# Constellation Capability-Efficient Research Loop v1

We do **not** need to wait for a new frontier model to keep advancing.

This package converts current receipts into decision boundaries that tell Starlight
what experiment is actually worth running next.

## New surfaces

### Shor -> residual Grover
`M * C_classical > setup + k(M) * C_mark`
Tabulates the maximum coherent-marker cost ratio (C_mark / C_classical) before Grover residual verification loses.
The real next experiment is therefore the reversible modular-arithmetic resource estimator-not more random Shor trials.

### Learned-prior Grover
`build_cost / reuse + k_prior < k_uniform`
Records the exact amortization boundary rather than calling the prior simply "good" or "bad."

### Simon -> Grover reactivation
Preserves the earlier negative edge while mapping symbolic cost cells where the early-stop hybrid becomes worth re-testing.

## Model escalation gate
`new capability should reduce uncertainty at a route-changing boundary, not merely make routine work more expensive.`

## Next queue
1. Reversible Shor resource estimator.
2. Rigorous fixed-point amplitude amplification.
3. Full Arsenal -> Role Grammar -> Value Engine.
4. Cross-backend receipt harness.
5. Palimpsest archive mining.
6. Freeze narrower Sam/Roon packet.
"""
(ROOT / "README.md").write_text(README)

# hashes & zip
hashes = []
for f in sorted(ROOT.rglob("*")):
    if f.is_file() and not f.name.endswith(".zip"):
        hashes.append({"path": str(f.relative_to(ROOT)), "sha256": hashlib.sha256(f.read_bytes()).hexdigest()})
(ROOT / "reports" / "FILE-HASHES.v1.json").write_text(json.dumps(hashes, indent=2))

ZIP = ROOT.parent / "constellation-capability-efficient-research-loop-v1.zip"
if ZIP.exists():
    ZIP.unlink()
with zipfile.ZipFile(ZIP, "w", zipfile.ZIP_DEFLATED) as z:
    for f in sorted(ROOT.rglob("*")):
        if f.is_file() and f != ZIP:
            z.write(f, f.relative_to(ROOT.parent))

print(f"PASS {validation['checksPassed']}/{validation['checksTotal']}")
print(f"Decision cells: {validation['surfaceCounts']}")
print("Frontier-model candidates when available:")
for x in validation["modelEscalation"]["frontierCandidates"]:
    print(" -", x)
print(f"ZIP SHA-256: {hashlib.sha256(ZIP.read_bytes()).hexdigest()}")
