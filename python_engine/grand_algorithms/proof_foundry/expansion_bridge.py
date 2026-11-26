"""
Constellation Proof Foundry: Ben-Sasson & Wigderson (2001) Expansion-to-Width Bridge
Instantiates Theorem 4.4 on the Petersen Graph (10 vertices, 15 edges, degree 3).
Evaluates all 672 balanced cuts to certify minimum boundary = 5, proving resolution refutation width >= 5.
"""
from itertools import combinations
import hashlib
import json
from .width_engine import tseitin


def petersen_edges():
    """Returns the 15 canonical edges of the Petersen Graph."""
    return sorted({
        tuple(sorted(e))
        for i in range(5)
        for e in ((i, (i + 1) % 5), (i, i + 5), (i + 5, (i + 2) % 5 + 5))
    })


def verify_balanced_cuts(cert):
    n = cert['vertices']
    edges = [tuple(e) for e in cert['edges']]
    if type(n) is not int or n < 2 or len(edges) != len(set(edges)):
        raise ValueError('invalid graph structure')
    
    adjacency = {i: set() for i in range(n)}
    for u, v in edges:
        adjacency[u].add(v)
        adjacency[v].add(u)

    # Check graph connectivity
    reached, todo = set(), [0]
    while todo:
        v = todo.pop()
        if v not in reached:
            reached.add(v)
            todo.extend(adjacency[v] - reached)
    if len(reached) != n:
        raise ValueError('cited theorem requires connected graph')

    # Expected balanced cuts (sizes 4, 5, 6 for n=10)
    expected = {
        tuple(s) for k in range((n + 2) // 3, (2 * n) // 3 + 1)
        for s in combinations(range(n), k)
    }

    seen, best = set(), len(edges)
    for row in cert['cuts']:
        raw = row['subset']
        s = set(raw)
        key = tuple(sorted(s))
        if len(raw) != len(s) or key not in expected or key in seen:
            raise ValueError('duplicate / invalid balanced subset')
        seen.add(key)
        degree_sum = sum(len(adjacency[v]) for v in s)
        twice_internal = sum(len(adjacency[v] & s) for v in s)
        boundary = degree_sum - twice_internal
        if type(row['boundary']) is not int or boundary != row['boundary']:
            raise ValueError('cut boundary mismatch')
        best = min(best, boundary)

    if seen != expected or cert['minimum_boundary'] != best:
        raise ValueError('incomplete subset coverage or incorrect minimum')

    return {'balanced_subsets_checked': len(seen), 'minimum_boundary': best}


def run_petersen_expansion_bridge():
    n = 10
    edges = petersen_edges()
    cuts = []
    # Test all balanced subsets of size 4, 5, 6
    for k in range((n + 2) // 3, (2 * n) // 3 + 1):
        for subset in combinations(range(n), k):
            chosen = set(subset)
            cuts.append({
                'subset': list(subset),
                'boundary': sum((a in chosen) != (b in chosen) for a, b in edges)
            })

    min_b = min(c['boundary'] for c in cuts)
    cert = {
        'graph_name': 'Petersen Graph (10 vertices, 15 edges, 3-regular)',
        'vertices': n,
        'edges': [list(e) for e in edges],
        'cuts': cuts,
        'minimum_boundary': min_b
    }

    verification = verify_balanced_cuts(cert)

    # Construct Tseitin CNF for Petersen Graph with odd total charge
    inc = [[i for i, e in enumerate(edges) if v in e] for v in range(n)]
    charges = [1] + [0] * 9  # Total charge = 1 (odd)
    cnf = tseitin(len(edges), charges, inc)

    report = {
        'challenge': 'P vs NP / Ben-Sasson & Wigderson Expansion-to-Width Bridge',
        'graph': 'Petersen Graph (10 vertices, 15 edges)',
        'balanced_subsets_tested': verification['balanced_subsets_checked'],
        'certified_minimum_boundary': verification['minimum_boundary'],
        'cnf_variables': len(edges),
        'cnf_clauses': len(cnf),
        'initial_axiom_width': 3,
        'derived_resolution_width_lower_bound': verification['minimum_boundary'],
        'theorem_citation': 'Ben-Sasson & Wigderson (2001) Theorem 4.4: w(F |- 0) >= b(G)',
        'significance': 'Establishes that refuting Petersen Tseitin requires width >= 5 (> 3), proving non-trivial expansion lower bound without naive XOR blowup.',
        'claim_ceiling': 'Finite certificate on Petersen graph. Scalable exponential lower bounds require expander graph families with bounded degree and unbounded vertex count.'
    }
    return report


if __name__ == '__main__':
    res = run_petersen_expansion_bridge()
    print(json.dumps(res, indent=2))
