// The Scripture geometry explorer (scripture/explorer/): a pinned copy of the root in BioChainAI/BioChain-AI.
//   node "Pages/Abrahamic Cube/tests/scripture_explorer.cjs"
// 1. The copy matches its pin (scripture/explorer/verify.mjs: version stamp and SHA-256 of each file, VENDOR.json).
// 2. The 89 placements embedded in the page are the ones in scripture/results/placements.json (id, name, canons, w5,
//    w7, sector path, certificate and both parents), so the page cannot drift from the S1 record unnoticed.
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const DIR = path.resolve(__dirname, '../scripture/explorer');
let failed = 0;
const check = (ok, text) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`); if (!ok) failed++; };

try {
    process.stdout.write(execFileSync(process.execPath, [path.join(DIR, 'verify.mjs')], { encoding: 'utf8' }));
    check(true, 'the copy matches VENDOR.json');
} catch (e) {
    process.stdout.write(e.stdout || '');
    check(false, 'the copy matches VENDOR.json');
}

const html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
const m = html.match(/const PL=(\[[\s\S]*?\]);\n/);
check(!!m, 'the page embeds its placements');
if (m) {
    const page = JSON.parse(m[1]);
    const rec = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../scripture/results/placements.json'), 'utf8')).placements
        .map(p => [p.id, p.name, p.canons || '', p.w5, p.w7, p.sector_path, p.gamma, p.first_parent || '', p.last_parent || '']);
    check(page.length === rec.length, `${page.length} placements in the page, ${rec.length} in placements.json`);
    check(JSON.stringify(page) === JSON.stringify(rec), 'every embedded placement equals its record');
}
console.log(failed ? `${failed} check(s) failed` : 'scripture explorer: ok');
process.exit(failed ? 1 : 0);
