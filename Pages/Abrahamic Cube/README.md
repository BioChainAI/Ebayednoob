# The Abrahamic Cube

A 2D square, 3D cube and 4D tesseract driven by the exact clock 1 + i, and an analysis of the cube as the centre of the
Geometric Engine of Time: its six channels, five tiers and torsional one-way Markov pump.

| File | What it is |
| --- | --- |
| `index.html` | The hub: the section, the finding, how it connects, the claims ledger, corrections, roadmap, glossary |
| `engine.html` | The interactive engine (2D square, 3D cube, 4D tesseract), as supplied, with a hub link and two corrections |
| `mathematics.html` | The architecture document with a check after each section (built from `reference/mathematical_architecture.md`) |
| `analysis.html` | The analysis: u -> 1 + 2u, the norm-5 and norm-7 trees, the contained system, lexicons, proposed claims AC1-AC6; two labs |
| `abrahamic_core.js` | The exact core (BigInt): quaternions, the clock, the fold, the pump holonomy, Hurwitz units, tiers, the trees, addresses |
| `tests/verify.cjs` | Every claim, checked: A1-A23 (the document), B1-B16 (the bridge), X1-X2 (against `hyperbolic_core.js`, `orbital_core.js`) |
| `reference/contained.py` | The finite quotients X^{p,q} on PGL2(F_q), q = 13, 17: spectra, girth, the non-backtracking walk, commutation (numpy) |
| `reference/results/` | The committed outputs of both, read by the pages through `assets/ledger-data.js` |
| `reference/mathematical_architecture.md` | The architecture document, as supplied |
| `PREREGISTRATION.md` | The claims AC1–AC6, registered before any code that tests them, and their amendments |
| `reference/acref/`, `reference/run_ac.py` | The Python reference that decides AC1–AC6 (`run_ac.py ac1 … ac6 [--dry]`, `check …`) |
| `tests/ac_node.cjs` | AC1(d, f) and AC3(c): Node reproduces the reference's words and certificates |
| `reference/results/ac/` | The decisive and dry-run records, and `RESULTS.md` (five supported, AC6 inconclusive) |
| `reference/build_mathematics.py` | Rebuilds `mathematics.html` from the document and its check callouts (then run `node scripts/install-page-chrome.mjs`) |

## Checks

```
node "Pages/Abrahamic Cube/tests/all.cjs"                       both checks (also part of tests/run-all.cjs)
node "Pages/Abrahamic Cube/tests/verify.cjs" --write             after changing the core or a claim: rewrite the ledger
python3 -B "Pages/Abrahamic Cube/reference/contained.py" --write after changing contained.py (then verify.cjs --write)
```

`--check` (what `tests/all.cjs` runs) fails if `reference/results/*.json` or `assets/ledger-data.js` is out of date.

## The finding

For the 24 Hurwitz units u, N(1 + 2u) = 5 + 4 Re(u). The order-6 units become the eight quaternions 2 +- i +- j +- k of
norm 7, whose imaginary parts are the cube's vertices; the order-4 units become 1 +- 2i, 1 +- 2j, 1 +- 2k of norm 5,
the face centres of the voxel cube and the generators of the Hyperbolic Lexicon's tree. The two sets generate free
trees (8- and 6-regular) that commute through 48 square relations, with the cube's rotation group as the symmetry of
the base vertex (the zero point). Folded modulo q they give Ramanujan graphs with a one-way, doubly stochastic
non-backtracking walk. Exact and invertible, but not compression: depth L costs 3 + (L - 1) log2 7 bits.

Tags follow the site's discipline: [PROVEN], [ESTABLISHED], [COMPUTED], [DEFINITION], [CORRESPONDENCE],
[INTERPRETIVE], [OPEN].
