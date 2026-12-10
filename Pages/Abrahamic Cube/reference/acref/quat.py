"""Exact integer quaternions (tuples a, b, c, d meaning a + bi + cj + dk), the generator sets of E2, peeling (E5),
prim and canon (E6)."""
from math import gcd

S5 = ((1, 2, 0, 0), (1, -2, 0, 0), (1, 0, 2, 0), (1, 0, -2, 0), (1, 0, 0, 2), (1, 0, 0, -2))
INV5 = (1, 0, 3, 2, 5, 4)
# sectors 1..8 as letters 0..7 (abrahamic_core.js 1.0.0, SECTOR_V): 2 + v
S7 = ((2, 1, 1, 1), (2, 1, -1, 1), (2, 1, -1, -1), (2, -1, 1, 1), (2, -1, 1, -1), (2, -1, -1, -1), (2, -1, -1, 1),
      (2, 1, 1, -1))


def _partner(R):
    return ((6 - R) % 8) + 1


INV7 = tuple(_partner(s + 1) - 1 for s in range(8))
ONE = (1, 0, 0, 0)
UNITS8 = ((1, 0, 0, 0), (-1, 0, 0, 0), (0, 1, 0, 0), (0, -1, 0, 0), (0, 0, 1, 0), (0, 0, -1, 0), (0, 0, 0, 1),
          (0, 0, 0, -1))


def mul(x, y):
    a1, b1, c1, d1 = x
    a2, b2, c2, d2 = y
    return (a1 * a2 - b1 * b2 - c1 * c2 - d1 * d2,
            a1 * b2 + b1 * a2 + c1 * d2 - d1 * c2,
            a1 * c2 - b1 * d2 + c1 * a2 + d1 * b2,
            a1 * d2 + b1 * c2 - c1 * b2 + d1 * a2)


def conj(x):
    return (x[0], -x[1], -x[2], -x[3])


def norm(x):
    return x[0] * x[0] + x[1] * x[1] + x[2] * x[2] + x[3] * x[3]


def content(x):
    g = 0
    for v in x:
        g = gcd(g, v)
    return g


def prim(x):
    g = content(x)
    return tuple(v // g for v in x)


def canon(x):
    """The lexicographically greatest of the eight tuples x u, u in {+-1, +-i, +-j, +-k}."""
    return max(mul(x, u) for u in UNITS8)


def word_q(word, gens):
    q = ONE
    for s in word:
        q = mul(q, gens[s])
    return q


def vp(n, p):
    """The exponent of p in n > 0."""
    e = 0
    while n % p == 0:
        n //= p
        e += 1
    return e


def peel(x, gens, p):
    """E5: while p | N(x), the unique g in gens with conj(g) x = 0 (mod p) is the next letter and x becomes conj(g) x / p.
    Returns (letters, remainder) or raises PeelError at a step with zero or several candidates."""
    letters = []
    gm = [tuple(v % p for v in conj(g)) for g in gens]
    while norm(x) % p == 0:
        xm = tuple(v % p for v in x)
        hits = [s for s, g in enumerate(gm) if all(v % p == 0 for v in mul(g, xm))]
        if len(hits) != 1:
            raise PeelError(len(letters), hits)
        s = hits[0]
        y = mul(conj(gens[s]), x)
        x = tuple(v // p for v in y)
        letters.append(s)
    return letters, x


class PeelError(Exception):
    def __init__(self, step, hits):
        super().__init__(f'step {step}: {len(hits)} candidates {hits}')
        self.step, self.hits = step, hits


def part(x, gens, p):
    """The p-part of x's p-first factorization: the product of the peeled letters (E6), and the letters."""
    letters, _ = peel(x, gens, p)
    return word_q(letters, gens), letters
