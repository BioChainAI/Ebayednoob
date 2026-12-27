// A Kind-aware reader for 64-bit verse tiles. It mirrors verse_reader.py (the reference); words are BigInt.
// D1 put the Form ID at bits 60-63 (Mode II Address, Form 0x5); the Geometric Harmonics Calculator's engram kept
// its Form at 40-43 until 2026-12-27 (the profile EINSTEIN1_TILES) and keeps it at 60-63 now (EINSTEIN2_TILES). The bits alone cannot say which layout wrote them, so
// every read names the Kind. validate() is BIBLE-VERSE-1 section 7 on the D1 positions; withParity() writes the
// S.P.I.R.E. kernel's even parity into the reserved bit 59, and validate(w, true) checks it.
(function (root, factory) {
    if (typeof module !== 'undefined' && module.exports) module.exports = factory();
    else root.VerseReader = factory();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const KINDS = ['BIBLE_VERSE_ADDRESS', 'EINSTEIN1_TILES', 'EINSTEIN2_TILES'];
    const MODULI = [881, 883, 887], PRODUCT = 881 * 883 * 887;
    const X_MAX = ((127 * 152 + 151) * 177 + 176) * 200 + 199;
    const SCHEMES = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15]);
    const ENGINE_WHEEL = [1, 7, 11, 13, 17, 19, 23, 29];
    const PARITY_BIT = 59n, MASK64 = (1n << 64n) - 1n;

    const bits = (w, hi, lo) => Number((w >> BigInt(lo)) & ((1n << BigInt(hi - lo + 1)) - 1n));
    const md = (a, m) => ((a % m) + m) % m;
    function inv(a, m) {
        let [t, nt, r, nr] = [0, 1, m, md(a, m)];
        while (nr) { const q = Math.floor(r / nr);[t, nt] = [nt, t - q * nt];[r, nr] = [nr, r - q * nr]; }
        return md(t, m);
    }
    function garner(r) {
        const [m1, m2, m3] = MODULI;
        const u2 = md((r[1] - r[0]) * inv(m1, m2), m2);
        const u3 = md(md((r[2] - r[0]) * inv(m1, m3), m3) - u2, m3) * inv(m2, m3) % m3;
        return r[0] + m1 * u2 + m1 * m2 * u3;
    }
    const address = (book, chapter, verse, token = 0) => ((book * 152 + chapter) * 177 + verse) * 200 + token;

    function encode(book, chapter, verse, o = {}) {
        const token = o.token || 0, x = address(book, chapter, verse, token);
        const gate = ((token === 0 ? 6 : 5) << 5) | ((o.lang || 0) << 2) | ((o.divergent || 0) << 1) | (o.disputed || 0);
        const core = BigInt(x % 881) << 20n | BigInt(x % 883) << 10n | BigInt(x % 887);
        return core | BigInt(o.witness ?? 1) << 36n | BigInt(o.scheme ?? 5) << 40n | BigInt(gate) << 48n | 5n << 60n;
    }
    function parity(w) {
        let v = w & ~(1n << PARITY_BIT) & MASK64, n = 0;
        while (v) { n += Number(v & 1n); v >>= 1n; }
        return n & 1;
    }
    const withParity = w => (w & ~(1n << PARITY_BIT)) | BigInt(parity(w)) << PARITY_BIT;

    function read(w, kind) {
        if (!KINDS.includes(kind)) throw new Error('declare the Kind: one of ' + KINDS.join(', '));
        if (kind === 'EINSTEIN1_TILES')
            return { kind, cycleStep: bits(w, 63, 61) + 1, wheelUnit: ENGINE_WHEEL[bits(w, 60, 58)], locus: bits(w, 55, 53) % 5,
                form: bits(w, 43, 40), fibScale: bits(w, 35, 32), crt: Number((w & 0xFFFFFFFFn) % BigInt(PRODUCT)) };
        if (kind === 'EINSTEIN2_TILES')
            return { kind, cycleStep: bits(w, 59, 57) + 1, wheelUnit: ENGINE_WHEEL[bits(w, 56, 54)], locus: bits(w, 51, 49) % 5,
                form: bits(w, 63, 60), fibScale: bits(w, 35, 32), crt: Number((w & 0xFFFFFFFFn) % BigInt(PRODUCT)) };
        const residues = [bits(w, 29, 20), bits(w, 19, 10), bits(w, 9, 0)], x = garner(residues);
        const token = x % 200, y = Math.floor(x / 200), verse = y % 177, z = Math.floor(y / 177);
        return { kind, form: bits(w, 63, 60), gate: bits(w, 55, 48), locus: bits(w, 55, 53), sigma: bits(w, 52, 52),
            lang: bits(w, 51, 50), divergent: bits(w, 49, 49), disputed: bits(w, 48, 48), scheme: bits(w, 43, 40),
            witness: bits(w, 39, 36), scale: bits(w, 35, 32), residues, x, book: Math.floor(z / 152), chapter: z % 152, verse, token };
    }

    function validate(w, parityBit = false) {
        const bad = [];
        if (bits(w, 63, 60) !== 5) bad.push('form is not 0x5');
        if (bits(w, 58, 56) || (!parityBit && bits(w, 59, 59))) bad.push('reserved bits 56-59 are not 0');
        if (parityBit && bits(w, 59, 59) !== parity(w)) bad.push('parity bit 59 is wrong');
        if (bits(w, 47, 44)) bad.push('reserved bits 44-47 are not 0');
        if (bits(w, 35, 32)) bad.push('scale is not 0');
        if (bits(w, 31, 30)) bad.push('core bits 30-31 are not 0');
        if (bits(w, 39, 36) > 11) bad.push('witness outside the registry');
        if (!SCHEMES.has(bits(w, 43, 40))) bad.push('scheme outside the registry');
        const res = [bits(w, 29, 20), bits(w, 19, 10), bits(w, 9, 0)];
        if (res.some((r, i) => r >= MODULI[i])) { bad.push('a residue is not canonical'); return bad; }
        const t = read(w, 'BIBLE_VERSE_ADDRESS');
        if (t.x > X_MAX || t.book === 0) bad.push('address outside the book range');
        if ((t.locus !== 5 && t.locus !== 6) || (t.locus === 6) !== (t.token === 0)) bad.push('locus disagrees with the token');
        if (t.sigma) bad.push('a reference tile has sigma 1');
        return bad;
    }

    return { KINDS, MODULI, PRODUCT, X_MAX, bits, garner, address, encode, parity, withParity, read, validate };
});
