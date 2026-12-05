// Share tags for the example pages of the Pages site: a 1200×630 card (assets/share/<name>.jpg, cut from the top
// of the example image by scripts/share-cards.py) and the page's canonical URL, so a link pasted into X, Reddit,
// Slack or WeChat shows the chart instead of a bare link.
//   node scripts/share-meta.mjs <site folder> <site URL ending in />
import fs from 'node:fs';
import path from 'node:path';

const [,, site, base] = process.argv;
if (!site || !/^https:\/\/.+\/$/.test(base || '')) { console.error('usage: node scripts/share-meta.mjs <site folder> <site URL ending in />'); process.exit(2); }
const dir = path.join(site, 'examples');
let n = 0;
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.html'))) {
  const name = f.slice(0, -'.html'.length);
  const card = path.join('assets', 'share', `${name}.jpg`);
  if (!fs.existsSync(card)) { console.log(`no card for ${f}`); continue; }
  fs.mkdirSync(path.join(site, 'share'), { recursive: true });
  fs.copyFileSync(card, path.join(site, 'share', `${name}.jpg`));
  const url = `${base}examples/${encodeURI(f)}`, img = `${base}share/${encodeURI(name)}.jpg`;
  const file = path.join(dir, f);
  let html = fs.readFileSync(file, 'utf8').replace(/<meta name="twitter:card" content="summary">\n?/, '');
  const title = /<meta property="og:title" content="([^"]*)">/.exec(html)?.[1] || '';
  const tags = [
    `<link rel="canonical" href="${url}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${img}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="${title}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:image" content="${img}">`,
  ].join('\n');
  html = html.replace('</head>', `${tags}\n</head>`);
  fs.writeFileSync(file, html);
  n++;
}
console.log(`share tags on ${n} page(s)`);
