"""The contained system: the cube's trees folded into finite graphs, and their spectra.

    python3 -B "Pages/Abrahamic Cube/reference/contained.py"            print the table
    python3 -B "Pages/Abrahamic Cube/reference/contained.py" --write    also write results/contained.json
    python3 -B "Pages/Abrahamic Cube/reference/contained.py" --check    fail if results/contained.json is out of date

The eight sector generators 2 +- i +- j +- k (norm 7) and the six channel generators 1 +- 2i, 1 +- 2j, 1 +- 2k (norm 5)
are sent to PGL2(F_q) by a + b i + c j + d k -> [[a + b x, c + d x], [-c + d x, a - b x]] with x^2 = -1 (mod q).
The Cayley graphs X^{7,q} (8-regular) and X^{5,q} (6-regular) are finite quotients of the two infinite trees. This file
computes, exactly where it can and in floating point for the eigenvalues:
  * vertices, degree, connectivity, bipartiteness, girth;
  * the largest nontrivial eigenvalue against the Ramanujan bound 2 sqrt(p) [COMPUTED: the bound itself is a theorem
    of Lubotzky-Phillips-Sarnak / Eichler-Deligne, checked here, not proved];
  * that the two adjacency operators commute (A5 A7 = A7 A5, exactly, path by path): the 5-7 squares at work;
  * the non-backtracking walk on directed edges: doubly stochastic, and one-way (a step that is allowed is never
    allowed backwards), the property the torsional pump asks of its cycle.
Needs numpy.
"""
import json
import math
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'results', 'contained.json')

S7 = [(2, s1, s2, s3) for s1 in (1, -1) for s2 in (1, -1) for s3 in (1, -1)]
S5 = [(1, 2, 0, 0), (1, -2, 0, 0), (1, 0, 2, 0), (1, 0, -2, 0), (1, 0, 0, 2), (1, 0, 0, -2)]


def sqrt_minus_one(q):
    for x in range(2, q):
        if (x * x + 1) % q == 0:
            return x
    raise ValueError(f'{q} has no square root of -1')


def to_matrix(g, q, x):
    a, b, c, d = g
    return ((a + b * x) % q, (c + d * x) % q, (-c + d * x) % q, (a - b * x) % q)


def normalise(m, q):
    """The canonical representative of a matrix in PGL2(F_q): first nonzero entry scaled to 1."""
    for v in m:
        if v % q:
            inv = pow(v, q - 2, q)
            return tuple((e * inv) % q for e in m)
    raise ValueError('zero matrix')


def mul(m, n, q):
    a, b, c, d = m
    e, f, g, h = n
    return ((a * e + b * g) % q, (a * f + b * h) % q, (c * e + d * g) % q, (c * f + d * h) % q)


def cayley(gens, q):
    x = sqrt_minus_one(q)
    mats = [normalise(to_matrix(g, q, x), q) for g in gens]
    start = normalise((1, 0, 0, 1), q)
    index, order, frontier = {start: 0}, [start], [start]
    while frontier:
        nxt = []
        for v in frontier:
            for m in mats:
                w = normalise(mul(v, m, q), q)
                if w not in index:
                    index[w] = len(order)
                    order.append(w)
                    nxt.append(w)
        frontier = nxt
    n = len(order)
    nbr = np.zeros((n, len(mats)), dtype=np.int64)
    for i, v in enumerate(order):
        for s, m in enumerate(mats):
            nbr[i, s] = index[normalise(mul(v, m, q), q)]
    return order, index, nbr


def adjacency(nbr):
    n = nbr.shape[0]
    A = np.zeros((n, n), dtype=np.int64)
    for s in range(nbr.shape[1]):
        A[np.arange(n), nbr[:, s]] += 1
    return A


def girth(nbr):
    """Shortest cycle through vertex 0 (the graph is vertex-transitive): BFS, remembering the first step."""
    n = nbr.shape[0]
    dist, parent = [-1] * n, [-1] * n
    dist[0] = 0
    frontier, best = [0], math.inf
    while frontier and 2 * dist[frontier[0]] + 1 < best:
        nxt = []
        for v in frontier:
            for w in nbr[v]:
                w = int(w)
                if dist[w] < 0:
                    dist[w], parent[w] = dist[v] + 1, v
                    nxt.append(w)
                elif w != parent[v]:
                    best = min(best, dist[v] + dist[w] + 1)
        frontier = nxt
    return best


def bipartite(nbr):
    n = nbr.shape[0]
    colour = [-1] * n
    colour[0] = 0
    stack = [0]
    while stack:
        v = stack.pop()
        for w in nbr[v]:
            w = int(w)
            if colour[w] < 0:
                colour[w] = 1 - colour[v]
                stack.append(w)
            elif colour[w] == colour[v]:
                return False
    return True


def nonbacktracking(nbr, inv):
    """The non-backtracking walk on directed edges (v, s): from (v, s) to (v s, t) for every t != inv(s)."""
    n, k = nbr.shape
    rows_in = np.zeros(n * k, dtype=np.int64)
    one_way = True
    for v in range(n):
        for s in range(k):
            w = int(nbr[v, s])
            for t in range(k):
                if t != inv[s]:
                    rows_in[w * k + t] += 1
                    # the reverse step (w, t) -> (v, s) needs v = w t and s != inv(t); it is allowed only on a 2-cycle
                    if int(nbr[w, t]) == v and s != inv[t]:
                        one_way = False
    return {'states': n * k, 'out_degree': k - 1, 'in_degree_uniform': bool((rows_in == k - 1).all()), 'one_way': one_way}


def study(p, q):
    gens = S7 if p == 7 else S5
    inv = [7 - s for s in range(8)] if p == 7 else [s ^ 1 for s in range(6)]
    order, _, nbr = cayley(gens, q)
    ev = np.linalg.eigvalsh(adjacency(nbr).astype(float))
    deg = len(gens)
    nontrivial = [abs(e) for e in ev if abs(abs(e) - deg) > 1e-8]
    lam = max(nontrivial)
    legendre = pow(p, (q - 1) // 2, q)
    return {
        'p': p, 'q': q, 'degree': deg, 'vertices': len(order), 'group': 'PGL2' if legendre == q - 1 else 'PSL2',
        'bipartite': bipartite(nbr), 'girth': girth(nbr), 'lambda': round(float(lam), 6), 'bound': round(2 * math.sqrt(p), 6),
        'ramanujan': bool(lam <= 2 * math.sqrt(p) + 1e-9), 'gap': round(float(deg - lam), 6),
        'nonbacktracking': nonbacktracking(nbr, inv),
    }, order, nbr


def main():
    rows, graphs = [], {}
    for q in (13, 17):
        for p in (5, 7):
            r, order, nbr = study(p, q)
            rows.append(r)
            graphs[(p, q)] = (order, nbr)
    # the two engines commute on the same vertex set: for every vertex the 48 two-step paths "channel then sector" end
    # where the 48 paths "sector then channel" end, as multisets (A5 A7 = A7 A5, exactly)
    commute = []
    for q in (13, 17):
        o5, n5 = graphs[(5, q)]
        o7, n7 = graphs[(7, q)]
        pos7 = {v: i for i, v in enumerate(o7)}
        to7 = np.array([pos7[v] for v in o5], dtype=np.int64)           # index in o7 of each vertex of o5
        to5 = np.argsort(to7)                                             # index in o5 of each vertex of o7
        ok = True
        for x in range(len(o5)):
            ab = sorted(int(to5[n7[to7[int(a)], b]]) for a in n5[x] for b in range(n7.shape[1]))
            ba = sorted(int(n5[to5[int(b)], a]) for b in n7[to7[x]] for a in range(n5.shape[1]))
            if ab != ba:
                ok = False
                break
        commute.append({'q': q, 'vertices': len(o5), 'commute': ok})
    payload = {'rows': rows, 'commute': commute}
    for r in rows:
        nb = r['nonbacktracking']
        print(f"X^({r['p']},{r['q']}): {r['vertices']} vertices on {r['group']}(F_{r['q']}), {r['degree']}-regular, girth {r['girth']}, "
              f"bipartite {r['bipartite']}, |lambda| = {r['lambda']} <= 2 sqrt {r['p']} = {r['bound']}: {r['ramanujan']}; "
              f"non-backtracking walk on {nb['states']} directed edges, one-way {nb['one_way']}, doubly stochastic {nb['in_degree_uniform']}")
    for c in commute:
        print(f"q = {c['q']}: A5 A7 = A7 A5 on {c['vertices']} vertices: {c['commute']}")
    text = json.dumps(payload, indent=2) + '\n'
    if '--write' in sys.argv:
        os.makedirs(os.path.dirname(OUT), exist_ok=True)
        with open(OUT, 'w') as f:
            f.write(text)
        print('wrote', os.path.relpath(OUT))
    if '--check' in sys.argv:
        cur = open(OUT).read() if os.path.exists(OUT) else ''
        if cur != text:
            print('results/contained.json is out of date: run with --write')
            return 1
    ok = all(r['ramanujan'] and r['nonbacktracking']['one_way'] and r['nonbacktracking']['in_degree_uniform'] for r in rows) and all(c['commute'] for c in commute)
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main())
