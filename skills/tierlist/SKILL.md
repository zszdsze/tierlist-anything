---
name: tierlist
description: Turn anything into a tier list. Ranks the things in any topic (AI tools and models, programming languages, frameworks, papers, products, games, characters, foods, places) into tiers such as S/A/B/C/D, or any tiers you name (including the Chinese 夯 / 顶级 / 人上人 / NPC / 拉完了), with a one-sentence reason for every pick, and draws the classic tier-list image (SVG, interactive HTML where readers click a tile for its reason and drag tiles to re-rank and share their own order, and PNG) with a bundled zero-dependency renderer. Use when the user asks for a tier list, a ranking (排行榜, 梯队, 从夯到拉), a best-to-worst of anything, or an opinionated comparison of many options.
license: MIT
metadata:
  author: zszdsze
  homepage: https://github.com/zszdsze/tierlist-anything
  version: 0.1.0
---

# Tierlist: turn anything into a tier list

You rank whatever the user cares about and draw it as a tier list: coloured rows from best to worst, each holding the tiles of the things that earned it.

- An **item** is one thing being ranked: a tool, a model, a language, a paper, a character, a dish. It gets a short name and a one-sentence reason.
- A **tier** is a row: `S`, `A`, `B`… or names of your own (`Must have`, `夯`). Tiers go from best to worst.

You write a short `.tier` file in a Markdown-like format, and the bundled CLI does the rest: tier colours, tiles sized to their names, emoji pictures, an optional printed list of reasons, and export to SVG, interactive HTML and PNG. Never hand-write SVG.

## Run the CLI

The CLI is `scripts/tierlist.mjs` in the folder that contains this SKILL.md. It needs Node 18+ and nothing else. Keep the quotes: skill folders often have spaces in their path.

```bash
T="<this-skill-folder>/scripts/tierlist.mjs"
node "$T" new basic > topic.tier          # starter: basic | food   (add --lang zh)
node "$T" check topic.tier                # lint; fix every error and warn
node "$T" render topic.tier --png         # writes topic.svg, topic.html and topic.png
node "$T" render topic.tier --png -o out/ # the same three files, in the folder out/
node "$T" render topic.tier --explain -o explained.png   # every reason printed under the list
node "$T" render topic.tier --theme light -o light.png   # classic | light | paper
node "$T" render topic.tier --aspect 3:4 -o post.png     # a tall image for social feeds, with bigger tiles
```

PNG export uses a local Chrome, Edge, Brave or Chromium in headless mode. If none is installed, deliver the SVG and HTML; the HTML page has a PNG button.

## Workflow

1. **Pin down what the list ranks by.** "Best" means nothing until it says best for what: for a beginner, for production, for the money, by power, by how much fun. Pick one criterion that fits the user's request and state it in the subtitle (`> Ranked by …`). Only ask the user when their request could mean opposite rankings.
2. **Gather the items and the facts.** Research the topic: docs, benchmarks, release notes, the source text. A ranking is an opinion, but every fact in a reason must be true and current. For things that change (models, tools, prices), date the list in the subtitle or footnote ("as of December 2026"). Leave out what you cannot check.
3. **Choose the tiers.** 4 to 7 of them. `S / A / B / C / D` is the default; add `F` for things to avoid. For Chinese lists in the meme style, use `夯 / 顶级 / 人上人 / NPC / 拉完了`. A caption after `|` says what the tier means (`## S | Use it every day`).
4. **Rank honestly.** Apply the criterion the same way to every item. Spread the items: if half of them are S, the list says nothing. A tier may stay empty when nothing deserves it; it is drawn as an empty row.
5. **Write names and reasons.** A name is what people call the thing, in one to three short words (`Chinchilla`, `Plan mode`, `灵感大王`); the full title or the detail goes in the reason. Long names wrap by themselves, at spaces, hyphens and inside CamelCase, and `check` notes a name that makes its tile wide. After `|`, one sentence saying why it sits in this tier, not just what it is: the tier is the claim and the reason is the evidence. Add a source after a second `|` for any surprising fact. An emoji at the start of a name becomes the tile's picture (`🥐 Croissant`); use one when it helps (food, animals, places, moods), not on every list.
6. **Check.** Run `check` and fix every `error` and `warn`; each message says how. Notes are advice.
7. **Render and look.** Run `render topic.tier --png` and look at the PNG if you can view images. Tiles should be mostly square and readable; a very wide tile means the name is too long. Leave the tile size to the renderer unless the picture shows a problem: it picks one text size for the whole list and a tile size that keeps every tier on as few lines as it can.
8. **Deliver.** Give the paths to `topic.html` (click a tile for its reason; drag tiles to re-rank, then "Copy link" shares that order; download PNG or SVG), `topic.svg` and `topic.png`, plus one or two sentences on the ranking and its criterion. Mention `--explain` (the reasons printed under the list), `--aspect 3:4` (for 小红书 or Instagram; `--aspect 3:4 --explain` puts the list and its reasons in one post when they fit) and the other themes.

## The .tier format

```markdown
# The Something Tier List
> Ranked by what the list measures (optional; repeat the line for a second line)

// Lines starting with // are comments. Settings go anywhere outside an item.
theme: classic
footnote: As of December 2026 · sources: …

## S | The best
- First item | Why it earned the top tier.
- 🥐 Second item | An emoji first becomes the tile's picture. | https://example.com/source

## A [blue] | Great
- Third item | A reason that runs on
  continues on an indented line.

## D | Skip
```

This block is itself a valid tier list (its last tier is empty).

- **Tiers** are `##` headings, best first: `## Name [colour] | caption`. Without a colour, tiers take red, orange, gold, yellow, lime, green, … in order. Colours: red, orange, gold, yellow, lime, green, cyan, blue, indigo, pink, purple, grey, or a hex colour such as `[#FF7F7F]`.
- **Items** are list items: `- Name | reason | source`. Only the name is drawn on the tile; the reason appears when someone clicks the tile on the HTML page, and under the list with `--explain`. Long names wrap by themselves; `\n` forces a break (everywhere else the name is printed whole: `\n` reads as a space, or as nothing after a hyphen and between Chinese characters).
- **Sources** are a URL, a titled link `[Attention Is All You Need](https://arxiv.org/abs/1706.03762)` in any language, or plain text (`第27回`). The page links them; the image with `--explain` prints the title, or the address when the title only repeats the name.
- **Settings:** `theme:` (classic, light, paper), `footnote:`, `explain: on` (same as `--explain`), `aspect: 3:4` (a shape for social posts: picks the biggest tiles that fill it), `tile: small|medium|large` (default: picked for the list; set it only to override), `width: 1600` (draws everything larger, for a sharper image; it does not fit more tiles on a line, `tile: small` does), `credit: off`, `lang: zh|en`. Command-line options (`--tile`, `--aspect`, …) override the file.
- **Chinese:** full-width `｜` and `：` work like `|` and `:`, and settings can be written in Chinese (`页脚：`, `比例：3:4`, `主题：纸张`, `格子：大`).

The full reference is in [references/syntax.md](references/syntax.md); recipes for different kinds of lists are in [references/recipes.md](references/recipes.md).

## How the layout works

- The title and subtitle sit at the top; each tier is a row with its name in a coloured cell on the left and its tiles flowing left to right, wrapping onto more lines when there are many.
- The whole list uses one text size. A tile is square unless its name needs more room, then it widens; names wrap onto up to three lines (two under an emoji), evened out. A leading emoji is drawn above the name.
- The tile size is picked from the number of items, then adjusted: a little smaller if that keeps a tier from wrapping onto a line of its own, larger when a short list would leave the rows empty. With `aspect:` it is the biggest size that fills the shape. `tile:` fixes it.
- The HTML page lists every reason under the picture, so it reads on a phone. `--explain` prints them into the picture instead, numbered.
- On the HTML page, readers can drag tiles to other tiers. The page redraws the list, keeps the reasons, notes where the original put each moved item, and puts the new order in the link (`#r=…`) so it can be shared.

## Quality bar

- `check` reports zero errors and zero warnings.
- The subtitle states the criterion, and every placement follows from it.
- Every reason says why the item is in its tier; every fact in a reason is true and checkable.
- The list is spread across the tiers, and the top and bottom tiers are the ones you can defend best.
- Rank work, products and fictional characters, not private people. Nothing cruel; jokes punch up.
