// Rotations and circles: the arithmetic of the explainer, the same as rotations.py line for line.
// Browser: window.RotMath. Node: require('./rotations.js'). tests/rotations.cjs recomputes every exact claim with it
// and compares the result with results.json, so the page and the Python reference cannot drift apart.
(function (root, factory) {
    const M = factory();
    if (typeof module !== 'undefined' && module.exports) module.exports = M;
    else root.RotMath = M;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const MODULI = [881, 883, 887];
    const SLOTS = 200;
    const PRODUCT = 881 * 883 * 887;
    const BOOKNO = { Gen: 1, Ps: 19, Jer: 24, Lam: 25, John: 43 };
    const PILOT = { 'Gen.1': 31, 'Gen.2': 25, 'Gen.3': 24, 'Gen.4': 26, 'Gen.5': 32, 'Gen.6': 22, 'Gen.7': 24, 'Gen.8': 22,
        'Gen.9': 29, 'Gen.10': 32, 'Gen.11': 32, 'Ps.119': 176, 'Jer.10': 25, 'Lam.1': 22, 'John.1': 51 };
    const ENGINE_WHEEL = [1, 7, 11, 13, 17, 19, 23, 29];
    const S5 = [[1, 2, 0, 0], [1, -2, 0, 0], [1, 0, 2, 0], [1, 0, -2, 0], [1, 0, 0, 2], [1, 0, 0, -2]];
    const S7 = [[2, 1, 1, 1], [2, 1, -1, 1], [2, 1, -1, -1], [2, -1, 1, 1], [2, -1, 1, -1], [2, -1, -1, -1], [2, -1, -1, 1], [2, 1, 1, -1]];
    const RAD2DEG = 180 / Math.PI;

    // ---- quaternions (Numbers for single products of certificates, BigInt for powers) ----
    function mul(x, y) {
        const [a1, b1, c1, d1] = x, [a2, b2, c2, d2] = y;
        return [a1 * a2 - b1 * b2 - c1 * c2 - d1 * d2, a1 * b2 + b1 * a2 + c1 * d2 - d1 * c2,
            a1 * c2 - b1 * d2 + c1 * a2 + d1 * b2, a1 * d2 + b1 * c2 - c1 * b2 + d1 * a2];
    }
    const conj = x => [x[0], -x[1], -x[2], -x[3]];
    const norm = x => x[0] * x[0] + x[1] * x[1] + x[2] * x[2] + x[3] * x[3];
    const big = x => x.map(BigInt);
    const gcd = (a, b) => { a = a < 0 ? -a : a; b = b < 0 ? -b : b; while (b) [a, b] = [b, a % b]; return a; };

    // cos of the 3D rotation angle of x -> q x q^-1, exactly: 2a^2/N - 1 as [numerator, denominator] (BigInt, reduced)
    function rotationCos(q) {
        const a = BigInt(q[0]), n = BigInt(norm(q));
        let num = 2n * a * a - n, den = n;
        const g = gcd(num, den) || 1n;
        return [num / g, den / g];
    }
    const cosText = q => { const [n, d] = rotationCos(q); return `${n}/${d}`; };
    const rotationDeg = q => { const [n, d] = rotationCos(q); return Math.acos(Number(n) / Number(d)) * RAD2DEG; };
    // Niven: a rational cosine belongs to a rational multiple of pi only when it is 0, +-1/2 or +-1.
    const LOCK_ORDER = { '1/1': 1, '-1/1': 2, '-1/2': 3, '0/1': 4, '1/2': 6 };
    const locks = q => cosText(q) in LOCK_ORDER;
    const order = q => LOCK_ORDER[cosText(q)] || null;
    // the least n <= limit with q^n real, by exact BigInt powers (independent of the theorem)
    function firstReturn(q, limit) {
        const b = big(q);
        let r = [1n, 0n, 0n, 0n];
        for (let n = 1; n <= limit; n++) {
            r = mul(r, b);
            if (r[1] === 0n && r[2] === 0n && r[3] === 0n) return n;
        }
        return null;
    }
    function power(q, n) { let r = typeof q[0] === 'bigint' ? [1n, 0n, 0n, 0n] : [1, 0, 0, 0]; for (let i = 0; i < n; i++) r = mul(r, q); return r; }
    // one step of the clock 1+i acting on a quaternion: (1+i) q (1-i) / 2
    function clockTurn(q) { return mul(mul([1, 1, 0, 0], q), [1, -1, 0, 0]).map(c => c / 2); }

    // ---- verse addresses and tiles ----
    const address = (book, chapter, verse, token = 0, slots = SLOTS) => ((book * 152 + chapter) * 177 + verse) * slots + token;
    function pilotRefs() { const out = []; for (const [c, n] of Object.entries(PILOT)) for (let v = 1; v <= n; v++) out.push(`${c}.${v}`); return out; }
    function verseTile(ref) {
        const [b, c, v] = ref.split('.'), book = BOOKNO[b], ch = +c, vs = +v, x = address(book, ch, vs);
        const nt = book >= 40, aram = ref === 'Jer.10.11';
        const [wit, scheme, lang] = nt ? [5, 0, 2] : [1, 5, aram ? 1 : 0];
        const gate = (6 << 5) | (lang << 2);
        const core = BigInt(x % 881) << 20n | BigInt(x % 883) << 10n | BigInt(x % 887);
        const w = core | BigInt(wit) << 36n | BigInt(scheme) << 40n | BigInt(gate) << 48n | 5n << 60n;
        return { x, w };
    }
    const bits = (w, hi, lo) => Number((w >> BigInt(lo)) & ((1n << BigInt(hi - lo + 1)) - 1n));
    function garner(r, m = MODULI) {
        const [m1, m2, m3] = m.map(BigInt), [r1, r2, r3] = r.map(BigInt);
        const inv = (a, mod) => { let [t, nt, rr, nr] = [0n, 1n, mod, ((a % mod) + mod) % mod]; while (nr) { const q = rr / nr;[t, nt] = [nt, t - q * nt];[rr, nr] = [nr, rr - q * nr]; } return rr === 1n ? ((t % mod) + mod) % mod : null; };
        const i12 = inv(m1, m2), i13 = inv(m1, m3), i23 = inv(m2, m3);
        if (i12 === null || i13 === null || i23 === null) return null;
        const md = (a, b) => ((a % b) + b) % b;
        const u2 = md((r2 - r1) * i12, m2), u3 = md(md((r3 - r1) * i13, m3) - u2, m3) * i23 % m3;
        return Number(r1 + m1 * u2 + m1 * m2 * u3);
    }
    // the atlas (D1) reading and the engine's ENGRAM reading of the same 64 bits
    function d1Reading(w) {
        const res = [bits(w, 29, 20), bits(w, 19, 10), bits(w, 9, 0)];
        const x = garner(res), t = x % 200, y = Math.floor(x / 200), v = y % 177, z = Math.floor(y / 177);
        return { form: bits(w, 63, 60), gate: bits(w, 55, 48), scheme: bits(w, 43, 40), witness: bits(w, 39, 36), residues: res, x,
            book: Math.floor(z / 152), chapter: z % 152, verse: v, token: t };
    }
    function engineReading(w) {
        return { cycleStep: bits(w, 63, 61) + 1, wheelUnit: ENGINE_WHEEL[bits(w, 60, 58)], locus: bits(w, 55, 53) % 5,
            form: bits(w, 43, 40), fibScale: bits(w, 35, 32), crt: Number((w & 0xFFFFFFFFn) % BigInt(PRODUCT)) };
    }

    // ---- statistics: the shared xoshiro128** (hpstep.prng.Rng) and Kolmogorov-Smirnov against uniform ----
    function Rng(seed) {
        let st = seed >>> 0;
        const sm = () => { st = (st + 0x9E3779B9) >>> 0; let z = st; z = Math.imul(z ^ (z >>> 16), 0x85EBCA6B) >>> 0; z = Math.imul(z ^ (z >>> 13), 0xC2B2AE35) >>> 0; return (z ^ (z >>> 16)) >>> 0; };
        const s = [sm(), sm(), sm(), sm()];
        const rotl = (x, k) => ((x << k) | (x >>> (32 - k))) >>> 0;
        function nextU32() {
            const result = Math.imul(rotl(Math.imul(s[1], 5) >>> 0, 7), 9) >>> 0, t = (s[1] << 9) >>> 0;
            s[2] = (s[2] ^ s[0]) >>> 0; s[3] = (s[3] ^ s[1]) >>> 0; s[1] = (s[1] ^ s[2]) >>> 0; s[0] = (s[0] ^ s[3]) >>> 0;
            s[2] = (s[2] ^ t) >>> 0; s[3] = rotl(s[3], 11);
            return result;
        }
        return { nextU32, random() { const a = nextU32() >>> 5, b = nextU32() >>> 6; return (a * 67108864 + b) / 9007199254740992; } };
    }
    function ksUniform(xs, width) {
        const u = xs.map(x => x / width).sort((a, b) => a - b), n = u.length;
        let d = 0;
        u.forEach((v, i) => { d = Math.max(d, (i + 1) / n - v, v - i / n); });
        return d;
    }
    function ksMonteCarlo(dObs, n, seed, draws = 10000) {
        const rng = Rng(seed);
        let hits = 0;
        for (let k = 0; k < draws; k++) {
            const xs = [];
            for (let i = 0; i < n; i++) xs.push(rng.random());
            if (ksUniform(xs, 1) >= dObs - 1e-12) hits++;
        }
        return (hits + 1) / (draws + 1);
    }
    const circGap = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };
    function lpsSet(p) {
        const r = Math.floor(Math.sqrt(p)), out = [];
        for (let a = 1; a <= r; a++) for (let b = -r; b <= r; b++) for (let c = -r; c <= r; c++) for (let d = -r; d <= r; d++) {
            if (a * a + b * b + c * c + d * d !== p) continue;
            const odd = x => Math.abs(x) % 2 === 1;
            if (p % 4 === 1 && odd(a) && !odd(b) && !odd(c) && !odd(d)) out.push([a, b, c, d]);
            if (p % 4 === 3 && !odd(a) && odd(b) && odd(c) && odd(d)) out.push([a, b, c, d]);
        }
        return out;
    }
    const TARGETS = () => ({ 'S5 turn': rotationDeg(S5[0]), 'S7 turn': rotationDeg(S7[0]), 'engine node': 12, 'engine tooth': 30,
        'rotor step (plane)': 45, 'rotor step (3D)': 90, 'rim bit': 5.625, 'golden angle': 180 * (3 - Math.sqrt(5)) });
    function closestMatch(slots) {
        let best = null;
        const T = TARGETS();
        for (const p of MODULI) {
            const step = slots * 360 / p % 360;
            for (const [name, t] of Object.entries(T)) {
                const g = circGap(step, t);
                if (best === null || g < best.gap) best = { gap: g, hand: p, step, target: name, targetDeg: t };
            }
        }
        return best;
    }

    return { MODULI, SLOTS, PRODUCT, BOOKNO, PILOT, ENGINE_WHEEL, S5, S7, mul, conj, norm, rotationCos, cosText, rotationDeg, locks,
        order, firstReturn, power, clockTurn, address, pilotRefs, verseTile, bits, garner, d1Reading, engineReading, Rng, ksUniform,
        ksMonteCarlo, circGap, lpsSet, TARGETS, closestMatch };
});
