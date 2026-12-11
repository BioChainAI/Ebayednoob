# S1 · The books of the Bible on the Abrahamic Cube: a proposal

Drafted 2026-12-10. Revised the same day to cover the Catholic, Eastern Orthodox and Ethiopian canons. Status:
**proposal**, not a claim. Nothing here is decided under `../PREREGISTRATION.md`, and no claim in
`../reference/results/ac/RESULTS.md` changes. Tags follow the site's discipline:
- [ESTABLISHED]: a historical fact with a source;
- [DEFINITION]: a choice this proposal makes;
- [COMPUTED]: a number the script below produces;
- [CORRESPONDENCE]: a matching count with no structural map;
- [OPEN]: what is not settled.

## 1. The idea in one paragraph

AC1–AC4 showed that the cube carries **two hierarchies at once**:
- a norm-5 word w5 walks the 6-regular tree of the face centres (1 ± 2i, 1 ± 2j, 1 ± 2k);
- a norm-7 word w7 walks the 8-regular tree of the vertices (2 ± i ± j ± k);
- one integer quaternion γ certifies both words exactly, whichever is recorded first.

On WordNet, the two hierarchies were a noun's first and last hypernym. Here they are **the two ways the ancient
witnesses order the same books**:
- the *named divisions* of the lists (Torah, Nevi'im, Ketuvim; Gospels, Catholic Epistles, Paul);
- the *physical sequence* of the great Greek codices.

Each book gets a w5 address in the first, a w7 address in the second, and one certificate γ for both. Canon order is
not decorated onto the cube. It is the child index, written in the words' letters, and every disagreement between
the traditions is a book whose two parents differ. Which canons hold a book is recorded beside it, not in its address,
so one set of addresses serves every tradition.

## 2. The canons and the witnesses [ESTABLISHED]

**The books.** The placements cover the union of four canons, 85 books in all:
- **Protestant**, 66 books;
- **Catholic**, 73: adds Tobit, Judith, 1–2 Maccabees, Wisdom, Sirach and Baruch (with the Letter of Jeremiah as
  Baruch 6);
- **Eastern Orthodox** (Greek): adds to the Catholic books 1 Esdras, 3 Maccabees, the Prayer of Manasseh and the
  Letter of Jeremiah as a book of its own, with 4 Maccabees in an appendix (and, in Slavonic Bibles, 4 Ezra);
- **Ethiopian Orthodox Tewahedo**, the narrower canon of 81: 54 Old Testament entries and the 27 New Testament books.
  It adds Jubilees, 1 Enoch, 4 Ezra, 1–3 Meqabyan and 4 Baruch, and has no Books of Maccabees. (1–3 Meqabyan are
  different books from 1–3 Maccabees.)

| Role | Witness | Date | What it fixes |
| --- | --- | --- | --- |
| T_first, Old Testament | **Leningrad Codex** (St Petersburg, RNL Firkovich B 19 A), the oldest complete manuscript of the Masoretic Text | 1008 or 1009 CE (colophon; Cairo) | Torah 5, Nevi'im 8, Ketuvim 11 in the Tiberian order: Chronicles, Psalms, Job, Proverbs, Ruth, Song, Ecclesiastes, Lamentations, Esther, Daniel, Ezra-Nehemiah |
| T_first, New Testament | **Athanasius, 39th Festal Letter**, the first surviving list of exactly the 27 books | 367 CE | Gospels; Acts; the seven Catholic Epistles; fourteen of Paul with Hebrews after 2 Thessalonians; Revelation |
| T_last, Old Testament | **Codex Alexandrinus** (A 02), by its own catalogue | 5th c. CE | Genesis–Ruth; Kingdoms 1–4; Paralipomena 1–2; the sixteen Prophets (Hosea, Amos, Micah, Joel, Obadiah, Jonah, Nahum, Habakkuk, Zephaniah, Haggai, Zechariah, Malachi, Isaiah, Jeremiah with Baruch, Lamentations and the Letter, Ezekiel, Daniel); Esther, Tobit, Judith; Esdras 1 and 2; Maccabees 1–4; the Psalter with the Odes; Job, Proverbs, Ecclesiastes, Song, Wisdom, Sirach |
| T_last, New Testament | **Codex Sinaiticus** (א 01) | c. 330–360 CE | Gospels; Paul with Hebrews after 2 Thessalonians; Acts; Catholic Epistles; Revelation |
| Order of the books outside both | **The Ethiopian Orthodox Tewahedo Church's list** of the narrower canon | published 1995 and 2003 | Jubilees, Enoch, (1 Esdras), 4 Ezra, (Tobit, Judith), 1–3 Meqabyan, …, 4 Baruch |

Sources:
- the Leningrad Codex's order and date: [Wikipedia](https://en.wikipedia.org/wiki/Leningrad_Codex);
- Alexandrinus' catalogue: H. B. Swete, *An Introduction to the Old Testament in Greek*, part II ch. i, table B
  ([CCEL](https://ccel.org/ccel/swete/greekot.iv.i.html)); its date and contents:
  [Wikipedia](https://en.wikipedia.org/wiki/Codex_Alexandrinus);
- Vaticanus, used as a cross-check (H7): [Wikipedia](https://en.wikipedia.org/wiki/Codex_Vaticanus); Swete part I
  ch. v ([CCEL](https://ccel.org/ccel/swete/greekot.iii.v.html));
- Athanasius' letter: [Wikipedia](https://en.wikipedia.org/wiki/Easter_letter);
- Sinaiticus' contents: [codexsinaiticus.org](https://codexsinaiticus.org/en/codex/content.aspx);
- the Ethiopian narrower canon:
  [Wikipedia, "Orthodox Tewahedo biblical canon"](https://en.wikipedia.org/wiki/Orthodox_Tewahedo_biblical_canon),
  which cites the Church's *Faith, Order of Worship and Ecumenical Relations* (1995) and its online list (2003). The
  Church's own English page ([ethiopianorthodox.org](https://ethiopianorthodox.org/english/canonical/books.html))
  counts differently (H14);
- the Odes and the Prayer of Manasseh: [Wikipedia](https://en.wikipedia.org/wiki/Book_of_Odes_(Bible)).

Before this goes further, every order should be checked once against the primary editions (§7, step 1).

## 3. The mapping rules [DEFINITION]

- **R1 · Two trees, one root.** The Bible is the root, at the word [0] in both trees (as entity.n.01 is for WordNet).
  Its children are the Old Testament (child 0) and the New Testament (child 1) in both.
- **R2 · T_first is the named divisions.** Below each testament, a book hangs under the divisions its list names,
  in the list's order:
  - Old Testament → Torah, Nevi'im, Ketuvim, *Outside the 24* (every book the Hebrew 24 do not have).
  - Nevi'im → Joshua, Judges, Samuel, Kings, Isaiah, Jeremiah, Ezekiel, the Twelve (Leningrad order).
  - Samuel, Kings, Chronicles and Ezra-Nehemiah are single books here, so each is a node whose two children are the
    halves (1 and 2 Samuel, …; Ezra and Nehemiah).
  - The Twelve is a node with the twelve books in Masoretic order.
  - *Outside the 24* holds 19 books: first in the Ethiopian list's order (Jubilees, Enoch, 1 Esdras, 4 Ezra, Tobit,
    Judith, 1–3 Meqabyan, Wisdom, Sirach, Baruch, the Letter of Jeremiah, 4 Baruch), then the books that list lacks in
    Alexandrinus' order (1–4 Maccabees, the Prayer of Manasseh).
  - New Testament → Gospels, Acts, Catholic Epistles, Paul, Revelation (Athanasius' order and groups).
- **R3 · T_last is the codex sequence.** Below each testament, the books in the codex's order. A node appears only
  where the codex's own catalogue groups books:
  - Kingdoms 1–4, Paralipomena 1–2, the sixteen Prophets (numbered 1–16 in the catalogue; Baruch, Lamentations and
    the Letter stand unnumbered after Jeremiah), 2 Esdras (Ezra and Nehemiah), Maccabees 1–4, and the Psalter, which
    carries the Odes (and with them the Prayer of Manasseh).
  - The New Testament is one flat list of 27 (Sinaiticus).
  - The seven books no Greek codex carries hang under one node, *Outside the Greek codex*, in the Ethiopian list's
    order: Jubilees, Enoch, 4 Ezra, 1–3 Meqabyan, 4 Baruch.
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
  (1 Kingdoms *is* 1 Samuel, 2 Esdras *is* Ezra-Nehemiah). Where the Greek, Hebrew or Ge'ez texts of a book differ
  (Jeremiah, Esther, Daniel, Job), the difference belongs to the text layer (the blueprint's Helix B), not to the
  placement.
- **R8 · Canon membership is an attribute, not an address.** Each book records which of the four canons hold it
  (P, C, O, E; lower case where a canon holds it only inside another book or in an appendix). The canons overlap, so
  no tree could encode them without giving some book two places. A reader for one tradition filters the 85 books by
  that tradition's letter. Its addresses stay the same.
- **R9 · Dates are metadata.** Composition ranges are recorded beside each book but nothing is placed by them. A
  placement must be reproducible from the witnesses alone, and the dates are contested in a way the orders are not.

On the cube itself:
- The root sits at sector 1 (the vertex 2 + i + j + k, letter 0). The Old Testament sits under it at sector 1 again,
  and the New Testament at sector 2.
- Each further letter of w7 steps to one of the seven vertices that does not undo the last step. A book's T_last
  address is therefore a path of cube vertices (the "Cube sectors" column below).
- Its T_first address is a path of face centres.
- The certificate is the single point that records both.

## 4. The placements [COMPUTED]

`python3 -B -I "Pages/Abrahamic Cube/scripture/canon_trees.py" --write` builds both trees, the words and the
certificates. It writes `results/placements.json` and `results/placements.md` (the authority; the table below is a
copy). It also checks that the construction is well formed:
- no two nodes share a word in either tree;
- for every shared node, γ57 = γ75;
- γ is primitive of norm 5^|w5|·7^|w7|;
- both peels return both words;
- no two nodes share a γ.

All checks pass.

- 89 nodes are in both trees: the root, the two testaments, Ezra-Nehemiah, and **85 books**.
- The canons, counted from the table's Canons column:

  | Canon | Books of their own | Held inside another book or in an appendix | The church's own count |
  | --- | --- | --- | --- |
  | Protestant | 66 | 0 | 66 |
  | Catholic | 73 | 1 (the Letter of Jeremiah, as Baruch 6) | 73 |
  | Eastern Orthodox | 77 | 2 (4 Maccabees in the appendix; 4 Ezra in Slavonic Bibles) | 76–79, by church (H15) |
  | Ethiopian (narrower) | 80 | 1 (the Prayer of Manasseh, inside 2 Chronicles) | 81 (Proverbs counted as two, H14) |

- 17 nodes are in one tree only. They have a word in that tree and no certificate:
  - in T_first, the divisions and the single books Samuel, Kings, Chronicles and the Twelve;
  - in T_last, the catalogue's groups (Kingdoms, Paralipomena, the sixteen Prophets, Maccabees, the Psalter) and
    *Outside the Greek codex*.
- |w5| ≤ 7 and |w7| ≤ 6 letters.
- Certificate coordinates need at most 18 bits signed (the books of the sixteen Prophets) and at most 15 bits for
  every other book.
- The SHA-256 of the certificate list (`id w5 w7 a b c d`, one line per node in table order) begins
  `e1518da09ccbbc0e`.

Each row gives the parent in each tree, with the book's 0-based index among that parent's children.

| Id | Book or node | T_first parent (index) | T_last parent (index) | w5 | w7 | Cube sectors | Certificate γ | Canons | Composition (metadata) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Bible | The Bible (root) | root | root | `0` | `0` | 1 | (4, 3, -3, -1) |  |  |
| OT | Old Testament | Bible (0) | Bible (0) | `00` | `00` | 1-1 | (31, -8, -14, 2) |  |  |
| NT | New Testament | Bible (1) | Bible (1) | `02` | `01` | 1-2 | (26, 2, -23, 4) |  |  |
| Gen | Genesis | Torah (0) | OT (0) | `0000` | `0000` | 1-1-1-1 | (925, -400, 554, -422) | PCOE | final form c. 6th-5th c. BCE* |
| Exod | Exodus | Torah (1) | OT (1) | `0002` | `0001` | 1-1-1-2 | (1172, -196, 121, 272) | PCOE | final form c. 6th-5th c. BCE* |
| Lev | Leviticus | Torah (2) | OT (2) | `0003` | `0002` | 1-1-1-3 | (860, 395, 682, 374) | PCOE | final form c. 6th-5th c. BCE* |
| Num | Numbers | Torah (3) | OT (3) | `0004` | `0003` | 1-1-1-4 | (876, 432, 377, -636) | PCOE | final form c. 6th-5th c. BCE* |
| Deut | Deuteronomy | Torah (4) | OT (4) | `0005` | `0004` | 1-1-1-5 | (1025, -200, -244, 592) | PCOE | core late 7th c.; final form 6th-5th c. BCE* |
| Josh | Joshua | Neviim (0) | OT (5) | `00200` | `0006` | 1-1-1-7 | (2460, 120, -598, 1039) | PCOE | late 7th-6th c. BCE* |
| Judg | Judges | Neviim (1) | OT (6) | `00202` | `0007` | 1-1-1-8 | (1728, -1254, 1640, 505) | PCOE | late 7th-6th c. BCE* |
| Ruth | Ruth | Ketuvim (4) | OT (7) | `00305` | `0010` | 1-1-2-1 | (2188, 666, -1176, 943) | PCOE | 6th-4th c. BCE* |
| Esth | Esther | Ketuvim (8) | OT (11) | `00314` | `0015` | 1-1-2-6 | (2305, -840, 1028, -654) | PCOE | 4th-3rd c. BCE; Greek additions 2nd-1st c. BCE |
| Tob | Tobit | Outside (4) | OT (12) | `00405` | `0016` | 1-1-2-7 | (2154, -1472, 760, 345) | COE | 3rd-2nd c. BCE |
| Jdt | Judith | Outside (5) | OT (13) | `00411` | `0017` | 1-1-2-8 | (2047, 804, -770, -1440) | COE | 2nd-1st c. BCE |
| 1Esd | 1 Esdras | Outside (2) | OT (14) | `00403` | `0020` | 1-1-3-1 | (2145, -1660, -112, 366) | OE | c. 2nd c. BCE |
| EzraNeh | Ezra-Nehemiah / 2 Esdras | Ketuvim (10) | OT (15) | `00330` | `0021` | 1-1-3-2 | (2110, 670, -387, 1566) |  | c. 4th c. BCE |
| Job | Job | Ketuvim (2) | OT (18) | `00303` | `0025` | 1-1-3-6 | (2067, -1106, 1154, -822) | PCOE | 6th-4th c. BCE* |
| Prov | Proverbs | Ketuvim (3) | OT (19) | `00304` | `0026` | 1-1-3-7 | (1854, 1753, -676, -732) | PCOE | older collections; compiled c. 5th-4th c. BCE* |
| Eccl | Ecclesiastes | Ketuvim (6) | OT (20) | `00312` | `0027` | 1-1-3-8 | (1805, -1290, 1134, 1138) | PCOE | c. 3rd c. BCE |
| Song | Song of Songs | Ketuvim (5) | OT (21) | `00311` | `0030` | 1-1-4-1 | (2638, 416, 276, -543) | PCOE | 5th-3rd c. BCE* |
| Wis | Wisdom of Solomon | Outside (9) | OT (22) | `00415` | `0031` | 1-1-4-2 | (2396, -153, 1086, -748) | COE | 1st c. BCE-early 1st c. CE |
| Sir | Sirach | Outside (10) | OT (23) | `00420` | `0033` | 1-1-4-4 | (1617, 1544, -1210, -1020) | COE | c. 180 BCE; Greek c. 132 BCE |
| Matt | Matthew | Gospels (0) | NT (0) | `0200` | `0100` | 1-2-1-1 | (1042, 184, -286, -547) | PCOE | c. 80-90 CE* |
| Mark | Mark | Gospels (1) | NT (1) | `0202` | `0101` | 1-2-1-2 | (856, 617, -440, -440) | PCOE | c. 65-75 CE |
| Luke | Luke | Gospels (2) | NT (2) | `0203` | `0102` | 1-2-1-3 | (879, -172, -780, 300) | PCOE | c. 80-90 CE* |
| John | John | Gospels (3) | NT (3) | `0204` | `0103` | 1-2-1-4 | (918, -784, -186, 93) | PCOE | c. 90-110 CE |
| Rom | Romans | Paul (0) | NT (4) | `02400` | `0104` | 1-2-1-5 | (1886, 1347, -1238, 774) | PCOE | c. 56-57 CE |
| 1Cor | 1 Corinthians | Paul (1) | NT (5) | `02402` | `0106` | 1-2-1-7 | (2448, 191, -1052, 606) | PCOE | c. 53-55 CE |
| 2Cor | 2 Corinthians | Paul (2) | NT (6) | `02403` | `0107` | 1-2-1-8 | (2102, -1596, -561, -472) | PCOE | c. 55-56 CE |
| Gal | Galatians | Paul (3) | NT (7) | `02404` | `0110` | 1-2-2-1 | (1920, -705, -802, 1636) | PCOE | c. 48-55 CE* |
| Eph | Ephesians | Paul (4) | NT (8) | `02405` | `0111` | 1-2-2-2 | (1888, -1254, 783, -1324) | PCOE | c. 60 CE or 80-90 CE* |
| Phil | Philippians | Paul (5) | NT (9) | `02411` | `0112` | 1-2-2-3 | (2004, -87, 1316, 1322) | PCOE | c. 54-62 CE |
| Col | Colossians | Paul (6) | NT (10) | `02412` | `0113` | 1-2-2-4 | (2330, 1425, 124, 168) | PCOE | c. 60-80 CE* |
| 1Thess | 1 Thessalonians | Paul (7) | NT (11) | `02413` | `0115` | 1-2-2-6 | (1878, -1124, -1647, 16) | PCOE | c. 50-51 CE |
| 2Thess | 2 Thessalonians | Paul (8) | NT (12) | `02414` | `0116` | 1-2-2-7 | (1568, -1404, 1567, -786) | PCOE | c. 51 CE or 80-100 CE* |
| Heb | Hebrews | Paul (9) | NT (13) | `02415` | `0117` | 1-2-2-8 | (2232, -1136, -1106, -87) | PCOE | c. 60-95 CE* |
| 1Tim | 1 Timothy | Paul (10) | NT (14) | `02420` | `0120` | 1-2-3-1 | (2392, 24, -602, 1191) | PCOE | c. 60s CE or 90-130 CE* |
| 2Tim | 2 Timothy | Paul (11) | NT (15) | `02421` | `0121` | 1-2-3-2 | (1714, -912, 924, -1697) | PCOE | c. 60s CE or 90-130 CE* |
| Titus | Titus | Paul (12) | NT (16) | `02422` | `0122` | 1-2-3-3 | (1782, 1619, -978, -866) | PCOE | c. 60s CE or 90-130 CE* |
| Phlm | Philemon | Paul (13) | NT (17) | `02424` | `0124` | 1-2-3-5 | (2463, -64, -1188, -146) | PCOE | c. 54-62 CE |
| Acts | Acts | NT (1) | NT (18) | `021` | `0125` | 1-2-3-6 | (373, 156, 52, -366) | PCOE | c. 80-90 CE* |
| Jas | James | Catholic (0) | NT (19) | `02200` | `0126` | 1-2-3-7 | (2175, 1460, 366, 712) | PCOE | c. 50-100 CE* |
| 1Pet | 1 Peter | Catholic (1) | NT (20) | `02202` | `0127` | 1-2-3-8 | (2390, 525, -698, 1014) | PCOE | c. 70-100 CE* |
| 2Pet | 2 Peter | Catholic (2) | NT (21) | `02203` | `0130` | 1-2-4-1 | (1913, -624, -1704, 742) | PCOE | c. 100-150 CE* |
| 1John | 1 John | Catholic (3) | NT (22) | `02204` | `0131` | 1-2-4-2 | (2058, 426, 1517, -886) | PCOE | c. 90-110 CE |
| 2John | 2 John | Catholic (4) | NT (23) | `02205` | `0133` | 1-2-4-4 | (2217, 904, 1326, 112) | PCOE | c. 90-110 CE |
| 3John | 3 John | Catholic (5) | NT (24) | `02211` | `0134` | 1-2-4-5 | (2671, -188, 504, -282) | PCOE | c. 90-110 CE |
| Jude | Jude | Catholic (6) | NT (25) | `02212` | `0135` | 1-2-4-6 | (2550, -830, 467, -306) | PCOE | c. 70-120 CE* |
| Rev | Revelation | NT (4) | NT (26) | `025` | `0136` | 1-2-4-7 | (364, -312, -106, 243) | PCOE | c. 90-96 CE |
| 1Sam | 1 Samuel / 1 Kingdoms | Sam (0) | Kgdms (0) | `002030` | `00110` | 1-1-2-2-1 | (15779, -3222, -1275, 1275) | PCOE | late 7th-6th c. BCE* |
| 2Sam | 2 Samuel / 2 Kingdoms | Sam (1) | Kgdms (1) | `002031` | `00111` | 1-1-2-2-2 | (10825, -4375, 9403, -6154) | PCOE | late 7th-6th c. BCE* |
| 1Kgs | 1 Kings / 3 Kingdoms | Kgs (0) | Kgdms (2) | `002040` | `00112` | 1-1-2-2-3 | (9713, -3809, -9706, -7717) | PCOE | mid 6th c. BCE* |
| 2Kgs | 2 Kings / 4 Kingdoms | Kgs (1) | Kgdms (3) | `002041` | `00113` | 1-1-2-2-4 | (12206, -5333, 5099, 7693) | PCOE | mid 6th c. BCE* |
| 1Chr | 1 Chronicles / 1 Paralipomena | Chr (0) | Par (0) | `003000` | `00120` | 1-1-2-3-1 | (11985, 3795, 9938, -2409) | PCOE | c. 4th c. BCE |
| 2Chr | 2 Chronicles / 2 Paralipomena | Chr (1) | Par (1) | `003002` | `00121` | 1-1-2-3-2 | (11542, -5981, -6995, 6685) | PCOE | c. 4th c. BCE |
| Ezra | Ezra | EzraNeh (0) | EzraNeh (0) | `003300` | `00210` | 1-1-3-2-1 | (10150, 7325, -9157, -4699) | PCOE | c. 4th c. BCE |
| Neh | Nehemiah | EzraNeh (1) | EzraNeh (1) | `003302` | `00211` | 1-1-3-2-2 | (11246, -8153, -8321, 653) | PCOE | c. 4th c. BCE |
| 1Macc | 1 Maccabees | Outside (14) | Maccs (0) | `00425` | `00220` | 1-1-3-3-1 | (4977, 3039, 359, 4288) | CO | c. 100 BCE |
| 2Macc | 2 Maccabees | Outside (15) | Maccs (1) | `00430` | `00221` | 1-1-3-3-2 | (5569, 108, -2873, 3639) | CO | late 2nd-1st c. BCE |
| 3Macc | 3 Maccabees | Outside (16) | Maccs (2) | `00431` | `00222` | 1-1-3-3-3 | (6577, -236, -3015, 345) | O | 1st c. BCE* |
| 4Macc | 4 Maccabees | Outside (17) | Maccs (3) | `00433` | `00224` | 1-1-3-3-5 | (5736, 1777, 973, -3939) | o | c. 20-130 CE* |
| Ps | Psalms | Ketuvim (1) | Psalter (0) | `00302` | `00240` | 1-1-3-5-1 | (6504, -697, -2301, -2107) | PCOE | poems monarchic to post-exilic; collection fixed by c. 2nd c. BCE* |
| PrMan | Prayer of Manasseh | Outside (18) | Psalter (1) | `00434` | `00242` | 1-1-3-5-3 | (6081, 592, -3841, 663) | Oe | 2nd-1st c. BCE* |
| Jub | Jubilees | Outside (0) | OutsideG (0) | `00400` | `00340` | 1-1-4-5-1 | (4936, -4373, -2919, 717) | E | c. 160-150 BCE |
| En | 1 Enoch | Outside (1) | OutsideG (1) | `00402` | `00342` | 1-1-4-5-3 | (6124, -2607, -1017, 2681) | E | composite, 3rd c. BCE-1st c. CE |
| 4Ezra | 4 Ezra (2 Esdras; Izra Sutuel) | Outside (3) | OutsideG (2) | `00404` | `00343` | 1-1-4-5-4 | (5439, -2727, 3695, -1360) | oE | chs. 3-14 c. 100 CE; chs. 1-2, 15-16 later |
| 1Meq | 1 Meqabyan | Outside (6) | OutsideG (3) | `00412` | `00344` | 1-1-4-5-5 | (6912, -1191, -1337, 1241) | E | uncertain; Ge'ez work, date disputed* |
| 2Meq | 2 Meqabyan | Outside (7) | OutsideG (4) | `00413` | `00345` | 1-1-4-5-6 | (5577, 1789, -1244, -4083) | E | uncertain; Ge'ez work, date disputed* |
| 3Meq | 3 Meqabyan | Outside (8) | OutsideG (5) | `00414` | `00346` | 1-1-4-5-7 | (5007, -3951, -3199, -1268) | E | uncertain; Ge'ez work, date disputed* |
| 4Bar | 4 Baruch (Paralipomena of Jeremiah) | Outside (13) | OutsideG (6) | `00424` | `00347` | 1-1-4-5-8 | (5371, 547, 4551, 1632) | E | early 2nd c. CE* |
| Hos | Hosea | Twelve (0) | Proph (0) | `0021300` | `001300` | 1-1-2-4-1-1 | (86862, -10566, 6494, 38633) | PCOE | 8th c. BCE |
| Amos | Amos | Twelve (2) | Proph (1) | `0021303` | `001301` | 1-1-2-4-1-2 | (59526, 53757, -22748, -47336) | PCOE | 8th c. BCE |
| Mic | Micah | Twelve (5) | Proph (2) | `0021311` | `001302` | 1-1-2-4-1-3 | (93322, 1379, -7608, -20556) | PCOE | 8th c. BCE core, later additions |
| Joel | Joel | Twelve (1) | Proph (3) | `0021302` | `001303` | 1-1-2-4-1-4 | (92310, 20570, 5737, 14634) | PCOE | c. 5th-4th c. BCE* |
| Obad | Obadiah | Twelve (3) | Proph (4) | `0021304` | `001304` | 1-1-2-4-1-5 | (75612, -30866, 36045, -34960) | PCOE | 6th c. BCE |
| Jonah | Jonah | Twelve (4) | Proph (5) | `0021305` | `001306` | 1-1-2-4-1-7 | (68941, -56088, 6132, -35426) | PCOE | 5th-4th c. BCE* |
| Nah | Nahum | Twelve (6) | Proph (6) | `0021312` | `001307` | 1-1-2-4-1-8 | (87472, -39021, -4164, 2) | PCOE | late 7th c. BCE |
| Hab | Habakkuk | Twelve (7) | Proph (7) | `0021313` | `001310` | 1-1-2-4-2-1 | (91466, -20313, 12530, -15990) | PCOE | late 7th c. BCE |
| Zeph | Zephaniah | Twelve (8) | Proph (8) | `0021314` | `001311` | 1-1-2-4-2-2 | (81771, 24422, -42732, 9076) | PCOE | 7th c. BCE |
| Hag | Haggai | Twelve (9) | Proph (9) | `0021315` | `001312` | 1-1-2-4-2-3 | (89754, -4197, -30304, -14128) | PCOE | 520 BCE |
| Zech | Zechariah | Twelve (10) | Proph (10) | `0021330` | `001313` | 1-1-2-4-2-4 | (85430, 41610, -4407, 11926) | PCOE | 520-518 BCE (chs. 1-8); chs. 9-14 later* |
| Mal | Malachi | Twelve (11) | Proph (11) | `0021331` | `001315` | 1-1-2-4-2-6 | (73368, -37474, -35661, -33652) | PCOE | 5th c. BCE |
| Isa | Isaiah | Neviim (4) | Proph (12) | `00205` | `001316` | 1-1-2-4-2-7 | (17922, -4196, -2380, 4815) | PCOE | 8th c. BCE core; chs. 40-66 6th-5th c. BCE |
| Jer | Jeremiah | Neviim (5) | Proph (13) | `00211` | `001317` | 1-1-2-4-2-8 | (13723, 7086, -2290, -11130) | PCOE | late 7th-6th c. BCE; MT and LXX editions differ |
| Bar | Baruch | Outside (11) | Proph (14) | `00421` | `001330` | 1-1-2-4-4-1 | (12996, 5022, -8935, 9680) | COE | 2nd-1st c. BCE* |
| Lam | Lamentations | Ketuvim (7) | Proph (15) | `00313` | `001331` | 1-1-2-4-4-2 | (17816, -2538, -1496, -6447) | PCOE | soon after 587/586 BCE |
| EpJer | Letter of Jeremiah | Outside (12) | Proph (16) | `00422` | `001333` | 1-1-2-4-4-4 | (18964, -2127, -1108, -1506) | cOE | 4th-2nd c. BCE (7Q2, c. 100 BCE) |
| Ezek | Ezekiel | Neviim (6) | Proph (17) | `00212` | `001334` | 1-1-2-4-4-5 | (17412, -7666, 2268, 751) | PCOE | 6th c. BCE |
| Dan | Daniel | Ketuvim (9) | Proph (18) | `00315` | `001335` | 1-1-2-4-4-6 | (15547, 6154, -9378, 354) | PCOE | final form c. 167-164 BCE; Greek additions 2nd-1st c. BCE |

The 17 nodes in one tree only:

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
| The Twelve | T_first | `00213` |
| Kingdoms 1-4 | T_last | `0011` |
| Maccabees 1-4 | T_last | `0022` |
| Outside the Greek codex | T_last | `0034` |
| Paralipomena 1-2 | T_last | `0012` |
| The sixteen Prophets | T_last | `0013` |
| Psalter (with the Odes) | T_last | `0024` |

## 5. Where the traditions disagree

These are the books whose two parents differ or whose index moves. They are the reason the cube needs two trees:
one hierarchy cannot hold both orders, and AC3 showed the certificate does not care which is recorded first.

- **Ruth** is in the Ketuvim (index 4, after Proverbs) in T_first and follows Judges in T_last.
- **Daniel** closes the sixteen Prophets in T_last; in T_first it is among the Ketuvim (index 9).
- **Lamentations** follows Jeremiah and Baruch among the Prophets in T_last; in T_first it is a Ketuvim scroll
  (index 7).
- **Chronicles** opens the Ketuvim in T_first (the Tiberian order) and follows Kingdoms in T_last.
- **Esther** follows the Prophets in T_last, beside Tobit and Judith; in T_first it is a Ketuvim scroll (index 8).
- **The Psalms** follow Maccabees in T_last, in a Psalter that also carries the Prayer of Manasseh; in T_first they
  follow Chronicles.
- **The Twelve**: Joel moves from index 1 (Masoretic) to 3 (Septuagint), Amos from 2 to 1 and Micah from 5 to 2. The
  Twelve precede Isaiah in T_last and close the Nevi'im in T_first.
- **Acts** follows the Gospels in T_first and follows Philemon in T_last.
- **The Catholic Epistles** precede Paul in T_first and follow Acts in T_last.
- **Hebrews** sits after 2 Thessalonians in both. The later Western position, after Philemon, is in neither
  witness.
- **The books outside the Hebrew 24** are scattered through the Greek codex (Tobit and Judith after Esther, Wisdom
  and Sirach at the end, Baruch and the Letter with Jeremiah). In T_first they are gathered under one node.

## 6. Historical assumptions, flagged

- **H1** The Leningrad Codex stands for "the Hebrew order". Its Ketuvim order (Chronicles first) is the Tiberian
  one. It differs from two other orders:
  - the Babylonian Talmud (Bava Batra 14b: Ruth first, Chronicles last; Jeremiah, Ezekiel, Isaiah);
  - printed Hebrew Bibles (Psalms first, Chronicles last).

  Choosing another Hebrew witness changes the T_first indices of the Ketuvim and the Latter Prophets.
- **H2** The leaf unit is the 66-book unit. Samuel, Kings, Chronicles and Ezra-Nehemiah were single books in the
  Hebrew tradition. The splits come from the Greek (1–4 Kingdoms, 1–2 Paralipomena) and entered printed Hebrew
  Bibles with Bomberg's Rabbinic Bible (1517). T_first records this by making the whole book a node and its halves
  children.
- **H3** Ezra-Nehemiah and the Greek 2 Esdras are treated as one node. 1 Esdras, a different Greek book that overlaps
  Chronicles and Ezra, is separate. So is 4 Ezra, an apocalypse. The numbering of the Esdras books differs between
  the Septuagint, the Vulgate, Slavonic Bibles and the Ethiopian list. The ids here are by content, and the name
  column gives the main alternatives.
- **H4** Book identity is not text identity (R7). The Septuagint's Jeremiah is about an eighth shorter and orders the
  oracles against the nations differently. Greek Esther and Daniel carry additions, and Greek Job is shorter. None of
  this moves a placement; all of it must be kept in the text layer.
- **H5** *Outside the 24* is this proposal's node, not a Leningrad division. (The rabbinic category of "outside books",
  m. Sanhedrin 10:1, is the nearest historical name.) No Hebrew order of these books exists. The node takes the
  Ethiopian list's order because that list holds 14 of its 19 books, and Alexandrinus' order for the other five.
- **H6** T_last's Old Testament follows Alexandrinus' *catalogue* (its table of contents). The codex is bound in
  three volumes in the same sequence. Its catalogue also names the Psalms of Solomon after Sirach; they are lost from
  the codex and are in none of the four canons, so they are not placed.
- **H7** The first draft of this proposal used Codex Vaticanus (c. 300–350) for T_last. Vaticanus is older, but it has
  no Maccabees and no Odes, so it cannot place books the Catholic and Orthodox canons hold. Its order (poetic books
  between the histories and the Prophets) differs from Alexandrinus'. A comparison of the two is a natural first use
  of these addresses.
- **H8** Sinaiticus supplies T_last's New Testament because Alexandrinus' New Testament follows the same order as
  Athanasius (Gospels, Acts, Catholic, Paul, Revelation) and would make the two trees agree there. Pairing two
  codices is this proposal's construction. Sinaiticus also carries Barnabas and the Shepherd of Hermas after
  Revelation, and Alexandrinus 1–2 Clement. They are in none of the four canons as defined here and are not placed.
- **H9** Athanasius' letter is used for its New Testament only. Its Old Testament list (22 books, Esther omitted,
  Baruch and the Letter inside Jeremiah) is not used.
- **H10** T_first places the Hebrew order inside a two-testament Christian Bible. The Jewish canon has no New
  Testament, so the T_first root is a frame this proposal chooses, not a Jewish structure.
- **H11** The composition column gives conventional critical ranges for each book's final form. Contested ranges are
  starred. Traditional datings (for example Mosaic authorship of the Torah, or Pauline authorship of all fourteen
  letters with Hebrews) differ, sometimes by centuries. The dates of 1–3 Meqabyan are uncertain. By R9 no placement
  depends on them.
- **H12** The root at [0] in both trees is the same word as entity.n.01 in the WordNet ledger. A shared ledger
  needs a namespace (for example a virtual root, as the Lexicon uses for verbs), which would add a letter to every
  word and change every γ.
- **H13** Manuscript dates are scholarly ranges: Sinaiticus c. 330–360 and Alexandrinus 5th c., both by
  palaeography (Alexandrinus is after 373, since it contains Athanasius' letter to Marcellinus); Leningrad 1008/1009
  by its colophon.
- **H14** The Ethiopian canon is the least settled of the four, and its sources disagree:
  - The narrower canon is used here, as the 54-entry list cited by Wikipedia. The broader canon adds Josippon, the
    Sinodos (4), the Book of the Covenant (2), Ethiopic Clement and the Didascalia. Only the narrower one is placed.
  - The list counts Proverbs as two books (Messale, chs. 1–24, and Tagsas, chs. 25–31). Here Proverbs is one book, so
    the Ethiopian canon has 80 books of its own rather than 81. Splitting it would give Proverbs two children in the
    Ethiopian tradition only, and neither tree here follows that tradition's divisions.
  - The Church's own English page numbers 46 + 35 entries, bundles several books into one entry, and does not list
    Meqabyan or 4 Baruch.
  - Whether the Prayer of Manasseh is inside 2 Chronicles (as here) or a book of its own varies between manuscripts.
- **H15** "Eastern Orthodox" means the Greek Bible. The Orthodox churches have no single closed list: 4 Maccabees is
  an appendix in Greek Bibles, and Slavonic Bibles add 4 Ezra (as "3 Esdras"). Psalm 151 is part of the Psalms in all
  of them and is not a book of its own here.

## 7. What this proposal does not claim, and what comes next

**Not used.** These counts match but carry no structural map, so they are [CORRESPONDENCE] at most and place
nothing:
- the 24 books of the Hebrew Bible and the 24 Hurwitz units;
- 7 + 1 days and the 8-step clock;
- 72 elders or nations and the 72 middle-gear frames (Numbers 11 names 70 elders and Genesis 10 gives no total; 72 is
  the six-per-tribe tradition of the Letter of Aristeas and Sanhedrin 17a, and Luke 10:1 reads 72 in Vaticanus and 70
  in Sinaiticus);
- 12 tribes or apostles and 12 engines;
- 81 Ethiopian books and any count in the engine.

The interpretive overlays in the project's blueprint (typology as the chiral inversion, the 4D exegetical axes) can sit
on top of these addresses as tagged Helix A links. They do not change a placement.

**Open.**
- The certificates fit no 32-bit core word: the largest coordinate needs 18 bits signed, so a full γ needs 72 bits.
  A 64-bit Einstein Tile would carry the pair of words, or a Form 2 index, and keep γ in the ledger.
- Chapters and verses extend both trees by the same rules (Genesis' 50 chapters take 3 letters in each), giving every
  verse a certified pair of addresses. Versification differs between the Hebrew, Greek and Ge'ez traditions (Psalms,
  Joel, Malachi). That is a second, smaller version of §5.

**Next steps.**
1. Check every order once against the primary editions:
   - BHS/BHQ's description of the Leningrad Codex;
   - Swete or Rahlfs–Hanhart for Alexandrinus' catalogue;
   - the codexsinaiticus.org transcription;
   - a critical text of Athanasius' letter;
   - a printed Ethiopian Bible (the 1962 or 1993 Amharic edition) for the Ethiopian order.
2. Add the script's `--check` to `tests/all.cjs` so the placements cannot go stale.
3. If any property of these addresses is to be *tested* (for example, that letter distance in the product of the two
   trees separates the canonical divisions better than one tree), register it first as an S-claim with thresholds and
   controls, as AC1–AC6 were.
4. Add a verse layer, built from openly licensed texts.
