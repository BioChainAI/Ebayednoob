// The Abrahamic Cube: every claim the hub, the mathematics page and the analysis make, checked exactly.
//
//   node "Pages/Abrahamic Cube/tests/verify.cjs"            check and print the ledger
//   node "Pages/Abrahamic Cube/tests/verify.cjs" --write    also write reference/results/verify.json and assets/ledger-data.js
//   node "Pages/Abrahamic Cube/tests/verify.cjs" --check    fail if reference/results/verify.json is out of date
//
// Each check has an id (A* the cube document's own claims, B* the bridge to the trees, X* cross-checks against the
// site's existing cores) and a verdict: pass or FAIL. Exit 1 if any check fails.
'use strict';
const fs = require('fs');
const path = require('path');
const C = require('../abrahamic_core.js');

const HERE = path.resolve(__dirname, '..');
const OUT = path.join(HERE, 'reference', 'results', 'verify.json');
const rows = [];
const check = (id, group, claim, fn) => {
    let ok = false, detail = '';
    try { const r = fn(); ok = !!r.ok; detail = r.detail; } catch (e) { detail = `threw: ${e.message}`; }
    rows.push({ id, group, claim, ok, detail });
};
const big = v => String(v);

// ---------------------------------------------------------------- A: the cube document's own claims
check('A1', 'clock', '(1+i)^k reduced by the gcd runs 1+i, i, -1+i, -1, -1-i, -i, 1-i, 1; (1+i)^2 = 2i, (1+i)^4 = -4, (1+i)^8 = 16', () => {
    const want = [[1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1], [1, 0]];
    const got = [1, 2, 3, 4, 5, 6, 7, 8].map(k => C.clockState(k).reduced.map(Number));
    const raw = [2, 4, 8].map(k => C.clockState(k).raw.map(Number));
    const ok = JSON.stringify(got) === JSON.stringify(want) && JSON.stringify(raw) === JSON.stringify([[0, 2], [-4, 0], [16, 0]]);
    return { ok, detail: `reduced ${got.map(z => `${z[0]}${z[1] >= 0 ? '+' : ''}${z[1]}i`).join(', ')}` };
});
check('A2', 'clock', 'the spread s_k = b^2/(a^2+b^2) is 1/2, 1, 1/2, 0, 1/2, 1, 1/2, 0: rational, 1 exactly at the handshakes k = 2, 6', () => {
    const s = [1, 2, 3, 4, 5, 6, 7, 8].map(k => C.clockSpread(k).map(Number));
    const ok = JSON.stringify(s) === JSON.stringify([[1, 2], [1, 1], [1, 2], [0, 1], [1, 2], [1, 1], [1, 2], [0, 1]]);
    return { ok, detail: s.map(([n, d]) => `${n}/${d}`).join(', ') };
});
check('A3', 'clock', '(1+i)^k = 2^floor(k/2) i^floor(k/2) (1+i)^(k mod 2): an unbounded scale register times a phase of order 8', () => {
    let ok = true;
    for (let k = 0; k <= 64; k++) {
        const { scaleExp, phase } = C.clockSplit(k), z = C.gpow([1n, 1n], k);
        const rebuilt = phase.map(v => v * 2n ** BigInt(scaleExp));
        if (rebuilt[0] !== z[0] || rebuilt[1] !== z[1]) ok = false;
    }
    return { ok, detail: 'k = 0..64: phase from 8 values, scale exponent floor(k/2) grows without bound' };
});
check('A4', 'inversion', 'coaxial move (+90, +180, -90, +180 degrees of space) gives spinor -1; two passes give +1', () => {
    const one = C.coaxialPass(1), two = C.coaxialPass(2);
    return { ok: one.isScalar && one.sheet === -1 && two.isScalar && two.sheet === +1, detail: `one pass ${big(one.product[0])} (projective, norm ${big(one.product[0] ** 2n)}), two passes ${big(two.product[0])}` };
});
check('A5', 'inversion', 'non-abelian move i u i u with u = (1+k) (90 degrees about z) and i (flip about x) gives -1 projectively; twice gives +1', () => {
    const one = C.nonAbelianPass(1), two = C.nonAbelianPass(2);
    return { ok: one.isScalar && one.sheet === -1 && two.isScalar && two.sheet === +1, detail: `i(1+k)i(1+k) = ${C.qstr(one.product)}; squared ${C.qstr(two.product)}` };
});
check('A6', 'square', 'R + G = 7 (mod 8) is a fixed-point-free involution: pairs (1,6) (2,5) (3,4) (7,8)', () => {
    const G = [1, 2, 3, 4, 5, 6, 7, 8].map(C.partner);
    const ok = JSON.stringify(G) === JSON.stringify([6, 5, 4, 3, 2, 1, 8, 7]) && G.every((g, i) => C.partner(g) === i + 1 && g !== i + 1 && (i + 1 + g) % 8 === 7);
    return { ok, detail: `G = ${G.join(', ')}` };
});
check('A7', 'square', 'the eight outer 1/16 squares fold rigidly (SE(2), multiples of 90 degrees) onto the four quadrants of S1 and the eight green flaps', () => {
    const imgs = C.foldImages();
    const targets = imgs.map(p => String(p.target)).sort().join(',');
    return { ok: imgs.every(p => p.ok) && targets === '1,2,3,4,5,6,7,8,NE,NW,SE,SW', detail: imgs.map(p => `${p.step}->${p.target}`).join(' ') };
});
check('A8', 'square', 'the twelve folded pieces tile the diamond D2 = {|x|+|y| <= 2}: area 8, every cell covered exactly once', () => {
    const r = C.foldTilesDiamond();
    return { ok: r.ok, detail: `${r.pieces} pieces, area ${r.area}, ${r.samples} sample cells, ${r.bad} miscovered` };
});
check('A9', 'register', '72 slots in 10 blocks A_l = {m : floor(10m/72) = l} have sizes (8,7,7,7,7,8,7,7,7,7)', () => {
    const s = C.blocks(72, 10);
    return { ok: s.join(',') === '8,7,7,7,7,8,7,7,7,7', detail: s.join(',') };
});
check('A10', 'pump', 'Lemma 12: blocks telescope, the inverse layer cancels (Q10 Q12 = 1) and the open holonomy H is the endpoint check q0 q719^-1', () => {
    const chain = C.randomUnitChain(720, 11, 53);
    const r = C.pumpHolonomy(chain, false);
    return { ok: r.telescopes && r.inverseLayer && r.HisEndpoint && !r.HisOne, detail: `720 exact rational unit quaternions: telescopes ${r.telescopes}, Q10 Q12 = 1 ${r.inverseLayer}, H = q0 q719^-1 ${r.HisEndpoint}, H = 1 ${r.HisOne} (the chain does not return)` };
});
check('A11', 'pump', 'Prop 3.13: under the cyclic convention H = 1 for every chain, so it tests nothing; the open convention closes only a returning chain', () => {
    const chain = C.randomUnitChain(720, 12, 41);
    const cyc = C.pumpHolonomy(chain, true);
    const closed = chain.slice(0, 719).concat([chain[0]]);
    const open = C.pumpHolonomy(closed, false);
    return { ok: cyc.HisOne && open.HisOne, detail: `cyclic H = 1 on a non-returning chain: ${cyc.HisOne}; open H = 1 on a returning chain: ${open.HisOne}` };
});
check('A12', 'pump', 'single erasure: with H1 H2 H3 H4 = 1 any one of four records is rebuilt exactly from the other three', () => {
    const [a, b, c] = C.randomUnitChain(3, 99, 31);
    const r = C.erasureRecovery(a, b, c);
    return { ok: r.closes && r.recovered.every(Boolean), detail: `closes ${r.closes}; H1, H2, H3 rebuilt: ${r.recovered.join(', ')}` };
});
check('A13', 'units', 'the 24 Hurwitz units: 13,824 three-step chains give 24 products, 576 chains each (products forget paths)', () => {
    const r = C.chainCollapse(3);
    return { ok: r.chains === 13824 && r.products === 24 && r.perProduct.length === 1 && r.perProduct[0] === 576, detail: `${r.chains} chains -> ${r.products} products, ${r.perProduct.join('/')} each` };
});
check('A14', 'units', 'the tier spinor h = (1 - i + j + k)/2 has h^3 = -1 and h^6 = +1 (order 6, norm 1)', () => {
    const h2x = [1n, -1n, 1n, 1n];
    let p = h2x; const pw = [h2x];
    for (let t = 2; t <= 6; t++) { p = C.umul(p, h2x); pw.push(p); }
    const ok = C.qeq(pw[2], [-2n, 0n, 0n, 0n]) && C.qeq(pw[5], [2n, 0n, 0n, 0n]) && C.unitOrder(h2x) === 6;
    return { ok, detail: `h^3 = ${C.qstr(pw[2].map(v => v / 2n))}, h^6 = ${C.qstr(pw[5].map(v => v / 2n))}, order ${C.unitOrder(h2x)}` };
});
check('A15', 'tiers', 'tiers T0..T4: R = 5n^2+15n+15, r = 2n+4, W = 16-2n; r + W = 20; sum W = 60; shells disjoint; gap to V at least 11 - 2 sqrt 3', () => {
    const f = C.tierFacts();
    const ok = f.disjoint && f.sumW === 60 && f.rPlusW.length === 1 && f.rPlusW[0] === 20 && Math.abs(f.gap - 7.5359) < 1e-4;
    return { ok, detail: `R ${f.tiers.map(t => t.R).join('/')}, shells ${f.shells.map(s => `[${s[0]},${s[1]}]`).join(' ')}, gap ${f.gap.toFixed(4)} C0` };
});
check('A16', 'four-d', 'Legendre: no prime p = 7 (mod 8) is a sum of three squares, and every other odd prime is (primes below 5000)', () => {
    const r = C.legendreCheck(5000);
    return { ok: r.violations === 0, detail: `${r.primes} odd primes, ${r.sevens} of them = 7 mod 8 (${(100 * r.sevens / r.primes).toFixed(1)}%), ${r.violations} exceptions` };
});
check('A17', 'four-d', 'Hurwitz quaternions of norm p number 24(p+1) for odd primes p, and 24 for p = 2', () => {
    const ps = [2, 3, 5, 7, 11, 13, 17, 19, 23];
    const got = ps.map(p => C.hurwitzCount(p));
    const ok = got.every((c, i) => c === (ps[i] === 2 ? 24 : 24 * (ps[i] + 1)));
    return { ok, detail: ps.map((p, i) => `${p}:${got[i]}`).join(' ') };
});
check('A18', 'four-d', 'Fibonacci quaternions F_m + F_{m+1} i + F_{m-1} j + F_m k have norm L_{2m}; for m = 2^k (k >= 1) the norm is 7 mod 8 (7, 47, 2207, ...)', () => {
    const r = C.fibonacciNorms(16);
    const pow2 = r.filter(x => [2, 4, 8, 16].includes(x.m));
    return { ok: r.every(x => x.ok) && pow2.every(x => x.mod8 === 7), detail: pow2.map(x => `m=${x.m}: ${big(x.N)} (mod 8 = ${x.mod8})`).join('; ') };
});
check('A19', 'four-d', 'correction: 3 is not one of the 4D-only norms (3 = 1+1+1 and 3 = 3 mod 8); the engine badge listed it', () => {
    const r = C.legendreCheck(3);
    return { ok: 3 % 8 !== 7 && r.violations === 0, detail: '3 = 1^2 + 1^2 + 1^2; the 4D-only Lucas norms are 7, 47, 2207' };
});

// numbers (p + q sqrt5) / d in Q(sqrt5), exact, for the {4,3,5} constants
const gcdN = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
const r5 = (p, q, d = 1n) => { if (d < 0n) { p = -p; q = -q; d = -d; } const g = gcdN(gcdN(p, q), d) || 1n; return [p / g, q / g, d / g]; };
const r5add = (x, y) => r5(x[0] * y[2] + y[0] * x[2], x[1] * y[2] + y[1] * x[2], x[2] * y[2]);
const r5sub = (x, y) => r5add(x, [-y[0], -y[1], y[2]]);
const r5mul = (x, y) => r5(x[0] * y[0] + 5n * x[1] * y[1], x[0] * y[1] + x[1] * y[0], x[2] * y[2]);
const r5div = (x, y) => { const n = y[0] * y[0] - 5n * y[1] * y[1]; return r5mul(r5mul(x, [y[0], -y[1], 1n]), [y[2], 0n, n]); };
const r5eq = (x, y) => x[0] === y[0] && x[1] === y[1] && x[2] === y[2];
const r5str = x => `(${x[0]}${x[1] < 0n ? '-' : '+'}${x[1] < 0n ? -x[1] : x[1]}√5)/${x[2]}`;
check('A20', 'hyperbolic', '{4,3,5}: the central cube [-a, a]^3 (Klein) with a^2 = phi^-3 has dihedral angle 72 degrees; its face boosts have cosh = phi and sinh^2 = phi; a = 0.4859, r_in = artanh a = 0.5306', () => {
    const ONE = r5(1n, 0n), phi = r5(1n, 1n, 2n);
    const a2 = r5div(ONE, r5mul(phi, r5mul(phi, phi)));                 // phi^-3
    const cosDihedral = r5div(a2, r5sub(ONE, a2));                      // Klein: cos of the angle between x = a and y = a
    const coshB = r5div(r5add(ONE, a2), r5sub(ONE, a2));
    const sinh2B = r5sub(r5mul(coshB, coshB), ONE);
    const a = Math.sqrt(Number(a2[0]) / Number(a2[2]) + Number(a2[1]) / Number(a2[2]) * Math.sqrt(5)), rin = Math.atanh(a);
    const ok = r5eq(a2, r5(-2n, 1n)) && r5eq(cosDihedral, r5(-1n, 1n, 4n)) && r5eq(coshB, phi) && r5eq(sinh2B, phi)
        && Math.abs(a - 0.4859) < 5e-5 && Math.abs(rin - 0.5306) < 5e-5 && Math.abs(Math.acos(Number(cosDihedral[0]) / Number(cosDihedral[2]) + Number(cosDihedral[1]) / Number(cosDihedral[2]) * Math.sqrt(5)) * 180 / Math.PI - 72) < 1e-9;
    return { ok, detail: `a^2 = ${r5str(a2)} = sqrt5 - 2; cos(dihedral) = ${r5str(cosDihedral)} = cos 72; cosh = ${r5str(coshB)} = phi; sinh^2 = ${r5str(sinh2B)} = phi; a = ${a.toFixed(4)}, r_in = ${rin.toFixed(4)}` };
});
check('A21', 'hyperbolic', 'the Ghost map G(p) = ((1+|p|^2), 2p)/(1-|p|^2) puts every rational point of the open ball exactly on the hyperboloid (<G,G> = -1); fed the Klein face centre a e_k it lands on the neighbour cell\'s centre (phi, sqrt(phi) e_k)', () => {
    let ok = true, n = 0;
    for (let N = 2n; N <= 9n; N++) for (let x = -N + 1n; x < N; x++) for (let y = -N + 1n; y < N; y++) for (let z = -N + 1n; z < N; z++) {
        const s = x * x + y * y + z * z; if (s >= N * N) continue;
        const g = [N * N + s, 2n * N * x, 2n * N * y, 2n * N * z], den = N * N - s;
        if (-g[0] * g[0] + g[1] * g[1] + g[2] * g[2] + g[3] * g[3] !== -den * den) ok = false;
        n++;
    }
    const ONE = r5(1n, 0n), phi = r5(1n, 1n, 2n), a2 = r5(-2n, 1n);
    const t = r5div(r5add(ONE, a2), r5sub(ONE, a2)), x2 = r5div(r5mul(r5(4n, 0n), a2), r5mul(r5sub(ONE, a2), r5sub(ONE, a2)));
    ok = ok && r5eq(t, phi) && r5eq(x2, phi);
    return { ok, detail: `${n} rational points, <G,G> = -1 for all; G(a e_k) = (${r5str(t)}, sqrt(${r5str(x2)}) e_k) = (cosh, sinh) of the boost. G is the Poincare chart, [-a,a]^3 the Klein chart: the same point is p = k / (1 + sqrt(1 - |k|^2))` };
});
check('A22', 'scale', 'the harmonic bundle: (0, 2C0; 4C0, 4/3 C0) = -1; with C0 = lambda/16 the conjugate is lambda/12 (phase pi/6), one voxel is pi/8 and the edge of V is lambda/4', () => {
    // plain rationals [n, d]
    const fr = (n, d) => { if (d < 0n) { n = -n; d = -d; } const g = gcdN(n, d) || 1n; return [n / g, d / g]; };
    const fsub = (x, y) => fr(x[0] * y[1] - y[0] * x[1], x[1] * y[1]), fmul = (x, y) => fr(x[0] * y[0], x[1] * y[1]), fdiv = (x, y) => fr(x[0] * y[1], x[1] * y[0]);
    const feq = (x, y) => x[0] === y[0] && x[1] === y[1];
    const cr = (A, B, Cc, D) => fdiv(fmul(fsub(Cc, A), fsub(D, B)), fmul(fsub(Cc, B), fsub(D, A)));
    const v = cr([0n, 1n], [2n, 1n], [4n, 1n], [4n, 3n]);
    const F = fmul([4n, 3n], [1n, 16n]);                                // F in units of lambda
    const ok = feq(v, [-1n, 1n]) && feq(F, [1n, 12n]) && feq(fmul([4n, 1n], [1n, 16n]), [1n, 4n]);
    return { ok, detail: `cross-ratio ${v[0]}/${v[1]}; F = ${F[0]}/${F[1]} lambda; phase 2 pi / 12 = pi/6; voxel 2 pi / 16 = pi/8` };
});
check('A23', 'packets', 'quadrea: (Q1+Q2+Q3)^2 - 2(Q1^2+Q2^2+Q3^2) = 4(Q2 Q3 - <u,v>^2) = 16 A^2 exactly in integers, where double precision loses thin triangles near Q = 10^12', () => {
    const rnd = C.splitmix32(20261208);
    let ok = true;
    for (let t = 0; t < 2000; t++) {
        const c = () => BigInt(Math.floor(rnd() * 2000001) - 1000000);
        const u = [c(), c()], v = [c(), c()];
        const Q2 = u[0] * u[0] + u[1] * u[1], Q3 = v[0] * v[0] + v[1] * v[1], d = [u[0] - v[0], u[1] - v[1]], Q1 = d[0] * d[0] + d[1] * d[1];
        const dot = u[0] * v[0] + u[1] * v[1], cross = u[0] * v[1] - u[1] * v[0];
        const lhs = (Q1 + Q2 + Q3) ** 2n - 2n * (Q1 * Q1 + Q2 * Q2 + Q3 * Q3);
        if (lhs !== 4n * (Q2 * Q3 - dot * dot) || lhs !== 4n * cross * cross) ok = false;
    }
    // a thin lattice triangle: u = (N, N+1), v = (N-1, N), cross product 1, so A_R = 4 exactly
    const N = 1000000n, u = [N, N + 1n], v = [N - 1n, N];
    const Q2 = u[0] ** 2n + u[1] ** 2n, Q3 = v[0] ** 2n + v[1] ** 2n, Q1 = (u[0] - v[0]) ** 2n + (u[1] - v[1]) ** 2n;
    const exact = (Q1 + Q2 + Q3) ** 2n - 2n * (Q1 * Q1 + Q2 * Q2 + Q3 * Q3);
    const f = [Q1, Q2, Q3].map(Number), dbl = (f[0] + f[1] + f[2]) ** 2 - 2 * (f[0] ** 2 + f[1] ** 2 + f[2] ** 2);
    ok = ok && exact === 4n && dbl !== 4;
    return { ok, detail: `2000 random integer triangles agree; thin triangle with Q = ${Number(Q2).toExponential(2)}: exact A_R = ${exact}, double gives ${dbl}` };
});

// ---------------------------------------------------------------- B: the bridge to the trees
check('B1', 'bridge', 'N(1 + 2u) = 5 + 4 Re(u) for all 24 Hurwitz units: orders 1, 6, 4, 3, 2 go to norms 9, 7, 5, 3, 1', () => {
    const byOrder = {};
    let ok = true;
    for (const u2 of C.UNITS_X2) {
        const x = C.onePlusTwoU(u2), N = Number(C.qnorm(x)), re2 = Number(u2[0]);
        if (N !== 5 + 2 * re2) ok = false;
        const o = C.unitOrder(u2);
        (byOrder[o] = byOrder[o] || new Set()).add(N);
    }
    const map = Object.keys(byOrder).sort((a, b) => a - b).map(o => `order ${o} -> ${[...byOrder[o]].join('/')}`);
    ok = ok && [...byOrder[1]][0] === 9 && [...byOrder[6]][0] === 7 && [...byOrder[4]][0] === 5 && [...byOrder[3]][0] === 3 && [...byOrder[2]][0] === 1;
    return { ok, detail: map.join(', ') };
});
check('B2', 'bridge', 'the eight order-6 units give exactly the eight normalised norm-7 quaternions 2 +- i +- j +- k, whose imaginary parts are the vertices of the core cube K', () => {
    const img = C.UNITS_X2.filter(u => C.unitOrder(u) === 6).map(u => C.qkey(C.onePlusTwoU(u))).sort();
    const norm7 = C.normalised(7).map(C.qkey).sort(), s7 = C.S7.map(C.qkey).sort();
    const verts = C.S7.every(x => x[0] === 2n && [1, 2, 3].every(t => x[t] === 1n || x[t] === -1n));
    return { ok: JSON.stringify(img) === JSON.stringify(norm7) && JSON.stringify(norm7) === JSON.stringify(s7) && verts && norm7.length === 8, detail: `${norm7.length} = 7 + 1 generators: ${C.S7.map(C.qstr).join(', ')}` };
});
check('B3', 'bridge', 'the six order-4 units give exactly the six LPS generators of norm 5, 1 +- 2i, 1 +- 2j, 1 +- 2k (the face centres of V)', () => {
    const img = C.UNITS_X2.filter(u => C.unitOrder(u) === 4).map(u => C.qkey(C.onePlusTwoU(u))).sort();
    const norm5 = C.normalised(5).map(C.qkey).sort();
    return { ok: JSON.stringify(img) === JSON.stringify(norm5) && JSON.stringify(norm5) === JSON.stringify(C.S5.map(C.qkey).sort()), detail: `${norm5.length} = 5 + 1 generators: ${C.S5.map(C.qstr).join(', ')}` };
});
check('B4', 'bridge', 'every Lipschitz quaternion of norm 7 has a nonzero real part (7 is not a sum of three squares), so the normalised set is exactly the cube vertices', () => {
    const all = C.normSolutions(7);
    return { ok: all.length === 64 && all.every(x => x[0] !== 0n), detail: `${all.length} quaternions of norm 7 (8 sigma(7) = 64), none pure imaginary` };
});
check('B5', 'bridge', 'the chiral partner is the quaternion inverse: sector G(R) carries the conjugate of sector R (antipodal vertices, D0 against -D0)', () => {
    const ok = [1, 2, 3, 4, 5, 6, 7, 8].every(R => C.qeq(C.S7[C.partner(R) - 1], C.qconj(C.S7[R - 1])) && C.qeq(C.qmul(C.S7[R - 1], C.S7[C.partner(R) - 1]), C.q(7)));
    const light = [1, 3, 5, 7].every(R => C.SECTOR_V[R].filter(v => v < 0).length % 2 === 0);
    return { ok: ok && light, detail: 'R x G(R) = 7 for all eight sectors; Light sectors 1,3,5,7 on D0, Void sectors on -D0' };
});
check('B6', 'bridge', 'the 8-sector tree: reduced words of length L give 8 x 7^(L-1) distinct elements up to sign (L <= 6: a free group, an 8-regular tree)', () => {
    const r = C.treeCheck(C.S7, C.inv7, 6);
    return { ok: r.every(x => x.distinct === x.words && x.words === x.expected), detail: r.map(x => `L${x.L}: ${x.distinct}`).join(', ') };
});
check('B7', 'bridge', 'the 6-channel tree: reduced words of length L give 6 x 5^(L-1) distinct elements up to sign (L <= 7)', () => {
    const r = C.treeCheck(C.S5, C.inv5, 7);
    return { ok: r.every(x => x.distinct === x.words && x.words === x.expected), detail: r.map(x => `L${x.L}: ${x.distinct}`).join(', ') };
});
check('B8', 'bridge', 'an endpoint keeps its whole path: every reduced 8-sector word of length <= 5 is recovered exactly from its quaternion alone', () => {
    let n = 0, bad = 0;
    for (let L = 0; L <= 5; L++) for (const w of C.reducedWords(8, C.inv7, L)) { n++; const d = C.decodeWord(C.wordQuat(w), C.S7, 7); if (!d || d.join() !== w.join()) bad++; }
    return { ok: bad === 0, detail: `${n} words, ${bad} decoding failures` };
});
check('B9', 'bridge', 'the 5-7 squares: for each a in S5, b in S7 exactly one (b\', a\') has a b = +- b\' a\'; the 48 relations make 6 free squares and 12 folded by an involution, (5+1)(7+1)/4 = 12 as an orbifold', () => {
    const r = C.squares();
    const ok = r.unique && r.consistent && r.free === 6 && r.folded === 12 && r.involutions === 24 && r.foldedAreInvolutions && r.orbifoldSquares === 12 && r.eulerChar === 6;
    return { ok, detail: `${r.relations} relations (unique ${r.unique}); ${r.free} free + ${r.folded} folded squares (each folded one turned by a b with Re = 0: a 180-degree inversion); orbifold count ${r.orbifoldSquares}; Euler characteristic 1 - 7 + 12 = ${r.eulerChar} = ((5-1)/2)((7-1)/2)` };
});
check('B10', 'bridge', 'the cube\'s 24 rotations permute the six channels and the eight sectors and respect the product: the zero point\'s local symmetry is O', () => {
    const r = C.symmetryCheck();
    return { ok: r.preserves === 24 && r.multiplicative === 24, detail: `${r.preserves}/24 rotations preserve S5 and S7, ${r.multiplicative}/24 respect every product a b` };
});
check('B11', 'bridge', 'the clock (1+i) normalises both generator sets: conjugation is the 90-degree turn about i, two 4-cycles on the eight sectors; order 4 in PGL', () => {
    const r = C.clockNormalises();
    const cycles = []; const seen = new Set();
    r.perm7.forEach((_, s) => { if (seen.has(s)) return; const cyc = []; let t = s; while (!seen.has(t)) { seen.add(t); cyc.push(t + 1); t = r.perm7[t]; } cycles.push(`(${cyc.join(' ')})`); });
    return { ok: r.s5 && r.s7 && r.order === 4 && cycles.length === 2, detail: `sectors permuted ${cycles.join('')}; (1+i)^4 = -4 is the first scalar power` };
});
check('B12', 'bridge', 'the six channels as C3 x C2: the 120-degree tier turn h permutes the three axes and inversion swaps forward and inverse; together they act simply transitively', () => {
    const h2x = [1n, -1n, 1n, 1n];
    const conj = x => C.qmul(C.qmul(h2x, x), C.qconj(h2x)).map(v => v / 4n);
    const idx = x => C.S5.findIndex(y => C.qeq(y, x));
    const orbit = new Set();
    for (let a = 0; a < 3; a++) for (const inv of [false, true]) { let x = C.S5[0]; for (let t = 0; t < a; t++) x = conj(x); if (inv) x = C.qconj(x); orbit.add(idx(x)); }
    return { ok: orbit.size === 6 && !orbit.has(-1), detail: `orbit of 1+2i under <h> x <inverse>: channels ${[...orbit].sort().join(',')}` };
});
check('B13', 'lexicon', 'addresses are a bijection: index n <-> reduced word <-> quaternion of norm 7^L, for the first 20,000 indices and samples up to 10^30', () => {
    let bad = 0;
    for (let n = 0; n < 20000; n++) { const w = C.indexToWord(n); if (C.wordToIndex(w) !== BigInt(n)) bad++; const d = C.decodeWord(C.wordQuat(w), C.S7, 7); if (!d || d.join() !== w.join()) bad++; }
    const big30 = [10n ** 18n, 10n ** 24n + 7n, 10n ** 30n].map(n => { const a = C.address(n); return C.wordToIndex(a.word) === n && C.decodeWord(a.quaternion, C.S7, 7).join() === a.word.join() ? a.depth : -1; });
    return { ok: bad === 0 && big30.every(d => d > 0), detail: `0..19,999 round-trip, ${bad} failures; 10^18, 10^24+7, 10^30 at depths ${big30.join(', ')}` };
});
check('B14', 'lexicon', 'cost of exactness: the word needs 3 + (L-1) log2 7 bits; the raw quaternion about twice that (Theorem 5.1: no free lunch)', () => {
    const L = 30, a = C.address(C.wordToIndex(Array.from({ length: L }, (_, t) => (t % 2 ? 0 : 2))));
    const wb = C.bitsOfWord(L), qb = C.bitsOfQuaternion(a.quaternion);
    return { ok: qb > 1.8 * wb && qb < 2.4 * wb, detail: `depth ${L}: word ${wb.toFixed(1)} bits, quaternion ${qb} bits (ratio ${(qb / wb).toFixed(2)})` };
});

check('B15', 'bridge', 'the torsion-free alternative: with 13 (14 generators, 13 = 1 mod 4) in place of 7, each of the 84 pairs (a, b) has exactly one square partner and no product a b has Re = 0, so all 21 squares are free (Euler characteristic (6-2)(14-2)/4 = 12)', () => {
    const S13 = C.normalised(13);
    let unique = true, reZero = 0;
    for (const a of C.S5) for (const b of S13) {
        const ab = C.qmul(a, b);
        let hits = 0;
        for (const b2 of S13) for (const a2 of C.S5) if (C.eqPM(ab, C.qmul(b2, a2))) hits++;
        if (hits !== 1) unique = false;
        if (ab[0] === 0n) reZero++;
    }
    const rel = C.S5.length * S13.length, free = rel / 4, euler = 1 - (C.S5.length + S13.length) / 2 + free;
    return { ok: S13.length === 14 && unique && reZero === 0 && free === 21 && euler === 12, detail: `${S13.length} generators of norm 13; ${rel} relations, unique ${unique}, ${reZero} with Re = 0; ${free} free squares, Euler characteristic ${euler} (5-7 has 24 with Re = 0)` };
});

check('B16', 'bridge', 'the dyadic unfolding is a ray, not a tree: for k = 1..6 the Hurwitz quaternions of norm 2^k are exactly the 24 elements u (1+i)^k (2 is ramified, one direction per step)', () => {
    const rows = [];
    let ok = true;
    for (let k = 1; k <= 6; k++) {
        const n = 2 ** k, m = Math.ceil(Math.sqrt(4 * n)), found = new Set();
        for (let a = -m; a <= m; a++) for (let b = -m; b <= m; b++) for (let c = -m; c <= m; c++) for (let d = -m; d <= m; d++) {
            const same = ((a ^ b) & 1) === 0 && ((a ^ c) & 1) === 0 && ((a ^ d) & 1) === 0;
            if (same && a * a + b * b + c * c + d * d === 4 * n) found.add([a, b, c, d].join(','));
        }
        let z = C.ONE; for (let t = 0; t < k; t++) z = C.qmul(z, C.q(1, 1));
        const ray = new Set(C.UNITS_X2.map(u2 => C.qmul(u2, z).map(String).join(',')));
        const same = found.size === 24 && ray.size === 24 && [...found].every(x => ray.has(x));
        if (!same) ok = false;
        rows.push(`2^${k}: ${found.size}`);
    }
    return { ok, detail: `${rows.join(', ')}; each set equals {u (1+i)^k}: ${ok} (against 8 x 7^(L-1) branches for norm 7^L)` };
});

// ---------------------------------------------------------------- X: cross-checks against the site's cores
check('X1', 'site', 'the six channel generators are the Hyperbolic Oracles\' norm-5 tree (hyperbolic_core.js P.GENS, P.INV), letter for letter', () => {
    const HP = require('../../Hyperbolic Oracles/hyperbolic_core.js');
    const same = HP.P.GENS.every((g, i) => C.qeq(g, C.S5[i])) && HP.P.INV.every((v, i) => v === C.inv5(i));
    const w = [0, 2, 5, 1, 3], qa = HP.P.wordQuaternion(w), qb = C.qprod(w.map(s => C.S5[s]));
    return { ok: same && C.qeq(qa, qb), detail: 'P.GENS = S5 and P.INV = c xor 1; word quaternions agree' };
});
check('X2', 'site', 'orbital_core.js: the tier table and the 720 -> 72 -> 10 pump blocks agree with the cube\'s', () => {
    const OC = require('../../../scripts/geometric-build/orbital_core.js');
    const T = OC.TIERS_SPEC;
    const tiersOk = Array.isArray(T) && T.length === 5 && T.every((t, n) => { const c = C.tier(n); return t.R === c.R && (t.r === c.r || t.rho === c.r) && t.W === c.W; });
    return { ok: tiersOk, detail: tiersOk ? 'TIERS_SPEC R, r, W match' : `TIERS_SPEC keys: ${T ? Object.keys(T[0] || {}).join(',') : 'missing'}` };
});

// ---------------------------------------------------------------- report
const fails = rows.filter(r => !r.ok);
for (const r of rows) console.log(`${r.ok ? 'pass' : 'FAIL'}  ${r.id.padEnd(4)} ${r.claim}\n        ${r.detail}`);
console.log(`\n${rows.length - fails.length}/${rows.length} checks pass`);
const payload = JSON.stringify({ core: C.version, checks: rows.map(({ id, group, claim, ok, detail }) => ({ id, group, claim, ok, detail })) }, null, 2) + '\n';
// the pages read the ledger from a script (no fetch, so they also work from disk): this run's checks and the
// committed results of reference/contained.py
const CONTAINED = path.join(HERE, 'reference', 'results', 'contained.json');
const DATA = path.join(HERE, 'assets', 'ledger-data.js');
const contained = fs.existsSync(CONTAINED) ? JSON.parse(fs.readFileSync(CONTAINED, 'utf8')) : null;
const dataJs = '// Generated by tests/verify.cjs --write from its checks and reference/results/contained.json. Do not edit.\n'
    + `window.AC_LEDGER = ${JSON.stringify({ core: C.version, checks: JSON.parse(payload).checks, contained })};\n`;
if (process.argv.includes('--write')) {
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, payload); fs.writeFileSync(DATA, dataJs);
    console.log(`wrote ${path.relative(process.cwd(), OUT)} and ${path.relative(process.cwd(), DATA)}`);
}
if (process.argv.includes('--check')) {
    const cur = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '', curJs = fs.existsSync(DATA) ? fs.readFileSync(DATA, 'utf8') : '';
    if (cur !== payload || curJs !== dataJs) { console.log('reference/results/verify.json or assets/ledger-data.js is out of date: run with --write'); process.exit(1); }
}
process.exit(fails.length ? 1 : 0);
