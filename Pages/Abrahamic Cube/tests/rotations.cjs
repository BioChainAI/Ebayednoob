// Rotations and circles (scripture/rotations/): the explainer's arithmetic against the Python record.
//   node "Pages/Abrahamic Cube/tests/rotations.cjs"
// rotations.py decides the claims RC1-RC16 and writes results.json and rotations-data.js. This recomputes every claim
// with rotations.js, the file the page itself runs, and compares: exact fields exactly, angles to 1e-6 degrees, and
// RC6's Monte Carlo p bit for bit (the same xoshiro128** generator and seed). It also checks that the data file is
// results.json, and that every local link on the three scripture-geometry pages resolves to a file.
'use strict';
const fs = require('fs');
const path = require('path');

const SCR = path.resolve(__dirname, '../scripture');
const DIR = path.join(SCR, 'rotations');
const R = require(path.join(DIR, 'rotations.js'));
const VR = require(path.join(SCR, 'reader', 'verse-reader.js'));
const REC = JSON.parse(fs.readFileSync(path.join(DIR, 'results.json'), 'utf8'));
const DATA = require(path.join(DIR, 'rotations-data.js'));
const PL = JSON.parse(fs.readFileSync(path.join(SCR, 'results/placements.json'), 'utf8')).placements;
let failed = 0;
const check = (ok, text) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`); if (!ok) failed++; };

check(JSON.stringify(DATA) === JSON.stringify(REC), 'rotations-data.js carries results.json');
const refs = R.pilotRefs(), tiles = Object.fromEntries(refs.map(r => [r, R.verseTile(r)]));
check(refs.length === REC.inputs.pilot_verses, `${refs.length} pilot verses`);
check(tiles['Gen.1.1'].w === 0x50c0051000c1397an && tiles['John.1.1'].w === 0x50c800501756a23an, 'Gen 1:1 and John 1:1 tiles match the codec');

// RC1
const rebuilt = refs.filter(r => R.garner(R.MODULI.map(m => tiles[r].x % m)) === tiles[r].x).length;
const ctrl1 = refs.filter(r => R.garner([881, 883, 883].map(m => tiles[r].x % m), [881, 883, 883]) === tiles[r].x).length;
check(rebuilt === REC.RC1.rebuilt && ctrl1 === REC.RC1.control_repeated_modulus_rebuilt, `RC1: ${rebuilt} rebuild, control ${ctrl1}`);
// RC2
const agree = refs.filter(r => R.engineReading(tiles[r].w).crt === tiles[r].x).length;
check(agree === REC.RC2.agree && R.engineReading(tiles['Gen.1.1'].w).crt === REC.RC2.example.engine_reads, `RC2: engine CRT agrees on ${agree}`);
// RC3
const keys = new Map();
refs.forEach(r => { const e = R.engineReading(tiles[r].w), k = [e.cycleStep, e.wheelUnit, e.locus, e.form].join(); keys.set(k, (keys.get(k) || 0) + 1); });
const rec3 = new Map(REC.RC3.engine_readings.map(e => [[e.cycle_step, e.wheel_unit, +e.locus.slice(1), e.form].join(), e.verses]));
check(JSON.stringify([...keys].sort()) === JSON.stringify([...rec3].sort()), 'RC3: the engine readings and their counts');
check(refs.filter(r => R.d1Reading(tiles[r].w).x === tiles[r].x && R.d1Reading(tiles[r].w).form === 5).length === refs.length, 'RC3: the D1 reading decodes every pilot verse');
// RC4
check(REC.RC4.steps.every(s => JSON.stringify(R.power([1, 1, 0, 0], s.k)) === JSON.stringify(s.q)) && R.firstReturn([1, 2, 0, 0], 8) === null, 'RC4: the rotor states, control');
// RC5
const letters = R.S5.map((g, i) => ['S5.' + i, g]).concat(R.S7.map((g, i) => ['S7.' + (i + 1), g]));
const books = PL.map(p => [p.id, p.gamma]);
const rows = letters.concat(books);
check(rows.length === REC.RC5.angles.length && rows.every(([id, q], i) => {
    const a = REC.RC5.angles[i];
    return a.id === id && a.cos === R.cosText(q) && a.locks === R.locks(q) && Math.abs(a.deg - R.rotationDeg(q)) < 1e-6;
}), `RC5: cosines, angles and locks of ${rows.length} quaternions`);
const returned = rows.filter(([, q]) => R.firstReturn(q, 720) !== null).length;
check(returned === 0 && R.firstReturn([1, 1, 0, 0], 720) === 4 && R.firstReturn([1, 1, 1, 1], 720) === 3, 'RC5: none returns within 720 steps (exact powers); controls return at 4 and 3');
// RC6
const mods = books.map(([, q]) => R.rotationDeg(q) % 30), D = R.ksUniform(mods, 30);
const p = R.ksMonteCarlo(D, mods.length, REC.RC6.seed, REC.RC6.draws);
check(Math.round(D * 1e6) / 1e6 === REC.RC6.D && Math.round(p * 1e6) / 1e6 === REC.RC6.p, `RC6: D = ${D.toFixed(6)}, p = ${p.toFixed(6)}`);
// RC7
check(refs.every(r => { const v = +r.split('.')[2], x = tiles[r].x; return x % 8 === 0 && x % 30 === 10 * ((2 * v) % 3) && x % 720 % 40 === 0; }), 'RC7: rotor step, node rule, frame');
// RC8
const best = R.closestMatch(200);
let asClose = 0; for (let m = 2; m <= 1000; m++) if (R.closestMatch(m).gap <= best.gap) asClose++;
check(asClose === REC.RC8.slot_counts_as_close && best.hand === REC.RC8.closest.hand && best.target === REC.RC8.closest.target, `RC8: ${asClose} slot counts as close`);
// RC11, RC12
const sameSet = (a, b) => JSON.stringify(a.map(String).sort()) === JSON.stringify(b.map(String).sort());
check(sameSet(R.lpsSet(5), R.S5) && sameSet(R.lpsSet(7), R.S7), 'RC11: S5 and S7 are the LPS sets');
const inSet = (q, S) => S.some(s => s.every((c, i) => c === q[i]));
check(R.S5.every(q => inSet(R.clockTurn(q), R.S5)) && R.S7.every(q => inSet(R.clockTurn(q), R.S7)), 'RC12: the clock maps both letter sets to themselves');
// RC13-RC16: the reader and the S.P.I.R.E. claims, field by field against the record
const S = R.spireClaims(VR, refs, tiles, books);
for (const id of ['RC13', 'RC14', 'RC15', 'RC16']) {
    const diff = Object.entries(S[id]).filter(([k, v]) => REC[id][k] !== v);
    check(diff.length === 0, `${id}: ${Object.keys(S[id]).length} fields agree${diff.length ? ' (differ: ' + diff.map(([k, v]) => `${k} ${v} vs ${REC[id][k]}`).join(', ') + ')' : ''}`);
}
check(VR.read(0x50c0051000c1397an, 'BIBLE_VERSE_ADDRESS').x === 5416400 && VR.validate(0x50c0051000c1397an).length === 0, 'reader: Gen 1:1 reads X = 5,416,400 and validates');

// local links on the three pages
const PAGES = ['geometry/index.html', 'rotations/index.html', 'atlas/index.html'];
for (const pg of PAGES) {
    const html = fs.readFileSync(path.join(SCR, pg), 'utf8'), base = path.dirname(path.join(SCR, pg));
    const links = [...html.matchAll(/(?:href|src)="([^"#]+)(?:#[^"]*)?"/g)].map(m => m[1]).filter(u => !/^(https?:|mailto:|data:)/.test(u));
    const missing = links.filter(u => !fs.existsSync(path.join(base, decodeURIComponent(u))));
    check(missing.length === 0, `${pg}: ${links.length} local links resolve${missing.length ? ' (missing: ' + missing.join(', ') + ')' : ''}`);
}
console.log(failed ? `${failed} check(s) failed` : 'rotations: ok');
process.exit(failed ? 1 : 0);
