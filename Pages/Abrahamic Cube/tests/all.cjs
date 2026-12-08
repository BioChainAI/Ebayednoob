// The Abrahamic Cube: every check in one command.
//
//   node "Pages/Abrahamic Cube/tests/all.cjs" [-j N] [--allow-partial]
//
// The exact checks of abrahamic_core.js (tests/verify.cjs: the cube document's claims A*, the bridge to the norm-5 and
// norm-7 trees B*, cross-checks against hyperbolic_core.js and orbital_core.js X*), and the finite quotients X^{p,q}
// with their spectra (reference/contained.py, needs numpy; without it reported as skipped, never passed). Both also
// check that the committed ledger (reference/results, assets/ledger-data.js) is up to date.
'use strict';
const { runAll, parseArgs } = require('../../../scripts/lib/runner.cjs');

const AC = 'Pages/Abrahamic Cube/';
const RUNS = [
    ['abrahamic-cube', 'the cube\'s claims, the bridge and the cross-checks (exact)', ['node', AC + 'tests/verify.cjs', '--check']],
    ['abrahamic-cube', 'the contained system: Ramanujan quotients and the one-way walk', ['python3', '-B', AC + 'reference/contained.py', '--check'],
        { python: ['numpy'] }],
];
module.exports = { RUNS };

if (require.main === module) runAll(RUNS, parseArgs()).then(code => process.exit(code));
