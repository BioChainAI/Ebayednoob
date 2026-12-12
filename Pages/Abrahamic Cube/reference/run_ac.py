"""Runs the preregistered claims AC1-AC6 (../PREREGISTRATION.md) and writes results/ac/<claim>.json.

    python3 -B -I "Pages/Abrahamic Cube/reference/run_ac.py" ac1 [--dry]      AC1 and AC3 (they share the certificates)
    python3 -B -I "Pages/Abrahamic Cube/reference/run_ac.py" ac2 [--dry]
    python3 -B -I "Pages/Abrahamic Cube/reference/run_ac.py" ac4 [--dry]
    python3 -B -I "Pages/Abrahamic Cube/reference/run_ac.py" ac5 [--dry]
    python3 -B -I "Pages/Abrahamic Cube/reference/run_ac.py" ac6 [--dry]
    python3 -B -I "Pages/Abrahamic Cube/reference/run_ac.py" ac78 [--dry]     AC7 and AC8 (Amendment 2; the dry run keeps the gold sealed)
    python3 -B -I "Pages/Abrahamic Cube/reference/run_ac.py" ac911 [--dry]    AC9-AC11 (Amendment 4; fetches MTurk-771 against its pin)

--dry runs the registered dry run (the verb forest; q = 5; MEN) and writes results/ac/dry/<claim>.json: it fixes code,
never a threshold, and decides nothing. Every run prints its console and records its own SHA-256 inputs.
"""
import hashlib
import json
import math
import os
import sys
import time
from collections import Counter
from fractions import Fraction

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import acref  # noqa: E402

lexicon = acref.paths()
from lexicon import address as LA  # noqa: E402
from lexicon import wordnet as W  # noqa: E402
from hpstep.prng import Rng  # noqa: E402

from acref import certs, trees  # noqa: E402
from acref import quat as Q  # noqa: E402

OUT = os.path.join(HERE, 'results', 'ac')


def sha(text):
    return hashlib.sha256(text.encode()).hexdigest()


VOLATILE = ('seconds', 'ms_per_certificate_python')
CHECK = {'on': False, 'mismatches': []}


def _strip(x):
    if isinstance(x, dict):
        return {k: _strip(v) for k, v in x.items() if k not in VOLATILE}
    if isinstance(x, list):
        return [_strip(v) for v in x]
    return x


def write(name, payload, dry):
    d = os.path.join(OUT, 'dry') if dry else OUT
    p = os.path.join(d, name + '.json')
    text = json.dumps(payload, indent=1, ensure_ascii=False) + '\n'
    if CHECK['on']:
        # compare with the committed record, ignoring timings
        cur = json.load(open(p)) if os.path.exists(p) else None
        same = cur is not None and _strip(cur) == _strip(json.loads(text))
        print(('reproduces' if same else 'DIFFERS FROM'), os.path.relpath(p))
        if not same:
            CHECK['mismatches'].append(name)
        return
    os.makedirs(d, exist_ok=True)
    with open(p, 'w') as f:
        f.write(text)
    print('wrote', os.path.relpath(p))


# ================================================================ shared: the forests and their words
def setup(dry):
    """(synsets, first forest, last forest, w5, w7, w7f) for the nouns, or for the verb forest in a dry run."""
    wn = W.load()
    pos = 'verb' if dry else 'noun'
    m = wn['synsets'][pos]
    pf, kf, rf = trees.forest(m, 'first')
    pl, kl, rl = trees.forest(m, 'last')
    if dry:
        w5 = LA.verb_words(wn)
        root = LA.VERB_ROOT
        w7 = trees.words7(pl, kl, rl, root, virtual=True)
        w7f = trees.words7(pf, kf, rf, root, virtual=True)
    else:
        w5 = LA.noun_words(wn)
        root = LA.NOUN_ROOT
        if rf != [W.ENTITY] or rl != [W.ENTITY]:
            raise SystemExit(f'roots: {rf[:3]} / {rl[:3]}')
        w7 = trees.words7(pl, kl, rl, root, virtual=False)
        w7f = trees.words7(pf, kf, rf, root, virtual=False)
    return wn, m, (pf, kf, rf), (pl, kl, rl), w5, w7, w7f


def cert_text(certs_by_offset):
    return ''.join(f'{o} {g[0]} {g[1]} {g[2]} {g[3]}\n' for o, g in sorted(certs_by_offset.items()))


# ================================================================ AC1 and AC3
def run_ac1(dry):
    t0 = time.time()
    wn, m, F, L, w5, w7, w7f = setup(dry)
    offs = sorted(m)
    fails = {k: [] for k in 'abcde'}
    fails3 = {'a': [], 'b': []}
    g57, g75 = {}, {}
    unit_not_pm1 = 0
    bits = Counter()
    ctrl1 = ctrl2 = 0          # AC1 controls 1, 2: failures seen
    ctrl3_naive57 = ctrl3_naive75 = 0   # AC3 controls: plain products that differ from gamma57
    S7_assoc = (Q.mul((2, 1, 1, 1), (0, 1, 0, 0)),) + Q.S7[1:]
    t_cert = time.time()
    for o in offs:
        a, b = w5[o], w7[o]
        g = certs.gamma57(a, b)
        g57[o] = g
        # (a) primitive with the right norm
        if Q.content(g) != 1 or Q.norm(g) != 5 ** len(a) * 7 ** len(b):
            fails['a'].append(o)
        # (b) both peels, exactly one candidate at every step
        try:
            d5, d7 = certs.decode(g)
            if d5 != a or d7 != b:
                fails['b'].append(o)
        except Q.PeelError as e:
            fails['b'].append(f'{o}: {e}')
        bits[max(abs(v) for v in g).bit_length()] += 1
        # AC3 (a)
        h = certs.gamma75(a, b)
        g75[o] = h
        if h != g:
            fails3['a'].append(o)
        A, B = Q.word_q(a, Q.S5), Q.word_q(b, Q.S7)
        At, _ = Q.part(Q.prim(Q.mul(Q.mul(Q.conj(B), A), B)), Q.S5, 5)
        Bt, _ = Q.part(Q.prim(Q.mul(Q.mul(Q.conj(A), B), A)), Q.S7, 7)
        raw57, raw75 = Q.mul(A, Bt), Q.mul(B, At)
        if raw75 != raw57 and raw75 != tuple(-v for v in raw57):
            unit_not_pm1 += 1
        # controls
        nv = certs.naive(a, b, '57')
        try:
            if certs.decode(nv)[1] != b:
                ctrl1 += 1
        except Q.PeelError:
            ctrl1 += 1
        try:
            if Q.peel(g, S7_assoc, 7)[0] != list(b):
                ctrl2 += 1
        except Q.PeelError:
            ctrl2 += 1
        if certs.naive(a, b, '75') != g:
            ctrl3_naive75 += 1
        if nv != g:
            ctrl3_naive57 += 1
    t_cert = time.time() - t_cert
    # (c) injectivity
    seen = {}
    for o, g in g57.items():
        if g in seen:
            fails['c'].append((o, seen[g]))
        seen[g] = o
    # (e) prefix property on T_last (Amendment 1 item 6's trie walk, lexicon.address.prefix_check)
    pl = L[0]
    fe = LA.prefix_check(w7, pl)
    fails['e'] = [x[0] for x in fe]
    # AC3 (b): the multi-parent synsets name their first and last pointers
    t5, t7 = trees.table(w5), trees.table(w7)
    multi = [o for o in offs if len([1 for s, _, _ in m[o].ptrs if s in ('@', '@i')]) >= 2]
    for o in multi:
        ps = [p for s, p, _ in m[o].ptrs if s in ('@', '@i')]
        # the parent named by a word is the synset at its longest proper prefix that is a word
        p5 = parent_by_prefix(t5, w5[o])
        p7 = parent_by_prefix(t7, w7[o])
        if not (p5 == ps[0] and p7 == ps[-1] and p5 != p7):
            fails3['b'].append((o, p5, p7, ps[0], ps[-1]))
    # control 3: zero-letter sector rule must break injectivity of w7
    pl_, kl_, rl_ = L
    try:
        wz = trees.words7(pl_, kl_, rl_, LA.VERB_ROOT if dry else LA.NOUN_ROOT, virtual=True if dry else False, zero=True)
        z_collisions = len(wz) - len(set(wz.values()))
    except ValueError as e:
        z_collisions = f'error: {e}'
    text57, text75 = cert_text(g57), cert_text(g75)
    w5_sha = LA.words_sha256(w5)
    diff_parent = sum(1 for o in offs if F[0].get(o) != L[0].get(o))
    res = {
        'claim': 'AC1+AC3', 'dry': dry, 'set': 'verbs' if dry else 'nouns', 'n': len(offs),
        'ac1': {
            'fail_counts': {k: len(v) for k, v in fails.items()},
            'counterexamples': {k: [str(x) for x in v[:5]] for k, v in fails.items()},
            'w5_words_sha256': w5_sha,
            'w7_words_sha256': LA.words_sha256(w7),
            'certificates_sha256': sha(text57),
            'len_w5': dict(sorted(Counter(len(w) for w in w5.values()).items())),
            'len_w7': dict(sorted(Counter(len(w) for w in w7.values()).items())),
            'max_coord_bits': dict(sorted(bits.items())),
            'parent_differs': diff_parent,
            'controls': {
                '1_no_rewrite_peel7_fails_on': ctrl1, '2_associate_generator_fails_on': ctrl2,
                '3_zero_letter_collisions': z_collisions,
            },
            'ms_per_certificate_python': round(1000 * t_cert / len(offs) / 2, 3),
        },
        'ac3': {
            'n_multi_parent': len(multi),
            'fail_counts': {k: len(v) for k, v in fails3.items()},
            'counterexamples': {k: [str(x) for x in v[:5]] for k, v in fails3.items()},
            'gamma75_sha256': sha(text75),
            'gamma75_needed_a_unit_other_than_pm1': unit_not_pm1,
            'controls': {'1_canon_BA_differs_on': ctrl3_naive75, '2_canon_AB_differs_on': ctrl3_naive57},
        },
        'seconds': round(time.time() - t0, 1),
    }
    c = res['ac1']['controls']
    ac1_void = not (c['1_no_rewrite_peel7_fails_on'] > 0 and c['2_associate_generator_fails_on'] > 0
                    and isinstance(c['3_zero_letter_collisions'], int) and c['3_zero_letter_collisions'] > 0)
    ac3_void = not (ctrl3_naive75 > 0 and ctrl3_naive57 > 0)
    res['ac1']['python_verdict'] = 'void' if ac1_void else ('supported' if not any(fails.values()) else 'refuted')
    res['ac3']['python_verdict'] = 'void' if ac3_void else ('supported' if not any(fails3.values()) else 'refuted')
    res['note'] = 'AC1(d) and AC1(f), AC3(c) are completed by tests/ac_node.cjs (Node parity).'
    print(json.dumps({k: res[k] for k in ('set', 'n', 'seconds')}),
          '\nAC1', json.dumps(res['ac1']['fail_counts']), res['ac1']['controls'], res['ac1']['python_verdict'],
          '\nAC3', json.dumps(res['ac3']['fail_counts']), res['ac3']['controls'], res['ac3']['python_verdict'])
    write('ac1-ac3', res, dry)
    return res


# ================================================================ AC2
def run_ac2(dry):
    wn, m, F, L, w5, w7, w7f = setup(dry)
    kids = F[1]
    wide = {v: len(c) for v, c in kids.items() if len(c) > 5}
    num = sum(c * trees.letters7(c) for c in wide.values())
    den = sum(c * trees.letters5(c) for c in wide.values())
    RL = Fraction(num, den)
    log7, log5 = math.log2(7), math.log2(5)
    RB = float(RL) * log7 / log5
    b_holds = float(RL) * log7 >= 0.95 * log5
    ctrl = Fraction(sum(c * trees.letters5(c) for c in wide.values()), den)
    hist = Counter()
    for c in wide.values():
        hist['6-7' if c <= 7 else '8-25' if c <= 25 else '26-49' if c <= 49 else '50-125' if c <= 125
             else '126-343' if c <= 343 else '344-625' if c <= 625 else '626+'] += 1
    tot5 = sum(len(w) for w in w5.values())
    tot7f = sum(len(w) for w in w7f.values())
    res = {
        'claim': 'AC2', 'dry': dry, 'set': 'verbs' if dry else 'nouns', 'wide_nodes': len(wide),
        'R_L': f'{RL.numerator}/{RL.denominator}', 'R_L_decimal': round(float(RL), 6),
        'R_B': round(RB, 6), 'margin_b': round(float(RL) * log7 - 0.95 * log5, 6),
        'a_supported': RL <= Fraction(85, 100), 'b_supported': b_holds,
        'control_m7_eq_m5_R_L': f'{ctrl.numerator}/{ctrl.denominator}', 'control_fails_a': ctrl > Fraction(85, 100),
        'wide_histogram': dict(hist), 'edges_from_wide_nodes': sum(wide.values()),
        'all_synsets_letters_ratio': round(tot7f / tot5, 6), 'all_synsets_bits_ratio': round(tot7f * log7 / (tot5 * log5), 6),
        'note_all_synsets': 'w7f (sector rule on T_first) against w5; letters after the first carry log2 7 and log2 5 bits; '
                            'the first letter is counted the same way (reported, not decided)',
        'longest_w5': max(len(w) for w in w5.values()), 'longest_w7f': max(len(w) for w in w7f.values()),
    }
    res['verdict'] = {'a': 'void' if not res['control_fails_a'] else ('supported' if res['a_supported'] else 'refuted'),
                      'b': 'void' if not res['control_fails_a'] else ('supported' if res['b_supported'] else 'refuted')}
    print(json.dumps(res, indent=1))
    write('ac2', res, dry)
    return res


# ================================================================ AC4
def subtree_sizes(parent, kids, roots):
    size = {}
    order = []
    stack = list(roots)
    while stack:
        v = stack.pop()
        order.append(v)
        stack.extend(kids.get(v, ()))
    for v in reversed(order):
        size[v] = 1 + sum(size[c] for c in kids.get(v, ()))
    return size


def path_by_prefix(table, w):
    """The synsets at the proper prefixes of w that are words, root first (the ancestors, by AC1(e))."""
    return [table[w[:k]] for k in range(1, len(w)) if w[:k] in table]


def run_ac4(dry):
    t0 = time.time()
    wn, m, F, L, w5, w7, w7f = setup(dry)
    offs = sorted(m)
    N = len(offs)
    if dry:
        # the verb forest under its virtual root: the walk starts at the virtual root (size N + 1 counts it as a stop)
        pass
    out = {'claim': 'AC4', 'dry': dry, 'set': 'verbs' if dry else 'nouns', 'n': N}
    t5, t7 = trees.table(w5), trees.table(w7)
    tables = {'first': t5, 'last': t7}
    fails = {'a': [], 'b': [], 'c': []}
    # (a) every synset has probability exactly 1/N (nouns: one root; verbs: a virtual root over the roots)
    sizes = {}
    for name, (par, kids, roots) in (('first', F), ('last', L)):
        size = subtree_sizes(par, kids, roots)
        sizes[name] = size
        total = sum(size[r] for r in roots)
        for o in offs:
            chain = []
            v = o
            while v is not None:
                chain.append(v)
                v = par[v]
            chain.reverse()
            p = Fraction(size[chain[0]], total) if len(roots) > 1 else Fraction(1)
            for a, b in zip(chain, chain[1:]):
                p *= Fraction(size[b], size[a])
            p *= Fraction(1, size[o])
            if p != Fraction(1, total):
                fails['a'].append((name, o, str(p)))
    out['a_total'] = {k: sum(sizes[k][r] for r in (F[2] if k == 'first' else L[2])) for k in sizes}
    # (b) the walks and the verifier
    cert_cache, decode_cache = {}, {}

    def certificate(o):
        if o not in cert_cache:
            cert_cache[o] = certs.gamma57(w5[o], w7[o])
        return cert_cache[o]

    rev_tables = {}

    def reversed_table(name):
        if name not in rev_tables:
            par, kids, roots = F if name == 'first' else L
            rk = {v: list(reversed(c)) for v, c in kids.items()}
            rr = list(reversed(roots))
            root = LA.VERB_ROOT if dry else LA.NOUN_ROOT
            if name == 'first':
                rw = LA.forest_words(par, rk, rr, root, virtual=len(rr) != 1)
            else:
                rw = trees.words7(par, rk, rr, root, virtual=len(rr) != 1)
            rev_tables[name] = trees.table(rw)
        return rev_tables[name]

    float_mismatch = {'b': 0, 'c': 0}
    rev_rejects = 0
    depth = Counter()
    stops_depth1 = {'first': Counter(), 'last': Counter()}
    walks = 10_000 if dry else 100_000
    for name, base_seed in (('first', 1_000_000), ('last', 2_000_000)):
        par, kids, roots = F if name == 'first' else L
        size = sizes[name]
        total = sum(size[r] for r in roots)
        if dry:
            base_seed += 3_000_000   # dry runs: 4,000,000 + i (and 5,000,000 + i for the second tree)
        for i in range(walks):
            rng = Rng(base_seed + i)
            # start: a single root, or the virtual root's choice among the roots by size
            if len(roots) == 1:
                v, p, pf = roots[0], Fraction(1), 1.0
            else:
                r = rng.below(total)
                acc = 0
                for c in roots:
                    acc += size[c]
                    if r < acc:
                        v = c
                        break
                p, pf = Fraction(size[v], total), size[v] / total
            d = 0
            while True:
                r = rng.below(size[v])
                if r == 0:
                    p *= Fraction(1, size[v])
                    pf *= 1 / size[v]
                    break
                r -= 1
                acc = 0
                for c in kids[v]:
                    acc += size[c]
                    if r < acc:
                        break
                p *= Fraction(size[c], size[v])
                pf *= size[c] / size[v]
                v = c
                d += 1
            depth[d] += 1
            path_first = v
            # stops per depth-1 subtree of the walk's own tree
            chain = []
            u = v
            while u is not None:
                chain.append(u)
                u = par[u]
            if len(chain) >= 2:
                stops_depth1[name][chain[-2]] += 1
            rec = (certificate(v), name, p)
            if Fraction(pf) != p:
                float_mismatch['b'] += 1
            # the verifier: only the record
            g, tree, prec = rec
            if g not in decode_cache:
                decode_cache[g] = certs.decode(g)
            d5, d7 = decode_cache[g]
            s5, s7 = t5.get(d5), t7.get(d7)
            if s5 is None or s5 != s7:
                fails['b'].append((name, i, 'words name different synsets'))
                continue
            word = d5 if tree == 'first' else d7
            tab = tables[tree]
            chain = path_by_prefix(tab, word) + [s5]
            q = Fraction(size[chain[0]], total) if len(roots) > 1 else Fraction(1)
            for a, b in zip(chain, chain[1:]):
                q *= Fraction(size[b], size[a])
            q *= Fraction(1, size[s5])
            if q != prec:
                fails['b'].append((name, i, str(q), str(prec)))
            # control 2: a verifier whose tables come from children in reverse offset order
            rt5, rt7 = reversed_table('first'), reversed_table('last')
            if rt5.get(d5) is None or rt5.get(d5) != rt7.get(d7):
                rev_rejects += 1
    # (c) the ranked measure on the sector tree
    words_c = 1_000 if dry else 10_000
    maxden = 0
    for i in range(words_c):
        rng = Rng((7_000_000 if dry else 3_000_000) + i)
        Lw = 1 + rng.below(40)
        w, p, pf = [], Fraction(1), 1.0
        for t in range(Lw):
            opts = trees.forward7(w)
            n = len(opts)
            wts = list(range(n, 0, -1))
            tot = n * (n + 1) // 2
            r = rng.below(tot)
            acc = 0
            for s, wt in zip(opts, wts):
                acc += wt
                if r < acc:
                    break
            w.append(s)
            p *= Fraction(wt, tot)
            pf *= wt / tot
        x = Q.word_q(w, Q.S7)
        if Fraction(pf) != p:
            float_mismatch['c'] += 1
        # verifier
        try:
            dw, _ = Q.peel(x, Q.S7, 7)
        except Q.PeelError as e:
            fails['c'].append((i, str(e)))
            continue
        q = Fraction(1)
        for t, s in enumerate(dw):
            opts = trees.forward7(dw[:t])
            n = len(opts)
            q *= Fraction(n - opts.index(s), n * (n + 1) // 2)
        if q != p or dw != w:
            fails['c'].append((i, str(q), str(p)))
        maxden = max(maxden, p.denominator)
    out.update({
        'fail_counts': {k: len(v) for k, v in fails.items()},
        'counterexamples': {k: [str(x) for x in v[:5]] for k, v in fails.items()},
        'walks_per_tree': walks, 'ranked_words': words_c,
        'depth_distribution': dict(sorted(depth.items())),
        'stops_by_depth1_subtree': {k: {o: c for o, c in sorted(v.items())} for k, v in stops_depth1.items()},
        'expected_share_depth1': {name: {o: f'{sizes[name][o]}/{N}' for o in sorted(stops_depth1[name])} for name in sizes},
        'largest_denominator_c_bits': maxden.bit_length(),
        'controls': {'1_float_ledger_mismatches': float_mismatch, '2_reversed_children_verifier_rejects': rev_rejects},
        'seconds': round(time.time() - t0, 1),
    })
    chi = {}
    for name in ('first', 'last'):
        obs = stops_depth1[name]
        tot = sum(obs.values())
        exp = {o: tot * sizes[name][o] / sum(sizes[name][x] for x in obs) for o in obs}
        chi[name] = round(sum((obs[o] - exp[o]) ** 2 / exp[o] for o in obs), 4)
    out['chi2_depth1_stops'] = chi
    void = not (float_mismatch['b'] > 0 and float_mismatch['c'] > 0 and rev_rejects > 0)
    out['verdict'] = 'void' if void else ('supported' if not any(fails.values()) else 'refuted')
    print(json.dumps({k: out[k] for k in ('set', 'fail_counts', 'controls', 'verdict', 'seconds', 'chi2_depth1_stops',
                                           'largest_denominator_c_bits', 'a_total')}, indent=1))
    write('ac4', out, dry)
    return out


# ================================================================ AC5
def colours(nbr):
    n = nbr.shape[0]
    col = [-1] * n
    col[0] = 0
    stack = [0]
    bip = True
    while stack:
        v = stack.pop()
        for w in nbr[v]:
            w = int(w)
            if col[w] < 0:
                col[w] = 1 - col[v]
                stack.append(w)
            elif col[w] == col[v]:
                bip = False
    return col, bip


def nb_profile(nbr, inv, tmax, start_letters):
    """Exact non-backtracking path counts from (vertex 0, s0); returns, per s0, the list of (S_t, M_t) with
    TV(t) = S_t / (2 * 7^t * M_t) for degree 8 (the class: the parity side of t when bipartite, else all states)."""
    import numpy as np
    n, k = nbr.shape
    col, bip = colours(nbr)
    col = np.array(col, dtype=np.int64)
    out = {}
    for s0 in start_letters:
        N = np.zeros((n, k), dtype=np.int64)
        N[0, s0] = 1
        rows = []
        for t in range(tmax + 1):
            if bip:
                inside = (col == (t % 2))
                M = int(inside.sum()) * k
            else:
                inside = np.ones(n, dtype=bool)
                M = n * k
            pw = (k - 1) ** t
            Sin = int(np.abs(N[inside].astype(object) * M - pw).sum())
            Sout = int((N[~inside].astype(object) * M).sum()) if (~inside).any() else 0
            rows.append((Sin + Sout, M))
            arr = np.stack([N[nbr[:, inv[s]], s] for s in range(k)], axis=1)
            tot = arr.sum(axis=1)
            N = np.stack([tot - arr[:, inv[t2]] for t2 in range(k)], axis=1)
        out[s0] = rows
    return out, bip


def srw_profile(nbr, tmax):
    import numpy as np
    n, k = nbr.shape
    col, bip = colours(nbr)
    col = np.array(col, dtype=np.int64)
    P = np.zeros(n, dtype=object)
    P[0] = 1
    rows = []
    for t in range(tmax + 1):
        inside = (col == (t % 2)) if bip else np.ones(n, dtype=bool)
        M = int(inside.sum())
        pw = k ** t
        S = int(np.abs(P[inside] * M - pw).sum()) + int((P[~inside] * M).sum() if (~inside).any() else 0)
        rows.append((S, M, pw))
        Q2 = np.zeros(n, dtype=object)
        for s in range(k):
            np.add.at(Q2, nbr[:, s], P)
        P = Q2
    return rows


def run_ac5(dry):
    import numpy as np
    import contained
    t0 = time.time()
    qs = (5,) if dry else (13, 17, 29)
    inv7 = list(Q.INV7)
    TMAX = 12
    res = {'claim': 'AC5', 'dry': dry, 'graphs': [], 'tmax': TMAX}
    ok_all = True
    for q in qs:
        order, _, nbr = contained.cayley(list(Q.S7), q)
        n = len(order)
        prof, bip = nb_profile(nbr, inv7, TMAX, range(8))
        t0q = 0
        while 7 ** t0q < 8 * n:
            t0q += 1
        tv = []
        for t in range(TMAX + 1):
            S, M = max(((prof[s0][t][0], prof[s0][t][1]) for s0 in range(8)), key=lambda x: Fraction(x[0], x[1]))
            tv.append(Fraction(S, 2 * 7 ** t * M))
        a_ok = tv[t0q - 3] > Fraction(1, 2)
        b_ok = tv[t0q + 2] < Fraction(1, 20)
        ok_all = ok_all and a_ok and b_ok
        first = lambda th: next((t for t in range(TMAX + 1) if tv[t] <= th), None)  # noqa: E731
        srw = srw_profile(nbr, TMAX)
        res['graphs'].append({
            'q': q, 'vertices': n, 'bipartite': bip, 't0': t0q, 'tv_max': [round(float(x), 6) for x in tv],
            'tv_max_exact_at_t0_plus_2': f'{tv[t0q + 2].numerator}/{tv[t0q + 2].denominator}',
            'a': a_ok, 'b': b_ok, 'first_t_le_0_25': first(Fraction(1, 4)), 'first_t_le_0_05': first(Fraction(1, 20)),
            'srw_tv': [round(S / (2 * pw * M), 6) for S, M, pw in srw],
            'log7_8n': round(math.log(8 * n, 7), 4),
        })
        print(f'q = {q}: n = {n}, bipartite {bip}, t0 = {t0q}, TV_max: ' + ' '.join(f'{float(x):.4f}' for x in tv)
              + f'  (a) {a_ok} (b) {b_ok}')
    # the control: the circulant Cayley graph of Z/2184 with +-1..+-4, the same walk and measure
    n = 2184
    gens = [1, -1, 2, -2, 3, -3, 4, -4]
    nbr = np.array([[(v + g) % n for g in gens] for v in range(n)], dtype=np.int64)
    invc = [s ^ 1 for s in range(8)]
    prof, bip = nb_profile(nbr, invc, 8, range(8))
    S, M = max(((prof[s0][8][0], prof[s0][8][1]) for s0 in range(8)), key=lambda x: Fraction(x[0], x[1]))
    tvc = Fraction(S, 2 * 7 ** 8 * M)
    res['control_circulant'] = {'n': n, 'bipartite': bip, 'tv_max_8': round(float(tvc), 6), 'fails_as_required': tvc >= Fraction(1, 20)}
    print(f'control circulant Z/{n}: TV_max(8) = {float(tvc):.4f}')
    void = not res['control_circulant']['fails_as_required']
    res['verdict'] = 'void' if void else ('supported' if ok_all else 'refuted')
    res['seconds'] = round(time.time() - t0, 1)
    print('verdict', res['verdict'], res['seconds'], 's')
    write('ac5', res, dry)
    return res


# ================================================================ AC6
def run_ac6(dry):
    from lexicon import senses as LS
    from lexicon import stage2data as S2
    from lexicon import stats2 as ST
    t0 = time.time()
    wn, m, F, L, w5, w7, w7f = setup(False)
    U = LS.universe_full(wn)
    store = S2.default_store()
    if dry:
        rows_all = [(r, a, b) for r, a, ta, b, tb in S2.men_words(store) if ta == '-n' and tb == '-n']
    else:
        rows_all = [(r, a, b) for r, a, b, pos in S2.simlex_words(store) if pos == 'N']
    rows = [(r, a, b) for r, a, b in rows_all if LS.covered(a, b, U, wn)]
    if len(rows) != len(rows_all):
        raise SystemExit(f'{len(rows_all) - len(rows)} rows not covered')
    D = trees.letter_distance
    rng = Rng(6100)
    offs = sorted(m)
    pi = rng.shuffle(list(range(len(offs))))
    w5_sh = {offs[k]: w5[offs[pi[k]]] for k in range(len(offs))}
    arms = {
        'P': lambda x, y: D(w5[x], w5[y]) + D(w7[x], w7[y]),
        'F': lambda x, y: D(w5[x], w5[y]),
        'C': lambda x, y: D(w5[x], w5[y]) + D(w7f[x], w7f[y]),
        'F_shuffled': lambda x, y: D(w5_sh[x], w5_sh[y]),
    }
    scores = {k: [] for k in arms}
    for r, a, b in rows:
        sa, sb = LS.senses(a, U, wn), LS.senses(b, U, wn)
        for k, f in arms.items():
            scores[k].append(max(-f(x, y) for x in sa for y in sb))
    codes = {k: ST.exact_codes(v) for k, v in scores.items()}
    differ_PC = sum(1 for p_, c_ in zip(scores['P'], scores['C']) if p_ != c_)
    differ_PF = sum(1 for p_, c_ in zip(scores['P'], scores['F']) if p_ != c_)
    # pass 2: the gold
    S2.open_gold()
    try:
        if dry:
            goldmap = dict(S2.men_gold(store))
        else:
            goldmap = dict(S2.simlex_gold(store))
    finally:
        S2.close_gold()
    gold = [goldmap[r] for r, _, _ in rows]
    pairs = [(LS.N_S(a), LS.N_S(b)) for _, a, b in rows]
    n = len(rows)
    rho = {k: ST.rho(codes[k], gold) for k in arms}
    out = {'claim': 'AC6', 'dry': dry, 'set': 'MEN noun-noun' if dry else 'SimLex-999 nouns', 'n': n,
           'rho': {k: round(float(v), 6) for k, v in rho.items()},
           'pairs_where_P_differs_from_C': differ_PC, 'pairs_where_P_differs_from_F': differ_PF}
    iv = {}
    for name, (A, Bn) in {'P-F': ('P', 'F'), 'P-C': ('P', 'C'), 'F-F_shuffled': ('F', 'F_shuffled')}.items():
        info = {}
        ci = ST.ci_rho(codes[A], codes[Bn], gold, pairs, info=info)
        cr = ST.ci_rho_rows(codes[A], codes[Bn], gold)
        iv[name] = {'est': round(ci[0], 6), 'lo': round(ci[1], 6), 'hi': round(ci[2], 6),
                    'rows_lo': round(cr[1], 6), 'rows_hi': round(cr[2], 6), 'V': info.get('V')}
    out['intervals_word_level'] = iv
    # control 1: gold shuffled, per arm
    band = {}
    for k in ('P', 'F', 'C'):
        rr = [float(ST.rho(codes[k], ST.permute_rows(gold, 6000 + i))) for i in range(20)]
        band[k] = {'mean': round(math.fsum(rr) / 20, 6), 'holds': ST.gold_band_holds(rr, n)}
    out['control_1_gold_shuffled'] = {'band': round(ST.gold_band(n), 6), 'arms': band}
    out['control_2_words_shuffled'] = {'interval': iv['F-F_shuffled'], 'lies_above_0': iv['F-F_shuffled']['lo'] > 0}
    void = not (all(b['holds'] for b in band.values()) and out['control_2_words_shuffled']['lies_above_0'])
    above = lambda x: x['lo'] > 0      # noqa: E731
    at_or_below = lambda x: x['hi'] <= 0   # noqa: E731
    if dry:
        verdict = 'dry run: no decision'
    elif void:
        verdict = 'void'
    elif above(iv['P-F']) and above(iv['P-C']):
        verdict = 'supported'
    elif at_or_below(iv['P-F']) or at_or_below(iv['P-C']):
        verdict = 'refuted'
    else:
        verdict = 'inconclusive'
    out['verdict'] = verdict
    out['seconds'] = round(time.time() - t0, 1)
    print(json.dumps(out, indent=1))
    write('ac6', out, dry)
    return out


# ================================================================ AC7 and AC8 (Amendment 2)
REL = {'part': ('#p', '#m', '#s'), 'dom': (';c',)}
SHUFFLE_SEED = {'part': 6200, 'dom': 6300}


def rel_targets(m, syms):
    """{offset: first target (data-line order) among the synset's pointers in syms that point to a noun}."""
    out = {}
    for o, syn in m.items():
        for sy, t, pos in syn.ptrs:
            if sy in syms and pos == 'n' and t in m:
                out[o] = t
                break
    return out


def greedy_tree(m, first_parent, targets):
    """Amendment 2, item 1: from T_first, in offset order, a synset with a target d takes d as its parent unless it is
    d or an ancestor of d in the tree as it stands. Returns (parent, kids, roots, kept, rejected)."""
    par = dict(first_parent)
    kept = rejected = 0
    for o in sorted(targets):
        d = targets[o]
        x, anc = d, False
        while x is not None:
            if x == o:
                anc = True
                break
            x = par[x]
        if anc:
            rejected += 1
        else:
            par[o] = d
            kept += 1
    kids, roots = {}, []
    for o, p in par.items():
        if p is None:
            roots.append(o)
        else:
            kids.setdefault(p, []).append(o)
    for lst in kids.values():
        lst.sort()
    roots.sort()
    return par, kids, roots, kept, rejected


def shuffled_targets(targets, seed):
    """Amendment 2, item 2: the k-th R-bearing synset in offset order takes the target of the pi(k)-th."""
    keys = sorted(targets)
    pi = Rng(seed).shuffle(list(range(len(keys))))
    return {keys[k]: targets[keys[pi[k]]] for k in range(len(keys))}


def relation_setup():
    """The nouns, the base words and every tree and word list AC7 and AC8 use, with the item 5 tree checks."""
    wn, m, F, L, w5, w7, w7f = setup(False)
    first = F[0]
    trees_ = {}
    for rel, syms in REL.items():
        tg = rel_targets(m, syms)
        for name, tgt in ((rel, tg), ('S_' + rel, shuffled_targets(tg, SHUFFLE_SEED[rel]))):
            par, kids, roots, kept, rej = greedy_tree(m, first, tgt)
            if roots != [W.ENTITY]:
                raise SystemExit(f'check failed: {name} has roots {roots[:3]}')
            words = trees.words7(par, kids, roots, LA.NOUN_ROOT, virtual=False)   # raises if any synset is unreachable
            trees_[name] = {'parent': par, 'kids': kids, 'words': words, 'kept': kept, 'rejected': rej,
                            'with_relation': len(tgt),
                            'chain_differs': None}
    return wn, m, F, L, w5, w7, w7f, trees_


def certificate_check(w5, w7R, offs):
    bad = []
    for o in offs:
        g = certs.gamma57(w5[o], w7R[o])
        try:
            if certs.decode(g) != (w5[o], w7R[o]):
                bad.append(o)
        except Q.PeelError as e:
            bad.append(f'{o}: {e}')
    return bad


def relation_arms(w5, w7, w7f, trees_, rng_seed=6100):
    D = trees.letter_distance
    offs = sorted(w5)
    pi = Rng(rng_seed).shuffle(list(range(len(offs))))
    w5_sh = {offs[k]: w5[offs[pi[k]]] for k in range(len(offs))}
    wp, wd = trees_['part']['words'], trees_['dom']['words']
    sp, sd = trees_['S_part']['words'], trees_['S_dom']['words']
    return {
        'P_part': lambda x, y: D(w5[x], w5[y]) + D(wp[x], wp[y]),
        'P_dom': lambda x, y: D(w5[x], w5[y]) + D(wd[x], wd[y]),
        'F': lambda x, y: D(w5[x], w5[y]),
        'C': lambda x, y: D(w5[x], w5[y]) + D(w7f[x], w7f[y]),
        'S_part': lambda x, y: D(w5[x], w5[y]) + D(sp[x], sp[y]),
        'S_dom': lambda x, y: D(w5[x], w5[y]) + D(sd[x], sd[y]),
        'P_last': lambda x, y: D(w5[x], w5[y]) + D(w7[x], w7[y]),
        'F_shuffled': lambda x, y: D(w5_sh[x], w5_sh[y]),
    }


def relation_rows(wn, which):
    from lexicon import senses as LS
    from lexicon import stage2data as S2
    U = LS.universe_full(wn)
    store = S2.default_store()
    if which == 'MEN':
        rows = [(r, a, b) for r, a, ta, b, tb in S2.men_words(store) if ta == '-n' and tb == '-n']
    elif which == 'SL':
        rows = [(r, a, b) for r, a, b, pos in S2.simlex_words(store) if pos == 'N']
    else:
        rows = [(r, a, b) for r, a, b in S2.ws353_words('ws353-rel', store)]
    total = len(rows)
    rows = [(r, a, b) for r, a, b in rows if LS.covered(a, b, U, wn)]
    return rows, total, U


def score_rows(rows, U, wn, arms):
    from lexicon import senses as LS
    scores = {k: [] for k in arms}
    for r, a, b in rows:
        sa, sb = LS.senses(a, U, wn), LS.senses(b, U, wn)
        for k, f in arms.items():
            scores[k].append(max(-f(x, y) for x in sa for y in sb))
    return scores


def relation_gold(which, rows):
    from lexicon import stage2data as S2
    store = S2.default_store()
    S2.open_gold()
    try:
        g = dict(S2.men_gold(store) if which == 'MEN' else S2.simlex_gold(store) if which == 'SL' else S2.ws353_gold('ws353-rel', store))
    finally:
        S2.close_gold()
    return [g[r] for r, _, _ in rows]


def run_ac78(dry):
    from lexicon import senses as LS
    from lexicon import stats2 as ST
    t0 = time.time()
    wn, m, F, L, w5, w7, w7f, T = relation_setup()
    offs = sorted(m)
    out = {'claim': 'AC7+AC8', 'dry': dry, 'n_synsets': len(offs)}
    # item 5: the certificates on T_part and T_dom
    cert = {rel: certificate_check(w5, T[rel]['words'], offs) for rel in ('part', 'dom')}
    if any(cert.values()):
        raise SystemExit(f'check failed: certificates {[(k, v[:3]) for k, v in cert.items()]}')
    first = F[0]

    def chain(par, o):
        c = []
        while o is not None:
            c.append(o)
            o = par[o]
        return tuple(c)
    out['trees'] = {}
    for name, t in T.items():
        kids = Counter(p for p in t['parent'].values() if p is not None)
        out['trees'][name] = {'with_relation': t['with_relation'], 'kept': t['kept'], 'rejected': t['rejected'],
                              'chain_differs_from_T_first': sum(1 for o in offs if chain(t['parent'], o) != chain(first, o)),
                              'nodes_over_5_children': sum(1 for c in kids.values() if c > 5), 'max_children': max(kids.values()),
                              'longest_w7': max(len(w) for w in t['words'].values()),
                              'words_sha256': LA.words_sha256(t['words'])}
    out['certificates_decode_on_every_synset'] = {'part': True, 'dom': True}
    arms = relation_arms(w5, w7, w7f, T)
    sets = {}
    for which in ('MEN', 'SL', 'WSR'):
        rows, total, U = relation_rows(wn, which)
        sc = score_rows(rows, U, wn, arms)
        sets[which] = (rows, total, sc)
    nmen = len(sets['MEN'][0])
    if nmen != 2005:
        raise SystemExit(f'check failed: MEN count {nmen}')
    out['counts'] = {k: {'rows': len(v[0]), 'file_rows': v[1]} for k, v in sets.items()}
    men_sc = sets['MEN'][2]
    out['men_changed_against_C'] = {k: sum(1 for a, c in zip(men_sc[k], men_sc['C']) if a != c) for k in ('P_part', 'P_dom', 'S_part', 'S_dom', 'P_last')}
    out['men_changed_against_shuffled'] = {rel: sum(1 for a, c in zip(men_sc['P_' + rel], men_sc['S_' + rel]) if a != c) for rel in ('part', 'dom')}
    out['codes_sha256'] = {k: sha(','.join(map(str, v))) for k, v in men_sc.items()}
    if dry:
        out['verdict'] = 'dry run: gold sealed, no rho, no interval'
        out['seconds'] = round(time.time() - t0, 1)
        print(json.dumps(out, indent=1))
        write('ac7-ac8', out, True)
        return out
    # pass 2: the gold
    res_sets = {}
    for which, (rows, total, sc) in sets.items():
        gold = relation_gold(which, rows)
        codes = {k: ST.exact_codes(v) for k, v in sc.items()}
        pairs = [(LS.N_S(a), LS.N_S(b)) for _, a, b in rows]
        rho = {k: ST.rho(codes[k], gold) for k in sc}
        entry = {'n': len(rows), 'rho': {k: round(float(v), 6) for k, v in rho.items()}, 'intervals': {}}
        comps = {'P_part-F': ('P_part', 'F'), 'P_part-C': ('P_part', 'C'), 'P_part-S_part': ('P_part', 'S_part'),
                 'P_dom-F': ('P_dom', 'F'), 'P_dom-C': ('P_dom', 'C'), 'P_dom-S_dom': ('P_dom', 'S_dom'),
                 'F-F_shuffled': ('F', 'F_shuffled')}
        for name, (A, Bn) in comps.items():
            info = {}
            ci = ST.ci_rho(codes[A], codes[Bn], gold, pairs, info=info)
            cr = ST.ci_rho_rows(codes[A], codes[Bn], gold)
            entry['intervals'][name] = {'est': round(ci[0], 6), 'lo': round(ci[1], 6), 'hi': round(ci[2], 6),
                                        'rows_lo': round(cr[1], 6), 'rows_hi': round(cr[2], 6), 'V': info.get('V')}
        if which == 'MEN':
            band = {}
            for k in ('P_part', 'P_dom', 'F', 'C', 'S_part', 'S_dom', 'P_last'):
                rr = [float(ST.rho(codes[k], ST.permute_rows(gold, 6000 + i))) for i in range(20)]
                band[k] = {'mean': round(math.fsum(rr) / 20, 6), 'holds': ST.gold_band_holds(rr, len(rows))}
            entry['control_1_gold_shuffled'] = {'band': round(ST.gold_band(len(rows)), 6), 'arms': band}
            entry['control_2_words_shuffled'] = {'lies_above_0': entry['intervals']['F-F_shuffled']['lo'] > 0}
        res_sets[which] = entry
    out['sets'] = res_sets
    men = res_sets['MEN']
    void = not (all(b['holds'] for b in men['control_1_gold_shuffled']['arms'].values()) and men['control_2_words_shuffled']['lies_above_0'])
    verdicts = {}
    for claim, rel in (('AC7', 'part'), ('AC8', 'dom')):
        ivs = [men['intervals'][f'P_{rel}-F'], men['intervals'][f'P_{rel}-C'], men['intervals'][f'P_{rel}-S_{rel}']]
        if void:
            v = 'void'
        elif all(x['lo'] > 0 for x in ivs):
            v = 'supported'
        elif any(x['hi'] <= 0 for x in ivs):
            v = 'refuted'
        else:
            v = 'inconclusive'
        verdicts[claim] = v
    out['verdicts'] = verdicts
    out['seconds'] = round(time.time() - t0, 1)
    print(json.dumps({'verdicts': verdicts, 'MEN_rho': men['rho'], 'MEN_intervals': men['intervals'],
                      'controls': [men['control_1_gold_shuffled'], men['control_2_words_shuffled']],
                      'SL_rho': res_sets['SL']['rho'], 'WSR_rho': res_sets['WSR']['rho'], 'counts': out['counts']}, indent=1))
    write('ac7-ac8', out, False)
    return out


# ================================================================ AC9-AC11 (Amendment 4)
MT_URL = 'https://raw.githubusercontent.com/mfaruqui/eval-word-vectors/master/data/word-sim/EN-MTurk-771.txt'
MT_BYTES = 19628
MT_SHA256 = '04dc297c9e86b6fa7cf8ef0e4ba2e2c8d3399ec68d92fb7a53c0b4aae27198b5'
MT_PATH = os.path.join(os.path.expanduser('~'), '.cache', 'abrahamic-cube', 'mt771', 'EN-MTurk-771.txt')
REL911 = {'p': ('#p',), 'm': ('#m',)}
SEED911 = {'p': 6400, 'm': 6500}
DELTA = 0.06


def mt_ok():
    if not os.path.isfile(MT_PATH):
        return False
    data = open(MT_PATH, 'rb').read()
    return len(data) == MT_BYTES and hashlib.sha256(data).hexdigest() == MT_SHA256


def fetch_mt():
    """Amendment 4, item 3: fetched once into its own cache folder and refused unless its size and SHA-256 match."""
    import subprocess
    if mt_ok():
        return
    os.makedirs(os.path.dirname(MT_PATH), exist_ok=True)
    tmp = MT_PATH + '.part'
    subprocess.run(['curl', '-sS', '--fail', '-o', tmp, MT_URL], check=True)
    data = open(tmp, 'rb').read()
    if len(data) != MT_BYTES or hashlib.sha256(data).hexdigest() != MT_SHA256:
        os.remove(tmp)
        raise SystemExit(f'refused {MT_URL}: {len(data)} bytes, sha256 {hashlib.sha256(data).hexdigest()}')
    os.replace(tmp, MT_PATH)
    print('fetched and verified', MT_PATH)


def mt_fields():
    rows = []
    for r, line in enumerate(open(MT_PATH, encoding='utf-8').read().split('\n')):
        if not line:
            continue
        f = line.split('\t')
        if len(f) != 3:
            raise SystemExit(f'MTurk-771 row {r}: {len(f)} fields')
        rows.append((r, f))
    return rows


def mt_words():
    """Pass 1: the word columns only."""
    return [(r, f[0], f[1]) for r, f in mt_fields()]


def mt_gold():
    """Pass 2: the scores, exact Fractions of their decimal text."""
    return {r: Fraction(f[2]) for r, f in mt_fields()}


class EdgeTree:
    """Edge distance between synsets in a tree (Amendment 4, item 2): numbering never enters it."""

    def __init__(self, parent):
        self.par = parent
        self.dep = {}
        for o in parent:
            if o in self.dep:
                continue
            stack, x = [], o
            while x is not None and x not in self.dep:
                stack.append(x)
                x = parent[x]
            d = -1 if x is None else self.dep[x]
            for v in reversed(stack):
                d += 1
                self.dep[v] = d

    def dist(self, x, y):
        par, dep = self.par, self.dep
        a, b = x, y
        while dep[a] > dep[b]:
            a = par[a]
        while dep[b] > dep[a]:
            b = par[b]
        while a != b:
            a, b = par[a], par[b]
        return dep[x] + dep[y] - 2 * dep[a]


def setup911():
    wn, m, F, L, w5, w7, w7f = setup(False)
    first = F[0]
    T = {}
    for rel, syms in REL911.items():
        tg = rel_targets(m, syms)
        for name, tgt in ((rel, tg), ('S_' + rel, shuffled_targets(tg, SEED911[rel]))):
            par, kids, roots, kept, rej = greedy_tree(m, first, tgt)
            if roots != [W.ENTITY]:
                raise SystemExit(f'check failed: {name} has roots {roots[:3]}')
            words = trees.words7(par, kids, roots, LA.NOUN_ROOT, virtual=False)
            T[name] = {'parent': par, 'words': words, 'kept': kept, 'rejected': rej, 'with_relation': len(tgt)}
    par, kids, roots, kept, rej = greedy_tree(m, first, rel_targets(m, REL['part']))
    T['pms'] = {'parent': par}
    T['last'] = {'parent': L[0]}
    T['first'] = {'parent': first}
    return wn, m, w5, T


def arms911(m, T):
    E = {k: EdgeTree(v['parent']) for k, v in T.items()}
    offs = sorted(m)
    pi = Rng(6100).shuffle(list(range(len(offs))))
    pos = {offs[k]: offs[pi[k]] for k in range(len(offs))}
    f = E['first'].dist
    return {
        'F_e': lambda x, y: f(x, y),
        'P_p': lambda x, y: f(x, y) + E['p'].dist(x, y),
        'P_m': lambda x, y: f(x, y) + E['m'].dist(x, y),
        'S_p': lambda x, y: f(x, y) + E['S_p'].dist(x, y),
        'S_m': lambda x, y: f(x, y) + E['S_m'].dist(x, y),
        'P_pms': lambda x, y: f(x, y) + E['pms'].dist(x, y),
        'P_last_e': lambda x, y: f(x, y) + E['last'].dist(x, y),
        'F_e_sh': lambda x, y: f(pos[x], pos[y]),
    }


COMPS911 = {'P_p-F_e': ('P_p', 'F_e'), 'P_p-S_p': ('P_p', 'S_p'), 'P_m-F_e': ('P_m', 'F_e'), 'P_m-S_m': ('P_m', 'S_m'),
            'P_p-P_m': ('P_p', 'P_m'), 'F_e-F_e_sh': ('F_e', 'F_e_sh'), 'P_pms-F_e': ('P_pms', 'F_e')}


def pooled_boot(parts, types, A, B, keep=False):
    """Amendment 4, item 4: the pair-weighted mean of the per-set differences, with the word-level bootstrap over the
    union of the sets' word types. parts: [(codes, gold, pairs)] per set."""
    import numpy as np
    from lexicon import stats2 as ST
    k = {w: i for i, w in enumerate(types)}
    V = len(types)
    prep, est, N = [], 0.0, 0
    for codes, gold, pairs in parts:
        n = len(pairs)
        boot = ST._RhoBoot(codes[A], codes[B], gold)
        xi = np.array([k[x] for x, _ in pairs], dtype=np.int64)
        yi = np.array([k[y] for _, y in pairs], dtype=np.int64)
        e = ST.rho_diff_float(ST.rho(codes[A], gold), ST.rho(codes[B], gold))
        prep.append((boot, xi, yi, n, e))
        est += n * e
        N += n
    est /= N
    rng = np.random.default_rng(ST.SEED)
    D = np.empty(ST.RESAMPLES)
    for b in range(ST.RESAMPLES):
        mlt = np.bincount(rng.integers(0, V, V), minlength=V)
        D[b] = sum(n * boot.deltas(mlt[xi] * mlt[yi]) for boot, xi, yi, n, _ in prep) / N
    lo, hi = np.percentile(D, [2.5, 97.5])
    out = {'est': round(float(est), 6), 'lo': round(float(lo), 6), 'hi': round(float(hi), 6), 'sd': round(float(D.std()), 6),
           'per_set_est': [round(float(p[4]), 6) for p in prep]}
    return (out, D) if keep else out


def run_ac911(dry):
    from lexicon import senses as LS
    from lexicon import stats2 as ST
    t0 = time.time()
    fetch_mt()
    wn, m, w5, T = setup911()
    offs = sorted(m)
    out = {'claim': 'AC9+AC10+AC11', 'dry': dry, 'n_synsets': len(offs), 'mt_sha256': MT_SHA256}
    # item 6: the certificates on T_p and T_m
    for rel in ('p', 'm'):
        bad = certificate_check(w5, T[rel]['words'], offs)
        if bad:
            raise SystemExit(f'check failed: certificate on T_{rel}: {bad[:3]}')
    first = T['first']['parent']

    def chain(par, o):
        c = []
        while o is not None:
            c.append(o)
            o = par[o]
        return tuple(c)
    out['trees'] = {name: {'with_relation': T[name]['with_relation'], 'kept': T[name]['kept'], 'rejected': T[name]['rejected'],
                           'change_parent': sum(1 for o in offs if T[name]['parent'][o] != first[o]),
                           'chain_differs_from_T_first': sum(1 for o in offs if chain(T[name]['parent'], o) != chain(first, o)),
                           'words_sha256': LA.words_sha256(T[name]['words'])}
                    for name in ('p', 'S_p', 'm', 'S_m')}
    out['certificates_decode_on_every_synset'] = {'p': True, 'm': True}
    arms = arms911(m, T)
    U = LS.universe_full(wn)
    sets = {}
    for which in ('MEN', 'MT', 'SL', 'WSR'):
        if which == 'MT':
            all_rows = mt_words()
            rows = [(r, a, b) for r, a, b in all_rows if LS.covered(a, b, U, wn)]
            total = len(all_rows)
        else:
            rows, total, _ = relation_rows(wn, which)
        sc = score_rows(rows, U, wn, arms)
        pairs = [(LS.N_S(a), LS.N_S(b)) for _, a, b in rows]
        sets[which] = {'rows': rows, 'total': total, 'scores': sc, 'pairs': pairs}
    types = sorted({w for s in ('MEN', 'MT') for p in sets[s]['pairs'] for w in p})
    counts = {k: {'rows': len(v['rows']), 'file_rows': v['total']} for k, v in sets.items()}
    out['counts'] = counts
    out['pooled_word_types'] = len(types)
    if counts['MEN']['rows'] != 2005 or counts['MT']['rows'] != 770 or counts['MT']['file_rows'] != 771 or len(types) != 1521:
        raise SystemExit(f'check failed: counts {counts}, pooled word types {len(types)}')
    out['codes_sha256'] = {s: {k: sha(','.join(map(str, v))) for k, v in sets[s]['scores'].items()} for s in ('MEN', 'MT')}
    out['changed_against_F_e'] = {s: {k: sum(1 for a, b in zip(sets[s]['scores'][k], [2 * x for x in sets[s]['scores']['F_e']]) if a != b)
                                       for k in ('P_p', 'P_m', 'S_p', 'S_m', 'P_pms')} for s in ('MEN', 'MT')}
    out['changed_note'] = 'pairs whose P_R score differs from 2 F_e (the arm with an unchanged second tree)'
    if dry:
        out['verdict'] = 'dry run: gold sealed, no rho, no interval'
        out['seconds'] = round(time.time() - t0, 1)
        print(json.dumps(out, indent=1))
        write('ac9-ac11', out, True)
        return out
    # pass 2: the gold
    golds = {}
    for which in ('MEN', 'SL', 'WSR'):
        golds[which] = relation_gold(which, sets[which]['rows'])
    g = mt_gold()
    golds['MT'] = [g[r] for r, _, _ in sets['MT']['rows']]
    codes = {s: {k: ST.exact_codes(v) for k, v in sets[s]['scores'].items()} for s in sets}
    out['rho'] = {s: {k: round(float(ST.rho(codes[s][k], golds[s])), 6) for k in arms} for s in sets}
    out['per_set_intervals'] = {}
    for s in sets:
        out['per_set_intervals'][s] = {}
        for name, (A, B) in COMPS911.items():
            ci = ST.ci_rho(codes[s][A], codes[s][B], golds[s], sets[s]['pairs'])
            out['per_set_intervals'][s][name] = {'est': round(ci[0], 6), 'lo': round(ci[1], 6), 'hi': round(ci[2], 6)}
    parts = [(codes[s], golds[s], sets[s]['pairs']) for s in ('MEN', 'MT')]
    pooled = {name: pooled_boot(parts, types, A, B) for name, (A, B) in COMPS911.items()}
    for v in pooled.values():
        z = DELTA / v['sd'] - 1.96 if v['sd'] else float('inf')
        v['power_at_0.06'] = round(0.5 * (1 + math.erf(z / math.sqrt(2))), 4)
    out['pooled'] = pooled
    # controls
    ctrl = {}
    for s, base in (('MEN', 6000), ('MT', 6020)):
        n = len(sets[s]['rows'])
        ctrl[s] = {'band': round(ST.gold_band(n), 6), 'arms': {}}
        for k in arms:
            if k == 'F_e_sh':
                continue
            rr = [float(ST.rho(codes[s][k], ST.permute_rows(golds[s], base + i))) for i in range(20)]
            ctrl[s]['arms'][k] = {'mean': round(math.fsum(rr) / 20, 6), 'holds': ST.gold_band_holds(rr, n)}
    out['control_1_gold_shuffled'] = ctrl
    out['control_2_words_shuffled'] = {'pooled': pooled['F_e-F_e_sh'], 'lies_above_0': pooled['F_e-F_e_sh']['lo'] > 0}
    void = not (all(a['holds'] for c in ctrl.values() for a in c['arms'].values()) and out['control_2_words_shuffled']['lies_above_0'])
    verdicts = {}
    for claim, rel in (('AC9', 'p'), ('AC10', 'm')):
        IF, IS = pooled[f'P_{rel}-F_e'], pooled[f'P_{rel}-S_{rel}']
        mt_sign = out['per_set_intervals']['MT'][f'P_{rel}-F_e']['est'] > 0
        if void:
            v = 'void'
        elif IF['hi'] <= 0 or IS['hi'] <= 0:
            v = 'refuted'
        elif IF['lo'] > 0 and IS['lo'] > 0 and mt_sign:
            v = 'supported, below +0.06' if IF['hi'] < DELTA else 'supported'
        elif IF['hi'] < DELTA:
            v = 'bounded'
        else:
            v = 'inconclusive'
        verdicts[claim] = v
    I = pooled['P_p-P_m']
    verdicts['AC11'] = 'void' if void else ('part ahead' if I['lo'] > 0 else 'member ahead' if I['hi'] < 0 else 'inconclusive')
    out['verdicts'] = verdicts
    out['seconds'] = round(time.time() - t0, 1)
    print(json.dumps({'verdicts': verdicts, 'pooled': pooled, 'rho_MEN': out['rho']['MEN'], 'rho_MT': out['rho']['MT'],
                      'controls_hold': not void}, indent=1))
    write('ac9-ac11', out, False)
    return out


def parent_by_prefix(table, w):
    for k in range(len(w) - 1, 0, -1):
        o = table.get(w[:k])
        if o is not None:
            return o
    return None


def main_check(claims):
    """check ac1 ac2 ...: rerun the decisive runs and compare with the committed results (timings ignored).
    Exit 0 when every one reproduces, 2 (skipped) when the pinned WordNet archive or the Stage-2 files are missing."""
    from lexicon import stage2data as S2
    if not W.available():
        print(f'skipped: no WordNet archive at {W.ZIP_PATH} (Pages/Hyperbolic Lexicon/reference/golden/make_wordnet_v1.cjs)')
        return 2
    if 'ac911' in claims and not mt_ok():
        print(f'skipped: MTurk-771 is not in its cache ({MT_PATH}; run_ac.py ac911 fetches it)')
        return 2
    if ('ac6' in claims or 'ac78' in claims or 'ac911' in claims) and not S2.available(S2.default_store()) and not all(
            os.path.isfile(os.path.join(S2.STAGE2, n)) for n in ('simlex/SimLex-999.txt', 'men/MEN_dataset_lemma_form_full')
            + (('ws353-rel/wordsim_relatedness_goldstandard.txt',) if ('ac78' in claims or 'ac911' in claims) else ())):
        print('skipped: SimLex-999, MEN or WordSim-353 is not in the Stage-2 cache (make_stage2_v1.py --check with their pins)')
        return 2
    CHECK['on'] = True
    runs = {'ac1': run_ac1, 'ac2': run_ac2, 'ac4': run_ac4, 'ac5': run_ac5, 'ac6': run_ac6, 'ac78': run_ac78, 'ac911': run_ac911}
    for c in claims:
        runs[c](False)
    bad = CHECK['mismatches']
    print(f'{len(claims) - len(bad)}/{len(claims)} decisive runs reproduce their committed results' + (f': {bad} differ' if bad else ''))
    return 1 if bad else 0


if __name__ == '__main__':
    args = sys.argv[1:]
    dry = '--dry' in args
    cmd = args[0] if args else ''
    if cmd == 'check':
        sys.exit(main_check([a for a in args[1:] if not a.startswith('--')]))
    if cmd == 'ac1':
        run_ac1(dry)
    elif cmd == 'ac2':
        run_ac2(dry)
    elif cmd == 'ac4':
        run_ac4(dry)
    elif cmd == 'ac5':
        run_ac5(dry)
    elif cmd == 'ac6':
        run_ac6(dry)
    elif cmd == 'ac78':
        run_ac78(dry)
    elif cmd == 'ac911':
        run_ac911(dry)
    else:
        print(__doc__)
        sys.exit(2)
