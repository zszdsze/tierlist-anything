// tierlist-anything · templates.mjs
// Starter files for `tierlist new <kind>`. Each one passes `tierlist check --strict`.

export const TEMPLATES = {
  en: {
    basic: `# The Something Tier List
> Ranked by: say what the ranking measures

// One "## " heading per tier, best first. Each item: - Name | why it is in this tier | source (optional)
// A colour goes in brackets after a tier's name: ## S [red]. Without one, tiers take red, orange, gold, … in order.

## S | The best
- First thing | Why it earned the top tier.
- Second thing | Why it earned the top tier.

## A | Great
- Third thing | Why it is great, and what keeps it out of S.

## B | Good
- Fourth thing | What it does well, and what it does not.

## C | Fine
- Fifth thing | Why it is only fine.

## D | Skip
- Sixth thing | Why it sits at the bottom.
`,
    food: `# The Breakfast Tier List
> Ranked by how good a start to the day they are

// An emoji at the start of a name becomes the tile's picture.

## S | Perfect mornings
- 🥐 Croissant | Flaky, buttery, and best eaten warm.
- 🍳 Fried eggs | Fast, filling, and good on almost anything.
- 🥞 Pancakes | A weekend breakfast worth getting up for.

## A | Great
- 🥯 Bagel | Chewy, toastable and endlessly topped.
- 🍌 Banana | Breakfast you can eat on the way out of the door.

## B | Fine
- 🥣 Cereal | Quick, but you are hungry again by ten.
- 🍞 Toast | Only as good as what goes on it.

## C | Only if there is nothing else
- 🥗 Salad | Healthy, but nobody wants lettuce at seven in the morning.

## D | No
- 🍕 Cold pizza | A classic, but a tired one.
`,
  },
  zh: {
    basic: `# 某某排行榜
> 排名依据：写清楚按什么排

// 每一档一个“## ”标题，最好的在最上面。每一项：- 名字 ｜ 为什么在这一档 ｜ 出处（可省略）
// 颜色写在档名后面的方括号里：## S [red]。不写就按红、橙、金……依次取色。
// 想做“从夯到拉”：把档名换成 夯 / 顶级 / 人上人 / NPC / 拉完了。

## S ｜ 闭眼选
- 第一项 ｜ 为什么能进最高一档。
- 第二项 ｜ 为什么能进最高一档。

## A ｜ 很好
- 第三项 ｜ 好在哪里，又差在哪里，所以没进 S。

## B ｜ 不错
- 第四项 ｜ 做得好的地方和不足。

## C ｜ 一般
- 第五项 ｜ 为什么只是一般。

## D ｜ 不推荐
- 第六项 ｜ 为什么排在最后。
`,
    food: `# 早餐 从夯到拉
> 按一天的开头吃它有多舒服排

// 名字前面放一个 emoji，它就成了格子里的图。

## 夯 ｜ 闭眼冲
- 🥟 生煎 ｜ 底脆汁多，配一碗咖喱牛肉汤就是完美的早晨。
- 🥛 豆浆油条 ｜ 油条蘸豆浆，几十年没输过。

## 顶级
- 🍜 热干面 ｜ 芝麻酱裹满面条，越嚼越香。
- 🫓 煎饼果子 ｜ 有蛋有脆，拿在手上边走边吃。

## 人上人
- 🍞 吐司 ｜ 方便，但好不好吃全看抹什么。
- 🥣 小米粥 ｜ 养胃，就是不顶饿。

## NPC
- 🥗 沙拉 ｜ 健康是健康，早上七点没人想吃生菜。

## 拉完了
- 🍚 隔夜冷饭 ｜ 能吃，但吃完一上午都没精神。
`,
  },
};
