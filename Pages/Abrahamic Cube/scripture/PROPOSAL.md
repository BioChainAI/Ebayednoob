# S1 · The books of the Bible on the Abrahamic Cube: a proposal

Drafted 2026-12-10. Status: **proposal**, not a claim. Nothing here is decided under `../PREREGISTRATION.md`, and no
claim in `../reference/results/ac/RESULTS.md` changes. Tags follow the site's discipline: [ESTABLISHED] for a
historical fact with a source, [DEFINITION] for a choice this proposal makes, [COMPUTED] for a number the script
below produces, [CORRESPONDENCE] for a matching count with no structural map, [OPEN] for what is not settled.

## 1. The idea in one paragraph

AC1–AC4 showed that the cube carries **two hierarchies at once**. A norm-5 word w5 walks the 6-regular tree of the
face centres (1 ± 2i, 1 ± 2j, 1 ± 2k), a norm-7 word w7 walks the 8-regular tree of the vertices (2 ± i ± j ± k),
and one integer quaternion γ certifies both words exactly, whichever is recorded first. On WordNet, the two
hierarchies were a noun's first and last hypernym. Here they are **the two ways the ancient witnesses order the same
books**: the *named divisions* of the lists (Torah, Nevi'im, Ketuvim; Gospels, Catholic Epistles, Paul) and the
*physical sequence* of a fourth-century Greek codex. Each book gets a w5 address in the first, a w7 address in the
second, and one certificate γ for both. Canon order is not decorated onto the cube: it is the child index, written
in the words' letters, and every disagreement between the traditions is a book whose two parents differ.

## 2. The witnesses [ESTABLISHED]

| Role | Witness | Date | What it fixes |
| --- | --- | --- | --- |
| T_first, Old Testament | **Leningrad Codex** (St Petersburg, RNL Firkovich B 19 A), the oldest complete manuscript of the Masoretic Text | 1008 or 1009 CE (colophon; Cairo) | Torah 5, Nevi'im 8, Ketuvim 11 in the Tiberian order: Chronicles, Psalms, Job, Proverbs, Ruth, Song, Ecclesiastes, Lamentations, Esther, Daniel, Ezra-Nehemiah |
| T_first, New Testament | **Athanasius, 39th Festal Letter**, the first surviving list of exactly the 27 books | 367 CE | Gospels; Acts; the seven Catholic Epistles; fourteen of Paul with Hebrews after 2 Thessalonians; Revelation |
| T_last, Old Testament | **Codex Vaticanus** (B 03) | c. 300–350 CE | Law; Joshua, Judges, Ruth, 1–4 Kingdoms, 1–2 Paralipomena, 1–2 Esdras; Psalms, Proverbs, Ecclesiastes, Song, Job, Wisdom, Sirach, Esther, Judith, Tobit; the Twelve (Hosea, Amos, Micah, Joel, …); Isaiah, Jeremiah, Baruch, Lamentations, Letter of Jeremiah, Ezekiel, Daniel |
| T_last, New Testament | **Codex Sinaiticus** (א 01) | c. 330–360 CE | Gospels; Paul with Hebrews after 2 Thessalonians; Acts; Catholic Epistles; Revelation |

Sources: the Leningrad Codex's order and date ([Wikipedia](https://en.wikipedia.org/wiki/Leningrad_Codex));
Vaticanus' order, date and lacunae ([Wikipedia](https://en.wikipedia.org/wiki/Codex_Vaticanus); H. B. Swete,
*An Introduction to the Old Testament in Greek*, part I ch. v, [CCEL](https://ccel.org/ccel/swete/greekot.iii.v.html));
Athanasius' letter ([Wikipedia](https://en.wikipedia.org/wiki/Easter_letter)); Sinaiticus' contents
([codexsinaiticus.org](https://codexsinaiticus.org/en/codex/content.aspx)). Before this goes further the four orders
should be checked once against the primary editions (§7, step 1).

## 3. The mapping rules [DEFINITION]

- **R1 · Two trees, one root.** The Bible is the root, at the word [0] in both trees (as entity.n.01 is for WordNet).
  Its children are the Old Testament (child 0) and the New Testament (child 1) in both.
- **R2 · T_first is the named divisions.** Below each testament, a book hangs under the divisions its list names,
  in the list's order:
  - Old Testament → Torah, Nevi'im, Ketuvim, *Outside the 24* (the books the Greek codex has and the Hebrew 24 do
    not).
  - Nevi'im → Joshua, Judges, Samuel, Kings, Isaiah, Jeremiah, Ezekiel, the Twelve (Leningrad order).
  - Samuel, Kings, Chronicles and Ezra-Nehemiah are single books here, so each is a node whose two children are the
    halves (1 and 2 Samuel, …; Ezra and Nehemiah).
  - The Twelve is a node with the twelve books in Masoretic order.
  - New Testament → Gospels, Acts, Catholic Epistles, Paul, Revelation (Athanasius' order and groups).
- **R3 · T_last is the codex sequence.** Below each testament, the books in the codex's physical order, with no
  headings the codex lacks: the Old Testament is one flat list of 34 entries (Vaticanus) and the New Testament one
  flat list of 27 (Sinaiticus). Two entries are nodes because the Greek tradition counts them as one book: the Twelve
  (the *Dodekapropheton*, in Septuagint order) and 2 Esdras (Ezra and Nehemiah).
- **R4 · Children are ordered by their position in that witness.** This is where canon order enters: child k is
  the k-th entry of its parent in that witness.
- **R5 · Words.** The registered rules, unchanged:
  - w5 is L3's rule on T_first: child k of c children takes max(1, ⌈log₅ c⌉) base-5 digits of k, each choosing a
    reduced next letter among the face centres (`lexicon.address.child_word`).
  - w7 is the sector rule on T_last: max(1, ⌈log₇ c⌉) base-7 digits, each choosing one of the 7 forward cube
    vertices (`acref.trees.child_word7`).
- **R6 · The certificate.** Every node present in both trees gets γ = γ57(w5, w7) (`acref.certs`, E6). It is
  primitive, has norm 5^|w5| · 7^|w7|, and peels back to both words.
- **R7 · Identity is the book, not its text.** Two trees share a node when the two witnesses carry the same book
  (1 Kingdoms *is* 1 Samuel, 2 Esdras *is* Ezra-Nehemiah). Where the Greek and Hebrew texts of a book differ
  (Jeremiah, Esther, Daniel, Job), the difference belongs to the text layer (the blueprint's Helix B), not to the
  placement.
- **R8 · Dates are metadata.** Composition ranges are recorded beside each book but nothing is placed by them. A
  placement must be reproducible from the witnesses alone, and the dates are contested in a way the orders are not.

On the cube itself: the root sits at sector 1 (the vertex 2 + i + j + k, letter 0), the Old Testament under it at
sector 1 again and the New Testament at sector 2. Each further letter of w7 steps to one of the seven vertices that
does not undo the last step, so a book's T_last address is a path of cube vertices (the "Cube sectors" column below).
Its T_first address is a path of face centres. The certificate is the single point that records both.

## 4. The placements [COMPUTED]

`python3 -B -I "Pages/Abrahamic Cube/scripture/canon_trees.py" --write` builds both trees, the words and the
certificates, and writes `results/placements.json` and `results/placements.md` (the authority; the table below is a
copy). It checks that the construction is well formed: no two nodes share a word in either tree; for every shared
node γ57 = γ75, γ is primitive of norm 5^|w5|·7^|w7|, both peels return both words, and no two nodes share a γ.
All checks pass.

- 78 nodes are in both trees: the root, the two testaments, the Twelve, Ezra-Nehemiah, and **73 books** (the 66
  books of the Protestant count plus 1 Esdras, Wisdom, Sirach, Judith, Tobit, Baruch and the Letter of Jeremiah).
  The 73 matches the Catholic count by coincidence only: the set differs (H6).
- 10 nodes are in T_first only (the divisions, and Samuel, Kings and Chronicles as single books). They have a w5 word
  and no certificate.
- |w5| ≤ 7 and |w7| ≤ 6 letters. Certificate coordinates need at most 18 bits signed (the books of the Twelve) and
  at most 13 bits for every book outside the Twelve and Ezra-Nehemiah.
- The SHA-256 of the certificate list (`id w5 w7 a b c d`, one line per node in table order) begins `a8d1350dc8994afc`.

Each row gives the parent in each tree with the book's 0-based index among that parent's children.

| Id | Book or node | T_first parent (index) | T_last parent (index) | w5 | w7 | Cube sectors | Certificate γ | Composition (metadata) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Bible | The Bible (root) | root | root | `0` | `0` | 1 | (4, 3, -3, -1) |  |
| OT | Old Testament | Bible (0) | Bible (0) | `00` | `00` | 1-1 | (31, -8, -14, 2) |  |
| NT | New Testament | Bible (1) | Bible (1) | `02` | `01` | 1-2 | (26, 2, -23, 4) |  |
| Gen | Genesis | Torah (0) | OT (0) | `0000` | `0000` | 1-1-1-1 | (925, -400, 554, -422) | final form c. 6th-5th c. BCE* |
| Exod | Exodus | Torah (1) | OT (1) | `0002` | `0001` | 1-1-1-2 | (1172, -196, 121, 272) | final form c. 6th-5th c. BCE* |
| Lev | Leviticus | Torah (2) | OT (2) | `0003` | `0002` | 1-1-1-3 | (860, 395, 682, 374) | final form c. 6th-5th c. BCE* |
| Num | Numbers | Torah (3) | OT (3) | `0004` | `0003` | 1-1-1-4 | (876, 432, 377, -636) | final form c. 6th-5th c. BCE* |
| Deut | Deuteronomy | Torah (4) | OT (4) | `0005` | `0004` | 1-1-1-5 | (1025, -200, -244, 592) | core late 7th c.; final form 6th-5th c. BCE* |
| Josh | Joshua | Neviim (0) | OT (5) | `00200` | `0006` | 1-1-1-7 | (2460, 120, -598, 1039) | late 7th-6th c. BCE* |
| Judg | Judges | Neviim (1) | OT (6) | `00202` | `0007` | 1-1-1-8 | (1728, -1254, 1640, 505) | late 7th-6th c. BCE* |
| Ruth | Ruth | Ketuvim (4) | OT (7) | `00305` | `0010` | 1-1-2-1 | (2188, 666, -1176, 943) | 6th-4th c. BCE* |
| 1Sam | 1 Samuel / 1 Kingdoms | Sam (0) | OT (8) | `002030` | `0011` | 1-1-2-2 | (4048, -3539, 2168, 1976) | late 7th-6th c. BCE* |
| 2Sam | 2 Samuel / 2 Kingdoms | Sam (1) | OT (9) | `002031` | `0012` | 1-1-2-3 | (4273, 3536, 158, -2594) | late 7th-6th c. BCE* |
| 1Kgs | 1 Kings / 3 Kingdoms | Kgs (0) | OT (10) | `002040` | `0013` | 1-1-2-4 | (4892, 3369, -1098, 1014) | mid 6th c. BCE* |
| 2Kgs | 2 Kings / 4 Kingdoms | Kgs (1) | OT (11) | `002041` | `0015` | 1-1-2-6 | (4512, -2466, -1777, -2814) | mid 6th c. BCE* |
| 1Chr | 1 Chronicles / 1 Paralipomena | Chr (0) | OT (12) | `003000` | `0016` | 1-1-2-7 | (5332, -226, 487, -2966) | c. 4th c. BCE |
| 2Chr | 2 Chronicles / 2 Paralipomena | Chr (1) | OT (13) | `003002` | `0017` | 1-1-2-8 | (4536, -348, 32, -4101) | c. 4th c. BCE |
| 1Esd | 1 Esdras | Outside (0) | OT (14) | `00400` | `0020` | 1-1-3-1 | (2304, 928, 774, -857) | c. 2nd c. BCE |
| EzraNeh | Ezra-Nehemiah / 2 Esdras | Ketuvim (10) | OT (15) | `00330` | `0021` | 1-1-3-2 | (2110, 670, -387, 1566) | c. 4th c. BCE |
| Ps | Psalms | Ketuvim (1) | OT (16) | `00302` | `0022` | 1-1-3-3 | (2576, -793, -480, 90) | poems monarchic to post-exilic; collection fixed by c. 2nd c. BCE* |
| Prov | Proverbs | Ketuvim (3) | OT (17) | `00304` | `0024` | 1-1-3-5 | (1959, -212, 1890, -220) | older collections; compiled c. 5th-4th c. BCE* |
| Eccl | Ecclesiastes | Ketuvim (6) | OT (18) | `00312` | `0025` | 1-1-3-6 | (2424, -7, 944, 858) | c. 3rd c. BCE |
| Song | Song of Songs | Ketuvim (5) | OT (19) | `00311` | `0026` | 1-1-3-7 | (2572, -271, -330, 840) | 5th-3rd c. BCE* |
| Job | Job | Ketuvim (2) | OT (20) | `00303` | `0027` | 1-1-3-8 | (2673, 486, 80, -340) | 6th-4th c. BCE* |
| Wis | Wisdom of Solomon | Outside (1) | OT (21) | `00402` | `0030` | 1-1-4-1 | (2406, -908, 943, -24) | 1st c. BCE-early 1st c. CE |
| Sir | Sirach | Outside (2) | OT (22) | `00403` | `0031` | 1-1-4-2 | (1793, 576, 1470, 1340) | c. 180 BCE; Greek c. 132 BCE |
| Esth | Esther | Ketuvim (8) | OT (23) | `00314` | `0033` | 1-1-4-4 | (2730, -90, -194, 67) | 4th-3rd c. BCE; Greek additions 2nd-1st c. BCE |
| Jdt | Judith | Outside (3) | OT (24) | `00404` | `0034` | 1-1-4-5 | (2028, -529, -1610, -720) | 2nd-1st c. BCE |
| Tob | Tobit | Outside (4) | OT (25) | `00405` | `0035` | 1-1-4-6 | (1929, 1128, -1568, -226) | 3rd-2nd c. BCE |
| Twelve | The Twelve | Neviim (7) | OT (26) | `00213` | `0036` | 1-1-4-7 | (2064, -1527, 926, 232) | collection fixed by c. 200 BCE (Sir 49:10) |
| Isa | Isaiah | Neviim (4) | OT (27) | `00205` | `0037` | 1-1-4-8 | (1814, -1302, -1446, 653) | 8th c. BCE core; chs. 40-66 6th-5th c. BCE |
| Jer | Jeremiah | Neviim (5) | OT (28) | `00211` | `0040` | 1-1-5-1 | (2192, -481, -1554, -228) | late 7th-6th c. BCE; MT and LXX editions differ |
| Bar | Baruch | Outside (5) | OT (29) | `00411` | `0042` | 1-1-5-3 | (2557, 74, -882, 426) | 2nd-1st c. BCE* |
| Lam | Lamentations | Ketuvim (7) | OT (30) | `00313` | `0043` | 1-1-5-4 | (2409, -462, -88, -1216) | soon after 587/586 BCE |
| EpJer | Letter of Jeremiah | Outside (6) | OT (31) | `00412` | `0044` | 1-1-5-5 | (2276, 732, -290, -1305) | 4th-2nd c. BCE (7Q2, c. 100 BCE) |
| Ezek | Ezekiel | Neviim (6) | OT (32) | `00212` | `0045` | 1-1-5-6 | (2385, -80, -1132, 726) | 6th c. BCE |
| Dan | Daniel | Ketuvim (9) | OT (33) | `00315` | `0046` | 1-1-5-7 | (2129, 1328, 342, 1044) | final form c. 167-164 BCE; Greek additions 2nd-1st c. BCE |
| Matt | Matthew | Gospels (0) | NT (0) | `0200` | `0100` | 1-2-1-1 | (1042, 184, -286, -547) | c. 80-90 CE* |
| Mark | Mark | Gospels (1) | NT (1) | `0202` | `0101` | 1-2-1-2 | (856, 617, -440, -440) | c. 65-75 CE |
| Luke | Luke | Gospels (2) | NT (2) | `0203` | `0102` | 1-2-1-3 | (879, -172, -780, 300) | c. 80-90 CE* |
| John | John | Gospels (3) | NT (3) | `0204` | `0103` | 1-2-1-4 | (918, -784, -186, 93) | c. 90-110 CE |
| Rom | Romans | Paul (0) | NT (4) | `02400` | `0104` | 1-2-1-5 | (1886, 1347, -1238, 774) | c. 56-57 CE |
| 1Cor | 1 Corinthians | Paul (1) | NT (5) | `02402` | `0106` | 1-2-1-7 | (2448, 191, -1052, 606) | c. 53-55 CE |
| 2Cor | 2 Corinthians | Paul (2) | NT (6) | `02403` | `0107` | 1-2-1-8 | (2102, -1596, -561, -472) | c. 55-56 CE |
| Gal | Galatians | Paul (3) | NT (7) | `02404` | `0110` | 1-2-2-1 | (1920, -705, -802, 1636) | c. 48-55 CE* |
| Eph | Ephesians | Paul (4) | NT (8) | `02405` | `0111` | 1-2-2-2 | (1888, -1254, 783, -1324) | c. 60 CE or 80-90 CE* |
| Phil | Philippians | Paul (5) | NT (9) | `02411` | `0112` | 1-2-2-3 | (2004, -87, 1316, 1322) | c. 54-62 CE |
| Col | Colossians | Paul (6) | NT (10) | `02412` | `0113` | 1-2-2-4 | (2330, 1425, 124, 168) | c. 60-80 CE* |
| 1Thess | 1 Thessalonians | Paul (7) | NT (11) | `02413` | `0115` | 1-2-2-6 | (1878, -1124, -1647, 16) | c. 50-51 CE |
| 2Thess | 2 Thessalonians | Paul (8) | NT (12) | `02414` | `0116` | 1-2-2-7 | (1568, -1404, 1567, -786) | c. 51 CE or 80-100 CE* |
| Heb | Hebrews | Paul (9) | NT (13) | `02415` | `0117` | 1-2-2-8 | (2232, -1136, -1106, -87) | c. 60-95 CE* |
| 1Tim | 1 Timothy | Paul (10) | NT (14) | `02420` | `0120` | 1-2-3-1 | (2392, 24, -602, 1191) | c. 60s CE or 90-130 CE* |
| 2Tim | 2 Timothy | Paul (11) | NT (15) | `02421` | `0121` | 1-2-3-2 | (1714, -912, 924, -1697) | c. 60s CE or 90-130 CE* |
| Titus | Titus | Paul (12) | NT (16) | `02422` | `0122` | 1-2-3-3 | (1782, 1619, -978, -866) | c. 60s CE or 90-130 CE* |
| Phlm | Philemon | Paul (13) | NT (17) | `02424` | `0124` | 1-2-3-5 | (2463, -64, -1188, -146) | c. 54-62 CE |
| Acts | Acts | NT (1) | NT (18) | `021` | `0125` | 1-2-3-6 | (373, 156, 52, -366) | c. 80-90 CE* |
| Jas | James | Catholic (0) | NT (19) | `02200` | `0126` | 1-2-3-7 | (2175, 1460, 366, 712) | c. 50-100 CE* |
| 1Pet | 1 Peter | Catholic (1) | NT (20) | `02202` | `0127` | 1-2-3-8 | (2390, 525, -698, 1014) | c. 70-100 CE* |
| 2Pet | 2 Peter | Catholic (2) | NT (21) | `02203` | `0130` | 1-2-4-1 | (1913, -624, -1704, 742) | c. 100-150 CE* |
| 1John | 1 John | Catholic (3) | NT (22) | `02204` | `0131` | 1-2-4-2 | (2058, 426, 1517, -886) | c. 90-110 CE |
| 2John | 2 John | Catholic (4) | NT (23) | `02205` | `0133` | 1-2-4-4 | (2217, 904, 1326, 112) | c. 90-110 CE |
| 3John | 3 John | Catholic (5) | NT (24) | `02211` | `0134` | 1-2-4-5 | (2671, -188, 504, -282) | c. 90-110 CE |
| Jude | Jude | Catholic (6) | NT (25) | `02212` | `0135` | 1-2-4-6 | (2550, -830, 467, -306) | c. 70-120 CE* |
| Rev | Revelation | NT (4) | NT (26) | `025` | `0136` | 1-2-4-7 | (364, -312, -106, 243) | c. 90-96 CE |
| Ezra | Ezra | EzraNeh (0) | EzraNeh (0) | `003300` | `00210` | 1-1-3-2-1 | (10150, 7325, -9157, -4699) | c. 4th c. BCE |
| Neh | Nehemiah | EzraNeh (1) | EzraNeh (1) | `003302` | `00211` | 1-1-3-2-2 | (11246, -8153, -8321, 653) | c. 4th c. BCE |
| Hos | Hosea | Twelve (0) | Twelve (0) | `0021300` | `003600` | 1-1-4-7-1-1 | (78944, -33942, -29040, 31045) | 8th c. BCE |
| Amos | Amos | Twelve (2) | Twelve (1) | `0021303` | `003601` | 1-1-4-7-1-2 | (70732, -33576, -53994, 12067) | 8th c. BCE |
| Mic | Micah | Twelve (5) | Twelve (2) | `0021311` | `003602` | 1-1-4-7-1-3 | (81768, -32824, -31093, 21474) | 8th c. BCE core, later additions |
| Joel | Joel | Twelve (1) | Twelve (3) | `0021302` | `003603` | 1-1-4-7-1-4 | (65942, 34944, -36520, 47835) | c. 5th-4th c. BCE* |
| Obad | Obadiah | Twelve (3) | Twelve (4) | `0021304` | `003604` | 1-1-4-7-1-5 | (62886, -24998, -59970, -31865) | 6th c. BCE |
| Jonah | Jonah | Twelve (4) | Twelve (5) | `0021305` | `003606` | 1-1-4-7-1-7 | (87888, -17884, 33870, 115) | 5th-4th c. BCE* |
| Nah | Nahum | Twelve (6) | Twelve (6) | `0021312` | `003607` | 1-1-4-7-1-8 | (67002, 54414, 11354, 40153) | late 7th c. BCE |
| Hab | Habakkuk | Twelve (7) | Twelve (7) | `0021313` | `003610` | 1-1-4-7-2-1 | (63564, 46298, -41813, 35484) | late 7th c. BCE |
| Zeph | Zephaniah | Twelve (8) | Twelve (8) | `0021314` | `003611` | 1-1-4-7-2-2 | (92922, -12546, 3977, -19586) | 7th c. BCE |
| Hag | Haggai | Twelve (9) | Twelve (9) | `0021315` | `003612` | 1-1-4-7-2-3 | (77238, 49516, -15299, 23232) | 520 BCE |
| Zech | Zechariah | Twelve (10) | Twelve (10) | `0021330` | `003613` | 1-1-4-7-2-4 | (86658, -16969, 22602, 29714) | 520-518 BCE (chs. 1-8); chs. 9-14 later* |
| Mal | Malachi | Twelve (11) | Twelve (11) | `0021331` | `003615` | 1-1-4-7-2-6 | (91531, -8508, 2028, 27146) | 5th c. BCE |

The ten nodes in T_first only:

| Node | Tree | Word |
| --- | --- | --- |
| Catholic Epistles | T_first | `022` |
| Chronicles | T_first | `00300` |
| Gospels | T_first | `020` |
| Ketuvim | T_first | `003` |
| Kings | T_first | `00204` |
| Nevi'im | T_first | `002` |
| Outside the 24 | T_first | `004` |
| Epistles of Paul | T_first | `024` |
| Samuel | T_first | `00203` |
| Torah | T_first | `000` |

## 5. Where the traditions disagree

These are the books whose two parents differ or whose index moves. They are the reason the cube needs two trees:
one hierarchy cannot hold both orders, and AC3 showed the certificate does not care which is recorded first.

- **Ruth** is in the Ketuvim (index 4, after Proverbs) in T_first and follows Judges in T_last.
- **Daniel** closes the codex's prophets in T_last, after Ezekiel; in T_first it is among the Ketuvim (index 9).
- **Lamentations** follows Jeremiah and Baruch in T_last; in T_first it is a Ketuvim scroll (index 7).
- **Chronicles** opens the Ketuvim in T_first (the Tiberian order) and follows Kings in T_last.
- **Esther** sits between Sirach and Judith in T_last.
- **Job** follows Psalms in T_first and comes after the Song in T_last.
- **The Twelve**: Joel moves from index 1 (Masoretic) to 3 (Septuagint), Amos from 2 to 1 and Micah from 5 to 2.
- **The prophets' order**: the Twelve close the Nevi'im in T_first and precede Isaiah in T_last.
- **Acts** follows the Gospels in T_first and follows Philemon in T_last.
- **The Catholic Epistles** precede Paul in T_first and follow Acts in T_last.
- **Hebrews** sits after 2 Thessalonians in both: the later Western position (after Philemon) is not in either
  witness.

## 6. Historical assumptions, flagged

- **H1** The Leningrad Codex stands for "the Hebrew order". Its Ketuvim order (Chronicles first) is the Tiberian
  one. It differs from the order in the Babylonian Talmud (Bava Batra 14b: Ruth first, Chronicles last; Jeremiah,
  Ezekiel, Isaiah) and from printed Hebrew Bibles (Psalms first, Chronicles last). Choosing another Hebrew witness
  changes the T_first indices of the Ketuvim and the Latter Prophets.
- **H2** The leaf unit is the 66-book unit. Samuel, Kings, Chronicles and Ezra-Nehemiah were single books in the
  Hebrew tradition; the splits come from the Greek (1–4 Kingdoms, 1–2 Paralipomena) and entered printed Hebrew
  Bibles with Bomberg's Rabbinic Bible (1517). T_first records this by making the whole book a node and its halves
  children.
- **H3** Ezra-Nehemiah and the Greek 2 Esdras are treated as one node. 1 Esdras, a different Greek book that overlaps
  Chronicles and Ezra, is separate.
- **H4** Book identity is not text identity (R7). The Septuagint's Jeremiah is about an eighth shorter and orders the
  oracles against the nations differently. Greek Esther and Daniel carry additions, and Greek Job is shorter. None of
  this moves a placement; all of it must be kept in the text layer.
- **H5** *Outside the 24* is this proposal's node, not a Leningrad division. (The rabbinic category of "outside books",
  m. Sanhedrin 10:1, is the nearest historical name.) No Hebrew order of these books exists, so the node uses
  Vaticanus' order.
- **H6** Vaticanus has no 1–4 Maccabees and no Prayer of Manasseh, and Psalm 151 is part of its Psalms. So 1–2
  Maccabees (in the Catholic and Orthodox canons) and 3–4 Maccabees (Orthodox) are not placed. The Catholic canon has
  no 1 Esdras and joins the Letter of Jeremiah to Baruch (as Baruch 6). The 73 books here are therefore not the
  Catholic 73. Codex Alexandrinus (5th c.), which has all four books of Maccabees, is the natural witness for an
  extension.
- **H7** Vaticanus has no division headings, so T_last's Old Testament is flat. The groupings "Law, Histories,
  Poetry, Prophets" in modern descriptions of the Septuagint are not in the codex and are not used.
- **H8** Vaticanus' New Testament breaks off at Hebrews 9:14; the Pastorals, Philemon and Revelation are lost (the end
  was supplied in the 15th century). T_last's New Testament is taken from Sinaiticus instead. Pairing two codices is
  this proposal's construction. Sinaiticus also carries Barnabas and the Shepherd of Hermas after Revelation; they
  are not placed. Their indices would come after Revelation's, so adding them later moves no other book.
- **H9** Athanasius' letter is used for its New Testament only. Its Old Testament list (22 books, Esther omitted,
  Baruch and the Letter inside Jeremiah) is not used.
- **H10** T_first places the Hebrew order inside a two-testament Christian Bible. The Jewish canon has no New
  Testament, so the T_first root is a frame this proposal chooses, not a Jewish structure.
- **H11** The composition column gives conventional critical ranges for each book's final form. Contested ranges are
  starred. Traditional datings (for example Mosaic authorship of the Torah, or Pauline authorship of all fourteen
  letters with Hebrews) differ, sometimes by centuries. By R8 no placement depends on them.
- **H12** The root at [0] in both trees is the same word as entity.n.01 in the WordNet ledger. A shared ledger
  needs a namespace (for example a virtual root, as the Lexicon uses for verbs), which would add a letter to every
  word and change every γ.
- **H13** Manuscript dates are scholarly ranges: Vaticanus c. 300–350, Sinaiticus c. 330–360, both by palaeography;
  Leningrad 1008/1009 by its colophon.

## 7. What this proposal does not claim, and what comes next

**Not used.** These counts match but carry no structural map, so they are [CORRESPONDENCE] at most and do not place
anything:
- the 24 books of the Hebrew Bible and the 24 Hurwitz units;
- 7 + 1 days and the 8-step clock;
- 72 elders or nations and the 72 middle-gear frames;
- 12 tribes or apostles and 12 engines.

The interpretive overlays in the project's blueprint (typology as the chiral inversion, the 4D exegetical axes) can sit
on top of these addresses as tagged Helix A links. They do not change a placement.

**Open.**
- The certificates fit no 32-bit core word: the largest coordinate needs 18 bits signed, so a full γ needs 72 bits.
  A 64-bit Einstein Tile would carry the pair of words, or a Form 2 index, and keep γ in the ledger.
- Chapters and verses extend both trees by the same rules (Genesis' 50 chapters take 3 letters in each), giving every
  verse a certified pair of addresses. Versification differs between the Hebrew and Greek traditions (Psalms, Joel,
  Malachi), which is a second, smaller version of §5.

**Next steps.**
1. Check the four orders once against the primary editions: BHS/BHQ's description of the Leningrad Codex, Swete or
   Rahlfs–Hanhart for Vaticanus, the codexsinaiticus.org transcription, and a critical text of Athanasius' letter.
2. Add the script's `--check` to `tests/all.cjs` so the placements cannot go stale.
3. If any property of these addresses is to be *tested* (for example, that letter distance in the product of the two
   trees separates the canonical divisions better than one tree), register it first as an S-claim with thresholds and
   controls, as AC1–AC6 were.
4. Extend with Codex Alexandrinus (Maccabees) and a verse layer.
