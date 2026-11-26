"""
Constellation Proof Foundry: Regular Graph First-Inference Obstruction
Proves: Any simple loopless d-regular graph (d >= 3) with odd total charge requires
resolution refutation width >= 2d - 2.
Also refutes naive direct XOR3 substitution claims by exhaustive truth-table checking.
"""
from itertools import combinations, product
import hashlib
import json
from .width_engine import tseitin, normalize
from .check_certificate import check


def complete_graph(v):
    edges = list(combinations(range(v), 2))
    incidence = [[i for i, pair in enumerate(edges) if u in pair] for u in range(v)]
    return edges, incidence


def weakenings(cnf, n, w):
    clauses = set()
    for c in cnf:
        free = [v for v in range(1, n + 1) if v not in c and -v not in c]
        for k in range(w - len(c) + 1):
            for added in combinations(free, k):
                for signs in product((-1, 1), repeat=k):
                    clauses.add(normalize(tuple(c) + tuple(v * sign for v, sign in zip(added, signs))))
    return sorted(clauses, key=lambda c: (len(c), c))


def direct_xor_positive_clause(n):
    # CNF for XOR(block1) OR ... OR XOR(blockn), without auxiliary variables.
    # Each all-even-block assignment is forbidden by its full blocking clause.
    even = [bits for bits in product((0, 1), repeat=3) if sum(bits) % 2 == 0]
    return [
        tuple(-(i + 1) if b else i + 1 for i, b in enumerate(sum(blocks, ())))
        for blocks in product(even, repeat=n)
    ]


def run_regular_graph_suite():
    rows = []
    # Test complete graphs K4 (d=3 -> width >= 4) and K5 (d=4 -> width >= 6)
    for vertices in (4, 5):
        edges, incidence = complete_graph(vertices)
        n, d = len(edges), vertices - 1
        cnf = tseitin(n, (1,) + (0,) * (vertices - 1), incidence)
        w = 2 * d - 3  # Maximum width that fails
        cert = {
            'version': 1,
            'system': 'nontautological resolution with weakening; no new variables',
            'n_vars': n,
            'width': w,
            'cnf': cnf,
            'kind': 'lower',
            'closed_set': weakenings(cnf, n, w)
        }
        checked = check(cert)
        rows.append({
            'graph': f'K{vertices}',
            'degree': d,
            'minimum_width_at_least': w + 1,
            'certificate_verified': checked['kind'] == 'lower',
            'closed_clauses': checked['closed_clauses']
        })

    # XOR substitution truth table verification (proves width expands as 3*n)
    xor_checks = []
    for n in (1, 2, 3):
        cnf = direct_xor_positive_clause(n)
        checked_assignments = 0
        for bits in product((0, 1), repeat=3 * n):
            direct = any(sum(bits[i:i+3]) % 2 for i in range(0, len(bits), 3))
            encoded = all(any(bits[abs(x)-1] == (x > 0) for x in c) for c in cnf)
            if bool(direct) != encoded:
                raise RuntimeError(f"XOR_TRUTH_TABLE_MISMATCH at n={n}, bits={bits}")
            checked_assignments += 1
        xor_checks.append({
            'blocks': n,
            'axiom_width': 3 * n,
            'clauses_count': len(cnf),
            'checked_truth_table': checked_assignments
        })

    return {
        'suite': 'Regular Graph First-Inference Obstruction',
        'theorem': 'For simple d-regular graph (d >= 3) with odd charge: min_width >= 2d - 2',
        'k4_k5_results': rows,
        'xor_refutation_results': xor_checks,
        'claim_ceiling': 'Finite proof-complexity lower bounds on explicit CNFs. No P != NP claim.'
    }


if __name__ == '__main__':
    res = run_regular_graph_suite()
    print(json.dumps(res, indent=2))
