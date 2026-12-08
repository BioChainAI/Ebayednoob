// The Abrahamic Cube: draws the claims ledger and the contained-system table from window.AC_LEDGER
// (assets/ledger-data.js, written by tests/verify.cjs --write). Built with DOM nodes and textContent only.
//
//   <div data-ac-ledger></div>                 every check
//   <div data-ac-ledger="A"></div>             only the checks whose id starts with A (or B, X)
//   <div data-ac-ledger-ids="B1,B2,B9"></div>  only these checks
//   <div data-ac-contained></div>              the finite quotients X^{p,q} and the commutation check
//   <span data-ac-count></span>                "35/35"
(function () {
    'use strict';
    const L = window.AC_LEDGER;
    const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
    function table(head) {
        const wrap = make('div', 'table-wrap'), t = make('table', 'ledger'), tr = make('tr');
        head.forEach(h => tr.appendChild(make('th', '', h)));
        const thead = make('thead'); thead.appendChild(tr); t.appendChild(thead);
        const tbody = make('tbody'); t.appendChild(tbody); wrap.appendChild(t);
        return { wrap, tbody };
    }
    function ledger(el) {
        const prefix = el.getAttribute('data-ac-ledger') || '';
        const ids = (el.getAttribute('data-ac-ledger-ids') || '').split(',').map(s => s.trim()).filter(Boolean);
        const rows = L.checks.filter(c => (ids.length ? ids.includes(c.id) : c.id.startsWith(prefix)));
        const { wrap, tbody } = table(['ID', 'Claim', 'Verdict', 'Computed']);
        for (const c of rows) {
            const tr = make('tr');
            tr.appendChild(make('td', '', c.id));
            tr.appendChild(make('td', '', c.claim));
            tr.appendChild(make('td', c.ok ? 'ok' : 'bad', c.ok ? 'pass' : 'FAIL'));
            tr.appendChild(make('td', 'detail', c.detail));
            tbody.appendChild(tr);
        }
        el.appendChild(wrap);
    }
    function contained(el) {
        const C = L.contained;
        if (!C) { el.appendChild(make('p', '', 'reference/results/contained.json was not found when the ledger was written.')); return; }
        const { wrap, tbody } = table(['Graph', 'Vertices', 'Degree', 'Girth', 'Largest |λ| ≠ degree', 'Ramanujan bound 2√p', 'One-way walk']);
        for (const r of C.rows) {
            const tr = make('tr');
            [`X(${r.p}, ${r.q}) on ${r.group}(F${r.q})`, String(r.vertices), String(r.degree), String(r.girth), r.lambda.toFixed(4),
                `${r.bound.toFixed(4)} ${r.ramanujan ? '✓' : '✗'}`, `${r.nonbacktracking.states} directed edges, ${r.nonbacktracking.one_way ? 'one-way ✓' : 'two-way'}`]
                .forEach((v, i) => tr.appendChild(make('td', i ? 'num' : '', v)));
            tbody.appendChild(tr);
        }
        el.appendChild(wrap);
        const p = make('p');
        p.textContent = C.commute.map(c => `q = ${c.q}: the channel and sector operators commute on all ${c.vertices} vertices (A5·A7 = A7·A5): ${c.commute ? 'yes' : 'NO'}`).join('. ') + '.';
        el.appendChild(p);
    }
    function run() {
        if (!L) return;
        const pass = L.checks.filter(c => c.ok).length;
        document.querySelectorAll('[data-ac-count]').forEach(e => { e.textContent = `${pass}/${L.checks.length}`; });
        document.querySelectorAll('[data-ac-ledger], [data-ac-ledger-ids]').forEach(ledger);
        document.querySelectorAll('[data-ac-contained]').forEach(contained);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
