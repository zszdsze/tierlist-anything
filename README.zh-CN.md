<p align="center">
  <a href="https://zszdsze.github.io/tierlist-anything/examples/xiyouji.html">
    <img src="examples/xiyouji.webp" alt="原著《西游记》妖怪从夯到拉：28 个妖怪按离吃到唐僧肉有多近，分进夯、顶级、人上人、NPC、拉完了五档，每一个都注明第几回。">
  </a>
</p>

<h3 align="center">万物皆可排成从夯到拉。</h3>

<p align="center">
给 <b>Claude Code</b>、<b>Codex</b>、<b>Cursor</b>、<b>Gemini CLI</b>、<b>OpenCode</b> 以及所有支持 Agent Skills 的 AI 助手用的技能。<br>
让 AI 调研任何话题，从 S 排到 D（或者从夯排到拉），每一项都写上理由。不服的人可以直接拖格子改排名。
</p>

<p align="center">
  <a href="https://agentskills.io"><img src="https://img.shields.io/badge/Agent_Skill-tierlist-1A1A17?style=flat-square" alt="Agent Skill"></a>
  <a href="#安装"><img src="https://img.shields.io/badge/Claude_Code-plugin-D97757?style=flat-square" alt="Claude Code plugin"></a>
  <img src="https://img.shields.io/badge/dependencies-0-1A1A17?style=flat-square" alt="零依赖">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-1A1A17?style=flat-square" alt="MIT license"></a>
  <a href="https://github.com/zszdsze/tierlist-anything/actions/workflows/ci.yml"><img src="https://github.com/zszdsze/tierlist-anything/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
</p>

<p align="center">
  <a href="https://zszdsze.github.io/tierlist-anything/?lang=zh"><b>在线试玩</b></a> ·
  <a href="#作品集">作品集</a> ·
  <a href="#安装">安装</a> ·
  <a href="#能排什么">灵感</a> ·
  <a href="#tier-格式">格式</a> ·
  <a href="#原理">原理</a> ·
  <a href="README.md">English</a>
</p>

---

让你的 AI 助手给任何东西排个榜：框架、模型、论文、工具、游戏、角色、美食，甚至你们团队自己的服务。它会先想清楚**按什么排**，写进副标题；再逐个调研，分进各档，给每一项写**一句为什么在这一档**。排版交给内置的渲染器：左边是彩色档位，右边一行行格子，名字前面放一个 emoji 就成了格子里的图。

生成的每一张榜都是一个可以吵架的网页。点格子看理由和出处；**拖动格子重新排名**，页面会数你动了几项、记住每一项原来在哪一档，并把你的排法写进链接，复制发回去就行。

<p align="center">
  <img src="assets/demo.gif" width="760" alt="动图：在早餐排行榜的网页上，把“Cold pizza”格子从 D 档拖到 S 档最前面。页面出现“You moved 1 item”和 Reset、Copy link 按钮，点开这个格子，面板显示：S 档，Perfect mornings，Ranked D in the original，Cold pizza，A legend of student life, and a tired one。">
  <br><sub>不服？拖一下，复制链接，发回去。</sub>
</p>

```text
/tierlist 西游记妖怪 从夯到拉，按离吃到唐僧肉有多近排，每个都注明第几回
```

上面这张图就是 [`examples/xiyouji.tier`](examples/xiyouji.tier)：28 个妖怪，每一条理由和回目都对照过百回本原文。点击打开可以拖动的网页版。

## 快速开始

```bash
npx skills add zszdsze/tierlist-anything
```

然后在 Claude Code 里（Codex 里用 `$tierlist`）：

```text
/tierlist 向量数据库排行，给想自己部署的小团队
/tierlist 想搞懂大模型该先读哪些论文，从 S 排到 D
/tierlist 三国武将 从夯到拉，按演义里的战绩排
```

不需要 API key，不需要 `npm install`。渲染器是一个零依赖的 JavaScript 文件，Node 18+ 就能跑（浏览器里也能跑）。

## 作品集

<table>
  <tr>
    <td width="50%"><a href="https://zszdsze.github.io/tierlist-anything/examples/claude-code.html"><img src="examples/claude-code.webp" alt="Claude Code 功能排行：按对日常工作的改变从 S 排到 D。"></a></td>
    <td width="50%"><a href="https://zszdsze.github.io/tierlist-anything/examples/ai-papers.html"><img src="examples/ai-papers.webp" alt="AI 论文排行：想搞懂大模型先读哪篇。"></a></td>
  </tr>
  <tr>
    <td><sub><b>你的工具。</b>Claude Code 功能排行（英文），按对每天工作的改变排，每一条都对照过官方文档。<a href="examples/claude-code.tier">源文件</a></sub></td>
    <td><sub><b>阅读顺序。</b>AI 论文排行（英文），想搞懂大模型先读哪篇，每一项都附作者、年份和论文链接。<a href="examples/ai-papers.tier">源文件</a></sub></td>
  </tr>
  <tr>
    <td><a href="examples/xiyouji-explained.webp"><img src="examples/xiyouji-explained.webp" alt="西游记妖怪 从夯到拉 --explain 版：格子编号，所有理由按档列在下面两栏。"></a></td>
    <td><a href="https://zszdsze.github.io/tierlist-anything/examples/breakfast.html"><img src="examples/breakfast.webp" alt="早餐排行（英文）：从 S 档的可颂到 D 档的冷披萨，每个格子都有 emoji。"></a></td>
  </tr>
  <tr>
    <td><sub><b>带理由。</b>加 <code>--explain</code>，格子会编号，每一项的理由和出处都印在榜单下面，一张图就能讲清楚。</sub></td>
    <td><sub><b>emoji 格子。</b>名字前面放一个 emoji，它就成了格子里的图。<a href="examples/breakfast.tier">源文件</a></sub></td>
  </tr>
</table>

每一张都可以在[在线试玩](https://zszdsze.github.io/tierlist-anything/?lang=zh)里打开修改，或者打开单独的网页：点格子看理由，拖成你自己的排法，然后复制链接。

## 能排什么

所有大家有意见的东西都能排。关键是说清楚按什么排：

| 排行榜 | 按什么排 | 试试 |
| --- | --- | --- |
| 工具和库 | 对某一类人有多大帮助 | `/tierlist JavaScript 测试框架，给准备迁出 Jest 的团队` |
| AI 模型和工具 | 擅长什么，截至这个月 | `/tierlist 编程 Agent 排行，给天天用终端的人` |
| 论文、书、课程 | 一个话题的阅读顺序 | `/tierlist 想搞懂扩散模型该读哪些论文` |
| 你自己的系统 | 留、修还是换 | `/tierlist 这个仓库里的服务，按挂了有多疼排` |
| 编程语言和框架 | 明确的使用场景 | `/tierlist 想做数据分析，第一门语言学什么` |
| 小说、动漫、角色 | 原作能说清楚的标准 | `/tierlist 西游记妖怪 从夯到拉` |
| 游戏 | 明确的目标 | `/tierlist 宝可梦御三家，第一次玩选哪个` |
| 美食、城市、任何好玩的 | 口味，但要有理由 | `/tierlist 早餐 从夯到拉` |

## 安装

**Claude Code（插件）**

```bash
claude plugin marketplace add zszdsze/tierlist-anything
claude plugin install tierlist@tierlist-anything
```

**任何 Agent（Claude Code、Codex、Cursor、Gemini CLI、OpenCode……）用 skills CLI**

```bash
npx skills add zszdsze/tierlist-anything
```

**让 AI 自己装。** 把这句话发给任意一个编程 Agent：

> Install the tierlist skill: read https://raw.githubusercontent.com/zszdsze/tierlist-anything/main/INSTALL.md and follow it.

**手动安装。** 把 [`skills/tierlist`](skills/tierlist) 复制到 Agent 的技能目录，比如 Claude Code 的 `~/.claude/skills/tierlist`，或 Codex 的 `~/.agents/skills/tierlist`。

**只用渲染器**，不需要 AI：

```bash
npx github:zszdsze/tierlist-anything render list.tier --png
```

导出 PNG 会以无头模式调用本机的 Chrome、Edge、Brave 或 Chromium。没有的话也能得到 SVG 和可交互的 HTML（网页上自带 PNG 按钮）。

## .tier 格式

一张排行榜就是一个很短的、类似 Markdown 的文本文件。`##` 标题是一档，最好的在最上面；列表项是一项。

```markdown
# 西游记妖怪 从夯到拉
> 排名依据：离吃到唐僧肉有多近

页脚：出处为百回本回目

## 夯 | 唐僧已经到了嘴边
- 狮驼岭三魔 | 唐僧真被抬上铁笼蒸着，最后如来亲自出手才收场。 | 第77回
- 红孩儿 | 唐僧已被剥光捆好，小妖打来净水要刷洗上笼。 | 第40—42回

## 顶级 | 锅都备好了
- 鼍龙 | 请帖都送给舅爷了，结果被西海龙王太子锁了。 | 第43回

## 拉完了 | 压根没打唐僧肉的主意
- 🐂 牛魔王 | 他本人只为芭蕉扇打了一架。 | 第59—61回
```

- `- 名字 | 理由 | 出处`。格子上只画名字；理由在网页上点格子时出现，加 `--explain` 时印在榜单下面。网址出处会变成链接。名字前面的 emoji 会成为格子里的图。缩进的下一行接着写理由。
- `## 档名 [颜色] | 说明`。不写颜色就按经典配色依次取（红、橙、金、黄、青柠……）；`[green]` 或 `[#7FBFFF]` 可以指定。说明是档名下面的一行小字。
- 设置可以写英文也可以写中文：`theme:`/`主题：`（`classic` 经典、`light` 浅色、`paper` 纸张）、`footnote:`/`页脚：`、`explain: on`/`解释：开`、`aspect: 3:4`/`比例：3:4`（小红书竖图）、`tile:`/`格子：`（小、中、大）、`width:`、`lang: zh`、`credit: off`。
- 中文照常输入就行：全角的 `｜` 和 `：` 都认得，`夯 / 顶级 / 人上人 / NPC / 拉完了` 都能在格子里放得下。

完整说明：[skills/tierlist/references/syntax.md](skills/tierlist/references/syntax.md)。各类排行榜的写法：[recipes.md](skills/tierlist/references/recipes.md)。

## 命令行

```text
tierlist render <file.tier> [-o out.svg|out.html|out.png|目录/] [--theme NAME] [--png] [--explain] [--aspect 3:4] [--tile SIZE] [--scale N] [--open]
tierlist check  <file.tier> [--json] [--strict]
tierlist png    <file.tier> [-o out.png] [--scale N] [--theme NAME] [--explain] [--aspect 3:4]
tierlist new    <basic|food> [--lang zh] [-o file.tier]
tierlist themes
```

`tierlist check` 是给 AI 的反馈回路。重复的条目、放不进格子的名字、没写理由的项、没说按什么排、档位分布太偏，都会指出来，并告诉它怎么改。

## 原理

1. **解析。** `.tier` 文件变成档位和条目，每一项带理由、出处和图。
2. **排格子。** 整张榜用同一个字号。格子先是正方形；名字放不下时先在最匀称的地方折成两三行（在空格处、汉字之间，标点不落在行首），再把格子变宽。实在太长的会被截断，`check` 会提醒。
3. **排档名。** 档名在色块里尽量大、尽量一行（“人上人”不会被拆成“人上 / 人”），说明文字放在下面，也会折得匀称。
4. **排每一行。** 格子按你写的顺序从左往右排，满了就换行。格子大小按条目数自动选，再微调：小一点就能让某一档少折一行时就缩小，条目少、行里空太多时就放大。`--aspect 3:4` 会选能填满竖图的最大格子。
5. **理由。** 网页上点格子就能看理由和出处，所有理由也会列在图下面。`--explain` 会给格子编号，把每一项理由印在榜单下面两栏里。
6. **重新排名。** 网页里自带一份渲染器。拖动格子会按新顺序改写 `.tier` 文本（注释、设置和续行都留在原处）再重画；顺序也会写进网址的 `#r=…`，链接能还原你的排法。
7. **检查和复看。** `check` 把问题翻译成具体的改法；技能会要求 AI 先说清标准、核对每一个事实、导出 PNG 看一眼再改。

## 运行了什么

所有东西都在你自己的电脑上运行。技能用你本机的 Node.js 运行 [`skills/tierlist/scripts`](skills/tierlist/scripts) 里可读、未压缩、零依赖的脚本：

- `tierlist.mjs`（命令行）读取你指定的 `.tier` 文件，把 `.svg`、`.html` 和 `.png` 写在它旁边，或写到 `-o` 指定的位置。
- `png.mjs` 导出 PNG：用临时目录里的一次性配置，以无头模式启动你本机的 Chrome、Edge、Brave 或 Chromium，截一张本地页面的图，然后删掉临时目录。可以用 `TIERLIST_CHROME` 指定浏览器。
- `--open` 让系统打开生成的结果。

不会下载、上传或发送任何东西，生成的网页也不发任何网络请求。出处链接只在你点击时才打开。

## 常见问题

**AI 会不会瞎编？** 技能要求它先调研再排名，核对每一条理由，读者可能质疑的事实都要给出处，判断不了的就不放。AI 仍然可能出错，所以发出去之前先读一遍理由，理由就是为此写的。

**排名不就是主观看法吗？** 是的，所以技能要求 AI 在副标题里写清楚标准，并给每一个位置写一个你可以反驳的理由。网页就是为反驳设计的：拖动格子，把你的排法发回去。

**一张榜最多放多少？** 从几项到大约 150 项都行，12 到 60 项、4 到 7 档最好看。条目越多，格子越小。

**结果能再改吗？** 能。SVG 干净规整（Figma、Illustrator、Inkscape、Keynote 都能打开），里面还嵌着原始的 `.tier` 源文件。在网页上点 **Copy .tier** 就能拿到按你新顺序排好的文件。

**用什么字体？** 系统字体（Helvetica Neue、Arial、苹方、微软雅黑、Noto Sans CJK）和系统自带的彩色 emoji。中日韩文字都没问题。

## 同一作者的其他项目

整个系列和全部作品都在 **[zszdsze.github.io](https://zszdsze.github.io/?lang=zh)**。

<table>
  <tr>
    <td width="40%"><a href="https://github.com/zszdsze/metro-anything"><img src="https://raw.githubusercontent.com/zszdsze/metro-anything/main/examples/ai-history.png" alt="用 metro-anything 画的 AI 发展史地铁图。"></a></td>
    <td><b><a href="https://github.com/zszdsze/metro-anything">metro-anything</a></b>：万物皆可画成地铁图。学习路线、代码库、产品路线图、历史和故事，都能画成地铁线路图。</td>
  </tr>
  <tr>
    <td width="40%"><a href="https://github.com/zszdsze/periodic-anything"><img src="https://raw.githubusercontent.com/zszdsze/periodic-anything/main/examples/ai-agents.png" alt="用 periodic-anything 画的 AI Agent 元素周期表。"></a></td>
    <td><b><a href="https://github.com/zszdsze/periodic-anything">periodic-anything</a></b>：万物皆可画成元素周期表。把任何话题的基本组成画成一张经典的周期表海报。</td>
  </tr>
  <tr>
    <td width="40%"><a href="https://github.com/zszdsze/iceberg-anything"><img src="https://raw.githubusercontent.com/zszdsze/iceberg-anything/main/examples/llm.zh.webp" alt="用 iceberg-anything 画的大模型冰山图。"></a></td>
    <td><b><a href="https://github.com/zszdsze/iceberg-anything">iceberg-anything</a></b>：万物皆可画成冰山图。人人都知道的浮在水面上，冷知识沉在深渊里，每一条都有解释。</td>
  </tr>
  <tr>
    <td width="40%"><a href="https://github.com/zszdsze/alignment-chart-anything"><img src="https://raw.githubusercontent.com/zszdsze/alignment-chart-anything/main/examples/xiyouji.webp" alt="用 alignment-chart-anything 画的原著《西游记》阵营九宫格。"></a></td>
    <td><b><a href="https://github.com/zszdsze/alignment-chart-anything">alignment-chart-anything</a></b>：万物皆可阵营九宫格。从守序善良到混乱邪恶，也可以自定义坐标轴，每一格都有理由和出处；不服的人可以在网页上把两格拖着互换，再把链接发回去。</td>
  </tr>
  <tr>
    <td width="40%"><a href="https://github.com/zszdsze/tech-radar-anything"><img src="https://raw.githubusercontent.com/zszdsze/tech-radar-anything/main/examples/ai-coding.zh.webp" alt="用 tech-radar-anything 画的 AI 编程技术雷达。"></a></td>
    <td><b><a href="https://github.com/zszdsze/tech-radar-anything">tech-radar-anything</a></b>：万物皆可技术雷达。采纳、试验、评估、暂缓，每个圆点都有理由和出处；不同意的人可以在网页上把圆点拖到别的环，再把链接发回去。</td>
  </tr>
</table>

## 参与贡献

欢迎提 Issue 和 PR，尤其是新的示例排行榜（附理由和出处）、新主题和排版改进。提交前请运行 `npm test` 和 `npm run check`，`npm run examples` 会重新生成作品集。

如果 tierlist-anything 帮你做出了喜欢的东西，点个 star 能让更多人发现它。

## 许可证

[MIT](LICENSE) © zszdsze
