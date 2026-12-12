"""Exploratory diagnostics behind the AC9-AC11 verdicts, for explainers/ac9-ac11.html. Not registered: they decide
nothing.

    python3 -B -I "Pages/Abrahamic Cube/reference/explain_ac911.py"            write results/ac/ac9-ac11-explain.json
                                                                                 and ../explainers/assets/ac911-data.js
    python3 -B -I "Pages/Abrahamic Cube/reference/explain_ac911.py" --check    fail if either is out of date

Run after the decisive run (results/ac/ac9-ac11.json). It reads MEN's, MTurk-771's, SimLex-999's and WordSim-353's
gold, so it writes aggregates only (no pair, row or rating):
  * the pooled bootstrap distributions, replicated draw for draw and checked against the record;
  * how many pairs of each set each arm moves, and where the moved pairs sit in each set's ratings;
  * the per-set estimates behind each pooled one;
  * the path from AC7 to AC11 on MEN: letter distance, edges, the split.
"""
import json
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import run_ac as R  # noqa: E402

import numpy as np  # noqa: E402
from lexicon import senses as LS  # noqa: E402
from lexicon import stats2 as ST  # noqa: E402

OUT_JSON = os.path.join(HERE, 'results', 'ac', 'ac9-ac11-explain.json')
OUT_JS = os.path.join(os.path.dirname(HERE), 'explainers', 'assets', 'ac911-data.js')


def hist(values, lo, hi, bins=48):
    counts, _ = np.histogram(values, bins=bins, range=(lo, hi))
    return {'lo': lo, 'hi': hi, 'counts': [int(c) for c in counts]}


def pct_ranks(gold):
    order = sorted(range(len(gold)), key=lambda i: gold[i])
    ranks = [0.0] * len(gold)
    i = 0
    while i < len(order):
        j = i
        while j + 1 < len(order) and gold[order[j + 1]] == gold[order[i]]:
            j += 1
        for t in range(i, j + 1):
            ranks[order[t]] = ((i + j) / 2 + 0.5) / len(gold)
        i = j + 1
    return ranks


def main():
    if not R.W.available():
        print(f'skipped: no WordNet archive at {R.W.ZIP_PATH}')
        return 2
    from lexicon import stage2data as S2
    if not R.mt_ok() or not all(os.path.isfile(os.path.join(S2.STAGE2, f)) for f in (
            'simlex/SimLex-999.txt', 'men/MEN_dataset_lemma_form_full', 'ws353-rel/wordsim_relatedness_goldstandard.txt')):
        print('skipped: MTurk-771, SimLex-999, MEN or WordSim-353 is not in its cache')
        return 2
    rec = json.load(open(os.path.join(HERE, 'results', 'ac', 'ac9-ac11.json')))
    wn, m, w5, T = R.setup911()
    arms = R.arms911(m, T)
    U = LS.universe_full(wn)
    sets = {}
    for which in ('MEN', 'MT', 'SL', 'WSR'):
        if which == 'MT':
            rows = [(r, a, b) for r, a, b in R.mt_words() if LS.covered(a, b, U, wn)]
            g = R.mt_gold()
            gold = [g[r] for r, _, _ in rows]
        else:
            rows, _, _ = R.relation_rows(wn, which)
            gold = R.relation_gold(which, rows)
        sc = R.score_rows(rows, U, wn, arms)
        sets[which] = {'rows': rows, 'gold': gold, 'scores': sc, 'pairs': [(LS.N_S(a), LS.N_S(b)) for _, a, b in rows]}
    types = sorted({w for s in ('MEN', 'MT') for p in sets[s]['pairs'] for w in p})
    codes = {s: {k: ST.exact_codes(v) for k, v in sets[s]['scores'].items()} for s in sets}
    out = {'note': 'Exploratory diagnostics (explain_ac911.py), computed after the decisive run. Not registered; they decide '
                   'nothing. Aggregates only: no MEN, MTurk-771, SimLex-999 or WordSim-353 pair, row or rating is written.',
           'verdicts': rec['verdicts'], 'pooled': rec['pooled'], 'per_set_intervals': rec['per_set_intervals'], 'rho': rec['rho'],
           'trees': rec['trees'], 'counts': rec['counts'], 'pooled_word_types': rec['pooled_word_types'],
           'controls': {'gold_shuffled': rec['control_1_gold_shuffled'], 'words_shuffled': rec['control_2_words_shuffled']}}
    # D1: the pooled bootstrap distributions, checked against the record
    parts = [(codes[s], sets[s]['gold'], sets[s]['pairs']) for s in ('MEN', 'MT')]
    boots = {}
    for name in ('P_p-F_e', 'P_p-S_p', 'P_m-F_e', 'P_m-S_m', 'P_p-P_m'):
        A, B = R.COMPS911[name]
        res, D = R.pooled_boot(parts, types, A, B, keep=True)
        want = rec['pooled'][name]
        if (res['lo'], res['hi'], res['est']) != (want['lo'], want['hi'], want['est']):
            raise SystemExit(f'{name}: replicated pooled interval {res} differs from the record {want}')
        boots[name] = {'hist': hist(D, -0.10, 0.20), 'share_above_0': round(float((D > 0).mean()), 4),
                       'share_above_delta': round(float((D >= R.DELTA).mean()), 4)}
    out['bootstrap'] = boots
    # D2: how many pairs each arm moves in each set (against 2 F_e, the arm whose second tree is T_first itself),
    # and where the moved pairs sit in the set's ratings
    moves = {}
    for s in ('MEN', 'MT', 'SL', 'WSR'):
        sc, pr, n = sets[s]['scores'], pct_ranks(sets[s]['gold']), len(sets[s]['rows'])
        base = [2 * x for x in sc['F_e']]
        moves[s] = {'n': n}
        for arm in ('P_p', 'P_m', 'S_p', 'S_m', 'P_pms'):
            up = [i for i in range(n) if sc[arm][i] > base[i]]
            down = [i for i in range(n) if sc[arm][i] < base[i]]
            mean = lambda idx: round(sum(pr[i] for i in idx) / len(idx), 4) if idx else None  # noqa: E731
            moves[s][arm] = {'closer': len(up), 'farther': len(down), 'unchanged': n - len(up) - len(down),
                             'pct_closer': mean(up), 'pct_farther': mean(down)}
    out['moves_against_2F_e'] = moves
    # D3: the road from AC7 to AC11 on MEN (rho differences against L3 alone, word-level intervals, from the records)
    a78 = json.load(open(os.path.join(HERE, 'results', 'ac', 'ac7-ac8.json')))
    ex78 = json.load(open(os.path.join(HERE, 'results', 'ac', 'ac7-ac8-explain.json')))
    road = [
        {'step': 'AC7 · #p #m #s, letters, MEN', 'kind': 'registered', **{k: a78['sets']['MEN']['intervals']['P_part-F'][k] for k in ('est', 'lo', 'hi')}},
        {'step': '#p #m #s, edges, MEN', 'kind': 'exploratory', **{k: ex78['edge_metric']['MEN']['intervals']['P_part_edge-F_edge'][k] for k in ('est', 'lo', 'hi')}},
        {'step': '#p #m #s, edges, MEN + MTurk-771', 'kind': 'reported', **{k: rec['pooled']['P_pms-F_e'][k] for k in ('est', 'lo', 'hi')}},
        {'step': 'AC9 · #p, edges, MEN + MTurk-771', 'kind': 'registered', **{k: rec['pooled']['P_p-F_e'][k] for k in ('est', 'lo', 'hi')}},
        {'step': 'AC10 · #m, edges, MEN + MTurk-771', 'kind': 'registered', **{k: rec['pooled']['P_m-F_e'][k] for k in ('est', 'lo', 'hi')}},
    ]
    out['road'] = road
    text = json.dumps(out, indent=1, ensure_ascii=False) + '\n'
    js = ('// Generated by reference/explain_ac911.py from the AC9-AC11 runs. Exploratory aggregates only; do not edit.\n'
          f'window.AC911 = {json.dumps(out, ensure_ascii=False)};\n')
    if '--check' in sys.argv:
        ok = os.path.exists(OUT_JSON) and open(OUT_JSON).read() == text and os.path.exists(OUT_JS) and open(OUT_JS).read() == js
        print('ac9-ac11-explain.json and ac911-data.js are ' + ('up to date' if ok else 'OUT OF DATE: run explain_ac911.py'))
        return 0 if ok else 1
    open(OUT_JSON, 'w').write(text)
    open(OUT_JS, 'w').write(js)
    print(json.dumps({'moves': moves, 'road': road, 'boot': {k: {x: y for x, y in v.items() if x != 'hist'} for k, v in boots.items()}}, indent=1))
    return 0


if __name__ == '__main__':
    sys.exit(main())
