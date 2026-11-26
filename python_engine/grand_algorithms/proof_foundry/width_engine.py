"""
Constellation Proof Foundry: Exact Width-Bounded Resolution with Weakening
Generates both upper bound refutations (derivation graph) and lower bound saturated closed sets.
"""
from itertools import combinations


def normalize(raw):
    return tuple(sorted(set(raw), key=lambda x: (abs(x), x)))


def validate(cnf, n):
    if type(n) is not int or n < 1:
        raise ValueError('positive variable count required')
    for c in cnf:
        if any(type(x) is not int or x == 0 or abs(x) > n for x in c):
            raise ValueError('invalid literal')
        if len(set(c)) != len(c) or any(-x in c for x in c):
            raise ValueError('clauses must be duplicate-free and nontautological')


def saturate(cnf, n, width):
    validate(cnf, n)
    if type(width) is not int or width < 0 or width > n:
        raise ValueError('invalid width')
    lines, reasons, seen = [], [], {}

    def add(c, reason):
        c = normalize(c)
        if len(c) <= width and c not in seen:
            seen[c] = len(lines)
            lines.append(c)
            reasons.append(reason)

    for ax, c in enumerate(cnf):
        add(c, {'rule': 'axiom', 'axiom': ax})

    cursor = 0
    while cursor < len(lines) and () not in seen:
        a = lines[cursor]
        # One-literal weakening
        if len(a) < width:
            for v in range(1, n + 1):
                if v not in a and -v not in a:
                    for lit in (-v, v):
                        add(a + (lit,), {'rule': 'weaken', 'parent': cursor, 'literal': lit})
        for j in range(cursor):
            b = lines[j]
            for lit in a:
                if -lit in b:
                    r = set(a).difference((lit,)) | set(b).difference((-lit,))
                    if not any(-x in r for x in r):
                        add(r, {'rule': 'resolve', 'parents': [cursor, j], 'pivot': lit})
        cursor += 1

    base = {
        'version': 1,
        'n_vars': n,
        'width': width,
        'cnf': [list(c) for c in cnf],
        'system': 'nontautological resolution with weakening; no new variables'
    }

    if () in seen:
        # Dependency cone of empty clause
        needed = set()
        def visit(i):
            if i in needed:
                return
            needed.add(i)
            r = reasons[i]
            for p in r.get('parents', [r['parent']] if 'parent' in r else []):
                visit(p)
        visit(seen[()])
        old = sorted(needed)
        remap = {i: j for j, i in enumerate(old)}
        proof = []
        for i in old:
            r = dict(reasons[i])
            if 'parent' in r:
                r['parent'] = remap[r['parent']]
            if 'parents' in r:
                r['parents'] = [remap[p] for p in r['parents']]
            proof.append({'clause': list(lines[i]), **r})
        return {**base, 'kind': 'upper', 'proof': proof}

    return {**base, 'kind': 'lower', 'closed_set': [list(c) for c in lines]}


def php(pigeons, holes):
    v = lambda i, j: i * holes + j + 1
    return [tuple(v(i, j) for j in range(holes)) for i in range(pigeons)] + [
        (-v(i, j), -v(k, j)) for i, k in combinations(range(pigeons), 2) for j in range(holes)
    ]


def tseitin(n_edges, charges, incidence):
    """Loopless undirected multigraph; each edge has two distinct endpoints."""
    if type(n_edges) is not int or n_edges < 0 or len(charges) != len(incidence):
        raise ValueError('invalid dimensions')
    if any(type(c) is not int or c not in (0, 1) for c in charges):
        raise ValueError('charges must be binary')
    counts = [0] * n_edges
    for row in incidence:
        if len(row) != len(set(row)):
            raise ValueError('self-loop / repeated local edge not supported')
        for e in row:
            if type(e) is not int or not 0 <= e < n_edges:
                raise ValueError('invalid edge')
            counts[e] += 1
    if any(c != 2 for c in counts):
        raise ValueError('each edge must occur at exactly two vertices')
    clauses = []
    for charge, row in zip(charges, incidence):
        for bits in range(1 << len(row)):
            if bits.bit_count() % 2 != charge:
                clauses.append(tuple(-(e + 1) if bits >> j & 1 else e + 1 for j, e in enumerate(row)))
    return clauses
