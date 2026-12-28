// The kernel layout page: draws the strips and runs each repository's calculation from kernel_layouts.js.
(function () {
    'use strict';
    const K = window.KernelLayouts, O = window.OrbitalCore, $ = id => document.getElementById(id);
    const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const k = s => `<span class="k">${s}</span>`, good = s => `<span class="good">${s}</span>`, bad = s => `<span class="bad">${s}</span>`;
    const num = n => Number(n).toLocaleString('en-US'), sup = n => String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
    const show = (w, old) => { const h = K.hex(w); return `<span class="word">${old ? `${h.slice(0, 5)}<i>${h[5]}</i>${h.slice(6)}` : `<i>${h[0]}</i>${h.slice(1)}`}</span>`; };
    const WHEEL = [1, 7, 11, 13, 17, 19, 23, 29];
    function parse(s) {
        const t = String(s).trim().replace(/^0x/i, '').replace(/[\s_]/g, '');
        if (!/^[0-9a-f]{1,16}$/i.test(t)) throw new Error('Type up to 16 hexadecimal digits (0–9, A–F).');
        return BigInt('0x' + t);
    }
    function strip(id, { word, big } = {}) {
        const v = word === undefined ? null : K.unpack(id, word);
        return `<div class="strip${big ? ' big' : ''}">` + K.LAYOUTS[id].fields.map(([name, label, hi, lo, c]) => {
            const wide = hi - lo + 1, value = v && big && wide > 2 ? (wide > 16 ? K.hex(K.bits(word, hi, lo), Math.ceil(wide / 4)) : v[name]) : '';
            return `<span class="${c === 'form' ? 'form' : ''}" style="grid-column:span ${wide};--c:var(--${c})" title="${esc(name)}: bits ${hi}–${lo}${v ? ` = ${v[name]}` : ''}">${big ? `<b>${wide > 1 ? esc(label) : ''}</b>${value}` : wide > 1 ? esc(label) : ''}</span>`;
        }).join('') + '</div>';
    }
    const RULER = '<div class="ruler">' + [63, 55, 47, 39, 31, 23, 15, 7].map(b => `<span style="grid-column:span 8">${b}</span>`).join('') + '</div>';
    const row = (id, o) => `<div class="row-l${K.LAYOUTS[id].old ? ' old' : ''}"><div class="nm">${K.LAYOUTS[id].n}. ${esc(K.LAYOUTS[id].name)}<small>${esc(o && o.note || K.LAYOUTS[id].who)}</small></div>${strip(id, o)}</div>`;
    // run an update and show a readable message in `out` if the input is not usable
    const guard = (out, f) => { try { f(); } catch (e) { out.innerHTML = bad(esc(e.message)); } };
    const on = (ids, f) => { ids.forEach(id => { $(id).addEventListener('input', f); $(id).addEventListener('change', f); }); f(); };
    const whole = (id, lo, hi) => { const v = Number($(id).value); if ($(id).value === '' || !Number.isInteger(v) || v < lo || v > hi) throw new Error(`Type a whole number from ${num(lo)} to ${num(hi)}.`); return v; };

    // ---- 1. overview and reader
    $('overview').innerHTML = `<div class="row-l"><div></div>${RULER}</div>` + Object.keys(K.LAYOUTS).filter(id => !K.LAYOUTS[id].old).map(id => row(id)).join('') +
        `<div class="legacy-t">Legacy layout, for reference only</div>${row('EINSTEIN1')}`;
    $('rd-l').innerHTML = Object.entries(K.LAYOUTS).map(([id, L]) => `<option value="${id}">${L.n}. ${esc(L.name)}</option>`).join('');
    const EXAMPLES = [['An agent’s tile', '380000103F4CCCCD', 'EINSTEIN2'], ['A biochain packet', '9841D88D8B003CEA', 'BLACKWELL'], ['A style word: rain CAUSES …', '9889CE71261658AA', 'STYLED'], ['A style link: word 0 CAUSES word 1', K.hex(K.styleLink({ from: 0, to: 1, style: 2, amount: 600 })), 'LINK'], ['A verse, John 3:16', K.hex(K.verse(43, 3, 16).word), 'VERSE'],
        ['An envelope header', 'F409000000000008', 'CARRIER'], ['A legacy tile', '69A5412304112233', 'EINSTEIN1']];
    $('rd-ex').innerHTML = EXAMPLES.map(([n], i) => `<button class="chip" type="button" data-i="${i}">${esc(n)}</button>`).join('');
    const reader = () => guard($('rd-out'), () => {
        $('rd-strip').innerHTML = '';
        const w = parse($('rd-w').value), id = $('rd-l').value, L = K.LAYOUTS[id], v = K.unpack(id, w);
        $('rd-strip').innerHTML = RULER + strip(id, { word: w, big: true });
        let s = `${show(w, L.old)}<br>${k('Form')} ${v.form} &nbsp; ${k('Kind')} ${esc(L.kind)}<br>` + L.fields.filter(([n, , , , c]) => n !== 'form' && c !== 'zero').map(([n]) => `${k(esc(n))} ${v[n]}`).join(' &nbsp; ');
        if (L.mode && K.mode(v.form) !== L.mode) s += `<br>${bad(`Form ${v.form} belongs to mode ${K.mode(v.form)}, so a careful reader would refuse this layout.`)}`;
        else if (L.form !== undefined && v.form !== L.form) s += `<br>${bad(`This kernel is Form ${L.form}; the word says ${v.form}.`)}`;
        if (id === 'STYLED' && v.form === 15) s += `<br>${bad('In Kind 10, Form 15 is a style link, so a careful reader would not use this layout.')}`;
        else if (id === 'STYLED' || id === 'LINK') {
            const why = v.form === 15 || id === 'STYLED' ? K.checkSemiotic(w) : 'a link is Form 15';
            s += `<br>${k('style')} ${why ? bad(`refused: ${esc(why)}`) : v.style ? good(`D${v.style} ${esc(K.STYLES[v.style])}${v.amount ? `, ${v.amount / 10}%` : ''}`) : good('none, a plain word')}`;
        }
        if (id === 'LINK' && v.form === 15) s += `<br>${k('relates')} word ${v.from} to word ${v.to} ${v.back ? `in the segment ${v.back} before this one` : 'in this segment'}`;
        if (id === 'BLACKWELL' || id === 'STYLED' || id === 'LINK') s += `<br>${k('parity')} ${K.parityOk(w) ? good('even, passes') : bad('odd, so the word is damaged or uses another layout')}`;
        if (id === 'VERSE' && v.form === 5) { const x = K.verseOf(w); s += `<br>${k('address')} book ${x.book}, chapter ${x.chapter}, verse ${x.verse}`; }
        $('rd-out').innerHTML = s;
    });
    $('rd-ex').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; const [, w, l] = EXAMPLES[b.dataset.i]; $('rd-w').value = w; $('rd-l').value = l; reader(); });
    on(['rd-w', 'rd-l'], reader);

    // ---- 3. the tile, and old to new
    $('tile-strip').innerHTML = RULER + strip('EINSTEIN2', { big: true });
    const convert = from => guard($('cv-out'), () => {
        $('cv-strips').innerHTML = '';
        const w = from === 'old' ? K.upgrade(parse($('cv-old').value)) : parse($('cv-new').value), old = K.downgrade(w);
        if (from === 'old') $('cv-new').value = K.hex(w); else $('cv-old').value = K.hex(old);
        $('cv-strips').innerHTML = row('EINSTEIN1', { word: old, big: true, note: 'before' }) + row('EINSTEIN2', { word: w, big: true, note: 'now' });
        const a = K.unpack('EINSTEIN1', old), b = K.unpack('EINSTEIN2', w), same = Object.keys(b).every(f => a[f] === b[f]);
        $('cv-out').innerHTML = `${show(old, true)} &nbsp;=&nbsp; ${show(w)}<br>${same ? good('all nine fields are equal') : bad('fields differ')} &nbsp; ${k('step')} ${b.step + 1} of 8 &nbsp; ${k('wheel')} ${WHEEL[b.wheel]} &nbsp; ${k('Form')} ${b.form}` +
            `<br>${k('the legacy tile misread as layout 1')} Form ${K.unpack('EINSTEIN2', old).form}, with no error`;
    });
    $('cv-old').addEventListener('input', () => convert('old')); $('cv-new').addEventListener('input', () => convert('new')); convert('old');

    // ---- 4. mode kernels
    const DEF = { SIGNAL: { A_w: 1, B_i: -1, C_j: 1, D_k: 1 }, ADDRESS: { level: 3, Z: 98304, Y: 32768, X: 229376 }, MEANING: { ecc: 0, Q3: 7, Q2: 1024, Q1: 312 },
        MEMORY: Object.fromEntries(Array.from({ length: 12 }, (_, i) => ['face' + (12 - i), 12 - i])), CARRIER: { frame: 1, kind: 9, sequence: 0, payload: 8 } };
    let cur = 'SIGNAL';
    $('dk-tabs').innerHTML = Object.keys(DEF).map(id => `<button class="chip" type="button" data-id="${id}">${K.LAYOUTS[id].name}</button>`).join('');
    const buildKernel = () => guard($('dk-out'), () => {
        $('dk-strip').innerHTML = '';
        const v = {};
        for (const i of $('dk-fields').querySelectorAll('input')) { if (i.value === '') throw new Error(`${i.dataset.f} is empty.`); v[i.dataset.f] = Number(i.value); }
        DEF[cur] = v;
        const w = K.pack(cur, v), why = K.checkDefault(cur, v), form = K.LAYOUTS[cur].form;
        $('dk-strip').innerHTML = RULER + strip(cur, { word: w, big: true });
        let s = `${show(w)}<br>${k('mode')} ${K.mode(form)} &nbsp; ${k('Form')} ${form} &nbsp; ${why ? bad('invalid: ' + esc(why)) : good('valid')}`;
        if (cur === 'SIGNAL' && !why) s += `<br>${k('quaternion')} (${[v.A_w, v.B_i, v.C_j, v.D_k].map(x => (x % 2 ? `${x}/2` : x / 2)).join(', ')}) &nbsp; ${k('norm')} ${K.qnorm([v.A_w, v.B_i, v.C_j, v.D_k])}`;
        if (cur === 'ADDRESS' && !why) s += `<br>${k('cell')} (${['X', 'Y', 'Z'].map(a => v[a] / 2 ** (18 - v.level)).join(', ')}) of ${num(2 ** v.level)} along each axis`;
        if (cur === 'CARRIER') s += `<br>${k('announces')} ${v.payload} bytes of Kind ${v.kind}`;
        $('dk-out').innerHTML = s;
    });
    function pick(id) {
        cur = id;
        $('dk-tabs').querySelectorAll('button').forEach(b => { b.classList.toggle('on', b.dataset.id === id); b.setAttribute('aria-pressed', b.dataset.id === id); });
        $('dk-fields').innerHTML = K.LAYOUTS[id].fields.filter(f => f[0] !== 'form').map(([n, l]) => `<label>${esc(l)} <input class="t s" type="number" data-f="${n}" value="${DEF[id][n]}" style="${id === 'ADDRESS' || n === 'payload' ? 'width:7em' : ''}"></label>`).join('');
        buildKernel();
    }
    $('dk-tabs').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) pick(b.dataset.id); });
    $('dk-fields').addEventListener('input', buildKernel); pick('SIGNAL');

    // ---- 5. cores
    const GEN = [['1+2i', [2, 4, 0, 0]], ['1−2i', [2, -4, 0, 0]], ['1+2j', [2, 0, 4, 0]], ['1−2j', [2, 0, -4, 0]], ['1+2k', [2, 0, 0, 4]], ['1−2k', [2, 0, 0, -4]]];
    let steps = [0, 2, 4];
    $('f1-steps').innerHTML = GEN.map(([n], i) => `<button class="chip" type="button" data-g="${i}">× ${n}</button>`).join('') + '<button class="chip" type="button" data-g="undo">Undo</button><button class="chip" type="button" data-g="clear">Clear</button>';
    function path() {
        const q = steps.reduce((a, i) => K.qmul(a, GEN[i][1]), [2, 0, 0, 0]), back = steps.some((g, i) => i && g === (steps[i - 1] ^ 1));
        const pos = q[0] < 0 ? q.map(x => -x || 0) : q;
        let s = `${k('path')} ${steps.map(i => GEN[i][0]).join(' · ') || 'none'}<br>${k('doubled')} (${q.join(', ')}) &nbsp; ${k('norm')} ${num(K.qnorm(q))} = 5${sup(steps.length)}`;
        try {
            const w = K.pack('EINSTEIN2', { form: 1, core: K.hurwitzCore(pos) });
            s += `<br>${show(w)} ${good('fits in one tile')}${q[0] < 0 ? ' (sign flipped so the first number is positive; q and −q turn the same way)' : ''}`;
        } catch (e) { s += `<br>${bad('too long for one tile')}: a number passed 127. Paths of up to 5 steps always fit.`; }
        if (back) s += `<br>${k('note')} two neighbouring steps undo each other, so the tree would write this path shorter.`;
        $('f1-out').innerHTML = s;
    }
    $('f1-steps').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; const g = b.dataset.g; if (g === 'undo') steps.pop(); else if (g === 'clear') steps = []; else if (steps.length < 12) steps.push(+g); path(); }); path();
    on(['f2-n'], () => guard($('f2-out'), () => {
        const n = whole('f2-n', 0, K.CRT_M - 1), r = K.residues(n), g = K.garner(r);
        $('f2-out').innerHTML = `${k('remainders')} ${r.join(', ')} &nbsp; ${k('core')} ${K.hex(K.crtCore(n), 8)}<br>${show(K.pack('EINSTEIN2', { form: 2, core: K.crtCore(n) }))}<br>${k('back')} ${r[0]} + 881·${g.u2} + 881·883·${g.u3} = ${good(num(g.x))}`;
    }));
    on(['f3-n'], () => guard($('f3-out'), () => {
        const x = Number($('f3-n').value); if ($('f3-n').value === '' || !Number.isFinite(Math.fround(x))) throw new Error('Type a number a 32-bit float can hold.');
        const b = K.f32bits(x), y = K.f32of(b);
        $('f3-out').innerHTML = `${show(K.pack('EINSTEIN2', { form: 3, core: b }))}<br>${k('core')} ${K.hex(b, 8)} &nbsp; ${k('stored')} ${y} &nbsp; ${y === x ? good('exactly the number typed') : bad('≈ a rounded value')}`;
    }));

    // ---- 6. the trace
    const flags = { bad: false, old: false };
    const point = () => { const p = $('tr-p').value.split(',').map(s => (s.trim() === '' ? NaN : Number(s))); if (p.length !== 3 || !p.every(Number.isSafeInteger)) throw new Error('Type the point as three whole numbers, such as 1, 2, 3.'); return p; };
    const TR = ['tr1', 'tr2', 'tr3', 'tr4', 'tr5', 'tr6', 'tr7', 'tr8'];
    const bytesOf = w => K.hex(w).match(/../g).join(' ');
    const rootOf = words => (O ? O.toHex(O.merkleChain(words.map(w => O.wordBytes(w)))[1]) : null);
    function trace() {
        try {
            const c = Number($('tr-c').value); if ($('tr-c').value === '' || !(c >= 0 && c <= 1)) throw new Error('Confidence is a number from 0 to 1.');
            const ms = whole('tr-t', 0, 1e13), seq = whole('tr-s', 1, 1e9), p = point(), t = K.observe({ confidence: c, epochNs: BigInt(ms) * 1000000n, seq });
            const sent = flags.old ? K.downgrade(t.word) : t.word, got = flags.bad ? sent ^ (1n << 20n) : sent, u = K.unpack('EINSTEIN2', got), verdict = K.admit(got, { step: t.step, point: p });
            $('tr-strip').innerHTML = RULER + strip(flags.old ? 'EINSTEIN1' : 'EINSTEIN2', { word: got, big: true });
            $('tr1').innerHTML = `${k('tick')} ${num(t.tick)} &nbsp; ${k('step')} ${num(t.tick)} mod 8 = ${t.step} &nbsp; ${k('slot')} ${seq} mod 12 = ${t.slot} &nbsp; ${k('core')} ${K.hex(t.core, 8)}<br>${show(sent, flags.old)}`;
            $('tr2').innerHTML = `${k('bytes')} ${bytesOf(got)}${flags.bad ? ` &nbsp; ${bad('bit 20 was flipped on the way')}` : ''}`;
            const tile = verdict === 'admitted' ? good('tile accepted') : bad(verdict);
            $('tr3').innerHTML = flags.bad ? `${bad('dev_mac_invalid')}: the signature no longer matches the message.<br>${k('the tile checks alone would say')} ${tile}`
                : flags.old ? `${bad('protocol_incompatible')}: the message names SHDCCP-EINSTEIN-1.<br>${k('the tile checks alone would say')} ${tile}` : `${tile} &nbsp; ${k('Form')} ${u.form} = 3 &nbsp; ${k('tile step')} ${u.step} = ${k('message step')} ${t.step}`;
            $('tr4').innerHTML = `${k('point')} (${p.join(', ')}) &nbsp; ${k('screen')} (${p[0]}, ${p[1]}) &nbsp; ${k('cube')} (${K.voxel(p).join(', ')})`;
            const hi = Number(got >> 32n), lo = Number(got & K.M32);
            $('tr5').innerHTML = `${k('hi')} ${K.hex(hi, 8)} &nbsp; ${k('lo')} ${K.hex(lo, 8)} &nbsp; ${k('hi >> 28')} = ${hi >>> 28} → ${hi >>> 28 === 3 ? 'float jobs' : bad(`Form ${hi >>> 28}, the wrong queue`)}`;
            const halo = Number((got >> 52n) & 255n), want = t.step << 5;
            $('tr6').innerHTML = `${k('payload as a float')} ${K.f32of(u.core)} &nbsp; ${k('halo')} ${halo}, expected ${want}: ${halo === want ? good('match') : bad('dropped')}`;
            const env = K.envelope(flags.old ? 8 : 9, [sent]), kept = [env[0], got, env[2]], x = kept.reduce((a, b) => a ^ b);
            $('tr7').innerHTML = `${k('H')} ${show(env[0])}<br>${k('B')} ${show(got, flags.old)}<br>${k('T')} <span class="word">${K.hex(env[2])}</span><br>${k('H ⊕ B ⊕ T')} ${x === 0n ? good('0, intact') : bad(K.hex(x) + ', damaged')}${flags.old ? ` &nbsp; ${k('Kind 8, so a reader knows to convert it')}` : ''}`;
            const ring = w => Array.from({ length: 12 }, (_, i) => (i === t.slot ? w : K.pack('EINSTEIN2', { form: 3, step: t.step, slot: i, core: K.f32bits(c) })));
            const r0 = rootOf(ring(t.word)), r1 = rootOf(ring(got));
            $('tr8').innerHTML = r1 === null ? 'orbital_core.js did not load, so the hash is not shown.' : `${k('root')} ${r1}${r0 === r1 ? '' : `<br>${k('expected')} ${r0} ${bad('they differ')}`}`;
            repos(t.word, p);
        } catch (e) { $('tr-strip').innerHTML = ''; TR.forEach((id, i) => { $(id).innerHTML = i ? '–' : bad(esc(e.message)); }); }
    }
    for (const [id, f] of [['tr-bad', 'bad'], ['tr-old', 'old']]) $(id).addEventListener('click', () => { flags[f] = !flags[f]; $(id).classList.toggle('on', flags[f]); $(id).setAttribute('aria-pressed', flags[f]); trace(); });

    // ---- 7. the repositories, on the traced tile and point
    function repos(w, p) {
        const u = K.unpack('EINSTEIN2', w), env = K.envelope(9, [w]), tri = [p, [4, 6, 3], [7, 2, 5]], tq = K.tripleQuad(...tri), two = K.pack('EINSTEIN2', { form: 3, slot: 2, core: K.f32bits(0.5) });
        $('c-shdccp').innerHTML = `${k('the traced tile')} ${show(w)}<br>${k('in an envelope')} ${env.map(x => K.hex(x)).join(' ')}<br>${k('RFC 01 reads')} Form ${u.form}, halo ${K.unpack('RFC01', w).halo}, 52 payload bits`;
        $('c-core').innerHTML = `${k('pack')} ${show(w)}<br>${k('Triple Quad of')} ${tri.map(q => `(${q.join(', ')})`).join(' ')}<br>${k('Q')} ${tq.a}, ${tq.b}, ${tq.c} &nbsp; ${k('16·area²')} ${num(tq.area16)} ${tq.area16 ? '' : good('on one line')}`;
        $('c-polyshard').innerHTML = `${k('traced')} step ${u.step}, slot ${u.slot}, core ${K.hex(u.core, 8)} = ${K.f32of(u.core)}<br>${show(w)}`;
        const R = [[0, -1, 0], [1, 0, 0], [0, 0, 1]], t = [10, 0, 0], world = R.map((r, i) => r.reduce((s, x, j) => s + x * p[j], 0) + t[i]);
        $('c-orchestrator').innerHTML = `${k('point')} (${p.join(', ')}) ${k('turned 90° about z, moved by')} (10, 0, 0) ${k('=')} (${world.join(', ')})<br>${k('distances kept')} |p|² = ${K.quadrance(p, [0, 0, 0])} = ${K.quadrance(world, t)} ${good('exact')}`;
        $('c-manifold').innerHTML = `${k('point')} (${p.join(', ')}) → ${k('screen')} (${p[0]}, ${p[1]}), ${k('cube')} (${K.voxel(p).join(', ')})`;
        $('c-fractal').innerHTML = `${k('form')} ${K.hex(w >> 32n, 8)} &gt;&gt; 28 = ${u.form}<br>${k('fold of two tiles')} ${K.hex(w)} ⊕ ${K.hex(two)} = <span class="word">${K.hex(w ^ two)}</span><br>${k('Form of the fold')} ${Number((w ^ two) >> 60n)}: two equal Forms cancel, so a job must keep the Form apart from the fold`;
        const a = [1, -1, 1, 1], b = K.qmul(a, a);
        $('c-labs').innerHTML = `${k('halo')} (tile &gt;&gt; 52) &amp; 255 = ${K.bits(w, 59, 52)}<br>${k('Form 1')} 2q = (1, −1, 1, 1) → ${K.hex(K.hurwitzCore(a), 8)}, ${k('squared')} (${b.join(', ')}), ${k('norm')} ${K.qnorm(b)}<br>${k('Form 2')} 123,456,789 → ${K.residues(123456789).join(', ')} → ${num(K.garner(K.residues(123456789)).x)}` +
            (O ? `<br>${k('12-layer root')} ${rootOf(Array.from({ length: 12 }, (_, i) => K.pack('EINSTEIN2', { form: 3, step: u.step, slot: i, core: u.core })))}` : '');
        $('c-loom').innerHTML = ['EINSTEIN2', 'BLACKWELL', 'VERSE', 'CARRIER'].map((id, i) => { const x = [w, 0x9841D88D8B003CEAn, K.verse(43, 3, 16).word, env[0]][i]; return `${show(x)} → ${k('bucket')} ${K.hex(x)[0]} &nbsp; ${k(esc(K.LAYOUTS[id].name))}`; }).join('<br>');
        if (O) {
            const tile = O.packTile({ step: 2, wheel: O.wheelSector(7), struct: 0, gate: 24, mux: O.muxIndex(2, 7, 0), form: 3, slot: 0, scale: 0, core: K.f32bits(0.1) });
            const leaf = s => O.toHex(O.sha256(O.concatBytes(O.wordBytes(tile), O.utf8(s))));
            $('c-ebay').innerHTML = `${k('orbital_core.js')} ${show(tile)} step 2, wheel ${WHEEL[O.decodeTile(tile).wheel]}, core 0.1<br>${k('leaf with exact 1/10')} ${leaf('1/10')}<br>${k('leaf with a tiny change')} ${leaf('10000000001/100000000000')}<br>The tile is the same both times. The leaves are not.`;
        } else $('c-ebay').textContent = 'orbital_core.js did not load.';
    }
    on(['tr-c', 'tr-t', 'tr-s', 'tr-p'], trace);

    $('lt-ex').innerHTML = [['A core field', 0, 16], ['The whole gate', 44, 8], ['The old gate place', 48, 8], ['A 59-bit word address', 0, 59]].map(([n, l, w]) => `<button class="chip" type="button" data-l="${l}" data-w="${w}">${n}</button>`).join(' ');
    const lint = () => guard($('c-registry'), () => {
        const l = whole('lt-l', 0, 63), w = whole('lt-w', 1, 64), r = K.lint([[l, w]]);
        const hit = K.LINT.filter(([n, a, z]) => a <= l + w - 1 && z >= l).map(([n]) => n);
        $('c-registry').innerHTML = `${k('bits')} ${l + w - 1}–${l} &nbsp; ${k('touches')} ${hit.join(', ')}<br>${r === 'candidate_structurally_valid_only' ? good(r) : bad(r)}`;
    });
    $('lt-ex').addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b) { $('lt-l').value = b.dataset.l; $('lt-w').value = b.dataset.w; lint(); } });
    on(['lt-l', 'lt-w'], lint);
    on(['fl-s', 'fl-t'], () => guard($('c-biochain'), () => {
        const n = whole('fl-s', 1, K.CRT_M - 1), w = K.founder(n, +$('fl-t').value), g = K.garner(K.crtOf(Number(w & K.M32))), b = 0x9841D88D8B003CEAn;
        $('c-biochain').innerHTML = `${k('link tile')} ${show(w)}<br>${k('remainders')} ${K.residues(n).join(', ')} → ${k('serial')} ${num(g.x)}<br>${k('biochain word')} ${show(b)} ${k('ones')} ${K.popcount(b)} ${good('even')}<br>${k('one bit flipped')} ${show(b ^ 1n)} ${k('ones')} ${K.popcount(b ^ 1n)} ${bad('odd, caught')}`;
    }));
    {
        const u = K.unpack('BLACKWELL', 0x9841D88D8B003CEAn), q = [0.5, -0.5, 0.5, 0.5], c = K.codex(q, { form: 2, scaler: 1.5, freq: 3 });
        $('c-owl').innerHTML = `${k('crystal of the bytes 0 to 59')} ${show(0x9841D88D8B003CEAn)}<br>${k('Form')} ${u.form} &nbsp; ${k('length')} ${u.payload16} bytes &nbsp; ${k('checksum')} 8·${u.freq} + ${u.amp} = ${8 * u.freq + u.amp} = (0 + 1 + … + 59) mod 256<br>${k('codex packet of')} (½, −½, ½, ½) ${show(c)}`;
    }
})();
