# The Abrahamic Cube: preregistration

Registered 2026-12-10, before any code that tests these claims exists. The claims, instances, controls, metrics,
decision rules and predictions below are fixed. A later change is recorded as a dated amendment at the end of this
file, with its reason. Results computed before an amendment are reported under the rules in force when they ran.

The analysis page (`analysis.html` §7) drafted AC1–AC6 in one line each and said they would be preregistered with
thresholds, corpora and controls before any experiment. This file is that registration. Where it changes a draft, the
change and its reason are given under "Changes from the draft".

## What was known before registration

- The hub's ledger (`tests/verify.cjs`, A1–A23, B1–B16, X1–X2) and `reference/contained.py`. These are about the cube,
  the two trees and the quotients X(p, q) for q = 13, 17. They touch no WordNet synset, no similarity set and no walk
  profile.
- Counts on WordNet 3.0 nouns, made on 2026-12-10 to design the claims (counting only; no address, certificate,
  probability, distance or score was computed): 82,115 noun synsets; 2,213 have two or more `@`/`@i` pointers
  (2,134 have two, 63 three, 12 four, 3 five, 1 six); in 21,524 synsets the chain to the root through each node's
  *last* pointer differs from the chain through its *first*; the last-pointer forest has one root (entity.n.01),
  3,299 nodes with more than 5 children and at most 511 children; the first-pointer forest (L3's spanning tree) has
  3,291 nodes with more than 5 children, 396 with more than 25, and at most 659.
- The Hyperbolic Lexicon's own Stage-2 results on SimLex-999 (its L15) are public in this repository. They use its
  H3, H2 and flat arms. None of the arms below has been scored on any set.

## Claims under test

| # | Claim | Kind | Track |
| --- | --- | --- | --- |
| AC1 | One integer quaternion certifies both addresses of every WordNet noun synset: the L3 word and a second, norm-7 word | exact | CPU + Node |
| AC2 | The sector rule writes the child indices of wide families in fewer letters than L3, but not in fewer bits | exact (counts) | CPU |
| AC3 | The certificate does not depend on which of the two relations is recorded first | exact | CPU + Node |
| AC4 | Rational Markov measures on the trees give every generated entry an exact probability that a verifier holding only the ledger record reproduces | exact | CPU |
| AC5 | The contained system mixes as the Ramanujan property predicts: the non-backtracking walk on X(7, q) is near uniform two steps after ⌈log₇ 8n⌉ | exact (rational) | CPU |
| AC6 | On SimLex-999's nouns, distance in the product of the two trees tracks human similarity better than the L3 tree alone and better than the same construction without the second relation | statistical | CPU |

## Fixed design inputs

- **E1** The work lives in `Pages/Abrahamic Cube/`. It loads, unchanged and read-only: `abrahamic_core.js` 1.0.0 (Node);
  the Hyperbolic Lexicon's Python reference (`Pages/Hyperbolic Lexicon/reference/lexicon`: `wordnet`, `address`,
  `senses`, `stage2data`, `stats2`) and the Hyperbolic Oracles' `hpstep` (its `prng.Rng` and `problems`), imported
  with `python3 -B -I` and an explicit `sys.path`.
- **E2** Generators and letters. S5 is `P.GENS` = (1 + 2i, 1 − 2i, 1 + 2j, 1 − 2j, 1 + 2k, 1 − 2k), letters 0–5, inverse
  c ↦ c xor 1 (as in L3). S7 is the cube's sectors 1–8 as letters 0–7: 2+i+j+k, 2+i−j+k, 2+i−j−k, 2−i+j+k, 2−i+j−k,
  2−i−j−k, 2−i−j+k, 2+i+j−k, inverse s ↦ G(s + 1) − 1 with G(R) = ((6 − R) mod 8) + 1 (letters 0↔5, 1↔4, 2↔3, 6↔7).
  q5(w) and q7(w) are the products of a word's letters, left to right.
- **E3** The two trees on WordNet nouns. *T_first* is L3's spanning tree: each synset's parent is the first `@` or `@i`
  pointer of its data line. *T_last* uses the last such pointer. Both have entity.n.01 as their only root. Children are
  ordered by synset offset in both.
- **E4** The words.
  - w5(s) is L3's word, computed by `lexicon.address.noun_words(wn)`, unchanged.
  - w7(s) is the *sector rule* on T_last. entity.n.01 sits at the word [0]. Child k of a node with c children takes
    m = max(1, ⌈log₇ c⌉) letters: the m base-7 digits of k, most significant first. Each digit d chooses the d-th of
    the 7 forward letters at the current word, that is the letters 0–7 in order without the inverse of the word's
    last letter.
  - w7f(s) is the same sector rule on T_first. It is used only by AC2 and by AC6's control arm.
- **E5** Peeling. Peel_p(x, S) repeats, while p divides N(x): find the g ∈ S with ḡx ≡ 0 (mod p) in every coordinate,
  require exactly one, record its letter and replace x by ḡx/p. It returns the letters, or fails at the first step with
  zero or several candidates.
- **E6** The certificate. With A = q5(w5(s)) and B = q7(w7(s)):
  - prim(x) is x divided by the gcd of its coordinates.
  - B̃ is the 7-part of the 7-first factorization of prim(Ā·B·A): Peel_7 on it with S7, multiplied back in order.
  - Ã is the 5-part of the 5-first factorization of prim(B̄·A·B): Peel_5 with S5, multiplied back.
  - canon(x) is the lexicographically greatest of the eight coordinate tuples x·u, u ∈ {±1, ±i, ±j, ±k}.
  - γ57(s) = canon(A·B̃) and γ75(s) = canon(B·Ã). The certificate is γ(s) = γ57(s).
  Reading: x ↦ x·o is the action on the base vertices o5 of the 6-regular tree and o7 of the 8-regular tree. A norm-7
  quaternion fixes o5 and a norm-5 one fixes o7, so A·B̃ sends (o5, o7) to (A·o5, B·o7): the pair of addresses.
- **E7** Distances. The letter distance between two words of one tree is |u| + |v| − 2·|common prefix of u and v|.
  The product distance is the sum of the two trees' letter distances (the ℓ1 metric of T6 × T8).
- **E8** Authority. Exact claims are decided by the Python reference (`reference/acref/`, written after this
  registration). Node reproduces AC1's and AC3's certificate lists by SHA-256 before either is shown as holding in the
  browser.

## Common rules

- **Exact claims** are all-or-nothing. A claim is **supported** if every case passes and **refuted** by any single
  failure, which is recorded as a counterexample.
- **Controls.** Every test has at least one control, a deliberately broken variant that must show its weakness on at
  least one case. If a control passes, the test is **void**, the claim stays open, and the test is repaired by
  amendment.
- **Randomness.** The shared generator `hpstep.prng.Rng` (= `hyperbolic_core.js` `Rng`). Seeds:
  - AC4: walks on T_first 1,000,000 + i; walks on T_last 2,000,000 + i; ranked words 3,000,000 + i;
  - dry runs: 4,000,000 + i;
  - AC6: gold permutations 6,000 + i; the word-permutation control 6,100.
  Bootstrap intervals use the Lexicon's `stats2` (numpy `default_rng(7)`, 10,000 resamples, 95% percentile).
- **Dry runs.**
  - AC1–AC4 dry-run on WordNet's verb forest: its roots hang under a virtual root at [1] in both rules, as in the
    Lexicon's verb forest.
  - AC5 dry-runs on q = 5.
  - AC6 dry-runs on MEN's noun–noun pairs with the arms only, no decision.
  Dry runs fix code, never a threshold.
- **Reporting.** Every case and cell is reported. Nothing is dropped after a run.

## Shared instances

- **WordNet 3.0**, pinned exactly as in the Lexicon's preregistration: nltk_data `wordnet.zip`, SHA-256
  `cbda5ea6eef7f36a97a43d4a75f85e07fccbb4f23657d27b4ccbc93e2646ab59`, `reference/golden/make_wordnet_v1.cjs --check`.
- **SimLex-999**, pinned as in the Lexicon's `reference/golden/stage2_pins_v1.json` (`simlex`: SHA-256
  `ca00ff8515a36cde32d13c2b83def23f5a167b67db93ebfcfb7dae039ba22c0b`, 44,050 bytes). SL is its 666 rows with POS `N`,
  all covered in the 82,115 nouns. The gold is the `SimLex999` column. Senses are `lexicon.senses.senses(w, U_full)`.
- **MEN** (dry run only), pinned the same way (`men`), its noun–noun rows as the Lexicon's L15 reads them.

---

## AC1 · One quaternion certifies both addresses

**Claim.** For every WordNet 3.0 noun synset s:
- (a) γ(s) is primitive and N(γ(s)) = 5^|w5(s)| · 7^|w7(s)|;
- (b) Peel_5(γ(s), S5) returns exactly w5(s), and Peel_7(γ(s), S7) returns exactly w7(s), each with exactly one
  candidate at every step;
- (c) γ is injective on the 82,115 synsets;
- (d) w5 is L3's word list: the SHA-256 of the list (`lexicon.address.words_sha256`) is the same when Node computes
  it from `data/wordnet_nouns_v1.js` with the L3 rule;
- (e) u is a T_last-ancestor of v exactly when w7(u) is a proper prefix of w7(v);
- (f) Node computes the same certificate list, compared by the SHA-256 of its canonical text (one line per synset in
  offset order: `offset a b c d`).

**Instances.** All 82,115 noun synsets.

**Metric.** Failures of each of (a)–(f). Reported:
- the distributions of |w5|, |w7| and the certificate's coordinate bits;
- the synsets where w7's parent differs from w5's (expected: the 2,213 multi-parent synsets);
- milliseconds per certificate in Python and Node.

**Controls that must fail.**
1. *No rewrite:* canon(A·B) in place of γ. Peel_7 must fail to return w7(s) on at least one synset.
2. *An associate generator:* S7 with 2+i+j+k replaced by its associate (2+i+j+k)·i = −1+2i+j−k. Peel_7 must fail on at
   least one synset.
3. *Zero-letter sector rule:* m = ⌈log₇ c⌉ without max(1, ·). It must break the injectivity of w7.

**Decision.** Exact and all-or-nothing on (a)–(f); void if a control passes.

**Prediction.** Supported.
- A product of a primitive quaternion of norm 5^a and one of norm 7^b is primitive: 5 cannot divide it because the
  norm-7^b factor is invertible mod 5, and likewise for 7. So it has a factorization for each order of the primes,
  unique up to unit migration (Hurwitz; Conway and Smith, *On Quaternions and Octonions*, ch. 5).
- S5 and S7 hold exactly one Lipschitz representative of each left-associate class, so each peel step has exactly
  one candidate.
- The 7-first peel returns w7 because γ75 = γ57·u for a unit u. Both send (o5, o7) to (A·o5, B·o7), and an element
  fixing both base vertices with norm 1 is a unit.
- Control 1 should fail on most multi-parent synsets.

## AC2 · Fewer letters for wide families, not fewer bits

**Claim.** Over the nodes v of T_first with c_v > 5 children (3,291 nodes), with m5(c) = max(1, ⌈log₅ c⌉) and
m7(c) = max(1, ⌈log₇ c⌉):
- (a) *letters:* R_L = Σ c_v·m7(c_v) / Σ c_v·m5(c_v) ≤ 0.85;
- (b) *bits:* R_B = R_L · log₂7 / log₂5 ≥ 0.95. A letter of the sector tree carries log₂ 7 bits, a letter of L3's tree
  log₂ 5.

**Instances.** T_first, as counted by the Python reference. m5 and m7 are computed in integers: the least m ≥ 1 with
base^m ≥ c.

**Metric.** R_L and R_B as exact fractions (R_B reported to 6 decimals; its decision compares
R_L·log₂7 ≥ 0.95·log₂5 in binary64 with a margin report). Reported:
- the same two ratios over all 82,115 synsets, Σ|w7f| / Σ|w5|;
- the histogram of c over the wide nodes;
- the longest words.

**Control that must fail.** m7 := m5 (the base not changed) must give R_L = 1 and fail (a).

**Decision.** (a) and (b) are decided separately: each is supported if its inequality holds, refuted otherwise.

**Prediction.**
- (a) Uncertain. The continuous ratio ln 5 / ln 7 = 0.827 is just below 0.85, but ceilings move it. Families of 6–7
  children halve their letters, while families of 8–25 keep 2 letters in both.
- (b) Uncertain, leaning supported. Changing the base creates no information, but base 5 wastes more of its last
  letter for some c (c = 6 takes 4.64 bits in L3 and 2.81 in the sector tree). If 6- and 7-child families dominate,
  (b) is refuted and the sector rule saves bits where L3 rounds badly.

## AC3 · The order of recording does not matter

**Claim.** For every noun synset s:
- (a) γ57(s) = γ75(s): the certificate built by recording the L3 path first equals the one built by recording the
  second relation first;
- (b) for each of the 2,213 multi-parent synsets, the parent named by w5(s) through L3's trie is its first pointer, the
  parent named by w7(s) through T_last's trie is its last pointer, and the two differ;
- (c) Node computes the same γ75 list, compared by SHA-256 as in AC1(f).

**Instances.** All 82,115 noun synsets; (b) on the 2,213.

**Metric.** Failures of (a)–(c). Reported: on how many synsets γ75 needed a unit other than ±1 before canon; on how many
the unrewritten products differ.

**Controls that must fail.**
1. canon(B·A) must differ from γ57 on at least one synset.
2. canon(A·B) must differ from γ57 on at least one synset.

**Decision.** Exact and all-or-nothing; void if a control passes.

**Prediction.** Supported, by AC1's argument. Both controls fail on many synsets: neither plain product is the
certificate.

## AC4 · Exact probabilities in the ledger

**Claim.**
- (a) Under the subtree-size measure on each tree, every noun synset has probability exactly 1/82,115. The measure
  works as follows. s(v) is the number of synsets in v's subtree. At v the walk stops with probability 1/s(v), or
  moves to child c with probability s(c)/s(v).
- (b) *Walks.* 100,000 walks are run on T_first and 100,000 on T_last.
  - At each node v, r = Rng.below(s(v)). r = 0 stops the walk. Otherwise the walk takes the child whose cumulative
    range of s(c) values, in offset order, contains r − 1.
  - The generator writes one record per walk: γ(s) of the synset where it stopped, the tree's name, and p_rec, the
    product of the chosen transition probabilities multiplied as exact fractions during the walk.
  - A verifier holding only the record peels γ to (w5, w7), maps both words to synsets through the two tries,
    requires that they name the same synset, and recomputes the probability along the decoded path. It must equal
    p_rec exactly.
- (c) *Ranked measure.* On the sector tree, the first letter has weights 8, 7, …, 1 over 36 for letters 0–7. Each later
  letter has weights 7, 6, …, 1 over 28 for the 7 forward letters in letter order.
  - 10,000 words are drawn with lengths 1 + Rng.below(40), the letters by Rng.below over the integer weights. The
    generator records q7(word) and the exact probability.
  - The verifier peels q7(word) with S7 alone and recomputes the probability. It must match.

**Instances.** As stated; the seeds of the common rules.

**Metric.** Failures of (a)–(c). Reported:
- the depth distribution of the walks;
- a χ² diagnostic of the stops over the 25 depth-1 subtrees (not decided);
- the largest denominator in (c).

**Controls that must fail.**
1. *A float ledger:* p_rec multiplied in binary64 and then converted exactly must differ from the exact value on at
   least one walk of (b) and one word of (c).
2. *A verifier with children in reverse offset order* must mismatch on at least one walk.

**Decision.** Exact and all-or-nothing; void if a control passes.

**Prediction.** Supported: (a) is a telescoping product, and (b) and (c) follow from AC1 and from B8 of the ledger.

## AC5 · The contained system mixes at the Ramanujan rate

**Claim.** For q ∈ {13, 17, 29}, build X(7, q) as `reference/contained.py` does: 2,184, 4,896 and 12,180 vertices, the
first two bipartite on PGL₂(F_q) and the third on PSL₂(F₂₉).
- The non-backtracking walk runs on the 8n directed states (v, s). From (v, s) it moves to one of the 7 states
  (v·s, t) with t ≠ inv(s), each with probability 1/7.
- TV(t) is the total variation distance after t steps, from a start state (identity, s₀), to the uniform distribution
  on the states it can occupy at time t. For a bipartite graph, that is the 4n states whose vertex lies on the side of
  parity t; otherwise all 8n. TV_max(t) is the largest over the 8 starts s₀.
- With t₀ = ⌈log₇(8n)⌉ (6 for all three graphs):
  - (a) TV_max(t₀ − 3) > 0.5;
  - (b) TV_max(t₀ + 2) < 0.05.

**Instances.** The three graphs. Exact path counts (integers), and TV as an exact rational.

**Metric.** TV_max(t) for t = 0…12, exact, printed to 6 decimals. Reported:
- the first t with TV_max ≤ 0.25 and the first with TV_max ≤ 0.05;
- the simple random walk's profile measured the same way, on vertices.

**Control that must fail.** The 8-regular circulant Cayley graph of ℤ/2184 with generators ±1, ±2, ±3, ±4, under the
same non-backtracking walk and measure, must have TV_max(8) ≥ 0.05.

**Decision.** Supported if (a) and (b) hold for every q; refuted by any failure; void if the control passes.

**Prediction.**
- (a) holds by counting: 7³ = 343 states are reachable at t = 3, far fewer than any class.
- (b) Supported for q = 13 and 17; uncertain for q = 29. The Ramanujan bound gives
  TV(t) ≲ ½·7^(−(t − log₇ M)/2) on M states, before polynomial factors. At t = 8 that is about 0.02 (q = 13), 0.03
  (q = 17) and 0.065 (q = 29).
- The source of the location is Lubetzky and Peres, *Cutoff on all Ramanujan graphs*, GAFA 2016: the
  non-backtracking walk's cutoff is at log_{d−1}(dn).

## AC6 · The second relation and human similarity

**Claim.** On SL (666 SimLex-999 noun pairs), with each pair read by the maximum over its sense pairs of
−(a distance) (Sym), let ρ(X) be Spearman's ρ of arm X against the gold:
- **P** (product): the letter distance of w5 plus the letter distance of w7;
- **F** (L3 alone): the letter distance of w5;
- **C** (no second relation): the letter distance of w5 plus that of w7f (the sector rule on T_first).

The claim is that P beats both: ρ(P) − ρ(F) > 0 and ρ(P) − ρ(C) > 0.

**Instances.** SL and its gold as pinned. Senses in U_full.

**Metric.** ρ on exact tie-class codes (`lexicon.stats2.rho`). The paired differences have word-level intervals
(`lexicon.stats2.ci_rho`, seed 7, 10,000 resamples). Reported:
- the row-bootstrap intervals (`ci_rho_rows`);
- the number of SL pairs whose P and C scores differ;
- ρ of each arm;
- the dry run on MEN (not decided).

**Controls that must fail.** If either fails as required, AC6 is void.
1. *Gold shuffled.* For each arm, the 20 gold permutations `lexicon.stats2.permute_rows(gold, 6000 + i)` give
   |mean ρ| ≤ 5/√(20·665) = 0.0434 (`gold_band_holds`).
2. *Words shuffled.* The w5 words permuted among the 82,115 synsets by `Rng(6100).shuffle`, read as F. The interval of
   ρ(F) − ρ(F_shuffled) must lie above 0, or SL does not see the tree.

**Decision.** Supported if both intervals, ρ(P) − ρ(F) and ρ(P) − ρ(C), lie above 0. Refuted if either lies entirely
at or below 0. Inconclusive otherwise.

**Prediction.** Inconclusive is most likely.
- A quarter of the nouns change their root chain in T_last, but a pair's score changes only when its best sense pair
  sits under a multi-parent node.
- Adding a second, mostly identical tree also rescales the scores.
- A refutation against C is possible if the second relation adds noise.
- This is the one claim that decides whether the second factor adds anything to a lexicon beyond exact bookkeeping.

## Changes from the draft

- **AC1.** The draft asked that the pair decode "from the quaternion pair alone". The pair of words already does that
  (B8). The registered claim is stronger: one quaternion certifies both words, through both factorization orders.
- **AC2.** The draft compared digits only. Letters of the two trees carry different bits, so (b) adds the bit ratio.
  Without it a "shorter" address could be longer in bits.
- **AC3.** "Identical address under both recording orders" is made exact as γ57 = γ75. The plain products in either
  order are the controls, because they are not order-independent.
- **AC4.** The registration adds the WordNet measure and the verifier's view. The ledger record is the certificate,
  never the path.
- **AC5.** On the bipartite graphs the walk is periodic, so the distance is taken to the uniform distribution on the
  reachable parity class. The thresholds and t₀ = ⌈log₇ 8n⌉ are the draft's.
- **AC6.** The draft scored "held-out WordNet glosses" by "a Markov measure fitted on the product tree". A tree measure
  scores synsets, not text, so that test was not well defined. The registered test asks the same question, whether
  the second factor adds information a lexicon can use, on human similarity. It uses a pinned set, arms without
  fitted parameters, and a control arm that isolates the second relation.

## What none of this decides

- Whether the cube's geometry places words by meaning. Every address here comes from WordNet's hierarchy.
- Whether a learned model benefits from product addresses. A learned model would need its own registration.
- Whether the torsional pump's holonomy is the lattice's torsion (analysis §5, a correspondence).

## Amendments

### Amendment 1 · 2026-12-10, write-up: readings and errata

Written after every decisive run, which ran under the registration as committed. No threshold, instance or arm was
changed. It records readings the code had to make and three errors in the registration's reported diagnostics. The
results are in `reference/results/ac/RESULTS.md`.

1. **AC4's χ² diagnostic.** The registration said "the 25 depth-1 subtrees". That was wrong: entity.n.01 has 3 children
   in both trees (physical_entity, abstraction, thing). The diagnostic was computed over those 3. It is reported and
   decides nothing.
2. **AC4's control 2, read.** "A verifier with children in reverse offset order" is read as a verifier whose
   word-to-synset tables are built from the trees with each child list reversed. "Mismatch" is read as rejecting the
   record or recomputing a different value. It rejected 199,967 of 200,000 records, because the two words then name
   different synsets. Under a measure where every synset has the same mass, as (a) proves for this one, recomputing
   the probability alone cannot see a wrong tree. The cross-check of the two words is what catches it. A future test
   of a verifier should use a non-uniform measure.
3. **Dry-run seeds and sizes.** The registration listed 4,000,000 + i for every dry run. AC4's dry run used
   4,000,000 + i (T_first), 5,000,000 + i (T_last) and 7,000,000 + i (ranked words), with 10,000 walks per tree and
   1,000 words. Dry runs decide nothing.
4. **AC1's control 2.** It failed on 82,114 of 82,115 synsets, as required. The exception is entity.n.01, whose w7 is
   the single letter [0]. An associate g·u left-divides exactly the quaternions g does, so a one-letter word still
   peels; on longer words the unit rotates the remainder and the peel fails.
5. **AC1(d), read.** The registration's "the same when Node computes it from `data/wordnet_nouns_v1.js`" is checked by
   comparing Node's SHA-256 with the Python run's SHA-256 of `noun_words`. Both are `80373c79…`.

### Amendment 2 · 2026-12-12, AC7 and AC8: a second relation beyond hypernymy, registered before any code

Written on 2026-12-12 for roadmap phase 3b, before any module, loader, scorer or runner for these claims existed. It
registers two claims, AC7 and AC8, with the definitions they need. Nothing registered above is changed. AC6 asked
whether a second *hypernym* path helps and was inconclusive. These claims ask the same question of two relations that
the hypernym tree does not hold at all, part–whole and topic domain, on relatedness, where such relations should
matter most, and on a set three times larger.

**What was known before this amendment.**
- Everything in `reference/results/ac/`, including AC6's dry run on MEN's 2,005 noun–noun pairs:
  ρ(F) = 0.4030, ρ(C) = 0.4059 and ρ(P) = 0.4046 for AC6's last-parent arm, with intervals. F and C reappear below as
  comparison arms, so their MEN values are known. No new arm has been scored on any set.
- Counts on WordNet 3.0 nouns, made on 2026-12-12 to design the claims (structure only; no address, distance or score
  was computed):
  - **Pointers.** 20,405 noun synsets have a holonym pointer to a noun: `#p` part, `#m` member or `#s` substance
    (7,859 have a `#p`). 4,098 have a topic-domain pointer `;c`.
  - **T_part.** Under the rule of item 1 it rejects no link. It has one root, no cycle, and a root chain different
    from T_first's for 45,958 synsets. 3,347 nodes have more than 5 children, at most 391.
  - **T_dom.** It keeps 4,092 domain links and rejects 6 that would close a cycle; following every `;c` link
    unconditionally gives cycles involving 1,265 synsets. It has one root and a root chain different from T_first's
    for 24,758 synsets. 3,219 nodes have more than 5 children, at most 657.
- The Lexicon's L15 results on SimLex-999, MEN and WordSim-353 (its own arms) are public in this repository.

| # | Claim | Kind | Track |
| --- | --- | --- | --- |
| AC7 | With part–whole as the second relation, product-tree distance tracks MEN's relatedness better than L3 alone, than the second factor without the relation, and than the same tree with the relation's targets shuffled | statistical | CPU |
| AC8 | The same with topic domain as the second relation | statistical | CPU |

**1. The relation trees.** For a relation R, T_R is built from T_first by one rule, the *greedy rule*.
- Visit the noun synsets in offset order. A synset with at least one R-pointer to a noun takes the first such
  pointer's target d (data-line order) as its parent, unless the synset is d or an ancestor of d in the tree as it
  stands at that moment; then it keeps its T_first parent.
- R_part is the holonym pointers `#p`, `#m` and `#s` together. R_dom is the topic-domain pointer `;c`. Region `;r` and
  usage `;u` domains are not used: they name places and registers, not topics.
- Children are ordered by offset, entity.n.01 is the root, and w7R is the sector rule (E4) on T_R.

**2. The arms.** Each is read by Sym (the maximum over sense pairs of −distance), with E7's letter distances:
- P_part: d(w5) + d(w7part);
- P_dom: d(w5) + d(w7dom);
- F and C: as in AC6;
- S_part and S_dom, the *relation-shuffled* trees. The R-targets are permuted among the synsets that have an R-pointer:
  the k-th such synset in offset order takes the target of the π(k)-th, with π = `Rng(6200).shuffle` for part and
  `Rng(6300).shuffle` for domain. Then the greedy rule is applied. The arm is d(w5) + d(w7) on that tree.
- Reported only: P_last (AC6's arm).

**3. Instances.**
- *Deciding:* MEN, the rows of `MEN_dataset_lemma_form_full` whose two words are both tagged `-n` (2,005, all covered
  in U_full), as AC6's dry run read them. The gold is MEN's score, 0–50.
- *Reported, not deciding:* SL (AC6's 666 SimLex-999 noun pairs) and WSR (`ws353-rel`, the rows covered in U_full,
  245 of 252 in the Lexicon's count, pinned as in `stage2_pins_v1.json`).
- Senses are `lexicon.senses.senses(w, U_full)`.

**4. Metric.** ρ on exact tie-class codes. Word-level intervals of the paired differences use `ci_rho` (seed 7,
10,000 resamples). Reported:
- the row-bootstrap intervals;
- each arm's ρ on MEN, SL and WSR;
- the number of MEN pairs whose score each relation changes against C;
- the greedy rule's kept and rejected links for each tree, the shuffled trees included.

**5. Checks that must pass** (a failure stops the run with no result):
- each of T_part, T_dom, S_part and S_dom is one tree rooted at entity.n.01 over all 82,115 synsets;
- on T_part and T_dom, the certificate of E6 (with w7 taken from T_R) decodes to (w5, w7R) on every synset, as AC1(b);
- the MEN count is 2,005.

**6. Controls that must fail.** If any fails as required, the claim is void.
1. *Gold shuffled.* For every arm, the 20 permutations `permute_rows(gold, 6000 + i)` give
   |mean ρ| ≤ 5/√(20·2004) = 0.0250.
2. *Words shuffled.* As AC6's control 2, on MEN. The interval of ρ(F) − ρ(F_shuffled) lies above 0.

**7. Decision.** The two claims are decided separately, each on MEN.
- AC7 is supported if all three intervals, ρ(P_part) − ρ(F), ρ(P_part) − ρ(C) and ρ(P_part) − ρ(S_part), lie above 0.
- It is refuted if any of the three lies entirely at or below 0, and inconclusive otherwise.
- AC8 is decided the same way with P_dom and S_dom.
- No correction is made for there being two claims. Both are reported whatever they show.

The third interval is what makes this a test of the relation rather than of restructuring. A tree rewired at random
changes as many chains as the real relation does.

**8. Dry run.** The arms are computed on MEN with the gold sealed: the codes, counts and checks of item 5 only, no ρ
and no interval. It fixes code, never a threshold.

**9. Prediction.**
- **AC7: uncertain.**
  - MEN rates relatedness, and part–whole pairs ("car"–"wheel") are relatedness the hypernym tree cannot see, which
    favours P_part.
  - But T_part changes the chain of 56% of the nouns, and `#m` (member) links are often taxonomic (a species as a
    member of its genus). That moves many pairs that part–whole does not concern.
  - Refuted against S_part is possible if the gain comes from restructuring alone.
- **AC8: inconclusive is most likely.** Topic domains cover 4,092 mostly technical synsets, and MEN's words are
  common ones.
- On SL (similarity, reported), neither arm is expected to beat F.

### Amendment 3 · 2026-12-12, AC7 and AC8 write-up

Written after the decisive run, which ran under Amendment 2 as committed (`941b0a8`). No threshold, instance or arm
was changed. The results are in `reference/results/ac/RESULTS.md`.

1. **Order.** The blind dry run computed the arms on MEN with the gold sealed. It passed every check of item 5:
   - all four trees are single trees over the 82,115 nouns;
   - the certificate decodes on every synset for T_part and T_dom;
   - MEN has 2,005 rows, SimLex 666 and WordSim-353 245 of 252.
   The decisive run followed.
2. **The shuffled trees.** The greedy rule rejected 7 links in S_part and none in S_dom (item 4 asked for the counts).
3. **Exploratory work, not registered.** `reference/explain_ac78.py` was written after the decisive run, to explain
   it. Its diagnostics decide nothing:
   - the bootstrap distributions, replicated draw for draw and checked against the recorded intervals;
   - the direction of each arm's moves against MEN's ordering;
   - the link types on winning paths;
   - the renumbering churn;
   - each tree read alone;
   - the leave-one-word-out influence;
   - a topology-only distance.
   They are published as aggregates only, under the Lexicon's rule for these sets. The explainers
   (`explainers/ac7-ac8.html`, `explainers/relation-trees.html`) present them, marked as exploratory.

### Amendment 4 · 2026-12-12, AC9–AC11: part against member, on a distance renumbering cannot move, sized for +0.06

Written on 2026-12-12 for roadmap phase 3c, before any module, loader, scorer or runner for these claims existed. It
registers three claims, AC9–AC11. Nothing registered above is changed. AC7 found part–whole pointing the right way
on MEN, but too small to confirm. The explainer (`explainers/ac7-ac8.html`, §11) proposed three changes, and this
amendment makes all three:
- split the relation into part and member links;
- measure distance on the trees' topology, which renumbering cannot move;
- size the test so that a gain of +0.06 has at least 80% power, and make "no gain of that size" a possible outcome.

**What was known before this amendment.**
- Everything in `reference/results/ac/`, including the exploratory `ac7-ac8-explain.json`. In particular:
  - the topology-only arms on MEN: ρ(F_e) = 0.3832, and 0.3966 for the combined part–whole tree, interval of the
    difference [−0.033, +0.061];
  - the link types on the winning paths of MEN pairs.
  MEN has now been used by AC6's dry run, AC7, AC8 and their diagnostics.
- **MTurk-771** was fetched once, hashed and counted on 2026-12-12 (counts only; no score was used):
  - 771 rows, 770 covered in U_full, 1,111 word types;
  - 235 word types shared with MEN, 1,521 in the union with MEN's 645, and 9 pairs present in both sets.
  Reading the file's first lines to count its columns showed five rows, scores included. Nothing was computed from
  them.
- Counts on WordNet 3.0 nouns, structure only, under the greedy rule of Amendment 2, item 1:
  - **T_p** (`#p` only): 7,859 synsets take a whole and none is rejected; 18,534 synsets change their root chain.
  - **T_m** (`#m` only): 12,201 take a whole and none is rejected; 27,093 change their root chain.
  - Substance (`#s`, 551 synsets) is too small to test alone and is not used.

| # | Claim | Kind | Track |
| --- | --- | --- | --- |
| AC9 | With part links (`#p`) alone as the second relation, topology-only product distance tracks relatedness better than L3 alone and than the same tree with the targets shuffled | statistical | CPU |
| AC10 | The same with member links (`#m`) alone | statistical | CPU |
| AC11 | Part links and member links track relatedness differently: the part arm is ahead, or the member arm is | statistical | CPU |

**1. The trees.**
- T_p and T_m are built by Amendment 2's greedy rule, with R = {`#p`} and R = {`#m`} respectively.
- S_p and S_m are their shuffles as in Amendment 2, item 2, with π = `Rng(6400).shuffle` and `Rng(6500).shuffle`.

**2. The distance.** d_T(x, y) is the number of edges on the path between synsets x and y in tree T. Child
numbering does not enter it. The arms, each read by Sym (the maximum over sense pairs of −distance):
- F_e: d_{T_first};
- P_p: d_{T_first} + d_{T_p};
- P_m: d_{T_first} + d_{T_m};
- S_p and S_m: d_{T_first} plus the distance in the shuffled tree;
- F_e^sh, the words-shuffled control: d_{T_first}(π(x), π(y)), where synset k in offset order takes T_first's position
  of synset π(k), and π = `Rng(6100).shuffle`.
- Reported only: P_pms (AC7's combined tree on this distance) and P_last_e.
- In this distance AC7's arm C is 2·F_e, which has the same ranks, so "no relation" and "L3 alone" coincide.

**3. Instances.**
- **MEN:** as in AC7, the 2,005 noun–noun pairs, gold 0–50.
- **MT:** MTurk-771, the 770 pairs covered in U_full, gold 1–5. It is fetched from
  `https://raw.githubusercontent.com/mfaruqui/eval-word-vectors/master/data/word-sim/EN-MTurk-771.txt` into its own
  cache folder, and refused unless it is 19,628 bytes with SHA-256
  `04dc297c9e86b6fa7cf8ef0e4ba2e2c8d3399ec68d92fb7a53c0b4aae27198b5`. Its rows are word, word, score, separated by tabs.
  No licence is stated, so as the Lexicon does for such sets, only hashes and aggregates are committed. The 9 pairs
  shared with MEN stay in both sets.
- **Reported, not deciding:** SL and WSR, as in AC7.

**4. The pooled statistic.**
- For arms A and B, Δ_s = ρ_s(A) − ρ_s(B) on set s, with `lexicon.stats2.rho` on exact tie-class codes. The deciding
  statistic is the pair-weighted mean Δ = (2005·Δ_MEN + 770·Δ_MT) / 2775.
- **Its interval** is a word-level bootstrap over the union of the two sets' word types (N_S forms, code-point order;
  1,521 by the count above). Each of 10,000 resamples draws V word indices with replacement (numpy `default_rng(7)`),
  forms m = bincount, and gives each row of each set the multiplicity m[x]·m[y]. Each set's Δ_s is then recomputed as
  `stats2._RhoBoot` does, and pooled with the fixed weights. A set with fewer than 3 rows in a resample counts that ρ
  as 0, as `_RhoBoot` does. The 95% interval is percentiles 2.5 and 97.5.
- Reported beside it: the per-set word-level intervals (`ci_rho`) and the pooled bootstrap's SD.

**5. Power.**
- AC7's exploratory topology-only interval on MEN alone implies a word-level SD of about 0.024. At that SD, +0.06 is
  confirmed about 70% of the time.
- Scaling by √(word types) from 645 to 1,521 gives about 0.016 for the pool, which confirms +0.06 about 95% of the
  time, and AC7's +0.02 about 25% of the time.
- The realized SD and the realized power at +0.06, Φ(0.06/SD − 1.96), are reported.

**6. Checks that must pass** (a failure stops the run with no result):
- each of T_p, T_m, S_p and S_m is one tree rooted at entity.n.01 over all 82,115 synsets;
- E6's certificate on T_p and on T_m decodes to its two words on every synset;
- MEN has 2,005 rows, MT 770 covered of 771, and the pooled word types number 1,521.

**7. Controls that must fail.** If any fails as required, every claim of this amendment is void.
1. *Gold shuffled.* For each arm and each set, 20 permutations (`permute_rows(gold, 6000 + i)` on MEN,
   `6020 + i` on MT) give |mean ρ| within the set's band: 0.0250 on MEN, 5/√(20·769) = 0.0403 on MT.
2. *Words shuffled.* The pooled interval of F_e − F_e^sh lies above 0.

**8. Decision.** δ = 0.06 is the smallest gain worth claiming: it is the gain AC7's test had 80% power for. For
AC9 (R = p) and AC10 (R = m), with I_F the pooled interval of P_R − F_e and I_S that of P_R − S_R:
- **refuted** if I_F or I_S lies entirely at or below 0;
- otherwise **supported** if both lie above 0 and MT's own estimate of P_R − F_e is positive (a sign check on the
  fresh set);
- otherwise **bounded**, no gain of δ or more, if I_F's upper end is below δ;
- otherwise **inconclusive**.
- A supported claim whose I_F also ends below δ is reported as "supported, below +0.06".

AC11 uses the pooled interval of P_p − P_m. **Part ahead** if it lies above 0, **member ahead** if it lies below 0,
**inconclusive** otherwise.

No correction is made for there being three claims. All are reported whatever they show.

**9. Dry run.** All arms on both sets with the gold sealed: the codes, the counts and the checks of item 6. No ρ and no
interval. It fixes code, never a threshold.

**10. Prediction.**
- **AC9: bounded is most likely, supported possible.**
  - On the winning paths of the MEN pairs that part–whole brought closer, part links were relatively more frequent
    than member links. That favours P_p.
  - But a gain near AC7's +0.02 would be confirmed only about a quarter of the time. It would most often end
    "bounded".
- **AC10: bounded.** Member links are largely taxonomic, closer to hypernymy than to relatedness.
- **AC11: uncertain, leaning part ahead.**

### Amendment 5 · 2026-12-12, AC9–AC11 write-up

Written after the decisive run, which ran under Amendment 4 as committed (`d7f5185`). No threshold, instance or arm was
changed. The results are in `reference/results/ac/RESULTS.md`.

1. **Order.**
   - MTurk-771 was fetched into `~/.cache/abrahamic-cube/mt771/` and matched its pin (19,628 bytes, SHA-256
     `04dc297c…`).
   - The blind dry run computed every arm on both sets with the gold sealed. It passed every check of item 6: four
     single trees, the certificate decoding on every synset of T_p and T_m, MEN 2,005 rows, MT 770 of 771, and
     1,521 pooled word types.
   - The decisive run followed.
2. **Reported counts.** The greedy rule rejected 1 link in S_p, 8 in S_m and none in T_p or T_m. The dry run also
   recorded how many pairs each arm changes against 2·F_e. On MTurk-771 that is only 112 of 770 pairs for part links
   and 49 for member links, against 831 and 530 on MEN. This was seen before any rating was read, and nothing was
   changed because of it.
3. **The power prediction.** The realized pooled word-bootstrap SD for P_p − F_e was 0.0161, against about 0.016
   predicted. Power at +0.06 was 96% for AC9's comparison with L3, and over 99% for AC10's.
4. **Exploratory work, not registered.** `reference/explain_ac911.py` was written after the decisive run, to explain
   it. Its diagnostics decide nothing:
   - the pooled bootstrap distributions, replicated draw for draw and checked against the record;
   - the pairs each arm moves in each set, and where they sit in the set's ratings;
   - the path from AC7 to AC11.
   It publishes aggregates only. The explainer `explainers/ac9-ac11.html` presents them, marked as exploratory.
