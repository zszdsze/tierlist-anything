# Recipes

Different kinds of tier lists need different criteria and tiers. Pick the closest recipe, then adapt it.

## Tools, libraries and products

- **Criterion:** for whom and for what. "For a solo developer shipping a side project", "for a team of 50", "for learning". Put it in the subtitle.
- **Tiers:** `S | Use it every day`, `A | Reach for it often`, `B | Good for some jobs`, `C | Only if you must`, `F | Avoid`.
- **Reasons:** a concrete strength or weakness for that reader, not a feature list. Facts (licences, prices, limits) must be current: date the list in the footnote.
- **Fairness:** rank what the thing does for the reader, not the company behind it. When you have not used something enough to judge, leave it out.

## AI models and AI tools

- Things change monthly: write "as of <month year>" in the subtitle or footnote, and prefer criteria that last ("for coding agents", "for running locally on a laptop") over raw benchmark positions.
- Never invent benchmark numbers. Cite the model card, paper or benchmark page as the source when a reason quotes a number.

## Papers, books and courses

- **Criterion:** "how much reading it helps <reader> understand <topic>", so the order is a reading order.
- **Names:** the short name people use ("Attention Is All You Need", "Chinchilla", "SICP"); put the full title, authors and year in the reason.
- **Sources:** the arXiv abstract page, DOI or publisher page.

## Languages, frameworks, stacks

- Rankings without a use case start fights. "For a first language", "for web backends", "for data work" each give a defensible list.
- A short `S` tier and a full `B` tier usually read as fairer than the reverse.

## Characters, books, games and other fiction

- **Criterion:** something the source can settle: strength shown in the story, screen time, how close they came to winning, how much they changed the plot. "My favourites" is fine too; then say so.
- **Sources:** the chapter, episode or page where it happens (`第27回`, `S2E5`). Check the source text, not adaptations or fan wikis.
- **Chinese meme tiers:** `夯 / 顶级 / 人上人 / NPC / 拉完了` (best to worst). They work for any topic: `# 西游记妖怪 从夯到拉`.

## Food, places and other fun lists

- Emoji pictures make these lists: `🍜 Ramen`, `🇮🇹 Italy`.
- Reasons can be funny, but should still say why: "Great, but you are hungry again by ten."

## A list for social media

- `--aspect 3:4` (小红书, Instagram portrait) or `--aspect 4:5`; `--aspect 9:16` for stories. The renderer picks the biggest tiles that fill the shape.
- Keep it to 12–30 items, so the tiles stay large on a phone.
- `--aspect 3:4 --explain` puts the list and every reason in one post when they fit (about 30 short Chinese reasons, or fewer English ones); `check` says when they do not. Otherwise post the 3:4 list, then `--explain` as a second image for a carousel or a thread.
- The HTML page is the place for arguments: share its link, let people drag the tiles and send their own order back.

## Reading a list back

When someone sends a link with `#r=…`, open it: the page shows their order, and **Copy .tier** gives the file with that order, so you can render it or compare it with yours.
