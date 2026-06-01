# TeaCSS preset-standard 词汇表

`presetStandard` 的词条总表。逐条敲定后写入:每条记录 **matcher → CSS 属性 → 取值约定**(scale / 任意值 / 颜色 / 关键字)。

- 语法以 proposal-v0 为准(冒号 `property:value`、`@cond` 条件、`!` important)。
- 参考源:[styles.teasim.com](https://styles.teasim.com/)(UnoCSS 端口)、[css.master.co](https://css.master.co/docs)(语法最贴近 TeaCSS)。仅作参考,语义以 proposal-v0 为准。

> 状态:空表。逐条确认后逐步补入。

---

## Interactivity

### `appearance:` → `appearance`

静态枚举(对齐 Master CSS 全集 + 全局关键字),外加任意值 / CSS 变量兜底。

**枚举值**（名称 → 结果）:

| 名称 | 结果 |
|---|---|
| `appearance:none` | `appearance: none` |
| `appearance:auto` | `appearance: auto` |
| `appearance:textfield` | `appearance: textfield` |
| `appearance:menulist-button` | `appearance: menulist-button` |
| `appearance:button` | `appearance: button` |
| `appearance:searchfield` | `appearance: searchfield` |
| `appearance:textarea` | `appearance: textarea` |
| `appearance:push-button` | `appearance: push-button` |
| `appearance:slider-horizontal` | `appearance: slider-horizontal` |
| `appearance:checkbox` | `appearance: checkbox` |
| `appearance:square-button` | `appearance: square-button` |
| `appearance:menulist` | `appearance: menulist` |
| `appearance:listbox` | `appearance: listbox` |
| `appearance:meter` | `appearance: meter` |
| `appearance:progress-bar` | `appearance: progress-bar` |
| `appearance:inherit` | `appearance: inherit` |
| `appearance:initial` | `appearance: initial` |
| `appearance:unset` | `appearance: unset` |
| `appearance:revert` | `appearance: revert` |
| `appearance:revert-layer` | `appearance: revert-layer` |

**任意值 / 变量**（枚举未命中时的动态兜底，名称 → 结果）:

| 名称 | 结果 |
|---|---|
| `appearance:[foo]` | `appearance: foo` |
| `appearance:[bar_baz]` | `appearance: bar baz`（`_` → 空格） |
| `appearance:$x` | `appearance: var(--x)` |
| `appearance:`（空值） | （丢弃，不产出） |

`@cond` 与 `!important` 走现有管线(如 `appearance:none@hover`、`appearance:[foo]!`)，无需额外处理。枚举值经 `rulesStaticMap` 精确匹配优先于动态兜底。

> autocomplete 只用 `appearance:[]`（提示此处可填任意值）。**不加 `appearance:$`** —— 在 autocomplete 模板里 `$` 是主题组展开的保留语法（如 `c:$colors`，须跟合法 theme key），不用于表达任意 CSS 变量引用；裸 `$` 只会变成无意义的字面建议。变量引用（`appearance:$x`）由规则运行时支持，但没有对应的 autocomplete 占位符（全仓库无先例）。

- 现状:**已实现**。[interactivity.ts](../packages/preset-standard/src/rules/interactivity.ts) 静态枚举(`constants.appearanceValues` 全集)+ 动态任意值/变量兜底规则;测试见 [interactivity.test.ts](../packages/preset-standard/src/rules/interactivity.test.ts)。
- 参考:[Master CSS · appearance](https://css.master.co/docs/appearance)。
