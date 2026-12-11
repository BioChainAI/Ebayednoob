"""The Septuagint by the numbers: where 623,693 words become 472,645 or 405,197, and where 420,000 sits.

    python3 -B -I lxx_profiles.py --source DIR     count from a local copy of eliranwong/LXX-Rahlfs-1935, write results/
    python3 -B -I lxx_profiles.py --check          check results/ is consistent and assets/lxx-data.js current
    python3 -B -I lxx_profiles.py                  rewrite assets/lxx-data.js from results/lxx_counts.json

The source is Eliran Wong's word list of Rahlfs' Septuaginta (1935), from the CCAT morphological text, pinned at
commit SOURCE_COMMIT. It is CC BY-NC-SA 4.0 and its README asks readers to accept the CCAT user declaration, so no
Greek text is copied here: results/lxx_counts.json holds only counts per book and the references of the verses that
have no Hebrew verse number. Every count below is a count of tokens in that word list (one line per word; 623,693).

Profiles are sets of switches over those counts, defined in PROFILES and evaluated the same way by assets/lxx.js.
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
COUNTS = os.path.join(HERE, 'results', 'lxx_counts.json')
DATA = os.path.join(HERE, 'assets', 'lxx-data.js')
SOURCE_REPO = 'https://github.com/eliranwong/LXX-Rahlfs-1935'
SOURCE_COMMIT = '21f5a75ca4369dc88f355f07716db901c05755f4'
TOTAL = 623693

# book id in the source -> (name, group, slot). group: 'hebrew' = a book of the Hebrew Bible, 'deutero' = outside it.
# slot names the book a text belongs to when Rahlfs prints two Greek texts of it (or extra passages).
BOOKS = [
    ('Gen', 'Genesis', 'hebrew', None), ('Exod', 'Exodus', 'hebrew', None), ('Lev', 'Leviticus', 'hebrew', None),
    ('Num', 'Numbers', 'hebrew', None), ('Deut', 'Deuteronomy', 'hebrew', None),
    ('JoshB', 'Joshua (B text)', 'hebrew', 'Joshua'), ('JoshA', 'Joshua (A text of 15:21-62 and 18:21-19:45)', 'hebrew', 'Joshua+'),
    ('JudgA', 'Judges (A text)', 'hebrew', 'Judges'), ('JudgB', 'Judges (B text)', 'hebrew', 'Judges'),
    ('Ruth', 'Ruth', 'hebrew', None), ('1Sam/K', '1 Kingdoms (1 Samuel)', 'hebrew', None),
    ('2Sam/K', '2 Kingdoms (2 Samuel)', 'hebrew', None), ('1/3Kgs', '3 Kingdoms (1 Kings)', 'hebrew', None),
    ('2/4Kgs', '4 Kingdoms (2 Kings)', 'hebrew', None), ('1Chr', '1 Chronicles', 'hebrew', None),
    ('2Chr', '2 Chronicles', 'hebrew', None), ('1Esdr', '1 Esdras', 'deutero', None),
    ('2Esdr', '2 Esdras (Ezra-Nehemiah)', 'hebrew', None), ('Esth', 'Esther', 'hebrew', None),
    ('Jdt', 'Judith', 'deutero', None), ('TobBA', 'Tobit (BA text)', 'deutero', 'Tobit'),
    ('TobS', 'Tobit (S text)', 'deutero', 'Tobit'), ('1Mac', '1 Maccabees', 'deutero', None),
    ('2Mac', '2 Maccabees', 'deutero', None), ('3Mac', '3 Maccabees', 'deutero', None),
    ('4Mac', '4 Maccabees', 'deutero', None), ('Ps', 'Psalms 1-150', 'hebrew', None),
    ('Ps151', 'Psalm 151', 'deutero', None), ('Od', 'Odes', 'deutero', None), ('Prov', 'Proverbs', 'hebrew', None),
    ('Qoh', 'Ecclesiastes', 'hebrew', None), ('Cant', 'Song of Songs', 'hebrew', None), ('Job', 'Job', 'hebrew', None),
    ('Wis', 'Wisdom of Solomon', 'deutero', None), ('Sir', 'Sirach', 'deutero', None),
    ('PsSol', 'Psalms of Solomon', 'deutero', None), ('Hos', 'Hosea', 'hebrew', None), ('Mic', 'Micah', 'hebrew', None),
    ('Amos', 'Amos', 'hebrew', None), ('Joel', 'Joel', 'hebrew', None), ('Jonah', 'Jonah', 'hebrew', None),
    ('Obad', 'Obadiah', 'hebrew', None), ('Nah', 'Nahum', 'hebrew', None), ('Hab', 'Habakkuk', 'hebrew', None),
    ('Zeph', 'Zephaniah', 'hebrew', None), ('Hag', 'Haggai', 'hebrew', None), ('Zech', 'Zechariah', 'hebrew', None),
    ('Mal', 'Malachi', 'hebrew', None), ('Isa', 'Isaiah', 'hebrew', None), ('Jer', 'Jeremiah', 'hebrew', None),
    ('Bar', 'Baruch', 'deutero', None), ('EpJer', 'Letter of Jeremiah', 'deutero', None),
    ('Lam', 'Lamentations', 'hebrew', None), ('Ezek', 'Ezekiel', 'hebrew', None),
    ('Bel', 'Bel and the Dragon (Old Greek)', 'deutero', 'Bel'), ('BelTh', 'Bel and the Dragon (Theodotion)', 'deutero', 'Bel'),
    ('Dan', 'Daniel (Old Greek)', 'hebrew', 'Daniel'), ('DanTh', 'Daniel (Theodotion)', 'hebrew', 'Daniel'),
    ('Sus', 'Susanna (Old Greek)', 'deutero', 'Susanna'), ('SusTh', 'Susanna (Theodotion)', 'deutero', 'Susanna'),
]

# Which Greek text stands for a book printed twice. 'alexandrinus' follows Codex Alexandrinus, S1's Old Testament
# witness (Judges A, Theodotion's Daniel, Bel and Susanna); Tobit takes BA, the text Alexandrinus and Vaticanus share.
TEXTS = {
    'alexandrinus': {'Judges': 'JudgA', 'Tobit': 'TobBA', 'Daniel': 'DanTh', 'Bel': 'BelTh', 'Susanna': 'SusTh'},
    'old-greek': {'Judges': 'JudgB', 'Tobit': 'TobS', 'Daniel': 'Dan', 'Bel': 'Bel', 'Susanna': 'Sus'},
}

# A profile: which text of each doubled book, whether every text is kept, whether Joshua's A passages are kept, which
# groups of books, whether verses with no Hebrew verse number are kept, and whether the article is counted.
PROFILES = [
    {'id': 'full', 'name': 'Rahlfs, everything printed', 'texts': 'alexandrinus', 'both_texts': True, 'joshua_a': True,
     'groups': ['hebrew', 'deutero'], 'pluses': True, 'article': True,
     'note': 'Every token of the edition: both Greek texts where Rahlfs prints two, every book, every verse.'},
    {'id': 'one-text', 'name': 'One text per book', 'texts': 'alexandrinus', 'both_texts': False, 'joshua_a': False,
     'groups': ['hebrew', 'deutero'], 'pluses': True, 'article': True,
     'note': 'A reader\'s Septuagint: the full Greek Old Testament, each book once.'},
    {'id': 'hebrew-aligned', 'name': 'Hebrew-aligned', 'texts': 'alexandrinus', 'both_texts': False, 'joshua_a': False,
     'groups': ['hebrew'], 'pluses': False, 'article': True,
     'note': 'Only the books of the Hebrew Bible, one text each, without the verses that have no Hebrew verse number.'},
    {'id': 'lxx-420', 'name': 'LXX-420: Hebrew-aligned, article not counted', 'texts': 'alexandrinus',
     'both_texts': False, 'joshua_a': False, 'groups': ['hebrew'], 'pluses': False, 'article': False,
     'note': 'As Hebrew-aligned, counting words the way Hebrew does for the article: Hebrew writes it as a prefix '
             '(ha-), Greek as its own word. The largest of these profiles that fits a 420,000-word budget.'},
    {'id': 'torah', 'name': 'The Torah of Aristeas', 'texts': 'alexandrinus', 'both_texts': False, 'joshua_a': False,
     'groups': ['torah'], 'pluses': True, 'article': True,
     'note': 'The Letter of Aristeas says the 72 translators rendered the Law: Genesis to Deuteronomy.'},
]
TORAH = {'Gen', 'Exod', 'Lev', 'Num', 'Deut'}
BUDGET = 420000


def is_plus(book, verse):
    """A verse with no Hebrew verse number: a letter after the number (3 Kgdms 2:35a), an unnumbered heading
    (the prologue of Lamentations), or Theodotion's Daniel 3:24-90 (the Prayer of Azariah and the Song of the Three)."""
    if book == 'DanTh' and verse.startswith('3:'):
        return 24 <= int(re.match(r'3:(\d+)', verse).group(1)) <= 90
    return verse == '' or bool(re.search(r'\d[a-z]', verse))


def count(src):
    rows = []
    with open(os.path.join(src, '01_wordlist_unicode', 'alignment_with_OSSP', 'E-verse.csv'), encoding='utf-8') as f:
        for line in f:
            start, _, label = line.rstrip('\n').split('\t')
            book, verse = re.match(r'(\S+)\s*(.*)$', label.strip('「」')).groups()
            rows.append((int(start), book, verse))
    rows.sort()
    with open(os.path.join(src, '03a_morphology_with_JTauber_patches', 'patched_623693.csv'), encoding='utf-8') as f:
        pos = [line.rstrip('\n').split('\t')[1] for line in f]
    assert len(pos) == TOTAL, len(pos)
    ids = [b[0] for b in BOOKS]
    out = {b: {'main': 0, 'main_article': 0, 'plus': 0, 'plus_article': 0, 'plus_verses': {}} for b in ids}
    for i, (start, book, verse) in enumerate(rows):
        end = rows[i + 1][0] if i + 1 < len(rows) else TOTAL + 1
        if book == 'Ps' and verse.startswith('151:'):
            book = 'Ps151'
        plus = is_plus(book, verse)
        c = out[book]
        for t in range(start, end):
            art = pos[t - 1].split('.')[0] == 'RA'
            c[('plus' if plus else 'main') + ('_article' if art else '')] += 1
        if plus:
            c['plus_verses'][verse or '(heading)'] = c['plus_verses'].get(verse or '(heading)', 0) + end - start
    books = []
    for bid, name, group, slot in BOOKS:
        c = out[bid]
        tot = c['main'] + c['main_article'] + c['plus'] + c['plus_article']
        books.append({'id': bid, 'name': name, 'group': group, 'slot': slot, 'torah': bid in TORAH, 'total': tot,
                      'article': c['main_article'] + c['plus_article'], 'plus': c['plus'] + c['plus_article'],
                      'plus_article': c['plus_article'],
                      'plus_verses': [[v, n] for v, n in c['plus_verses'].items()]})
    return {'source': {'repo': SOURCE_REPO, 'commit': SOURCE_COMMIT, 'edition': 'Rahlfs, Septuaginta (1935)',
                       'licence': 'CC BY-NC-SA 4.0; CCAT user declaration', 'tokens': TOTAL},
            'books': books}


def included(book, p):
    """Is this text in profile p?"""
    if p['groups'] == ['torah']:
        if not book['torah']:
            return False
    elif book['group'] not in p['groups']:
        return False
    slot = book['slot']
    if slot == 'Joshua+':
        return p['joshua_a']
    if slot in TEXTS['alexandrinus'] and not p['both_texts']:
        return TEXTS[p['texts']][slot] == book['id']
    return True


def evaluate(d, p):
    n = 0
    for b in d['books']:
        if not included(b, p):
            continue
        k = b['total']
        if not p['pluses']:
            k -= b['plus']
        if not p['article']:
            k -= b['article'] - (0 if p['pluses'] else b['plus_article'])
        n += k
    return n


def data_js(d):
    full = dict(d, profiles=[dict(p, words=evaluate(d, p)) for p in PROFILES], texts=TEXTS, budget=BUDGET)
    body = json.dumps(full, ensure_ascii=False, separators=(',', ':'))
    return ('// Generated by septuagint/lxx_profiles.py from results/lxx_counts.json. Do not edit.\n'
            "(function (d) { if (typeof module !== 'undefined' && module.exports) module.exports = d; "
            'else window.LXX_COUNTS = d; })(' + body + ');\n')


def check(d):
    errs = []
    if sum(b['total'] for b in d['books']) != TOTAL:
        errs.append('book totals do not add up to %d' % TOTAL)
    for b in d['books']:
        if sum(n for _, n in b['plus_verses']) != b['plus']:
            errs.append(b['id'] + ': plus verses do not add up')
        if not 0 <= b['plus_article'] <= min(b['plus'], b['article']):
            errs.append(b['id'] + ': article count out of range')
    words = {p['id']: evaluate(d, p) for p in PROFILES}
    if words['full'] != TOTAL:
        errs.append('profile full is not %d' % TOTAL)
    if not words['lxx-420'] <= BUDGET < words['hebrew-aligned']:
        errs.append('LXX-420 no longer the largest profile under the budget')
    return errs, words


def main(argv):
    if argv[:1] == ['--source']:
        d = count(argv[1])
        with open(COUNTS, 'w', encoding='utf-8') as f:
            json.dump(d, f, ensure_ascii=False, indent=1)
            f.write('\n')
        print('wrote', COUNTS)
    with open(COUNTS, encoding='utf-8') as f:
        d = json.load(f)
    errs, words = check(d)
    for e in errs:
        print('FAIL', e)
    want = data_js(d)
    if argv[:1] == ['--check']:
        have = open(DATA, encoding='utf-8').read() if os.path.exists(DATA) else ''
        if have != want:
            errs.append('assets/lxx-data.js is stale: run septuagint/lxx_profiles.py')
            print('FAIL', errs[-1])
        if not errs:
            print('counts add up to %d; profiles %s; assets/lxx-data.js current' %
                  (TOTAL, ', '.join('%s %d' % kv for kv in words.items())))
        return 1 if errs else 0
    with open(DATA, 'w', encoding='utf-8') as f:
        f.write(want)
    print('wrote', DATA, words)
    return 1 if errs else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
