// The Canon Hub (scripture/index.html): its data file is current, and its exact core agrees with the placements.
//
//   node "Pages/Abrahamic Cube/tests/scripture_hub.cjs"
//
// Checks, in exact integer arithmetic (scripture/assets/hub.js, the same code the page runs):
//   H1 every certificate gamma in results/placements.json peels back to its w5 (by 5) and its w7 (by 7);
//   H2 N(gamma) = 5^|w5| 7^|w7| for every node;
//   H3 a changed coordinate breaks the check (the check is not vacuous);
//   H4 the model holds 85 books, each with a Hebrew-list division, and both orders are permutations of them;
//   H5 the canon counts match PROPOSAL.md section 4 (own book, held inside another book or in an appendix);
//   H6 the discordant pair count shown on the page (389 of 3,570) is what the orders give.
'use strict';
const path = require('path');
const fs = require('fs');
const H = require('../scripture/assets/hub.js');
const D = require('../scripture/assets/canon-data.js');

let fails = 0;
const check = (id, ok, msg) => { console.log(`${ok ? 'pass' : 'FAIL'} ${id} ${msg}`); if (!ok) fails++; };

const json = JSON.parse(fs.readFileSync(path.join(__dirname, '../scripture/results/placements.json'), 'utf8'));
check('H0', JSON.stringify(json) === JSON.stringify(D), 'assets/canon-data.js equals results/placements.json');

const res = D.placements.map(p => [p, H.verify(p)]);
check('H1', res.every(([p, r]) => r.w5 === p.w5 && r.w7 === p.w7), `${res.filter(([p, r]) => r.w5 === p.w5 && r.w7 === p.w7).length}/${res.length} certificates peel to both words`);
check('H2', res.every(([, r]) => r.norm === r.want), 'every norm is 5^|w5| 7^|w7|');
const bad = D.placements.map(p => H.verify({ ...p, gamma: [p.gamma[0] + 1, ...p.gamma.slice(1)] }));
check('H3', bad.every(r => !r.ok), 'every certificate with a + 1 fails');

const M = H.model(D);
const ids = s => s.map(p => p.id).sort().join(',');
check('H4', M.books.length === 85 && M.books.every(p => p._div) && ids(M.firstOrder) === ids(M.books) && ids(M.lastOrder) === ids(M.books),
    `${M.books.length} books, both orders are permutations`);
const want = json.canon_units;
const got = {};
for (const c of H.CANONS) {
    const own = M.books.filter(p => H.full(p, c.k)).length;
    got[c.k] = { own_book: own, folded_or_appendix: M.books.filter(p => H.has(p, c.k)).length - own };
}
check('H5', JSON.stringify(got) === JSON.stringify(want), `canon counts ${JSON.stringify(got)}`);
const dc = H.discordant(M.books);
const html = fs.readFileSync(path.join(__dirname, '../scripture/index.html'), 'utf8');
check('H6', dc.n === 389 && dc.pairs === 3570 && html.includes('<b>389</b> of 3,570'), `${dc.n} of ${dc.pairs} pairs discordant, as the page says`);

process.exit(fails ? 1 : 0);
