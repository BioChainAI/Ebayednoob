// The Abrahamic Cube: the WordNet noun trees of AC6-AC11, rebuilt in the browser from relation-trees-data.js.
// Every word it computes is checked against the Python reference's SHA-256s by tests/explainers.cjs.
//
//   const M = RT.load(window.AC_TREES)
//   RT.senses(M, 'wheel')                 synset indices of a noun, in index order (lexicon.senses.senses, N_S)
//   RT.word(M, 'part', i)                 the sector word (E4) of synset i ('first', 'last', 'part', 'dom', 'p', 'm')
//   RT.l3(M, i)                           L3's word (w5) of synset i
//   RT.chain(M, tree, i)                  [i, parent, ..., entity]
//   RT.letterDistance(u, v), RT.edgeDistance(M, tree, x, y)
//   RT.arms(M, x, y)                      the registered arms' letter distances, and the topology-only ones
//   RT.sym(M, A, B, arm)                  Sym: the sense pair with the smallest distance under an arm
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.RT = factory();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const INV5 = [1, 0, 3, 2, 5, 4];
    const partner = R => ((6 - R) % 8 + 8) % 8 + 1;
    const INV7 = [0, 1, 2, 3, 4, 5, 6, 7].map(s => partner(s + 1) - 1);
    const TREES = ['first', 'last', 'part', 'dom', 'p', 'm'];
    const FIELD = { last: 'last', part: 'part', dom: 'dom', p: 'pOnly', m: 'mOnly' };
    const KIND = { p: 'part of', m: 'member of', s: 'substance of', c: 'topic' };

    function load(D) {
        const n = D.n;
        const offsets = new Array(n);
        let prev = 0;
        D.offsets.split(',').forEach((g, i) => { prev += parseInt(g, 36); offsets[i] = String(prev).padStart(8, '0'); });
        const lemma = D.lemma.split('\n');
        const first = D.first.split(',').map(x => (x === '' ? -1 : parseInt(x, 36)));
        const parent = { first };
        const link = { last: new Map(), part: new Map(), dom: new Map(), p: new Map(), m: new Map() };
        for (const t of ['last', 'part', 'dom', 'p', 'm']) {
            const p = first.slice();
            const field = D[FIELD[t]];
            if (field) for (const e of field.split(',')) {
                const f = e.split(':');
                const i = parseInt(f[0], 36);
                p[i] = parseInt(f[1], 36);
                link[t].set(i, t === 'part' ? f[2] : t === 'dom' ? 'c' : t === 'p' ? 'p' : t === 'm' ? 'm' : '@');
            }
            parent[t] = p;
        }
        const kids = {};
        for (const t of TREES) {
            const k = Array.from({ length: n }, () => []);
            let rootI = -1;
            parent[t].forEach((p, i) => { if (p < 0) rootI = i; else k[p].push(i); });   // i increases: offset order
            kids[t] = k;
            kids[t].root = rootI;
        }
        const index = new Map();
        for (const line of D.index.split('\n')) {
            const tab = line.indexOf('\t');
            index.set(line.slice(0, tab), line.slice(tab + 1).split(',').map(x => parseInt(x, 36)));
        }
        const pos = new Map(offsets.map((o, i) => [o, i]));
        return { n, offsets, lemma, parent, kids, link, index, pos, memo: { l3: new Map(), first: new Map(), last: new Map(), part: new Map(), dom: new Map(), p: new Map(), m: new Map() }, depth: {} };
    }
    const N_S = w => w.replace(/[A-Z]/g, c => c.toLowerCase()).replace(/ /g, '_');
    const senses = (M, w) => M.index.get(N_S(w.trim())) || [];
    function lettersFor(c, base) { let m = 0, p = 1; while (p < c) { p *= base; m++; } return Math.max(1, m); }
    const fwd5 = w => [0, 1, 2, 3, 4, 5].filter(g => !w.length || g !== INV5[w[w.length - 1]]);
    const fwd7 = w => [0, 1, 2, 3, 4, 5, 6, 7].filter(g => !w.length || g !== INV7[w[w.length - 1]]);
    function childWord(pw, k, c, base, fwd) {
        const m = lettersFor(c, base), digits = [];
        let x = k;
        for (let t = 0; t < m; t++) { digits.push(x % base); x = Math.floor(x / base); }
        const w = pw.slice();
        for (const d of digits.reverse()) w.push(fwd(w)[d]);
        return w;
    }
    // the word of synset i: iterative, so a 50-deep chain never recurses
    function wordOf(M, tree, i, base, fwd, memo) {
        if (memo.has(i)) return memo.get(i);
        const P = M.parent[tree], K = M.kids[tree];
        const stack = [];
        let x = i;
        while (x >= 0 && !memo.has(x)) { stack.push(x); x = P[x]; }
        let w = x >= 0 ? memo.get(x) : null;
        for (let s = stack.length - 1; s >= 0; s--) {
            const v = stack[s], p = P[v];
            if (p < 0) w = [0];
            else { const sib = K[p]; w = childWord(w, sib.indexOf(v), sib.length, base, fwd); }
            memo.set(v, w);
        }
        return memo.get(i);
    }
    const word = (M, tree, i) => wordOf(M, tree, i, 7, fwd7, M.memo[tree]);
    const l3 = (M, i) => wordOf(M, 'first', i, 5, fwd5, M.memo.l3);
    function chain(M, tree, i) { const c = []; for (let x = i; x >= 0; x = M.parent[tree][x]) c.push(x); return c; }
    function letterDistance(u, v) { const n = Math.min(u.length, v.length); let k = 0; while (k < n && u[k] === v[k]) k++; return u.length + v.length - 2 * k; }
    function commonPrefix(u, v) { const n = Math.min(u.length, v.length); let k = 0; while (k < n && u[k] === v[k]) k++; return k; }
    function edgeDistance(M, tree, x, y) {
        const cx = chain(M, tree, x), sx = new Map(cx.map((v, d) => [v, d]));
        let b = y, dy = 0;
        while (!sx.has(b)) { b = M.parent[tree][b]; dy++; }
        return sx.get(b) + dy;
    }
    function lca(M, tree, x, y) { const sx = new Set(chain(M, tree, x)); let b = y; while (!sx.has(b)) b = M.parent[tree][b]; return b; }
    const ARMS = {
        F: (M, x, y) => letterDistance(l3(M, x), l3(M, y)),
        C: (M, x, y) => letterDistance(l3(M, x), l3(M, y)) + letterDistance(word(M, 'first', x), word(M, 'first', y)),
        P_last: (M, x, y) => letterDistance(l3(M, x), l3(M, y)) + letterDistance(word(M, 'last', x), word(M, 'last', y)),
        P_part: (M, x, y) => letterDistance(l3(M, x), l3(M, y)) + letterDistance(word(M, 'part', x), word(M, 'part', y)),
        P_dom: (M, x, y) => letterDistance(l3(M, x), l3(M, y)) + letterDistance(word(M, 'dom', x), word(M, 'dom', y)),
        P_p: (M, x, y) => letterDistance(l3(M, x), l3(M, y)) + letterDistance(word(M, 'p', x), word(M, 'p', y)),
        P_m: (M, x, y) => letterDistance(l3(M, x), l3(M, y)) + letterDistance(word(M, 'm', x), word(M, 'm', y)),
    };
    const EDGE_ARMS = {
        F: (M, x, y) => edgeDistance(M, 'first', x, y),
        P_last: (M, x, y) => edgeDistance(M, 'first', x, y) + edgeDistance(M, 'last', x, y),
        P_part: (M, x, y) => edgeDistance(M, 'first', x, y) + edgeDistance(M, 'part', x, y),
        P_dom: (M, x, y) => edgeDistance(M, 'first', x, y) + edgeDistance(M, 'dom', x, y),
        P_p: (M, x, y) => edgeDistance(M, 'first', x, y) + edgeDistance(M, 'p', x, y),
        P_m: (M, x, y) => edgeDistance(M, 'first', x, y) + edgeDistance(M, 'm', x, y),
    };
    function sym(M, A, B, arm, edge) {
        const f = (edge ? EDGE_ARMS : ARMS)[arm];
        let best = null;
        for (const x of A) for (const y of B) { const d = f(M, x, y); if (!best || d < best.d) best = { d, x, y }; }
        return best;
    }
    function depthStats(M, tree) {
        if (M.depth[tree]) return M.depth[tree];
        const P = M.parent[tree], dep = new Int32Array(M.n).fill(-1);
        const get = i => { const st = []; let x = i; while (x >= 0 && dep[x] < 0) { st.push(x); x = P[x]; } let d = x >= 0 ? dep[x] : -1; for (let s = st.length - 1; s >= 0; s--) dep[st[s]] = ++d; return dep[i]; };
        for (let i = 0; i < M.n; i++) get(i);
        return (M.depth[tree] = dep);
    }
    return { load, senses, word, l3, chain, letterDistance, commonPrefix, edgeDistance, lca, ARMS, EDGE_ARMS, sym, depthStats, TREES, KIND, INV7, N_S };
});
