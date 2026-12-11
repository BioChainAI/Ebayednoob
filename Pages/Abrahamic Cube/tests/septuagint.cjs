// Two Septuagints (scripture/septuagint/index.html): the page counts exactly as lxx_profiles.py does.
//
//   node "Pages/Abrahamic Cube/tests/septuagint.cjs"
//
//   S1 assets/lxx-data.js carries results/lxx_counts.json unchanged;
//   S2 the books add up to the 623,693 tokens of the word list, and each book's plus verses to its plus count;
//   S3 the page's words() gives every profile the count lxx_profiles.py recorded;
//   S4 the change log's steps add up: each step's total is the previous total plus its delta, and the last is words();
//   S5 LXX-420 fits the 420,000 budget and Hebrew-aligned does not;
//   S6 switching a book off removes exactly that book's counted words.
'use strict';
const path = require('path');
const fs = require('fs');
const D = require('../scripture/septuagint/assets/lxx-data.js');
const L = require('../scripture/septuagint/assets/lxx.js');

let fails = 0;
const check = (id, ok, msg) => { console.log(`${ok ? 'pass' : 'FAIL'} ${id} ${msg}`); if (!ok) fails++; };

const json = JSON.parse(fs.readFileSync(path.join(__dirname, '../scripture/septuagint/results/lxx_counts.json'), 'utf8'));
check('S1', JSON.stringify(json.books) === JSON.stringify(D.books) && JSON.stringify(json.source) === JSON.stringify(D.source), 'assets/lxx-data.js carries results/lxx_counts.json');
const tot = D.books.reduce((n, b) => n + b.total, 0);
check('S2', tot === 623693 && D.books.every(b => b.plus_verses.reduce((n, v) => n + v[1], 0) === b.plus), `books add up to ${tot}; plus verses add up in every book`);
const st = p => ({ texts: p.texts, both_texts: p.both_texts, joshua_a: p.joshua_a, groups: p.groups, pluses: p.pluses, article: p.article, excluded: [] });
check('S3', D.profiles.every(p => L.words(D, st(p)) === p.words), D.profiles.map(p => `${p.id} ${L.words(D, st(p))}`).join(', '));
let ok4 = true;
for (const p of D.profiles) {
    let run = 623693;
    for (const s of L.steps(D, st(p))) { if (s.total !== run + s.delta) ok4 = false; run = s.total; }
    if (run !== p.words) ok4 = false;
}
check('S4', ok4, 'every profile\'s change log adds up to its count');
const w = id => D.profiles.find(p => p.id === id).words;
check('S5', w('lxx-420') <= D.budget && w('hebrew-aligned') > D.budget, `LXX-420 ${w('lxx-420')} <= ${D.budget} < Hebrew-aligned ${w('hebrew-aligned')}`);
const base = st(D.profiles.find(p => p.id === 'lxx-420'));
const esth = D.books.find(b => b.id === 'Esth');
check('S6', L.words(D, base) - L.words(D, { ...base, excluded: ['Esth'] }) === L.bookWords(esth, base, D), 'switching Esther off removes exactly its counted words');
process.exit(fails ? 1 : 0);
