# AC1–AC11: results

Decided on 2026-12-10 under `../../../PREREGISTRATION.md` (registered the same day, in its own commit, before any code
that tests the claims) and its Amendment 1 (the write-up's readings and errata). The order was: registration; the
Python reference (`../../acref/`, `../../run_ac.py`); each claim's dry run; its decisive run. The JSON records are in
this folder (`dry/` for the dry runs). `python3 -B -I "Pages/Abrahamic Cube/reference/run_ac.py" check ac1 ac2 ac4 ac5 ac6`
reruns every decisive run and compares it with its record, ignoring timings.

| # | Claim | Verdict | Deciding numbers |
| --- | --- | --- | --- |
| AC1 | One quaternion certifies both addresses | **supported** | (a)–(f): 0 failures on 82,115 nouns; Node reproduces every hash |
| AC2 | Fewer letters for wide families, not fewer bits | **(a) supported, (b) supported** | R_L = 119,103/141,458 = 0.8420 ≤ 0.85; R_B = 1.0180 ≥ 0.95 |
| AC3 | The order of recording does not matter | **supported** | γ57 = γ75 on all 82,115; the 2,213 multi-parent synsets name both parents |
| AC4 | Exact probabilities in the ledger | **supported** | (a) 1/82,115 for every synset in both trees; (b) 200,000 walks and (c) 10,000 ranked words verified exactly |
| AC5 | The contained system mixes at the Ramanujan rate | **supported** | TV_max(8) = 0.0139, 0.0232, 0.0488 for q = 13, 17, 29 (< 0.05) |
| AC6 | The second relation and human similarity | **inconclusive** | ρ(P) − ρ(F) = −0.0009 [−0.0269, 0.0213]; ρ(P) − ρ(C) = −0.0019 [−0.0264, 0.0200] |

## AC1 · One quaternion certifies both addresses: supported

- (a) primitive with norm 5^|w5| · 7^|w7|, (b) both peels exact with one candidate per step, (c) injective, (e) the
  T_last prefix property: 0 failures each on the 82,115 noun synsets.
- (d) and (f), in Node (`tests/ac_node.cjs`, on `abrahamic_core.js` 1.0.0 unchanged):
  - L3's words computed from the pinned view `data/wordnet_nouns_v1.js` have the same SHA-256 as the Lexicon's
    `noun_words`: `80373c79…`.
  - The certificate list matches: `55ee97f0…`.
- Words: |w5| ≤ 36 letters, |w7| ≤ 29. Certificate coordinates ≤ 81 bits. 0.64 ms per certificate in Python; Node
  computes both lists and decodes them in 37 s.
- w7's parent differs from w5's on exactly the 2,213 multi-parent synsets.
- Controls, all failing as required:
  - No rewrite (canon(A·B)): the 7-first peel misses w7 on all 82,115.
  - The associate generator: fails on 82,114. The exception is entity.n.01, whose w7 is the single letter [0]. An
    associate left-divides the same quaternions, so a one-letter word still peels.
  - The zero-letter sector rule: 6,184 collisions.

## AC2 · Fewer letters, not fewer bits: (a) supported, (b) supported

- Over the 3,291 nodes with more than 5 children (54,147 child edges): R_L = 0.841967 (exact 119103/141458), which is
  within 0.85 by a margin of 0.008. R_B = 1.017991.
- The sector rule writes wide families' child indices in 16% fewer letters and about 2% more bits.
- Wide families by size: 1,084 with 6–7 children, 1,811 with 8–25, 263 with 26–49, 97 with 50–125, 30 with 126–343,
  5 with 344–625, and 1 larger.
- Over all synsets (reported, not decided): the sector rule on T_first uses 0.8293 of L3's letters and 1.0027 of its
  bits. The longest words are 36 (L3) and 31 (sector rule) letters.
- Control m7 := m5: R_L = 1, failing (a) as required.
- Dry run (verbs, no decision): R_L = 0.8898, R_B = 1.0758.

## AC3 · The order of recording does not matter: supported

- γ57 = γ75 on all 82,115 nouns. Node reproduces the γ75 list (`55ee97f0…`, the same list).
- Before canon, B·Ã was ±A·B̃ on every synset: no other unit was ever needed.
- For each of the 2,213 multi-parent synsets, w5 names its first pointer and w7 its last, and they differ.
- Controls: canon(B·A) and canon(A·B) each differ from the certificate on all 82,115 synsets.

## AC4 · Exact probabilities in the ledger: supported

- (a) Every synset has probability exactly 1/82,115 under the subtree-size measure of each tree.
- (b) 100,000 walks per tree. The verifier rebuilt both words from each record's certificate alone, found the same
  synset through both tries, and recomputed p_rec exactly every time.
  - Stopping depths ran from 0 to 19; 4 walks stopped at entity.n.01.
  - χ² diagnostic over entity's 3 children (2 degrees of freedom, not decided): 2.58 (T_first) and 0.45 (T_last).
- (c) 10,000 ranked words of length 1–40 were each decoded from q7(word) alone and recomputed exactly. The largest
  denominator has 155 bits.
- Controls:
  - The float ledger differs from the exact value on every walk (200,000) and every word (10,000).
  - The verifier with reversed children rejects 199,967 of 200,000 records (see Amendment 1, item 2).

## AC5 · The contained system mixes at the Ramanujan rate: supported

TV_max(t) for t = 0–12, exact rationals shown to 4 places:

| q | n | t = 3 | 4 | 5 | 6 | 7 | **8** | 9 | 10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 13 | 2,184 (bipartite) | 0.9607 | 0.7612 | 0.2648 | 0.0985 | 0.0354 | **0.0139** | 0.0052 | 0.0019 |
| 17 | 4,896 (bipartite) | 0.9825 | 0.8884 | 0.4429 | 0.1588 | 0.0631 | **0.0232** | 0.0083 | 0.0027 |
| 29 | 12,180 | 0.9965 | 0.9754 | 0.8361 | 0.3488 | 0.1337 | **0.0488** | 0.0182 | 0.0068 |

- t₀ = 6 for all three graphs. (a) holds at t = 3 and (b) at t = 8.
- q = 29 passes by a margin of 0.0012, the case the registration called uncertain.
- The first t with TV_max ≤ 0.25 is 6, 6 and 7; the first with TV_max ≤ 0.05 is 7, 8 and 8.
- The simple random walk (reported) is slower. At t = 8 its TV is 0.0547 (q = 13), 0.0926 (q = 17) and 0.1604
  (q = 29).
- Control: the circulant ℤ/2184 with ±1…±4 has TV_max(8) = 0.9782, failing as required.

## AC6 · The second relation and human similarity: inconclusive

- On SL's 666 noun pairs: ρ(P) = 0.588981, ρ(F) = 0.589921, ρ(C) = 0.590872.
- Word-level intervals (V = 751 words):
  - ρ(P) − ρ(F) = −0.000940, interval [−0.026906, 0.021286];
  - ρ(P) − ρ(C) = −0.001891, interval [−0.026442, 0.020017].
  Neither lies above 0, and neither lies entirely at or below 0.
- Row-bootstrap intervals (reported): [−0.0148, 0.0120] and [−0.0152, 0.0107].
- P's score differs from C's on 144 pairs and from F's on 632.
- Controls:
  - Gold shuffled: the mean ρ over 20 permutations is 0.0060 (P), 0.0052 (F) and 0.0057 (C), all within the
    0.0434 band.
  - Words shuffled: ρ(F) − ρ(F_shuffled) = 0.5892, interval [0.4328, 0.7391], above 0.
- Dry run on MEN's 2,005 noun–noun pairs (no decision): ρ(P) = 0.4046, ρ(F) = 0.4030, ρ(C) = 0.4059.

**Reading.**
- The second hierarchy adds no measurable similarity signal on SimLex's nouns at this sample size. The point
  estimates are slightly negative.
- L3's letter distance alone reaches ρ = 0.590 on these pairs.
- The second factor is exact bookkeeping (AC1, AC3, AC4). Whether it carries meaning a lexicon can use is not shown
  here.


## AC7 and AC8 · a second relation beyond hypernymy (Amendment 2)

Registered on 2026-12-12 (Amendment 2, commit `941b0a8`), before any code for them. The blind dry run came first, then
the decisive run on 2026-12-12. The record is `ac7-ac8.json` (the dry run: `dry/ac7-ac8.json`). The explainers
`../../../explainers/ac7-ac8.html` and `../../../explainers/relation-trees.html` take the verdicts apart.

| # | Claim | Verdict | vs L3 alone (F) | vs no relation (C) | vs relation shuffled (S) |
| --- | --- | --- | --- | --- | --- |
| AC7 | Part–whole as the second relation, on MEN | **inconclusive** | +0.0202 [-0.0207, +0.0628] | +0.0173 [-0.0235, +0.0592] | +0.1944 [+0.1255, +0.2706] |
| AC8 | Topic domain as the second relation, on MEN | **inconclusive** | -0.0044 [-0.0274, +0.0172] | -0.0074 [-0.0299, +0.0137] | +0.0124 [-0.0037, +0.0321] |

- **ρ on MEN's 2,005 noun pairs:** P_part 0.4232, P_dom 0.3986, F 0.4030,
  C 0.4059, S_part 0.2288, S_dom 0.3862; P_last (reported)
  0.4046.
- **Intervals:** word-level, seed 7, 10,000 resamples. The row-level intervals (reported) for P_part − F and
  P_part − C are [+0.0006, +0.0403] and
  [-0.0022, +0.0373].
- **Controls,** both failing as required:
  - gold shuffled: every arm's mean ρ over 20 permutations is within ±0.0250;
  - words shuffled: ρ(F) − ρ(F_shuffled) = +0.3963 [+0.2938, +0.4944].
- **Checks that must pass:** all passed (Amendment 3, item 1).
- **Reported, not deciding:**
  - SimLex-999 nouns (666): P_part − F -0.0319 [-0.0942, +0.0182], P_dom − F -0.0247 [-0.0682, +0.0068]. Neither beats L3, as
    predicted.
  - WordSim-353 relatedness (245): P_part − F +0.0303 [-0.0325, +0.1022], P_dom − F +0.0329 [-0.0390, +0.1161].

**Why, in brief** (exploratory, `ac7-ac8-explain.json`):
- **AC7 points the right way but is too small for MEN.**
  - Pairs that part–whole brings closer sit at MEN's 56th percentile, and pairs it pushes apart at the 46th.
  - The word-bootstrap SD of P_part − F is 0.021, so a true gain is confirmed half the time only at about +0.042,
    and 80% of the time at about +0.059. The observed +0.020 would be confirmed in about 16% of samples like MEN.
  - It beats its shuffle by +0.19 because a random "whole" builds long, arbitrary chains (mean depth 15, max 51).
- **AC8 moves scores without moving meaning.**
  - The 844 MEN pairs it changes split 43rd against 44th percentile, like its shuffle.
  - Renumbering explains much of it. 4,066 synsets change parent, but 55,380 more keep their root chain and get a new
    address because their siblings were renumbered.
- **A topology-only distance** (edges, immune to renumbering) gives the same picture: P_part − F
  +0.013 [−0.033, +0.061].


## AC9–AC11 · part against member, on a distance renumbering cannot move, sized for +0.06 (Amendment 4)

Registered on 2026-12-12 (Amendment 4, commit `d7f5185`), before any code for them. The blind dry run came first,
then the decisive run on 2026-12-12. The record is `ac9-ac11.json` (dry run: `dry/ac9-ac11.json`). The explainer
`../../../explainers/ac9-ac11.html` takes the verdicts apart.

The deciding statistic is the pair-weighted mean over MEN (2,005 pairs) and MTurk-771 (770 pairs). Its 95% interval is
a word-level bootstrap over their 1,521 word types. δ = +0.06.

| # | Claim | Verdict | vs L3 alone (F_e) | vs shuffled | Power at +0.06 |
| --- | --- | --- | --- | --- | --- |
| AC9 | Part links (`#p`) alone | **bounded** | -0.0058 [-0.0383, +0.0245] | +0.0687 [+0.0368, +0.1049] | 96% |
| AC10 | Member links (`#m`) alone | **bounded** | -0.0021 [-0.0258, +0.0186] | +0.0768 [+0.0362, +0.1283] | 100% |
| AC11 | Part against member | **inconclusive** | P_p − P_m -0.0037 [-0.0438, +0.0370] | | |

- **Per set** (word-level intervals): P_p − F_e is +0.0011 [-0.0379, +0.0402] on MEN and -0.0240 [-0.0710, +0.0179] on MTurk-771.
  P_m − F_e is +0.0014 [-0.0246, +0.0264] and -0.0111 [-0.0535, +0.0227]. The fresh set's sign check, which "supported" would have
  needed, is negative for both.
- **ρ:**
  - MEN: F_e 0.3832, P_p 0.3843, P_m 0.3845, S_p 0.2943,
    S_m 0.2828;
  - MTurk-771: F_e 0.4727, P_p 0.4486, P_m 0.4615.
- **Reported:** AC7's combined tree on this distance, P_pms − F_e, is -0.0016 [-0.0407, +0.0352]. On SimLex-999 every relation
  arm is below F_e (0.5938).
- **Controls,** both failing as required:
  - gold shuffled: every arm on both sets is within its band;
  - words shuffled: F_e − F_e^sh = +0.3690 [+0.2908, +0.4483].

**Reading** (the last three points are exploratory, `ac9-ac11-explain.json`):
- Part links and member links each add less than +0.06 to L3 on relatedness, at 96% power or better. Both beat random
  rewiring by about +0.07, so their structure is real but already largely in the hypernym tree.
- AC7's +0.020 on MEN shrinks to +0.013 on edges and to about zero once a fresh set is pooled in.
- A relation tree is a trade. It brings a few pairs closer (on MEN, part links: 222 pairs at the 57th percentile of
  the ratings) and pushes many apart (609). On MTurk-771 the relations rarely apply, so the trade is almost all cost.
- Member links are largely taxonomic: a wolf under *Canis*, not under a pack.
