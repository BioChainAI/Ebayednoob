// The Abrahamic Cube: every check in one command.
//
//   node "Pages/Abrahamic Cube/tests/all.cjs" [-j N] [--allow-partial]
//
// The exact checks of abrahamic_core.js (tests/verify.cjs: the cube document's claims A*, the bridge to the norm-5 and
// norm-7 trees B*, cross-checks against hyperbolic_core.js and orbital_core.js X*), and the finite quotients X^{p,q}
// with their spectra (reference/contained.py, needs numpy; without it reported as skipped, never passed). Both also
// check that the committed ledger (reference/results, assets/ledger-data.js) is up to date. The preregistered claims
// AC1-AC6 rerun their decisive runs against their records (slow; they need the Lexicon's pinned WordNet archive, and
// AC6 SimLex-999 and MEN in the Stage-2 cache, else they report skipped).
'use strict';
const { runAll, parseArgs } = require('../../../scripts/lib/runner.cjs');

const AC = 'Pages/Abrahamic Cube/';
const RUNS = [
    ['abrahamic-cube', 'the cube\'s claims, the bridge and the cross-checks (exact)', ['node', AC + 'tests/verify.cjs', '--check']],
    ['abrahamic-cube', 'the contained system: Ramanujan quotients and the one-way walk', ['python3', '-B', AC + 'reference/contained.py', '--check'],
        { python: ['numpy'] }],
    // proposal S1: the Canon Hub's data file and its in-page certificate check
    ['abrahamic-cube', 'S1 Canon Hub: data current, 89 certificates peel exactly', ['node', AC + 'tests/scripture_hub.cjs']],
    ['abrahamic-cube', 'S1 Canon Hub: assets/canon-data.js matches the placements', ['python3', '-B', '-I', AC + 'scripture/build_hub.py', '--check']],
    // Two Septuagints: counts, profiles and the page's change log
    ['abrahamic-cube', 'Two Septuagints: the page counts every profile as lxx_profiles.py does', ['node', AC + 'tests/septuagint.cjs']],
    ['abrahamic-cube', 'Two Septuagints: counts add up and assets/lxx-data.js is current', ['python3', '-B', '-I', AC + 'scripture/septuagint/lxx_profiles.py', '--check']],
    // the preregistered claims (PREREGISTRATION.md): rerun every decisive run and compare it with its record
    ['abrahamic-cube', 'AC1, AC2, AC4, AC5 reproduce their records', ['python3', '-B', '-I', AC + 'reference/run_ac.py', 'check', 'ac1', 'ac2', 'ac4', 'ac5'],
        { python: ['numpy'], tags: ['slow'] }],
    ['abrahamic-cube', 'AC6 reproduces its record (SimLex-999)', ['python3', '-B', '-I', AC + 'reference/run_ac.py', 'check', 'ac6'],
        { python: ['numpy'], tags: ['slow'], optional: true }],
    ['abrahamic-cube', 'AC1 and AC3: Node reproduces the certificates', ['node', AC + 'tests/ac_node.cjs'], { tags: ['slow'] }],
    ['abrahamic-cube', 'AC7 and AC8 reproduce their record (MEN, SimLex-999, WordSim-353)', ['python3', '-B', '-I', AC + 'reference/run_ac.py', 'check', 'ac78'],
        { python: ['numpy'], tags: ['slow'], optional: true }],
    ['abrahamic-cube', 'AC9-AC11 reproduce their record (MEN, MTurk-771, SimLex-999, WordSim-353)', ['python3', '-B', '-I', AC + 'reference/run_ac.py', 'check', 'ac911'],
        { python: ['numpy'], tags: ['slow'], optional: true }],
    ['abrahamic-cube', 'explainers: the AC9-AC11 aggregates are up to date', ['python3', '-B', '-I', AC + 'reference/explain_ac911.py', '--check'],
        { python: ['numpy'], tags: ['slow'], optional: true }],
    // the explainers: the explorer's words against the reference's hashes, and the published aggregates
    ['abrahamic-cube', 'explainers: rtree.js addresses and the published aggregates', ['node', AC + 'tests/explainers.cjs']],
    ['abrahamic-cube', 'explainers: the tree data file is up to date (WordNet)', ['python3', '-B', '-I', AC + 'reference/build_explainer_data.py', '--check'],
        { python: ['numpy'], tags: ['slow'] }],
    ['abrahamic-cube', 'explainers: the aggregates are up to date (MEN, SimLex-999, WordSim-353)', ['python3', '-B', '-I', AC + 'reference/explain_ac78.py', '--check'],
        { python: ['numpy'], tags: ['slow'], optional: true }],
];
module.exports = { RUNS };

if (require.main === module) runAll(RUNS, parseArgs()).then(code => process.exit(code));
