// The twelve default 64-bit layouts of the BioChain repositories and the legacy one, as data, with the calculations each
// repository does on them. The list is SHD-CCP's 00_Ontology_Core/default_layouts.json; n is the number there.
//
// Every layout is a list of fields [name, label, high bit, low bit, colour]; bit 0 is the least significant. The Form ID
// is at bits 63..60 in all of them except EINSTEIN1, the monograph's own layout: number 13, legacy, for reference only.
// Words are BigInt. Nothing here touches the page: tests/kernel-layout.cjs runs the same code in Node against the
// published golden words and orbital_core.js. Sources, all at SHD-CCP decision D1 (2026-12-12) or later:
//   EINSTEIN2, EINSTEIN1   SHD-CCP-core spec/shdccp_einstein_v2.json, _v1.json
//   mode kernels           SHD-CCP SHD-CCP_Kernel_Ontology/00_Ontology_Core/five_canonical_modes.md
//   BLACKWELL              BioChain-AI protocol/shdccp_kernel.py
//   STYLED, LINK           SHD-CCP SHD-CCP_Kernel_Ontology/00_Ontology_Core/default_layouts.md (Kind 10)
//   RFC01                  SHD-CCP geometric-engine-spec/rfcs/01_einstein_tile_64bit.md (0.2.0)
//   VERSE                  Pages/Abrahamic Cube/scripture/reader/verse_reader.py
//   CODEX                  Owl-Academy Library/Experimental_Systems/Ontological_Codex/text_to_codex.py
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.KernelLayouts = factory();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const FORM = ['form', 'Form', 63, 60, 'form'];
    const faces = Array.from({ length: 12 }, (_, i) => ['face' + (12 - i), 'F' + (12 - i), 59 - 5 * i, 55 - 5 * i, i % 2 ? 'a' : 'b']);
    const LAYOUTS = {
        EINSTEIN2: { n: 1, name: 'Einstein tile', kind: 'EINSTEIN2_TILES (9)', who: 'Eight repositories, from the calculator to the agents',
            fields: [FORM, ['step', 'step', 59, 57, 'halo'], ['wheel', 'wheel', 56, 54, 'halo'], ['struct', 'st', 53, 52, 'halo'], ['gate', 'gate', 51, 44, 'gate'],
                ['mux', 'index', 43, 40, 'ctrl'], ['slot', 'slot', 39, 36, 'ctrl'], ['scale', 'scale', 35, 32, 'ctrl'], ['core', 'core', 31, 0, 'core']] },
        BLACKWELL: { n: 2, name: 'Blackwell word', kind: 'SHDCCP2_STREAM (2), BLACKWELL_WORDS (3)', who: 'BioChain-AI kernel and biochains, Owl Academy, the Mind’s Eye bridges',
            fields: [FORM, ['parity', 'P', 59, 59, 'par'], ['spin', 'spin', 58, 56, 'halo'], ['quat32', 'quaternion', 55, 24, 'core'], ['payload16', 'payload', 23, 8, 'ctrl'], ['freq', 'freq', 7, 3, 'gate'], ['amp', 'amp', 2, 0, 'gate']] },
        SIGNAL: { n: 3, name: 'I Signal', mode: 1, form: 1, kind: 'FIVE_MODES_TILES (1)', who: 'Mode kernel, Forms 0–3', signed: true,
            fields: [FORM, ['A_w', 'A', 59, 45, 'a'], ['B_i', 'B', 44, 30, 'b'], ['C_j', 'C', 29, 15, 'a'], ['D_k', 'D', 14, 0, 'b']] },
        ADDRESS: { n: 4, name: 'II Address', mode: 2, form: 4, kind: 'FIVE_MODES_TILES (1)', who: 'Mode kernel, Forms 4–7',
            fields: [FORM, ['level', 'level', 59, 54, 'halo'], ['Z', 'Z', 53, 36, 'a'], ['Y', 'Y', 35, 18, 'b'], ['X', 'X', 17, 0, 'a']] },
        MEANING: { n: 5, name: 'III Meaning', mode: 3, form: 8, kind: 'FIVE_MODES_TILES (1)', who: 'Mode kernel, Forms 8–B',
            fields: [FORM, ['ecc', 'ECC', 59, 48, 'par'], ['Q3', 'context', 47, 32, 'a'], ['Q2', 'signified', 31, 16, 'b'], ['Q1', 'signifier', 15, 0, 'a']] },
        MEMORY: { n: 6, name: 'IV Memory', mode: 4, form: 12, kind: 'FIVE_MODES_TILES (1)', who: 'Mode kernel, Forms C–E', fields: [FORM, ...faces] },
        CARRIER: { n: 7, name: 'V Carrier', mode: 5, form: 15, kind: 'the header of every envelope', who: 'Mode kernel, Form F',
            fields: [FORM, ['frame', 'fr', 59, 58, 'halo'], ['kind', 'Kind', 57, 48, 'gate'], ['sequence', 'sequence', 47, 32, 'ctrl'], ['payload', 'payload', 31, 0, 'core']] },
        RFC01: { n: 8, name: 'RFC 01 tile', kind: 'conformance vectors', who: 'SHD-CCP’s six language bindings', fields: [FORM, ['halo', 'halo', 59, 52, 'halo'], ['payload', 'payload', 51, 0, 'core']] },
        VERSE: { n: 9, name: 'Verse tile', kind: 'BIBLE_VERSE_ADDRESS', who: 'Canon Atlas, scripture explorer', form: 5,
            fields: [FORM, ['r1', '0', 59, 56, 'zero'], ['gate', 'gate', 55, 48, 'gate'], ['r2', '0', 47, 44, 'zero'], ['scheme', 'sch', 43, 40, 'ctrl'], ['witness', 'wit', 39, 36, 'ctrl'], ['scale', '0', 35, 32, 'zero'],
                ['r3', '', 31, 30, 'zero'], ['rx', 'mod 881', 29, 20, 'core'], ['ry', 'mod 883', 19, 10, 'core'], ['rz', 'mod 887', 9, 0, 'core']] },
        CODEX: { n: 10, name: 'Owl codex packet', kind: 'text_to_codex.py files', who: 'Owl Academy’s Ontological Codex',
            fields: [FORM, ['scaler', 'scaler FP16', 59, 44, 'ctrl'], ['freq', 'freq', 43, 39, 'gate'], ['spin', 'spin', 38, 36, 'halo'], ['amp', 'amp', 35, 33, 'gate'], ['parity', 'P', 32, 32, 'par'],
                ['W', 'W', 31, 24, 'core'], ['X', 'X', 23, 16, 'core'], ['Y', 'Y', 15, 8, 'core'], ['Z', 'Z', 7, 0, 'core']] },
        STYLED: { n: 11, name: 'Style word', kind: 'SEMIOTIC_WORDS (10)', who: 'Kind 10: a Blackwell word that carries one of the 24 styles',
            fields: [FORM, ['parity', 'P', 59, 59, 'par'], ['spin', 'spin', 58, 56, 'halo'], ['core', 'core', 55, 24, 'core'], ['style', 'style', 23, 19, 'style'], ['on', 'on', 18, 18, 'style'], ['amount', 'amount', 17, 8, 'style'], ['freq', 'freq', 7, 3, 'gate'], ['amp', 'amp', 2, 0, 'gate']] },
        LINK: { n: 12, name: 'Style link', form: 15, kind: 'SEMIOTIC_WORDS (10)', who: 'Kind 10: a style between two words of any layout',
            fields: [FORM, ['parity', 'P', 59, 59, 'par'], ['reserved', '0', 58, 56, 'zero'], ['from', 'from', 55, 40, 'a'], ['to', 'to', 39, 24, 'b'], ['style', 'style', 23, 19, 'style'], ['on', 'on', 18, 18, 'style'], ['amount', 'amount', 17, 8, 'style'], ['back', 'back', 7, 0, 'gate']] },
        EINSTEIN1: { n: 13, name: 'Legacy Einstein tile', old: true, kind: 'EINSTEIN1_TILES (8)', who: 'The monograph, and tiles written before 27 December 2026. For reference only, never written',
            fields: [['step', 'step', 63, 61, 'halo'], ['wheel', 'wheel', 60, 58, 'halo'], ['struct', 'st', 57, 56, 'halo'], ['gate', 'gate', 55, 48, 'gate'], ['mux', 'index', 47, 44, 'ctrl'], ['form', 'Form', 43, 40, 'form'],
                ['slot', 'slot', 39, 36, 'ctrl'], ['scale', 'scale', 35, 32, 'ctrl'], ['core', 'core', 31, 0, 'core']] },
    };
    const M64 = (1n << 64n) - 1n, M32 = 0xffffffffn;
    const bits = (w, hi, lo) => Number((w >> BigInt(lo)) & ((1n << BigInt(hi - lo + 1)) - 1n));
    const hex = (w, n = 16) => BigInt(w).toString(16).toUpperCase().padStart(n, '0');
    const popcount = w => { let n = 0; for (w = BigInt(w); w; w >>= 1n) n += Number(w & 1n); return n; };
    const md = (a, m) => ((a % m) + m) % m;

    function unpack(id, w) {
        const L = LAYOUTS[id], out = {};
        for (const [name, , hi, lo] of L.fields) {
            let v = bits(w, hi, lo);
            if (L.signed && name !== 'form' && v >= 2 ** (hi - lo)) v -= 2 ** (hi - lo + 1);
            out[name] = v;
        }
        return out;
    }
    function pack(id, values) {
        const L = LAYOUTS[id];
        let w = 0n;
        for (const [name, , hi, lo] of L.fields) {
            const v = name in values ? values[name] : name === 'form' && L.form !== undefined ? L.form : 0, size = 2 ** (hi - lo + 1), signed = L.signed && name !== 'form';
            if (!Number.isInteger(v) || v < (signed ? -size / 2 : 0) || v >= (signed ? size / 2 : size)) throw new RangeError(`${name} = ${v} does not fit bits ${hi}..${lo}`);
            w |= BigInt(v < 0 ? v + size : v) << BigInt(lo);
        }
        return w;
    }
    // The old Einstein layout and the new one hold the same fields: the sixth hex digit moves to the front, and back.
    const upgrade = w => (((w >> 40n) & 0xfn) << 60n) | ((w >> 44n) << 40n) | (w & 0xffffffffffn);
    const downgrade = w => (((w >> 40n) & 0xfffffn) << 44n) | ((w >> 60n) << 40n) | (w & 0xffffffffffn);
    const mode = form => (form === 15 ? 5 : (form >> 2) + 1);

    // ---- cores: what the low 32 bits hold
    const PRIMES = [881, 883, 887], CRT_M = 881 * 883 * 887;
    const inv = (a, m) => { let [t, nt, r, nr] = [0, 1, m, md(a, m)]; while (nr) { const q = Math.floor(r / nr); [t, nt] = [nt, t - q * nt]; [r, nr] = [nr, r - q * nr]; } return md(t, m); };
    const residues = x => PRIMES.map(p => x % p);
    const crtCore = x => { const [a, b, c] = residues(x); return (a * 2 ** 20) + (b << 10) + c; };
    const crtOf = core => [bits(BigInt(core), 29, 20), bits(BigInt(core), 19, 10), bits(BigInt(core), 9, 0)];
    function garner([a, b, c]) {               // x = a + 881·u2 + 881·883·u3
        const [p, q, r] = PRIMES, u2 = md((b - a) * inv(p, q), q), u3 = md((md((c - a) * inv(p, r), r) - u2) * inv(q, r), r);
        return { u2, u3, x: a + p * u2 + p * q * u3 };
    }
    const f32bits = x => { const d = new DataView(new ArrayBuffer(4)); d.setFloat32(0, x); return d.getUint32(0); };
    const f32of = b => { const d = new DataView(new ArrayBuffer(4)); d.setUint32(0, b); return d.getFloat32(0); };
    // Hurwitz quaternions as doubled integers: 2q = (w, x, y, z), all even or all odd
    const qmul = ([a, b, c, d], [e, f, g, h]) => [(a * e - b * f - c * g - d * h) / 2, (a * f + b * e + c * h - d * g) / 2, (a * g - b * h + c * e + d * f) / 2, (a * h + b * g - c * f + d * e) / 2];
    const qnorm = q => q.reduce((s, x) => s + x * x, 0) / 4;
    const isHurwitz = q => q.every(Number.isInteger) && new Set(q.map(x => Math.abs(x) % 2)).size === 1;
    function hurwitzCore(q) {                  // Form 1: four signed bytes, first one not negative; refuses what does not fit
        if (!isHurwitz(q)) throw new RangeError('the four doubled numbers must be all even or all odd');
        if (q[0] < 0 || q.some(x => Math.abs(x) > 127)) throw new RangeError('outside one tile: 0..127 for the first number, −127..127 for the others');
        return q.reduce((v, x) => v * 256 + (x & 255), 0);
    }
    const hurwitzOf = core => [24, 16, 8, 0].map(s => { const b = (core >>> s) & 255; return b > 127 ? b - 256 : b; });

    // ---- what the repositories do with a tile
    const TICK_NS = 25000000n;
    function observe({ confidence, epochNs, seq }) {   // PolyShard-Agent agent.py observe(), clock.py stamp()
        const tick = BigInt(epochNs) / TICK_NS, step = Number(tick % 8n);
        return { tick, step, slot: seq % 12, core: f32bits(confidence), word: pack('EINSTEIN2', { form: 3, step, slot: seq % 12, core: f32bits(confidence) }) };
    }
    function admit(w, { step, point }) {               // Polycentric-Orchestrator orchestrator.py admit(), the checks on the tile
        const t = unpack('EINSTEIN2', w);
        if (t.form !== 3) return 'reference_only_accepts_form3';
        if (t.step !== step) return 'cycle_step_mismatch';
        if (point.length !== 3 || !point.every(Number.isInteger)) return 'invalid_coordinate';
        return 'admitted';
    }
    const quadrance = (p, q) => p.reduce((s, x, i) => s + (x - q[i]) ** 2, 0);
    function tripleQuad(p, q, r) {                     // SHD-CCP-core geometry.py triple_quad: 16 × area²
        const a = quadrance(p, q), b = quadrance(q, r), c = quadrance(p, r);
        return { a, b, c, area16: 4 * a * b - (a + b - c) ** 2 };
    }
    const voxel = (p, side = 4) => p.map(x => Math.floor(x / side));    // Manifold-Projection, core cubic_address
    const LINT = [['core', 0, 31], ['scale', 32, 35], ['stream_slot', 36, 39], ['step_index', 40, 43], ['gate', 44, 51], ['structure', 52, 53], ['wheel_unit', 54, 56], ['cycle_step', 57, 59], ['form_id', 60, 63]];
    function lint(fields) {                            // Kernel-Registry linter.py, the field rules
        const used = new Set();
        for (const [lsb, width] of fields) {
            const hi = lsb + width - 1;
            if (![lsb, width].every(Number.isInteger)) return 'field_range_invalid';
            if (lsb < 0 || hi > 63 || width < 1) return 'field_out_of_bounds';
            for (let b = lsb; b <= hi; b++) { if (used.has(b)) return 'field_overlap'; used.add(b); }
            if (!LINT.some(([n, a, z]) => (n === 'core' || n === 'gate') && a <= lsb && hi <= z)) return 'fixed_header_overwrite';
        }
        return 'candidate_structurally_valid_only';
    }
    // SHD-CCP stream_interop.md: header, body, and the XOR of both
    const carrierHeader = (kind, sequence, bytes) => pack('CARRIER', { frame: 1, kind, sequence, payload: bytes });
    function envelope(kind, words, sequence = 0) {
        const h = carrierHeader(kind, sequence, 8 * words.length);
        return [h, ...words, words.reduce((x, w) => x ^ w, h)];
    }
    // Geometric Semiotics: the 24 styles by number, and the rules a style word must pass
    const STYLES = ['', 'IS', 'CAUSES', 'BECOMES', 'REQUIRES', 'AMPLIFIES', 'DISTORTS', 'SKEWS', 'CONTAINS', 'BINDS', 'LINKS', 'IS NOT', 'OPPOSES',
        'ANTI-IS', 'RESULT OF', 'WAS', 'ENABLES', 'DAMPENS', 'CLARIFIES', 'CORRECTS', 'PART OF', 'FREES', 'SEVERS', 'CONFIRMS', 'ALIGNS'];
    function checkStyle({ style, on, amount }) {
        if (style > 24) return `style ${style} is not in use`;
        if (on !== (style ? 1 : 0)) return style ? 'a style with the flag off' : 'the flag is on without a style';
        if (amount > 1000) return `an amount of ${amount / 10}%`;
        if (!style && amount) return 'an amount without a style';
        return null;
    }
    // Kind 10 has two layouts and the Form tells them apart: 15 is a link, anything else is a style word
    function checkSemiotic(w) {
        const link = w >> 60n === 15n, v = unpack(link ? 'LINK' : 'STYLED', w), why = checkStyle(v);
        if (why) return why;
        if (link && v.reserved) return 'bits 58 to 56 of a link must be 0';
        return link && !v.style ? 'a link needs a style' : null;
    }
    function styleLink({ from, to, style, amount = 0, back = 1 }) {
        const w = pack('LINK', { from, to, style, on: 1, amount, back });
        return parityOk(w) ? w : w | (1n << 59n);
    }
    const parityOk = w => popcount(w) % 2 === 0;       // the Blackwell word's own check, bit 59 included
    const founder = (serial, tier) => pack('EINSTEIN2', { form: 2, slot: tier, core: crtCore(serial) });   // BioChain-AI founder_links.py
    function verse(book, chapter, v, token = 0, witness = 1, scheme = 5) {
        const x = ((book * 152 + chapter) * 177 + v) * 200 + token, [rx, ry, rz] = residues(x);
        return { x, word: pack('VERSE', { gate: (token ? 5 : 6) << 5, scheme, witness, rx, ry, rz }) };
    }
    function verseOf(w) {
        const t = unpack('VERSE', w), { x } = garner([t.rx, t.ry, t.rz]), y = Math.floor(x / 200), z = Math.floor(y / 177);
        return { x, book: Math.floor(z / 152), chapter: z % 152, verse: y % 177, token: x % 200 };
    }
    // Owl Academy text_to_codex.py: FP8 E4M3 for the quaternion, FP16 for the scaler, one parity bit over W^X^Y^Z
    function small(f, expBits, manBits, bias, lowE, highE) {
        if (f === 0) return 0;
        const s = f < 0 ? 1 : 0, a = Math.abs(f), e = Math.max(lowE, Math.min(highE, Math.floor(Math.log2(a)))), n = 2 ** manBits;
        const even = x => { const r = Math.round(x); return Math.abs(x % 1) === 0.5 && r % 2 ? r - 1 : r; };    // Python rounds halves to even
        return s * 2 ** (expBits + manBits) + (e + bias) * n + Math.max(0, Math.min(n - 1, even((a / 2 ** e - 1) * n)));
    }
    const fp8 = f => small(f, 4, 3, 7, -6, 8), fp16 = f => small(f, 5, 10, 15, -14, 15);
    function codex(q, { form = 0, scaler = 1, freq = 0, spin = 0, amp = 0 } = {}) {
        const [W, X, Y, Z] = q.map(fp8);
        return pack('CODEX', { form, scaler: fp16(scaler), freq, spin, amp, parity: popcount(BigInt(W ^ X ^ Y ^ Z)) & 1, W, X, Y, Z });
    }
    const checkDefault = (id, v) => {
        if (id === 'SIGNAL') return isHurwitz([v.A_w, v.B_i, v.C_j, v.D_k]) ? null : 'the four numbers must be all even or all odd';
        if (id === 'ADDRESS') return v.level > 18 ? 'levels above 18 are reserved' : [v.X, v.Y, v.Z].some(x => x % 2 ** (18 - v.level)) ? `at level ${v.level} each coordinate must be a multiple of ${2 ** (18 - v.level)}` : null;
        return null;
    };
    return { LAYOUTS, M64, M32, bits, hex, popcount, pack, unpack, upgrade, downgrade, mode, PRIMES, CRT_M, residues, crtCore, crtOf, garner, f32bits, f32of, qmul, qnorm, isHurwitz, hurwitzCore, hurwitzOf,
        TICK_NS, observe, admit, quadrance, tripleQuad, voxel, LINT, lint, carrierHeader, envelope, STYLES, checkStyle, checkSemiotic, styleLink, parityOk, founder, verse, verseOf, fp8, fp16, codex, checkDefault };
});
