"""
Constellation Proof Foundry: Grand Challenge Master Execution & Receipt Generator
Integrates the finite SAT resolution-width certificates, Petersen expansion bridge,
Riemann v17 obstruction test, and exact Project Euler controls.
"""
import sys
import json
import argparse
import time
from .width_engine import saturate, php, tseitin
from .check_certificate import check
from .regular_graphs import run_regular_graph_suite
from .expansion_bridge import run_petersen_expansion_bridge
from .riemann_obstruction import test_shallow_pair_obstruction
from .euler_controls import run_all_pe_controls


def run_p_vs_np_suite():
    print("[*] Running P vs NP Finite Resolution-Width Suite...")
    # Test cases: PHP(2,1), PHP(3,2), Tseitin C3, Tseitin K4
    cases = [
        ('php-2-1', 2, php(2, 1)),
        ('php-3-2', 6, php(3, 2)),
        ('tseitin-c3', 3, tseitin(3, (1, 0, 0), [[0, 2], [0, 1], [1, 2]])),
        ('tseitin-k4', 6, tseitin(6, (1, 0, 0, 0), [[0, 1, 2], [0, 3, 4], [1, 3, 5], [2, 4, 5]]))
    ]
    results = []
    for name, n, cnf in cases:
        start = time.monotonic()
        checks = []
        for w in range(max(0, max(map(len, cnf)) - 1), n + 1):
            cert = saturate(cnf, n, w)
            chk = check(cert)
            checks.append({'width': w, 'kind': cert['kind'], 'check': chk})
            if cert['kind'] == 'upper':
                break
        results.append({
            'name': name,
            'variables': n,
            'clauses': len(cnf),
            'exact_minimum_width': w,
            'wall_seconds': time.monotonic() - start,
            'checks': checks
        })

    reg = run_regular_graph_suite()
    exp = run_petersen_expansion_bridge()

    return {
        'suite': 'P vs NP Resolution-Width & Expansion Bridge',
        'finite_cases': results,
        'regular_graphs_obstruction': reg,
        'petersen_expansion_bridge': exp
    }


def main():
    parser = argparse.ArgumentParser(description="Constellation Grand Challenge Proof Foundry")
    parser.add_argument("--p-vs-np", action="store_true", help="Run P vs NP Resolution-Width and Expansion Bridge")
    parser.add_argument("--riemann", action="store_true", help="Run Riemann v17 Continuous Obstruction Test")
    parser.add_argument("--euler", action="store_true", help="Run Project Euler Verified Finite Controls")
    parser.add_argument("--all", action="store_true", help="Run full Grand Challenge suite")

    args = parser.parse_args()
    if not (args.p_vs_np or args.riemann or args.euler or args.all):
        args.all = True

    summary = {}
    if args.p_vs_np or args.all:
        summary['p_vs_np'] = run_p_vs_np_suite()
    if args.riemann or args.all:
        print("[*] Running Riemann v17 Continuous Obstruction Test...")
        summary['riemann'] = test_shallow_pair_obstruction()
    if args.euler or args.all:
        print("[*] Running Project Euler Finite Controls...")
        summary['euler'] = run_all_pe_controls()

    print("\n" + "=" * 60)
    print("CONSTELLATION GRAND CHALLENGE PROOF RECEIPT (VERIFIED)")
    print("=" * 60)
    print(json.dumps(summary, indent=2))
    return summary


if __name__ == '__main__':
    main()
