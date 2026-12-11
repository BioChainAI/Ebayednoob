// The Septuagint explainer: pure functions (shared with tests/septuagint.cjs) and the page.
//
// A state is a profile's switches plus per-book exclusions. words(D, state) counts it the same way
// lxx_profiles.py's evaluate() does; steps(D, state) walks from the full edition to the state one switch at a time
// and records what each switch removes, book by book. That walk is the change log the page shows.
(function (root) {
    'use strict';

    function included(b, s, D) {
        if (s.excluded && s.excluded.indexOf(b.id) >= 0) return false;
        if (s.groups.length === 1 && s.groups[0] === 'torah') { if (!b.torah) return false; }
        else if (s.groups.indexOf(b.group) < 0) return false;
        if (b.slot === 'Joshua+') return s.joshua_a;
        if (b.slot && D.texts.alexandrinus[b.slot] && !s.both_texts) return D.texts[s.texts][b.slot] === b.id;
        return true;
    }

    function bookWords(b, s, D) {
        if (!included(b, s, D)) return 0;
        let k = b.total;
        if (!s.pluses) k -= b.plus;
        if (!s.article) k -= b.article - (s.pluses ? 0 : b.plus_article);
        return k;
    }

    function words(D, s) { return D.books.reduce((n, b) => n + bookWords(b, s, D), 0); }

    const FULL = { texts: 'alexandrinus', both_texts: true, joshua_a: true, groups: ['hebrew', 'deutero'], pluses: true, article: true, excluded: [] };

    // Apply the target's switches in a fixed order; each step's delta is logged per book.
    function steps(D, target) {
        const order = [
            ['texts', 'Which Greek text of a doubled book', s => { s.texts = target.texts; }],
            ['both_texts', 'One text per book', s => { s.both_texts = target.both_texts; }],
            ['joshua_a', 'Joshua\'s A-text passages', s => { s.joshua_a = target.joshua_a; }],
            ['groups', 'Which books', s => { s.groups = target.groups.slice(); }],
            ['excluded', 'Books you switched off', s => { s.excluded = (target.excluded || []).slice(); }],
            ['pluses', 'Verses with no Hebrew verse number', s => { s.pluses = target.pluses; }],
            ['article', 'The article counted as a word', s => { s.article = target.article; }],
        ];
        let s = JSON.parse(JSON.stringify(FULL));
        const out = [];
        for (const [key, label, apply] of order) {
            const before = D.books.map(b => bookWords(b, s, D));
            const next = JSON.parse(JSON.stringify(s)); apply(next);
            const after = D.books.map(b => bookWords(b, next, D));
            const per = [];
            D.books.forEach((b, i) => { if (after[i] !== before[i]) per.push([b.id, b.name, after[i] - before[i]]); });
            const delta = per.reduce((n, p) => n + p[2], 0);
            if (per.length) out.push({ key, label, delta, per, total: after.reduce((a, c) => a + c, 0) });
            s = next;
        }
        return out;
    }

    const api = { included, bookWords, words, steps, FULL };
    if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
    root.LXX = api;

    // ---------------------------------------------------------------- the page
    const D = root.LXX_COUNTS;
    const $ = id => document.getElementById(id);
    const fmt = n => n.toLocaleString('en-US');
    const sgn = n => (n > 0 ? '+' : n < 0 ? '−' : '±') + fmt(Math.abs(n));
    const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const byId = Object.fromEntries(D.books.map(b => [b.id, b]));
    const MT = 305500;
    let state = JSON.parse(JSON.stringify(D.profiles.find(p => p.id === 'lxx-420')));
    state.excluded = [];
    let selBook = 'Esth';
    const history = [];

    function log(what) {
        const n = words(D, state);
        const prev = history.length ? history[history.length - 1].words : null;
        history.push({ at: new Date().toISOString().slice(11, 19), what, words: n, delta: prev === null ? null : n - prev });
        renderHistory();
    }

    function setProfile(id) {
        const p = D.profiles.find(q => q.id === id);
        state = { texts: p.texts, both_texts: p.both_texts, joshua_a: p.joshua_a, groups: p.groups.slice(), pluses: p.pluses, article: p.article, excluded: [] };
        renderAll(); log('Profile: ' + p.name);
    }

    function profileMatch() {
        const n = JSON.stringify;
        return D.profiles.find(p => n([p.texts, p.both_texts, p.joshua_a, p.groups, p.pluses, p.article]) ===
            n([state.texts, state.both_texts, state.joshua_a, state.groups, state.pluses, state.article]) && !state.excluded.length);
    }

    function renderProfiles() {
        const m = profileMatch();
        $('profiles').innerHTML = D.profiles.map(p => `<button class="pcard${m && m.id === p.id ? ' active' : ''}" data-p="${p.id}">
            <span class="pc-n">${fmt(p.words)}</span><span class="pc-t">${esc(p.name)}</span><span class="pc-d">${esc(p.note)}</span></button>`).join('');
        $('profiles').querySelectorAll('[data-p]').forEach(b => b.onclick = () => setProfile(b.dataset.p));
    }

    function renderMeter() {
        const n = words(D, state), max = D.source.tokens;
        const pct = v => (100 * v / max).toFixed(3) + '%';
        const m = profileMatch();
        $('count').textContent = fmt(n);
        $('count-name').textContent = m ? m.name : 'Your own profile';
        const d = n - D.budget;
        $('budget-gap').innerHTML = d <= 0 ? `fits the 420,000 budget with <b>${fmt(-d)}</b> to spare` : `<b>${fmt(d)}</b> over the 420,000 budget`;
        $('budget-gap').className = 'gap ' + (d <= 0 ? 'ok' : 'over');
        $('meter').innerHTML = `<div class="m-fill" style="width:${pct(n)}"></div>` +
            D.profiles.map(p => `<div class="m-tick" style="left:${pct(p.words)}" title="${esc(p.name)}: ${fmt(p.words)}"><span>${fmt(p.words)}</span></div>`).join('') +
            `<div class="m-mark budget" style="left:${pct(D.budget)}"><span>420,000 budget</span></div>` +
            `<div class="m-mark mt" style="left:${pct(MT)}"><span>MT ≈ 305,500 Hebrew words</span></div>`;
    }

    function renderControls() {
        const r = (name, val) => (state[name] === val ? ' checked' : '');
        $('ctl').innerHTML = `
        <fieldset><legend>Doubled books</legend>
            <label><input type="radio" name="texts" value="alexandrinus"${r('texts', 'alexandrinus')}> Alexandrinus texts (Judges A, Tobit BA, Theodotion's Daniel)</label>
            <label><input type="radio" name="texts" value="old-greek"${r('texts', 'old-greek')}> Old Greek texts (Judges B, Tobit S, Old Greek Daniel)</label>
            <label><input type="checkbox" data-k="both_texts"${state.both_texts ? ' checked' : ''}> Keep both texts</label>
            <label><input type="checkbox" data-k="joshua_a"${state.joshua_a ? ' checked' : ''}> Keep Joshua's A-text passages</label>
        </fieldset>
        <fieldset><legend>Books</legend>
            <label><input type="radio" name="groups" value="all"${state.groups.length === 2 ? ' checked' : ''}> All books Rahlfs prints</label>
            <label><input type="radio" name="groups" value="hebrew"${state.groups.join() === 'hebrew' ? ' checked' : ''}> Books of the Hebrew Bible</label>
            <label><input type="radio" name="groups" value="torah"${state.groups.join() === 'torah' ? ' checked' : ''}> The Torah only</label>
        </fieldset>
        <fieldset><legend>Words</legend>
            <label><input type="checkbox" data-k="pluses"${state.pluses ? ' checked' : ''}> Keep verses with no Hebrew verse number</label>
            <label><input type="checkbox" data-k="article"${state.article ? ' checked' : ''}> Count the article (ὁ, ἡ, τό) as a word</label>
        </fieldset>`;
        $('ctl').querySelectorAll('input[name=texts]').forEach(i => i.onchange = () => { state.texts = i.value; renderAll(); log('Doubled books: ' + (i.value === 'alexandrinus' ? 'Alexandrinus texts' : 'Old Greek texts')); });
        $('ctl').querySelectorAll('input[name=groups]').forEach(i => i.onchange = () => {
            state.groups = i.value === 'all' ? ['hebrew', 'deutero'] : [i.value]; renderAll(); log('Books: ' + i.parentNode.textContent.trim());
        });
        $('ctl').querySelectorAll('input[data-k]').forEach(i => i.onchange = () => {
            state[i.dataset.k] = i.checked; renderAll(); log((i.checked ? 'On: ' : 'Off: ') + i.parentNode.textContent.trim());
        });
    }

    function renderSteps() {
        const st = steps(D, state);
        let run = D.source.tokens;
        const rows = st.map((s, i) => {
            run = s.total;
            const top = s.per.slice().sort((a, b) => a[2] - b[2]);
            return `<details class="step"${i < 2 ? ' open' : ''}><summary><span class="s-d">${sgn(s.delta)}</span><span class="s-l">${esc(s.label)}</span><span class="s-t">${fmt(s.total)}</span></summary>
                <div class="s-books">${top.map(p => `<button class="bk" data-b="${p[0]}">${esc(p[1])} <b>${sgn(p[2])}</b></button>`).join('')}</div></details>`;
        });
        $('steps').innerHTML = `<div class="step start"><span class="s-d"></span><span class="s-l">Rahlfs, every token</span><span class="s-t">${fmt(D.source.tokens)}</span></div>` +
            (rows.join('') || '<p class="muted">No switch changed: this is the whole edition.</p>');
        $('steps').querySelectorAll('[data-b]').forEach(b => b.onclick = () => { selBook = b.dataset.b; renderBooks(); $('ledger').scrollIntoView({ block: 'start' }); });
        // the waterfall
        const W = 760, H = 34 * (st.length + 1) + 30, x = v => 210 + 520 * v / D.source.tokens;
        let y = 18, prev = D.source.tokens, svg = '';
        svg += `<text x="10" y="${y + 15}" class="wf-l">Rahlfs, every token</text><rect x="210" y="${y}" width="${x(prev) - 210}" height="20" class="wf-full"/><text x="${x(prev) - 6}" y="${y + 15}" class="wf-n" text-anchor="end">${fmt(prev)}</text>`;
        st.forEach(s => {
            y += 34;
            svg += `<text x="10" y="${y + 15}" class="wf-l">${esc(s.label.length > 30 ? s.label.slice(0, 29) + '…' : s.label)}</text>` +
                `<rect x="${x(Math.min(prev, s.total))}" y="${y}" width="${Math.max(1, x(Math.max(prev, s.total)) - x(Math.min(prev, s.total)))}" height="20" class="${s.delta < 0 ? 'wf-cut' : 'wf-add'}"/>` +
                `<text x="${x(Math.min(prev, s.total)) - 6}" y="${y + 15}" class="wf-n" text-anchor="end">${sgn(s.delta)}</text>`;
            prev = s.total;
        });
        y += 34;
        svg += `<text x="10" y="${y + 15}" class="wf-l b">This profile</text><rect x="210" y="${y}" width="${x(prev) - 210}" height="20" class="wf-end"/>${x(prev) > W - 90 ? `<text x="${x(prev) - 6}" y="${y + 15}" class="wf-n b" text-anchor="end" style="fill:#fff">${fmt(prev)}</text>` : `<text x="${x(prev) + 6}" y="${y + 15}" class="wf-n b">${fmt(prev)}</text>`}`;
        svg += `<line x1="${x(D.budget)}" x2="${x(D.budget)}" y1="8" y2="${y + 26}" class="wf-budget"/><text x="${x(D.budget) + 4}" y="10" class="wf-bl">420,000</text>`;
        $('waterfall').setAttribute('viewBox', `0 0 ${W} ${y + 32}`);
        $('waterfall').innerHTML = svg;
    }

    function renderBooks() {
        const rows = D.books.map(b => {
            const k = bookWords(b, state, D), inc = included(b, state, D);
            let why = '';
            if (!inc) {
                if (state.excluded.indexOf(b.id) >= 0) why = 'switched off by you';
                else if (b.slot === 'Joshua+') why = 'A-text passages';
                else if (state.groups.join() === 'torah' && !b.torah) why = 'not Torah';
                else if (state.groups.indexOf(b.group) < 0 && state.groups.join() !== 'torah') why = 'outside the Hebrew Bible';
                else why = 'the other Greek text';
            } else {
                const parts = [];
                if (!state.pluses && b.plus) parts.push(fmt(b.plus) + ' in pluses');
                if (!state.article) parts.push(fmt(b.article - (state.pluses ? 0 : b.plus_article)) + ' articles');
                why = parts.join(', ');
            }
            return `<tr class="${inc ? '' : 'off'}${b.id === selBook ? ' sel' : ''}" data-b="${b.id}">
                <td><input type="checkbox" data-x="${b.id}"${state.excluded.indexOf(b.id) < 0 ? ' checked' : ''} aria-label="Include ${esc(b.name)}"></td>
                <td class="nm">${esc(b.name)}</td><td>${b.group === 'hebrew' ? 'Hebrew Bible' : 'outside'}</td>
                <td class="n">${fmt(b.total)}</td><td class="n">${fmt(b.plus)}</td><td class="n">${fmt(b.article)}</td>
                <td class="n b">${fmt(k)}</td><td class="n">${k - b.total ? sgn(k - b.total) : ''}</td><td class="why">${why}</td></tr>`;
        }).join('');
        $('books').innerHTML = rows;
        $('books').querySelectorAll('tr').forEach(tr => tr.onclick = e => { if (e.target.tagName !== 'INPUT') { selBook = tr.dataset.b; renderBooks(); } });
        $('books').querySelectorAll('[data-x]').forEach(c => c.onchange = () => {
            const id = c.dataset.x;
            state.excluded = c.checked ? state.excluded.filter(x => x !== id) : state.excluded.concat([id]);
            renderAll(); log((c.checked ? 'Book on: ' : 'Book off: ') + byId[id].name);
        });
        const b = byId[selBook];
        $('plus-title').textContent = `${b.name}: ${b.plus_verses.length} verse${b.plus_verses.length === 1 ? '' : 's'} with no Hebrew verse number, ${fmt(b.plus)} words`;
        $('plus-list').innerHTML = b.plus_verses.length ? b.plus_verses.map(([v, n]) => `<span class="pv">${esc(v)} <b>${n}</b></span>`).join('') :
            '<span class="muted">None: every verse of this book has a Hebrew verse number.</span>';
    }

    function renderHistory() {
        $('history').innerHTML = history.slice().reverse().map(h =>
            `<tr><td class="mono">${h.at}</td><td>${esc(h.what)}</td><td class="n">${fmt(h.words)}</td><td class="n">${h.delta === null ? '' : sgn(h.delta)}</td></tr>`).join('');
    }

    function renderAll() { renderProfiles(); renderMeter(); renderControls(); renderSteps(); renderBooks(); }

    $('copy-log').onclick = () => {
        const out = JSON.stringify({ source: D.source, state, words: words(D, state), steps: steps(D, state).map(s => ({ step: s.label, delta: s.delta, total: s.total, books: s.per })), history }, null, 1);
        (navigator.clipboard ? navigator.clipboard.writeText(out) : Promise.reject()).then(() => { $('copy-log').textContent = 'Copied'; }, () => { $('log-out').value = out; $('log-out').hidden = false; });
    };
    renderAll(); log('Opened on LXX-420');
})(typeof window !== 'undefined' ? window : globalThis);
