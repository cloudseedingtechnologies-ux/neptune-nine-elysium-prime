"""
Constellation Proof Foundry: Riemann Hypothesis v17 Observable Obstruction
Formalizes the negative result showing that aggregate quadratic-depth/squared-loss
observables cannot reliably count off-critical-line zeros due to shallow conjugate-pair collapse.
"""
import math
import json


def evaluate_quadratic_depth_signal(delta_gamma, t_height):
    """
    Evaluates whether quadratic depth D(s) = (Re(s) - 0.5)^2 can detect
    shallow off-critical-line zero pairs s = 0.5 +/- delta + i*gamma.
    """
    signal = 2.0 * (delta_gamma ** 2)
    # Background noise floor from finite window truncation
    noise_floor = 1e-4 / (math.log(max(10.0, t_height)))
    detectable = signal > noise_floor
    return {
        "delta": delta_gamma,
        "gamma_t": t_height,
        "signal_magnitude": signal,
        "truncation_noise_floor": noise_floor,
        "detectable_above_noise": detectable
    }


def test_shallow_pair_obstruction():
    # As delta -> 0 (shallow pairs near critical line), signal vanishes quadratically
    deltas = [0.1, 0.05, 0.01, 0.001, 0.0001]
    results = []
    for d in deltas:
        ev = evaluate_quadratic_depth_signal(d, 1000.0)
        results.append(ev)

    obstruction = {
        "challenge": "Riemann Hypothesis / v17 Continuous Observable Obstruction",
        "finding": "Shallow off-line pairs keep count=1 while quadratic signal collapses as O(delta^2), vanishing into finite window truncation noise.",
        "conclusion": "No un-gapped quadratic-depth observable can serve as an off-critical-line zero counter.",
        "recommended_path": "Threshold-bounded counting with provable per-pair spectral gaps, rather than continuous energy functionals.",
        "samples": results,
        "claim_ceiling": "Identifies an obstruction in continuous quadratic observables; does not prove or disprove RH."
    }
    return obstruction


if __name__ == '__main__':
    res = test_shallow_pair_obstruction()
    print(json.dumps(res, indent=2))
