// The Canon Hub: an explorer for proposal S1 (scripture/PROPOSAL.md), the 85 books on the Abrahamic Cube's two trees.
//
// It adds no data. Everything it shows comes from results/placements.json (via assets/canon-data.js), except the short
// notes in NOTES, which repeat PROPOSAL.md section 5 word for word in substance. The page checks every certificate in
// exact integer arithmetic as it loads: gamma's 5-first peel must return w5, its 7-first peel must return w7, and its
// norm must be 5^|w5| 7^|w7| (acref/quat.py peel, acref/certs.py decode). tests/scripture_hub.cjs runs the same checks.
(function (global) {
    'use strict';

    // ------------------------------------------------------------------ exact core (mirrors reference/acref/quat.py)
    // letters 0..5: 1 +- 2i, 1 +- 2j, 1 +- 2k (the face centres); letters 0..7: sectors 1..8, 2 + v (the cube vertices)
    const S5 = [[1, 2, 0, 0], [1, -2, 0, 0], [1, 0, 2, 0], [1, 0, -2, 0], [1, 0, 0, 2], [1, 0, 0, -2]];
    const S7 = [[2, 1, 1, 1], [2, 1, -1, 1], [2, 1, -1, -1], [2, -1, 1, 1], [2, -1, 1, -1], [2, -1, -1, -1], [2, -1, -1, 1],
        [2, 1, 1, -1]];

    const B = v => BigInt(v);
    function mul(x, y) {
        const [a1, b1, c1, d1] = x, [a2, b2, c2, d2] = y;
        return [a1 * a2 - b1 * b2 - c1 * c2 - d1 * d2,
            a1 * b2 + b1 * a2 + c1 * d2 - d1 * c2,
            a1 * c2 - b1 * d2 + c1 * a2 + d1 * b2,
            a1 * d2 + b1 * c2 - c1 * b2 + d1 * a2];
    }
    const conj = x => [x[0], -x[1], -x[2], -x[3]];
    const norm = x => x.reduce((s, v) => s + v * v, 0n);
    const mod = (v, p) => ((v % p) + p) % p;

    // E5: while p | N(x), the unique g with conj(g) x = 0 (mod p) is the next letter; x becomes conj(g) x / p.
    // Returns the letters, or null at a step with zero or several candidates.
    function peel(x0, gens, p0) {
        const p = B(p0);
        let x = x0.map(B);
        const G = gens.map(g => g.map(B));
        const gm = G.map(g => conj(g).map(v => mod(v, p)));
        const letters = [];
        while (norm(x) % p === 0n) {
            const xm = x.map(v => mod(v, p));
            const hits = [];
            gm.forEach((g, s) => { if (mul(g, xm).every(v => v % p === 0n)) hits.push(s); });
            if (hits.length !== 1) return null;
            const s = hits[0];
            x = mul(conj(G[s]), x).map(v => v / p);
            letters.push(s);
        }
        return letters;
    }

    // One certificate: both peels and the norm.
    function verify(node) {
        const g = node.gamma;
        const w5 = peel(g, S5, 5), w7 = peel(g, S7, 7);
        const want = 5n ** B(node.w5.length) * 7n ** B(node.w7.length);
        const n = norm(g.map(B));
        return {
            w5: w5 ? w5.join('') : null, w7: w7 ? w7.join('') : null, norm: n, want,
            ok: !!w5 && !!w7 && w5.join('') === node.w5 && w7.join('') === node.w7 && n === want,
        };
    }

    // ------------------------------------------------------------------ the model
    const CANONS = [
        { k: 'P', name: 'Protestant', short: 'Protestant' },
        { k: 'C', name: 'Catholic', short: 'Catholic' },
        { k: 'O', name: 'Eastern Orthodox', short: 'Orthodox' },
        { k: 'E', name: 'Ethiopian Orthodox Tewahedo (narrower canon)', short: 'Ethiopian' },
    ];
    const DIVISIONS = {   // T_first divisions (w5 prefix of length 3), with the hub's colours
        '000': { name: 'Torah', color: '#f5c542' },
        '002': { name: "Nevi'im", color: '#22d3ee' },
        '003': { name: 'Ketuvim', color: '#c084fc' },
        '004': { name: 'Outside the 24', color: '#fb7185' },
        '020': { name: 'Gospels', color: '#fbbf24' },
        '021': { name: 'Acts', color: '#34d399' },
        '022': { name: 'Catholic Epistles', color: '#38bdf8' },
        '024': { name: 'Epistles of Paul', color: '#e879f9' },
        '025': { name: 'Revelation', color: '#f97316' },
    };
    // PROPOSAL.md section 5: where the two witnesses disagree
    const NOTES = {
        Ruth: 'In the Ketuvim (index 4, after Proverbs) in the Hebrew list; follows Judges in the Greek codex.',
        Dan: 'Closes the sixteen Prophets in the Greek codex; among the Ketuvim (index 9) in the Hebrew list.',
        Lam: 'Follows Jeremiah and Baruch among the Prophets in the Greek codex; a Ketuvim scroll (index 7) in the Hebrew list.',
        '1Chr': 'Chronicles opens the Ketuvim in the Hebrew list (the Tiberian order) and follows Kingdoms in the Greek codex.',
        '2Chr': 'Chronicles opens the Ketuvim in the Hebrew list (the Tiberian order) and follows Kingdoms in the Greek codex.',
        Esth: 'Follows the Prophets in the Greek codex, beside Tobit and Judith; a Ketuvim scroll (index 8) in the Hebrew list.',
        Ps: 'Follows Maccabees in the Greek codex, in a Psalter that also carries the Prayer of Manasseh; follows Chronicles in the Hebrew list.',
        PrMan: 'Carried by the Psalter with the Odes in the Greek codex; gathered under Outside the 24 in the Hebrew-list tree.',
        Joel: 'The Twelve: Joel moves from index 1 (Masoretic) to 3 (Septuagint).',
        Amos: 'The Twelve: Amos moves from index 2 (Masoretic) to 1 (Septuagint).',
        Mic: 'The Twelve: Micah moves from index 5 (Masoretic) to 2 (Septuagint).',
        Acts: 'Follows the Gospels in Athanasius’ list and follows Philemon in Codex Sinaiticus.',
        Heb: 'After 2 Thessalonians in both witnesses. The later Western position, after Philemon, is in neither.',
        Tob: 'Outside the Hebrew 24: gathered under one node in the Hebrew-list tree; after Esther in the Greek codex.',
        Jdt: 'Outside the Hebrew 24: gathered under one node in the Hebrew-list tree; after Tobit in the Greek codex.',
        Wis: 'Outside the Hebrew 24: gathered under one node in the Hebrew-list tree; near the end of the Greek codex.',
        Sir: 'Outside the Hebrew 24: gathered under one node in the Hebrew-list tree; closes the Greek codex’s Old Testament.',
        Bar: 'Outside the Hebrew 24: gathered under one node in the Hebrew-list tree; with Jeremiah among the Prophets in the Greek codex.',
        EpJer: 'Outside the Hebrew 24: gathered under one node in the Hebrew-list tree; with Jeremiah among the Prophets in the Greek codex.',
    };
    for (const id of ['Jas', '1Pet', '2Pet', '1John', '2John', '3John', 'Jude'])
        NOTES[id] = 'The Catholic Epistles precede Paul in Athanasius’ list and follow Acts in Codex Sinaiticus.';

    function model(D) {
        const byId = {}, nameOfFirst = {}, nameOfLast = {};
        for (const p of D.placements) { byId[p.id] = p; nameOfFirst[p.w5] = p; nameOfLast[p.w7] = p; }
        for (const s of D.single_tree_nodes) (s.tree === 'first' ? nameOfFirst : nameOfLast)[s.word] = s;
        const books = D.placements.filter(p => p.canons);
        const testament = p => (p.w5.startsWith('00') ? 'OT' : 'NT');
        const chain = (word, table) => {   // ancestor names, root first, the node itself excluded
            const out = [];
            for (let L = 1; L < word.length; L++) if (table[word.slice(0, L)]) out.push(table[word.slice(0, L)]);
            return out;
        };
        const firstOrder = books.slice().sort((a, b) => (a.w5 < b.w5 ? -1 : 1));
        const lastOrder = books.slice().sort((a, b) => (a.w7 < b.w7 ? -1 : 1));
        firstOrder.forEach((p, i) => { p._f = i; });
        lastOrder.forEach((p, i) => { p._l = i; });
        for (const p of books) {
            p._t = testament(p);
            p._div = DIVISIONS[p.w5.slice(0, 3)];
            p._firstChain = chain(p.w5, nameOfFirst);
            p._lastChain = chain(p.w7, nameOfLast);
            p._lastParent = p._lastChain[p._lastChain.length - 1];
            p._note = NOTES[p.id] || null;
        }
        return { D, byId, books, firstOrder, lastOrder };
    }

    // Book pairs the two witnesses order differently (a Kendall distance), over a subset of books.
    function discordant(list) {
        let n = 0, pairs = 0;
        for (let i = 0; i < list.length; i++)
            for (let j = i + 1; j < list.length; j++) {
                pairs++;
                if (Math.sign(list[i]._f - list[j]._f) !== Math.sign(list[i]._l - list[j]._l)) n++;
            }
        return { n, pairs };
    }

    const has = (p, k) => (p.canons || '').toUpperCase().includes(k);
    const full = (p, k) => (p.canons || '').includes(k);

    const api = { S5, S7, peel, verify, model, discordant, has, full, CANONS, DIVISIONS, NOTES };
    if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
    global.CanonHub = api;

    // ------------------------------------------------------------------ the page
    const $ = s => document.querySelector(s);
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const SVGNS = 'http://www.w3.org/2000/svg';

    function start() {
        const D = global.CANON_S1;
        if (!D) return;
        const M = model(D);
        const state = { canon: 'ALL', q: '', sel: 'Gen', sort: 'first' };

        // ---- live certificate check
        const checks = D.placements.map(p => ({ p, r: verify(p) }));
        const passed = checks.filter(c => c.r.ok).length;
        document.querySelectorAll('[data-cert-count]').forEach(el => {
            el.textContent = `${passed}/${checks.length}`;
            el.closest('.stat, .callout')?.classList.toggle('bad', passed !== checks.length);
        });
        const certOf = {};
        checks.forEach(c => { certOf[c.p.id] = c.r; });

        // ---- controls
        const chips = $('#canon-chips');
        const counts = { ALL: String(M.books.length) };
        CANONS.forEach(c => {
            const own = M.books.filter(p => full(p, c.k)).length, part = M.books.filter(p => has(p, c.k)).length - own;
            counts[c.k] = own + (part ? ` +${part}` : '');
        });
        const chipDefs = [{ k: 'ALL', short: 'All four canons' }].concat(CANONS);
        chips.innerHTML = chipDefs.map(c => `<button type="button" class="chip" data-canon="${c.k}">${esc(c.short)} <b>${counts[c.k]}</b></button>`).join('');
        chips.addEventListener('click', e => {
            const b = e.target.closest('[data-canon]');
            if (b) { state.canon = b.dataset.canon; render(); }
        });
        $('#book-search').addEventListener('input', e => { state.q = e.target.value.trim().toLowerCase(); render(); });
        $('#book-search').addEventListener('keydown', e => {
            if (e.key !== 'Enter') return;
            const hit = M.firstOrder.find(p => matches(p) && inCanon(p));
            if (hit) select(hit.id);
        });
        document.querySelectorAll('[data-sort]').forEach(b => b.addEventListener('click', () => { state.sort = b.dataset.sort; renderTable(); }));

        const inCanon = p => state.canon === 'ALL' || has(p, state.canon);
        const matches = p => !state.q || p.name.toLowerCase().includes(state.q) || p.id.toLowerCase().includes(state.q)
            || (p._div && p._div.name.toLowerCase().includes(state.q));
        const visible = p => inCanon(p) && matches(p);

        function select(id) {
            state.sel = id;
            render();
            try { history.replaceState(null, '', '#book-' + id); } catch (e) { /* sandboxed frames may refuse */ }
        }
        const m = /^#book-([A-Za-z0-9]+)$/.exec(location.hash);
        if (m && M.byId[decodeURIComponent(m[1])]?.canons) state.sel = decodeURIComponent(m[1]);

        // ---- the braid: the Hebrew-list order on top, the Greek-codex order below
        function renderBraid() {
            const svg = $('#braid');
            const n = M.books.length, step = 15, x0 = 24, W = x0 * 2 + step * (n - 1);
            const yTop = 92, yBot = 330, H = 436;
            svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
            const X = i => x0 + i * step;
            let out = '';
            // division bands above the top row
            let i = 0;
            while (i < n) {
                const d = M.firstOrder[i]._div; let j = i;
                while (j + 1 < n && M.firstOrder[j + 1]._div === d) j++;
                out += `<rect x="${X(i) - 6}" y="${yTop - 74}" width="${X(j) - X(i) + 12}" height="6" rx="3" fill="${d.color}" opacity="0.85"/>`;
                out += `<text class="band-lab" x="${(X(i) + X(j)) / 2}" y="${yTop - 80}" text-anchor="middle">${esc(j - i >= 2 ? d.name : '')}</text>`;
                i = j + 1;
            }
            // codex groups below the bottom row
            i = 0; let lane = 0;
            while (i < n) {
                const g = M.lastOrder[i]._lastParent; let j = i;
                while (j + 1 < n && M.lastOrder[j + 1]._lastParent === g) j++;
                const grouped = g && !['OT', 'NT'].includes(g.id);
                if (grouped) {
                    out += `<rect x="${X(i) - 6}" y="${yBot + 66}" width="${X(j) - X(i) + 12}" height="4" rx="2" fill="#94a3b8" opacity="0.7"/>`;
                    out += `<text class="band-lab muted" x="${(X(i) + X(j)) / 2}" y="${yBot + 84 + 13 * (lane++ % 2)}" text-anchor="middle">${esc(g.name.replace(' (with the Odes)', '').replace('Ezra-Nehemiah / 2 Esdras', '2 Esdras'))}</text>`;
                }
                i = j + 1;
            }
            // threads, drawn unselected first
            const sel = state.sel;
            const thread = p => {
                const a = X(p._f), b = X(p._l), my = (yTop + yBot) / 2;
                const on = visible(p), isSel = p.id === sel;
                return `<path class="thread${isSel ? ' sel' : ''}${on ? '' : ' off'}" data-id="${p.id}" d="M${a},${yTop} C${a},${my} ${b},${my} ${b},${yBot}" stroke="${p._div.color}"><title>${esc(p.name)}: Hebrew-list #${p._f + 1}, codex #${p._l + 1}</title></path>`;
            };
            out += M.books.filter(p => p.id !== sel).map(thread).join('');
            if (M.byId[sel]) out += thread(M.byId[sel]);
            const dot = (p, x, y, lab, below) => {
                const on = visible(p), isSel = p.id === sel, part = state.canon !== 'ALL' && on && !full(p, state.canon);
                return `<g class="node${on ? '' : ' off'}${isSel ? ' sel' : ''}" data-id="${p.id}"><circle cx="${x}" cy="${y}" r="${isSel ? 5.5 : 4}" fill="${part ? 'transparent' : p._div.color}" stroke="${p._div.color}" stroke-width="${part ? 1.6 : 0}"${part ? ' stroke-dasharray="2 1.5"' : ''}/>`
                    + `<text class="node-lab" transform="translate(${x + (below ? -3 : 3)},${y + (below ? 12 : -10)}) rotate(-60)" text-anchor="${below ? 'end' : 'start'}">${esc(lab)}</text><title>${esc(p.name)}</title></g>`;
            };
            out += M.firstOrder.map(p => dot(p, X(p._f), yTop, p.id, false)).join('');
            out += M.lastOrder.map(p => dot(p, X(p._l), yBot, p.id, true)).join('');
            out += `<text class="row-lab" x="4" y="${yTop + 4}">A</text><text class="row-lab" x="4" y="${yBot + 4}">B</text>`;
            svg.innerHTML = out;
            const vis = M.books.filter(visible);
            const dc = discordant(vis);
            $('#braid-stat').innerHTML = `<span class="tag t-COMPUTED">COMPUTED</span> Showing <b>${vis.length}</b> of ${M.books.length} books. `
                + `Of their <b>${dc.pairs.toLocaleString()}</b> pairs, <b>${dc.n.toLocaleString()}</b> (${dc.pairs ? (100 * dc.n / dc.pairs).toFixed(1) : '0.0'}%) are put in opposite order by the Hebrew list (A) and the Greek codex (B). `
                + `Each crossing thread is one of them.`;
        }
        $('#braid').addEventListener('click', e => {
            const g = e.target.closest('[data-id]');
            if (g) select(g.dataset.id);
        });

        // ---- the cube: w7's vertices and w5's face centres
        const rot = (() => {
            const ay = -0.62, ax = 0.42;
            return ([x, y, z]) => {
                const x1 = x * Math.cos(ay) + z * Math.sin(ay), z1 = -x * Math.sin(ay) + z * Math.cos(ay);
                const y1 = y * Math.cos(ax) - z1 * Math.sin(ax), z2 = y * Math.sin(ax) + z1 * Math.cos(ax);
                return [x1, y1, z2];
            };
        })();
        // imaginary parts (i, j, k) drawn as (x, z, y) so k points up
        const P3 = v => rot([v[0], v[2], v[1]]);
        function renderCube(p) {
            const S = 84, cx = 150, cy = 158;
            const proj = v => { const r = P3(v); return [cx + S * r[0], cy - S * r[1], r[2]]; };
            const V = S7.map(g => proj([g[1], g[2], g[3]]));
            const F = S5.map(g => proj([g[1] / 2, g[2] / 2, g[3] / 2]));
            let out = '';
            for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) {
                const da = S7[a], db = S7[b];
                const diff = [1, 2, 3].filter(t => da[t] !== db[t]).length;
                if (diff === 1) out += `<line x1="${V[a][0]}" y1="${V[a][1]}" x2="${V[b][0]}" y2="${V[b][1]}" class="c-edge"/>`;
            }
            const path = (pts, cls) => pts.length > 1 ? `<polyline class="${cls}" points="${pts.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ')}"/>` : '';
            const w7 = p.w7.split('').map(Number), w5 = p.w5.split('').map(Number);
            out += path(w5.map(l => F[l]), 'c-path5');
            out += path(w7.map(l => V[l]), 'c-path7');
            F.forEach((q, l) => { out += `<circle cx="${q[0]}" cy="${q[1]}" r="4" class="c-face${w5.includes(l) ? ' on' : ''}"/><text class="c-flab" x="${q[0] + 6}" y="${q[1] - 5}">${l}</text>`; });
            V.forEach((q, l) => { out += `<circle cx="${q[0]}" cy="${q[1]}" r="${w7.includes(l) ? 10 : 8}" class="c-vert${w7.includes(l) ? ' on' : ''}"/><text class="c-vlab" x="${q[0]}" y="${q[1] + 4}">${l + 1}</text>`; });
            // step badges: k-th letter of w7, placed around its vertex
            const seen = {};
            w7.forEach((l, k) => {
                const c = seen[l] = (seen[l] || 0) + 1, ang = -Math.PI / 2 + (c - 1) * 0.9;
                const bx = V[l][0] + 19 * Math.cos(ang), by = V[l][1] + 19 * Math.sin(ang);
                out += `<circle cx="${bx}" cy="${by}" r="7" class="c-step"/><text class="c-steplab" x="${bx}" y="${by + 3}">${k + 1}</text>`;
            });
            $('#cube').innerHTML = out;
        }

        // ---- detail card
        const q = g => `${g[0]} ${g[1] < 0 ? '−' : '+'} ${Math.abs(g[1])}i ${g[2] < 0 ? '−' : '+'} ${Math.abs(g[2])}j ${g[3] < 0 ? '−' : '+'} ${Math.abs(g[3])}k`;
        function renderDetail() {
            const p = M.byId[state.sel];
            if (!p) return;
            const r = certOf[p.id];
            const chipsHtml = CANONS.map(c => {
                const st = full(p, c.k) ? 'in' : has(p, c.k) ? 'part' : 'out';
                const tip = st === 'in' ? 'a book of its own' : st === 'part' ? 'held inside another book or in an appendix' : 'not in this canon';
                return `<span class="cchip ${st}" title="${esc(c.name)}: ${tip}">${c.k}<span>${esc(c.short)}</span></span>`;
            }).join('');
            const crumbs = list => list.map(n => esc(n.name)).join(' <span class="sep">›</span> ');
            const ref = {
                canon_root: 'S1', certificates_sha256: D.certificates_sha256, book: p.id,
                w5: p.w5, w7: p.w7, gamma: p.gamma, layer: 'B',
            };
            $('#detail').innerHTML = `
                <div class="d-head"><span class="d-dot" style="background:${p._div.color}"></span><div><h3>${esc(p.name)}</h3>
                <div class="d-sub mono">${esc(p.id)} &middot; ${p._t === 'OT' ? 'Old Testament' : 'New Testament'} &middot; ${esc(p._div.name)}</div></div></div>
                <div class="cchips">${chipsHtml}</div>
                <dl class="d-grid">
                    <dt>A &middot; Hebrew list / Athanasius</dt><dd>${crumbs(p._firstChain)} <span class="idx">child ${p.first_index}</span></dd>
                    <dt>w5 (face centres)</dt><dd class="mono">${p.w5.split('').join(' ')} <span class="idx">${p.w5.length} letters</span></dd>
                    <dt>B &middot; Greek codex</dt><dd>${crumbs(p._lastChain)} <span class="idx">child ${p.last_index}</span></dd>
                    <dt>w7 (cube sectors)</dt><dd class="mono">${p.sector_path.replace(/-/g, ' → ')} <span class="idx">${p.w7.length} letters</span></dd>
                    <dt>Certificate γ</dt><dd class="mono">${q(p.gamma)}</dd>
                    <dt>N(γ)</dt><dd class="mono">5<sup>${p.w5.length}</sup> · 7<sup>${p.w7.length}</sup> = ${r.want.toLocaleString()}</dd>
                    <dt>Live check</dt><dd>${r.ok ? '<span class="tag t-PROVEN">exact</span> both peels return both words, norm matches' : '<span class="tag t-REFUTED">fails</span> peel5 ' + esc(r.w5) + ', peel7 ' + esc(r.w7)}</dd>
                    <dt>Composition</dt><dd>${esc(p.composition || '')} <span class="tag t-ESTABLISHED" title="Conventional critical range, metadata only (R9). A star marks a contested range.">metadata</span></dd>
                </dl>
                ${p._note ? `<div class="callout note"><span class="label">Where the witnesses disagree</span><p>${esc(p._note)}</p></div>` : ''}
                <details class="seed"><summary>Cite this book as seed data</summary><pre class="mono">${esc(JSON.stringify(ref, null, 1).replace(/\n\s*(-?\d+),?(?=\n\s*[-\d\]])/g, ' $1,').replace(/\[\s+/g, '[').replace(/,\s+\]/g, ']'))}</pre><button type="button" class="btn btn-ghost btn-sm" id="copy-ref">Copy</button></details>`;
            $('#copy-ref').addEventListener('click', e => {
                navigator.clipboard?.writeText(JSON.stringify(ref)).then(() => { e.target.textContent = 'Copied'; });
            });
            renderCube(p);
        }

        // ---- the canon matrix
        function renderTable() {
            document.querySelectorAll('[data-sort]').forEach(b => b.classList.toggle('active', b.dataset.sort === state.sort));
            const list = state.sort === 'first' ? M.firstOrder : M.lastOrder;
            const cell = (p, k) => full(p, k) ? '<td class="cc in">●</td>' : has(p, k) ? '<td class="cc part" title="held inside another book or in an appendix">◐</td>' : '<td class="cc out">·</td>';
            $('#matrix tbody').innerHTML = list.map((p, i) => `<tr data-id="${p.id}" class="${visible(p) ? '' : 'off'}${p.id === state.sel ? ' sel' : ''}">`
                + `<td class="num">${i + 1}</td><td><span class="d-dot sm" style="background:${p._div.color}"></span>${esc(p.name)}</td><td class="mono">${esc(p.id)}</td>`
                + `<td>${esc(p._div.name)}</td><td>${esc(p._lastParent ? p._lastParent.name : '')}</td>`
                + CANONS.map(c => cell(p, c.k)).join('')
                + `<td class="mono">${p.w5}</td><td class="mono">${p.w7}</td></tr>`).join('');
        }
        $('#matrix tbody').addEventListener('click', e => {
            const tr = e.target.closest('tr[data-id]');
            if (tr) { select(tr.dataset.id); $('#explorer').scrollIntoView({ behavior: 'smooth' }); }
        });

        function render() {
            chips.querySelectorAll('.chip').forEach(b => b.classList.toggle('active', b.dataset.canon === state.canon));
            renderBraid();
            renderDetail();
            renderTable();
        }
        render();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
})(typeof window !== 'undefined' ? window : globalThis);
