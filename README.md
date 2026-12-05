<p align="center">
  <a href="https://zszdsze.github.io/tierlist-anything/examples/claude-code.html">
    <img src="examples/claude-code.webp" alt="The Claude Code Features Tier List: Claude Code's features ranked from S to D by how much they change a working day, each tile with the reason it is in its tier.">
  </a>
</p>

<h3 align="center">Turn anything into a tier list.</h3>

<p align="center">
An agent skill for <b>Claude Code</b>, <b>Codex</b>, <b>Cursor</b>, <b>Gemini CLI</b>, <b>OpenCode</b> and any agent that reads Agent Skills.<br>
Your agent researches any topic and ranks it from S to D, with a reason for every pick. Readers drag the tiles to argue back.
</p>

<p align="center">
  <a href="https://agentskills.io"><img src="https://img.shields.io/badge/Agent_Skill-tierlist-1A1A17?style=flat-square" alt="Agent Skill"></a>
  <a href="#install"><img src="https://img.shields.io/badge/Claude_Code-plugin-D97757?style=flat-square" alt="Claude Code plugin"></a>
  <img src="https://img.shields.io/badge/dependencies-0-1A1A17?style=flat-square" alt="Zero dependencies">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-1A1A17?style=flat-square" alt="MIT license"></a>
  <a href="https://github.com/zszdsze/tierlist-anything/actions/workflows/ci.yml"><img src="https://github.com/zszdsze/tierlist-anything/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
</p>

<p align="center">
  <a href="https://zszdsze.github.io/tierlist-anything/"><b>Live playground</b></a> ·
  <a href="#gallery">Gallery</a> ·
  <a href="#install">Install</a> ·
  <a href="#what-can-you-rank">Ideas</a> ·
  <a href="#the-tier-format">Format</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="README.zh-CN.md">简体中文</a>
</p>

---

Ask your agent for a tier list of anything: frameworks, models, papers, tools, games, characters, foods, your own team's services. It works out **what to rank by** and says so in the subtitle, researches every candidate, places each one in a tier, and writes **one sentence on why it is there**. The bundled renderer draws the classic tier list: coloured tier labels on the left, tiles in rows, an emoji picture on any tile that starts with one.

Every list is also an HTML page that people can argue with. Click a tile for its reason and source; **drag tiles to re-rank**; the page counts what you moved, remembers where the original put each tile, and puts your order in a link you can send back.

<p align="center">
  <img src="assets/demo.gif" width="760" alt="Animation: on the HTML page of The Breakfast Tier List, the Cold pizza tile is dragged from tier D up to the front of tier S. The note 'You moved 1 item' and the buttons Reset and Copy link appear, and clicking the tile opens its panel: tier S, Perfect mornings, Ranked D in the original, Cold pizza, A legend of student life, and a tired one.">
  <br><sub>Disagree? Drag the tile, copy the link, send it back.</sub>
</p>

```text
/tierlist the Python web frameworks, ranked for a solo developer shipping a side project
```

The list at the top is [`examples/claude-code.tier`](examples/claude-code.tier): every tile carries a reason checked against the docs. Click it for the interactive page.

## Quick start

```bash
npx skills add zszdsze/tierlist-anything
```

Then, in Claude Code (or `$tierlist` in Codex):

```text
/tierlist the vector databases, for a small team that wants to self-host
/tierlist the papers to read to understand LLMs, best first
/tierlist 西游记妖怪 从夯到拉，按离吃到唐僧肉有多近排
```

No API keys, no `npm install`. The renderer is one zero-dependency JavaScript file that runs on Node 18+ (and in the browser).

## Gallery

<table>
  <tr>
    <td width="50%"><a href="https://zszdsze.github.io/tierlist-anything/examples/ai-papers.html"><img src="examples/ai-papers.webp" alt="The AI Papers Tier List: the papers to read to understand LLMs, ranked."></a></td>
    <td width="50%"><a href="https://zszdsze.github.io/tierlist-anything/examples/xiyouji.html"><img src="examples/xiyouji.webp" alt="西游记妖怪 从夯到拉: the monsters of Journey to the West ranked in Chinese meme tiers."></a></td>
  </tr>
  <tr>
    <td><sub><b>A reading order.</b> The AI Papers Tier List: what to read first to understand LLMs, each tile with the paper's authors, year and link. <a href="examples/ai-papers.tier">source</a></sub></td>
    <td><sub><b>从夯到拉.</b> The monsters of Journey to the West, ranked in the Chinese meme tiers 夯 / 顶级 / 人上人 / NPC / 拉完了 by how close they came to eating Tang Sanzang, each with its chapter. <a href="examples/xiyouji.tier">source</a></sub></td>
  </tr>
  <tr>
    <td><a href="examples/claude-code-explained.webp"><img src="examples/claude-code-explained.webp" alt="The Claude Code Features Tier List with --explain: numbered tiles and every reason printed underneath in two columns."></a></td>
    <td><a href="https://zszdsze.github.io/tierlist-anything/examples/breakfast.html"><img src="examples/breakfast.webp" alt="The Breakfast Tier List: emoji tiles from Croissant in S to Cold pizza in D."></a></td>
  </tr>
  <tr>
    <td><sub><b>Explained.</b> With <code>--explain</code>, the tiles are numbered and every reason is printed under the list, so one image carries the argument.</sub></td>
    <td><sub><b>Emoji tiles.</b> Start a name with an emoji and it becomes the tile's picture. <a href="examples/breakfast.tier">source</a></sub></td>
  </tr>
</table>

Open any of them in the [playground](https://zszdsze.github.io/tierlist-anything/), or as a page of its own: click a tile for the reason, drag the tiles into your order, and copy the link.

## What can you rank?

Anything people have opinions about. The trick is to say what you rank by:

| Tier list | Ranked by | Try |
| --- | --- | --- |
| Tools and libraries | how much they help a given reader | `/tierlist the JavaScript test runners, for a team moving off Jest` |
| AI models and tools | what they are good for, as of this month | `/tierlist the coding agents, for someone who lives in the terminal` |
| Papers, books, courses | a reading order for a topic | `/tierlist the papers to read to understand diffusion models` |
| Your own stack | what to keep, fix or replace | `/tierlist the services in this repo, by how much they would hurt if they went down` |
| Languages and frameworks | a stated use case | `/tierlist programming languages for a first job in data` |
| Characters and stories | what the source text can settle | `/tierlist 三国武将 从夯到拉，按演义里的战绩排` |
| Games | a stated goal | `/tierlist the Pokémon starters, for a first playthrough` |
| Food, places, anything fun | taste, with reasons | `/tierlist breakfast foods` |

## Install

**Claude Code (plugin)**

```bash
claude plugin marketplace add zszdsze/tierlist-anything
claude plugin install tierlist@tierlist-anything
```

**Any agent (Claude Code, Codex, Cursor, Gemini CLI, OpenCode, …) with the skills CLI**

```bash
npx skills add zszdsze/tierlist-anything
```

**Let your agent install it.** Paste this into any coding agent:

> Install the tierlist skill: read https://raw.githubusercontent.com/zszdsze/tierlist-anything/main/INSTALL.md and follow it.

**By hand.** Copy [`skills/tierlist`](skills/tierlist) into your agent's skills folder, for example `~/.claude/skills/tierlist` for Claude Code or `~/.agents/skills/tierlist` for Codex.

**Just the renderer**, no agent:

```bash
npx github:zszdsze/tierlist-anything render list.tier --png
```

PNG export drives a local Chrome, Edge, Brave or Chromium in headless mode. Without one you still get the SVG and the interactive HTML (which has its own PNG button).

## The .tier format

A tier list is a short Markdown-like file. Tiers are `##` headings, best first; items are list items.

```markdown
# The Python Web Framework Tier List
> Ranked for a solo developer shipping a side project

footnote: As of December 2026

## S | Reach for it first
- Django | Admin, auth, ORM and migrations in the box: the side project ships this weekend.
- FastAPI | Type hints become validation and API docs for free. | https://fastapi.tiangolo.com

## A | Great for the right job
- Flask | Small and clear; you add the parts you need.

## C | Only if you must
- 🐢 CGI scripts | One process per request, and nobody to ask for help.
```

- `- Name | reason | source`. Only the name is drawn on the tile; the reason appears when someone clicks it, and under the list with `--explain`. A URL source becomes a link. An emoji at the start of the name becomes the tile's picture. An indented line under an item continues its reason.
- `## Name [colour] | caption`. Tiers take the classic colours in order (red, orange, gold, yellow, lime, …); `[green]` or `[#7FBFFF]` picks one. The caption is a few words under the tier's name.
- `theme:` (`classic`, `light`, `paper`), `footnote:`, `explain: on`, `aspect: 3:4` (a tall image for social feeds), `tile: small|medium|large`, `width: 1600`, `lang: zh`, `credit: off`.
- Chinese works as typed: `｜` and `：` are understood, and `夯 / 顶级 / 人上人 / NPC / 拉完了` fit in their cells.

Full reference: [skills/tierlist/references/syntax.md](skills/tierlist/references/syntax.md). Recipes for different kinds of lists: [recipes.md](skills/tierlist/references/recipes.md).

## CLI

```text
tierlist render <file.tier> [-o out.svg|out.html|out.png] [--theme NAME] [--png] [--explain] [--aspect 3:4] [--tile SIZE] [--scale N] [--open]
tierlist check  <file.tier> [--json] [--strict]
tierlist png    <file.tier> [-o out.png] [--scale N] [--theme NAME] [--explain] [--aspect 3:4]
tierlist new    <basic|food> [--lang zh] [-o file.tier]
tierlist themes
```

`tierlist check` is the agent's feedback loop. It reports duplicates, names too long for a tile, items without reasons, missing criteria and lopsided tiers, each with the fix:

```text
warn  frameworks.tier:9 "Flask" appears twice (lines 6 and 9). Rank each thing once. [duplicate]
note  1 of 5 items has no reason ("Bottle"). The top and bottom tiers need one most: they are the ones people argue about. [reasons]
ok · 0 error(s), 1 warning(s), 1 note(s) · 5 items in 3 tiers (2 2 1), lines of tiles per tier 1 1 1
```

## How it works

1. **Parse.** The `.tier` file becomes tiers and items, each with its reason, source and picture.
2. **Fit the tiles.** Every tile is a square first. A name that does not fit shrinks a little, breaks onto two or three lines at the most even point (at a space, or between Chinese characters, never before a closing mark), and only then makes its tile wider. Anything still too long is cut off, and `check` says so.
3. **Fit the tier names.** A tier's name is set as large as its cell allows on one line, then wrapped; captions sit underneath.
4. **Fill the rows.** Tiles flow left to right in your order and wrap onto as many lines as a tier needs. The tile size is picked from the number of items, so a short list gets big tiles and a long one still fits on a page. `--aspect 3:4` stretches the rows to the shape a feed wants.
5. **Explain.** The HTML page shows a tile's reason and source when you click it, and lists them all under the picture. `--explain` numbers the tiles and prints every reason under the list in two columns.
6. **Re-rank.** The page holds a copy of the renderer. Dragging a tile rewrites the `.tier` text with the new order (comments, settings and continuation lines stay where they were) and redraws the list; the order also goes into the page's address as `#r=…`, so a link restores it.
7. **Lint and look.** `check` turns problems into plain-language fixes; the skill tells the agent to state its criterion, verify every fact, render a PNG, look at it and iterate.

## What it runs

Everything stays on your machine. The skill runs the readable, unminified, zero-dependency scripts in [`skills/tierlist/scripts`](skills/tierlist/scripts) with your local Node.js:

- `tierlist.mjs` (the CLI) reads the `.tier` file you name and writes `.svg`, `.html` and `.png` next to it, or where `-o` says.
- `png.mjs` makes PNGs by starting your installed Chrome, Edge, Brave or Chromium in headless mode with a throwaway profile in a temp folder, screenshotting a local page, then deleting the folder. Set `TIERLIST_CHROME` to pick the browser.
- `--open` asks your operating system to open the result.

Nothing is downloaded, uploaded or sent anywhere, and the generated HTML page makes no network requests. Source links open only when you click them.

## FAQ

**Will the agent make things up?** The skill tells it to research before it ranks, to check every reason, to cite a source for anything a reader could dispute and to leave out what it cannot judge. Agents still make mistakes, so read the reasons before you publish a list; that is what they are for.

**Isn't a ranking just an opinion?** Yes, which is why the skill makes the agent state its criterion in the subtitle and give every placement a reason you can disagree with. The page is built for disagreeing: drag the tiles and send your order back.

**How big can a list be?** From a handful of items to about 150. It reads best with 12 to 60 in 4 to 7 tiers. Tiles get smaller as the list grows.

**Can I edit the result?** Yes. The SVG is plain and clean (Figma, Illustrator, Inkscape and Keynote all open it), and the original `.tier` source is embedded inside it. On the HTML page, **Copy .tier** gives you the file in your new order.

**Which fonts?** System fonts (Helvetica Neue, Arial, PingFang SC, Microsoft YaHei, Noto Sans CJK) and your system's colour emoji. Chinese, Japanese and Korean text works.

## Also by zszdsze

The whole series, with a gallery of every example, is at **[zszdsze.github.io](https://zszdsze.github.io/)**.

<table>
  <tr>
    <td width="40%"><a href="https://github.com/zszdsze/metro-anything"><img src="https://raw.githubusercontent.com/zszdsze/metro-anything/main/examples/ai-history.png" alt="The AI Metro, a subway map of the history of AI drawn with metro-anything."></a></td>
    <td><b><a href="https://github.com/zszdsze/metro-anything">metro-anything</a></b>: turn anything into a subway map. Learning paths, codebases, roadmaps, histories and stories drawn as transit maps.</td>
  </tr>
  <tr>
    <td width="40%"><a href="https://github.com/zszdsze/periodic-anything"><img src="https://raw.githubusercontent.com/zszdsze/periodic-anything/main/examples/ai-agents.png" alt="The Periodic Table of AI Agents, drawn with periodic-anything."></a></td>
    <td><b><a href="https://github.com/zszdsze/periodic-anything">periodic-anything</a></b>: turn anything into a periodic table. The building blocks of any topic as a classic periodic-table poster.</td>
  </tr>
  <tr>
    <td width="40%"><a href="https://github.com/zszdsze/iceberg-anything"><img src="https://raw.githubusercontent.com/zszdsze/iceberg-anything/main/examples/llm.webp" alt="The LLM Iceberg, drawn with iceberg-anything."></a></td>
    <td><b><a href="https://github.com/zszdsze/iceberg-anything">iceberg-anything</a></b>: turn anything into an iceberg chart. What everyone knows on top, the deep cuts in the abyss, every item explained.</td>
  </tr>
  <tr>
    <td width="40%"><a href="https://github.com/zszdsze/alignment-chart-anything"><img src="https://raw.githubusercontent.com/zszdsze/alignment-chart-anything/main/examples/ai-alignment.webp" alt="The AI Alignment Alignment Chart, drawn with alignment-chart-anything."></a></td>
    <td><b><a href="https://github.com/zszdsze/alignment-chart-anything">alignment-chart-anything</a></b>: turn anything into an alignment chart. Lawful Good to Chaotic Evil, or any two axes, with a reason and a source in every cell, on a page where readers swap the cells to argue back.</td>
  </tr>
  <tr>
    <td width="40%"><a href="https://github.com/zszdsze/tech-radar-anything"><img src="https://raw.githubusercontent.com/zszdsze/tech-radar-anything/main/examples/ai-coding.webp" alt="The AI Coding Radar, drawn with tech-radar-anything."></a></td>
    <td><b><a href="https://github.com/zszdsze/tech-radar-anything">tech-radar-anything</a></b>: turn anything into a tech radar. Adopt, Trial, Assess and Hold, with a reason and a source for every blip, on a page where readers drag blips to another ring to disagree and share their own radar.</td>
  </tr>
</table>

## Contributing

Issues and pull requests are welcome, especially new example lists (with reasons and sources), themes and layout improvements. Run `npm test` and `npm run check` before sending a change, and `npm run examples` to re-render the gallery.

If tierlist-anything made something you like, a star helps other people find it.

## License

[MIT](LICENSE) © zszdsze
