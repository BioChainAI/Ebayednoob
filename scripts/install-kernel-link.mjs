// Adds one small link to the Kernel Layout page (Pages/Kernel Layout/) on the pages that have no site bar.
// Pages with the bar (scripts/install-page-chrome.mjs) get the link from their menus instead.
//
//   node scripts/install-kernel-link.mjs            install into every listed page
//   node scripts/install-kernel-link.mjs --check    exit 1 if a listed page is missing it or is out of date
//
// scripts/kernel-link-targets.json is { "flow": [ file, ... ], "fixed": { file: position, ... } }:
//   "flow"   pages that scroll: the link is the last line of the page.
//   "fixed"  full-screen pages: the link floats at the named edge or corner, where the page has free space.
// The block has its own markers, so running this again replaces it. It uses inline styles because these pages share no
// stylesheet.
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TARGET = "Pages/Kernel Layout/index.html";
const BLOCK_RE = /[ \t]*<!-- kernel-link:start -->[\s\S]*?<!-- kernel-link:end -->[ \t]*\r?\n?/g;
const PILL = "display:inline-block;padding:3px 10px;border:1px solid #475569;border-radius:999px;background:#0f172a;color:#fde68a;font:12px/1.4 system-ui,sans-serif;text-decoration:none;white-space:nowrap";
const EDGE = {
    "bottom-left": "bottom:8px;left:8px",
    "bottom-right": "bottom:8px;right:8px",
    "bottom": "bottom:8px;left:50%;transform:translateX(-50%)",
    "top-left": "top:8px;left:8px",
    "top-right": "top:8px;right:8px",
    "top": "top:8px;left:50%;transform:translateX(-50%)",
    "left": "left:8px;top:50%;transform:translateY(-50%)",
    "right": "right:8px;top:50%;transform:translateY(-50%)"
};

const relHref = (from) => path.relative(path.dirname(path.resolve(ROOT, from)), path.resolve(ROOT, TARGET)).split(path.sep).map(encodeURIComponent).join("/");

function block(file, position) {
    if (position && !EDGE[position]) throw new Error(`${file}: unknown position "${position}"`);
    const place = position ? `position:fixed;z-index:40;${EDGE[position]}` : "position:relative;padding:20px 12px;text-align:center";
    return `<!-- kernel-link:start -->\n<div style="${place}"><a href="${relHref(file)}" style="${PILL}" title="How the 64-bit SHD-CCP word is laid out in every repository">Kernel layout</a></div>\n<!-- kernel-link:end -->\n`;
}

const check = process.argv.includes("--check");
const { flow, fixed } = JSON.parse(await readFile(path.join(ROOT, "scripts/kernel-link-targets.json"), "utf8"));
let stale = 0;
for (const [file, position] of [...flow.map((f) => [f, null]), ...Object.entries(fixed)]) {
    const full = path.join(ROOT, file);
    const html = await readFile(full, "utf8");
    const eol = html.includes("\r\n") ? "\r\n" : "\n";
    const clean = html.replace(BLOCK_RE, "");
    const text = block(file, position).replace(/\n/g, eol);
    let at = -1;
    for (const m of clean.matchAll(/<\/body>/gi)) at = m.index;
    const next = at === -1 ? clean.replace(/\s*$/, eol) + text : clean.slice(0, at) + text + clean.slice(at);
    if (next === html) continue;
    if (check) {
        stale++;
        console.log(`missing   ${file}`);
    } else {
        await writeFile(full, next);
        console.log(`installed ${file}`);
    }
}
console.log(`${flow.length + Object.keys(fixed).length} pages, ${stale} missing the link`);
if (stale) process.exit(1);
