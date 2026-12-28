# The Kind-aware verse-tile reader

`verse_reader.py` is the reference; `verse-reader.js` mirrors it for pages (`window.VerseReader`, or `require` in Node).
Words are integers in Python and BigInt in JavaScript.

## Why it asks for the Kind

D1 (BioChainAI/SHD-CCP, `decisions/D1-form-id-position`) put the Form ID at bits 60-63, which is where the S.P.I.R.E.
kernel (BioChain-AI `protocol/shdccp_kernel.py`) and every working `shdccp/2` codec already keep it. The Geometric
Harmonics Calculator's engram kept its Form at bits 40-43 until 2026-12-27; D1's migration names that layout as the
profile `EINSTEIN1_TILES`, and the one the calculator writes now, with the Form at 60-63, `EINSTEIN2_TILES`. The same 64
bits read differently under each layout, and the bits cannot say which layout wrote them, so `read(word, kind)` refuses a word with no declared Kind.

| Kind | Layout | Used by |
| --- | --- | --- |
| `BIBLE_VERSE_ADDRESS` | Form 0x5 at 60-63; 59-56 reserved; gate 48-55 (locus, sigma, language, flags); 47-44 reserved; scheme 40-43; witness 36-39; scale 32-35 = 0; core: X mod 881, 883, 887 at 20-29, 10-19, 0-9 | The scripture explorer, the Canon Atlas |
| `EINSTEIN1_TILES` | Cycle step 61-63, wheel unit 58-60, locus 53-55, Form 40-43, Fibonacci scale 32-35, CRT core = low 32 bits mod 690,017,701 | The legacy layout, for reference only: the Geometric Harmonics Calculator's engram, before 2026-12-27 |
| `EINSTEIN2_TILES` | Form 60-63, cycle step 57-59, wheel unit 54-56, locus 49-51, Fibonacci scale 32-35, the same CRT core | The Geometric Harmonics Calculator's engram, now |

## Validation

`validate(word)` lists the rules a `BIBLE_VERSE_ADDRESS` tile breaks: the decoding rules of BIBLE-VERSE-1, section 7,
moved onto the D1 positions (Form, reserved bits, scale, core bits 30-31, the witness and scheme registries, canonical
residues, the book range, locus against token, sigma). An empty list means the tile is accepted.

`with_parity(word)` writes the S.P.I.R.E. kernel's even parity (bit 59 over the other 63 bits) into the reserved bit 59,
and `validate(word, parity_bit=True)` checks it. Whether BIBLE-VERSE-1 adopts that bit is an open decision; the
measurements are claim RC14 in `../rotations/PLAN.md`.

## Checked by

`../rotations/rotations.py` (claims RC13 and RC14) and `tests/rotations.cjs`, which runs the JavaScript copy against
the Python record.
