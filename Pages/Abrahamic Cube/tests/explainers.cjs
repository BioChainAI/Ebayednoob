// The AC7/AC8 and AC9-AC11 explainers' data and core, checked against the Python reference.
//
//   node "Pages/Abrahamic Cube/tests/explainers.cjs"
//
// rtree.js rebuilds every word of every tree from explainers/assets/relation-trees-data.js. Each word list's SHA-256
// (lexicon.address.words_sha256's format: 'offset word' lines in offset order) must equal the pin the generator wrote
// from the reference, and the pins must equal the decisive runs' records (ac1-ac3.json, ac7-ac8.json). The aggregates
// file explainers/assets/ac78-data.js must carry the registered verdicts and numbers of ac7-ac8.json.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const RT = require('../explainers/assets/rtree.js');
const D = require('../explainers/assets/relation-trees-data.js');
const RES = path.join(__dirname, '..', 'reference', 'results', 'ac');
const sha = t => crypto.createHash('sha256').update(t).digest('hex');
let fails = 0;
const check = (label, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'}  ${label}${detail ? '  (' + detail + ')' : ''}`); if (!ok) fails++; };

const t0 = Date.now();
const M = RT.load(D);
check('82,115 noun synsets, each tree one root (entity.n.01)', M.n === 82115 && RT.TREES.every(t => M.offsets[M.kids[t].root] === '00001740'));
const list = f => M.offsets.map((o, i) => `${o} ${f(i).join('')}\n`).join('');
const got = {
    w5_words_sha256: sha(list(i => RT.l3(M, i))),
    w7_first_words_sha256: sha(list(i => RT.word(M, 'first', i))),
    w7_last_words_sha256: sha(list(i => RT.word(M, 'last', i))),
    w7_part_words_sha256: sha(list(i => RT.word(M, 'part', i))),
    w7_dom_words_sha256: sha(list(i => RT.word(M, 'dom', i))),
};
for (const [k, v] of Object.entries(got)) check(`${k} from rtree.js equals the generator's pin`, v === D.pins[k], v.slice(0, 12));
const a13 = JSON.parse(fs.readFileSync(path.join(RES, 'ac1-ac3.json'), 'utf8'));
const a78 = JSON.parse(fs.readFileSync(path.join(RES, 'ac7-ac8.json'), 'utf8'));
check('w5 equals the AC1 record', got.w5_words_sha256 === a13.ac1.w5_words_sha256);
check('w7 (last parent) equals the AC1 record', got.w7_last_words_sha256 === a13.ac1.w7_words_sha256);
check('w7 on T_part equals the AC7 record', got.w7_part_words_sha256 === a78.trees.part.words_sha256);
check('w7 on T_dom equals the AC8 record', got.w7_dom_words_sha256 === a78.trees.dom.words_sha256);
// the worked examples the pages state: part-whole brings oak/acorn and orchestra/musician closer and pushes face/nose
// apart; topic domain brings piano/music closer and pushes church/altar apart (Sym distances under C and the arm)
const ex = (a, b, arm) => { const A = RT.senses(M, a), B = RT.senses(M, b); return [RT.sym(M, A, B, 'C').d, RT.sym(M, A, B, arm).d]; };
for (const [a, b, arm, closer] of [['oak', 'acorn', 'P_part', true], ['orchestra', 'musician', 'P_part', true], ['face', 'nose', 'P_part', false],
    ['piano', 'music', 'P_dom', true], ['church', 'altar', 'P_dom', false]]) {
    const [c, p] = ex(a, b, arm);
    check(`${a}/${b} moves ${closer ? 'closer' : 'farther'} under ${arm} than under C`, closer ? p < c : p > c, `C ${c}, ${arm} ${p}`);
}
// AC9-AC11: the split trees' words against the record, and the examples the pages state (edges, against 2 F)
const a911 = JSON.parse(fs.readFileSync(path.join(RES, 'ac9-ac11.json'), 'utf8'));
for (const t of ['p', 'm']) {
    const h = sha(list(i => RT.word(M, t, i)));
    check(`w7 on T_${t} equals the generator's pin and the AC9-AC11 record`, h === D.pins[`w7_${t}_words_sha256`] && h === a911.trees[t].words_sha256, h.slice(0, 12));
}
const exE = (a, b, arm) => { const A = RT.senses(M, a), B = RT.senses(M, b); return [2 * RT.sym(M, A, B, 'F', true).d, RT.sym(M, A, B, arm, true).d]; };
for (const [a, b, arm, closer] of [['house', 'roof', 'P_p', true], ['soldier', 'army', 'P_m', true], ['wolf', 'pack', 'P_m', false], ['sheep', 'flock', 'P_m', false]]) {
    const [f2, p] = exE(a, b, arm);
    check(`${a}/${b} moves ${closer ? 'closer' : 'farther'} under ${arm} (edges) than 2 F`, closer ? p < f2 : p > f2, `2F ${f2}, ${arm} ${p}`);
}
global.window = {};
require('../explainers/assets/ac911-data.js');
const Y = global.window.AC911;
check('ac911-data.js carries the registered verdicts', JSON.stringify(Y.verdicts) === JSON.stringify(a911.verdicts), JSON.stringify(Y.verdicts));
check('ac911-data.js carries the registered pooled intervals', JSON.stringify(Y.pooled) === JSON.stringify(a911.pooled));
check('ac911-data.js holds aggregates only (no row, pair or gold array)', !/"(rows|pairs|gold)"\s*:\s*\[/.test(JSON.stringify(Y)));
// the aggregates file carries the registered numbers
global.window = {};
require('../explainers/assets/ac78-data.js');
const X = global.window.AC78;
check('ac78-data.js carries the registered verdicts', JSON.stringify(X.verdicts) === JSON.stringify(a78.verdicts), JSON.stringify(X.verdicts));
check('ac78-data.js carries the registered MEN intervals', JSON.stringify(X.registered.MEN.intervals) === JSON.stringify(a78.sets.MEN.intervals));
check('ac78-data.js holds aggregates only (no row, pair or gold array)', !/"(rows|pairs|gold)"\s*:\s*\[/.test(JSON.stringify(X)));
console.log(`\n${fails ? fails + ' FAIL' : 'all checks pass'} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
process.exit(fails ? 1 : 0);
