"""A Kind-aware reader for 64-bit verse tiles, the reference that verse-reader.js mirrors.

    from verse_reader import read, validate, encode, with_parity, KINDS

D1 (BioChainAI/SHD-CCP, decisions/D1-form-id-position) put the Form ID at bits 60-63 and moved the verse key to Mode II
Address at Form 0x5. The Geometric Harmonics Calculator's engram kept its Form at bits 40-43 until 2026-12-27; D1's migration
names that layout as the profile EINSTEIN1_TILES, and the layout it writes now, with the Form at 60-63, as
EINSTEIN2_TILES. The same 64 bits read differently under the three layouts, and no layout can tell from the bits alone
which one wrote them, so this reader never guesses: every call names the Kind.

BIBLE_VERSE_ADDRESS is the provisional D1 layout the explorer and the Canon Atlas use:

    63-60 form = 0x5 | 59-56 reserved | 55-48 gate | 47-44 reserved | 43-40 scheme | 39-36 witness | 35-32 scale = 0
    31-30 = 0 | 29-20 X mod 881 | 19-10 X mod 883 | 9-0 X mod 887
    gate: 55-53 locus (6 verse, 5 token) | 52 sigma | 51-50 language | 49 versification divergence | 48 disputed
    X = ((book * 152 + chapter) * 177 + verse) * 200 + token

validate() is BIBLE-VERSE-1 section 7 (the decoding rules) moved onto those positions. with_parity() writes the
S.P.I.R.E. kernel's even parity (BioChain-AI protocol/shdccp_kernel.py: bit 59 over the other 63 bits) into the
reserved bit 59; validate(word, parity=True) then checks it. Whether BIBLE-VERSE-1 adopts that bit is an open decision.
"""

KINDS = ('BIBLE_VERSE_ADDRESS', 'EINSTEIN1_TILES', 'EINSTEIN2_TILES')
MODULI = (881, 883, 887)
PRODUCT = 881 * 883 * 887
X_MAX = ((127 * 152 + 151) * 177 + 176) * 200 + 199  # 688,742,399
WITNESSES = range(0, 12)                              # section 5.1
SCHEMES = set(range(0, 13)) | {15}                    # section 5.2; 13 and 14 reserved
ENGINE_WHEEL = (1, 7, 11, 13, 17, 19, 23, 29)
PARITY_BIT = 59


def bits(w, hi, lo):
    return (w >> lo) & ((1 << (hi - lo + 1)) - 1)


def garner(r, m=MODULI):
    m1, m2, m3 = m
    u2 = (r[1] - r[0]) * pow(m1, -1, m2) % m2
    u3 = ((r[2] - r[0]) * pow(m1, -1, m3) - u2) * pow(m2, -1, m3) % m3
    return r[0] + m1 * u2 + m1 * m2 * u3


def address(book, chapter, verse, token=0):
    return ((book * 152 + chapter) * 177 + verse) * 200 + token


def encode(book, chapter, verse, token=0, witness=1, scheme=5, lang=0, disputed=0, divergent=0):
    """A reference tile (sigma 0) under BIBLE_VERSE_ADDRESS."""
    x = address(book, chapter, verse, token)
    gate = (6 if token == 0 else 5) << 5 | lang << 2 | divergent << 1 | disputed
    core = (x % 881) << 20 | (x % 883) << 10 | (x % 887)
    return core | witness << 36 | scheme << 40 | gate << 48 | 0x5 << 60


def parity(w):
    """The S.P.I.R.E. kernel's parity: the parity of every bit but bit 59."""
    return bin(w & ~(1 << PARITY_BIT) & 0xFFFFFFFFFFFFFFFF).count('1') & 1


def with_parity(w):
    return (w & ~(1 << PARITY_BIT)) | parity(w) << PARITY_BIT


def read(w, kind=None):
    if kind not in KINDS:
        raise ValueError('declare the Kind: one of ' + ', '.join(KINDS))
    if kind == 'EINSTEIN1_TILES':
        return {'kind': kind, 'cycle_step': bits(w, 63, 61) + 1, 'wheel_unit': ENGINE_WHEEL[bits(w, 60, 58)],
                'locus': bits(w, 55, 53) % 5, 'form': bits(w, 43, 40), 'fib_scale': bits(w, 35, 32),
                'crt': (w & 0xFFFFFFFF) % PRODUCT}
    if kind == 'EINSTEIN2_TILES':
        return {'kind': kind, 'cycle_step': bits(w, 59, 57) + 1, 'wheel_unit': ENGINE_WHEEL[bits(w, 56, 54)],
                'locus': bits(w, 51, 49) % 5, 'form': bits(w, 63, 60), 'fib_scale': bits(w, 35, 32),
                'crt': (w & 0xFFFFFFFF) % PRODUCT}
    res = (bits(w, 29, 20), bits(w, 19, 10), bits(w, 9, 0))
    x = garner(res)
    token, y = x % 200, x // 200
    verse, z = y % 177, y // 177
    return {'kind': kind, 'form': bits(w, 63, 60), 'gate': bits(w, 55, 48), 'locus': bits(w, 55, 53),
            'sigma': bits(w, 52, 52), 'lang': bits(w, 51, 50), 'divergent': bits(w, 49, 49),
            'disputed': bits(w, 48, 48), 'scheme': bits(w, 43, 40), 'witness': bits(w, 39, 36),
            'scale': bits(w, 35, 32), 'residues': res, 'x': x, 'book': z // 152, 'chapter': z % 152,
            'verse': verse, 'token': token}


def validate(w, parity_bit=False):
    """The rules a BIBLE_VERSE_ADDRESS tile breaks (an empty list means it is accepted)."""
    bad = []
    if bits(w, 63, 60) != 0x5:
        bad.append('form is not 0x5')
    if bits(w, 58, 56) or (not parity_bit and bits(w, 59, 59)):
        bad.append('reserved bits 56-59 are not 0')
    if parity_bit and bits(w, 59, 59) != parity(w):
        bad.append('parity bit 59 is wrong')
    if bits(w, 47, 44):
        bad.append('reserved bits 44-47 are not 0')
    if bits(w, 35, 32):
        bad.append('scale is not 0')
    if bits(w, 31, 30):
        bad.append('core bits 30-31 are not 0')
    if bits(w, 39, 36) not in WITNESSES:
        bad.append('witness outside the registry')
    if bits(w, 43, 40) not in SCHEMES:
        bad.append('scheme outside the registry')
    res = (bits(w, 29, 20), bits(w, 19, 10), bits(w, 9, 0))
    if any(r >= m for r, m in zip(res, MODULI)):
        bad.append('a residue is not canonical')
        return bad
    t = read(w, 'BIBLE_VERSE_ADDRESS')
    if t['x'] > X_MAX or t['book'] == 0:
        bad.append('address outside the book range')
    if t['locus'] not in (5, 6) or (t['locus'] == 6) != (t['token'] == 0):
        bad.append('locus disagrees with the token')
    if t['sigma']:
        bad.append('a reference tile has sigma 1')
    return bad
