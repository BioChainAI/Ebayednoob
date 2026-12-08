// The Abrahamic Cube: the exact core.
//
// Everything the hub, the analysis and the engine page claim about the cube is computed here, in exact integer
// arithmetic (BigInt), and checked by tests/verify.cjs. It runs in the browser (window.ACCore) and in Node (require).
//
// Conventions
//   * A quaternion is an array [a, b, c, d] of BigInt meaning a + b i + c j + d k (Lipschitz, integer coordinates).
//     Hurwitz quaternions with half-integer coordinates are held doubled ("x2" in the name): 2u has integer coordinates.
//   * Rational quaternions (for the holonomy checks) are { n: [a, b, c, d], d } with a positive BigInt denominator.
//   * Two quaternions are the same point of PGL / SO(3) when they differ by a nonzero rational scalar; for elements of
//     equal norm that means "equal up to sign" (eqPM).
//   * Sectors are numbered 1..8 as on the 2D square; the chiral partner of sector R is G(R) = ((6 - R) mod 8) + 1.
//
// Sections: 1 quaternions; 2 the 8-step clock (1+i); 3 the chiral inversion move; 4 the 2D square (involution, fold);
// 5 the 72-slot register and the pump holonomy; 6 Hurwitz units and the parity group; 7 the tiers; 8 the bridge:
// u -> 1 + 2u, the norm-5 and norm-7 trees, the 5-7 squares and the cube's symmetry; 9 lexicon addresses;
// 10 the interaction-point ledger.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.ACCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    // ============================================================ 1. quaternions (exact)
    const B = x => BigInt(x);
    const absB = a => (a < 0n ? -a : a);
    function gcdB(a, b) { a = absB(a); b = absB(b); while (b) { [a, b] = [b, a % b]; } return a; }
    const q = (a, b = 0, c = 0, d = 0) => [B(a), B(b), B(c), B(d)];
    const ONE = q(1);
    function qmul(x, y) {
        const [a1, b1, c1, d1] = x, [a2, b2, c2, d2] = y;
        return [
            a1 * a2 - b1 * b2 - c1 * c2 - d1 * d2,
            a1 * b2 + b1 * a2 + c1 * d2 - d1 * c2,
            a1 * c2 - b1 * d2 + c1 * a2 + d1 * b2,
            a1 * d2 + b1 * c2 - c1 * b2 + d1 * a2,
        ];
    }
    const qconj = x => [x[0], -x[1], -x[2], -x[3]];
    const qneg = x => x.map(v => -v);
    const qadd = (x, y) => x.map((v, i) => v + y[i]);
    const qscale = (x, s) => x.map(v => v * B(s));
    const qnorm = x => x.reduce((s, v) => s + v * v, 0n);
    const qeq = (x, y) => x.every((v, i) => v === y[i]);
    const eqPM = (x, y) => qeq(x, y) || qeq(x, qneg(y));
    const qcontent = x => x.reduce((g, v) => gcdB(g, v), 0n);
    const isScalar = x => x[1] === 0n && x[2] === 0n && x[3] === 0n;
    const qprod = list => list.reduce((acc, x) => qmul(acc, x), ONE);
    const qkey = x => x.join(',');
    // the sign-normalised key: x and -x share it (first nonzero coordinate made positive)
    function pmKey(x) {
        const first = x.find(v => v !== 0n);
        return qkey(first !== undefined && first < 0n ? qneg(x) : x);
    }
    const qstr = x => {
        const parts = [];
        const names = ['', 'i', 'j', 'k'];
        x.forEach((v, i) => {
            if (v === 0n) return;
            const mag = absB(v), sign = v < 0n ? '-' : (parts.length ? '+' : '');
            parts.push(sign + (i && mag === 1n ? '' : String(mag)) + names[i]);
        });
        return parts.length ? parts.join('') : '0';
    };

    // rational quaternions with a common denominator
    function rq(n, d = 1n) {
        let den = B(d), num = n.map(B);
        if (den < 0n) { den = -den; num = num.map(v => -v); }
        const g = gcdB(num.reduce((a, v) => gcdB(a, v), 0n), den) || 1n;
        return { n: num.map(v => v / g), d: den / g };
    }
    const rmul = (x, y) => rq(qmul(x.n, y.n), x.d * y.d);
    // inverse of a nonzero rational quaternion: conj / norm
    function rinv(x) { const N = qnorm(x.n); return rq(qscale(qconj(x.n), x.d * x.d), N * x.d); }
    const req = (x, y) => x.d === y.d && qeq(x.n, y.n);
    const rIsOne = x => x.d === 1n && qeq(x.n, ONE);
    // a rational unit quaternion from a rational point p of R^3 (inverse stereographic projection): no square roots
    function unitFromPoint(px, py, pz, den) {
        const D = B(den), X = B(px), Y = B(py), Z = B(pz);
        const s = X * X + Y * Y + Z * Z, dd = D * D;
        return rq([dd - s, 2n * X * D, 2n * Y * D, 2n * Z * D], dd + s);
    }

    // ============================================================ 2. the 8-step clock: (1+i)^k
    // Gaussian integers as [re, im]
    const gmul = (x, y) => [x[0] * y[0] - x[1] * y[1], x[0] * y[1] + x[1] * y[0]];
    function gpow(z, k) { let r = [1n, 0n]; for (let t = 0; t < k; t++) r = gmul(r, z); return r; }
    const ONE_PLUS_I = [1n, 1n];
    // (1+i)^k divided by the gcd of its coordinates: the projective state (two signed bits per coordinate)
    function clockState(k) {
        const z = gpow(ONE_PLUS_I, k), g = gcdB(z[0], z[1]) || 1n;
        return { raw: z, reduced: [z[0] / g, z[1] / g], gcd: g };
    }
    // (1+i)^k = 2^floor(k/2) * i^floor(k/2) * (1+i)^(k mod 2): an unbounded scale register and a 3-bit phase
    function clockSplit(k) {
        const e = Math.floor(k / 2), iPow = [[1n, 0n], [0n, 1n], [-1n, 0n], [0n, -1n]][e % 4];
        const phase = k % 2 ? gmul(iPow, ONE_PLUS_I) : iPow;
        return { scaleExp: e, phase, phaseIndex: ((k % 8) + 8) % 8 };
    }
    // spread of the spinor angle k*pi/4 against 1: s = b^2 / (a^2 + b^2), rational, no square roots
    function clockSpread(k) {
        const { reduced: [a, b] } = clockState(k);
        const num = b * b, den = a * a + b * b, g = gcdB(num, den) || 1n;
        return [num / g, den / g];
    }

    // ============================================================ 3. the chiral inversion move
    // Coaxial form: rotations about one axis; the spinor angle is half the spatial angle. The four moves are
    // +90, +180, -90, +180 degrees of space, i.e. spinor phases e^{i pi/4}, i, e^{-i pi/4}, i. Projectively exact:
    // (1+i), i, (1-i), i multiply to (1+i) i (1-i) i = -2, a negative scalar of norm 2^2/... -> the -1 sheet.
    function coaxialPass(passes = 1) {
        const moves = [[1n, 1n], [0n, 1n], [1n, -1n], [0n, 1n]];
        let z = [1n, 0n], scale = 1n;
        for (let p = 0; p < passes; p++) for (const m of moves) { z = gmul(m, z); scale *= m[0] * m[0] + m[1] * m[1]; }
        // the product has norm `scale`; it is a real scalar r with r^2 = scale, and its sign is the sheet
        return { product: z, isScalar: z[1] === 0n, sheet: z[0] > 0n ? +1 : -1, spatialDeg: 360 * passes };
    }
    // Non-abelian form: u = (1+k) (a +90 degree turn about z, projectively) and i (a 180 degree flip about x).
    // i u i u = (1+k)-scaled -1: projectively the identity rotation, on the -1 sheet.
    function nonAbelianPass(passes = 1) {
        const u = q(1, 0, 0, 1), flip = q(0, 1, 0, 0);
        let x = ONE;
        for (let p = 0; p < passes; p++) x = qmul(qmul(qmul(qmul(flip, u), flip), u), x);
        return { product: x, isScalar: isScalar(x), sheet: x[0] > 0n ? +1 : -1 };
    }

    // ============================================================ 4. the 2D square
    const partner = R => ((((6 - R) % 8) + 8) % 8) + 1;
    // the eight green flaps (D2 minus the core S1), keyed by their green value, and the four quadrants of S1
    const GREEN = {
        6: [[-1, 0], [-1, 1], [-2, 0]], 5: [[-1, 1], [0, 1], [0, 2]], 4: [[0, 1], [1, 1], [0, 2]], 3: [[1, 1], [1, 0], [2, 0]],
        2: [[1, 0], [1, -1], [2, 0]], 1: [[1, -1], [0, -1], [0, -2]], 8: [[0, -1], [-1, -1], [0, -2]], 7: [[-1, -1], [-1, 0], [-2, 0]],
    };
    const QUAD = { NW: [[-1, 0], [0, 0], [0, 1], [-1, 1]], NE: [[0, 0], [1, 0], [1, 1], [0, 1]], SE: [[0, -1], [1, -1], [1, 0], [0, 0]], SW: [[-1, -1], [0, -1], [0, 0], [-1, 0]] };
    // the eight outer 1/16 squares and their rigid SE(2) motions, as on the engine page (c0 -> c1 with an SVG rotation)
    const FOLDS = [
        { step: 1, x: -3, y: 0, rail: 'none', dx: 2, dy: 0, target: 'NW' },
        { step: 2, x: -1, y: 2, rail: 'none', dx: 1, dy: -2, target: 'NE' },
        { step: 3, x: 0, y: 2, rail: 'blue', halves: [{ pts: [[0, 2], [0, 3], [1, 3]], c1: [-1, 4], rot: 180, target: 5 }, { pts: [[0, 2], [1, 2], [1, 3]], c1: [1, 4], rot: 90, target: 4 }] },
        { step: 4, x: 2, y: 0, rail: 'red', halves: [{ pts: [[2, 0], [2, 1], [3, 1]], c1: [4, 1], rot: -90, target: 3 }, { pts: [[2, 0], [3, 0], [3, 1]], c1: [4, -1], rot: 180, target: 2 }] },
        { step: 5, x: 2, y: -1, rail: 'none', dx: -2, dy: 0, target: 'SE' },
        { step: 6, x: 0, y: -3, rail: 'red', halves: [{ pts: [[0, -3], [0, -2], [1, -2]], c1: [1, -4], rot: 0, target: 1 }, { pts: [[0, -3], [1, -3], [1, -2]], c1: [-1, -4], rot: -90, target: 8 }] },
        { step: 7, x: -1, y: -3, rail: 'none', dx: 0, dy: 2, target: 'SW' },
        { step: 8, x: -3, y: -1, rail: 'blue', halves: [{ pts: [[-3, -1], [-3, 0], [-2, 0]], c1: [-4, 1], rot: 180, target: 6 }, { pts: [[-3, -1], [-2, -1], [-2, 0]], c1: [-4, -1], rot: -90, target: 7 }] },
    ]; // c1 is three times the target centroid (all centroids are thirds)
    // math-frame rotation for an SVG rotation (SVG's y axis points down, so SVG +theta is math -theta)
    function rotMath(svgDeg, [x, y]) {
        switch (((-svgDeg % 360) + 360) % 360) {
            case 0: return [x, y];
            case 90: return [-y, x];
            case 180: return [-x, -y];
            case 270: return [y, -x];
            default: throw new RangeError('rotation not a multiple of 90 degrees');
        }
    }
    const setKey = pts => pts.map(p => p.join(',')).sort().join(' ');
    // Apply every fold motion exactly (coordinates times 3) and report where each piece lands.
    function foldImages() {
        const out = [];
        for (const f of FOLDS) {
            if (f.rail === 'none') {
                const pts = [[f.x, f.y], [f.x + 1, f.y], [f.x + 1, f.y + 1], [f.x, f.y + 1]].map(([x, y]) => [x + f.dx, y + f.dy]);
                out.push({ step: f.step, piece: 'square', image: pts, target: f.target, ok: setKey(pts) === setKey(QUAD[f.target]) });
            } else {
                for (const h of f.halves) {
                    const c0 = h.pts.reduce((s, p) => [s[0] + p[0], s[1] + p[1]], [0, 0]); // 3 x centroid
                    const img = h.pts.map(([x, y]) => {
                        const r = rotMath(h.rot, [3 * x - c0[0], 3 * y - c0[1]]);
                        return [(r[0] + h.c1[0]) / 3, (r[1] + h.c1[1]) / 3];
                    });
                    out.push({ step: f.step, piece: f.rail + ' half', image: img, target: h.target, ok: setKey(img) === setKey(GREEN[h.target]) });
                }
            }
        }
        return out;
    }
    // point in a closed convex polygon (exact, rational coordinates as numerator/denominator pairs scaled to integers)
    function inside(poly, [px, py]) {
        let sign = 0;
        for (let i = 0; i < poly.length; i++) {
            const [ax, ay] = poly[i], [bx, by] = poly[(i + 1) % poly.length];
            const cr = (bx - ax) * (py - ay) - (by - ay) * (px - ax);
            if (cr === 0) return 'edge';
            const s = cr > 0 ? 1 : -1;
            if (sign && s !== sign) return false;
            sign = s;
        }
        return true;
    }
    // Every cell of the arrangement x, y, x +- y in Z meets the sample grid (k + 1/2)/8, so "each sample covered once
    // and the areas sum to 8" proves the twelve images tile D2 = {|x| + |y| <= 2} with no gap and no overlap.
    function foldTilesDiamond() {
        const pieces = foldImages().map(p => p.image);
        let samples = 0, bad = 0;
        for (let i = -16; i < 16; i++) for (let j = -16; j < 16; j++) {
            const pt = [(2 * i + 1) / 16, (2 * j + 1) / 16];
            const inD = Math.abs(pt[0]) + Math.abs(pt[1]) < 2;
            const hits = pieces.filter(p => inside(p, pt) === true).length;
            if (inD) { samples++; if (hits !== 1) bad++; } else if (hits) bad++;
        }
        const area2 = pieces.reduce((s, p) => s + Math.abs(p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * y; }, 0)), 0);
        return { pieces: pieces.length, samples, bad, area: area2 / 2, ok: bad === 0 && area2 / 2 === 8 };
    }

    // ============================================================ 5. the 72-slot register and the pump holonomy
    function blocks(slots = 72, parts = 10) {
        const sizes = new Array(parts).fill(0);
        for (let m = 0; m < slots; m++) sizes[Math.floor((parts * m) / slots)]++;
        return sizes;
    }
    // a seeded generator (splitmix32) for reproducible test chains
    function splitmix32(seed) {
        let s = seed >>> 0;
        return () => { s = (s + 0x9e3779b9) >>> 0; let z = s; z = Math.imul(z ^ (z >>> 16), 0x85ebca6b) >>> 0; z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35) >>> 0; return ((z ^ (z >>> 16)) >>> 0) / 4294967296; };
    }
    function randomUnitChain(n, seed = 7, den = 97) {
        const rnd = splitmix32(seed), r = () => Math.floor(rnd() * 2 * den) - den;
        return Array.from({ length: n }, () => unitFromPoint(r(), r(), r(), den));
    }
    // Lemma 12 as the cube document states it: 720 fine states, deltas dq_n = q_n q_{n-1}^{-1} with the open (dq_0 = 1)
    // or cyclic (dq_0 = q_0 q_719^{-1}) convention, 72 blocks of 10, the inverse layer in right-acting order.
    function pumpHolonomy(chain, cyclic = false) {
        const n = chain.length, inv = chain.map(rinv), one = rq(ONE);
        const dq = chain.map((x, t) => (t === 0 ? (cyclic ? rmul(chain[0], inv[n - 1]) : one) : rmul(x, inv[t - 1])));
        // Q12: the left-acting product dq_{n-1} ... dq_0
        let Q12 = one; for (let t = 0; t < n; t++) Q12 = rmul(dq[t], Q12);
        const blockLen = 10, nb = n / blockLen, dQ = [];
        for (let m = 0; m < nb; m++) { let P = one; for (let t = m * blockLen; t < (m + 1) * blockLen; t++) P = rmul(dq[t], P); dQ.push(P); }
        // telescoping: each block is q_{10m+9} q_{10m-1}^{-1} (with q_{-1} = q_0 in the open convention)
        const telescopes = dQ.every((P, m) => req(P, rmul(chain[m * blockLen + blockLen - 1], m === 0 ? (cyclic ? inv[n - 1] : inv[0]) : inv[m * blockLen - 1])));
        // Q10: delta_0 delta_1 ... delta_71 with delta_m = dQ_m^{-1}
        let Q10 = one; for (const P of dQ) Q10 = rmul(Q10, rinv(P));
        const Q8 = Q10, H = rmul(rmul(Q8, Q10), Q12);
        return { Q12, Q10, H, telescopes, inverseLayer: rIsOne(rmul(Q10, Q12)), HisEndpoint: req(H, rmul(chain[0], inv[n - 1])), HisOne: rIsOne(H) };
    }
    // single-erasure recovery in a closing group of four: H1 H2 H3 H4 = 1
    function erasureRecovery(H1, H2, H3) {
        const H4 = rinv(rmul(rmul(H1, H2), H3));
        const closes = rIsOne(rmul(rmul(rmul(H1, H2), H3), H4));
        const back = [
            rinv(rmul(rmul(H2, H3), H4)),                    // H1 = (H2 H3 H4)^-1
            rmul(rmul(rinv(H1), rinv(H4)), rinv(H3)),        // H2 = H1^-1 H4^-1 H3^-1
            rinv(rmul(rmul(H4, H1), H2)),                    // H3 = (H4 H1 H2)^-1
        ];
        return { closes, recovered: [req(back[0], H1), req(back[1], H2), req(back[2], H3)] };
    }

    // ============================================================ 6. Hurwitz units (doubled) and the parity group
    // The 24 units of the Hurwitz order: +-1, +-i, +-j, +-k and (+-1 +-i +-j +-k)/2. Held doubled.
    const UNITS_X2 = (() => {
        const out = [];
        for (let a = 0; a < 4; a++) for (const s of [2n, -2n]) { const v = [0n, 0n, 0n, 0n]; v[a] = s; out.push(v); }
        for (let m = 0; m < 16; m++) out.push([0, 1, 2, 3].map(t => ((m >> t) & 1 ? -1n : 1n)));
        return out;
    })();
    const umul = (x2, y2) => qmul(x2, y2).map(v => v / 2n); // (2u)(2v)/2 = 2(uv)
    function unitOrder(x2) { let p = x2, n = 1; while (!qeq(p, [2n, 0n, 0n, 0n])) { p = umul(p, x2); n++; if (n > 12) return Infinity; } return n; }
    // 24^3 three-step chains collapse to 24 products, each reached by the same number of chains
    function chainCollapse(steps = 3) {
        const count = new Map();
        const rec = (acc, s) => { if (s === steps) { const k = qkey(acc); count.set(k, (count.get(k) || 0) + 1); return; } for (const u of UNITS_X2) rec(umul(acc, u), s + 1); };
        rec([2n, 0n, 0n, 0n], 0);
        const mult = [...count.values()];
        return { chains: 24 ** steps, products: count.size, perProduct: [...new Set(mult)] };
    }

    // ============================================================ 7. the tiers
    const tier = n => ({ n, R: 5 * n * n + 15 * n + 15, r: 2 * n + 4, W: 16 - 2 * n });
    function tierFacts() {
        const T = [0, 1, 2, 3, 4].map(tier);
        const shells = T.map(t => [t.R - t.r, t.R + t.r]);
        const disjoint = shells.every((s, i) => i === 0 || s[0] > shells[i - 1][1]);
        return { tiers: T, shells, disjoint, sumW: T.reduce((s, t) => s + t.W, 0), rPlusW: [...new Set(T.map(t => t.r + t.W))], gap: 11 - 2 * Math.sqrt(3) };
    }

    // ============================================================ 8. the bridge: u -> 1 + 2u and the two trees
    // N(1 + 2u) = 5 + 4 Re(u) for every Hurwitz unit u: the five classes of units (orders 1, 6, 4, 3, 2) go to norms
    // 9, 7, 5, 3, 1. The order-6 units go exactly to the eight normalised elements of norm 7, 2 +- i +- j +- k, whose
    // imaginary parts are the eight vertices of the core cube; the order-4 units go to the six of norm 5,
    // 1 +- 2i, 1 +- 2j, 1 +- 2k, whose imaginary parts are the six face centres of the voxel cube.
    const onePlusTwoU = u2 => [1n + u2[0], u2[1], u2[2], u2[3]];
    // Sectors 1..8 -> S7. Light sectors (odd) sit on the tetrahedron D0 (even number of minus signs), Void sectors on
    // -D0, and the chiral partner G(R) is the antipode: the quaternion inverse. [DESIGN: one of the 384 labellings that
    // carry R + G = 7 (mod 8) to the inverse; this one also carries Light/Void to the two tetrahedra.]
    const SECTOR_V = { 1: [1, 1, 1], 6: [-1, -1, -1], 3: [1, -1, -1], 4: [-1, 1, 1], 5: [-1, 1, -1], 2: [1, -1, 1], 7: [-1, -1, 1], 8: [1, 1, -1] };
    const S7 = [1, 2, 3, 4, 5, 6, 7, 8].map(R => q(2, ...SECTOR_V[R]));
    // Channels 0..5 -> S5: +i, -i, +j, -j, +k, -k faces. Channel c's inverse is c ^ 1.
    const S5 = [q(1, 2), q(1, -2), q(1, 0, 2), q(1, 0, -2), q(1, 0, 0, 2), q(1, 0, 0, -2)];
    const inv7 = s => partner(s + 1) - 1; // letters 0..7 for sectors 1..8
    const inv5 = c => c ^ 1;
    // all Lipschitz quaternions of norm p, and the normalised ones (LPS: p = 1 mod 4: a odd > 0, b, c, d even;
    // p = 3 mod 4: a even and a > 0, or a = 0 and the first nonzero coordinate positive)
    function normSolutions(p) {
        const out = [], m = Math.floor(Math.sqrt(p));
        for (let a = -m; a <= m; a++) for (let b = -m; b <= m; b++) for (let c = -m; c <= m; c++) for (let d = -m; d <= m; d++) if (a * a + b * b + c * c + d * d === p) out.push(q(a, b, c, d));
        return out;
    }
    function normalised(p) {
        return normSolutions(p).filter(x => {
            const [a, b, c, d] = x.map(Number);
            if (p % 4 === 1) return a > 0 && a % 2 !== 0 && b % 2 === 0 && c % 2 === 0 && d % 2 === 0;
            if (a % 2 !== 0) return false;
            if (a > 0) return true;
            if (a < 0) return false;
            const first = [b, c, d].find(v => v !== 0);
            return first > 0;
        });
    }
    // reduced words over an alphabet with an inverse map, as letter arrays
    function* reducedWords(size, inv, len) {
        if (len === 0) { yield []; return; }
        for (const w of reducedWords(size, inv, len - 1)) for (let s = 0; s < size; s++) if (!w.length || s !== inv(w[w.length - 1])) yield [...w, s];
    }
    // the free-group check: all reduced words of each length give distinct elements up to sign
    function treeCheck(gens, inv, maxLen) {
        const rows = [];
        for (let L = 1; L <= maxLen; L++) {
            const seen = new Set(); let words = 0;
            for (const w of reducedWords(gens.length, inv, L)) { words++; seen.add(pmKey(qprod(w.map(s => gens[s])))); }
            rows.push({ L, words, distinct: seen.size, expected: gens.length * (gens.length - 1) ** (L - 1) });
        }
        return rows;
    }
    // decode a primitive quaternion of norm p^L into its reduced word: at each step exactly one generator g has
    // conj(g) x = 0 (mod p), and x = g y
    function decodeWord(x, gens, p) {
        const P = B(p), word = [];
        let cur = x;
        while (qnorm(cur) > 1n) {
            const hits = [];
            gens.forEach((g, s) => { const y = qmul(qconj(g), cur); if (y.every(v => v % P === 0n)) hits.push([s, y.map(v => v / P)]); });
            if (hits.length !== 1) return null;
            word.push(hits[0][0]); cur = hits[0][1];
        }
        return qeq(cur, ONE) ? word : (qeq(cur, qneg(ONE)) ? word : null);
    }
    // the 5-7 commutation: for each (a, b) in S5 x S7 the unique (b', a') in S7 x S5 with a b = +-b' a'
    function squares() {
        const rel = [];
        for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) {
            const x = qmul(S5[i], S7[j]), hits = [];
            for (let jj = 0; jj < 8; jj++) for (let ii = 0; ii < 6; ii++) if (eqPM(qmul(S7[jj], S5[ii]), x)) hits.push([jj, ii]);
            rel.push({ a: i, b: j, hits });
        }
        const unique = rel.every(r => r.hits.length === 1);
        // a geometric square shows up as four relations: (a,b), (a', b^-1), (a^-1, b'), (a'^-1, b'^-1)
        const find = (a, b) => rel.find(r => r.a === a && r.b === b);
        const orbitOf = r => {
            const [bp, ap] = r.hits[0];
            return [[r.a, r.b], [ap, inv7(r.b)], [inv5(r.a), bp], [inv5(ap), inv7(bp)]].map(([a, b]) => `${a}.${b}`).sort().join('|');
        };
        const orbits = unique ? new Set(rel.map(orbitOf)) : new Set();
        // each orbit member must itself be a relation with the same partners (consistency of the four corners)
        const consistent = unique && rel.every(r => { const [bp, ap] = r.hits[0], s = find(ap, inv7(r.b)); return s && s.hits[0][0] === inv7(bp) && s.hits[0][1] === r.a; });
        // A square whose corners collapse to two is turned half a turn by g = a b with Re(g) = 0: g^2 is a scalar,
        // an involution of the lattice (a 180-degree inversion). Since 7 = 3 (mod 4) the lattice has this torsion, so
        // the quotient is an orbifold: free squares count 1, folded ones 1/2, and the total is (5+1)(7+1)/4.
        const sizes = [...orbits].map(o => o.split('|').filter((v, i, arr) => arr.indexOf(v) === i).length);
        const free = sizes.filter(n => n === 4).length, folded = sizes.filter(n => n === 2).length;
        const involutions = rel.filter(r => qmul(S5[r.a], S7[r.b])[0] === 0n).length;
        const foldedAreInvolutions = unique && [...orbits].every(o => { const m = o.split('|'); if (new Set(m).size !== 2) return true; const [a, b] = m[0].split('.').map(Number); return qmul(S5[a], S7[b])[0] === 0n; });
        return { relations: rel.length, unique, consistent, orbits: orbits.size, free, folded, involutions, foldedAreInvolutions, orbifoldSquares: free + folded / 2, eulerChar: 1 - 7 + free + folded / 2, list: unique ? [...orbits] : [] };
    }
    // the 24 rotations of the cube as signed permutation matrices with determinant +1
    const ROTATIONS = (() => {
        const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], out = [];
        const parity = p => ((p[0] > p[1]) + (p[0] > p[2]) + (p[1] > p[2])) % 2;
        for (const p of perms) for (let m = 0; m < 8; m++) {
            const s = [0, 1, 2].map(t => ((m >> t) & 1 ? -1 : 1));
            if ((parity(p) ? -1 : 1) * s[0] * s[1] * s[2] === 1) out.push({ p, s });
        }
        return out;
    })();
    const rotate = ({ p, s }, x) => [x[0], B(s[0]) * x[1 + p[0]], B(s[1]) * x[1 + p[1]], B(s[2]) * x[1 + p[2]]];
    function symmetryCheck() {
        const keys = list => new Set(list.map(qkey));
        const k5 = keys(S5), k7 = keys(S7), sq = squares();
        let preserves = 0, multiplicative = 0;
        for (const g of ROTATIONS) {
            if (S5.every(x => k5.has(qkey(rotate(g, x)))) && S7.every(x => k7.has(qkey(rotate(g, x))))) preserves++;
            if (S5.every(a => S7.every(b => qeq(rotate(g, qmul(a, b)), qmul(rotate(g, a), rotate(g, b)))))) multiplicative++;
        }
        return { rotations: ROTATIONS.length, preserves, multiplicative, squares: sq.orbifoldSquares };
    }
    // the clock (1+i) normalises the whole lattice: conjugating by it is the 90-degree turn about the i axis
    function clockNormalises() {
        const c = q(1, 1);
        const conj = x => qmul(qmul(c, x), qconj(c)).map(v => v / 2n);
        const k5 = new Set(S5.map(qkey)), k7 = new Set(S7.map(qkey));
        const perm7 = S7.map(x => S7.findIndex(y => qeq(y, conj(x))));
        return { s5: S5.every(x => k5.has(qkey(conj(x)))), s7: S7.every(x => k7.has(qkey(conj(x)))), perm7, order: (() => { let x = c, n = 1; while (!isScalar(x)) { x = qmul(x, c); n++; } return n; })() };
    }
    // Legendre: an odd prime p = 7 (mod 8) is never a sum of three squares, so its normalised elements have a != 0
    function legendreCheck(limit = 2000) {
        const isPrime = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
        const threeSq = n => { for (let a = 0; a * a <= n; a++) for (let b = a; a * a + b * b <= n; b++) { const r = n - a * a - b * b, c = Math.round(Math.sqrt(r)); if (c * c === r) return true; } return false; };
        let primes = 0, sevens = 0, violations = 0;
        for (let p = 3; p <= limit; p++) if (isPrime(p)) { primes++; const s = p % 8 === 7; if (s) sevens++; if (s === threeSq(p)) violations++; }
        return { limit, primes, sevens, violations };
    }
    // Hurwitz points of norm n: 24 (p + 1) for odd primes p
    function hurwitzCount(n) {
        let c = 0; const m = Math.ceil(Math.sqrt(4 * n));
        for (let a = -m; a <= m; a++) for (let b = -m; b <= m; b++) for (let cc = -m; cc <= m; cc++) for (let d = -m; d <= m; d++) {
            const same = ((a ^ b) & 1) === 0 && ((a ^ cc) & 1) === 0 && ((a ^ d) & 1) === 0; // all even or all odd (doubled)
            if (same && a * a + b * b + cc * cc + d * d === 4 * n) c++;
        }
        return c;
    }
    // Fibonacci quaternions q_m = F_m + F_{m+1} i + F_{m-1} j + F_m k have norm L_{2m}
    function fibonacciNorms(maxM = 12) {
        const F = [0n, 1n]; for (let t = 2; t <= 2 * maxM + 2; t++) F.push(F[t - 1] + F[t - 2]);
        const L = n => F[n - 1] + F[n + 1];
        const rows = [];
        for (let m = 1; m <= maxM; m++) { const N = qnorm([F[m], F[m + 1], F[m - 1], F[m]]); rows.push({ m, N, L2m: L(2 * m), ok: N === L(2 * m), mod8: Number(N % 8n) }); }
        return rows;
    }

    // ============================================================ 9. lexicon addresses
    // Bijective numbering of reduced words over the eight sectors: index 0 is the empty word (the zero point);
    // length L >= 1 has 8 * 7^(L-1) words. Each letter after the first is one of the seven that do not undo the last.
    const count7 = L => (L === 0 ? 1n : 8n * 7n ** B(L - 1));
    function indexToWord(n) {
        let N = B(n), L = 0;
        while (N >= count7(L)) { N -= count7(L); L++; }
        if (L === 0) return [];
        const digits = []; let r = N;
        for (let t = 0; t < L - 1; t++) { digits.unshift(Number(r % 7n)); r /= 7n; }
        const word = [Number(r)];
        for (const dgt of digits) { const forbidden = inv7(word[word.length - 1]); word.push(dgt < forbidden ? dgt : dgt + 1); }
        return word;
    }
    function wordToIndex(word) {
        let N = 0n;
        for (let L = 0; L < word.length; L++) N += count7(L);
        if (!word.length) return 0n;
        let r = B(word[0]);
        for (let t = 1; t < word.length; t++) { const forbidden = inv7(word[t - 1]), dgt = word[t] > forbidden ? word[t] - 1 : word[t]; r = r * 7n + B(dgt); }
        return N + r;
    }
    const wordQuat = word => qprod(word.map(s => S7[s]));
    // the address of an entry: reduced word, its quaternion (an exact certificate, norm 7^L), and its exact share of
    // the tree's boundary under the uniform measure, 1 / (8 * 7^(L-1))
    function address(n) {
        const word = indexToWord(n), x = wordQuat(word);
        return { index: B(n), word, sectors: word.map(s => s + 1), quaternion: x, norm: qnorm(x), depth: word.length, mass: word.length ? [1n, count7(word.length)] : [1n, 1n] };
    }
    const bitsOfWord = L => (L === 0 ? 0 : 3 + (L - 1) * Math.log2(7));
    const bitsOfQuaternion = x => x.reduce((s, v) => s + (v === 0n ? 1 : absB(v).toString(2).length + 1), 0);

    // ============================================================ 10. the interaction-point ledger
    // A step of the clock is logged only when it is an interaction point: the handshake apices k = 2 (+i), k = 6 (-i),
    // the -1 sheet (k = 4) and the zero point (k = 8). Everything between them is recoverable by telescoping.
    const INTERACTION = new Set([2, 4, 6, 8]);
    function ledgerFor(steps) {
        const log = [];
        steps.forEach((k, t) => { const kk = ((k - 1) % 8 + 8) % 8 + 1; if (INTERACTION.has(kk)) log.push({ t, k: kk, state: clockState(kk).reduced }); });
        return log;
    }

    return {
        q, ONE, qmul, qconj, qneg, qadd, qscale, qnorm, qeq, eqPM, qcontent, isScalar, qprod, qkey, pmKey, qstr, gcdB,
        rq, rmul, rinv, req, rIsOne, unitFromPoint,
        gmul, gpow, clockState, clockSplit, clockSpread, coaxialPass, nonAbelianPass,
        partner, GREEN, QUAD, FOLDS, foldImages, foldTilesDiamond,
        blocks, splitmix32, randomUnitChain, pumpHolonomy, erasureRecovery,
        UNITS_X2, umul, unitOrder, chainCollapse,
        tier, tierFacts,
        onePlusTwoU, SECTOR_V, S7, S5, inv7, inv5, normSolutions, normalised, reducedWords, treeCheck, decodeWord, squares,
        ROTATIONS, rotate, symmetryCheck, clockNormalises, legendreCheck, hurwitzCount, fibonacciNorms,
        count7, indexToWord, wordToIndex, wordQuat, address, bitsOfWord, bitsOfQuaternion,
        INTERACTION, ledgerFor, version: '1.0.0',
    };
});
