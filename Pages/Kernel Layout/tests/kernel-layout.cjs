// The kernel layout page's calculations, against published words and this repository's own cores.
//
//   node "Pages/Kernel Layout/tests/kernel-layout.cjs"
//
// Exit code 1 if any check fails. The golden words are the ones the other repositories pin: SHD-CCP-core
// spec/golden_vectors.json, the shdccp/2 check word, and a tile PolyShard-Agent wrote and the Orchestrator admitted.
'use strict';
const path = require('path');
const ROOT = path.join(__dirname, '..', '..', '..');
const K = require('../kernel_layouts.js');
const O = require(path.join(ROOT, 'scripts', 'geometric-build', 'orbital_core.js'));
const VR = require(path.join(ROOT, 'Pages', 'Abrahamic Cube', 'scripture', 'reader', 'verse-reader.js'));
const BC = require(path.join(ROOT, 'Pages', 'Engram Minds Eye', 'biochain_v1.js'));
let fail = 0, n = 0;
const check = (label, ok, detail = '') => { n++; if (!ok) fail++; console.log(`${ok ? 'ok  ' : 'FAIL'}  ${label}${detail ? `  (${detail})` : ''}`); };
let seed = 20261227;
const rnd = k => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return Math.floor(seed / 2 ** 32 * k); };
const word = () => (BigInt(rnd(2 ** 32)) << 32n) | BigInt(rnd(2 ** 32));
const throws = f => { try { f(); return false; } catch (e) { return true; } };

{
    const L = Object.values(K.LAYOUTS), live = L.filter(x => !x.old).map(x => x.n);
    check('twelve default layouts, numbered 1 to 12, and one legacy layout, number 13', live.sort((a, b) => a - b).join() === '1,2,3,4,5,6,7,8,9,10,11,12' && L.filter(x => x.old).map(x => x.n).join() === '13');
}
for (const [id, L] of Object.entries(K.LAYOUTS)) {
    const seen = L.fields.flatMap(([, , hi, lo]) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)).sort((a, b) => a - b);
    const form = L.fields.find(f => f[0] === 'form');
    let same = 0;
    for (let i = 0; i < 200; i++) { const w = word(); if (K.pack(id, K.unpack(id, w)) === w) same++; }
    check(`${L.name}: every bit once, Form at ${form[2]}..${form[3]}, 200 words round-trip`, seen.join() === [...Array(64).keys()].join() && form[3] === (L.old ? 40 : 60) && same === 200);
}
{
    const v = { form: 1, step: 3, wheel: 2, struct: 1, gate: 0xa5, mux: 4, slot: 2, scale: 3, core: 0x04112233 };
    const w = K.pack('EINSTEIN2', v);
    check('SHD-CCP-core\'s golden tile, in layout 1 and the legacy layout', K.hex(w) === '169A542304112233' && K.hex(K.downgrade(w)) === '69A5412304112233' && K.pack('EINSTEIN1', v) === K.downgrade(w));
    let same = 0;
    for (let i = 0; i < 500; i++) {
        const x = word(), a = K.unpack('EINSTEIN2', x), b = O.decodeTile(x);
        if (K.upgrade(K.downgrade(x)) === x && O.tileToV1(x) === K.downgrade(x) && O.packTile({ ...b }) === x && a.step + 1 === b.step && ['form', 'wheel', 'struct', 'gate', 'mux', 'slot', 'scale', 'core'].every(k => a[k] === b[k])) same++;
    }
    check('orbital_core.js packs, reads and converts the same tiles', same === 500, `${same}/500`);
}
{
    const t = K.observe({ confidence: 0.8, epochNs: 100000000n, seq: 1 });
    check('PolyShard-Agent\'s tile for confidence 0.8, step 4, slot 1', K.hex(t.word) === '380000103F4CCCCD', K.hex(t.word));
    check('the Orchestrator\'s tile checks', K.admit(t.word, { step: 4, point: [1, 2, 3] }) === 'admitted' && K.admit(t.word, { step: 5, point: [1, 2, 3] }) === 'cycle_step_mismatch' &&
        K.admit(K.downgrade(t.word), { step: 4, point: [1, 2, 3] }) === 'reference_only_accepts_form3');
}
{
    const u = K.unpack('BLACKWELL', 0x9841D88D8B003CEAn), b = BC.unpackPacket('9841D88D8B003CEA');
    check('the shdccp/2 check word reads as biochain_v1.js reads it', ['form', 'spin', 'quat32', 'payload16', 'freq', 'amp'].every(k => u[k] === b[k]) && K.parityOk(0x9841D88D8B003CEAn));
    let caught = 0;
    for (let i = 0; i < 64; i++) if (!K.parityOk(0x9841D88D8B003CEAn ^ (1n << BigInt(i)))) caught++;
    check('its parity bit catches every single flipped bit', caught === 64);
}
{
    let ok = 0;
    for (let i = 0; i < 2000; i++) { const x = rnd(K.CRT_M); if (K.garner(K.residues(x)).x === x && K.garner(K.crtOf(K.crtCore(x))).x === x) ok++; }
    check('2000 numbers below 690,017,701 come back from three remainders', ok === 2000 && K.CRT_M === 690017701);
    const a = K.verse(43, 3, 16), r = VR.read(a.word, 'BIBLE_VERSE_ADDRESS');
    check('the verse tile is the one verse-reader.js writes and reads', a.word === VR.encode(43, 3, 16) && r.book === 43 && r.chapter === 3 && r.verse === 16 && JSON.stringify(K.verseOf(a.word)) === JSON.stringify({ x: r.x, book: 43, chapter: 3, verse: 16, token: 0 }));
    check('founder tile, serial 1, Silver', K.hex(K.founder(1, 1)) === '2000001000100401', K.hex(K.founder(1, 1)));
}
{
    const g5 = [[2, 4, 0, 0], [2, -4, 0, 0], [2, 0, 4, 0], [2, 0, -4, 0], [2, 0, 0, 4], [2, 0, 0, -4]];
    let level = [[[2, 0, 0, 0], -1]], fits = true, size = [];
    for (let d = 1; d <= 5; d++) {
        level = level.flatMap(([q, last]) => g5.map((g, i) => [K.qmul(q, g), i]).filter(([, i]) => i !== (last ^ 1) || last < 0));
        fits = fits && level.every(([q]) => q.every(x => Math.abs(x) <= 127) && K.qnorm(q) === 5 ** d);
        size.push(level.length);
    }
    const six = level.flatMap(([q, last]) => g5.map((g, i) => [K.qmul(q, g), i]).filter(([, i]) => i !== (last ^ 1)));
    check('every norm-5 tree address of up to 5 letters fits a Form 1 core; some of 6 letters do not', fits && size.join() === '6,30,150,750,3750' && six.some(([q]) => q.some(x => Math.abs(x) > 127)), size.join(', '));
    const q = [1, -1, 1, 1], c = K.hurwitzCore(q);
    check('Form 1 holds 2q = (1, −1, 1, 1) and gives it back; mixed parities are refused', K.hurwitzOf(c).join() === q.join() && K.hex(c, 8) === '01FF0101' && throws(() => K.hurwitzCore([1, 2, 1, 1])));
}
{
    const e = K.envelope(9, [0x380000103F4CCCCDn]);
    check('the envelope: header, tile, and a closing word that XORs to zero', K.hex(e[0]) === 'F409000000000008' && e.reduce((a, b) => a ^ b) === 0n, e.map(w => K.hex(w)).join(' '));
    check('Kernel-Registry\'s field rules', K.lint([[0, 16], [16, 16]]) === 'candidate_structurally_valid_only' && K.lint([[44, 8]]) === 'candidate_structurally_valid_only' && K.lint([[0, 59]]) === 'fixed_header_overwrite' &&
        K.lint([[48, 8]]) === 'fixed_header_overwrite' && K.lint([[0, 8], [4, 8]]) === 'field_overlap' && K.lint([[60, 8]]) === 'field_out_of_bounds');
    check('the mode rule', [0, 3, 4, 7, 8, 11, 12, 14, 15].map(K.mode).join() === '1,1,2,2,3,3,4,4,5');
    check('the Triple Quad: a 3-4-5 triangle and three points on a line', K.tripleQuad([0, 0, 0], [3, 0, 0], [3, 4, 0]).area16 === 576 && K.tripleQuad([0, 0, 0], [1, 1, 1], [2, 2, 2]).area16 === 0);
    check('the octree and Hurwitz rules of the mode kernels', K.checkDefault('ADDRESS', { level: 2, X: 65536, Y: 0, Z: 0 }) === null && K.checkDefault('ADDRESS', { level: 2, X: 1, Y: 0, Z: 0 }) && K.checkDefault('SIGNAL', { A_w: 1, B_i: 2, C_j: 1, D_k: 1 }));
    check('Owl\'s codex packet for the quaternion (1, 0, 0, 0)', K.hex(K.codex([1, 0, 0, 0])) === '03C0000138000000', K.hex(K.codex([1, 0, 0, 0])));
}
{
    const html = require('fs').readFileSync(path.join(ROOT, 'Pages', 'Geometric Semiotics', 'index.html'), 'utf8'), m = { exports: {} };
    new Function('module', /<script id="semiotics-core">([\s\S]*?)<\/script>/.exec(html)[1])(m);
    const S = m.exports;
    let rules = 0, fields = 0;
    for (let f = 0; f < 65536; f++) if ((K.checkStyle({ style: f >> 11, on: (f >> 10) & 1, amount: f & 1023 }) === null) === (S.checkStyle(f) === null)) rules++;
    for (let i = 0; i < 500; i++) { const w = word(), a = K.unpack('STYLED', w), b = S.read(w); if (a.style === b.id && a.on === b.flag && ['form', 'parity', 'spin', 'core', 'amount', 'freq', 'amp'].every(k => a[k] === b[k])) fields++; }
    check('style words: the names, fields and rules of the Geometric Semiotics page', K.STYLES.slice(1).join() === S.STYLES.map(s => s.name).join() && rules === 65536 && fields === 500, `${rules} payloads`);
    check('the style word in the lab is "rain CAUSES", 60%', K.hex(S.wordFor('rain', 2, 600)) === '9889CE71261658AA');
    check('Kind 10: the Form tells a link from a style word, and each keeps its own rules', K.checkSemiotic(0x9889CE71261658AAn) === null && K.checkSemiotic(K.styleLink({ from: 0, to: 1, style: 2 })) === null &&
        K.checkSemiotic(K.pack('LINK', {})) === 'a link needs a style' && K.checkSemiotic(K.pack('LINK', { reserved: 1, style: 2, on: 1 })) !== null && K.checkSemiotic(K.pack('STYLED', { form: 9, style: 25, on: 1 })) !== null);
    const th = K.unpack('STYLED', K.pack('BLACKWELL', { form: 2, payload16: 0x7468 }));
    check('a codex word for "th" passes the style rules, so the Kind is needed', K.checkStyle(th) === null && K.STYLES[th.style] === 'RESULT OF' && th.amount === 104);
}
console.log(`\n${n - fail}/${n} checks pass`);
process.exit(fail ? 1 : 0);
