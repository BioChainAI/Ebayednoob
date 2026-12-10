"""E3, E4 and E7: the two trees on WordNet, the sector rule (and its zero-letter control), tries, letter distances."""
from .quat import INV7


def letters7(c, zero=False):
    """max(1, ceil(log7 c)) in integers (zero=True: ceil(log7 c), AC1 control 3)."""
    m, p = 0, 1
    while p < c:
        p *= 7
        m += 1
    return m if zero else max(1, m)


def letters5(c):
    m, p = 0, 1
    while p < c:
        p *= 5
        m += 1
    return max(1, m)


def forward7(word):
    """The 7 forward letters at a word (all 8 at the empty word), in letter order."""
    return [g for g in range(8) if not word or g != INV7[word[-1]]]


def child_word7(parent_word, k, c, zero=False):
    m = letters7(c, zero)
    digits, x = [], k
    for _ in range(m):
        digits.append(x % 7)
        x //= 7
    if x:
        raise ValueError(f'child {k} does not fit {m} letters')
    w = list(parent_word)
    for d in reversed(digits):
        w.append(forward7(w)[d])
    return tuple(w)


def forest(m, pick):
    """parent, children (offset order), roots for a forest choosing each synset's parent among its @/@i pointers with
    pick ('first' or 'last')."""
    parent, kids, roots = {}, {}, []
    for off, syn in m.items():
        ps = [o for sym, o, _ in syn.ptrs if sym in ('@', '@i')]
        p = (ps[0] if pick == 'first' else ps[-1]) if ps else None
        parent[off] = p
        if p is None:
            roots.append(off)
        else:
            kids.setdefault(p, []).append(off)
    for lst in kids.values():
        lst.sort()
    roots.sort()
    return parent, kids, roots


def words7(parent, kids, roots, root_word, virtual=None, zero=False):
    """{offset: word} under the sector rule (E4), mirroring lexicon.address.forest_words."""
    if virtual is None:
        virtual = len(roots) != 1
    root_word = tuple(root_word)
    if virtual:
        stack = [(o, child_word7(root_word, k, len(roots), zero)) for k, o in enumerate(roots)]
    else:
        if len(roots) != 1:
            raise ValueError(f'{len(roots)} roots need a virtual root')
        stack = [(roots[0], root_word)]
    out = {}
    while stack:
        o, w = stack.pop()
        if o in out:
            raise ValueError(f'{o} reached twice')
        out[o] = w
        ks = kids.get(o, ())
        for k, c in enumerate(ks):
            stack.append((c, child_word7(w, k, len(ks), zero)))
    if len(out) != len(parent):
        raise ValueError(f'{len(parent) - len(out)} nodes unreachable')
    return out


def table(words):
    """word -> offset (raises on a collision)."""
    t = {}
    for o, w in words.items():
        if w in t:
            raise ValueError(f'{o} and {t[w]} share {w}')
        t[w] = o
    return t


def letter_distance(u, v):
    n = min(len(u), len(v))
    k = 0
    while k < n and u[k] == v[k]:
        k += 1
    return len(u) + len(v) - 2 * k


def word_str(w):
    return ''.join(map(str, w))
