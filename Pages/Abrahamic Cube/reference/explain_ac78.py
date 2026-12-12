"""Exploratory diagnostics behind the AC7 and AC8 verdicts, for the explainers. Not registered: they decide nothing.

    python3 -B -I "Pages/Abrahamic Cube/reference/explain_ac78.py"            write results/ac/ac7-ac8-explain.json
                                                                                and ../explainers/assets/ac78-data.js
    python3 -B -I "Pages/Abrahamic Cube/reference/explain_ac78.py" --check    fail if either is out of date

Run after the decisive run (results/ac/ac7-ac8.json). It reads MEN's, SimLex-999's and WordSim-353's gold, so its
outputs are aggregates only, as the Lexicon's rule for these sets requires (hashes only; no pair, row or rating is
written): bootstrap histograms, group counts and means, the leave-one-word-out influence of word types, the reading of
each tree's distance alone, and the shape of the trees. Every number here describes the registered arms on the
registered sets; none of it changes a verdict.
"""
import json
import math
import os
import sys
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import run_ac as R  # noqa: E402  (puts the Lexicon's reference and hpstep on sys.path)

import numpy as np  # noqa: E402
from lexicon import senses as LS  # noqa: E402
from lexicon import stats2 as ST  # noqa: E402

from acref import trees  # noqa: E402

OUT_JSON = os.path.join(HERE, 'results', 'ac', 'ac7-ac8-explain.json')
OUT_JS = os.path.join(os.path.dirname(HERE), 'explainers', 'assets', 'ac78-data.js')
D = trees.letter_distance


def boot_dist(A, B, gold, pairs, unit):
    """The bootstrap deltas exactly as lexicon.stats2.ci_rho (unit 'word') and ci_rho_rows (unit 'row') draw them."""
    boot = ST._RhoBoot(A, B, gold)
    rng = np.random.default_rng(ST.SEED)
    out = np.empty(ST.RESAMPLES)
    if unit == 'word':
        types = ST.word_types(pairs)
        k = {w: i for i, w in enumerate(types)}
        xi = np.array([k[x] for x, _ in pairs], dtype=np.int64)
        yi = np.array([k[y] for _, y in pairs], dtype=np.int64)
        V = len(types)
        for b in range(ST.RESAMPLES):
            m = np.bincount(rng.integers(0, V, V), minlength=V)
            out[b] = boot.deltas(m[xi] * m[yi])
    else:
        n = len(A)
        for b in range(ST.RESAMPLES):
            out[b] = boot.deltas(np.bincount(rng.integers(0, n, n), minlength=n))
    return out


def hist(values, lo, hi, bins=48):
    counts, edges = np.histogram(values, bins=bins, range=(lo, hi))
    return {'lo': round(float(lo), 6), 'hi': round(float(hi), 6), 'counts': [int(c) for c in counts]}


def pct_ranks(gold):
    """Average-rank percentiles of the gold, (rank - 1/2) / n, rank 1 the least related."""
    order = sorted(range(len(gold)), key=lambda i: gold[i])
    ranks = [0.0] * len(gold)
    i = 0
    while i < len(order):
        j = i
        while j + 1 < len(order) and gold[order[j + 1]] == gold[order[i]]:
            j += 1
        avg = (i + j) / 2 + 1
        for t in range(i, j + 1):
            ranks[order[t]] = (avg - 0.5) / len(gold)
        i = j + 1
    return ranks


def rho_f(codes, gold):
    return float(ST.rho(ST.exact_codes(codes), gold))


def main():
    if not R.W.available():
        print(f'skipped: no WordNet archive at {R.W.ZIP_PATH}')
        return 2
    from lexicon import stage2data as S2
    if not all(os.path.isfile(os.path.join(S2.STAGE2, f)) for f in ('simlex/SimLex-999.txt', 'men/MEN_dataset_lemma_form_full',
                                                                    'ws353-rel/wordsim_relatedness_goldstandard.txt')):
        print('skipped: SimLex-999, MEN or WordSim-353 is not in the Stage-2 cache')
        return 2
    rec = json.load(open(os.path.join(HERE, 'results', 'ac', 'ac7-ac8.json')))
    wn, m, F, L, w5, w7, w7f, T = R.relation_setup()
    arms = R.relation_arms(w5, w7, w7f, T)
    first = F[0]
    sym_of = {}
    for rel, syms in R.REL.items():
        sym_of[rel] = {}
        for o, syn in m.items():
            for sy, t, pos in syn.ptrs:
                if sy in syms and pos == 'n' and t in m:
                    sym_of[rel][o] = sy
                    break
    out = {'note': 'Exploratory diagnostics (explain_ac78.py), computed after the decisive run. Not registered; they decide '
                   'nothing. Aggregates only: no MEN, SimLex-999 or WordSim-353 pair, row or rating is written.',
           'verdicts': rec['verdicts']}
    # ---------------------------------------------------------------- the registered numbers, for the pages
    out['registered'] = {s: {'n': v['n'], 'rho': v['rho'], 'intervals': v['intervals']} for s, v in rec['sets'].items()}
    out['controls'] = {'gold_shuffled': rec['sets']['MEN']['control_1_gold_shuffled'], 'words_shuffled': rec['sets']['MEN']['control_2_words_shuffled']}
    out['trees'] = rec['trees']
    # ---------------------------------------------------------------- tree shape over all nouns
    def depth_stats(par):
        dep = {}
        for o in m:
            d, x = 0, par[o]
            while x is not None:
                d += 1
                x = par[x]
            dep[o] = d
        return round(sum(dep.values()) / len(dep), 3), max(dep.values())
    shapes = {'first (L3, T_first)': (first, w7f), 'last (AC6)': (L[0], w7)}
    for name in ('part', 'dom', 'S_part', 'S_dom'):
        shapes[name] = (T[name]['parent'], T[name]['words'])
    out['tree_shape'] = {}
    for name, (par, words) in shapes.items():
        md, xd = depth_stats(par)
        out['tree_shape'][name] = {'mean_depth': md, 'max_depth': xd,
                                   'mean_sector_word_letters': round(sum(len(w) for w in words.values()) / len(words), 3),
                                   'max_sector_word_letters': max(len(w) for w in words.values())}
    out['link_types'] = {rel: dict(Counter(sym_of[rel][o] for o in sym_of[rel] if T[rel]['parent'][o] != first[o])) for rel in ('part', 'dom')}
    # ---------------------------------------------------------------- per set
    sets = {}
    for which in ('MEN', 'SL', 'WSR'):
        rows, total, U = R.relation_rows(wn, which)
        gold = R.relation_gold(which, rows)
        sc = R.score_rows(rows, U, wn, arms)
        pairs = [(LS.N_S(a), LS.N_S(b)) for _, a, b in rows]
        sense = [(LS.senses(a, U, wn), LS.senses(b, U, wn)) for _, a, b in rows]
        sets[which] = (rows, gold, sc, pairs, sense)
    rows, gold, sc, pairs, sense = sets['MEN']
    n = len(rows)
    codes = {k: ST.exact_codes(v) for k, v in sc.items()}
    # D1: bootstrap histograms of the six deciding differences (word and row units), checked against the record
    comps = ['P_part-F', 'P_part-C', 'P_part-S_part', 'P_dom-F', 'P_dom-C', 'P_dom-S_dom']
    boots = {}
    for name in comps:
        A, B = name.split('-', 1)
        entry = {}
        for unit in ('word', 'row'):
            d = boot_dist(codes[A], codes[B], gold, pairs, unit)
            lo, hi = np.percentile(d, [2.5, 97.5])
            want = rec['sets']['MEN']['intervals'][name]
            key_lo, key_hi = ('lo', 'hi') if unit == 'word' else ('rows_lo', 'rows_hi')
            if round(float(lo), 6) != want[key_lo] or round(float(hi), 6) != want[key_hi]:
                raise SystemExit(f'{name} {unit}: replicated interval {lo}, {hi} differs from the record {want[key_lo]}, {want[key_hi]}')
            entry[unit] = {'sd': round(float(d.std()), 6), 'mde': round(1.96 * float(d.std()), 6),
                           'share_above_0': round(float((d > 0).mean()), 4), 'hist': hist(d, -0.12, 0.32)}
        boots[name] = entry
    out['bootstrap'] = boots
    # D2: which pairs each relation moves, and whether the move agrees with MEN's ordering
    pr = pct_ranks(gold)
    moves = {}
    for arm in ('P_part', 'S_part', 'P_dom', 'S_dom', 'P_last'):
        up = [i for i in range(n) if sc[arm][i] > sc['C'][i]]
        down = [i for i in range(n) if sc[arm][i] < sc['C'][i]]
        same = n - len(up) - len(down)
        mean = lambda idx: round(sum(pr[i] for i in idx) / len(idx), 4) if idx else None  # noqa: E731
        moves[arm] = {'closer': len(up), 'farther': len(down), 'unchanged': same,
                      'gold_percentile_closer': mean(up), 'gold_percentile_farther': mean(down),
                      'gold_percentile_all': 0.5}
    out['moves_against_C'] = moves
    # D3: on the pairs the real relation brought closer, which link types lie on the winning path in T_R
    def best_pair(i, f):
        sa, sb = sense[i]
        best, arg = None, None
        for x in sa:
            for y in sb:
                v = -f(x, y)
                if best is None or v > best:
                    best, arg = v, (x, y)
        return arg

    def path_types(par, x, y, rel):
        ax, a = [], x
        while a is not None:
            ax.append(a)
            a = par[a]
        sx = set(ax)
        b, by = y, []
        while b not in sx:
            by.append(b)
            b = par[b]
        lca = b
        nodes = ax[:ax.index(lca)] + by
        return Counter(sym_of[rel].get(o) if par[o] != first[o] else '@' for o in nodes)
    link_on_path = {}
    for rel in ('part', 'dom'):
        arm = 'P_' + rel
        par = T[rel]['parent']
        tally = {'closer': Counter(), 'farther': Counter()}
        uses = {'closer': [0, 0], 'farther': [0, 0]}
        for i in range(n):
            if sc[arm][i] == sc['C'][i]:
                continue
            side = 'closer' if sc[arm][i] > sc['C'][i] else 'farther'
            x, y = best_pair(i, arms[arm])
            c = path_types(par, x, y, rel)
            tally[side].update(c)
            rel_edges = sum(v for k, v in c.items() if k != '@')
            uses[side][0 if rel_edges else 1] += 1
        link_on_path[rel] = {side: {'pairs_whose_winning_path_uses_a_relation_link': uses[side][0],
                                    'pairs_without': uses[side][1], 'edge_types_on_winning_paths': dict(tally[side])}
                             for side in tally}
    out['link_on_winning_path'] = link_on_path
    # D4: each tree's distance alone (Sym on d7 only), and L3's alone
    alone = {'d5 (L3)': lambda x, y: D(w5[x], w5[y]),
             'd7 first-parent': lambda x, y: D(w7f[x], w7f[y]),
             'd7 last-parent': lambda x, y: D(w7[x], w7[y]),
             'd7 part': lambda x, y: D(T['part']['words'][x], T['part']['words'][y]),
             'd7 domain': lambda x, y: D(T['dom']['words'][x], T['dom']['words'][y]),
             'd7 shuffled part': lambda x, y: D(T['S_part']['words'][x], T['S_part']['words'][y]),
             'd7 shuffled domain': lambda x, y: D(T['S_dom']['words'][x], T['S_dom']['words'][y])}
    out['factor_alone_rho'] = {}
    for which, (rows_, gold_, sc_, pairs_, sense_) in sets.items():
        out['factor_alone_rho'][which] = {}
        for name, f in alone.items():
            s = [max(-f(x, y) for x in sa for y in sb) for sa, sb in sense_]
            out['factor_alone_rho'][which][name] = round(rho_f(s, gold_), 6)
    # D5: the distances each arm assigns on MEN (the negated Sym scores), as counts by letter distance
    out['distance_counts_MEN'] = {}
    for arm in ('F', 'C', 'P_part', 'S_part', 'P_dom', 'S_dom'):
        c = Counter(-v for v in sc[arm])
        out['distance_counts_MEN'][arm] = {str(k): c[k] for k in sorted(c)}
    # D7: address churn. A synset whose root chain is unchanged can still get a new sector word, because a sibling
    # somewhere above it moved in or out and the offset-order child indices shifted (E4 numbers children by position).
    def chain_of(par, o):
        c = []
        while o is not None:
            c.append(o)
            o = par[o]
        return tuple(c)
    churn = {}
    for rel in ('part', 'dom', 'S_part', 'S_dom'):
        par, words = T[rel]['parent'], T[rel]['words']
        same_chain = {o for o in m if chain_of(par, o) == chain_of(first, o)}
        renum = {o for o in same_chain if words[o] != w7f[o]}
        arm = rel if rel.startswith('S_') else 'P_' + rel
        changed = [i for i in range(n) if sc[arm][i] != sc['C'][i]]
        only_renum = [i for i in changed if all(x in same_chain for x in sense[i][0]) and all(y in same_chain for y in sense[i][1])]
        churn[rel] = {'synsets_chain_changed': len(m) - len(same_chain), 'synsets_renumbered_only': len(renum),
                      'synsets_untouched': len(same_chain) - len(renum), 'men_pairs_changed': len(changed),
                      'men_pairs_changed_with_every_sense_chain_unchanged': len(only_renum)}
    out['address_churn'] = churn
    # D8: the same arms with the trees' own topology (edges between synsets) in place of letter distance. Child
    # numbering cannot move an edge distance, so this separates the relation's structure from address churn. In this
    # metric C is twice F (the same tree twice), so P - C equals P - F.
    def depth_map(par):
        dep = {}
        for o in m:
            d, x = 0, par[o]
            while x is not None:
                d += 1
                x = par[x]
            dep[o] = d
        return dep
    edge_par = {'first': first, 'part': T['part']['parent'], 'dom': T['dom']['parent'],
                'S_part': T['S_part']['parent'], 'S_dom': T['S_dom']['parent'], 'last': L[0]}
    deps = {k: depth_map(p) for k, p in edge_par.items()}

    def edist(tree, x, y):
        par, dep = edge_par[tree], deps[tree]
        a, b = x, y
        while dep[a] > dep[b]:
            a = par[a]
        while dep[b] > dep[a]:
            b = par[b]
        while a != b:
            a, b = par[a], par[b]
        return dep[x] + dep[y] - 2 * dep[a]
    edge_arms = {'F_edge': lambda x, y: edist('first', x, y),
                 'P_part_edge': lambda x, y: edist('first', x, y) + edist('part', x, y),
                 'P_dom_edge': lambda x, y: edist('first', x, y) + edist('dom', x, y),
                 'S_part_edge': lambda x, y: edist('first', x, y) + edist('S_part', x, y),
                 'S_dom_edge': lambda x, y: edist('first', x, y) + edist('S_dom', x, y),
                 'P_last_edge': lambda x, y: edist('first', x, y) + edist('last', x, y),
                 'part_alone_edge': lambda x, y: edist('part', x, y),
                 'dom_alone_edge': lambda x, y: edist('dom', x, y)}
    out['edge_metric'] = {'note': 'exploratory: topology-only distances; not the registered letter distance (E7)'}
    for which, (rows_, gold_, sc_, pairs_, sense_) in sets.items():
        esc = {k: [max(-f(x, y) for x in sa for y in sb) for sa, sb in sense_] for k, f in edge_arms.items()}
        ecodes = {k: ST.exact_codes(v) for k, v in esc.items()}
        entry = {'rho': {k: round(rho_f(v, gold_), 6) for k, v in esc.items()}, 'intervals': {}}
        for name, (A, B) in {'P_part_edge-F_edge': ('P_part_edge', 'F_edge'), 'P_part_edge-S_part_edge': ('P_part_edge', 'S_part_edge'),
                             'P_dom_edge-F_edge': ('P_dom_edge', 'F_edge'), 'P_dom_edge-S_dom_edge': ('P_dom_edge', 'S_dom_edge')}.items():
            ci = ST.ci_rho(ecodes[A], ecodes[B], gold_, pairs_)
            entry['intervals'][name] = {'est': round(ci[0], 6), 'lo': round(ci[1], 6), 'hi': round(ci[2], 6)}
        out['edge_metric'][which] = entry
    # D6: leave-one-word-out influence on rho(P_R) - rho(F): how concentrated the difference is
    types = ST.word_types(pairs)
    infl = {}
    for rel in ('part', 'dom'):
        full = rho_f(sc['P_' + rel], gold) - rho_f(sc['F'], gold)
        vals = []
        for w in types:
            keep = [i for i in range(n) if w not in pairs[i]]
            g = [gold[i] for i in keep]
            d = rho_f([sc['P_' + rel][i] for i in keep], g) - rho_f([sc['F'][i] for i in keep], g)
            vals.append((full - d, w, n - len(keep)))
        vals.sort(key=lambda x: -x[0])
        pos = sum(v for v, _, _ in vals if v > 0)
        top10 = sum(v for v, _, _ in vals[:10])
        infl[rel] = {'delta_rho_full': round(full, 6), 'word_types': len(vals),
                     'sum_of_positive_influences': round(pos, 6), 'top10_sum': round(top10, 6),
                     'top10_share_of_full': round(top10 / full, 4) if full else None,
                     'most_positive': [{'word': w, 'influence': round(v, 6), 'pair_count': k} for v, w, k in vals[:10]],
                     'most_negative': [{'word': w, 'influence': round(v, 6), 'pair_count': k} for v, w, k in vals[-10:][::-1]],
                     'hist': hist([v for v, _, _ in vals], -0.004, 0.006, 40)}
    out['influence_P_minus_F'] = infl
    text = json.dumps(out, indent=1, ensure_ascii=False) + '\n'
    js = ('// Generated by reference/explain_ac78.py from the AC7 and AC8 runs. Exploratory aggregates only; do not edit.\n'
          f'window.AC78 = {json.dumps(out, ensure_ascii=False)};\n')
    if '--check' in sys.argv:
        ok = (os.path.exists(OUT_JSON) and open(OUT_JSON).read() == text and os.path.exists(OUT_JS) and open(OUT_JS).read() == js)
        print('ac7-ac8-explain.json and ac78-data.js are ' + ('up to date' if ok else 'OUT OF DATE: run explain_ac78.py'))
        return 0 if ok else 1
    os.makedirs(os.path.dirname(OUT_JS), exist_ok=True)
    open(OUT_JSON, 'w').write(text)
    open(OUT_JS, 'w').write(js)
    print(json.dumps({k: out[k] for k in ('moves_against_C', 'link_on_winning_path', 'factor_alone_rho', 'link_types', 'tree_shape', 'address_churn', 'edge_metric')}, indent=1))
    print(json.dumps({rel: {k: v for k, v in d.items() if k not in ('hist',)} for rel, d in infl.items()}, indent=1))
    print(json.dumps({k: {u: {x: y for x, y in v.items() if x != 'hist'} for u, v in e.items()} for k, e in boots.items()}, indent=1))
    return 0


if __name__ == '__main__':
    sys.exit(main())
