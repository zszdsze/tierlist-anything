#!/usr/bin/env node
// Check that the HTML page of a tier list works in a real browser (headless Chrome, Edge, Brave or Chromium):
// the page script finishes, a tile dragged from the last tier to the front of the first one moves there, the link
// gets the new order, a click opens the reason, and opening that link shows the same order.
//   node scripts/check-page.mjs examples/claude-code.tier
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { compile, renderHTML } from '../skills/tierlist/scripts/tierlist-core.mjs';
import { findBrowser } from '../skills/tierlist/scripts/png.mjs';

const file = process.argv[2];
if (!file) { console.error('usage: node scripts/check-page.mjs <file.tier>'); process.exit(2); }
const browser = findBrowser();
if (!browser) { console.error('no Chrome, Edge, Brave or Chromium found'); process.exit(2); }

const src = fs.readFileSync(file, 'utf8');
const res = compile(src);
if (!res.ok) { console.error(`${file} does not compile`); process.exit(1); }
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tierlist-page-'));
const page = path.join(dir, 'page.html');
fs.writeFileSync(page, renderHTML(res.scene, res.svg, src));
const pageUrl = pathToFileURL(page).href;

// the harness drives the page in an iframe and writes what it saw as JSON
fs.writeFileSync(path.join(dir, 'harness.html'), `<!doctype html><meta charset="utf-8"><body>
<iframe id="f" src="${pageUrl}" style="width:1400px;height:1000px"></iframe><pre id="out"></pre>
<script>
const out = {}, f = document.getElementById('f');
const done = () => { document.getElementById('out').textContent = JSON.stringify(out); document.title = 'done'; };
const order = (d, t) => [...d.querySelectorAll('svg .it[data-t="' + t + '"]')].sort((a, b) => a.dataset.k - b.dataset.k).map((g) => g.querySelector('title').textContent);
f.onload = () => setTimeout(() => {
  try {
    const w = f.contentWindow, d = f.contentDocument;
    out.ready = d.documentElement.dataset.ready === '1';
    out.list = !!d.querySelector('section.list');
    const svg = d.querySelector('svg');
    const tiers = [...svg.querySelectorAll('.tier')].map((g) => Number(g.dataset.t));
    const from = tiers.filter((t) => svg.querySelector('.it[data-t="' + t + '"]')).pop();
    const tiles = [...svg.querySelectorAll('.it[data-t="' + from + '"]')].sort((a, b) => a.dataset.k - b.dataset.k);
    const tile = tiles[tiles.length - 1], name = tile.querySelector('title').textContent;
    const first = svg.querySelector('.it[data-t="0"][data-k="0"]');
    const a = tile.getBoundingClientRect(), b = first.getBoundingClientRect();
    const ev = (type, x, y, target) => target.dispatchEvent(new w.PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 1, button: 0, isPrimary: true }));
    ev('pointerdown', a.x + 12, a.y + 12, tile.querySelector('rect'));
    ev('pointermove', a.x + 30, a.y + 4, svg);
    ev('pointermove', b.x + 4, b.y + b.height / 2, svg);
    ev('pointerup', b.x + 4, b.y + b.height / 2, svg);
    out.dragged = order(d, 0)[0] === name;
    out.hash = w.location.hash;
    out.moved = d.getElementById('moved').textContent;
    const svg2 = d.querySelector('svg'), g = svg2.querySelector('.it[data-t="0"][data-k="0"]'), r = g.getBoundingClientRect();
    ev('pointerdown', r.x + 10, r.y + 10, g.querySelector('rect'));
    ev('pointerup', r.x + 10, r.y + 10, svg2);
    out.panel = d.getElementById('panel').classList.contains('open') && !d.getElementById('was').hidden;
    const g2 = document.createElement('iframe');
    g2.style.cssText = 'width:1400px;height:1000px';
    g2.onload = () => setTimeout(() => { out.shared = order(g2.contentDocument, 0)[0] === name; done(); }, 300);
    g2.src = '${pageUrl}' + out.hash;
    document.body.append(g2);
  } catch (e) { out.error = String(e.stack || e); done(); }
}, 300);
</script>`);

const args = ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--allow-file-access-from-files',
  `--user-data-dir=${path.join(dir, 'profile')}`, '--virtual-time-budget=10000', '--dump-dom', pathToFileURL(path.join(dir, 'harness.html')).href];
if (process.env.CI || (typeof process.getuid === 'function' && process.getuid() === 0)) args.unshift('--no-sandbox');
const r = spawnSync(browser, args, { encoding: 'utf8', timeout: 120_000 });
fs.rmSync(dir, { recursive: true, force: true });
const m = /<pre id="out">([\s\S]*?)<\/pre>/.exec(r.stdout || '');
let out = null;
try { out = JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')); } catch { /* reported below */ }
if (!out) { console.error(`the browser gave no result\n${(r.stderr || '').split('\n').slice(-5).join('\n')}`); process.exit(1); }
const checks = [
  ['the page script finished', out.ready],
  ['the reasons are listed under the picture', out.list],
  ['a dragged tile moved to the front of the first tier', out.dragged],
  ['the link carries the new order', /^#r=[0-9a-z.-]+$/.test(out.hash || '')],
  ['the page says what moved', !!out.moved],
  ['a click opens the reason, with the original tier', out.panel],
  ['the shared link shows the same order', out.shared],
];
for (const [what, ok] of checks) console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`);
if (out.error) console.error(out.error);
if (checks.some(([, ok]) => !ok) || out.error) process.exit(1);
