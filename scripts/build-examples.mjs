#!/usr/bin/env node
// Render every examples/*.tier to SVG, and (when a browser is available) the images the READMEs show.
//   node scripts/build-examples.mjs          render everything
//   node scripts/build-examples.mjs --check  only lint; exit 1 on any error or warning (used in CI)
// The images are lossless WebP: the same pixels as the PNG export, at about a third of the size, so the
// repository stays small enough to clone quickly when the plugin is installed over a slow connection.
// The smallest files come from Pillow (python3 -m pip install pillow); without it the browser encodes them.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { compile } from '../skills/tierlist/scripts/tierlist-core.mjs';
import { findBrowser, svgToPng } from '../skills/tierlist/scripts/png.mjs';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dir = path.join(root, 'examples');
const checkOnly = process.argv.includes('--check');
// these also get <name>-explained.webp: every reason printed under the list
const EXPLAINED = new Set(['claude-code.tier', 'xiyouji.tier']);
const browser = checkOnly ? null : findBrowser();
let failed = 0;

// Re-encode a PNG as lossless WebP: with Pillow at its most thorough setting when it is installed, otherwise in the
// browser (a canvas at quality 1 encodes losslessly, but the files are about twice as large).
const PILLOW = 'import sys\nfrom PIL import Image\nImage.open(sys.argv[1]).save(sys.argv[2], "WEBP", lossless=True, quality=100, method=6)';
let encoder = null;
function toWebp(png, out) {
  if (encoder !== 'browser') {
    const py = spawnSync(process.platform === 'win32' ? 'python' : 'python3', ['-c', PILLOW, png, out], { encoding: 'utf8', timeout: 600_000 });
    if (py.status === 0 && fs.existsSync(out)) { encoder = 'pillow'; return; }
    if (encoder === null) console.log('(Pillow not found: the browser encodes the WebP images, which makes them about twice as large)');
    encoder = 'browser';
  }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tierlist-webp-'));
  const page = path.join(tmp, 'page.html');
  fs.writeFileSync(page, `<!doctype html><meta charset="utf-8"><body><script>
const img = new Image();
img.onload = () => {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth; c.height = img.naturalHeight;
  c.getContext('2d').drawImage(img, 0, 0);
  const pre = document.createElement('pre'); pre.id = 'out'; pre.textContent = c.toDataURL('image/webp', 1);
  document.body.append(pre);
};
img.src = 'data:image/png;base64,${fs.readFileSync(png).toString('base64')}';
</script>`);
  const r = spawnSync(browser, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-extensions',
    `--user-data-dir=${path.join(tmp, 'profile')}`, '--virtual-time-budget=20000', '--dump-dom', pathToFileURL(page).href],
  { encoding: 'utf8', maxBuffer: 512 * 1024 * 1024, timeout: 180_000 });
  fs.rmSync(tmp, { recursive: true, force: true });
  const m = /<pre id="out">data:image\/webp;base64,([A-Za-z0-9+/=]+)<\/pre>/.exec(r.stdout || '');
  if (!m) throw new Error(`the browser could not encode ${path.basename(out)}`);
  fs.writeFileSync(out, Buffer.from(m[1], 'base64'));
}

// SVG → PNG in a temporary folder → lossless WebP at out
function raster(svg, width, height, out, scale = 2) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tierlist-png-'));
  const png = path.join(tmp, 'image.png');
  try {
    svgToPng(svg, width, height, png, scale);
    toWebp(png, out);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.tier')).sort()) {
  const src = fs.readFileSync(path.join(dir, f), 'utf8');
  const res = compile(src);
  const bad = res.diagnostics.filter((d) => d.level !== 'info');
  for (const d of bad) console.error(`${f}:${d.line ?? ''} ${d.level} ${d.message}`);
  if (bad.length) { failed++; continue; }
  if (checkOnly) { console.log(`ok   ${f}`); continue; }
  const name = f.replace(/\.tier$/, '');
  const base = path.join(dir, name);
  fs.writeFileSync(`${base}.svg`, res.svg);
  if (!browser) { console.log(`built ${f} → ${name}.svg (no browser found, so no images)`); continue; }
  raster(res.svg, res.scene.W, res.scene.H, `${base}.webp`);
  console.log(`built ${f} → ${name}.svg + .webp (${res.scene.W}×${res.scene.H})`);
  if (EXPLAINED.has(f)) {
    const ex = compile(src, { explain: true });
    raster(ex.svg, ex.scene.W, ex.scene.H, `${base}-explained.webp`);
    console.log(`      ${f} → ${name}-explained.webp (${ex.scene.W}×${ex.scene.H})`);
  }
}
if (failed) { console.error(`${failed} example(s) have problems`); process.exit(1); }
