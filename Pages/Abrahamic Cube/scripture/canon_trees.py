"""Proposal S1 (../scripture/PROPOSAL.md): the books of the Bible on the Abrahamic Cube's two trees.

    python3 -B -I "Pages/Abrahamic Cube/scripture/canon_trees.py"           print the placements
    python3 -B -I "Pages/Abrahamic Cube/scripture/canon_trees.py" --write   rewrite results/placements.json and .md
    python3 -B -I "Pages/Abrahamic Cube/scripture/canon_trees.py" --check   fail if the committed results are stale

T_first ("the named divisions") hangs every book under the divisions an ancient list names:
  the Old Testament in the order of the Leningrad Codex (Cairo, 1008/1009 CE; Torah, Nevi'im, Ketuvim), with the books
  outside the Hebrew 24 under one extra node; the New Testament in the order of Athanasius' 39th Festal Letter (367 CE).
T_last ("the codex sequence") hangs every book in the physical order of a fourth-century Greek codex, with no division
  headings the codex does not have: the Old Testament of Codex Vaticanus (B, c. 300-350 CE) and the New Testament of
  Codex Sinaiticus (aleph, c. 330-360 CE).

Children are ordered by their position in that witness. Words follow the registered rules unchanged:
  w5 is the L3 rule (lexicon.address.child_word) on T_first, w7 the sector rule (acref.trees.child_word7) on T_last,
  the root (the Bible) at [0] in both. Every node present in both trees gets the certificate gamma57 (acref.certs).
This is a definition, not a claim: nothing here is decided under PREREGISTRATION.md. The script only checks that the
construction is well formed (unique words, both peels return both words, gamma57 = gamma75, injective).
"""
import hashlib
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SECTION = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(SECTION, 'reference'))
import acref  # noqa: E402

acref.paths()
from lexicon.address import child_word  # noqa: E402

from acref import certs, trees  # noqa: E402
from acref import quat as Q  # noqa: E402

OUT = os.path.join(HERE, 'results')

# ------------------------------------------------------------------ the books: id, name, composition (Helix A metadata)
# Composition dates are conventional critical ranges for the book's final form. They are metadata only: no placement
# depends on them. '*' marks a range that is widely contested (see PROPOSAL.md, assumption H9).
BOOKS = {
    'Gen': ('Genesis', 'final form c. 6th-5th c. BCE*'),
    'Exod': ('Exodus', 'final form c. 6th-5th c. BCE*'),
    'Lev': ('Leviticus', 'final form c. 6th-5th c. BCE*'),
    'Num': ('Numbers', 'final form c. 6th-5th c. BCE*'),
    'Deut': ('Deuteronomy', 'core late 7th c.; final form 6th-5th c. BCE*'),
    'Josh': ('Joshua', 'late 7th-6th c. BCE*'),
    'Judg': ('Judges', 'late 7th-6th c. BCE*'),
    'Ruth': ('Ruth', '6th-4th c. BCE*'),
    '1Sam': ('1 Samuel / 1 Kingdoms', 'late 7th-6th c. BCE*'),
    '2Sam': ('2 Samuel / 2 Kingdoms', 'late 7th-6th c. BCE*'),
    '1Kgs': ('1 Kings / 3 Kingdoms', 'mid 6th c. BCE*'),
    '2Kgs': ('2 Kings / 4 Kingdoms', 'mid 6th c. BCE*'),
    '1Chr': ('1 Chronicles / 1 Paralipomena', 'c. 4th c. BCE'),
    '2Chr': ('2 Chronicles / 2 Paralipomena', 'c. 4th c. BCE'),
    'EzraNeh': ('Ezra-Nehemiah / 2 Esdras', 'c. 4th c. BCE'),
    'Ezra': ('Ezra', 'c. 4th c. BCE'),
    'Neh': ('Nehemiah', 'c. 4th c. BCE'),
    'Esth': ('Esther', '4th-3rd c. BCE; Greek additions 2nd-1st c. BCE'),
    'Job': ('Job', '6th-4th c. BCE*'),
    'Ps': ('Psalms', 'poems monarchic to post-exilic; collection fixed by c. 2nd c. BCE*'),
    'Prov': ('Proverbs', 'older collections; compiled c. 5th-4th c. BCE*'),
    'Eccl': ('Ecclesiastes', 'c. 3rd c. BCE'),
    'Song': ('Song of Songs', '5th-3rd c. BCE*'),
    'Isa': ('Isaiah', '8th c. BCE core; chs. 40-66 6th-5th c. BCE'),
    'Jer': ('Jeremiah', 'late 7th-6th c. BCE; MT and LXX editions differ'),
    'Lam': ('Lamentations', 'soon after 587/586 BCE'),
    'Ezek': ('Ezekiel', '6th c. BCE'),
    'Dan': ('Daniel', 'final form c. 167-164 BCE; Greek additions 2nd-1st c. BCE'),
    'Twelve': ('The Twelve', 'collection fixed by c. 200 BCE (Sir 49:10)'),
    'Hos': ('Hosea', '8th c. BCE'),
    'Joel': ('Joel', 'c. 5th-4th c. BCE*'),
    'Amos': ('Amos', '8th c. BCE'),
    'Obad': ('Obadiah', '6th c. BCE'),
    'Jonah': ('Jonah', '5th-4th c. BCE*'),
    'Mic': ('Micah', '8th c. BCE core, later additions'),
    'Nah': ('Nahum', 'late 7th c. BCE'),
    'Hab': ('Habakkuk', 'late 7th c. BCE'),
    'Zeph': ('Zephaniah', '7th c. BCE'),
    'Hag': ('Haggai', '520 BCE'),
    'Zech': ('Zechariah', '520-518 BCE (chs. 1-8); chs. 9-14 later*'),
    'Mal': ('Malachi', '5th c. BCE'),
    '1Esd': ('1 Esdras', 'c. 2nd c. BCE'),
    'Wis': ('Wisdom of Solomon', '1st c. BCE-early 1st c. CE'),
    'Sir': ('Sirach', 'c. 180 BCE; Greek c. 132 BCE'),
    'Jdt': ('Judith', '2nd-1st c. BCE'),
    'Tob': ('Tobit', '3rd-2nd c. BCE'),
    'Bar': ('Baruch', '2nd-1st c. BCE*'),
    'EpJer': ('Letter of Jeremiah', '4th-2nd c. BCE (7Q2, c. 100 BCE)'),
    'Matt': ('Matthew', 'c. 80-90 CE*'),
    'Mark': ('Mark', 'c. 65-75 CE'),
    'Luke': ('Luke', 'c. 80-90 CE*'),
    'John': ('John', 'c. 90-110 CE'),
    'Acts': ('Acts', 'c. 80-90 CE*'),
    'Rom': ('Romans', 'c. 56-57 CE'),
    '1Cor': ('1 Corinthians', 'c. 53-55 CE'),
    '2Cor': ('2 Corinthians', 'c. 55-56 CE'),
    'Gal': ('Galatians', 'c. 48-55 CE*'),
    'Eph': ('Ephesians', 'c. 60 CE or 80-90 CE*'),
    'Phil': ('Philippians', 'c. 54-62 CE'),
    'Col': ('Colossians', 'c. 60-80 CE*'),
    '1Thess': ('1 Thessalonians', 'c. 50-51 CE'),
    '2Thess': ('2 Thessalonians', 'c. 51 CE or 80-100 CE*'),
    'Heb': ('Hebrews', 'c. 60-95 CE*'),
    '1Tim': ('1 Timothy', 'c. 60s CE or 90-130 CE*'),
    '2Tim': ('2 Timothy', 'c. 60s CE or 90-130 CE*'),
    'Titus': ('Titus', 'c. 60s CE or 90-130 CE*'),
    'Phlm': ('Philemon', 'c. 54-62 CE'),
    'Jas': ('James', 'c. 50-100 CE*'),
    '1Pet': ('1 Peter', 'c. 70-100 CE*'),
    '2Pet': ('2 Peter', 'c. 100-150 CE*'),
    '1John': ('1 John', 'c. 90-110 CE'),
    '2John': ('2 John', 'c. 90-110 CE'),
    '3John': ('3 John', 'c. 90-110 CE'),
    'Jude': ('Jude', 'c. 70-120 CE*'),
    'Rev': ('Revelation', 'c. 90-96 CE'),
}
NODES = {
    'Bible': 'The Bible (root)', 'OT': 'Old Testament', 'NT': 'New Testament',
    'Torah': 'Torah', 'Neviim': "Nevi'im", 'Ketuvim': 'Ketuvim', 'Outside': 'Outside the 24',
    'Sam': 'Samuel', 'Kgs': 'Kings', 'Chr': 'Chronicles',
    'Gospels': 'Gospels', 'Catholic': 'Catholic Epistles', 'Paul': 'Epistles of Paul',
}

TWELVE_MT = ['Hos', 'Joel', 'Amos', 'Obad', 'Jonah', 'Mic', 'Nah', 'Hab', 'Zeph', 'Hag', 'Zech', 'Mal']
TWELVE_LXX = ['Hos', 'Amos', 'Mic', 'Joel', 'Obad', 'Jonah', 'Nah', 'Hab', 'Zeph', 'Hag', 'Zech', 'Mal']
CATHOLIC = ['Jas', '1Pet', '2Pet', '1John', '2John', '3John', 'Jude']
PAUL = ['Rom', '1Cor', '2Cor', 'Gal', 'Eph', 'Phil', 'Col', '1Thess', '2Thess', 'Heb', '1Tim', '2Tim', 'Titus', 'Phlm']
GOSPELS = ['Matt', 'Mark', 'Luke', 'John']

# T_first: the named divisions (Leningrad Codex; Athanasius, Ep. fest. 39)
T_FIRST = {
    'Bible': ['OT', 'NT'],
    'OT': ['Torah', 'Neviim', 'Ketuvim', 'Outside'],
    'Torah': ['Gen', 'Exod', 'Lev', 'Num', 'Deut'],
    'Neviim': ['Josh', 'Judg', 'Sam', 'Kgs', 'Isa', 'Jer', 'Ezek', 'Twelve'],
    'Sam': ['1Sam', '2Sam'],
    'Kgs': ['1Kgs', '2Kgs'],
    'Twelve': TWELVE_MT,
    'Ketuvim': ['Chr', 'Ps', 'Job', 'Prov', 'Ruth', 'Song', 'Eccl', 'Lam', 'Esth', 'Dan', 'EzraNeh'],
    'Chr': ['1Chr', '2Chr'],
    'EzraNeh': ['Ezra', 'Neh'],
    'Outside': ['1Esd', 'Wis', 'Sir', 'Jdt', 'Tob', 'Bar', 'EpJer'],   # no Hebrew order exists: Vaticanus order (H5)
    'NT': ['Gospels', 'Acts', 'Catholic', 'Paul', 'Rev'],
    'Gospels': GOSPELS,
    'Catholic': CATHOLIC,
    'Paul': PAUL,
}
# T_last: the codex sequence (Codex Vaticanus OT; Codex Sinaiticus NT)
T_LAST = {
    'Bible': ['OT', 'NT'],
    'OT': ['Gen', 'Exod', 'Lev', 'Num', 'Deut', 'Josh', 'Judg', 'Ruth', '1Sam', '2Sam', '1Kgs', '2Kgs', '1Chr', '2Chr',
           '1Esd', 'EzraNeh', 'Ps', 'Prov', 'Eccl', 'Song', 'Job', 'Wis', 'Sir', 'Esth', 'Jdt', 'Tob', 'Twelve',
           'Isa', 'Jer', 'Bar', 'Lam', 'EpJer', 'Ezek', 'Dan'],
    'EzraNeh': ['Ezra', 'Neh'],
    'Twelve': TWELVE_LXX,
    'NT': GOSPELS + PAUL + ['Acts'] + CATHOLIC + ['Rev'],
}


def walk(tree, rule):
    """{node: word} with the root at [0]; rule(parent_word, k, c) gives child k's word."""
    out, stack = {}, [('Bible', (0,))]
    while stack:
        n, w = stack.pop()
        if n in out:
            raise ValueError(f'{n} reached twice')
        out[n] = w
        kids = tree.get(n, ())
        for k, c in enumerate(kids):
            stack.append((c, rule(w, k, len(kids))))
    return out


def parents(tree):
    return {c: p for p, kids in tree.items() for c in kids}


def label(n):
    return BOOKS[n][0] if n in BOOKS else NODES[n]


def build():
    w5 = walk(T_FIRST, child_word)
    w7 = walk(T_LAST, trees.child_word7)
    for words in (w5, w7):
        trees.table(words)                                   # raises on a collision
    pf, pl = parents(T_FIRST), parents(T_LAST)
    both = [n for n in w5 if n in w7]
    rows, gammas = [], {}
    for n in sorted(both, key=lambda n: (len(w7[n]), w7[n])):
        g = certs.gamma57(w5[n], w7[n])
        if certs.gamma75(w5[n], w7[n]) != g:
            raise AssertionError(f'{n}: gamma57 != gamma75')
        if certs.decode(g) != (w5[n], w7[n]):
            raise AssertionError(f'{n}: the peels do not return both words')
        if Q.norm(g) != 5 ** len(w5[n]) * 7 ** len(w7[n]) or Q.content(g) != 1:
            raise AssertionError(f'{n}: not primitive of norm 5^|w5| 7^|w7|')
        if g in gammas:
            raise AssertionError(f'{n} and {gammas[g]} share a certificate')
        gammas[g] = n
        rows.append({
            'id': n, 'name': label(n), 'composition': BOOKS[n][1] if n in BOOKS else None,
            'first_parent': pf.get(n), 'last_parent': pl.get(n),
            'first_index': T_FIRST[pf[n]].index(n) if n in pf else None,
            'last_index': T_LAST[pl[n]].index(n) if n in pl else None,
            'w5': trees.word_str(w5[n]), 'w7': trees.word_str(w7[n]),
            'sector_path': '-'.join(str(s + 1) for s in w7[n]),
            'gamma': list(g), 'gamma_bits': max(abs(v) for v in g).bit_length() + 1,
        })
    only = {'first': sorted(n for n in w5 if n not in w7), 'last': sorted(n for n in w7 if n not in w5)}
    single = [{'id': n, 'name': label(n), 'tree': t, 'word': trees.word_str((w5 if t == 'first' else w7)[n])}
              for t in ('first', 'last') for n in only[t]]
    canon_text = ''.join(f"{r['id']} {r['w5']} {r['w7']} {' '.join(map(str, r['gamma']))}\n" for r in rows)
    return {
        'definition': 'S1 (scripture/PROPOSAL.md): T_first = Leningrad Codex + Athanasius Ep. fest. 39; '
                      'T_last = Codex Vaticanus OT + Codex Sinaiticus NT; L3 rule on T_first, sector rule on T_last',
        'nodes_in_both': len(rows), 'books_in_both': sum(1 for r in rows if r['id'] in BOOKS and r['id'] != 'Twelve'
                                                          and r['id'] != 'EzraNeh'),
        'certificates_sha256': hashlib.sha256(canon_text.encode()).hexdigest(),
        'max_w5': max(len(r['w5']) for r in rows), 'max_w7': max(len(r['w7']) for r in rows),
        'max_gamma_bits': max(r['gamma_bits'] for r in rows),
        'placements': rows, 'single_tree_nodes': single,
    }


def markdown(res):
    lines = ['| Id | Book or node | T_first parent (index) | T_last parent (index) | w5 | w7 | Cube sectors | '
             'Certificate γ | Composition (metadata) |',
             '| --- | --- | --- | --- | --- | --- | --- | --- | --- |']
    for r in res['placements']:
        fp = f"{r['first_parent']} ({r['first_index']})" if r['first_parent'] else 'root'
        lp = f"{r['last_parent']} ({r['last_index']})" if r['last_parent'] else 'root'
        g = ', '.join(map(str, r['gamma']))
        lines.append(f"| {r['id']} | {r['name']} | {fp} | {lp} | `{r['w5']}` | `{r['w7']}` | {r['sector_path']} | "
                     f"({g}) | {r['composition'] or ''} |")
    lines += ['', '| Node | Tree | Word |', '| --- | --- | --- |']
    lines += [f"| {s['name']} | T_{s['tree']} | `{s['word']}` |" for s in res['single_tree_nodes']]
    return '\n'.join(lines) + '\n'


def main(argv):
    res = build()
    js = json.dumps(res, indent=1, ensure_ascii=False) + '\n'
    md = markdown(res)
    pj, pm = os.path.join(OUT, 'placements.json'), os.path.join(OUT, 'placements.md')
    if '--write' in argv:
        os.makedirs(OUT, exist_ok=True)
        with open(pj, 'w') as f:
            f.write(js)
        with open(pm, 'w') as f:
            f.write(md)
    elif '--check' in argv:
        for p, text in ((pj, js), (pm, md)):
            with open(p) as f:
                if f.read() != text:
                    sys.exit(f'stale: {p} (run with --write)')
    print(f"{res['nodes_in_both']} nodes in both trees, {res['books_in_both']} books; "
          f"|w5| <= {res['max_w5']}, |w7| <= {res['max_w7']}, coordinates <= {res['max_gamma_bits']} bits signed; "
          f"certificates {res['certificates_sha256'][:16]}")


if __name__ == '__main__':
    main(sys.argv[1:])
