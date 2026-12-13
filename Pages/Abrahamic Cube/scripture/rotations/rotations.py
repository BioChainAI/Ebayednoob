"""Rotations and circles: the claims register RC1-RC16 of PLAN.md in this folder.

    python3 -B -I "Pages/Abrahamic Cube/scripture/rotations/rotations.py"           print the results
    python3 -B -I "Pages/Abrahamic Cube/scripture/rotations/rotations.py" --write   rewrite results.json, rotations-data.js
    python3 -B -I "Pages/Abrahamic Cube/scripture/rotations/rotations.py" --check   fail if either is stale

Three systems turn things in circles: the Geometric Harmonics Calculator (engine v10: a 30-node clock, an 8-step
rotor (1+i)^k, the pi/6 lock, a 64-bit engram tile with Form 2 = CRT 881, 883, 887), the Abrahamic Cube (S5, S7 and
the certificate gamma of every book) and the Canon Atlas (lenses, a 64-tick rim, three hands at X mod 881, 883, 887).
This script decides the exact claims (all or nothing, each with a control that must fail) and runs the one
statistical claim registered so far (RC6, Kolmogorov-Smirnov against uniform, Monte Carlo with the shared Rng).
RC10 waits for full verse counts; RC11's Ramanujan property is the cube's AC5, so only its generator sets are checked.
RC13-RC16 (registered by amendment) add the Kind-aware verse reader of ../reader/ and a fourth rotary system, the
S.P.I.R.E. pump clock and kernel ABI of BioChain-AI protocol/ (720 frames in 12 sectors, even parity at bit 59).

Inputs are read, never written: ../results/placements.json (the 89 certificates), the engine's index.html (only to
confirm its Form 2 moduli and its CRT readout) and the Canon Atlas page (only to confirm its pilot table and hands).
"""
import hashlib
import json
import math
import os
import re
import sys
from fractions import Fraction

HERE = os.path.dirname(os.path.abspath(__file__))
SCRIPTURE = os.path.dirname(HERE)
SECTION = os.path.dirname(SCRIPTURE)
PAGES = os.path.dirname(SECTION)
sys.path.insert(0, os.path.join(SECTION, 'reference'))
sys.path.insert(0, os.path.join(PAGES, 'Hyperbolic Oracles', 'reference'))
sys.path.insert(0, os.path.join(SCRIPTURE, 'reader'))

from acref import quat as Q  # noqa: E402
from hpstep.prng import Rng  # noqa: E402
import verse_reader as VR  # noqa: E402

PLACEMENTS = os.path.join(SCRIPTURE, 'results', 'placements.json')
ENGINE = os.path.join(PAGES, 'Geometric Calculator', 'index.html')
ATLAS = os.path.join(SCRIPTURE, 'atlas', 'index.html')
OUT = os.path.join(HERE, 'results.json')
DATA = os.path.join(HERE, 'rotations-data.js')

# BIBLE-VERSE-1: X = ((book * 152 + chapter) * 177 + verse) * 200 + token; core = three 10-bit residues.
MODULI = (881, 883, 887)
SLOTS = 200
PRODUCT = 881 * 883 * 887  # 690,017,701, the engine's Form 2 modulus
BOOKNO = {'Gen': 1, 'Ps': 19, 'Jer': 24, 'Lam': 25, 'John': 43}
# The D3 pilot chapters the Canon Atlas opens (verse counts; MT, NA and KJV agree for these chapters).
PILOT = {'Gen.1': 31, 'Gen.2': 25, 'Gen.3': 24, 'Gen.4': 26, 'Gen.5': 32, 'Gen.6': 22, 'Gen.7': 24, 'Gen.8': 22,
         'Gen.9': 29, 'Gen.10': 32, 'Gen.11': 32, 'Ps.119': 176, 'Jer.10': 25, 'Lam.1': 22, 'John.1': 51}
ENGINE_WHEEL = (1, 7, 11, 13, 17, 19, 23, 29)
# S.P.I.R.E. pump clock (BioChain-AI protocol/pump_clock.py): 720 frames, 12 sectors of pi/6, windows at ticks 6, 12.
PUMP_FRAMES, PUMP_SECTORS = 720, 12
MC_DRAWS = 10000
SEED_RC6 = 7000000
SEED_RC6_CONTROL = 7000001


def address(book, chapter, verse, token=0, slots=SLOTS):
    return ((book * 152 + chapter) * 177 + verse) * slots + token


def verse_tile(ref):
    """The Canon Atlas's tile (post-D1): Form 0x5 at 60-63, gate 48-55, scheme 40-43, witness 36-39, core 0-29."""
    b, c, v = ref.split('.')
    book, ch, vs = BOOKNO[b], int(c), int(v)
    x = address(book, ch, vs)
    nt, aram = book >= 40, ref == 'Jer.10.11'
    wit, scheme, lang = (5, 0, 2) if nt else (1, 5, 1 if aram else 0)
    gate = (6 << 5) | (lang << 2)
    core = (x % 881) << 20 | (x % 883) << 10 | (x % 887)
    return x, core | wit << 36 | scheme << 40 | gate << 48 | 5 << 60


def garner(r, m=MODULI):
    """The number below m1*m2*m3 with residues r, by Garner's algorithm (None if the moduli are not coprime)."""
    m1, m2, m3 = m
    try:
        i12, i13, i23 = pow(m1, -1, m2), pow(m1, -1, m3), pow(m2, -1, m3)
    except ValueError:
        return None
    u2 = (r[1] - r[0]) * i12 % m2
    u3 = ((r[2] - r[0]) * i13 - u2) * i23 % m3
    return r[0] + m1 * u2 + m1 * m2 * u3


def pilot_refs():
    return [f'{c}.{v}' for c, n in PILOT.items() for v in range(1, n + 1)]


def bits(w, hi, lo):
    return (w >> lo) & ((1 << (hi - lo + 1)) - 1)


def rotation_cos(q):
    """cos of the 3D rotation angle of x -> q x q^-1: 2 a^2 / N - 1, exactly."""
    return Fraction(2 * q[0] * q[0], Q.norm(q)) - 1


def rotation_deg(q):
    return math.degrees(math.acos(float(rotation_cos(q))))


def locks(q):
    """True when the rotation angle is a multiple of 30 degrees. For a rational cosine that happens only when the cosine
    is 0, +-1/2 or +-1 (Niven's theorem), i.e. at 0, 60, 90, 120 or 180 degrees."""
    return rotation_cos(q) in (Fraction(0), Fraction(1, 2), Fraction(-1, 2), Fraction(1), Fraction(-1))


def power(q, n):
    r = Q.ONE
    for _ in range(n):
        r = Q.mul(r, q)
    return r


def first_return(q, limit):
    """The least n <= limit with q^n real (the rotation q^n is the identity), else None."""
    r = Q.ONE
    for n in range(1, limit + 1):
        r = Q.mul(r, q)
        if r[1] == r[2] == r[3] == 0:
            return n
    return None


def ks_uniform(xs, width):
    """Kolmogorov-Smirnov D of xs against the uniform law on [0, width)."""
    u = sorted(x / width for x in xs)
    n = len(u)
    return max(max((i + 1) / n - v, v - i / n) for i, v in enumerate(u))


def ks_monte_carlo(d_obs, n, seed):
    rng = Rng(seed)
    hits = sum(1 for _ in range(MC_DRAWS) if ks_uniform([rng.random() for _ in range(n)], 1.0) >= d_obs - 1e-12)
    return (hits + 1) / (MC_DRAWS + 1)


def circ_gap(a, b):
    d = abs(a - b) % 360.0
    return min(d, 360.0 - d)


def lps_set(p):
    """The p + 1 Lipschitz quaternions of norm p in LPS normal form: a > 0 odd and b, c, d even when p = 1 mod 4;
    a > 0 even and b, c, d odd when p = 3 mod 4."""
    r = int(math.isqrt(p))
    out = []
    for a in range(1, r + 1):
        for b in range(-r, r + 1):
            for c in range(-r, r + 1):
                for d in range(-r, r + 1):
                    if a * a + b * b + c * c + d * d != p:
                        continue
                    if p % 4 == 1 and a % 2 == 1 and b % 2 == c % 2 == d % 2 == 0:
                        out.append((a, b, c, d))
                    if p % 4 == 3 and a % 2 == 0 and b % 2 == c % 2 == d % 2 == 1:
                        out.append((a, b, c, d))
    return sorted(out)


def sha256_file(path):
    with open(path, 'rb') as f:
        return hashlib.sha256(f.read()).hexdigest()


def run():
    with open(PLACEMENTS, encoding='utf-8') as f:
        pl = json.load(f)
    books = [(r['id'], tuple(r['gamma'])) for r in pl['placements']]
    refs = pilot_refs()
    tiles = {r: verse_tile(r) for r in refs}
    res = {'inputs': {'placements_sha256': sha256_file(PLACEMENTS), 'pilot_verses': len(refs),
                      'certificates': len(books)}}

    # RC1 - shared moduli. Both sources name 881, 883, 887; every pilot address rebuilds from its three hands.
    with open(ENGINE, encoding='utf-8') as f:
        engine = f.read()
    with open(ATLAS, encoding='utf-8') as f:
        atlas = f.read()
    rebuilt = sum(1 for r in refs if garner([tiles[r][0] % m for m in MODULI]) == tiles[r][0])
    bad = (881, 883, 883)
    ctrl = sum(1 for r in refs if garner([tiles[r][0] % m for m in bad], bad) == tiles[r][0])
    res['RC1'] = {'engine_names_moduli': 'CRT (881,883,887)' in engine and '% 690017701' in engine,
                  'atlas_names_moduli': 'X%881' in atlas and 'X%883' in atlas and 'X%887' in atlas,
                  'rebuilt': rebuilt, 'of': len(refs), 'control_repeated_modulus_rebuilt': ctrl}
    res['RC1']['holds'] = (res['RC1']['engine_names_moduli'] and res['RC1']['atlas_names_moduli']
                           and rebuilt == len(refs) and ctrl < len(refs))

    # RC2 - the engine's CRT readout (32-bit payload mod 690,017,701) against the address X.
    engine_reads = {r: (w & 0xFFFFFFFF) % PRODUCT for r, (x, w) in tiles.items()}
    agree = sum(1 for r in refs if engine_reads[r] == tiles[r][0])
    ctrl = sum(1 for r in refs if (tiles[r][0] & 0xFFFFFFFF) % PRODUCT == tiles[r][0])
    g11 = tiles['Gen.1.1']
    res['RC2'] = {'agree': agree, 'of': len(refs), 'control_core_holds_X_agree': ctrl,
                  'example': {'ref': 'Gen 1:1', 'X': g11[0], 'tile': f'0x{g11[1]:016x}',
                              'engine_reads': engine_reads['Gen.1.1'], 'atlas_reads': garner(
                                  [bits(g11[1], 29, 20), bits(g11[1], 19, 10), bits(g11[1], 9, 0)])}}
    res['RC2']['holds'] = agree == len(refs)
    res['RC2']['valid'] = ctrl == len(refs)

    # RC3 - the engine's ENGRAM field map applied to verse tiles, against D1's Form 0x5 at bits 60-63.
    readings = {}
    for r in refs:
        w = tiles[r][1]
        key = (bits(w, 63, 61) + 1, ENGINE_WHEEL[bits(w, 60, 58)], bits(w, 55, 53) % 5, bits(w, 43, 40))
        readings.setdefault(key, []).append(r)
    forms_ok = sum(1 for r in refs if bits(tiles[r][1], 43, 40) == bits(tiles[r][1], 63, 60))
    engine_tile = (3 << 40) | 0x1234
    res['RC3'] = {'d1_form': 5, 'engine_form_matches_d1': forms_ok, 'of': len(refs),
                  'engine_readings': [{'cycle_step': k[0], 'wheel_unit': k[1], 'locus': f'T{k[2]}', 'form': k[3],
                                       'verses': len(v), 'first': v[0]} for k, v in sorted(readings.items())],
                  'control_engine_tile_reads_own_form': bits(engine_tile, 43, 40) == 3}
    res['RC3']['holds'] = forms_ok == len(refs)

    # RC4 - the rotor (1+i)^k as the quaternion double cover.
    one_i = (1, 1, 0, 0)
    steps = []
    for k in range(9):
        q = power(one_i, k)
        if k:
            v = Q.mul(Q.mul(q, (0, 0, 1, 0)), Q.conj(q))
            image = tuple(c // Q.norm(q) for c in v[1:])
        else:
            image = (0, 1, 0)
        steps.append({'k': k, 'q': list(q), 'plane_deg': 45 * k, 'space_deg': 90 * k, 'j_goes_to': list(image)})
    sign_flip = power(one_i, 4) == (-4, 0, 0, 0)
    back = power(one_i, 8) == (16, 0, 0, 0)
    ctrl = power((1, 2, 0, 0), 8)
    res['RC4'] = {'steps': steps, 'sign_flip_at_4': sign_flip, 'returns_at_8': back,
                  'control_1_plus_2i_returns_at_8': ctrl[1] == ctrl[2] == ctrl[3] == 0}
    res['RC4']['holds'] = sign_flip and back and [s['j_goes_to'] for s in steps[:5]] == [
        [0, 1, 0], [0, 0, 1], [0, -1, 0], [0, 0, -1], [0, 1, 0]]
    res['RC4']['valid'] = not res['RC4']['control_1_plus_2i_returns_at_8']

    # RC5 - Niven: no letter and no certificate turns by a rational multiple of pi.
    letters = [('S5.' + str(i), g) for i, g in enumerate(Q.S5)] + [('S7.' + str(i + 1), g) for i, g in enumerate(Q.S7)]
    rows = []
    for name, q in letters + books:
        c = rotation_cos(q)
        rows.append({'id': name, 'cos': f'{c.numerator}/{c.denominator}', 'deg': round(rotation_deg(q), 6),
                     'norm_odd': Q.norm(q) % 2 == 1, 'real_nonzero': q[0] != 0, 'locks': locks(q)})
    returns = {name: first_return(q, 720) for name, q in letters + books}
    controls = {'1+i': {'deg': rotation_deg((1, 1, 0, 0)), 'locks': locks((1, 1, 0, 0)),
                        'returns': first_return((1, 1, 0, 0), 720)},
                '1+i+j+k': {'deg': rotation_deg((1, 1, 1, 1)), 'locks': locks((1, 1, 1, 1)),
                            'returns': first_return((1, 1, 1, 1), 720)}}
    res['RC5'] = {'letters': len(letters), 'certificates': len(books),
                  'locked': [r['id'] for r in rows if r['locks']],
                  'returned_within_720': [n for n, k in returns.items() if k is not None],
                  'angles': rows, 'controls': controls}
    res['RC5']['holds'] = not res['RC5']['locked'] and not res['RC5']['returned_within_720'] and all(
        r['norm_odd'] and r['real_nonzero'] for r in rows)
    res['RC5']['valid'] = all(c['locks'] and c['returns'] for c in controls.values())

    # RC6 - the 89 certificate angles modulo the 30-degree tooth against uniform.
    mods = [rotation_deg(q) % 30.0 for _, q in books]
    d = ks_uniform(mods, 30.0)
    p = ks_monte_carlo(d, len(mods), SEED_RC6)
    near = [i * 1.5 / len(mods) for i in range(len(mods))]
    d_ctrl = ks_uniform(near, 30.0)
    p_ctrl = ks_monte_carlo(d_ctrl, len(near), SEED_RC6_CONTROL)
    shear = [min(m, 30.0 - m) for m in mods]
    res['RC6'] = {'n': len(mods), 'D': round(d, 6), 'p': round(p, 6), 'draws': MC_DRAWS, 'seed': SEED_RC6,
                  'mean_shear_deg': round(sum(shear) / len(shear), 4), 'uniform_mean_shear_deg': 7.5,
                  'control_near_teeth': {'D': round(d_ctrl, 6), 'p': round(p_ctrl, 6), 'seed': SEED_RC6_CONTROL},
                  'angle_range_deg': [round(min(rotation_deg(q) for _, q in books), 4),
                                      round(max(rotation_deg(q) for _, q in books), 4)]}
    res['RC6']['holds'] = p >= 0.05
    res['RC6']['valid'] = p_ctrl < 0.05

    # RC7 - where a verse address sits on the engine's clocks.
    ok8 = ok30 = ok720 = 0
    for r in refs:
        x, v = tiles[r][0], int(r.split('.')[2])
        ok8 += x % 8 == 0
        ok30 += x % 30 == 10 * (2 * v % 3)
        ok720 += x % 720 % 40 == 0
    ctrl = sum(1 for r in refs if address(BOOKNO[r.split('.')[0]], int(r.split('.')[1]), int(r.split('.')[2]),
                                          slots=199) % 8 == 0)
    words = [address(1, 1, 1, t) % 8 for t in range(8)]
    res['RC7'] = {'rotor_step_0': ok8, 'node_rule': ok30, 'frame_multiple_of_40': ok720, 'of': len(refs),
                  'control_199_slots_rotor_step_0': ctrl, 'word_tokens_0_to_7_rotor_steps': words}
    res['RC7']['holds'] = ok8 == ok30 == ok720 == len(refs)
    res['RC7']['valid'] = ctrl < len(refs)

    # RC8 - near-matches between the hand steps and the other systems' angles, and how often a random slot count
    # (the design constant behind the hand step) makes a match at least as close.
    targets = {'S5 turn': rotation_deg(Q.S5[0]), 'S7 turn': rotation_deg(Q.S7[0]), 'engine node': 12.0,
               'engine tooth': 30.0, 'rotor step (plane)': 45.0, 'rotor step (3D)': 90.0, 'rim bit': 5.625,
               'golden angle': 180.0 * (3 - math.sqrt(5))}

    def best(slots):
        out = None
        for p_ in MODULI:
            step = slots * 360.0 / p_ % 360.0
            for name, t in targets.items():
                g = circ_gap(step, t)
                if out is None or g < out[0]:
                    out = (g, p_, step, name, t)
        return out

    g, p_, step, name, t = best(SLOTS)
    others = [m for m in range(2, 1001) if best(m)[0] <= g]
    res['RC8'] = {'closest': {'hand': p_, 'hand_step_deg': round(step, 4), 'target': name,
                              'target_deg': round(t, 4), 'gap_deg': round(g, 4)},
                  'pairs_compared': len(MODULI) * len(targets),
                  'slot_counts_tried': 999, 'slot_counts_as_close': len(others),
                  'look_elsewhere_p': round(len(others) / 999, 4),
                  'depends_on_design_constant': True}
    res['RC8']['retired'] = True

    # RC9 - Ps 119 on the rotor: 176 verses = 22 stanzas of 8.
    n = PILOT['Ps.119']
    res['RC9'] = {'verses': n, 'stanzas': n // 8, 'remainder': n % 8,
                  'stanza_starts_on_step_1': all((v - 1) % 8 == 0 for v in range(1, n + 1, 8)),
                  'lam_1_verses': PILOT['Lam.1']}
    res['RC9']['holds'] = n % 8 == 0 and n // 8 == 22 and PILOT['Lam.1'] == 22

    # RC10 waits for full verse counts.
    res['RC10'] = {'status': 'deferred: needs chapter and verse counts for every book (phase 2)'}

    # RC11 - the cube's generator sets are the LPS normal forms for p = 5 and p = 7.
    res['RC11'] = {'S5_is_lps_5': sorted(Q.S5) == lps_set(5), 'S7_is_lps_7': sorted(Q.S7) == lps_set(7),
                   'lps_5_size': len(lps_set(5)), 'lps_7_size': len(lps_set(7)),
                   'ramanujan_mixing': "the cube's AC5 (PREREGISTRATION.md)"}
    res['RC11']['holds'] = res['RC11']['S5_is_lps_5'] and res['RC11']['S7_is_lps_7']

    # RC12 - the clock 1+i acts on the letters: conjugation by it maps S5 to S5 and S7 to S7, swaps the light and dark
    # tetrahedra of S7 at every step, and is the identity on both after 4 steps (360 degrees in space).
    def turn(q):
        v = Q.mul(Q.mul(one_i, q), Q.conj(one_i))
        return tuple(c // 2 for c in v)

    def cycles(gens):
        idx = {g: i for i, g in enumerate(gens)}
        perm = [idx.get(turn(g)) for g in gens]
        seen, out = set(), []
        for i in range(len(gens)):
            if i in seen or perm[i] is None:
                continue
            c, j = [], i
            while j not in seen:
                seen.add(j)
                c.append(j)
                j = perm[j]
            out.append(c)
        return perm, out

    p5, c5 = cycles(Q.S5)
    p7, c7 = cycles(Q.S7)
    light = {i for i, g in enumerate(Q.S7) if g[1] * g[2] * g[3] == 1}
    swaps = all((i in light) != (p7[i] in light) for i in range(8)) if None not in p7 else False
    four = [Q.S5, Q.S7]
    back = all(turn(turn(turn(turn(g)))) == g for gens in four for g in gens)
    ctrl = [idx for idx, g in enumerate(Q.S5) if Q.mul(Q.mul((1, 2, 0, 0), g), Q.conj((1, 2, 0, 0)))[0] % 5 == 0
            and tuple(c // 5 for c in Q.mul(Q.mul((1, 2, 0, 0), g), Q.conj((1, 2, 0, 0)))) in Q.S5]
    res['RC12'] = {'S5_cycles': [[f'S5.{i}' for i in c] for c in c5], 'S7_cycles': [[f'S7.{i + 1}' for i in c] for c in c7],
                   'S5_closed': None not in p5, 'S7_closed': None not in p7,
                   'light_sectors': sorted(i + 1 for i in light), 'swaps_light_and_dark': swaps,
                   'identity_after_4': back, 'control_1_plus_2i_keeps_S5': len(ctrl)}
    res['RC12']['holds'] = res['RC12']['S5_closed'] and res['RC12']['S7_closed'] and swaps and back
    res['RC12']['valid'] = len(ctrl) < len(Q.S5)

    # RC13 - the Kind-aware reader: read under BIBLE_VERSE_ADDRESS, every pilot tile gives back its own address.
    back = 0
    for r in refs:
        b, c, v = r.split('.')
        t = VR.read(tiles[r][1], 'BIBLE_VERSE_ADDRESS')
        back += (t['form'], t['book'], t['chapter'], t['verse'], t['token'], t['x']) == (
            5, BOOKNO[b], int(c), int(v), 0, tiles[r][0])
    try:
        VR.read(tiles['Gen.1.1'][1])
        refuses = False
    except ValueError:
        refuses = True
    ctrl = sum(1 for r in refs if VR.read(tiles[r][1], 'EINSTEIN1_TILES')['crt'] == tiles[r][0])
    enc = sum(1 for r in refs if VR.encode(BOOKNO[r.split('.')[0]], int(r.split('.')[1]), int(r.split('.')[2]),
                                           **({'witness': 5, 'scheme': 0, 'lang': 2} if BOOKNO[r.split('.')[0]] >= 40
                                              else {'lang': 1 if r == 'Jer.10.11' else 0})) == tiles[r][1])
    g = VR.read(tiles['Gen.1.1'][1], 'BIBLE_VERSE_ADDRESS')
    res['RC13'] = {'gives_back_address': back, 'of': len(refs), 'refuses_undeclared_kind': refuses,
                   'reader_encode_matches_atlas_tile': enc,
                   'control_einstein1_gives_back_X': ctrl,
                   'example': {'ref': 'Gen 1:1', 'tile': f'0x{tiles["Gen.1.1"][1]:016x}',
                               'reads': {k: g[k] for k in ('form', 'locus', 'lang', 'witness', 'scheme', 'residues',
                                                           'x', 'book', 'chapter', 'verse', 'token')}}}
    res['RC13']['holds'] = back == len(refs) and refuses and enc == len(refs)
    res['RC13']['valid'] = ctrl < len(refs)

    # RC14 - the validator, and what S.P.I.R.E.'s parity bit adds against single-bit flips.
    honest = sum(1 for r in refs if not VR.validate(tiles[r][1]))
    flips = caught = caught_p = 0
    missed_by_field = {}
    fields = ((63, 60, 'form'), (59, 56, 'reserved 56-59'), (55, 53, 'locus'), (52, 52, 'sigma'),
              (51, 50, 'language'), (49, 48, 'flags'), (47, 44, 'reserved 44-47'), (43, 40, 'scheme'),
              (39, 36, 'witness'), (35, 32, 'scale'), (31, 30, 'core 30-31'), (29, 0, 'residues'))
    for r in refs:
        w, wp = tiles[r][1], VR.with_parity(tiles[r][1])
        for k in range(64):
            flips += 1
            if VR.validate(w ^ (1 << k)):
                caught += 1
            else:
                name = next(n for hi, lo, n in fields if lo <= k <= hi)
                missed_by_field[name] = missed_by_field.get(name, 0) + 1
            caught_p += bool(VR.validate(wp ^ (1 << k), parity_bit=True))
    honest_p = sum(1 for r in refs if not VR.validate(VR.with_parity(tiles[r][1]), parity_bit=True))
    # The control as registered: parity alone must miss some two-bit flips inside the core. (The first run checked them
    # with the whole validator instead, which caught all of them; both counts are kept, see PLAN.md, amendments.)
    two = missed2 = missed2_full = 0
    for r in refs:
        wp = VR.with_parity(tiles[r][1])
        for k in range(0, 30, 3):
            two += 1
            bad = wp ^ (1 << k) ^ (1 << (k + 1))
            missed2 += VR.parity(bad) == VR.bits(bad, 59, 59)
            missed2_full += not VR.validate(bad, parity_bit=True)
    spire_rejects = sum(1 for r in refs if VR.parity(tiles[r][1]) != VR.bits(tiles[r][1], 59, 59))
    res['RC14'] = {'honest_accepted': honest, 'of': len(refs), 'single_flips': flips,
                   'caught_without_parity': caught, 'missed_without_parity_by_field': missed_by_field,
                   'honest_accepted_with_parity': honest_p, 'caught_with_parity': caught_p,
                   'control_two_bit_flips_in_core': two, 'control_two_bit_flips_missed_by_parity_alone': missed2,
                   'two_bit_flips_missed_by_the_whole_validator': missed2_full,
                   'todays_tiles_a_spire_node_rejects_on_parity': spire_rejects}
    res['RC14']['holds'] = honest == honest_p == len(refs) and caught_p == flips
    res['RC14']['valid'] = missed2 > 0

    # RC15 - a verse on the S.P.I.R.E. pump clock: sector boundaries and crystallization windows.
    w = PUMP_FRAMES // PUMP_SECTORS
    sect = node0 = cryst = 0
    cryst_refs = []
    for r in refs:
        b, c, v = r.split('.')
        x, v = tiles[r][0], int(v)
        m = (BOOKNO[b] * 152 + int(c)) * 177 + v
        on_sector = x % PUMP_FRAMES % w == 0
        sect += on_sector == (v % 3 == 0)
        node0 += on_sector == (x % 30 == 0)
        in_window = x % PUMP_FRAMES in (0, PUMP_FRAMES // 2)
        cryst += in_window == (m % 9 == 0)
        if in_window:
            cryst_refs.append(r)
    on = sum(1 for r in refs if tiles[r][0] % PUMP_FRAMES % w == 0)
    ctrl = sum(1 for r in refs if (address(BOOKNO[r.split('.')[0]], int(r.split('.')[1]), int(r.split('.')[2]),
                                           slots=199) % PUMP_FRAMES % w == 0) == (int(r.split('.')[2]) % 3 == 0))
    res['RC15'] = {'sector_rule': sect, 'same_verses_as_node_0': node0, 'window_rule': cryst, 'of': len(refs),
                   'on_a_sector_boundary': on, 'in_a_crystallization_window': len(cryst_refs),
                   'first_in_window': cryst_refs[:6], 'control_199_slots_sector_rule': ctrl}
    res['RC15']['holds'] = sect == node0 == cryst == len(refs)
    res['RC15']['valid'] = ctrl < len(refs)

    # RC16 - every certificate is an exact chain weave; the mirror chain is conj(gamma); order matters.
    peeled = mirror = differs = 0
    lengths = []
    for _, gm in books:
        l5, rem = Q.peel(gm, Q.S5, 5)
        l7, unit = Q.peel(rem, Q.S7, 7)
        word = [Q.S5[s] for s in l5] + [Q.S7[s] for s in l7]
        fwd = mir = rev = Q.ONE
        for q in word:
            fwd = Q.mul(fwd, q)
        for q in reversed(word):
            mir = Q.mul(mir, Q.conj(q))
            rev = Q.mul(rev, q)
        peeled += Q.mul(fwd, unit) == gm and Q.norm(unit) == 1
        mirror += mir == Q.conj(fwd)
        differs += rev != fwd
        lengths.append(len(word))
    rep = [Q.S7[0]] * 5
    f = r_ = Q.ONE
    for q in rep:
        f = Q.mul(f, q)
    for q in reversed(rep):
        r_ = Q.mul(r_, q)
    res['RC16'] = {'peeled_back_exactly': peeled, 'mirror_is_conjugate': mirror, 'reversed_differs': differs,
                   'of': len(books), 'word_lengths': {'min': min(lengths), 'max': max(lengths)},
                   'control_repeated_letter_reversed_differs': r_ != f}
    res['RC16']['holds'] = peeled == mirror == differs == len(books)
    res['RC16']['valid'] = r_ == f

    # The atlas page must carry the same pilot table as this script.
    m = re.search(r'const VC=(\{[^}]*\});', atlas)
    res['inputs']['atlas_pilot_matches'] = m is not None and json.loads(m.group(1).replace("'", '"')) == PILOT
    return res


def render(res):
    return json.dumps(res, indent=1, ensure_ascii=False) + '\n'


def render_js(res):
    body = json.dumps(res, ensure_ascii=False, separators=(',', ':'))
    return ('// Generated by scripture/rotations/rotations.py from its own run (results.json). Do not edit.\n'
            "(function (d) { if (typeof module !== 'undefined' && module.exports) module.exports = d; "
            'else window.ROTATIONS = d; })(' + body + ');\n')


def main(argv):
    res = run()
    outputs = ((OUT, render(res)), (DATA, render_js(res)))
    if '--write' in argv:
        for path, text in outputs:
            with open(path, 'w', encoding='utf-8', newline='\n') as f:
                f.write(text)
    elif '--check' in argv:
        for path, text in outputs:
            with open(path, encoding='utf-8') as f:
                if f.read() != text:
                    print(f'{os.path.basename(path)} is stale: run rotations.py --write')
                    return 1
    summary = {k: v.get('holds', v.get('status')) for k, v in res.items() if k.startswith('RC')}
    print(json.dumps(summary))
    print('atlas pilot table matches:', res['inputs']['atlas_pilot_matches'])
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
