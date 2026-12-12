// Small SVG charts for the AC7/AC8 explainers, built with DOM nodes and textContent only.
// Palette: the dark categorical slots validated against the site's panel surface #0b1222 (dataviz validator: all
// checks pass for blue, orange, aqua, yellow, magenta, violet in this order). Text uses the page's text inks.
(function (root) {
    'use strict';
    const NS = 'http://www.w3.org/2000/svg';
    const COL = { blue: '#338ced', orange: '#e76624', aqua: '#00a888', yellow: '#d28e05', magenta: '#e24d8b', violet: '#9887ef', neutral: '#475569', muted: '#334155', grid: '#1e293b', axis: '#64748b', text: '#e2e8f0', sub: '#94a3b8' };
    const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs || {}) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
    const txt = (parent, x, y, s, attrs) => { const t = el('text', Object.assign({ x, y, fill: COL.sub, 'font-size': 11, 'font-family': 'Inter, sans-serif' }, attrs || {}), parent); t.textContent = s; return t; };
    let tip = null;
    function tooltip() {
        if (tip) return tip;
        tip = document.createElement('div');
        tip.className = 'viz-tip';
        tip.setAttribute('role', 'status');
        document.body.appendChild(tip);
        return tip;
    }
    function hover(node, lines) {
        node.style.cursor = 'default';
        node.addEventListener('mouseenter', e => { const t = tooltip(); t.textContent = ''; lines.forEach((l, i) => { const d = document.createElement('div'); if (i === 0) d.className = 'h'; d.textContent = l; t.appendChild(d); }); t.style.display = 'block'; move(e); });
        node.addEventListener('mousemove', move);
        node.addEventListener('mouseleave', () => { tooltip().style.display = 'none'; });
    }
    function move(e) { const t = tooltip(); t.style.left = Math.min(window.innerWidth - t.offsetWidth - 12, e.clientX + 14) + 'px'; t.style.top = (e.clientY + 14) + 'px'; }
    function svgIn(host, w, h, label) {
        host.textContent = '';
        const s = el('svg', { viewBox: `0 0 ${w} ${h}`, role: 'img', 'aria-label': label, width: '100%' }, host);
        return s;
    }
    const fmt = (v, d = 3) => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(d);
    const fmtu = (v, d = 3) => (v < 0 ? '−' : '') + Math.abs(v).toFixed(d);

    // horizontal bars of one measure; items [{label, value, hi (bool)}]; a zero line when the domain spans it
    function bars(host, items, o) {
        o = o || {};
        const W = 640, rowH = 26, top = 8, left = 150, right = 70, H = top + items.length * rowH + 22;
        const s = svgIn(host, W, H, o.label || 'bar chart');
        const lo = Math.min(0, o.min !== undefined ? o.min : Math.min(...items.map(d => d.value)));
        const hi = Math.max(0, o.max !== undefined ? o.max : Math.max(...items.map(d => d.value)));
        const x = v => left + (v - lo) / (hi - lo || 1) * (W - left - right);
        for (const t of o.ticks || []) { el('line', { x1: x(t), x2: x(t), y1: top, y2: H - 18, stroke: COL.grid }, s); txt(s, x(t), H - 4, fmtu(t, 1), { 'text-anchor': 'middle' }); }
        el('line', { x1: x(0), x2: x(0), y1: top - 2, y2: H - 18, stroke: COL.axis }, s);
        items.forEach((d, i) => {
            const y = top + i * rowH, x0 = x(Math.min(0, d.value)), x1 = x(Math.max(0, d.value));
            txt(s, left - 8, y + 16, d.label, { 'text-anchor': 'end', fill: d.hi ? COL.text : COL.sub, 'font-weight': d.hi ? 600 : 400 });
            const r = el('rect', { x: x0, y: y + 5, width: Math.max(1, x1 - x0), height: 14, rx: 3, fill: d.hi ? (d.color || COL.blue) : COL.neutral }, s);
            txt(s, d.value >= 0 ? x1 + 6 : x0 - 6, y + 16, fmtu(d.value), { 'text-anchor': d.value >= 0 ? 'start' : 'end', fill: d.hi ? COL.text : COL.sub });
            hover(r, [d.label, `ρ = ${fmtu(d.value, 4)}`].concat(d.note ? [d.note] : []));
        });
    }

    // a histogram of bootstrap draws with the 95% interval band, zero and the estimate
    function histogram(host, h, o) {
        o = o || {};
        const W = 640, H = 210, L = 36, R = 16, T = 14, B = 34;
        const s = svgIn(host, W, H, o.label || 'histogram');
        const n = h.counts.length, step = (h.hi - h.lo) / n, maxC = Math.max(...h.counts, 1);
        const x = v => L + (v - h.lo) / (h.hi - h.lo) * (W - L - R), y = c => H - B - c / maxC * (H - B - T);
        if (o.ci) el('rect', { x: x(o.ci[0]), y: T - 6, width: Math.max(1, x(o.ci[1]) - x(o.ci[0])), height: H - B - T + 6, fill: COL.blue, opacity: 0.12 }, s);
        for (let t = Math.ceil(h.lo / 0.05) * 0.05; t <= h.hi + 1e-9; t += 0.05) { el('line', { x1: x(t), x2: x(t), y1: T, y2: H - B, stroke: COL.grid }, s); txt(s, x(t), H - B + 16, fmtu(t, 2), { 'text-anchor': 'middle' }); }
        h.counts.forEach((c, i) => {
            if (!c) return;
            const a = h.lo + i * step, x0 = x(a) + 1, x1 = x(a + step) - 1;
            const r = el('rect', { x: x0, y: y(c), width: Math.max(1, x1 - x0), height: H - B - y(c), rx: 2, fill: (a + step / 2) > 0 ? (o.color || COL.blue) : COL.orange }, s);
            hover(r, [`${fmt(a)} to ${fmt(a + step)}`, `${c} of ${h.counts.reduce((p, q) => p + q, 0)} resamples`]);
        });
        el('line', { x1: x(0), x2: x(0), y1: T - 8, y2: H - B, stroke: COL.text, 'stroke-width': 1.5 }, s);
        txt(s, x(0) + 4, T + 2, 'zero', { fill: COL.text });
        if (o.est !== undefined) { el('line', { x1: x(o.est), x2: x(o.est), y1: T - 8, y2: H - B, stroke: COL.yellow, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, s); txt(s, x(o.est) + 4, T + 16, `estimate ${fmt(o.est)}`, { fill: COL.text }); }
        if (o.ci) txt(s, x(o.ci[0]), H - 4, `95% interval ${fmt(o.ci[0])} to ${fmt(o.ci[1])}`, { fill: COL.text });
        txt(s, W - R, H - 4, o.xlabel || 'Δρ', { 'text-anchor': 'end' });
    }

    // probability that the word-level interval lies above zero, as a function of the true difference
    function power(host, sd, est, o) {
        o = o || {};
        const W = 640, H = 220, L = 44, R = 16, T = 12, B = 34, lo = -0.04, hi = 0.14;
        const s = svgIn(host, W, H, o.label || 'power curve');
        const Phi = z => 0.5 * (1 + erf(z / Math.SQRT2));
        const x = v => L + (v - lo) / (hi - lo) * (W - L - R), y = p => H - B - p * (H - B - T);
        for (const p of [0, 0.25, 0.5, 0.75, 1]) { el('line', { x1: L, x2: W - R, y1: y(p), y2: y(p), stroke: COL.grid }, s); txt(s, L - 6, y(p) + 4, `${Math.round(p * 100)}%`, { 'text-anchor': 'end' }); }
        for (let t = -0.04; t <= hi + 1e-9; t += 0.02) txt(s, x(t), H - B + 16, fmtu(t, 2), { 'text-anchor': 'middle' });
        let d = '';
        for (let i = 0; i <= 180; i++) { const v = lo + (hi - lo) * i / 180; d += `${i ? 'L' : 'M'}${x(v).toFixed(1)},${y(Phi(v / sd - 1.96)).toFixed(1)}`; }
        el('path', { d, fill: 'none', stroke: COL.blue, 'stroke-width': 2 }, s);
        const mark = (v, label, color) => { el('line', { x1: x(v), x2: x(v), y1: T, y2: H - B, stroke: color, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }, s); txt(s, x(v) + 4, y(Phi(v / sd - 1.96)) - 6, label, { fill: COL.text }); el('circle', { cx: x(v), cy: y(Phi(v / sd - 1.96)), r: 4, fill: color, stroke: '#0b1222', 'stroke-width': 2 }, s); };
        mark(est, `observed ${fmt(est)}: ${Math.round(Phi(est / sd - 1.96) * 100)}%`, COL.yellow);
        if (o.probe !== undefined) mark(o.probe, `${fmt(o.probe)}: ${Math.round(Phi(o.probe / sd - 1.96) * 100)}%`, COL.aqua);
        txt(s, W - R, H - 4, 'true Δρ', { 'text-anchor': 'end' });
        const hit = el('rect', { x: L, y: T, width: W - L - R, height: H - B - T, fill: 'transparent' }, s);
        hit.addEventListener('mousemove', e => {
            const r = s.getBoundingClientRect(), v = lo + ((e.clientX - r.left) / r.width * W - L) / (W - L - R) * (hi - lo);
            const t = tooltip(); t.textContent = ''; const a = document.createElement('div'); a.className = 'h'; a.textContent = `true Δρ ${fmt(v)}`; const b = document.createElement('div'); b.textContent = `interval above zero in ${Math.round(Phi(v / sd - 1.96) * 100)}% of samples like MEN`; t.appendChild(a); t.appendChild(b); t.style.display = 'block'; move(e);
        });
        hit.addEventListener('mouseleave', () => { tooltip().style.display = 'none'; });
    }
    function erf(x) { const t = 1 / (1 + 0.3275911 * Math.abs(x)); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; }

    // 100% stacked horizontal bars; rows [{label, parts: {cat: n}}], cats [{key, label, color}]
    function stacked(host, rows, cats, o) {
        o = o || {};
        const W = 640, rowH = 30, top = 30, left = 170, right = 16, H = top + rows.length * rowH + 6;
        const s = svgIn(host, W, H, o.label || 'stacked bars');
        let lx = left;
        cats.forEach(c => { el('rect', { x: lx, y: 6, width: 10, height: 10, rx: 2, fill: c.color }, s); const t = txt(s, lx + 14, 15, c.label, { fill: COL.text }); lx += 14 + c.label.length * 6.4 + 16; void t; });
        rows.forEach((r, i) => {
            const y = top + i * rowH, tot = cats.reduce((p, c) => p + (r.parts[c.key] || 0), 0);
            txt(s, left - 8, y + 15, r.label, { 'text-anchor': 'end', fill: COL.text });
            let x0 = left;
            cats.forEach(c => {
                const v = r.parts[c.key] || 0; if (!v) return;
                const w = v / tot * (W - left - right);
                const rect = el('rect', { x: x0, y: y + 3, width: Math.max(1, w - 2), height: 18, rx: 3, fill: c.color }, s);
                if (w > 44) txt(s, x0 + 5, y + 16, o.percent ? `${Math.round(v / tot * 100)}%` : v.toLocaleString('en-US'), { fill: '#0b1222', 'font-weight': 600 });
                hover(rect, [`${r.label} · ${c.label}`, `${v.toLocaleString('en-US')} of ${tot.toLocaleString('en-US')} (${(v / tot * 100).toFixed(1)}%)`]);
                x0 += w;
            });
        });
    }

    // a dot plot: rows [{label, dots: [{key, value}]}], series [{key, label, color}], with an optional reference line
    function dots(host, rows, series, o) {
        o = o || {};
        const W = 640, rowH = 26, top = series.length > 1 ? 30 : 10, left = 170, right = 50, H = top + rows.length * rowH + 22;
        const s = svgIn(host, W, H, o.label || 'dot plot');
        const lo = o.min, hi = o.max, x = v => left + (v - lo) / (hi - lo) * (W - left - right);
        if (series.length > 1) { let lx = left; series.forEach(c => { el('circle', { cx: lx + 5, cy: 11, r: 5, fill: c.color }, s); txt(s, lx + 14, 15, c.label, { fill: COL.text }); lx += 14 + c.label.length * 6.4 + 16; }); }
        for (const t of o.ticks || []) { el('line', { x1: x(t), x2: x(t), y1: top - 4, y2: H - 18, stroke: COL.grid }, s); txt(s, x(t), H - 4, o.tickFmt ? o.tickFmt(t) : fmtu(t, 2), { 'text-anchor': 'middle' }); }
        if (o.ref !== undefined) { el('line', { x1: x(o.ref), x2: x(o.ref), y1: top - 4, y2: H - 18, stroke: COL.text, 'stroke-dasharray': '3 3' }, s); if (o.refLabel) txt(s, x(o.ref) + 4, H - 20, o.refLabel, { fill: COL.text }); }
        rows.forEach((r, i) => {
            const y = top + i * rowH + 12;
            txt(s, left - 8, y + 4, r.label, { 'text-anchor': 'end', fill: r.hi ? COL.text : COL.sub, 'font-weight': r.hi ? 600 : 400 });
            el('line', { x1: left, x2: W - right, y1: y, y2: y, stroke: COL.grid }, s);
            const vals = r.dots.filter(d => d.value !== null && d.value !== undefined);
            if (vals.length > 1) el('line', { x1: x(Math.min(...vals.map(d => d.value))), x2: x(Math.max(...vals.map(d => d.value))), y1: y, y2: y, stroke: COL.axis, 'stroke-width': 2 }, s);
            vals.forEach(d => {
                const c = series.find(q => q.key === d.key);
                const dot = el('circle', { cx: x(d.value), cy: y, r: 6, fill: c.color, stroke: '#0b1222', 'stroke-width': 2 }, s);
                hover(dot, [`${r.label} · ${c.label}`, o.valFmt ? o.valFmt(d.value) : fmtu(d.value, 4)]);
            });
            if (series.length === 1 && vals.length) txt(s, x(vals[0].value) + 10, y + 4, o.valFmt ? o.valFmt(vals[0].value) : fmtu(vals[0].value, 3), { fill: COL.text });
        });
    }
    // a forest plot: rows [{label, est, lo, hi, hi_light (bool), note}], a zero line and an optional delta line
    function forest(host, rows, o) {
        o = o || {};
        const W = o.width || 640, rowH = 30, top = 14, left = o.left || 230, right = 20, H = top + rows.length * rowH + 26;
        const s = svgIn(host, W, H, o.label || 'interval plot');
        const lo = o.min, hi = o.max, x = v => left + (v - lo) / (hi - lo) * (W - left - right);
        for (let t = Math.ceil(lo / 0.02) * 0.02; t <= hi + 1e-9; t += 0.02) { el('line', { x1: x(t), x2: x(t), y1: top - 6, y2: H - 22, stroke: COL.grid }, s); if (Math.abs(Math.round(t * 100) % 4) === 0) txt(s, x(t), H - 6, fmtu(t, 2), { 'text-anchor': 'middle' }); }
        el('line', { x1: x(0), x2: x(0), y1: top - 8, y2: H - 22, stroke: COL.text, 'stroke-width': 1.5 }, s);
        txt(s, x(0) + 4, top - 0, 'zero', { fill: COL.text });
        if (o.delta !== undefined) { el('line', { x1: x(o.delta), x2: x(o.delta), y1: top - 8, y2: H - 22, stroke: COL.yellow, 'stroke-width': 1.5, 'stroke-dasharray': '5 3' }, s); txt(s, x(o.delta) + 4, top - 0, `δ = ${fmt(o.delta, 2)}`, { fill: COL.text }); }
        rows.forEach((r, i) => {
            const y = top + i * rowH + 14;
            txt(s, left - 8, y + 4, r.label, { 'text-anchor': 'end', fill: r.hi_light ? COL.text : COL.sub, 'font-weight': r.hi_light ? 600 : 400 });
            const c = r.color || (r.hi_light ? COL.blue : COL.neutral);
            el('line', { x1: x(Math.max(lo, r.lo)), x2: x(Math.min(hi, r.hi)), y1: y, y2: y, stroke: c, 'stroke-width': 3, 'stroke-linecap': 'round' }, s);
            const d = el('circle', { cx: x(r.est), cy: y, r: 6, fill: c, stroke: '#0b1222', 'stroke-width': 2 }, s);
            hover(d, [r.label, `${fmt(r.est, 4)}  [${fmt(r.lo, 4)}, ${fmt(r.hi, 4)}]`].concat(r.note ? [r.note] : []));
        });
    }
    root.VIZ = { bars, histogram, power, stacked, dots, forest, COL, fmt, fmtu };
})(window);
