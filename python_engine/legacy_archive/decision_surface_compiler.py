"""Constellation Decision Surface Compiler v1
Part of the Capability-Efficient Research Loop.
Extracts mathematical decision boundaries for:
1. Shor residual-verification break-even surface
2. Learned-prior Grover amortization surface
3. Simon early-stop reactivation surface
4. Starlight Model Capability Escalation Gate
"""

from __future__ import annotations
import math
from typing import Dict, Any, List, Optional, Tuple

def grover_success(p: float, k: int) -> float:
    """Exact success probability of standard Grover search after k iterations with initial target mass p."""
    if p <= 0.0:
        return 0.0
    if p >= 1.0:
        return 1.0
    theta = math.asin(math.sqrt(p))
    return math.sin((2 * k + 1) * theta) ** 2

def best_grover_k_for_one_of_M(M: int) -> Tuple[int, float]:
    """Finds optimal Grover iteration count k and resulting success probability for 1 target in M items."""
    if M <= 1:
        return 0, 1.0
    p = 1.0 / M
    theta = math.asin(math.sqrt(p))
    cap = max(2, int(math.ceil(math.pi / (2 * theta))))
    best_k = 0
    best_prob = 0.0
    for k in range(cap + 1):
        succ = grover_success(p, k)
        if succ > best_prob:
            best_prob = succ
            best_k = k
    return best_k, best_prob

def best_k(M: int) -> int:
    """Convenience alias returning only the optimal iteration count k."""
    k, _ = best_grover_k_for_one_of_M(M)
    return k

def residual_break_even(M: int, setup_ratio: float = 0.0) -> float:
    """
    Maximum C_mark / C_classical allowed before Grover residual verification loses.
    Equation: M * C_classical > setup + k(M) * C_mark
    rho = (M - setup / C_classical) / k(M)
    """
    k = best_k(M)
    if k == 0:
        return float("inf")
    return max(0.0, (M - setup_ratio) / k)

def prior_break_even_reuse(N: int, target_mass: float, build_cost: float) -> Optional[float]:
    """
    Calculates minimum reuse count for a learned prior to amortize its construction cost.
    Equation: build_cost / reuse + k_prior < k_uniform
    Returns None if prior does not save iterations.
    """
    ku = best_k(N)
    target_mass = min(0.95, max(1e-9, target_mass))
    effective_M = max(1, round(1.0 / target_mass))
    kp = best_k(effective_M)
    saved = ku - kp
    if saved <= 0:
        return None
    return build_cost / saved

def escalation_score(task: Dict[str, float]) -> float:
    """
    Starlight Model Capability Escalation Gate formula.
    Weights 6 core dimensions and applies replayability discount.
    """
    importance = task.get("importance", task.get("decisionImportance", 0.5))
    uncertainty = task.get("uncertainty", task.get("epistemicUncertainty", 0.5))
    cross_domain = task.get("crossDomain", task.get("crossDomainDepth", 0.5))
    failure_cost = task.get("failureCost", 0.5)
    long_horizon = task.get("longHorizon", task.get("longHorizonDependencies", 0.5))
    novelty = task.get("novelty", 0.5)
    replayable = task.get("replayable", task.get("cheaplyReplayable", 0.5))

    raw_val = (
        0.28 * importance +
        0.24 * uncertainty +
        0.16 * cross_domain +
        0.14 * failure_cost +
        0.10 * long_horizon +
        0.08 * novelty
    )
    discounted = raw_val * (0.80 + 0.20 * (1.0 - replayable))
    return max(0.0, min(1.0, discounted))

def route_for_score(score: float) -> str:
    if score >= 0.72:
        return "FRONTIER_MODEL_CANDIDATE_WHEN_AVAILABLE"
    elif score >= 0.50:
        return "CURRENT_MODEL_PLUS_INDEPENDENT_CRITIC"
    else:
        return "CURRENT_MODEL_OR_LOCAL_TOOL"
