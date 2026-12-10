// AC1(d), AC1(f) and AC3(c) of ../PREREGISTRATION.md: Node reproduces the Python reference's word list and both
// certificate lists, compared by SHA-256 (E8). Built only on abrahamic_core.js 1.0.0's primitives (unchanged), the
// Hyperbolic Oracles' P.children, the Lexicon's WordNet reader (golden/wordnet_v1.cjs) and its pinned view
// (data/wordnet_nouns_v1.js).
//
//   node "Pages/Abrahamic Cube/tests/ac_node.cjs" [--dry] [--write]   --dry: the verb forest (the registered dry run)
//
// Compares each hash with the Python run's record (exit 0 when all match, 2 without the WordNet archive);
// --write also records reference/results/ac/[dry/]ac1-ac3-node.json.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const C = require('../abrahamic_core.js');
const HP = require('../../Hyperbolic Oracles/hyperbolic_core.js');
const WN = require('../../Hyperbolic Lexicon/reference/golden/wordnet_v1.cjs');

const dry = process.argv.includes('--dry');
if (!fs.existsSync(WN.ZIP_PATH)) { console.log(`skipped: no WordNet archive at ${WN.ZIP_PATH}`); process.exit(2); }
const OUT = path.join(__dirname, '..', 'reference', 'results', 'ac', dry ? 'dry' : '');
const sha = t => crypto.createHash('sha256').update(t).digest('hex');
const t0 = Date.now();

// ---------------------------------------------------------------- the forests (E3)
const wn = WN.load();
const m = wn.synsets[dry ? 'verb' : 'noun'];
function forest(pick) {
    const parent = new Map(), kids = new Map(), roots = [];
    for (const [off, syn] of m) {
        const ps = WN.closureParents(syn);
        const p = ps.length ? (pick === 'first' ? ps[0] : ps[ps.length - 1]) : null;
        parent.set(off, p);
        if (p === null) roots.push(off); else { if (!kids.has(p)) kids.set(p, []); kids.get(p).push(off); }
    }
    for (const l of kids.values()) l.sort();
    roots.sort();
    return { parent, kids, roots };
}
// ---------------------------------------------------------------- the two rules (L3 and E4)
const lettersFor = (c, base) => { let mm = 0, p = 1; while (p < c) { p *= base; mm++; } return Math.max(1, mm); };
const fwd5 = w => HP.P.children(w);
const fwd7 = w => [0, 1, 2, 3, 4, 5, 6, 7].filter(g => !w.length || g !== C.inv7(w[w.length - 1]));
function childWord(pw, k, c, base, fwd) {
    const mm = lettersFor(c, base), digits = [];
    let x = k;
    for (let t = 0; t < mm; t++) { digits.push(x % base); x = Math.floor(x / base); }
    if (x) throw new Error(`child ${k} does not fit ${mm} letters`);
    const w = pw.slice();
    for (const d of digits.reverse()) w.push(fwd(w)[d]);
    return w;
}
function words(F, rootWord, base, fwd) {
    const virtual = F.roots.length !== 1, out = new Map();
    const stack = virtual ? F.roots.map((o, k) => [o, childWord(rootWord, k, F.roots.length, base, fwd)]) : [[F.roots[0], rootWord]];
    while (stack.length) {
        const [o, w] = stack.pop();
        out.set(o, w);
        const ks = F.kids.get(o) || [];
        ks.forEach((c, k) => stack.push([c, childWord(w, k, ks.length, base, fwd)]));
    }
    if (out.size !== F.parent.size) throw new Error('unreachable nodes');
    return out;
}
const rootWord = dry ? [1] : [0];
const Ff = forest('first'), Fl = forest('last');
const w5 = words(Ff, rootWord, 5, fwd5), w7 = words(Fl, rootWord, 7, fwd7);
const offs = [...m.keys()].sort();
const wordsText = W => offs.map(o => `${o} ${W.get(o).join('')}\n`).join('');

// AC1(d): L3's words from the pinned view, with the L3 rule (nouns only; the view has no verbs)
let viewSha = null;
if (!dry) {
    const lines = require('../../Hyperbolic Lexicon/data/wordnet_nouns_v1.js').wordnet_nouns_v1.split('\n').filter(l => l && !l.startsWith('#'));
    const vOffs = lines.map(l => l.split(' ')[0]), vPar = lines.map(l => Number(l.split(' ')[2]));
    const V = { parent: new Map(), kids: new Map(), roots: [] };
    vOffs.forEach((o, i) => {
        const p = vPar[i] < 0 ? null : vOffs[vPar[i]];
        V.parent.set(o, p);
        if (p === null) V.roots.push(o); else { if (!V.kids.has(p)) V.kids.set(p, []); V.kids.get(p).push(o); }
    });
    for (const l of V.kids.values()) l.sort();
    const wv = words(V, [0], 5, fwd5);
    viewSha = sha(vOffs.slice().sort().map(o => `${o} ${wv.get(o).join('')}\n`).join(''));
}

// ---------------------------------------------------------------- certificates (E5, E6) on abrahamic_core.js
const B = BigInt, mod = (v, p) => ((v % p) + p) % p;
function peel(x, gens, p) {
    const P = B(p), letters = [];
    while (C.qnorm(x) % P === 0n) {
        const hits = [];
        gens.forEach((g, s) => { if (C.qmul(C.qconj(g), x).every(v => mod(v, P) === 0n)) hits.push(s); });
        if (hits.length !== 1) throw new Error(`step ${letters.length}: ${hits.length} candidates`);
        x = C.qmul(C.qconj(gens[hits[0]]), x).map(v => v / P);
        letters.push(hits[0]);
    }
    return letters;
}
const prim = x => { const g = x.reduce((a, v) => C.gcdB(a, v < 0n ? -v : v), 0n); return x.map(v => v / g); };
const UNITS8 = [[1, 0, 0, 0], [-1, 0, 0, 0], [0, 1, 0, 0], [0, -1, 0, 0], [0, 0, 1, 0], [0, 0, -1, 0], [0, 0, 0, 1], [0, 0, 0, -1]].map(u => u.map(B));
const cmp = (x, y) => { for (let t = 0; t < 4; t++) if (x[t] !== y[t]) return x[t] > y[t] ? 1 : -1; return 0; };
const canon = x => UNITS8.map(u => C.qmul(x, u)).reduce((best, y) => (cmp(y, best) > 0 ? y : best));
const part = (x, gens, p) => C.qprod(peel(x, gens, p).map(s => gens[s]));
const certText = new Map(), certText75 = new Map();
let decodeFails = 0;
for (const o of offs) {
    const A = C.qprod(w5.get(o).map(s => C.S5[s])), Bq = C.qprod(w7.get(o).map(s => C.S7[s]));
    const Bt = part(prim(C.qmul(C.qmul(C.qconj(A), Bq), A)), C.S7, 7);
    const At = part(prim(C.qmul(C.qmul(C.qconj(Bq), A), Bq)), C.S5, 5);
    const g57 = canon(C.qmul(A, Bt)), g75 = canon(C.qmul(Bq, At));
    certText.set(o, `${o} ${g57.join(' ')}\n`);
    certText75.set(o, `${o} ${g75.join(' ')}\n`);
    const d5 = peel(g57, C.S5, 5), d7 = peel(g57, C.S7, 7);
    if (d5.join(',') !== w5.get(o).join(',') || d7.join(',') !== w7.get(o).join(',')) decodeFails++;
}
const res = {
    claim: 'AC1(d, f), AC3(c): Node', dry, set: dry ? 'verbs' : 'nouns', n: offs.length,
    w5_words_sha256: sha(wordsText(w5)), w5_from_view_sha256: viewSha, w7_words_sha256: sha(wordsText(w7)),
    certificates_sha256: sha(offs.map(o => certText.get(o)).join('')),
    gamma75_sha256: sha(offs.map(o => certText75.get(o)).join('')),
    node_decode_failures: decodeFails, seconds: (Date.now() - t0) / 1000,
};
const py = JSON.parse(fs.readFileSync(path.join(OUT, 'ac1-ac3.json'), 'utf8'));
res.matches_python = {
    w5_words: res.w5_words_sha256 === py.ac1.w5_words_sha256,
    w5_from_view: dry ? null : res.w5_from_view_sha256 === py.ac1.w5_words_sha256,
    w7_words: res.w7_words_sha256 === py.ac1.w7_words_sha256,
    certificates: res.certificates_sha256 === py.ac1.certificates_sha256,
    gamma75: res.gamma75_sha256 === py.ac3.gamma75_sha256,
};
if (process.argv.includes('--write')) {
    fs.mkdirSync(OUT, { recursive: true });
    fs.writeFileSync(path.join(OUT, 'ac1-ac3-node.json'), JSON.stringify(res, null, 1) + '\n');
}
console.log(JSON.stringify(res, null, 1));
console.log(`Node reproduces the Python reference's words and certificates: ${Object.values(res.matches_python).every(v => v !== false) && decodeFails === 0}`);
process.exit(Object.values(res.matches_python).every(v => v !== false) && decodeFails === 0 ? 0 : 1);
