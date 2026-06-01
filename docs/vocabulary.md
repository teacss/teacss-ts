# TeaCSS preset-standard 词汇表

`presetStandard` 的词条总表。逐条敲定后写入:每条记录 **matcher → CSS 属性 → 取值约定**(scale / 任意值 / 颜色 / 关键字)。

- 语法以 proposal-v0 为准(冒号 `property:value`、`@cond` 条件、`!` important)。
- 参考源:[styles.teasim.com](https://styles.teasim.com/)(UnoCSS 端口)、[css.master.co](https://css.master.co/docs)(语法最贴近 TeaCSS)。仅作参考,语义以 proposal-v0 为准。

> 状态:空表。逐条确认后逐步补入。

---

## Interactivity

### `appearance:` → `appearance`

静态规则,取值对齐 Master CSS 全集 + 全局关键字。

| matcher | 输出 |
|---|---|
| `appearance:<value>` | `appearance: <value>` |

**接受的值**(全集):

```
none  auto  textfield  menulist-button  button  searchfield  textarea
push-button  slider-horizontal  checkbox  square-button  menulist  listbox
meter  progress-bar
```

加全局关键字:`inherit` `initial` `unset` `revert` `revert-layer`。

`@cond` 与 `!important` 走现有管线(如 `appearance:none@hover`、`appearance:auto!`），无需额外处理。

- 现状:[interactivity.ts](../packages/preset-standard/src/rules/interactivity.ts) 已实现,但当前 `constants.appearanceValues` 仅 `none` / `auto` / `textfield` + 全局关键字 → **需扩充到上面全集**。
- 参考:[Master CSS · appearance](https://css.master.co/docs/appearance)。
