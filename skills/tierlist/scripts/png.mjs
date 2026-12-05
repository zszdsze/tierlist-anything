// tierlist-anything · png.mjs
// Rasterise an SVG with a local headless Chrome, Edge, Brave or Chromium.
// No dependencies; used by the CLI and by scripts/build-examples.mjs.

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

function exists(p) { try { return fs.statSync(p).isFile(); } catch { return false; } }

export function findBrowser() {
  const c = [];
  for (const k of ['TIERLIST_CHROME', 'CHROME_PATH', 'PUPPETEER_EXECUTABLE_PATH']) if (process.env[k]) c.push(process.env[k]);
  if (process.platform === 'darwin') {
    for (const app of ['Google Chrome', 'Chromium', 'Microsoft Edge', 'Brave Browser', 'Google Chrome Canary', 'Vivaldi']) {
      for (const root of ['/Applications', path.join(os.homedir(), 'Applications')]) c.push(`${root}/${app}.app/Contents/MacOS/${app}`);
    }
  } else if (process.platform === 'win32') {
    const roots = [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean);
    for (const r of roots) {
      c.push(path.join(r, 'Google', 'Chrome', 'Application', 'chrome.exe'), path.join(r, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
        path.join(r, 'BraveSoftware', 'Brave-Browser', 'Application', 'brave.exe'), path.join(r, 'Chromium', 'Application', 'chrome.exe'));
    }
  } else {
    // look the usual names up on PATH directly (no shell involved)
    const dirs = (process.env.PATH || '').split(path.delimiter).filter(Boolean);
    for (const n of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge', 'microsoft-edge-stable', 'brave-browser']) {
      for (const d of dirs) c.push(path.join(d, n));
    }
    c.push('/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/snap/bin/chromium');
  }
  const pw = process.env.PLAYWRIGHT_BROWSERS_PATH || path.join(os.homedir(), process.platform === 'darwin' ? 'Library/Caches/ms-playwright' : process.platform === 'win32' ? 'AppData/Local/ms-playwright' : '.cache/ms-playwright');
  try {
    for (const d of fs.readdirSync(pw).filter((n) => /^chromium/.test(n)).sort().reverse()) {
      for (const sub of ['chrome-mac/Chromium.app/Contents/MacOS/Chromium', 'chrome-mac-arm64/Chromium.app/Contents/MacOS/Chromium', 'chrome-linux/chrome', 'chrome-linux64/chrome', 'chrome-win/chrome.exe', 'chrome-win64/chrome.exe']) c.push(path.join(pw, d, sub));
    }
  } catch { /* no playwright cache */ }
  return c.find(exists) || null;
}

export function svgToPng(svg, width, height, out, scale = 2) {
  const browser = findBrowser();
  if (!browser) {
    throw new Error('PNG export needs Chrome, Edge, Brave or Chromium and none was found. Install one or set TIERLIST_CHROME=/path/to/browser. '
      + 'You can also open the .html file and click "PNG".');
  }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tierlist-'));
  const page = path.join(dir, 'page.html');
  fs.writeFileSync(page, `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;overflow:hidden}svg{display:block}</style></head><body>${svg}</body></html>`);
  const target = path.resolve(out);
  const args = ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--disable-extensions',
    '--mute-audio', `--user-data-dir=${path.join(dir, 'profile')}`, `--force-device-scale-factor=${scale}`, `--window-size=${width},${height}`,
    `--screenshot=${target}`, pathToFileURL(page).href];
  if (typeof process.getuid === 'function' && process.getuid() === 0) args.unshift('--no-sandbox');
  try { fs.rmSync(target, { force: true }); } catch { /* ignore */ }
  const r = spawnSync(browser, args, { encoding: 'utf8', timeout: 90_000 });
  fs.rmSync(dir, { recursive: true, force: true });
  if (!exists(target)) throw new Error(`the browser did not write ${out}. ${(r.stderr || r.error?.message || '').toString().trim().split('\n').slice(-3).join(' ')}`);
  return browser;
}
