// The kernel layout page's twelve default layouts and the legacy one, against SHD-CCP's own list.
//
//   node tests/contracts/default-layouts.cjs
//
// Compares Pages/Kernel Layout/kernel_layouts.js with 00_Ontology_Core/default_layouts.json in the SHD-CCP checkout: the
// numbers, names, bit ranges, signed and always-zero fields, the registered Kinds and the 24 styles. Field names differ
// (the page uses short ones), so fields are compared by position. Exits 2 when the checkout is missing.
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const S = require(path.join(ROOT, 'scripts', 'lib', 'siblings.cjs'));
const K = require(path.join(ROOT, 'Pages', 'Kernel Layout', 'kernel_layouts.js'));
const core = path.join(S.dir('SHD-CCP'), 'SHD-CCP_Kernel_Ontology', '00_Ontology_Core');
if (!S.present('SHD-CCP')) { console.log(`skipped: no SHD-CCP checkout at ${S.dir('SHD-CCP')}`); process.exit(2); }
const spec = JSON.parse(fs.readFileSync(path.join(core, 'default_layouts.json'), 'utf8')), kinds = JSON.parse(fs.readFileSync(path.join(core, 'carrier_kinds.json'), 'utf8')).kinds;
let failed = 0;
const line = (ok, label, detail = '') => { if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'FAIL'}  ${label}${detail ? `  ${detail}` : ''}`); };

const page = Object.values(K.LAYOUTS), all = [...spec.layouts, ...spec.legacy];
line(page.length === all.length, `both list ${all.length} layouts`, `page ${page.length}`);
for (const x of all) {
    const L = page.find(l => l.n === x.number), legacy = spec.legacy.includes(x);
    if (!L) { line(false, `${x.number}. ${x.name}: missing on the page`); continue; }
    const mine = L.fields.map(([name, , hi, lo, c]) => [lo, hi - lo + 1, !!L.signed && name !== 'form', c === 'zero'].join()), theirs = x.fields.map(f => [f.lsb, f.width, !!f.signed, !!f.zero].join());
    line(L.name === x.name && !!L.old === legacy && mine.join(' ') === theirs.join(' '), `${x.number}. ${x.name}: name, ${legacy ? 'legacy' : 'default'}, ${theirs.length} fields`);
    if (x.kinds.length && x.id !== 'carrier') line(x.kinds.every(k => L.kind.includes(kinds[k].name) && L.kind.includes(`(${k}`)), `    Kind ${x.kinds.join(', ')}`, L.kind);
}
line(K.STYLES.slice(1).join() === spec.styles.join(), 'the 24 styles, in order');
process.exit(failed ? 1 : 0);
