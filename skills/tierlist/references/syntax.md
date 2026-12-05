# The .tier format

A `.tier` file is plain text that reads like Markdown. One thing per line.

```markdown
# Title of the list
> Subtitle: what the list ranks by
> A second subtitle line, if you need one

theme: classic
footnote: As of December 2026 · sources: …

## S [red] | Caption of the tier
- Name | One-sentence reason. | https://source.example
- 🥐 Name with a picture | The emoji becomes the tile's picture.

## A | Another tier
1. Numbered items work too | Reason.
- A long reason can run on
  on an indented line under its item.

## F | Nothing here yet
```

## Lines

| Line | Meaning |
|---|---|
| `# Title` | The title, drawn at the top. One per file. |
| `> text` | A subtitle line under the title. Say what the list ranks by here. |
| `## Name [colour] \| caption` | A tier. The first tier is the best. The colour and the caption are optional. |
| `- Name \| reason \| source` | An item in the tier above it. `*`, `+`, `•`, `1.`, `1)` and `1、` also start items. |
| two or more spaces, then text | Continues the reason of the item above. |
| `key: value` | A setting (below). |
| `// text`, `<!-- text -->` | Comments. Fenced code blocks are skipped too. |
| blank line | Nothing; use them freely. |

Chinese input works as typed: `｜` works like `|` and `：` like `:`, and settings can be written in Chinese (`页脚：`, `比例：3:4`, `主题：纸张`, `格子：大`, `解释：开`).

## Items

- **Name**: what people call the thing, in one to three short words. Names wrap onto up to three lines (two under a picture), at spaces, between Chinese characters, and in a word too long for the tile also at hyphens and inside CamelCase (`Flash`/`Attention`); commands and paths (`/code-review`) are never broken. A name that still does not fit widens its tile; one too long even for the widest tile gets smaller letters, then is cut off with a warning. `\n` forces a break; wherever the name is printed whole (the page, the list of reasons) it reads as a space, or as nothing after a hyphen and between Chinese characters.
- **Picture**: an emoji at the start of the name is drawn large above it: `🐍 Python`, `🇯🇵 Japan`. A name that is only an emoji is drawn as a big emoji.
- **Reason**: after the first `|`. One sentence saying why the item is in this tier. It is shown when someone clicks the tile on the HTML page, listed under the picture on the page, and printed into the image with `--explain`.
- **Source**: after the second `|`. A URL becomes a link on the page. `[title](https://…)`, in any language, shows the title instead of the address (in the image with `--explain`, the address is shown when the title only repeats the name). Anything else (a chapter, a book) is shown as text.
- A `|` that belongs to the text: write `\|`, or put it in backticks (`` `a | b` ``).
- `**Bold**`, `` `code` `` and `[name](url)` around a whole name are unwrapped; `[name](url)` also sets the source.

## Tiers

- Tiers are drawn top to bottom in the order they are written: best first.
- **Name**: one or two words fit best: `S`, `S+`, `Must have`, `夯`, `人上人`. Long names shrink, then wrap.
- **Colour**: `[red]`, `[orange]`, `[gold]`, `[yellow]`, `[lime]`, `[green]`, `[cyan]`, `[blue]`, `[indigo]`, `[pink]`, `[purple]`, `[grey]`, or a hex colour such as `[#FF7F7F]`. Named colours follow the theme. Tiers without a colour take the theme's colours in that order (a tier with its own colour does not use one up), so `S A B C D` comes out red, orange, gold, yellow, lime. A dark colour gets white text.
- **Caption**: after `|`, a few words under the name in its cell (`Use it every day`, `闭眼冲`).
- A tier with no items is drawn as an empty row. Use it to say that nothing deserves it.

## Settings

The tile size is picked for the list unless `tile:` sets it: from the number of items, a little smaller if that keeps a tier from wrapping onto a second line, larger when a short list would leave the rows mostly empty. The whole list uses one text size.

| Setting | Values | Default |
|---|---|---|
| `theme` | `classic` (dark board, pastel tiers), `light`, `paper` | `classic` |
| `footnote` | text under the list, left | none |
| `explain` | `on` prints every reason under the list, and numbers the tiles | `off` |
| `aspect` | `3:4`, `4:5`, `9:16`, …: the picture takes this shape, with the biggest tiles that fit it (or a little smaller ones, if the list is slightly too tall); the rows share any height left over | natural height |
| `tile` | `small`, `medium`, `large`: fixes the tile size | picked for the list |
| `width` | canvas width in px, 800 to 2400. Everything scales with it, so it makes a sharper image, not more room: for more tiles on a line use `tile: small` | `1280` |
| `credit` | `off` hides "made with tierlist-anything" | `on` |
| `lang` | `zh` or `en`: the language of the credit and headings; detected from the text when not set | detected |

Command-line options override the file: `--theme`, `--explain`, `--aspect`, `--tile`, `--no-credit`.

## Checks

`tierlist check file.tier` lists problems with the line they are on.

- **error**: nothing can be drawn (no tiers, no items). Fix these first.
- **warn**: something will look wrong or is probably a mistake: an unknown setting or colour, a duplicate item, a name too long for a tile, a line that is not understood, a `|` too many. Fix every one.
- **note**: advice: no subtitle saying what the list ranks by, items without reasons, reasons longer than two sentences, an empty tier, very few or very many items, wide tiles, a tier that ends with a tile alone on a line, a shape the list does not fit.

`--strict` makes `check` fail on warnings, for CI. `--json` prints the diagnostics and stats as JSON.

## The HTML page

`render` writes an HTML page next to the SVG. On it, readers can:

- click a tile (or use the arrow keys) to read its reason and source;
- drag tiles to another tier or position; the list redraws, a note says how many items moved, and the panel of a moved item says where the original put it;
- **Copy link**: the order is kept in the link (`#r=…`), so it can be shared;
- **Copy .tier**: the file with the new order, ready to render;
- **Reset**, and download the current picture as SVG or PNG.

The page holds a copy of the renderer, so all of this works offline and from a file.
