# Rotations and circles: the plan

Registered 2026-12-13. This file fixes how we decide whether the Geometric Harmonics Calculator, the Abrahamic Cube
and the Canon Atlas are connected, and which candidate connections are tested. The explainer
([index.html](index.html)) shows each claim working; [rotations.py](rotations.py) decides them and writes
[results.json](results.json). A later change is recorded as a dated amendment at the end, with its reason.

## The three systems

| | Geometric Harmonics Calculator (engine v10) | Abrahamic Cube | Canon Atlas |
| --- | --- | --- | --- |
| What turns | Five tori with windings 8-16, a 30-node clock, an 8-step rotor (1+i)^k, 12-10-8 gears | S5 = 1 ± 2i, 1 ± 2j, 1 ± 2k (norm 5), S7 = 2 ± i ± j ± k (norm 7), the certificate γ of every book | Lenses inside circles, 64 rim ticks, three hands at X mod 881, 883, 887 |
| Angle per step | 12° a node, 45° a rotor step (90° in 3D), a 30° tooth (the π/6 lock) | 126.87° (S5), 81.79° (S7) | 360°/n per child, 137.5° on the spiral, 5.625° a rim bit |
| Does it close? | Yes: 30 nodes, 8 steps, 720 frames | No: every letter has infinite order | The zoom branches; the hands are finite cycles |
| 64-bit word | Engram: Form at 40-43, cycle step and wheel unit at 56-63, core read as payload mod 690,017,701 | γ: four integers up to 18 bits | Verse tile: Form 0x5 at 60-63 (D1), core = three 10-bit residues |

Sources: `Pages/Geometric Calculator/manual.html` (chapters 4, 5, 10, 11, 12) and its `index.html`;
`reference/acref/quat.py`, `abrahamic_core.js` and `scripture/results/placements.json`; `scripture/atlas/index.html`.

## Kinds of connection

| Kind | Meaning | Test | Tag if it holds |
| --- | --- | --- | --- |
| Shared specification | Built the same on purpose | Read both sources; compute the same values on both sides | COMPUTED |
| Mathematical identity | True whatever the data | A proof or a published theorem, plus a numerical check | PROVEN |
| Statistical regularity | A pattern design and mathematics do not force | A registered statistic against a stated null | COMPUTED, else retired |
| Coincidence | A near-match found by looking | Score against random design constants; count the pairs compared | INTERPRETIVE at most |

*Similar* means sharing a structure (the same primes, the same 64-bit word, the same group). *Synchronised* means both
systems are at matching phases of their own cycles under a mapping stated in advance. Without a stated mapping there is
nothing to test.

## Rules

- Exact claims are all or nothing. `rotations.py` decides them; the explainer recomputes them in the browser with
  `rotations.js`, and `tests/rotations.cjs` checks that Node reproduces `results.json`.
- Every test has a control, a deliberately broken variant that must fail. If a control passes, the test is void.
- Statistical claims use the shared `hpstep.prng.Rng`, seeds from 7,000,000, and α = 0.05 with a Holm correction
  across every statistical claim of this file.
- A pattern found after looking goes into the coincidence register. It is promoted only if a new prediction,
  registered first and tested on data not yet seen, confirms it.
- Every case is reported. Nothing is dropped after a run.

## Instances

- The 89 certificates of `scripture/results/placements.json` (85 books and 4 inner nodes).
- The 573 verses of the D3 pilot chapters: Genesis 1-11, Psalm 119, Jeremiah 10, Lamentations 1 and John 1.
- The six S5 and eight S7 letters.

## The claims register

| # | Claim | Kind | Prediction | Control that must fail |
| --- | --- | --- | --- | --- |
| RC1 | The atlas hands and the engine's Form 2 use the same moduli 881, 883, 887 | Shared spec | Holds | Moduli 881, 883, 883: addresses must fail to rebuild |
| RC2 | The engine's CRT readout of a verse tile (payload mod 690,017,701) gives back X | Shared spec | Fails | A core holding X directly must pass |
| RC3 | The engine's engram field map reads a verse tile as D1 defines it | Shared spec | Fails | An engine-made tile must read its own Form back |
| RC4 | The rotor (1+i)^k is the quaternion double cover: 45° a step in the plane, 90° in 3D, −4 at step 4, 16 at step 8 | Identity | Holds | 1+2i must not return after 8 steps |
| RC5 | No S5 or S7 letter and no certificate turns by a rational multiple of π, so none meets the 30° grid or closes | Identity (Niven) | Holds | 1+i and 1+i+j+k must lock and return |
| RC6 | The 89 certificate angles modulo 30° are uniform (Kolmogorov-Smirnov, 10,000 draws, seed 7,000,000) | Statistical | Uniform holds (p ≥ 0.05) | A set within 1.5° of the teeth must give p < 0.05 (seed 7,000,001) |
| RC7 | A verse address sits at rotor step X mod 8 = 0, 30-node position 10 × (2v mod 3), and a 720-frame position that is a multiple of 40 | Identity | Holds | With 199 slots, the rotor rule must fail |
| RC8 | Near-matches between the hand steps and the other systems' angles (24 pairs) | Coincidence | Retired if it depends on a design constant | Not applicable |
| RC9 | Ps 119 is 22 stanzas of 8 verses: one rotor turn per stanza | Identity on counts; meaning INTERPRETIVE | Holds | Not applicable |
| RC10 | Chapter lengths favour the engine's cycle lengths (8, 12, 22, 30) more than a smooth null predicts | Statistical, deferred until every verse count is loaded | No prediction | Shuffled lengths must show no excess |
| RC11 | S5 and S7 are the Lubotzky-Phillips-Sarnak normal-form generator sets for p = 5 and p = 7 | Identity (literature) | Holds; the Ramanujan mixing is the cube's AC5 | AC5's own controls |
| RC12 | The clock 1+i maps S5 to S5 and S7 to S7, swaps the light and dark tetrahedra of S7 at every step, and is the identity after 4 steps | Identity | Holds | Turning by 1+2i must take some S5 letter out of S5 |

RC10 is registered now so its design is fixed before the data exists: for each m in {8, 12, 22, 30}, the share of
chapters whose length is divisible by m, against the share expected under a null that smooths the chapter-length
distribution with a ±3 window; one-sided, Holm-corrected; the known acrostic chapters reported as a separate arm.

## Amendments

- 2026-12-13: RC12 added during the first run of RC1-RC11, as an exact claim (all or nothing). It reuses
  `abrahamic_core.js`'s `clockNormalises` fact (conjugation by 1+i is the 90° turn about i) and adds the action on the
  two letter sets. No statistical claim was added or changed after a run.
- 2026-12-13, before any of them was run: RC13-RC16 registered. Two inputs are new. (1) The decision on RC2 and RC3:
  the engine side gets a Kind-aware reader (`../reader/`), and D1 stays as it is. This follows D1's own migration plan
  in BioChainAI/SHD-CCP (`decisions/D1-form-id-position`): streams declare their Kind, and the engine's engram layout
  (Form at 40-43) is the named profile `EINSTEIN1_TILES`. The calculator's `index.html` is not edited. (2) A fourth
  rotary system, S.P.I.R.E.: the pump clock and the 64-bit kernel ABI of BioChain-AI `protocol/` (commit 1438a65),
  copied in Owl Academy `BioChain-AI/BioChain_Enterprise/` (commit 9e0c127). Its pump clock has 720 frames in 12
  sectors of π/6 (60 frames each), with crystallization windows at ticks 6 and 12 (frames 360 and 0). Its kernel puts
  the Form at 60-63, as D1 does, and an even-parity bit at 59 over the other 63 bits. Its chain weave multiplies unit
  quaternions in order and checks a mirror chain (the conjugates in reverse order).

| # | Claim | Kind | Prediction | Control that must fail |
| --- | --- | --- | --- | --- |
| RC13 | Read with the reader under the declared Kind `BIBLE_VERSE_ADDRESS`, every pilot tile gives back its own book, chapter, verse, token 0 and X; the reader refuses a word with no declared Kind | Shared spec | Holds (573 of 573) | The same tiles read under `EINSTEIN1_TILES` must not give back X (expected 0 of 573) |
| RC14 | The reader's validator (the decoding rules of BIBLE-VERSE-1 section 7, ported to the D1 layout) accepts every honest pilot tile, and with S.P.I.R.E.'s even parity written into the reserved bit 59 it rejects every single-bit flip of every tile (573 × 64) | Shared spec and identity | Holds. Reported without a prediction: the share of single-bit flips the validator catches without parity, and how many of today's tiles a S.P.I.R.E. node's `unpack` would reject on parity | Two-bit flips inside the core: parity must miss some |
| RC15 | On the S.P.I.R.E. pump clock (frame = X mod 720), a verse (token 0) sits on a π/6 sector boundary exactly when v ≡ 0 (mod 3), the same verses that sit on node 0 of the engine's 30-node clock, and in a crystallization window (frame 0 or 360) exactly when m = (book · 152 + chapter) · 177 + v ≡ 0 (mod 9) | Identity (from the formula for X) | Holds | With 199 slots, the sector rule must fail |
| RC16 | Every certificate γ is an exact chain weave: peeling γ (E5) gives a letter word whose ordered product is γ up to a unit; the mirror chain (conjugates in reverse order) equals conj(γ) exactly, so a mirror check adds nothing to the forward check; the reversed chain without conjugates differs from γ | Identity | Holds for all 89 | A word of one repeated letter: the reversed chain must equal the forward chain |
- 2026-12-13, after the first run of RC13-RC16: the first implementation of RC14's control checked the two-bit flips
  with the whole validator (parity and the section 7 rules) instead of parity alone, as registered above. The whole
  validator caught all 5,730, so that run marked the control void. The script now checks parity alone, as registered,
  and keeps both counts in `results.json`. No prediction or threshold was changed.
