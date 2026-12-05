import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  parse, compile, wrapLabel, plainLabel, renderHTML, splitIcon, arrange, orderOf, encodeOrder, decodeOrder, moveInOrder, resolveColor, resolveTheme, THEMES, docLang,
} from '../skills/tierlist/scripts/tierlist-core.mjs';
import { TEMPLATES } from '../skills/tierlist/scripts/templates.mjs';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const CLI = path.join(root, 'skills/tierlist/scripts/tierlist.mjs');
const cli = (args, input) => spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8', input });
const codes = (res, level) => res.diagnostics.filter((d) => !level || d.level === level).map((d) => d.code);

const SAMPLE = `# Editors
> Ranked by how fast you can get going

theme: classic
// a comment between settings

## S [blue] | Daily drivers
- VS Code | Everything is an extension away. | https://code.visualstudio.com
- Vim | Fast once your fingers know it,
  and it is on every server.

## A | Good
1. Zed | Quick, and built for pairing.
2. 🦊 Fox editor | An emoji first becomes the picture.

## B
- Notepad | Opens instantly, does nothing else.

## F | Avoid
`;

test('parse: title, subtitle, tiers with colours and captions, items with reasons and sources', () => {
  const doc = parse(SAMPLE);
  assert.equal(doc.title, 'Editors');
  assert.equal(doc.subtitle, 'Ranked by how fast you can get going');
  assert.deepEqual(doc.tiers.map((t) => [t.name, t.color, t.desc]), [['S', 'blue', 'Daily drivers'], ['A', '', 'Good'], ['B', '', ''], ['F', '', 'Avoid']]);
  assert.equal(doc.items.length, 5);
  assert.equal(doc.items[0].source, 'https://code.visualstudio.com');
  assert.equal(doc.items[1].note, 'Fast once your fingers know it, and it is on every server.');
  assert.equal(doc.items[1].end, doc.items[1].ln + 1, 'an indented line belongs to its item');
  assert.equal(doc.items[2].label, 'Zed', 'numbered lists work');
  assert.deepEqual(doc.options, { theme: 'classic' });
});

test('parse: Chinese full-width bars and colons, 1、 lists, titled links', () => {
  const doc = parse('# 妖怪\n> 按离吃到唐僧肉有多近排\ntheme：paper\n## 夯 ｜ 差一点就成了\n1、 黄袍怪 ｜ 把唐僧变成了老虎。 ｜ [第三十回](https://zh.wikisource.org/wiki/西遊記/第030回)\n');
  assert.equal(doc.options.theme, 'paper');
  assert.equal(doc.tiers[0].desc, '差一点就成了');
  assert.equal(doc.items[0].label, '黄袍怪');
  assert.equal(doc.items[0].sourceTitle, '第三十回');
  assert.equal(docLang(doc), 'zh');
});

test('lint: the messages a writer needs', () => {
  const dup = compile('# T\n> by x\n## S\n- A | a\n- a | again\n## B\n- C | c\n## C\n- D | d\n');
  assert.ok(codes(dup, 'warn').includes('duplicate'));
  assert.ok(codes(compile('- A | a\n- B | b\n'), 'warn').includes('tier-name'), 'items before any heading');
  assert.ok(codes(compile('# T\n> x\nshape: round\n## S\n- A | a\n'), 'warn').includes('option'));
  assert.ok(codes(compile('# T\n> x\n## S [chartreuse]\n- A | a\n'), 'warn').includes('color'));
  assert.ok(codes(compile('# T\n> x\n## S\n- A | a\n## F\n'), 'info').includes('empty-tier'));
  assert.ok(codes(compile('# T\n## S\n- A | a\n'), 'info').includes('criterion'), 'no subtitle');
  assert.ok(codes(compile('# T\n> x\n## S\n- A\n- B\n'), 'info').includes('reasons'));
  assert.equal(compile('# T\n> x\n').ok, false);
  assert.ok(codes(compile('# T\n> x\n## S\n- A | a | b | c\n'), 'warn').includes('separator'));
  assert.ok(codes(compile('# T\n> x\nwidth: wide\n## S\n- A | a\n'), 'warn').includes('option'));
  assert.ok(codes(compile('# T\n> x\ntile: huge\n## S\n- A | a\n'), 'warn').includes('option'));
});

test('templates pass check --strict in both languages', () => {
  for (const lang of ['en', 'zh']) {
    for (const [kind, src] of Object.entries(TEMPLATES[lang])) {
      const res = compile(src);
      assert.ok(res.ok, `${lang}/${kind}`);
      assert.deepEqual(codes(res, 'warn'), [], `${lang}/${kind} has no warnings`);
      assert.deepEqual(codes(res, 'error'), []);
    }
  }
  assert.deepEqual(Object.keys(TEMPLATES.en), Object.keys(TEMPLATES.zh));
});

test('splitIcon: a leading emoji becomes the picture', () => {
  assert.deepEqual(splitIcon('🥐 Croissant'), { icon: '🥐', text: 'Croissant' });
  assert.deepEqual(splitIcon('🇯🇵 Japan'), { icon: '🇯🇵', text: 'Japan' });
  assert.deepEqual(splitIcon('👩‍💻 Developer'), { icon: '👩‍💻', text: 'Developer' });
  assert.deepEqual(splitIcon('🍕'), { icon: '🍕', text: '' });
  assert.deepEqual(splitIcon('©2024 Corp'), { icon: '', text: '©2024 Corp' });
  assert.deepEqual(splitIcon('1st place'), { icon: '', text: '1st place' });
  assert.deepEqual(splitIcon('Python 🐍'), { icon: '', text: 'Python 🐍' });
});

test('arrange: items move with their own lines; everything else stays put', () => {
  const doc = parse(SAMPLE);
  const order = orderOf(doc);
  assert.deepEqual(order, [[0, 1], [2, 3], [4], []]);
  // Vim (with its indented line) to F, Notepad to the front of S
  const moved = moveInOrder(moveInOrder(order, 1, 3, 0), 4, 0, 0);
  assert.deepEqual(moved, [[4, 0], [2, 3], [], [1]]);
  const src = arrange(SAMPLE, moved);
  const again = parse(src);
  assert.deepEqual(again.tiers.map((t) => t.items.map((it) => it.label)), [['Notepad', 'VS Code'], ['Zed', '🦊 Fox editor'], [], ['Vim']]);
  assert.equal(again.items.find((it) => it.label === 'Vim').note, 'Fast once your fingers know it, and it is on every server.');
  assert.ok(src.includes('// a comment between settings') && src.includes('theme: classic') && src.includes('> Ranked by how fast'));
  assert.equal(arrange(SAMPLE, order).split('\n').filter((l) => l.trim()).join('\n'), SAMPLE.split('\n').filter((l) => l.trim()).join('\n'), 'the same order gives the same lines');
  // items before the first heading
  const bare = '- A | a\n- B | b\n## C\n- D | d\n';
  assert.deepEqual(parse(arrange(bare, [[1], [2, 0]])).tiers.map((t) => t.items.map((it) => it.label)), [['B'], ['D', 'A']]);
});

test('order links: encode, decode, and refuse anything that does not place every item once', () => {
  const doc = parse(SAMPLE);
  const order = [[4, 0], [2, 3], [], [1]];
  const s = encodeOrder(order);
  assert.equal(s, '4-0.2-3..1');
  assert.deepEqual(decodeOrder(s, doc), order);
  assert.equal(decodeOrder('4-0.2-3.1', doc), null, 'wrong number of tiers');
  assert.equal(decodeOrder('4-0.2-3..', doc), null, 'an item missing');
  assert.equal(decodeOrder('4-0.2-3..1-1', doc), null, 'an item twice');
  assert.equal(decodeOrder('4-0.2-3..z', doc), null, 'no such item');
  const big = Array.from({ length: 40 }, (_, i) => i);
  assert.deepEqual(encodeOrder([big]).split('-').map((x) => parseInt(x, 36)), big);
});

test('layout: square tiles that widen for long names, one-line tier names, colours in order', () => {
  const res = compile('# T\n> x\n## S\n- Go | short\n- Retrieval-augmented generation | long\n## 人上人\n- 拉面 | 好\n## NPC [#202020]\n- C | c\n## D [green]\n- D | d\n');
  const { scene } = res;
  const go = scene.placed.find((p) => p.it.label === 'Go');
  const rag = scene.placed.find((p) => p.it.label.startsWith('Retrieval'));
  assert.equal(go.w, scene.TH, 'a short name keeps a square tile');
  assert.ok(rag.w > scene.TH && rag.lines.length <= 3, 'a long name widens its tile');
  assert.deepEqual(scene.rows[1].name.lines, ['人上人'], 'a three-character tier name stays on one line');
  assert.equal(scene.rows[0].color, THEMES.classic.ramp[0]);
  assert.equal(scene.rows[1].color, THEMES.classic.ramp[1], 'tiers without a colour take the ramp in order');
  assert.equal(scene.rows[2].color, '#202020');
  assert.equal(scene.rows[2].ink, '#FFFFFF', 'a dark tier colour gets white text');
  assert.equal(scene.rows[3].color, THEMES.classic.ramp[5]);
  assert.equal(resolveColor('teal', resolveTheme('light')), THEMES.light.ramp[6]);
  const long = compile('# T\n> x\n## S\n- Supercalifragilisticexpialidocious and then some more words to make it far too long for any tile at all, even the widest one there is | x\n');
  assert.ok(codes(long, 'warn').includes('label'));
});

test('layout: aspect stretches the rows; explain adds the reasons; many items get smaller tiles', () => {
  const src = TEMPLATES.en.food;
  const plain = compile(src), tall = compile(src, { aspect: '3:4' }), ex = compile(src, { explain: true });
  assert.equal(tall.scene.H, Math.ceil(1280 / 0.75));
  assert.ok(ex.scene.H > plain.scene.H && ex.svg.includes('The reasons'));
  assert.ok(codes(compile(src, { aspect: '4:1' }), 'info').includes('aspect'), 'too flat: keeps its height and says so');
  const many = `# Many\n> x\n## S\n${Array.from({ length: 80 }, (_, i) => `- Item ${i} | r`).join('\n')}\n`;
  assert.ok(compile(many).scene.TH < plain.scene.TH);
  assert.ok(compile(src, { tile: 'large' }).scene.TH > compile(src, { tile: 'small' }).scene.TH);
  assert.ok(tall.scene.TH > plain.scene.TH, 'a tall shape gets bigger tiles, not just taller rows');
});

test('layout: one text size per list, sizes that avoid lonely tiles, bigger tiles for short lists', () => {
  const papers = '# P\n> x\n## S\n- Attention Is All You Need | a\n- GPT-3 | b\n- InstructGPT | c\n- DeepSeek-R1 | d\n- Chinchilla | e\n## A\n- FlashAttention | f\n- /code-review | g\n- Claude in Chrome | h\n';
  const { scene } = compile(papers);
  assert.equal(new Set(scene.placed.map((p) => p.fs)).size, 1, 'every tile uses the same text size');
  const tile = (name) => scene.placed.find((p) => p.it.label === name);
  assert.deepEqual(tile('Claude in Chrome').lines, ['Claude in', 'Chrome'], 'lines are evened out');
  assert.equal(tile('/code-review').lines.length, 1, 'a command is never broken');
  assert.ok(scene.TH > 96 * 0.99, 'a short list keeps or grows its tiles');
  // 11 items in one tier wrap at the medium size; a slightly smaller size fits them on one line
  const ten = `# T\n> x\n## S\n${Array.from({ length: 11 }, (_, i) => `- Feature ${i} | r`).join('\n')}\n## A\n- One | r\n`;
  const t = compile(ten).scene;
  assert.equal(t.rows[0].lines.length, 1, 'the size is picked so no tile sits alone on a second line');
  assert.ok(t.TH < 96);
  assert.equal(compile(ten, { tile: 'medium' }).scene.rows[0].lines.length, 2);
  assert.ok(codes(compile(ten, { tile: 'medium' }), 'info').includes('orphan'), 'a lonely tile at a fixed size gets a note');
});

test('text: names wrap at hyphens and CamelCase only when they must; \\n joins back correctly', () => {
  assert.deepEqual(wrapLabel('FlashAttention', 17, 78).lines, ['Flash', 'Attention']);
  assert.deepEqual(wrapLabel('Chain-of-Thought', 17, 78).lines, ['Chain-of-', 'Thought']);
  assert.deepEqual(wrapLabel('Chinchilla', 17, 200).lines, ['Chinchilla']);
  assert.deepEqual(wrapLabel('灵感大王', 17, 50).lines, ['灵感', '大王'], 'four Chinese characters break 2 + 2');
  assert.equal(plainLabel('Attention Is\nAll You Need'), 'Attention Is All You Need');
  assert.equal(plainLabel('Chain-of-\nThought'), 'Chain-of-Thought');
  assert.equal(plainLabel('灵感\n大王'), '灵感大王');
  const zh = parse('# 测试\n> 副标题\n\n页脚：脚注\n比例：3:4\n格子：大\n主题：纸张\n\n## 夯\n- 孙悟空 | 理由\n');
  assert.deepEqual(zh.options, { footnote: '脚注', aspect: '3:4', tile: '大', theme: '纸张' }, 'settings can be written in Chinese');
  assert.equal(zh.diagnostics.filter((d) => d.level === 'warn').length, 0);
});

test('svg: escapes text, carries the source, marks tiles for dragging', () => {
  const res = compile('# A <b> & "c"\n> x\n## S\n- <script> | a & b\n');
  // the source rides along inside CDATA (inert); everything drawn is escaped
  assert.ok(!res.svg.replace(/<metadata[\s\S]*?<\/metadata>/, '').includes('<script>'));
  assert.ok(res.svg.includes('&lt;script&gt;'));
  assert.ok(res.svg.includes('<metadata id="tierlist-source"'));
  assert.match(res.svg, /<g class="it has-note" data-i="0" data-t="0" data-k="0" data-x="[\d.]+" data-y="[\d.]+" data-w="[\d.]+" data-h="[\d.]+">/);
  assert.match(res.svg, /<g class="tier" data-t="0" data-y="[\d.]+" data-h="[\d.]+">/);
});

test('html: carries a working copy of the renderer, safely embedded', () => {
  const src = `${SAMPLE}\n// a tricky comment: </script><!-- <script>\n`;
  const res = compile(src);
  const html = renderHTML(res.scene, res.svg, src);
  const script = html.slice(html.lastIndexOf('<script>') + 8, html.lastIndexOf('</script>'));
  assert.ok(!/<\/script|<!--/i.test(script), 'nothing in the script can end it early');
  const m = /new Function\('return ' \+ ("(?:[^"\\]|\\.)*")\)/.exec(script);
  assert.ok(m, 'the renderer is embedded as a string');
  const copy = new Function(`return ${JSON.parse(m[1])}`)();
  assert.equal(copy.compile(src).svg, res.svg, 'the embedded copy draws the same picture');
  assert.ok(html.includes('<meta name="description" content="Ranked by how fast you can get going. 5 items in 4 tiers, each with a reason.">'));
  assert.ok(html.includes('github.com/zszdsze/tierlist-anything'));
  assert.ok(!renderHTML(compile(src, { credit: false }).scene, res.svg, src).includes('<footer class="made">'));
});

test('cli: render, check, new, themes, bad options', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tierlist-test-'));
  const f = path.join(dir, 'food.tier');
  fs.writeFileSync(f, TEMPLATES.en.food);
  const r = cli(['render', f]);
  assert.equal(r.status, 0, r.stderr);
  assert.ok(fs.existsSync(path.join(dir, 'food.svg')) && fs.existsSync(path.join(dir, 'food.html')));
  const c = cli(['check', f, '--json']);
  assert.equal(JSON.parse(c.stdout).stats.items, 9);
  assert.equal(cli(['check', '-', '--strict'], TEMPLATES.zh.food).status, 0);
  assert.equal(cli(['new', 'food', '--lang', 'zh']).stdout, TEMPLATES.zh.food);
  assert.match(cli(['themes']).stdout, /classic[\s\S]*light[\s\S]*paper/);
  assert.equal(cli(['render', f, '--aspect', 'tall']).status, 2);
  assert.equal(cli(['render', f, '--tile', 'huge']).status, 2);
  assert.equal(cli(['check', path.join(dir, 'missing.tier')]).status, 2);
  fs.writeFileSync(path.join(dir, 'bad.tier'), '# nothing\n');
  assert.equal(cli(['render', path.join(dir, 'bad.tier')]).status, 1);
  fs.rmSync(dir, { recursive: true, force: true });
});
