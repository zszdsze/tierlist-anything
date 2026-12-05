// tierlist-anything · tierlist-core.mjs
// Turn anything into a tier list.
//
// A zero-dependency parser, layout engine, linter and SVG/HTML renderer for `.tier` files. The same module runs in
// Node 18+ (see tierlist.mjs) and in any modern browser: the playground in /site imports it, and every HTML page it
// writes carries a copy of it, so readers can drag the tiles into their own order and share it as a link.
//
// MIT License · https://github.com/zszdsze/tierlist-anything

function factory() {
  const VERSION = '0.1.0';

  /* ======================================================================== */
  /* Themes                                                                   */
  /* ======================================================================== */

  const EMOJI_FONTS = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji"';
  const SANS = `"Helvetica Neue", Helvetica, Arial, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", "Noto Sans SC", ${EMOJI_FONTS}, sans-serif`;
  const SERIF = `Georgia, "Times New Roman", "Songti SC", STSong, "Noto Serif CJK SC", "Noto Serif SC", ${EMOJI_FONTS}, serif`;
  // for Chinese text the Chinese fonts come first, so quotes and dashes get their full-width Chinese shapes
  const SANS_ZH = `"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", "Noto Sans SC", "Helvetica Neue", Helvetica, Arial, ${EMOJI_FONTS}, sans-serif`;
  const SERIF_ZH = `"Songti SC", STSong, "Noto Serif CJK SC", "Noto Serif SC", Georgia, "Times New Roman", ${EMOJI_FONTS}, serif`;

  // Every theme's ramp has the same twelve colours in the same order, so a named colour ("[red]") means the same
  // thing in every theme. Tiers without a colour take the ramp in order: red, orange, gold, yellow, lime, green, …
  const COLORS = ['red', 'orange', 'gold', 'yellow', 'lime', 'green', 'cyan', 'blue', 'indigo', 'pink', 'purple', 'grey'];
  const COLOR_ALIAS = { amber: 'gold', teal: 'cyan', sky: 'blue', violet: 'purple', magenta: 'pink', gray: 'grey', silver: 'grey' };

  const THEMES = {
    classic: {
      label: 'Classic', font: SANS, titleFont: SANS,
      page: '#1A1A17', row: '#262622', tile: '#F3F0E7', tileEdge: '', tileInk: '#1A1A17', tileMuted: '#7D786C',
      ink: '#F3F0E7', muted: '#A39F93', caret: '#FFFFFF',
      ramp: ['#FF7F7F', '#FFBF7F', '#FFDF7F', '#FFFF7F', '#BFFF7F', '#7FFF7F', '#7FFFFF', '#7FBFFF', '#7F7FFF', '#FF7FFF', '#BF7FBF', '#C8C8C8'],
    },
    light: {
      label: 'Light', font: SANS, titleFont: SANS,
      page: '#FFFFFF', row: '#F1F2F5', tile: '#FFFFFF', tileEdge: '#D3D7DE', tileInk: '#17191E', tileMuted: '#6B7280',
      ink: '#17191E', muted: '#6B7280', caret: '#17191E',
      ramp: ['#FF6B6B', '#FFA94D', '#FCC419', '#FFE066', '#C0EB75', '#69DB7C', '#66D9E8', '#74C0FC', '#91A7FF', '#F783AC', '#DA77F2', '#CED4DA'],
    },
    paper: {
      label: 'Paper', font: SANS, titleFont: SERIF,
      page: '#F5EFE0', row: '#EAE2CE', tile: '#FFFCF4', tileEdge: '#D5C9AD', tileInk: '#2A2520', tileMuted: '#7A6F5C',
      ink: '#2A2520', muted: '#7A6F5C', caret: '#2A2520',
      ramp: ['#E07A5F', '#EC9A5B', '#E9B949', '#E8D48B', '#B9C77E', '#8DB596', '#7FB7BE', '#7FA3C8', '#9290C3', '#D69CA6', '#A98BB5', '#BDB5A4'],
    },
  };

  const THEME_ALIAS = { dark: 'classic', default: 'classic', black: 'classic', white: 'light', clean: 'light', vintage: 'paper', retro: 'paper', cream: 'paper', print: 'paper', 经典: 'classic', 深色: 'classic', 浅色: 'light', 白色: 'light', 纸张: 'paper', 复古: 'paper' };

  function resolveTheme(name) {
    const key = String(name || 'classic').trim().toLowerCase();
    const id = THEMES[key] ? key : THEME_ALIAS[key];
    return id ? { id, ...THEMES[id] } : null;
  }

  // "[red]", "[#ff7f7f]" or "[f80]": a colour from the theme's ramp, or any hex colour; null when it cannot be read
  function resolveColor(spec, theme) {
    const s = String(spec || '').trim().toLowerCase();
    if (/^#?([0-9a-f]{3}|[0-9a-f]{6})$/.test(s)) return `#${s.replace('#', '').toUpperCase()}`;
    const name = COLOR_ALIAS[s] || s;
    const i = COLORS.indexOf(name);
    return i >= 0 ? theme.ramp[i] : null;
  }

  /* ======================================================================== */
  /* Small helpers                                                            */
  /* ======================================================================== */

  function isWide(c) {
    return (c >= 0x1100 && c <= 0x115f) || (c >= 0x2e80 && c <= 0xa4cf) || (c >= 0xac00 && c <= 0xd7a3) ||
      (c >= 0xf900 && c <= 0xfaff) || (c >= 0xfe30 && c <= 0xfe4f) || (c >= 0xff00 && c <= 0xff60) ||
      (c >= 0xffe0 && c <= 0xffe6) || (c >= 0x20000 && c <= 0x3fffd);
  }

  // Approximate advance width of a string in px (Helvetica-like metrics; CJK full width).
  // Chinese fonts draw curly quotes, the ellipsis and the long dash a full em wide (Latin fonts draw them narrow).
  // Chinese tier lists put the Chinese fonts first, so compile() measures them wide while it lays one out.
  const ZH_WIDE_MARKS = '“”‘’…—';
  let wideMarks = false;

  function textWidth(str, size, bold = false) {
    let w = 0;
    for (const ch of String(str)) {
      const c = ch.codePointAt(0);
      if (c === 0xfe0f || c === 0x200d || (c >= 0x1f3fb && c <= 0x1f3ff)) continue; // emoji joiners and modifiers
      if (isWide(c) || (wideMarks && ZH_WIDE_MARKS.includes(ch))) w += 1.0;
      else if ((c >= 0x1f000 && c <= 0x1faff) || (c >= 0x2600 && c <= 0x27bf)) w += 1.25;
      else if (ch === ' ') w += 0.28;
      else if ("iIl.,:;|!'`·".includes(ch)) w += 0.27;
      else if ('fjrt()[]{}/\\-'.includes(ch)) w += 0.37;
      else if ('mwMW@%'.includes(ch)) w += 0.85;
      else if (ch >= 'A' && ch <= 'Z') w += 0.68;
      else if (ch >= '0' && ch <= '9') w += 0.56;
      else w += 0.54;
    }
    return w * size * (bold ? 1.07 : 1);
  }

  const r1 = (v) => (Math.round(v * 10) / 10).toString();
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function hexRgb(h) {
    let s = String(h).replace('#', '');
    if (s.length === 3) s = s.split('').map((c) => c + c).join('');
    return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
  }
  function rgbHex(c) { return `#${c.map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('').toUpperCase()}`; }
  function mix(a, b, t) { const x = hexRgb(a), y = hexRgb(b); return rgbHex(x.map((v, i) => v + (y[i] - v) * t)); }
  function luminance(h) {
    const [r, g, b] = hexRgb(h).map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  function contrast(a, b) { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  // dark ink on a light colour, white on a dark one
  const inkOn = (bg) => (contrast('#1A1A17', bg) >= contrast('#FFFFFF', bg) ? '#1A1A17' : '#FFFFFF');

  // Closing marks never start a line and opening marks never end one (the usual Chinese line-breaking rules).
  const NO_LINE_START = '，。、；：！？）》」』】〕〉”’…·・,.;:!?)]}';
  const NO_LINE_END = '（《「『【〔〈“‘([{';

  // The pieces a line may break between: a Chinese character or mark, a word, or a run of spaces. A closing mark
  // sticks to what comes before it, an opening mark to what comes after it, and a ——/…… pair stays together.
  function breakUnits(para) {
    const raw = para.match(/[㐀-鿿　-〿＀-￯“”‘’…—·・]|[^\s㐀-鿿　-〿＀-￯“”‘’…—·・]+|\s+/gu) || [''];
    const out = [];
    for (const tok of raw) {
      const prev = out[out.length - 1];
      const space = (x) => /^\s+$/.test(x);
      if (prev !== undefined && !space(tok) && !space(prev) && (NO_LINE_START.includes(tok[0]) || NO_LINE_END.includes(prev.slice(-1)) || (tok === '—' && prev.endsWith('—')))) out[out.length - 1] = prev + tok;
      else out.push(tok);
    }
    return out;
  }

  // Break text into lines no wider than max: at spaces, or between Chinese characters.
  function wrapUnits(units, size, max, bold = false) {
    const out = [];
    let line = '';
    for (const unit of units) {
      const next = line + unit;
      if (line.trim() && !/^\s+$/.test(unit) && textWidth(next.trimEnd(), size, bold) > max) {
        out.push(line.trimEnd());
        line = unit;
      } else line = next;
    }
    out.push(line.trimEnd());
    return out;
  }
  function wrapText(text, size, max, bold = false) {
    return String(text).split('\n').flatMap((para) => wrapUnits(breakUnits(para), size, max, bold));
  }
  // The same, with the lines evened out: "抓是抓到了，还想等一 / 等" becomes "抓是抓到了， / 还想等一等".
  function wrapEven(text, size, max, bold = false) {
    const g = wrapText(text, size, max, bold);
    if (g.length < 2) return g;
    let lo = max * 0.4, hi = max, best = g;
    for (let i = 0; i < 7; i++) {
      const mid = (lo + hi) / 2, t = wrapText(text, size, mid, bold);
      if (t.length === g.length && widest(t, size, bold) <= mid + 0.01) { best = t; hi = mid; } else lo = mid;
    }
    return best;
  }

  // A tile's name, wrapped: at spaces and between Chinese characters, and a word too wide for the tile also at its
  // hyphens and inside CamelCase ("Flash|Attention", "Chain-|of-|Thought"). Then the lines are evened out, so
  // "Claude in Chrome" becomes "Claude in / Chrome" and not "Claude in Chrome" squeezed or "Claude / in / Chrome".
  // splits counts the words broken in the middle (a break after a hyphen counts less, and a name in CamelCase is
  // broken only when a tile would otherwise have to get much wider).
  function wrapGreedy(text, size, max) {
    const toks = [];
    for (const u of breakUnits(text)) {
      // commands, paths and addresses (/code-review, --continue, file.md) are never broken
      if (/^\s+$/.test(u) || textWidth(u, size, true) <= max || /^[/\-.@#$~]|[/_.:\\]/.test(u)) { toks.push({ s: u }); continue; }
      const parts = u.split(/(?<=[^\s-]-)(?=[^-\s])|(?<=[a-z])(?=[A-Z])|(?<=[A-Z])(?=[A-Z][a-z])/);
      parts.forEach((x, i) => toks.push({ s: x, mid: i > 0, hy: i > 0 && parts[i - 1].endsWith('-') }));
    }
    const lines = [];
    let line = '', splits = 0;
    for (const t of toks) {
      const space = /^\s+$/.test(t.s);
      if (line.trim() && !space && textWidth((line + t.s).trimEnd(), size, true) > max) {
        lines.push(line.trimEnd());
        line = t.s;
        if (t.mid) splits += t.hy ? 0.3 : 1;
      } else if (!(space && !line.trim())) line += t.s;
    }
    lines.push(line.trimEnd());
    return { lines, splits };
  }
  function wrapLabel(text, size, max) {
    const g = wrapGreedy(text, size, max);
    if (g.lines.length < 2) return g;
    let lo = max * 0.4, hi = max, best = g;
    for (let i = 0; i < 7; i++) {
      const mid = (lo + hi) / 2, t = wrapGreedy(text, size, mid);
      if (t.lines.length === g.lines.length && t.splits <= g.splits && widest(t.lines, size) <= mid + 0.01) { best = t; hi = mid; } else lo = mid;
    }
    return best;
  }

  // A name as one line of text. A "\n" typed to break a tile's name stands for a space, except after a hyphen or
  // next to a Chinese character.
  function plainLabel(label) {
    return String(label).replace(/-\n/g, '-').replace(/([㐀-鿿　-〿＀-￯])\n|\n(?=[㐀-鿿　-〿＀-￯])/g, '$1').replace(/\n/g, ' ');
  }

  function ellipsize(s, fs, max, bold = false) {
    let out = s;
    while (out.length > 1 && textWidth(`${out}…`, fs, bold) > max) out = out.slice(0, -1);
    return `${out.trimEnd()}…`;
  }

  const widest = (lines, fs, bold = true) => Math.max(0, ...lines.map((l) => textWidth(l, fs, bold)));

  // An emoji at the start of a label becomes the tile's picture: "🥐 Croissant".
  const EMOJI_LEAD = /^(?:\p{Regional_Indicator}{2}|[#*0-9]️?⃣|\p{Extended_Pictographic}(?:️|\p{Emoji_Modifier}|‍\p{Extended_Pictographic}️?)*)(?:\s+|$)/u;
  function splitIcon(label) {
    const m = EMOJI_LEAD.exec(label);
    if (!m || /^[©®™]/.test(label)) return { icon: '', text: label };
    return { icon: m[0].trim(), text: label.slice(m[0].length).trim() };
  }

  /* ======================================================================== */
  /* Parser                                                                   */
  /* ======================================================================== */

  const SETTINGS = ['theme', 'footnote', 'explain', 'credit', 'lang', 'aspect', 'width', 'tile'];
  const TILE_SIZES = { small: 78, medium: 96, large: 116, 小: 78, 中: 96, 大: 116 };
  // the settings can be written in Chinese too: "页脚：……", "比例：3:4"
  const ZH_SETTINGS = { 主题: 'theme', 页脚: 'footnote', 脚注: 'footnote', 解释: 'explain', 理由: 'explain', 署名: 'credit', 语言: 'lang', 比例: 'aspect', 宽度: 'width', 格子: 'tile', 方块: 'tile' };

  // "3:4", "3/4", "4x5" or a plain width/height ratio; null when it cannot be read
  function parseAspect(v) {
    const t = String(v ?? '').trim();
    const m = /^(\d+(?:\.\d+)?)\s*[:/x×]\s*(\d+(?:\.\d+)?)$/i.exec(t);
    const r = m ? Number(m[1]) / Number(m[2]) : Number(t);
    return t && Number.isFinite(r) && r >= 0.25 && r <= 4 ? r : null;
  }

  // Split a line on "|" (or the full-width "｜" that Chinese input methods type). A bar written as \| is part
  // of the text, and so is a bar inside a `code span` (shell pipes are common content: `git log | head`).
  function splitBars(text) {
    const ticks = [];
    for (let i = 0; i < text.length; i++) if (text[i] === '`' && text[i - 1] !== '\\') ticks.push(i);
    const inCode = (i) => { for (let j = 0; j + 1 < ticks.length; j += 2) if (i > ticks[j] && i < ticks[j + 1]) return true; return false; };
    const out = [];
    let cur = '';
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (ch === '\\' && (text[i + 1] === '|' || text[i + 1] === '｜')) { cur += text[i + 1]; i++; continue; }
      if ((ch === '|' || ch === '｜') && !inCode(i)) { out.push(cur); cur = ''; continue; }
      cur += ch;
    }
    out.push(cur);
    return out;
  }

  function parseTier(text, ln) {
    const parts = splitBars(text);
    let name = parts[0].trim(), color = '';
    const m = /\s*\[([^\]]*)\]\s*$/.exec(name);
    if (m) { color = m[1].trim(); name = name.slice(0, m.index).trim(); }
    return { name, color, desc: parts.slice(1).join('|').trim(), items: [], ln };
  }

  function parseItem(text, ln, diag) {
    const parts = splitBars(text).map((p) => p.trim());
    let label = parts[0];
    let source = parts.slice(2).join(' | ').trim();
    let m;
    // [label](https://…) puts the link in the source
    if ((m = /^\[([^\]]+)\]\((\S+?)\)$/.exec(label))) { label = m[1]; if (!source) source = m[2]; }
    label = label.replace(/^\*\*(.+)\*\*$/, '$1').replace(/^__(.+)__$/, '$1').replace(/^`(.+)`$/, '$1').replace(/\\n/g, '\n').trim();
    const note = (parts[1] || '').trim();
    if (!label) return null;
    // [title](https://…) as the source: a link with a readable title
    let sourceTitle = '';
    if ((m = /^\[([^\]]+)\]\((https?:\/\/\S+?)\)$/.exec(source))) { sourceTitle = m[1].trim(); source = m[2]; }
    const fix = 'Write \\| for a "|" that is part of the text, or put commands in backticks (`git log | head`).';
    if (parts.length > 3) diag('warn', 'separator', `"${plainLabel(label)}" has ${parts.length - 1} "|" separators, but an item takes at most two (label | reason | source), so the rest went into the source. ${fix}`, ln);
    else if (/https?:\/\//.test(source) && source.replace(/https?:\/\/\S+/g, ' ').trim().split(/\s+/).length >= 6) diag('info', 'separator', `The source of "${plainLabel(label)}" reads like a sentence followed by a link, so a "|" inside the label or the reason may have split it. ${fix}`, ln);
    return { label, note, source, sourceTitle, ln, end: ln };
  }

  const linesOf = (src) => String(src ?? '').replace(/^﻿/, '').replace(/\r\n?/g, '\n').split('\n');

  function parse(src) {
    const doc = { title: '', subtitle: '', options: {}, optionLines: {}, tiers: [], items: [], diagnostics: [] };
    const diag = (level, code, message, line) => doc.diagnostics.push({ level, code, message, line });
    let tier = null, last = null, fence = false, comment = false;
    linesOf(src).forEach((raw, i) => {
      const ln = i + 1;
      const line = raw.replace(/\s+$/, '');
      if (/^\s*(```|~~~)/.test(line)) { fence = !fence; last = null; return; }
      if (fence) return;
      if (comment) { if (line.includes('-->')) comment = false; return; }
      if (/^\s*<!--/.test(line)) { if (!line.includes('-->')) comment = true; return; }
      if (/^\s*\/\//.test(line)) return;
      if (!line.trim()) { last = null; return; }
      // an indented line right under an item continues its reason
      if (last && /^\s{2,}\S/.test(line) && !/^\s*(?:[-*•+]|\d{1,3}[.)、])\s*/.test(line)) {
        last.note = last.note ? `${last.note}${/[㐀-鿿，。]$/.test(last.note) ? '' : ' '}${line.trim()}` : line.trim();
        last.end = ln;
        return;
      }
      let m;
      if ((m = /^#\s+(.+)$/.exec(line))) { doc.title = m[1].trim(); last = null; return; }
      if ((m = /^>\s?(.*)$/.exec(line))) { doc.subtitle = doc.subtitle ? `${doc.subtitle}\n${m[1].trim()}` : m[1].trim(); last = null; return; }
      if ((m = /^#{2,4}\s*(.*)$/.exec(line))) {
        tier = parseTier(m[1], ln);
        if (!tier.name) { tier.name = '?'; diag('warn', 'tier-name', 'A "##" heading has no name, so it is called "?". Name it ("## S", "## Must have", "## 夯").', ln); }
        doc.tiers.push(tier);
        last = null;
        return;
      }
      if ((m = /^\s*(?:[-*•+]\s+|\d{1,3}[.)]\s+|\d{1,3}、\s*)(.*)$/.exec(line))) {
        if (!tier) {
          tier = { name: 'S', color: '', desc: '', items: [], ln, implicit: true };
          doc.tiers.push(tier);
          diag('warn', 'tier-name', `Items before the first "## Tier" heading go into a tier called "S". Add a heading such as "## S" above line ${ln}.`, ln);
        }
        const it = parseItem(m[1], ln, diag);
        if (it) { it.tier = doc.tiers.length - 1; tier.items.push(it); doc.items.push(it); last = it; }
        return;
      }
      if ((m = /^([A-Za-z][\w-]*|[一-鿿]{2,3})\s*[:：]\s*(.*)$/.exec(line.trim())) && (/^[A-Za-z]/.test(m[1]) || ZH_SETTINGS[m[1]])) {
        const key = ZH_SETTINGS[m[1]] || m[1].toLowerCase();
        if (SETTINGS.includes(key)) { doc.options[key] = m[2].trim(); doc.optionLines[key] = ln; }
        else diag('warn', 'option', `Unknown setting "${m[1]}". Settings are: ${SETTINGS.join(', ')}.`, ln);
        last = null;
        return;
      }
      diag('warn', 'syntax', `Skipped a line that is not a title (#), a tier (##), an item (- ) or a setting (key: value): "${line.trim().slice(0, 48)}". A reason that runs on must be indented under its item.`, ln);
    });

    // checks that need the whole file
    const items = doc.items;
    if (!doc.tiers.length) diag('error', 'empty', 'No tiers yet. Start with a heading such as "## S" and list items under it with "- ".');
    else if (!items.length) diag('error', 'empty', 'No items yet. List items under each tier with "- Name | one-sentence reason".');
    if (items.length) {
      const empty = doc.tiers.filter((t) => !t.items.length);
      if (empty.length) diag('info', 'empty-tier', `${empty.length === 1 ? `The tier "${empty[0].name}" is` : `${empty.length} tiers (${empty.map((t) => `"${t.name}"`).join(', ')}) are`} empty and drawn as ${empty.length === 1 ? 'an empty row' : 'empty rows'}. Fine if nothing belongs there; otherwise remove the heading.`, empty[0].ln);
    }
    const seen = new Map();
    for (const it of items) {
      const key = it.label.toLowerCase().replace(/\s+/g, ' ');
      if (seen.has(key)) diag('warn', 'duplicate', `"${plainLabel(it.label)}" appears twice (lines ${seen.get(key).ln} and ${it.ln}). Rank each thing once.`, it.ln);
      else seen.set(key, it);
    }
    if (doc.tiers.length > 12) diag('warn', 'tiers', `${doc.tiers.length} tiers is too many to tell apart. Merge them into 4 to 7.`);
    else if (items.length && doc.tiers.length < 3) diag('info', 'tiers', `Only ${doc.tiers.length} tier${doc.tiers.length === 1 ? '' : 's'}. A tier list reads best with 4 to 7.`);
    if (items.length > 150) diag('warn', 'size', `${items.length} items is a lot for one tier list. Cut the weakest or split it into two lists.`);
    else if (items.length && items.length < 6) diag('info', 'small', `Only ${items.length} items. A tier list reads best with 12 to 60.`);
    doc.tiers.forEach((t) => {
      if (t.items.length > 24) diag('info', 'crowded', `The tier "${t.name}" holds ${t.items.length} items. A tier that big says little; split it, or be stricter about what earns it.`, t.ln);
    });
    const withNotes = items.filter((it) => it.note).length;
    if (items.length && withNotes === 0) diag('info', 'reasons', 'No item has a reason. Add one sentence after "|" ("- Python | Readable, and a library for everything"): the HTML page shows it when someone clicks the tile, and "explain: on" prints them under the list. A ranking without reasons is only an opinion.');
    else if (withNotes && withNotes < items.length) {
      const missing = items.filter((it) => !it.note);
      diag('info', 'reasons', `${missing.length} of ${items.length} items ${missing.length === 1 ? 'has' : 'have'} no reason (${missing.slice(0, 3).map((it) => `"${plainLabel(it.label)}"`).join(', ')}${missing.length > 3 ? ', …' : ''}). The top and bottom tiers need one most: they are the ones people argue about.`);
    }
    // a reason is one sentence: count a Chinese character as two letters
    const wordy = items.filter((it) => it.note && [...it.note].reduce((n, c) => n + (isWide(c) ? 2 : 1), 0) > 280);
    if (wordy.length) diag('info', 'long-reason', `${wordy.length === 1 ? 'The reason' : `${wordy.length} reasons, the first`} for "${plainLabel(wordy[0].label)}" ${wordy.length === 1 ? 'runs' : 'run'} past two sentences. A reason says in one sentence why the item is in its tier; the page and "explain: on" print it whole, so a long one crowds the list.`, wordy[0].ln);
    if (items.length && doc.title && !doc.subtitle) diag('info', 'criterion', 'There is no subtitle. Say what the list ranks by on a "> " line under the title ("> Ranked by how much they get done on their own"), so readers argue about the ranking and not about what it means.');
    // settings whose values cannot be used as written
    const O = doc.options, OL = doc.optionLines;
    const theme = resolveTheme(O.theme) || resolveTheme('classic');
    if (O.theme && !resolveTheme(O.theme)) diag('warn', 'theme', `Unknown theme "${O.theme}", so classic is used. Themes are: ${Object.keys(THEMES).join(', ')}.`, OL.theme);
    doc.tiers.forEach((t) => { if (t.color && !resolveColor(t.color, theme)) diag('warn', 'color', `Unknown colour "[${t.color}]" for the tier "${t.name}", so it takes the next colour in order. Use ${COLORS.join(', ')} or a hex colour such as [#FF7F7F].`, t.ln); });
    if (O.width !== undefined) {
      const w = Number(O.width);
      if (!O.width || !Number.isFinite(w)) diag('warn', 'option', `"width: ${O.width}" is not a number, so 1280 is used. Give the canvas width in px, 800 to 2400.`, OL.width);
      else if (w < 800 || w > 2400) diag('warn', 'option', `"width: ${O.width}" is outside 800 to 2400, so ${clamp(Math.round(w), 800, 2400)} is used.`, OL.width);
    }
    if (O.tile && !TILE_SIZES[String(O.tile).trim().toLowerCase()]) diag('warn', 'option', `"tile: ${O.tile}" is not a tile size, so the size is picked from the number of items. Use small, medium or large.`, OL.tile);
    if (O.lang && !/^(zh|en)/i.test(O.lang)) diag('warn', 'option', `"lang: ${O.lang}" is not supported, so the language is detected from the text. Use zh or en.`, OL.lang);
    if (O.aspect && !parseAspect(O.aspect)) diag('warn', 'option', `"aspect: ${O.aspect}" cannot be read, so the list keeps its natural height. Use width:height, such as 3:4 or 4:5.`, OL.aspect);
    return doc;
  }

  function docLang(doc) {
    const set = String(doc.options.lang || '').trim().toLowerCase();
    if (/^zh/.test(set)) return 'zh';
    if (/^en/.test(set)) return 'en';
    // reasons are prose, so they say the most about the language (labels are often names)
    const text = [doc.title || '', doc.subtitle || '', ...doc.tiers.map((t) => `${t.name} ${t.desc}`), ...doc.items.map((it) => `${it.label} ${it.note}`)].join(' ');
    if (/[぀-ヿ가-힯]/.test(text)) return 'en';
    const han = (text.match(/[㐀-鿿]/g) || []).length;
    const latin = (text.match(/[A-Za-z]/g) || []).length;
    return han * 2 > latin ? 'zh' : 'en';
  }

  const flag = (v, def) => {
    if (v === undefined || v === null || v === '') return def;
    return !/^(off|no|false|0|none|hide|hidden|关|否|不|无|隐藏)$/i.test(String(v).trim());
  };

  /* ======================================================================== */
  /* Rearranging                                                              */
  /* ======================================================================== */

  // The order of a parsed file: for each tier, the indexes (into doc.items) of its items.
  function orderOf(doc) { return doc.tiers.map((t) => t.items.map((it) => doc.items.indexOf(it))); }

  // The same file with its items moved into another order. Items keep their own lines (and the indented lines
  // under them); everything else (title, settings, comments, blank lines) stays where it was. Items are written
  // right under their tier's heading, in the new order.
  function arrange(src, order) {
    const doc = parse(src);
    const lines = linesOf(src);
    const own = new Set();
    for (const it of doc.items) for (let l = it.ln; l <= it.end; l++) own.add(l);
    const heads = new Map(doc.tiers.map((t, i) => [t.ln, i]));
    const block = (idx) => { const it = doc.items[idx]; return it ? lines.slice(it.ln - 1, it.end) : []; };
    const out = [];
    lines.forEach((line, i) => {
      const ln = i + 1;
      const t = heads.get(ln);
      // items before the first heading form a tier with no heading line of its own: they go where it started
      if (t !== undefined && doc.tiers[t].implicit) { for (const idx of order[t] || []) out.push(...block(idx)); return; }
      if (own.has(ln)) return;
      out.push(line);
      if (t !== undefined) for (const idx of order[t] || []) out.push(...block(idx));
    });
    return out.join('\n');
  }

  // An order as a short string for a link: tiers separated by ".", item indexes in base 36 separated by "-".
  function encodeOrder(order) { return order.map((list) => list.map((i) => i.toString(36)).join('-')).join('.'); }
  // A string from encodeOrder back to an order for doc; null unless it places every item exactly once.
  function decodeOrder(str, doc) {
    const parts = String(str || '').split('.');
    if (parts.length !== doc.tiers.length) return null;
    const order = parts.map((p) => (p ? p.split('-').map((x) => parseInt(x, 36)) : []));
    const all = order.flat();
    if (all.length !== doc.items.length || all.some((i) => !(i >= 0 && i < doc.items.length)) || new Set(all).size !== all.length) return null;
    return order;
  }

  /* ======================================================================== */
  /* Layout                                                                   */
  /* ======================================================================== */

  const UI = {
    en: { credit: 'made with tierlist-anything', explained: 'The reasons' },
    zh: { credit: '用 tierlist-anything 绘制', explained: '排名理由' },
  };

  // Between a label and its reason: "：" in Chinese (nothing after a label that ends in ？ or ！), " — " otherwise.
  const labelSep = (label, lang) => (lang === 'zh' ? (/[？！?!。…：]$/.test(label.trim()) ? '' : '：') : ' — ');

  function layout(doc, opts = {}) {
    const diags = [];
    const warn = (code, message, line) => diags.push({ level: 'warn', code, message, line });
    const info = (code, message, line) => diags.push({ level: 'info', code, message, line });
    const theme = resolveTheme(opts.theme || doc.options.theme) || resolveTheme('classic');
    const lang = docLang(doc);
    const ui = UI[lang];
    const font = lang === 'zh' ? SANS_ZH : theme.font;
    const titleFont = lang === 'zh' ? (theme.titleFont === SERIF ? SERIF_ZH : SANS_ZH) : theme.titleFont;
    const explain = flag(opts.explain ?? doc.options.explain, false);
    const credit = opts.credit === false ? false : flag(doc.options.credit, true);
    const tiers = doc.tiers;
    const items = doc.items;

    const W = clamp(Math.round(Number(opts.width || doc.options.width) || 1280), 800, 2400);
    const k = W / 1280; // everything scales with the width
    const M = 40 * k;
    const LW = 138 * k; // the coloured cell with the tier's name
    const PADX = 10 * k, PADY = 10 * k, GAP = 8 * k, ROWGAP = 3 * k;
    const x0 = M + LW + PADX, x1 = W - M - PADX, AW = x1 - x0;

    const TP = 9 * k; // padding inside a tile
    const NUMH = 12 * k; // room a tile's number takes when the reasons are printed underneath

    /* ---------- header ---------- */
    const TFS = 44 * k, SFS = 18 * k;
    const titleLines = doc.title ? wrapEven(doc.title, TFS, W - 2 * M, true) : [];
    const subLines = doc.subtitle ? doc.subtitle.split('\n').flatMap((s) => wrapText(s, SFS, W - 2 * M)) : [];
    let y = M + (titleLines.length ? TFS * 0.9 : 0);
    const header = { titleLines, subLines, TFS, SFS, titleY: y };
    y += titleLines.length ? (titleLines.length - 1) * TFS * 1.12 : 0;
    header.subY = y + (subLines.length ? SFS * 1.95 : 0);
    y = header.subY + (subLines.length ? (subLines.length - 1) * SFS * 1.4 : 0) + (titleLines.length || subLines.length ? 28 * k : 0);
    const boardY = y;

    /* ---------- footer and the explained list (neither depends on the tiles) ---------- */
    const FFS = 13 * k;
    const footLines = doc.options.footnote ? wrapText(doc.options.footnote, FFS, W - 2 * M - (credit ? 260 * k : 0)) : [];
    const footH = footLines.length || credit ? 22 * k + Math.max(footLines.length, 1) * FFS * 1.45 : 0;
    const explainBlock = explain ? explainList() : null;

    /* ---------- tier names ---------- */
    const NAMEW = LW - 18 * k;
    const fitName = (t, TH, found) => {
      // bigger tiles (a tall shape) get bigger tier names
      const cap = [...t.name].length <= 1 ? Math.max(54 * k, TH * 0.52) : Math.max(40 * k, TH * 0.38);
      const maxH = TH + 2 * PADY - 14 * k;
      // one line if it fits at a good size ("人上人" at 36px rather than "人上 / 人" at 40px), otherwise wrapped
      for (let fs = cap; fs >= 22 * k; fs -= 1 * k) if (!t.name.includes('\n') && textWidth(t.name, fs, true) <= NAMEW) return { fs, lines: [t.name] };
      for (let fs = cap; fs >= 15 * k; fs -= 1 * k) {
        const lines = wrapEven(t.name, fs, NAMEW, true);
        if (lines.length <= 3 && widest(lines, fs) <= NAMEW && lines.length * fs * 1.08 <= maxH) return { fs, lines };
      }
      const fs = 15 * k;
      let lines = wrapText(t.name, fs, NAMEW, true);
      if (lines.length > 3) lines = [...lines.slice(0, 2), ellipsize(lines.slice(2).join(' '), fs, NAMEW, true)];
      found.push(['warn', 'tier-name', `The tier name "${t.name}" is too long for its cell. Keep tier names to a word or two ("S", "Must have", "夯") and put the rest after "|" as its caption.`, t.ln]);
      return { fs, lines };
    };

    /* ---------- tiles ---------- */
    const WIDTHS = [1, 1.3, 1.65, 2.1, 2.6];
    const prep = tiers.map((t) => t.items.map((it) => {
      const { icon, text } = splitIcon(it.label);
      return { it, icon, text, explicit: text.includes('\n') };
    }));
    let num = 0;
    for (const list of prep) for (const p of list) p.num = ++num;
    // a tier whose last line of tiles holds only one or two of them, far fewer than its full lines
    const orphan = (r) => r.lines.length > 1 && r.lines[r.lines.length - 1].length <= Math.max(1, Math.floor(r.lines[0].length / 4));

    // Everything that depends on the tile size, for one size: the text of every tile, the tiles' widths, the rows.
    function pack(TH) {
      const found = [];
      const FSMAX = TH * 0.2, FSMIN = TH * 0.15, FSOK = TH * 0.17, ICON = TH * 0.36;
      const DFS = Math.max(12 * k, TH * 0.115); // the tier's caption
      const maxLines = (p) => (p.icon ? 2 : 3);
      const room = (p) => (p.icon ? TH - 2 * TP - ICON - 3 * k : TH - 2 * TP - (explain ? NUMH : 0));
      const lay = (p, fs, w) => (p.explicit ? { lines: p.text.split('\n'), splits: 0 } : wrapLabel(p.text, fs, w - 2 * TP));
      const fits = (p, r, fs, w) => r.lines.length <= maxLines(p) && widest(r.lines, fs) <= w - 2 * TP && r.lines.length * fs * 1.16 <= room(p);
      // One text size for the whole list: the largest at which every name fits a square tile, but no smaller
      // than a comfortable size. A name that needs less gets a wider tile instead of smaller letters.
      let fs = FSMAX;
      for (const list of prep) for (const p of list) {
        if (!p.text) continue;
        let f = fs;
        while (f >= FSOK && !fits(p, lay(p, f, TH), f, TH)) f -= 0.25 * k;
        if (f >= FSOK) fs = f;
      }
      const longLabels = [];
      const tiles = prep.map((list) => list.map((p) => {
        const base = { it: p.it, num: p.num, icon: p.icon, text: p.text, h: TH };
        if (!p.text) return { ...base, lines: [], fs, w: TH };
        // a wider tile, another line, and a word broken in the middle each cost something: the cheapest wins
        let best = null;
        for (const f of WIDTHS) {
          if (best && (f - 1) * 2 >= best.cost) break;
          const w = TH * f, r = lay(p, fs, w);
          if (!fits(p, r, fs, w)) continue;
          const cost = (f - 1) * 2 + (r.lines.length - 1) * 0.3 + (r.lines.length > 2 ? 0.4 : 0) + r.splits * 0.9;
          if (!best || cost < best.cost - 1e-9) best = { fs, lines: r.lines, cost };
        }
        if (!best) {
          // too long even for the widest tile: this tile alone gets smaller letters, and then the name is cut off
          const w = TH * WIDTHS[WIDTHS.length - 1];
          for (let f2 = fs - 0.25 * k; f2 >= FSMIN && !best; f2 -= 0.25 * k) {
            const r = lay(p, f2, w);
            if (fits(p, r, f2, w)) best = { fs: f2, lines: r.lines };
          }
          if (!best) {
            const f2 = FSMIN;
            const most = Math.max(1, Math.min(maxLines(p), Math.floor(room(p) / (f2 * 1.16))));
            let lines = lay(p, f2, w).lines;
            if (lines.length > most) lines = [...lines.slice(0, most - 1), lines.slice(most - 1).join(/[㐀-鿿]/.test(p.text) ? '' : ' ')];
            lines = lines.map((l) => (textWidth(l, f2, true) > w - 2 * TP ? ellipsize(l, f2, w - 2 * TP, true) : l));
            best = { fs: f2, lines };
            found.push(['warn', 'label', `The name "${plainLabel(p.it.label)}" is too long for a tile and is cut off. Keep names to a few words and put the rest in the reason after "|".`, p.it.ln]);
          }
        }
        const w = Math.max(TH, Math.ceil(widest(best.lines, best.fs) + 2 * TP + 2 * k));
        if (w > TH * 1.5 || best.fs < fs) longLabels.push(p.it);
        return { ...base, lines: best.lines, fs: best.fs, w };
      }));
      if (longLabels.length) {
        const names = longLabels.slice(0, 3).map((it) => `"${plainLabel(it.label)}"`).join(', ') + (longLabels.length > 3 ? ', …' : '');
        found.push(['info', 'long-label', `${longLabels.length === 1 ? 'One name is' : `${longLabels.length} names are`} long enough to make ${longLabels.length === 1 ? 'its tile' : 'their tiles'} wide or the letters small (${names}). Short names keep the tiles square; move the detail into the reason.`, longLabels[0].ln]);
      }
      let ramp = 0;
      const rows = tiers.map((t, ti) => {
        const color = (t.color && resolveColor(t.color, theme)) || theme.ramp[ramp % theme.ramp.length];
        if (!t.color || !resolveColor(t.color, theme)) ramp += 1;
        const name = fitName(t, TH, found);
        const descLines = t.desc ? wrapEven(t.desc, DFS, NAMEW).slice(0, 4) : [];
        const nameH = name.lines.length * name.fs * 1.08 + (descLines.length ? 6 * k + descLines.length * DFS * 1.3 : 0);
        // pack the tiles into lines across the row, in order
        const lines = [];
        let line = [], x = 0;
        for (const tile of tiles[ti]) {
          if (line.length && x + tile.w > AW) { lines.push(line); line = []; x = 0; }
          line.push(tile);
          x += tile.w + GAP;
        }
        if (line.length) lines.push(line);
        const tilesH = lines.length ? lines.length * TH + (lines.length - 1) * GAP : 0;
        const h = Math.max(tilesH + 2 * PADY, nameH + 28 * k, TH + 2 * PADY);
        return { tier: t, ti, color, ink: inkOn(color), name, descLines, nameH, lines, tilesH, h };
      });
      const boardH = rows.reduce((s, r) => s + r.h, 0) + ROWGAP * Math.max(0, rows.length - 1);
      return { TH, DFS, rows, found, boardH, lineCount: rows.reduce((s, r) => s + r.lines.length, 0), orphans: rows.filter(orphan).length };
    }

    /* ---------- the tile size ---------- */
    const sizeKey = String(opts.tile || doc.options.tile || '').trim().toLowerCase();
    const fixed = TILE_SIZES[sizeKey];
    const aspectSetting = opts.aspect ?? doc.options.aspect;
    const aspect = parseAspect(aspectSetting);
    const natural = (P) => boardY + P.boardH + footH + M * 0.75 + (explainBlock ? explainBlock.h : 0);
    const packs = new Map();
    const at = (s) => { if (!packs.has(s)) packs.set(s, pack(s * k)); return packs.get(s); };
    let P;
    if (fixed) P = at(fixed);
    else {
      // picked from the number of items; tiles up to a fifth smaller are worth it if they need fewer lines
      const auto = items.length <= 36 ? TILE_SIZES.medium : items.length <= 72 ? 86 : TILE_SIZES.small;
      P = at(auto);
      for (let s = auto - 4; s >= auto * 0.8; s -= 4) if (at(s).lineCount < P.lineCount) P = at(s);
      // a short list that leaves most of every row empty gets bigger tiles, up to large, without adding lines
      if (P.TH / k === auto) for (let s = auto + 4; s <= TILE_SIZES.large && at(s).lineCount === P.lineCount; s += 4) P = at(s);
      if (aspect) {
        // a tall shape gets the biggest tiles that fit in it, at a size that leaves no tile alone on a line if one is close
        // (the height grows with the tile size, so a binary search finds it in a few tries)
        const target = W / aspect, from = Math.round(P.TH / k);
        if (natural(P) < target) {
          let lo = from, hi = 240;
          if (natural(at(hi)) <= target) lo = hi;
          while (hi - lo > 2) { const mid = Math.floor((lo + hi) / 2); if (natural(at(mid)) <= target) lo = mid; else hi = mid; }
          if (lo > from) {
            P = at(lo);
            for (let s = lo - 4; P.orphans && s >= lo * 0.8; s -= 4) if (!at(s).orphans) P = at(s);
          }
        } else {
          // slightly too tall for the shape: a quarter smaller tiles at most, to make it fit
          for (let s = from - 2; s >= Math.max(70, from * 0.75); s -= 2) if (natural(at(s)) <= target) { P = at(s); break; }
        }
      }
    }
    for (const [level, code, message, line] of P.found) diags.push({ level, code, message, line });
    const lonely = P.rows.filter(orphan);
    if (lonely.length) {
      const r = lonely[0], n = r.lines[r.lines.length - 1].length;
      info('orphan', `${lonely.length === 1 ? `The tier "${r.tier.name}" ends` : `${lonely.length} tiers end (the first is "${r.tier.name}")`} with ${n === 1 ? 'a tile' : `${n} tiles`} alone on a line. Move ${n === 1 ? 'it' : 'them'} to a neighbouring tier if ${n === 1 ? 'it belongs' : 'they belong'} there${sizeKey === 'small' ? '' : ', or set "tile: small" to fit more tiles on a line'}.`, r.tier.ln);
    }
    const TH = P.TH;
    const ICON = TH * 0.36, ICON_ONLY = TH * 0.54;
    const rows = P.rows;

    // aspect: 3:4 and the like give every row the same extra height until the picture has that shape
    if (aspect) {
      const nat = natural(P), target = W / aspect;
      if (target > nat + 1) for (const r of rows) r.h += (target - nat) / rows.length;
      else if (target < nat - 1) {
        const taller = [['4:5', 1.25], ['3:4', 4 / 3], ['2:3', 1.5], ['9:16', 16 / 9]].find(([, f]) => W * f >= nat);
        const fix = explainBlock
          ? 'The reasons printed under the list take most of the height: make the shaped picture without "explain", and a second one with it.'
          : taller ? `Pick a taller shape (${taller[0]} fits), or rank fewer items.` : 'Leave the shape unset, or rank fewer items.';
        info('aspect', `At ${W}px wide this tier list needs ${Math.round(nat)}px of height, more than ${aspectSetting} allows (${Math.round(target)}px), so it keeps its natural height. ${fix}`, doc.optionLines.aspect);
      }
    }

    /* ---------- place everything ---------- */
    y = boardY;
    const placed = [];
    for (const r of rows) {
      r.y = y;
      // the tiles sit in the middle of a row that is taller than they need
      let ty = y + Math.max(PADY, (r.h - r.tilesH) / 2);
      r.lines.forEach((line, li) => {
        let x = x0;
        line.forEach((tile, pos) => {
          placed.push({ ...tile, x, y: ty, ti: r.ti, line: li, k: r.lines.slice(0, li).reduce((s, l) => s + l.length, 0) + pos });
          x += tile.w + GAP;
        });
        ty += TH + GAP;
      });
      y += r.h + ROWGAP;
    }
    const boardBottom = y - ROWGAP;
    const footY = boardBottom + (footH ? 22 * k + FFS : 0);
    const bottomY = boardBottom + footH + M * 0.75;
    if (explainBlock) explainBlock.y = bottomY;
    const H = Math.ceil(bottomY + (explainBlock ? explainBlock.h : 0));

    // the explained list: every item with its reason, two columns, under the board
    function explainList() {
      const EFS = 14 * k, colGap = 36 * k;
      const colW = (W - 2 * M - colGap) / 2;
      const entries = [];
      let n = 0;
      tiers.forEach((t, ti) => {
        if (!t.items.length) return;
        const head = t.desc ? `${t.name} · ${t.desc}` : t.name;
        entries.push({ head: true, ti, lines: wrapText(head, EFS * 1.08, colW - 24 * k, true), h: EFS * 1.08 * 1.3 + 12 * k });
        for (const it of t.items) {
          n += 1;
          const label = plainLabel(it.label);
          const maxW = colW - 30 * k;
          // the source goes at the end, whole: on the last line if it fits there, otherwise on a line of its own
          // a titled link shows its title, unless the title only repeats the name; a long address loses its #anchor first
          const same = (a, b) => a.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '') === b.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
          const bare = it.source.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
          let src = it.sourceTitle && !same(it.sourceTitle, label) ? it.sourceTitle : bare;
          const wrapSrc = (x) => (lang === 'zh' ? `（${x}）` : `· ${x}`);
          if (src === bare && textWidth(wrapSrc(src), EFS) > maxW) src = src.replace(/[?#].*$/, '');
          if (src && textWidth(wrapSrc(src), EFS) > maxW) src = ellipsize(src, EFS, maxW - textWidth(wrapSrc(''), EFS));
          const tail = src ? wrapSrc(src) : '';
          const main = it.note ? `${label}${labelSep(label, lang)}${it.note}` : label;
          // the label is drawn bold: leave room for the extra width it takes. In Chinese the source flows on
          // with the text, in one piece, rather than being left alone on a line of its own.
          const room = maxW - (textWidth(label, EFS, true) - textWidth(label, EFS));
          const flow = lang === 'zh' && !!tail;
          const full = flow ? main + tail : main;
          const lines = flow ? wrapUnits([...breakUnits(main), tail], EFS, room) : wrapText(main, EFS, room);
          let at = 0;
          const segs = lines.map((l) => {
            const i0 = Math.max(at, full.indexOf(l, at));
            at = i0 + l.length;
            const c1 = clamp(label.length, i0, at), c2 = clamp(main.length, i0, at);
            const out = [];
            if (c1 > i0) out.push(['b', l.slice(0, c1 - i0)]);
            if (c2 > c1) out.push(['', l.slice(c1 - i0, c2 - i0)]);
            if (at > c2) out.push(['m', l.slice(c2 - i0)]);
            return out;
          });
          if (tail && !flow) {
            const last = segs[segs.length - 1];
            const lastW = last.reduce((w, [st, x]) => w + textWidth(x, EFS, st === 'b'), 0);
            const gap = lang === 'zh' ? '' : ' ';
            if (lastW + textWidth(gap + tail, EFS) <= maxW) last.push(['m', gap + tail]);
            else segs.push([['m', tail]]);
          }
          entries.push({ n, it, segs, h: segs.length * EFS * 1.4 + 6 * k });
        }
      });
      const total = entries.reduce((s, e) => s + e.h, 0);
      // split into two columns of about equal height, never right after a tier heading
      let acc = 0, cut = entries.length;
      for (let i = 0; i < entries.length; i++) { if (acc + entries[i].h / 2 > total / 2 && !entries[i - 1]?.head) { cut = i; break; } acc += entries[i].h; }
      if (entries[cut - 1]?.head) cut -= 1;
      const cols = [entries.slice(0, cut), entries.slice(cut)];
      if (cols[1].length && !cols[1][0].head) {
        const ti = cols[1][0].it.tier;
        cols[1].unshift({ head: true, ti, lines: wrapText(`${tiers[ti].name} …`, EFS * 1.08, colW, true), h: EFS * 1.08 * 1.3 + 12 * k });
      }
      const colH = cols.map((c) => c.reduce((s, e) => s + e.h, 0));
      const headH = 64 * k;
      return { y: 0, h: headH + Math.max(...colH) + 40 * k, cols, colW, colGap, EFS, headH };
    }

    return {
      doc, theme, lang, ui, font, titleFont, W, H, k, M, LW, PADX, PADY, GAP, TH, TP, ICON, ICON_ONLY, x0, x1, DFS: P.DFS, FFS, NUMH,
      header, boardY, boardBottom, rows, placed, footLines, footY, credit, explain, explainBlock, diagnostics: diags,
    };
  }

  /* ======================================================================== */
  /* SVG                                                                      */
  /* ======================================================================== */

  function renderSVG(scene, src = '') {
    const { theme: T, W, H, k, M, LW, rows, header, TH, TP } = scene;
    const o = [];
    o.push(`<svg xmlns="http://www.w3.org/2000/svg" class="tierlist" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family='${scene.font}' data-gap="${r1(scene.GAP)}" data-x0="${r1(scene.x0)}" data-caret="${T.caret}">`);
    o.push(`<metadata id="tierlist-source" data-generator="tierlist-anything ${VERSION}"><![CDATA[${String(src).replace(/]]>/g, ']]]]><![CDATA[>')}]]></metadata>`);
    o.push('<style>.tierlist .it{cursor:default}.tierlist .it.has-note{cursor:pointer}</style>');
    o.push(`<rect x="0" y="0" width="${W}" height="${H}" fill="${T.page}"/>`);

    // title
    const tf = scene.titleFont;
    // a full-width opening mark (《 「 “) is drawn in the right half of its box: pull such a line back by half of it
    const pull = (l, fs) => (scene.lang === 'zh' && /^[（《「『【〔“‘]/.test(l) ? fs * 0.5 : 0);
    header.titleLines.forEach((l, i) => o.push(`<text x="${r1(M - pull(l, header.TFS))}" y="${r1(header.titleY + i * header.TFS * 1.12)}" font-family='${tf}' font-size="${r1(header.TFS)}" font-weight="800" fill="${T.ink}" letter-spacing="${r1(-0.4 * k)}">${esc(l)}</text>`));
    header.subLines.forEach((l, i) => o.push(`<text x="${r1(M - pull(l, header.SFS))}" y="${r1(header.subY + i * header.SFS * 1.4)}" font-size="${r1(header.SFS)}" fill="${T.muted}">${esc(l)}</text>`));

    // rows: the coloured cell with the tier's name, then the strip the tiles sit on
    for (const r of rows) {
      o.push(`<g class="tier" data-t="${r.ti}" data-y="${r1(r.y)}" data-h="${r1(r.h)}">`);
      o.push(`<rect class="row" x="${r1(M)}" y="${r1(r.y)}" width="${r1(W - 2 * M)}" height="${r1(r.h)}" fill="${T.row}"/>`);
      o.push(`<rect x="${r1(M)}" y="${r1(r.y)}" width="${r1(LW)}" height="${r1(r.h)}" fill="${r.color}"/>`);
      const { fs, lines } = r.name;
      const blockH = lines.length * fs * 1.08 + (r.descLines.length ? 6 * k + r.descLines.length * scene.DFS * 1.3 : 0);
      let ty = r.y + (r.h - blockH) / 2 + fs * 0.86;
      const cx = M + LW / 2;
      lines.forEach((l, j) => o.push(`<text x="${r1(cx)}" y="${r1(ty + j * fs * 1.08)}" font-size="${r1(fs)}" font-weight="800" text-anchor="middle" fill="${r.ink}">${esc(l)}</text>`));
      ty += (lines.length - 1) * fs * 1.08 + fs * 0.22 + 6 * k + scene.DFS;
      r.descLines.forEach((l, j) => o.push(`<text x="${r1(cx)}" y="${r1(ty + j * scene.DFS * 1.3)}" font-size="${r1(scene.DFS)}" text-anchor="middle" fill="${r.ink}" fill-opacity=".72">${esc(l)}</text>`));
      o.push('</g>');
    }

    // tiles
    o.push('<g class="items">');
    for (const p of scene.placed) {
      const { it } = p;
      const tip = it.note ? `${plainLabel(it.label)}${scene.lang === 'zh' ? labelSep(it.label, 'zh') : ': '}${it.note}` : plainLabel(it.label);
      o.push(`<g class="it${it.note ? ' has-note' : ''}" data-i="${p.num - 1}" data-t="${p.ti}" data-k="${p.k}" data-x="${r1(p.x)}" data-y="${r1(p.y)}" data-w="${r1(p.w)}" data-h="${r1(p.h)}"><title>${esc(tip)}</title>`);
      o.push(`<rect class="tile" x="${r1(p.x)}" y="${r1(p.y)}" width="${r1(p.w)}" height="${r1(p.h)}" rx="${r1(7 * k)}" fill="${T.tile}"${T.tileEdge ? ` stroke="${T.tileEdge}" stroke-width="${r1(1.2 * k)}"` : ''}/>`);
      const cx = p.x + p.w / 2;
      if (p.icon && !p.text) {
        o.push(`<text x="${r1(cx)}" y="${r1(p.y + p.h / 2 + scene.ICON_ONLY * 0.36)}" font-size="${r1(scene.ICON_ONLY)}" text-anchor="middle">${esc(p.icon)}</text>`);
      } else {
        const textH = p.lines.length * p.fs * 1.16;
        const blockH = (p.icon ? scene.ICON + 3 * k : 0) + textH;
        // with numbered tiles, the text is centred in the space below the number
        const skip = scene.explain && !p.icon ? scene.NUMH * 0.5 : 0;
        let top = p.y + skip + (p.h - skip - blockH) / 2;
        if (p.icon) {
          o.push(`<text x="${r1(cx)}" y="${r1(top + scene.ICON * 0.84)}" font-size="${r1(scene.ICON)}" text-anchor="middle">${esc(p.icon)}</text>`);
          top += scene.ICON + 3 * k;
        }
        p.lines.forEach((l, j) => o.push(`<text x="${r1(cx)}" y="${r1(top + j * p.fs * 1.16 + p.fs * 0.86)}" font-size="${r1(p.fs)}" font-weight="700" text-anchor="middle" fill="${T.tileInk}">${esc(l)}</text>`));
      }
      if (scene.explain) o.push(`<text x="${r1(p.x + 6 * k)}" y="${r1(p.y + 15 * k)}" font-size="${r1(11 * k)}" font-weight="700" fill="${T.tileMuted}">${p.num}</text>`);
      o.push('</g>');
    }
    o.push('</g>');

    // footer
    const FFS = scene.FFS;
    scene.footLines.forEach((l, i) => o.push(`<text x="${r1(M)}" y="${r1(scene.footY + i * FFS * 1.45)}" font-size="${r1(FFS)}" fill="${T.muted}">${esc(l)}</text>`));
    if (scene.credit) o.push(`<text x="${r1(W - M)}" y="${r1(scene.footY)}" font-size="${r1(FFS)}" fill="${T.muted}" text-anchor="end">${esc(scene.ui.credit)}</text>`);

    // explained list
    const E = scene.explainBlock;
    if (E) {
      o.push(`<line x1="${r1(M)}" y1="${r1(E.y + 1)}" x2="${r1(W - M)}" y2="${r1(E.y + 1)}" stroke="${T.muted}" stroke-opacity=".35"/>`);
      o.push(`<text x="${r1(M)}" y="${r1(E.y + 42 * k)}" font-size="${r1(22 * k)}" font-weight="800" fill="${T.ink}">${esc(scene.ui.explained)}</text>`);
      E.cols.forEach((col, ci) => {
        let yy = E.y + E.headH + 14 * k;
        const xc = M + ci * (E.colW + E.colGap);
        for (const e of col) {
          if (e.head) {
            yy += 8 * k;
            const color = rows[e.ti].color;
            o.push(`<rect x="${r1(xc)}" y="${r1(yy - E.EFS * 0.95)}" width="${r1(16 * k)}" height="${r1(16 * k)}" rx="${r1(3 * k)}" fill="${color}"/>`);
            e.lines.forEach((l, j) => o.push(`<text x="${r1(xc + 24 * k)}" y="${r1(yy + j * E.EFS * 1.3)}" font-size="${r1(E.EFS * 1.08)}" font-weight="800" fill="${T.ink}">${esc(l)}</text>`));
            yy += e.h - 8 * k;
            continue;
          }
          o.push(`<text x="${r1(xc)}" y="${r1(yy)}" font-size="${r1(E.EFS * 0.86)}" font-weight="700" fill="${T.muted}">${e.n}</text>`);
          // bold label, plain reason, muted source
          e.segs.forEach((line, j) => {
            const body = line.map(([st, x]) => (st === 'b' ? `<tspan font-weight="700">${esc(x)}</tspan>` : st === 'm' ? `<tspan fill="${T.muted}">${esc(x)}</tspan>` : esc(x))).join('');
            // a full-width opening mark is drawn in the right half of its box: pull the line back by half a character
            const pull = scene.lang === 'zh' && '（《「『【〔“‘'.includes(line[0]?.[1]?.[0]) ? E.EFS * 0.5 : 0;
            o.push(`<text x="${r1(xc + 30 * k - pull)}" y="${r1(yy + j * E.EFS * 1.4)}" font-size="${r1(E.EFS)}" fill="${T.ink}" xml:space="preserve">${body}</text>`);
          });
          yy += e.h;
        }
      });
    }
    o.push('</svg>');
    return o.join('\n');
  }

  /* ======================================================================== */
  /* Dragging tiles (in a browser)                                            */
  /* ======================================================================== */

  // Lets the tiles of a rendered tier list be dragged to another place. A press that does not move is a click.
  // onDrop(index, tier, position) gets the item's index in the rendered file, the tier it was dropped on and its
  // position there (counted without the item itself); onClick(index, element) gets clicks.
  function attachDrag(svg, { onDrop, onClick }) {
    const NS = 'http://www.w3.org/2000/svg';
    const num = (el, key) => Number(el.getAttribute(`data-${key}`));
    const box = (g) => ({ x: num(g, 'x'), y: num(g, 'y'), w: num(g, 'w'), h: num(g, 'h') });
    const gap = Number(svg.getAttribute('data-gap')) || 8;
    const toSvg = (e) => { const m = svg.getScreenCTM(); return m ? new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()) : { x: 0, y: 0 }; };
    let st = null;
    // where a tile dropped at point p would go: the tier under it, and the position among that tier's tiles
    const target = (p) => {
      const rows = [...svg.querySelectorAll('.tier')];
      let row = rows.find((r) => p.y >= num(r, 'y') - gap && p.y <= num(r, 'y') + num(r, 'h') + gap);
      if (!row && rows.length) row = p.y < num(rows[0], 'y') ? rows[0] : rows[rows.length - 1];
      if (!row) return null;
      const t = num(row, 't');
      const tiles = [...svg.querySelectorAll(`.it[data-t="${t}"]`)].filter((g) => g !== st.g).sort((a, b) => num(a, 'k') - num(b, 'k'));
      let pos = tiles.length;
      for (let j = 0; j < tiles.length; j++) {
        const b = box(tiles[j]);
        if (p.y < b.y - gap / 2 || (p.y <= b.y + b.h + gap / 2 && p.x < b.x + b.w / 2)) { pos = j; break; }
      }
      let cx, cy, ch;
      const th = st.box.h;
      if (pos < tiles.length) { const b = box(tiles[pos]); cx = b.x - gap / 2; cy = b.y; ch = b.h; }
      else if (tiles.length) { const b = box(tiles[tiles.length - 1]); cx = b.x + b.w + gap / 2; cy = b.y; ch = b.h; }
      else { cx = (Number(svg.getAttribute('data-x0')) || 0) - 2; cy = num(row, 'y') + (num(row, 'h') - th) / 2; ch = th; }
      return { t, pos, cx, cy, ch };
    };
    const end = () => {
      if (!st) return;
      st.ghost?.remove(); st.caret?.remove();
      st.g.style.opacity = '';
      svg.style.cursor = '';
      st = null;
    };
    svg.addEventListener('pointerdown', (e) => {
      const g = e.target.closest('.it');
      if (!g || e.button > 0) return;
      st = { g, i: num(g, 'i'), sx: e.clientX, sy: e.clientY, p0: toSvg(e), box: box(g), moving: false };
    });
    svg.addEventListener('pointermove', (e) => {
      if (!st) return;
      if (!st.moving) {
        if (Math.hypot(e.clientX - st.sx, e.clientY - st.sy) < 6) return;
        st.moving = true;
        try { svg.setPointerCapture(e.pointerId); } catch { /* not every browser captures on svg */ }
        st.ghost = st.g.cloneNode(true);
        st.ghost.removeAttribute('class');
        st.ghost.style.pointerEvents = 'none';
        st.ghost.style.opacity = '0.92';
        st.ghost.style.filter = 'drop-shadow(0 6px 10px rgba(0,0,0,.35))';
        st.caret = document.createElementNS(NS, 'rect');
        st.caret.setAttribute('width', '4');
        st.caret.setAttribute('rx', '2');
        st.caret.setAttribute('fill', svg.getAttribute('data-caret') || '#fff');
        st.caret.style.pointerEvents = 'none';
        svg.append(st.caret, st.ghost);
        st.g.style.opacity = '0.3';
        svg.style.cursor = 'grabbing';
      }
      e.preventDefault();
      const p = toSvg(e);
      st.ghost.setAttribute('transform', `translate(${p.x - st.p0.x} ${p.y - st.p0.y})`);
      st.to = target(p);
      if (st.to) {
        st.caret.setAttribute('x', String(st.to.cx - 2));
        st.caret.setAttribute('y', String(st.to.cy));
        st.caret.setAttribute('height', String(st.to.ch));
      }
    });
    svg.addEventListener('pointerup', (e) => {
      if (!st) return;
      const { moving, i, to, g } = st;
      end();
      if (!moving) { onClick?.(i, g, e); return; }
      if (to) onDrop?.(i, to.t, to.pos);
    });
    svg.addEventListener('pointercancel', end);
    svg.addEventListener('lostpointercapture', () => { if (st?.moving) end(); });
    // in a page that scrolls, a touch on a tile drags it instead of scrolling
    svg.querySelectorAll('.it').forEach((g) => { g.style.touchAction = 'none'; });
  }

  // Move one item, given the order before the move (see orderOf); returns the new order.
  function moveInOrder(order, item, tier, pos) {
    const out = order.map((list) => list.filter((i) => i !== item));
    if (!out[tier]) return order;
    out[tier].splice(clamp(pos, 0, out[tier].length), 0, item);
    return out;
  }

  /* ======================================================================== */
  /* HTML                                                                     */
  /* ======================================================================== */

  function renderHTML(scene, rawSvg, src = '', opts = {}) {
    const { theme: T, doc, lang } = scene;
    // the embedded source goes in as escaped text rather than CDATA, so nothing in it can look like markup
    const svg = rawSvg.replace(/<metadata([^>]*)><!\[CDATA\[([\s\S]*?)\]\]><\/metadata>/, (m, attrs, body) => `<metadata${attrs}>${esc(body.replace(/\]\]\]\]><!\[CDATA\[>/g, ']]>'))}</metadata>`);
    const zh = lang === 'zh';
    const ui = zh
      ? { lang: 'zh-CN', hint: '点格子看理由 · 拖动格子重新排名', close: '关闭', source: '来源：', paren: ['（', '）'], explained: '排名理由', made: '用 tierlist-anything 绘制 · 开源免费，AI 帮你做排行榜',
        reset: '还原', link: '复制链接', copySrc: '复制 .tier', copied: '已复制', moved: (n) => `你移动了 ${n} 项`, was: (t) => `原排名：${t}`,
        summary: (n, m, all) => `共 ${n} 项，分 ${m} 档${all ? '，每一项都有理由' : ''}。` }
      : { lang: 'en', hint: 'Click a tile for the reason · drag tiles to re-rank', close: 'Close', source: 'Source: ', paren: [' (', ')'], explained: 'The reasons', made: 'Made with tierlist-anything, a free, open-source AI tier list maker',
        reset: 'Reset', link: 'Copy link', copySrc: 'Copy .tier', copied: 'Copied', moved: (n) => `You moved ${n} item${n === 1 ? '' : 's'}`, was: (t) => `Ranked ${t} in the original`,
        summary: (n, m, all) => `${n} items in ${m} tiers${all ? ', each with a reason' : ''}.` };
    // for search results and link previews: the subtitle, then what the page holds
    const sub = plainLabel(doc.subtitle || '').trim();
    const summary = ui.summary(doc.items.length, doc.tiers.length, doc.items.length > 0 && doc.items.every((it) => it.note));
    const description = sub ? `${sub}${/[.!?。！？]$/.test(sub) ? '' : zh ? '。' : '.'}${zh ? '' : ' '}${summary}` : summary;
    // every reason as plain text under the picture (readable on a phone, searchable, copyable),
    // unless --explain already printed them into the picture
    const isUrl = (u) => /^https?:\/\/\S+$/.test(u);
    const list = scene.explain ? '' : `<section class="list" aria-label="${ui.explained}"><h2>${ui.explained}</h2>${doc.tiers.filter((t) => t.items.length).map((t) => `<h3><i style="background:${scene.rows[doc.tiers.indexOf(t)].color}"></i>${esc(t.name)}${t.desc ? ` <span>· ${esc(t.desc)}</span>` : ''}</h3>${t.items.map((it) => {
      const n = doc.items.indexOf(it) + 1;
      const src2 = !it.source ? '' : isUrl(it.source)
        ? `${zh ? '' : ' '}<a href="${esc(it.source)}" target="_blank" rel="noopener">${esc(it.sourceTitle || it.source.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}</a>`
        : `<span class="src">${ui.paren[0]}${esc(it.source)}${ui.paren[1]}</span>`;
      return `<p><span class="n">${n}</span><b>${esc(plainLabel(it.label))}</b>${it.note ? `${labelSep(it.label, lang)}${esc(it.note)}` : ''}${src2}</p>`;
    }).join('')}`).join('')}</section>`;
    const data = JSON.stringify({
      src: String(src),
      opts: { theme: scene.theme.id, explain: scene.explain ? 'on' : 'off', aspect: opts.aspect, width: scene.W, credit: scene.credit, tile: opts.tile },
      W: scene.W,
    }).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
    // a copy of this module, so the page can redraw the list after a tile is dragged
    const core = JSON.stringify(`(${factory.toString()})()`).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
    const dark = luminance(T.page) < 0.3;
    const panelBg = dark ? '#FFFFFF' : '#FFFFFF';
    return `<!doctype html>
<html lang="${ui.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(doc.title || 'Tier list')}</title>
<meta name="description" content="${esc(description)}">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(doc.title || 'Tier list')}">
<meta property="og:description" content="${esc(description)}">
<meta name="twitter:card" content="summary">
<meta name="generator" content="tierlist-anything ${VERSION}">
<style>
  html,body{margin:0;background:${T.page};color:${T.ink};font-family:${scene.font};}
  main{max-width:${scene.W}px;margin:0 auto;}
  main svg{display:block;width:100%;height:auto;user-select:none;-webkit-user-select:none;}
  .tierlist .it:hover .tile,.tierlist .it.on .tile{stroke:${T.caret};stroke-width:${r1(2.5 * scene.k)}px;}
  .tierlist .it{cursor:grab;}
  .panel{position:fixed;right:20px;bottom:20px;width:min(380px,calc(100vw - 40px));max-height:60vh;overflow:auto;background:${panelBg};color:#1A1A17;border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.35);padding:18px 20px 16px;display:none;z-index:3;}
  .panel.open{display:block;}
  .panel .lv{display:flex;align-items:center;gap:8px;font:700 12px/1.2 ${scene.font};color:#6B6860;}
  .panel .lv i{display:inline-block;min-width:22px;height:22px;padding:0 5px;box-sizing:border-box;border-radius:5px;font:800 13px/22px ${scene.font};font-style:normal;text-align:center;color:#1A1A17;}
  .panel .was{font:12px/1.4 ${scene.font};color:#8A8578;margin-top:4px;}
  .panel h2{font:800 21px/1.25 ${scene.font};margin:8px 0 8px;}
  .panel p{font:15px/1.55 ${scene.font};margin:0 0 10px;}
  .panel a{color:#1F6FB2;overflow-wrap:anywhere;font-size:13px;}
  .panel .x{position:absolute;right:10px;top:8px;border:0;background:none;font-size:22px;line-height:1;color:#8A8578;cursor:pointer;padding:6px;}
  .panel.top{top:16px;bottom:auto;}
  .panel.left{left:20px;right:auto;}
  .top{max-width:${scene.W}px;margin:0 auto;box-sizing:border-box;display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;padding:10px 16px;}
  .top .hint{flex:1;min-width:200px;font-size:12px;color:${T.muted};}
  .top .moved{font-size:12px;font-weight:700;color:${T.ink};}
  .bar{display:flex;flex-wrap:wrap;gap:8px;}
  .bar button{font:600 12px/1 ${scene.font};padding:9px 12px;border-radius:8px;border:1px solid ${dark ? 'rgba(255,255,255,.3)' : 'rgba(0,0,0,.18)'};background:${dark ? 'rgba(255,255,255,.06)' : '#FFFFFF'};color:${T.ink};cursor:pointer;}
  .bar button.hot{background:${T.ink};color:${T.page};border-color:${T.ink};}
  [hidden]{display:none !important;}
  .list{max-width:${scene.W}px;margin:0 auto;padding:8px 40px 40px;box-sizing:border-box;columns:2 380px;column-gap:44px;}
  .list h2{column-span:all;font:800 22px/1.2 ${scene.font};margin:24px 0 6px;}
  .list h3{display:flex;align-items:center;gap:8px;font:800 14px/1.3 ${scene.font};margin:16px 0 8px;break-after:avoid;}
  .list h3 i{width:14px;height:14px;border-radius:3px;flex:none;}
  .list h3 span{font-weight:500;color:${T.muted};}
  .list p{font:14px/1.5 ${scene.font};margin:0 0 9px;padding-left:30px;text-indent:-30px;break-inside:avoid;}
  .list .n{display:inline-block;width:30px;text-indent:0;font-size:12px;font-weight:700;color:${T.muted};}
  .list a,.list .src{color:${T.muted};}
  .list a{overflow-wrap:anywhere;}
  .made{max-width:${scene.W}px;margin:0 auto;padding:0 40px 40px;box-sizing:border-box;font-size:12px;color:${T.muted};}
  .made a{color:inherit;}
  .toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:${T.ink};color:${T.page};padding:9px 14px;border-radius:9px;font-size:13px;opacity:0;transition:opacity .2s;pointer-events:none;z-index:4;}
  .toast.on{opacity:1;}
  @media (max-width:640px){.panel{bottom:12px;right:12px;width:calc(100vw - 24px);}.list{padding:4px 16px 32px;}.made{padding:0 16px 32px;}}
</style>
</head>
<body>
<header class="top"><span class="hint">${ui.hint}</span><span class="moved" id="moved" hidden></span><span class="bar"><button id="reset" hidden>${ui.reset}</button><button id="link" class="hot" hidden>${ui.link}</button><button id="copy-src" hidden>${ui.copySrc}</button><button id="dl-svg">SVG</button><button id="dl-png">PNG</button></span></header>
<main id="stage">${svg}</main>
${list}
${scene.credit ? `<footer class="made"><a href="https://github.com/zszdsze/tierlist-anything">${esc(ui.made)}</a></footer>` : ''}
<div class="panel" id="panel" role="dialog" aria-live="polite"><button class="x" id="close" aria-label="${ui.close}">×</button><div class="lv" id="lv"></div><div class="was" id="was" hidden></div><h2 id="ttl"></h2><p id="note"></p><a id="src" target="_blank" rel="noopener"></a></div>
<div class="toast" id="toast"></div>
<script>
(() => {
  const DATA = ${data};
  const UI = ${JSON.stringify({ moved: '', copied: ui.copied, source: ui.source, paren: ui.paren }).replace(/</g, '\\u003c')};
  const moved = ${zh ? '(n) => `你移动了 ${n} 项`' : '(n) => `You moved ${n} item${n === 1 ? \'\' : \'s\'}`'};
  const was = ${zh ? '(t) => `原排名：${t}`' : '(t) => `Ranked ${t} in the original`'};
  const $ = (id) => document.getElementById(id);
  let core = null;
  try { core = new Function('return ' + ${core})(); } catch (e) { /* the picture still works without dragging */ }
  const stage = $('stage'), panel = $('panel');
  const orig = core ? core.parse(DATA.src) : null;
  const base = orig ? core.orderOf(orig) : null;
  let order = base, doc = orig, rows = null, cur = -1;
  const flat = () => order.flat();
  const changed = () => order && order.some((l, t) => l.length !== base[t].length || l.some((v, j) => v !== base[t][j]));
  const tierOfOrig = (idx) => base.findIndex((l) => l.includes(idx));
  const tierNow = (idx) => order.findIndex((l) => l.includes(idx));
  const colorOf = (t) => { const r = stage.querySelector('.tier[data-t="' + t + '"] rect:nth-of-type(2)'); return r ? r.getAttribute('fill') : '#ccc'; };
  let toastTimer;
  const toast = (m) => { const el = $('toast'); el.textContent = m; el.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('on'), 1400); };
  const copy = async (text) => { try { await navigator.clipboard.writeText(text); toast(UI.copied); } catch (e) { prompt('', text); } };
  // the panel sits bottom right; when that would cover the tile, it moves to another corner
  const place = (g) => {
    panel.classList.remove('top', 'left');
    if (!g) return;
    const r = g.getBoundingClientRect();
    const covers = () => { const p = panel.getBoundingClientRect(); return r.left < p.right && r.right > p.left && r.top < p.bottom && r.bottom > p.top; };
    for (const c of [[], ['top'], ['left'], ['top', 'left']]) { panel.classList.remove('top', 'left'); panel.classList.add(...c); if (!covers()) return; }
    panel.classList.remove('top', 'left');
  };
  const show = (shown, step) => {
    // shown: the item's index in the picture as drawn now; orig: its index in the original file
    const o = order ? flat()[shown] : shown;
    const it = (orig || { items: [] }).items[o];
    if (!it) return;
    const svg = stage.querySelector('svg');
    svg.querySelectorAll('.it.on').forEach((g) => g.classList.remove('on'));
    const g = svg.querySelector('.it[data-i="' + shown + '"]');
    if (g) { g.classList.add('on'); if (step) g.scrollIntoView({ block: 'nearest' }); }
    cur = shown;
    const t = order ? tierNow(o) : it.tier, t0 = orig.items[o].tier;
    const tier = orig.tiers[t];
    $('lv').innerHTML = '';
    const chip = document.createElement('i'); chip.textContent = tier.name; chip.style.background = colorOf(t);
    const cap = document.createElement('span'); cap.textContent = tier.desc || '';
    $('lv').append(chip, cap);
    $('was').hidden = t === t0;
    $('was').textContent = was(orig.tiers[t0].name);
    $('ttl').textContent = core.plainLabel(it.label);
    $('note').textContent = it.note || '';
    const a = $('src');
    const url = /^https?:\\/\\//.test(it.source || '');
    if (it.source) { a.textContent = UI.source + (it.sourceTitle || it.source); a.href = url ? it.source : '#'; a.style.display = url ? '' : 'none'; if (!url) $('note').textContent += UI.paren[0] + UI.source + it.source + UI.paren[1]; }
    else a.style.display = 'none';
    panel.classList.add('open');
    place(g);
  };
  const hide = () => { panel.classList.remove('open'); stage.querySelectorAll('.it.on').forEach((g) => g.classList.remove('on')); cur = -1; };
  const bind = () => {
    const svg = stage.querySelector('svg');
    if (!core) { svg.addEventListener('click', (e) => { const g = e.target.closest('.it'); if (g) show(Number(g.dataset.i)); }); return; }
    core.attachDrag(svg, {
      onClick: (i) => show(i),
      onDrop: (i, t, pos) => { order = core.moveInOrder(order, flat()[i], t, pos); hide(); draw(); },
    });
  };
  const draw = () => {
    const res = core.compile(core.arrange(DATA.src, order), DATA.opts);
    if (!res.ok) return;
    stage.innerHTML = res.svg;
    bind();
    // items now in another tier; when only the order inside tiers changed, the items that moved within them
    const across = flat().filter((o) => tierNow(o) !== tierOfOrig(o)).length;
    const n = !changed() ? 0 : across || Math.max(1, flat().filter((o) => order[tierNow(o)].indexOf(o) !== base[tierOfOrig(o)].indexOf(o)).length - 1);
    $('moved').hidden = $('reset').hidden = $('link').hidden = $('copy-src').hidden = !n;
    $('moved').textContent = n ? moved(n) : '';
    const hash = n ? '#r=' + core.encodeOrder(order) : '';
    try { history.replaceState(null, '', location.pathname + location.search + hash); } catch (e) { /* file pages may refuse */ }
  };
  $('close').onclick = hide;
  $('reset').onclick = () => { order = base; hide(); draw(); };
  $('link').onclick = () => copy(location.href);
  $('copy-src').onclick = () => copy(core.arrange(DATA.src, order));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hide();
    const n = (orig || { items: [] }).items.length;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); show(Math.min(n - 1, cur + 1), true); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); show(Math.max(0, cur - 1), true); }
  });
  const name = (document.title || 'tier list').replace(/[\\\\/:*?"<>|]+/g, '').trim() || 'tier list';
  const save = (blob, ext) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name + '.' + ext; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  const raw = () => { const svg = stage.querySelector('svg'); const c = svg.cloneNode(true); c.querySelectorAll('.on').forEach((g) => g.classList.remove('on')); c.querySelectorAll('[style]').forEach((el) => el.removeAttribute('style')); return { text: new XMLSerializer().serializeToString(c), w: Number(svg.getAttribute('width')), h: Number(svg.getAttribute('height')) }; };
  $('dl-svg').onclick = () => save(new Blob([raw().text], { type: 'image/svg+xml' }), 'svg');
  $('dl-png').onclick = () => {
    const r = raw(), img = new Image();
    img.onload = () => { const c = document.createElement('canvas'); c.width = r.w * 2; c.height = r.h * 2; const x = c.getContext('2d'); x.scale(2, 2); x.drawImage(img, 0, 0); c.toBlob((b) => save(b, 'png')); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(r.text);
  };
  // a shared link carries its order after #r=
  const m = /^#r=([0-9a-z.-]*)$/.exec(location.hash);
  if (core && m) { const o = core.decodeOrder(m[1], orig); if (o) { order = o; draw(); } else bind(); }
  else bind();
  document.documentElement.dataset.ready = '1';
})();
</script>
</body>
</html>
`;
  }

  /* ======================================================================== */
  /* One call                                                                 */
  /* ======================================================================== */

  // diagnostics in line order; the ones about the whole file come last
  const byLine = (list) => list.map((d, i) => [d, i]).sort(([a, i], [b, j]) => (a.line ?? Infinity) - (b.line ?? Infinity) || i - j).map(([d]) => d);

  function compile(src, opts = {}) {
    const doc = parse(src);
    const errors = doc.diagnostics.filter((d) => d.level === 'error');
    if (errors.length) return { ok: false, diagnostics: byLine(doc.diagnostics), svg: '', scene: null, stats: null };
    wideMarks = docLang(doc) === 'zh';
    let scene, svg;
    try {
      scene = layout(doc, opts);
      svg = renderSVG(scene, src);
    } finally { wideMarks = false; }
    const diagnostics = byLine([...doc.diagnostics, ...scene.diagnostics]);
    const stats = {
      tiers: doc.tiers.length, items: doc.items.length, perTier: doc.tiers.map((t) => t.items.length),
      lines: scene.rows.map((r) => r.lines.length), size: { width: scene.W, height: scene.H },
    };
    return { ok: true, diagnostics, svg, scene, stats };
  }

  return {
    VERSION, THEMES, THEME_ALIAS, COLORS, resolveTheme, resolveColor, parseAspect, splitBars, splitIcon, textWidth, plainLabel, wrapLabel,
    parse, docLang, layout, renderSVG, renderHTML, compile, orderOf, arrange, encodeOrder, decodeOrder, moveInOrder, attachDrag,
  };
}

const core = factory();
export const {
  VERSION, THEMES, THEME_ALIAS, COLORS, resolveTheme, resolveColor, parseAspect, splitBars, splitIcon, textWidth, plainLabel, wrapLabel,
  parse, docLang, layout, renderSVG, renderHTML, compile, orderOf, arrange, encodeOrder, decodeOrder, moveInOrder, attachDrag,
} = core;
export default core;
