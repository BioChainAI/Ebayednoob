// The Canon Atlas (scripture/atlas/index.html): its embedded data against the S1 record.
//   node "Pages/Abrahamic Cube/tests/scripture_atlas.cjs"
// 1. The 89 placements embedded in the page are the ones in scripture/results/placements.json.
// 2. Both trees embedded in the page give every placed node the parent placements.json records (T_first's parent for
//    the named divisions, T_last's for codex order), so the atlas files every book where the S1 record does.
'use strict';
const fs = require('fs');
const path = require('path');

const html = fs.readFileSync(path.resolve(__dirname, '../scripture/atlas/index.html'), 'utf8');
const rec = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../scripture/results/placements.json'), 'utf8')).placements;
let failed = 0;
const check = (ok, text) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`); if (!ok) failed++; };

const m = html.match(/const PL=(\[[\s\S]*?\]), TR=(\{[\s\S]*?\});\n/);
check(!!m, 'the page embeds its placements and trees');
if (m) {
    const page = JSON.parse(m[1]), trees = JSON.parse(m[2]);
    const want = rec.map(p => [p.id, p.name, p.canons || '', p.w5, p.w7, p.sector_path, p.gamma, p.first_parent || '', p.last_parent || '']);
    check(JSON.stringify(page) === JSON.stringify(want), `every one of ${page.length} embedded placements equals its record`);
    for (const [tree, key] of [['first', 'first_parent'], ['last', 'last_parent']]) {
        const parent = {};
        for (const [p, kids] of Object.entries(trees[tree])) kids.forEach(k => { parent[k] = p; });
        const bad = rec.filter(r => r[key] && parent[r.id] !== r[key]).map(r => r.id);
        check(bad.length === 0, `T_${tree}: every placed node hangs under its recorded parent${bad.length ? ' (' + bad.join(', ') + ')' : ''}`);
    }
}
console.log(failed ? `${failed} check(s) failed` : 'scripture atlas: ok');
process.exit(failed ? 1 : 0);
