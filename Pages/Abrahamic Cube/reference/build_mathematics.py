"""Build mathematics.html from reference/mathematical_architecture.md and the check callouts below.

    python3 -B "Pages/Abrahamic Cube/reference/build_mathematics.py"
    node scripts/install-page-chrome.mjs        (puts the site bar back on the rebuilt page)

The document's text is used unchanged. The converter handles the Markdown it uses: ##/### headings, paragraphs,
nested - and 1. lists, pipe tables, $$ display math, $ inline math (left for KaTeX auto-render), **bold**, *italic*,
`code`, ---. The callouts (C) cite the ledger ids of tests/verify.cjs.
"""
import html
import os
import re

MATH = re.compile(r'\$\$.+?\$\$|\$[^$\n]+?\$')


def inline(text):
    keep = []

    def stash(m):
        keep.append(html.escape(m.group(0), quote=False))
        return f'\x00{len(keep) - 1}\x00'
    t = MATH.sub(stash, text)
    t = html.escape(t, quote=False)
    t = re.sub(r'`([^`]+)`', r'<code>\1</code>', t)
    t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)
    t = re.sub(r'\[([^\]\n]+)\]\(([\w./%#-]+\.html[\w#-]*)\)', r'<a href="\2">\1</a>', t)
    t = re.sub(r'(?<![*\w])\*(?!\s)(.+?)(?<!\s)\*(?![*\w])', r'<i>\1</i>', t)
    t = t.replace('—', '&mdash;').replace('–', '&ndash;')
    return re.sub(r'\x00(\d+)\x00', lambda m: keep[int(m.group(1))], t)


LIST = re.compile(r'^([-*]|\d+\.)\s+')


def indent_of(s):
    return len(s) - len(s.lstrip(' '))


def table(rows):
    cells = [[c.strip() for c in r.strip().strip('|').split('|')] for r in rows]
    head, body = cells[0], cells[2:]
    aligns = []
    for c in cells[1]:
        aligns.append('center' if c.startswith(':') and c.endswith(':') else ('right' if c.endswith(':') else ''))
    out = ['<div class="table-wrap"><table>', '<thead><tr>' + ''.join(f'<th>{inline(h)}</th>' for h in head) + '</tr></thead>', '<tbody>']
    for r in body:
        out.append('<tr>' + ''.join(f'<td{" style=\"text-align:" + aligns[i] + "\"" if aligns[i] else ""}>{inline(c)}</td>' for i, c in enumerate(r)) + '</tr>')
    out.append('</tbody></table></div>')
    return '\n'.join(out)


def blocks(lines):
    out, i, n = [], 0, len(lines)
    while i < n:
        line = lines[i]
        s = line.strip()
        if not s or s == '---':
            i += 1
            continue
        if s.startswith('|'):
            j = i
            while j < n and lines[j].strip().startswith('|'):
                j += 1
            out.append(table(lines[i:j]))
            i = j
            continue
        if s.startswith('$$'):
            out.append(f'<div class="math-display">{html.escape(s, quote=False)}</div>')
            i += 1
            continue
        m = LIST.match(s)
        if m and indent_of(line) == 0:
            ordered = m.group(1)[0].isdigit()
            items = []
            while i < n:
                line = lines[i]
                m = LIST.match(line)
                if not (m and indent_of(line) == 0):
                    break
                width = len(m.group(0))
                body = [line[width:]]
                i += 1
                while i < n and (not lines[i].strip() or indent_of(lines[i]) >= 2):
                    if not lines[i].strip() and (i + 1 >= n or (indent_of(lines[i + 1]) < 2 and lines[i + 1].strip())):
                        break
                    body.append(lines[i][min(width, indent_of(lines[i])):] if lines[i].strip() else '')
                    i += 1
                inner = blocks(body)
                if inner.count('<p>') == 1 and inner.startswith('<p>') and inner.endswith('</p>'):
                    inner = inner[3:-4]
                items.append(f'<li>{inner}</li>')
                while i < n and not lines[i].strip():
                    nxt = i + 1
                    if nxt < n and LIST.match(lines[nxt]) and indent_of(lines[nxt]) == 0:
                        i = nxt
                    else:
                        break
            tag = 'ol' if ordered else 'ul'
            out.append(f'<{tag}>' + '\n'.join(items) + f'</{tag}>')
            continue
        para = []
        while i < n and lines[i].strip() and not lines[i].strip().startswith(('|', '$$', '#')) and not (LIST.match(lines[i].strip()) and para):
            para.append(lines[i].strip())
            i += 1
        out.append(f'<p>{inline(" ".join(para))}</p>')
    return '\n'.join(out)


def render(md, callouts):
    """Split on headings; return (title, intro html, [(num, id, title, html)])."""
    lines = md.split('\n')
    title, intro, chapters = '', [], []
    cur, sub = None, None
    buf = []

    def flush():
        nonlocal buf
        body = blocks(buf)
        buf = []
        return body
    pieces = []
    for line in lines:
        if line.startswith('# '):
            title = line[2:].strip()
            continue
        if line.startswith('## ') or line.startswith('### '):
            pieces.append((cur, sub, flush()))
            if line.startswith('## '):
                cur, sub = line[3:].strip(), None
            else:
                sub = line[4:].strip()
            continue
        buf.append(line)
    pieces.append((cur, sub, flush()))
    for cur, sub, body in pieces:
        if cur is None:
            intro.append(body)
            continue
        num = cur.split('.')[0]
        if not chapters or chapters[-1][0] != num:
            chapters.append([num, f's{num}', cur.split('.', 1)[1].strip(), []])
        key = sub.split(' ')[0] if sub else num
        if sub:
            chapters[-1][3].append(f'<h3 id="s{key.replace(".", "-")}">{inline(sub)}</h3>')
        chapters[-1][3].append(body)
        if key in callouts:
            chapters[-1][3].append(callouts[key])
    return title, '\n'.join(intro), chapters


ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
md = open(os.path.join(ROOT, 'reference', 'mathematical_architecture.md')).read()


def checked(ids, text):
    return (f'<div class="callout note"><span class="label">Checked &middot; {ids.replace(",", ", ")}</span><p>{text}</p>'
            f'<div data-ac-ledger-ids="{ids}"></div></div>')


def correction(text, label='Correction'):
    return f'<div class="callout limit"><span class="label">{label}</span><p>{text}</p></div>'


def deep(label, text):
    return f'<div class="callout deep"><span class="label">{label}</span><p>{text}</p></div>'


C = {
    '1.1': checked('A4,A5', 'Both forms, computed projectively in exact integers. Coaxial: $i\\,(1-i)\\,i\\,(1+i) = -2$, which is $-1$ after dividing by the norm. Non-abelian: $i(1+k)\\,i(1+k) = (-1+k)(1+k) = -2$, again $-1$. Two passes give $+4$, which is $+1$.'),
    '1.2': checked('A1,A2,A3', 'The eight reduced states and the spread column are exact. The split $(1+i)^k = 2^{\\lfloor k/2\\rfloor}\\, i^{\\lfloor k/2\\rfloor} (1+i)^{k \\bmod 2}$ is what the analysis builds on: a phase that returns every 8 steps beside a scale that never does.')
    + correction('&ldquo;Zero-Point Paper, Proposition 8.2&rdquo; is not in the copy of the Zero-Point paper in the repository (Geometric-Labs <code>circuit-seth-get-lab/sources</code>). The Tri-Engine page also cites a Prop 8.2 on spreads, so a later revision probably has it. The spread needs no citation here: $s = b^2/(a^2+b^2)$ of the reduced state is rational by construction. The &ldquo;Role in cycle&rdquo; labels for $k = 1, 3, 5, 7$ are names, not results.', 'Citation'),
    '2.1': checked('A9,A10,A11', 'Run on 720 random exact rational unit quaternions: the blocks telescope, the inverse layer cancels ($Q^{(10)} Q^{(12)} = 1$) and the open holonomy is the endpoint check. Under the cyclic convention $H = 1$ even for a chain that does not return, which is Proposition 3.13&rsquo;s warning.'),
    '2.2': checked('A2', 'The spread is 1 at exactly $k = 2$ and $k = 6$. The <a href="../Engram%20Minds%20Eye/index.html">Engram Mind&rsquo;s Eye</a> schedule already places every onload at $k = 2$ and every offload at $k = 6$.'),
    '2.3': checked('A12,A13', 'One erasure out of four is rebuilt exactly, and $24^3 = 13{,}824$ three-step unit chains collapse onto 24 products, 576 chains each. The analysis (&sect;4) turns this limit around: on the norm-7 tree a product does keep its whole path (B8), at about twice the bits of the path itself (B14).'),
    '2.4': correction('Right: Definition 3.12 is in the Zero-Point paper. The Fifteen Lemmas use &ldquo;zero point&rdquo; differently, for the origin anchor $O$ of Lemma 8. The analysis adds a third reading that fits both: the base vertex of the product of two trees, whose symmetry is the cube&rsquo;s rotation group (B10).', 'Attribution'),
    '3.1': checked('A6', 'The involution has no fixed point and pairs (1,6), (2,5), (3,4), (7,8). On the cube the partner of a sector is its antipode, which is its quaternion inverse (B5).')
    + correction('The rings match the pump&rsquo;s <i>label</i> $(+1,-1,+1)$, not its algebra. In the pump those signs are per-stage exponents $\\sigma_r$. The absolute orientations of the three layers are $(+,-,-)$, because $Q^{(8)} = Q^{(10)} = (Q^{(12)})^{-1}$ (Lemma 12; A10). Read the rings as a picture of alternating stages, not of the three products.'),
    '3.2': checked('A7,A8', 'Each of the twelve pieces moves by a rigid motion with a multiple of 90&deg;, and on a 480-cell sample grid they cover $D_2$ exactly once, area 8.'),
    '3.3': checked('A9', 'The block sizes are exact.') + correction('$24$ parity triangles against $|2T| = 24$, and $64 + 8 = 72$ against $12 \\times 6$, are count matches. The Fifteen Lemmas tag $72 = 12 \\times 6$ as [CORRESPONDENCE] too. Nothing yet forces either identification.', 'Tag'),
    '4.1': checked('A22,B10', 'The cross-ratio is exactly $-1$ and the conjugate is $\\lambda/12$. All 24 rotations of $O$ preserve both of the cube&rsquo;s generator sets (B10), which is the fact the analysis uses.'),
    '4.2': checked('A14,A15,B12,X2', 'The tier table matches the site&rsquo;s <code>orbital_core.js</code> (X2). The axis of $h = (1 - i + j + k)/2$ is $(-1,1,1)/\\sqrt3$ and its angle is $2 \\cdot 60^\\circ = 120^\\circ$. With inversion, $h$ acts simply transitively on the six norm-5 generators, which gives the six channels an exact home (B12).'),
    '4.3': checked('B5', 'Only $\\Delta_0$ has its vertices in $\\{\\pm1\\}^3$. $\\Delta_0 \\cup -\\Delta_0$ are the eight sectors: Light sectors 1, 3, 5, 7 on $\\Delta_0$ and Void sectors on $-\\Delta_0$. The 40&deg; tetrahedra $\\Delta_1, \\Delta_2$ share the apex $x_*$ but none of the other vertices.')
    + correction('The sources write the nine-phase wheel as $\\mathbb{Z}/9$; $\\mu_9$ is the same group written multiplicatively.', 'Notation'),
    '4.4': checked('A20,A21', 'Exact in $\\mathbb{Q}(\\sqrt5)$: $a^2 = \\varphi^{-3} = \\sqrt5 - 2$, the dihedral angle has cosine $(\\sqrt5-1)/4$ (72&deg;), and the boosts have $\\cosh\\vartheta = \\sinh^2\\vartheta = \\varphi$. $G$ sends every rational point of the ball exactly onto the hyperboloid.')
    + deep('Two charts', 'The Ghost map $G$ is the Poincar&eacute;-ball chart, while $[-a,a]^3$ and $r_{\\text{in}} = \\operatorname{artanh} a$ are in the Klein chart. The same point has $p = k/(1 + \\sqrt{1 - \\lVert k\\rVert^2})$. Feeding the Klein face centre $a\\,e_k$ straight into $G$ gives $(\\varphi, \\sqrt\\varphi\\, e_k)$, which is the <i>neighbour</i> cell&rsquo;s centre at distance $\\vartheta$, not the face at $\\vartheta/2$ (A21). Mixing the charts therefore lands one cell over. The engine&rsquo;s ghost boxes are drawn schematically and are not affected.'),
    '5.1': checked('A16,A17,B4', 'Legendre&rsquo;s obstruction is the root of the bridge in the analysis: since 7 is not a sum of three squares, every integer quaternion of norm 7 has a nonzero real part, and after normalising they are exactly $2 \\pm i \\pm j \\pm k$, the cube&rsquo;s vertices (B4).')
    + correction('Proposition 7.7 (scalar key at the ideal boundary) is in the Fokker&ndash;Planck paper, not the Zero-Point paper. Theorem 4.2 (Legendre) is the Fokker&ndash;Planck paper&rsquo;s, as written.', 'Citation'),
    '5.2': checked('A18,A19', 'For $m = 2, 4, 8, 16$ the norms are $7, 47, 2207, 4870847$, all $\\equiv 7 \\pmod 8$. The engine&rsquo;s badge listed 3 as well. $3 = 1^2+1^2+1^2$ is a sum of three squares, so the badge now reads 7, 47, 2207.'),
    '5.3': checked('A3,B14', 'This is the analysis&rsquo;s starting point (Zero-Point paper, Prop 4.4). Dividing out the scale gives the closed clock. Keeping it gives an unbounded register that costs one bit every two steps. The analysis replaces &ldquo;keep the scale&rdquo; with &ldquo;keep the path on a tree&rdquo;, at $\\log_2 7 \\approx 2.81$ bits per step (B14).'),
    '6.1': deep('Not checked here', 'The Triple-Quad identities belong to the Triple-Quad paper. The engine computes $\\widehat{\\mathcal{TQ}}$ in floating point. $\\widehat{\\mathcal{TQ}} = 0$ at equilibrium holds by inspection.'),
    '6.2': checked('A23', 'The identity holds exactly on 2,000 random integer triangles. On the thin triangle $u = (N, N+1)$, $v = (N-1, N)$ with $N = 10^6$ ($Q \\approx 2 \\times 10^{12}$), double precision returns exactly $0$ where the true value is $4$, as the document says.')
    + correction('The $30/8 = 3.75$ bias is Proposition 3.2 of the Fokker&ndash;Planck paper. Proposition 3.3 proves that $\\mathbb{Z}/30$ is the largest primorial wheel that fits 3 bits. Both are [PROVEN]. The engine&rsquo;s live tile is illustrative: it writes the step $k$ into bits 58&ndash;63, where the Fifteen Lemmas tile keeps the wheel class in 58&ndash;60. The engine now says so.'),
    '6.3': deep('Where the analysis moves a line', 'The six handshakes as the six orbital channels is listed as [HEURISTIC]. The analysis finds an exact candidate: the six order-4 Hurwitz units become, under $u \\mapsto 1 + 2u$, the six norm-5 generators, on which the channel group $C_3 \\times C_2$ acts simply transitively (B3, B12). That identification is now a theorem about the map. Whether it is the right reading of the channels is still a [CORRESPONDENCE].'),
}

title, intro, chapters = render(md, C)
inl = inline

toc = '\n'.join(f'            <li><a href="#{cid}">{num}. {inl(t)}</a></li>' for num, cid, t, _ in chapters)
toc_m = '\n'.join(f'                <li><a href="#{cid}">{inl(t)}</a></li>' for num, cid, t, _ in chapters)
chap_html = []
for num, cid, t, body in chapters:
    chap_html.append(f'''        <section class="chapter" id="{cid}">
            <div class="chapter-num">{int(num):02d}</div>
            <h2>{inl(t)}</h2>
{chr(10).join(body)}
        </section>''')

page = f'''<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>The Abrahamic Cube: the Mathematics - Ebayednoob</title>
    <meta name="description" content="The mathematical architecture of the Abrahamic Cube and Zero-Point Fractal Engine, with every checkable claim verified in exact arithmetic and the corrections marked.">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.css">
    <script defer src="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js"></script>
    <script defer src="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/contrib/auto-render.min.js"></script>
    <link rel="stylesheet" href="assets/ac.css">
    <script src="assets/ledger-data.js"></script>
    <script src="assets/ac-ledger.js"></script>
    <style>
        .math-display {{ overflow-x: auto; margin: 14px 0; }}
        .chapter h3 {{ scroll-margin-top: 16px; }}
        .chapter li > p {{ margin: 6px 0; }}
        .callout .table-wrap {{ margin-top: 10px; }}
    </style>
</head>
<body data-root="">
<header class="hero">
    <div class="eyebrow">BioChain AI &middot; The Abrahamic Cube &middot; Mathematics</div>
    <h1>The mathematics of the Abrahamic Cube</h1>
    <p class="lede">The architecture document for the engine, as supplied, with a check after each section. Boxes marked <b>Checked</b> recompute the section&rsquo;s claims in exact arithmetic with <code>tests/verify.cjs</code>. Boxes marked <b>Correction</b>, <b>Citation</b>, <b>Tag</b>, <b>Notation</b> or <b>Attribution</b> fix a number, a reference or a label. The rest are notes.</p>
    <div class="hero-actions">
        <a class="btn btn-ghost" href="index.html">&larr; Hub</a>
        <a class="btn btn-primary" href="engine.html">Open the engine</a>
        <a class="btn btn-ghost" href="analysis.html">The analysis</a>
        <a class="btn btn-ghost" href="#all-checks">All checks</a>
    </div>
    <div class="hero-stats">
        <span class="stat"><b data-ac-count>41/41</b> exact checks pass</span>
        <span class="stat"><b>23</b> of them on this document (A1&ndash;A23)</span>
        <span class="stat"><b>7</b> corrections marked</span>
    </div>
</header>

<div class="layout">
    <nav class="toc" aria-label="Contents">
        <div class="toc-title">Contents</div>
        <ol>
            <li><a href="#s0">0. Reading this page</a></li>
{toc}
            <li><a href="#all-checks">7. All checks</a></li>
        </ol>
    </nav>
    <main>
        <details class="toc-mobile">
            <summary>Contents</summary>
            <ol>
                <li><a href="#s0">Reading this page</a></li>
{toc_m}
                <li><a href="#all-checks">All checks</a></li>
            </ol>
        </details>

        <section class="chapter" id="s0">
            <div class="chapter-num">00</div>
            <h2>{inl(title)}</h2>
{intro}
            <div class="callout plain"><span class="label">About this page</span><p>The text of sections 1&ndash;6 is the document as supplied (<a href="reference/mathematical_architecture.md">reference/mathematical_architecture.md</a>), unchanged. &ldquo;You&rdquo; in it is the author of the cube. Each check box shows the ledger rows it cites, recomputed when the ledger was last written. The <a href="analysis.html">analysis</a> builds on sections 1.2, 4.2, 5.1 and 5.3.</p></div>
        </section>

{chr(10).join(chap_html)}

        <section class="chapter" id="all-checks">
            <div class="chapter-num">07</div>
            <h2>All checks on this document</h2>
            <p>Rerun with <code>node "Pages/Abrahamic Cube/tests/verify.cjs"</code>. The bridge checks B1&ndash;B16 and the cross-checks X1&ndash;X2 are on the <a href="analysis.html#ledger">analysis</a> page.</p>
            <div data-ac-ledger="A"></div>
        </section>
    </main>
</div>
<footer>The Abrahamic Cube &middot; <a href="index.html">hub</a> &middot; part of <a href="../../index.html">Ebayednoob</a></footer>
<script>
document.addEventListener('DOMContentLoaded', () => {{
    if (window.renderMathInElement) renderMathInElement(document.body, {{ delimiters: [{{ left: '$$', right: '$$', display: true }}, {{ left: '$', right: '$', display: false }}], throwOnError: false }});
}});
</script>
</body>
</html>
'''
open(os.path.join(ROOT, 'mathematics.html'), 'w').write(page)
print('wrote mathematics.html', len(page))
