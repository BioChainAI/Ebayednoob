// The Geometric Semiotics page's calculations, against published words and the kernel layout page.
//
//   node "Pages/Geometric Semiotics/tests/semiotics.cjs"
//
// The page is one file, so this takes its first script block (id="semiotics-core") out of the HTML and runs it.
// Exit code 1 if any check fails.
'use strict';
const fs = require('fs');
const path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const m = { exports: {} };
new Function('module', /<script id="semiotics-core">([\s\S]*?)<\/script>/.exec(html)[1])(m);
const S = m.exports;
const K = require('../../Kernel Layout/kernel_layouts.js');
let fail = 0, n = 0;
const check = (label, ok, detail = '') => { n++; if (!ok) fail++; console.log(`${ok ? 'ok  ' : 'FAIL'}  ${label}${detail ? `  (${detail})` : ''}`); };
const throws = f => { try { f(); return false; } catch (e) { return true; } };
const ids = Array.from({ length: 24 }, (_, i) => i + 1);

check('24 styles, numbered in order, each with a definition and an example', S.STYLES.length === 24 && S.STYLES.every((s, i) => s.id === i + 1 && s.def && s.ex.length === 2 && S.FAMILIES[s.family]));
{
    const unit = q => { const l = Math.sqrt(S.norm(q)); return q.map(x => x / l); }, conj = ([w, x, y, z]) => [w, -x || 0, -y || 0, -z || 0];
    check('every partner turn is the reverse turn, apart from IS and ANTI-IS, which differ by sign', S.TURNS.length === 12 && S.TURNS.every(s => String(S.style(S.partner(s.id)).q) === String(s.id % 12 === 1 ? s.q.map(x => -x || 0) : conj(s.q))));
    check('every partner skew is the reverse skew', ids.filter(i => S.style(i).k && i <= 12).every(i => { const a = S.style(i).k, b = S.style(i + 12).k; return a[0] === b[0] && a[1] === b[1] && a[2] === -b[2]; }));
    check('the 12 turns leave 9 different positions', S.distinctTurns() === 9);
    const c = S.style(2).q, pow = k => Array.from({ length: k }).reduce(q => S.then(q, c), [1, 0, 0, 0]);
    check('CAUSES twice is IS NOT, four times ANTI-IS, eight times IS', [[2, 11], [4, 13], [8, 1]].every(([k, id]) => S.named(pow(k)).id === id));
    check('matrices are rotations', S.TURNS.every(s => { const M = S.matrix(unit(s.q)); return M.every((r, i) => M.every((t, j) => Math.abs(r.reduce((a, x, k) => a + x * t[k], 0) - (i === j)) < 1e-12)); }));
}
{
    let same = 0, legal = 0;
    for (const id of ids) for (const a of [0, 1, 500, 1000]) { const f = S.encStyle(id, a), d = S.splitStyle(f); if (d.id === id && d.flag === 1 && d.amount === a && S.checkStyle(f) === null) same++; }
    for (let f = 0; f < 65536; f++) if (S.checkStyle(f) === null) { legal++; const d = S.splitStyle(f); if (S.encStyle(d.id, d.amount) !== f) same = -1; }
    check('the style field: every legal value has one meaning', same === 96 && legal === 24 * 1001 + 1, `${legal} of 65,536 legal`);
    check('style 25, 100.1% and an amount without a style are refused', throws(() => S.encStyle(25)) && throws(() => S.encStyle(1, 1001)) && throws(() => S.encStyle(0, 5)));
}
{
    check('the published biochain check word (bytes 0 to 59)', S.hex(S.crystalPacket([...Array(60).keys()])) === '9841D88D8B003CEA');
    let same = 0;
    for (const id of ids) { const w = S.wordFor(`word ${id}`, id, id * 40), a = S.read(w), b = K.unpack('BLACKWELL', w); if (K.parityOk(w) && a.form === b.form && a.form === 9 && a.core === b.quat32 && b.payload16 === S.encStyle(id, id * 40) && a.freq === b.freq && a.amp === b.amp) same++; }
    check('the kernel layout page reads the same Blackwell fields and parity', same === 24);
}
{
    const env = S.say([['rain', 2, 600], ['flood', 0, 0]]), ref = K.envelope(10, env.slice(1, -1));
    check('the envelope is the one the kernel layout page writes for Kind 10', String(env) === String(ref));
    let fixed = 0, refused = 0;
    for (let w = 1; w <= 2; w++) for (let b = 0; b < 64; b++) { const e = env.slice(); e[w] ^= 1n << BigInt(b); const r = S.open(e); if (r.fixed && r.fixed.word === w - 1 && r.fixed.bit === b && String(r.body) === String(env.slice(1, -1))) fixed++; }
    for (const w of [0, 3]) for (let b = 0; b < 64; b++) { const e = env.slice(); e[w] ^= 1n << BigInt(b); if (S.open(e).error) refused++; }
    check('any one flipped bit in a word is repaired; in the header or check word it is refused', fixed === 128 && refused === 128, `${fixed} repaired, ${refused} refused`);
    check('other Kinds are refused, and so is a last word that points to nothing', !!S.open(S.seal(env.slice(1, -1), 3)).error && !!S.open(S.say([['rain', 2, 600]])).error);
}
{
    const syms = S.AMINO.map(a => a.sym), std = [...new Set(S.CODE.replace(/\*/g, ''))];
    check('24 different parallels: the 20 standard amino acids, U, O, fMet and stop', new Set(syms).size === 24 && std.length === 20 && [...std, 'U', 'O', 'fM', '■'].every(x => syms.includes(x)) && S.AMINO.every((a, i) => a.id === i + 1));
    check('every parallel says how it works, why it matches and where it breaks', S.AMINO.every(a => a.how && a.match && a.differs && ['strong', 'fair', 'loose'].includes(a.fit)));
    const c = S.codonChanges();
    check('the genetic code: 61 codons for amino acids, 3 stops, AUG and UGG unique', S.CODE.length === 64 && S.codonsOf('*').join() === 'UAA,UAG,UGA' && S.codonsOf('M').join() === 'AUG' && S.codonsOf('W').join() === 'UGG' && c.total === 549 && c.same + c.other + c.stop === 549, JSON.stringify(c));
    const carbons = a => a.mol.filter(([, , t]) => !t).length, want = { A: 1, R: 4, N: 2, D: 2, C: 1, Q: 3, E: 3, G: 0, H: 4, I: 4, L: 4, K: 4, M: 3, F: 7, P: 3, S: 1, T: 2, W: 9, Y: 7, V: 3, U: 1, O: 10, fM: 3 };
    check('drawn side chains have the right number of carbons', S.AMINO.every(a => !a.mol || carbons(a) === want[a.sym]));
}
check('the page loads nothing from the network', !/<(?:script|link|img|iframe)\b[^>]*\b(?:src|href)="https?:/i.test(html) && !/@import|url\(/.test(html));
console.log(`\n${n - fail} of ${n} checks passed`);
process.exit(fail ? 1 : 0);
