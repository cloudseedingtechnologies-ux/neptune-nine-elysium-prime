"""
Constellation Proof Foundry: Standalone Finite Certificate Verifier
Standard Library only; imports no search or generator engines.
Verifies resolution refutations (upper bounds) and saturated closed sets (lower bounds).
"""
import json
import sys


def check(cert):
    if type(cert.get('version')) is not int or cert['version'] != 1:
        raise ValueError('unsupported certificate version')
    if cert.get('system') != 'nontautological resolution with weakening; no new variables':
        raise ValueError('unsupported proof system')

    n, w = cert['n_vars'], cert['width']
    if type(n) is not int or type(w) is not int or not 0 <= w <= n or n < 1:
        raise ValueError('invalid domain')

    def clause(raw, cap=True):
        if any(type(x) is not int or not 1 <= abs(x) <= n for x in raw):
            raise ValueError('invalid literal')
        c = frozenset(raw)
        if len(c) != len(raw) or any(-x in c for x in c) or (cap and len(c) > w):
            raise ValueError('invalid clause')
        return c

    axioms = [clause(c, False) for c in cert['cnf']]

    if cert['kind'] == 'upper':
        lines = []
        for step in cert['proof']:
            c = clause(step['clause'])
            def parent(i):
                if type(i) is not int or not 0 <= i < len(lines):
                    raise ValueError('invalid / future parent index')
                return lines[i]

            rule = step['rule']
            if rule == 'axiom':
                idx = step['axiom']
                if type(idx) is not int or not 0 <= idx < len(axioms) or c != axioms[idx]:
                    raise ValueError('axiom mismatch')
            elif rule == 'weaken':
                if type(step.get('literal')) is not int:
                    raise ValueError('invalid weakening literal')
                p = parent(step['parent'])
                if not p < c or len(c - p) != 1 or c - p != {step['literal']}:
                    raise ValueError('invalid weakening')
            elif rule == 'resolve':
                pivot = step['pivot']
                if type(pivot) is not int:
                    raise ValueError('invalid pivot type')
                a, b = map(parent, step['parents'])
                if pivot not in a or -pivot not in b:
                    raise ValueError('missing pivot in parent clauses')
                if c != (a - {pivot}) | (b - {-pivot}):
                    raise ValueError('resolvent mismatch')
            else:
                raise ValueError(f'unknown rule {rule}')
            lines.append(c)

        if not lines or lines[-1] != frozenset():
            raise ValueError('no empty clause conclusion')
        return {'kind': 'upper', 'width_at_most': w, 'proof_lines': len(lines)}

    if cert['kind'] != 'lower':
        raise ValueError('unknown certificate kind')

    raw = cert['closed_set']
    closed = {clause(c) for c in raw}
    if len(closed) != len(raw) or frozenset() in closed:
        raise ValueError('duplicate clauses or empty clause found in lower witness')
    if any(a not in closed for a in axioms if len(a) <= w):
        raise ValueError('missing allowed axiom')

    for a in closed:
        if len(a) < w:
            for v in range(1, n + 1):
                if v not in a and -v not in a:
                    for lit in (v, -v):
                        if a | {lit} not in closed:
                            raise ValueError('not closed under weakening')
        for b in closed:
            for pivot in a:
                if -pivot not in b:
                    continue
                r = (a - {pivot}) | (b - {-pivot})
                if len(r) <= w and not any(-x in r for x in r) and r not in closed:
                    raise ValueError('not closed under bounded-width resolution')

    return {'kind': 'lower', 'width_strictly_greater_than': w, 'closed_clauses': len(closed)}


if __name__ == '__main__':
    for name in sys.argv[1:]:
        with open(name) as f:
            print(json.dumps({'file': name, **check(json.load(f))}, sort_keys=True))
