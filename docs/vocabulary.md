# TeaCSS preset-standard 词汇表

`presetStandard` 的词条总表。逐条敲定后写入:每条记录 **matcher → CSS 属性 → 取值约定**(scale / 任意值 / 颜色 / 关键字)。

- 语法以 proposal-v0 为准(冒号 `property:value`、`@cond` 条件、`!` important)。
- 参考源:[styles.teasim.com](https://styles.teasim.com/)(UnoCSS 端口)、[css.master.co](https://css.master.co/docs)(语法最贴近 TeaCSS)。仅作参考,语义以 proposal-v0 为准。

> 状态:已覆盖 teasim/Master CSS 全部规则分类 + 背景/遮罩渐变引擎。

---

## Colors

颜色(proposal-v0 §值 2)。规则在 [colors.ts](../packages/preset-standard/src/rules/colors.ts);共享颜色语法在 [helpers/color.ts](../packages/preset-standard/src/helpers/color.ts) 的 `colorHandler`(被 `accent:`/`caret:`/`fill:`/`stroke:`/`border-color:` 等复用)。

| 名称 | 结果 |
|---|---|
| `c:red-09` | `color: var(--color-red-09)`（调色板 `name-NN` → CSS 变量） |
| `bg:blue-09` | `background-color: var(--color-blue-09)` |
| `c:#fff` / `bg:rgb(...)` / `c:transparent` | 裸值透传 |
| `c:current` | `color: currentColor`（`current` 简写） |
| `c:[var(--x)]` / `c:$x` | `color: var(--x)`（任意值 / `$` css-var 简写） |
| `c:red-09/50` | `color: color-mix(in oklab, var(--color-red-09) 50%, transparent)`（`/NN` 透明度） |

> `c:` → `color`,`bg:` → `background-color`。`/NN`(0–100)透明度用 `color-mix(in oklab, …)`(对齐 Tailwind v4)。`/` 在 `()` 内(如 `rgb(0 0 0 / .5)`)不是透明度分隔。`@cond`/`!important` 走现有管线。
> - 现状:**已实现**。`$x` 全颜色家族支持(见 [#67](https://github.com/teacss/teacss/pull/67));`current` 别名(见 [#64](https://github.com/teacss/teacss/pull/64))。
> - 参考:proposal-v0 §值 2 / §值 3;teasim 调色板(OKLCH)。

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

### `accent-color:` / `accent:` → `accent-color`

颜色规则。`accent:` 是简写,两者共用 [colors.ts](../packages/preset-standard/src/rules/colors.ts) 的 `colorHandler`,继承整套颜色语法(与 `c:` / `bg:` 完全一致),并额外把 CSS 关键字 `auto` 作为裸值透传。

**取值**（名称 → 结果）:

| 名称 | 结果 |
|---|---|
| `accent:blue-09` | `accent-color: var(--color-blue-09)`（调色板 `name-NN` → CSS 变量） |
| `accent-color:blue-09` | 同上（全名写法） |
| `accent:auto` | `accent-color: auto`（CSS 关键字，裸值透传） |
| `accent:#fff` / `accent:rgb(...)` | `accent-color: #fff` / `rgb(...)`（裸值透传） |
| `accent:current` | `accent-color: currentColor`（`current` 别名） |
| `accent:[#abc]` | `accent-color: #abc`（任意值 `[…]`） |
| `accent:$x` | `accent-color: var(--x)`（css-var 简写；`$x,fallback` → `var(--x, fallback)`） |
| `accent:blue-09/50` | `accent-color: color-mix(in oklab, var(--color-blue-09) 50%, transparent)`（`/NN` 透明度） |

`@cond` 与 `!important` 走现有管线。颜色全集 = `theme.colors` 中定义的所有调色板。

- 现状:**已实现**。规则在 [interactivity.ts](../packages/preset-standard/src/rules/interactivity.ts)（复用 `colorHandler`,放在 interactivity 类);测试见 [interactivity.test.ts](../packages/preset-standard/src/rules/interactivity.test.ts)。
- 实现说明:`accent-color` 属 interactivity 类(Master CSS 亦如此归类),但语义上是颜色规则,故复用 colors.ts 的 `colorHandler`(将其从私有泛化为 export、接受任意属性名)。依赖 `$x` css-var 简写支持(见 [#67](https://github.com/teacss/teacss/pull/67))。
- 参考:[Master CSS · accent-color](https://css.master.co/docs/accent-color)。

### `caret-color:` / `caret:` → `caret-color`

颜色规则,与 `accent-color` 完全平行。`caret:` 是简写,两者共用 `colorHandler`,继承整套颜色语法,并额外把 CSS 关键字 `auto` 作为裸值透传。

**取值**（名称 → 结果）:

| 名称 | 结果 |
|---|---|
| `caret:blue-09` | `caret-color: var(--color-blue-09)`（调色板 `name-NN` → CSS 变量） |
| `caret-color:blue-09` | 同上（全名写法） |
| `caret:auto` | `caret-color: auto`（CSS 关键字，裸值透传） |
| `caret:transparent` / `caret:#fff` | `caret-color: transparent` / `#fff`（裸值透传） |
| `caret:current` | `caret-color: currentColor`（`current` 别名） |
| `caret:[#abc]` | `caret-color: #abc`（任意值 `[…]`） |
| `caret:$x` | `caret-color: var(--x)`（css-var 简写；`$x,fallback` → `var(--x, fallback)`） |
| `caret:blue-09/50` | `caret-color: color-mix(in oklab, var(--color-blue-09) 50%, transparent)`（`/NN` 透明度） |

`@cond` 与 `!important` 走现有管线。颜色全集 = `theme.colors` 中定义的所有调色板。

- 现状:**已实现**。规则在 [interactivity.ts](../packages/preset-standard/src/rules/interactivity.ts)（复用 `colorHandler`）;测试见 [interactivity.test.ts](../packages/preset-standard/src/rules/interactivity.test.ts)。
- 参考:[Master CSS · caret-color](https://css.master.co/docs/caret-color)。

### `color-scheme:` → `color-scheme`

静态枚举 + 任意值/变量兜底。

| 名称 | 结果 |
|---|---|
| `color-scheme:normal` / `dark` / `light` | `color-scheme: normal` / `dark` / `light` |
| `color-scheme:light-dark` | `color-scheme: light dark`（连字符 → 空格） |
| `color-scheme:only-dark` / `only-light` | `color-scheme: only dark` / `only light` |
| `color-scheme:$x` | `color-scheme: var(--x)`（任意值/变量兜底） |

加全局关键字。`hyphenToSpace` 仅作用于 `light-dark` / `only-dark` / `only-light`。

### `cursor:` → `cursor`

静态枚举(对齐 Master CSS 全集 36 值)+ 任意值/变量兜底。

| 名称 | 结果 |
|---|---|
| `cursor:pointer` / `default` / `wait` / … | 对应 `cursor` 关键字（共 36 个：`auto` `default` `none` `context-menu` `help` `pointer` `progress` `wait` `cell` `crosshair` `text` `vertical-text` `alias` `copy` `move` `no-drop` `not-allowed` `grab` `grabbing` `all-scroll` `*-resize`×16 `zoom-in` `zoom-out`） |
| `cursor:[url(hand.cur)]` | `cursor: url(hand.cur)`（任意值，自定义光标） |
| `cursor:$x` | `cursor: var(--x)` |

加全局关键字。

### `field-sizing:` → `field-sizing`

| 名称 | 结果 |
|---|---|
| `field-sizing:fixed` / `content` | `field-sizing: fixed` / `content` |
| `field-sizing:$x` | `field-sizing: var(--x)`（任意值/变量兜底） |

加全局关键字。

### `pointer-events:` → `pointer-events`

静态枚举(含 SVG 全集)+ 任意值/变量兜底。

| 名称 | 结果 |
|---|---|
| `pointer-events:auto` / `none` | `pointer-events: auto` / `none` |
| `pointer-events:visiblePainted` / `visibleFill` / `visibleStroke` / `visible` / `painted` / `fill` / `stroke` / `all` / `bounding-box` | 对应 SVG 值（Master CSS 全集） |
| `pointer-events:$x` | `pointer-events: var(--x)` |

加全局关键字。

### `resize:` → `resize`

静态枚举(标准值 + `x`/`y` 简写)+ 任意值/变量兜底。

| 名称 | 结果 |
|---|---|
| `resize:none` / `both` / `horizontal` / `vertical` / `block` / `inline` | 对应 `resize` 值 |
| `resize:x` | `resize: horizontal`（简写，valueMap） |
| `resize:y` | `resize: vertical`（简写，valueMap） |
| `resize:$x` | `resize: var(--x)`（任意值/变量兜底） |

加全局关键字。

> 以上 5 条均为静态枚举规则,统一加了动态任意值/变量兜底(`[…]` / `$x`),模式同 `appearance`:静态枚举经 `rulesStaticMap` 精确匹配优先,兜底规则只在未命中时运行,值无法解析则被引擎丢弃。`@cond` / `!important` 走现有管线。autocomplete 用 `[]`(不用 `$`)。
> - 现状:**已实现**。规则与 constants 见 [interactivity.ts](../packages/preset-standard/src/rules/interactivity.ts) / [constants.ts](../packages/preset-standard/src/constants.ts);测试见 [interactivity.test.ts](../packages/preset-standard/src/rules/interactivity.test.ts)。
> - 参考:[Master CSS · cursor](https://css.master.co/docs/cursor) / [pointer-events](https://css.master.co/docs/pointer-events) / [resize](https://css.master.co/docs/resize)（color-scheme / field-sizing 取 MDN 标准值）。

### `touch-action:` → `touch-action`

| 名称 | 结果 |
|---|---|
| `touch-action:auto` / `none` / `pan-x` / `pan-y` / `pan-left` / `pan-right` / `pan-up` / `pan-down` / `pinch-zoom` / `manipulation` | 对应 `touch-action` 值 |
| `touch-action:[pan-x_pan-y]` | `touch-action: pan-x pan-y`（任意值，多值用 `_` → 空格） |
| `touch-action:$x` | `touch-action: var(--x)` |

加全局关键字。

### `user-select:` → `user-select`

| 名称 | 结果 |
|---|---|
| `user-select:auto` / `text` / `none` / `contain` / `all` | 对应 `user-select` 值 |
| `user-select:$x` | `user-select: var(--x)`（任意值/变量兜底） |

加全局关键字。

### `user-drag:` → `-webkit-user-drag`

`user-drag` **没有标准 CSS 属性**,只有 `-webkit-user-drag`,故输出该前缀属性。

| 名称 | 结果 |
|---|---|
| `user-drag:auto` / `element` / `none` | `-webkit-user-drag: auto` / `element` / `none` |
| `user-drag:$x` | `-webkit-user-drag: var(--x)`（任意值/变量兜底） |

加全局关键字。

### scrollbar(Tailwind v4)

| 名称 | 结果 |
|---|---|
| `scrollbar-width:auto` / `thin` / `none` | `scrollbar-width` |
| `scrollbar-gutter:auto` / `stable` / `both-edges` | `scrollbar-gutter`（`both-edges`→`stable both-edges`） |
| `scrollbar-color:red-09` | `scrollbar-color`（颜色） |

> user-drag/scrollbar 等同 interactivity 枚举模式:静态枚举优先 + `[…]`/`$x` 动态兜底,`@cond`/`!important` 走现有管线。
> - 现状:**已实现**。见 [interactivity.ts](../packages/preset-standard/src/rules/interactivity.ts) / [constants.ts](../packages/preset-standard/src/constants.ts);测试见 [interactivity.test.ts](../packages/preset-standard/src/rules/interactivity.test.ts)。
> - 参考:[Master CSS · touch-action](https://css.master.co/docs/touch-action) / [user-select](https://css.master.co/docs/user-select) / [user-drag](https://css.master.co/docs/user-drag);scrollbar 取 Tailwind v4 / MDN。

## Optimization

渲染优化提示类(对应 Master CSS 的 Optimization 分组):`will-change` / `contain` / `text-rendering` / `font-smoothing`。规则在 [optimization.ts](../packages/preset-standard/src/rules/optimization.ts)。

### `will-change:` → `will-change`

| 名称 | 结果 |
|---|---|
| `will-change:auto` / `scroll` / `contents` / `transform` | `will-change: auto` / `scroll-position` / `contents` / `transform`（`scroll` → `scroll-position`，valueMap） |
| `will-change:$x` | `will-change: var(--x)`（任意值/变量兜底） |

加全局关键字。

### `contain:` → `contain`

| 名称 | 结果 |
|---|---|
| `contain:none` / `strict` / `content` / `size` / `inline-size` / `layout` / `style` / `paint` | 对应 `contain` 值 |
| `contain:[layout_paint]` | `contain: layout paint`（任意值，多值 `_` → 空格） |
| `contain:$x` | `contain: var(--x)` |

加全局关键字。

### `text-rendering:` → `text-rendering`

| 名称 | 结果 |
|---|---|
| `text-rendering:auto` / `optimizeSpeed` / `optimizeLegibility` / `geometricPrecision` | 对应 `text-rendering` 值 |
| `text-rendering:$x` | `text-rendering: var(--x)`（任意值/变量兜底） |

加全局关键字。

### `font-smoothing:` → `-webkit-font-smoothing` + `-moz-osx-font-smoothing`

`font-smoothing` **没有标准 CSS 属性**,两个预设各发射一对厂商前缀声明。

| 名称 | 结果 |
|---|---|
| `font-smoothing:antialiased` | `-webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale` |
| `font-smoothing:subpixel-antialiased` | `-webkit-font-smoothing: auto; -moz-osx-font-smoothing: auto` |

加全局关键字。

> will-change / contain / text-rendering 同枚举模式:静态枚举优先 + `[…]`/`$x` 动态兜底。font-smoothing 是固定双声明映射,无兜底。`@cond`/`!important` 走现有管线。
> - 实现说明:`will-change` / `contain` 原在 interactivity,本次迁入新建的 Optimization 系列。
> - 现状:**已实现**。见 [optimization.ts](../packages/preset-standard/src/rules/optimization.ts) / [constants.ts](../packages/preset-standard/src/constants.ts);测试见 [optimization.test.ts](../packages/preset-standard/src/rules/optimization.test.ts)。
> - 参考:[Master CSS · will-change](https://css.master.co/docs/will-change) / [contain](https://css.master.co/docs/contain) / [text-rendering](https://css.master.co/docs/text-rendering) / [font-smoothing](https://css.master.co/docs/font-smoothing)。

## Scroll

滚动相关(对应 Master CSS 的 Scroll 分组)。规则在 [scroll.ts](../packages/preset-standard/src/rules/scroll.ts)。

### `scroll-behavior:` / `scroll:` → `scroll-behavior`

| 名称 | 结果 |
|---|---|
| `scroll-behavior:auto` / `smooth` / `instant` | 对应值（`scroll:` 为简写） |
| `scroll-behavior:$x` | `scroll-behavior: var(--x)`（任意值/变量兜底） |

加全局关键字。

### `overscroll-behavior:` / `overscroll:` (+ `-x` / `-y`)

| 名称 | 结果 |
|---|---|
| `overscroll-behavior:auto` / `contain` / `none` | `overscroll-behavior: …`（`overscroll:` 为简写） |
| `overscroll-x:none` / `overscroll-behavior-x:none` | `overscroll-behavior-x: none` |
| `overscroll-y:auto` / `overscroll-behavior-y:auto` | `overscroll-behavior-y: auto` |
| `overscroll-behavior:$x` | `overscroll-behavior: var(--x)`（兜底） |

加全局关键字。

### `scroll-snap-type:` / `scroll-snap:` → `scroll-snap-type`

| 名称 | 结果 |
|---|---|
| `scroll-snap:none` / `x` / `y` / `both` / `block` / `inline` | `scroll-snap-type: …`（`scroll-snap:` 为简写） |
| `scroll-snap:x-mandatory` | `scroll-snap-type: x mandatory`（轴-严格度，连字号 → 空格） |
| `scroll-snap:both-proximity` | `scroll-snap-type: both proximity` |
| `scroll-snap-type:$x` | `scroll-snap-type: var(--x)`（兜底） |

加全局关键字。轴 × 严格度(`mandatory`/`proximity`)的组合用 `轴-严格度` 写,经 valueMap 映射为空格分隔。

### `scroll-snap-align:` / `snap-align:` → `scroll-snap-align`

| 名称 | 结果 |
|---|---|
| `scroll-snap-align:none` / `start` / `end` / `center` | 对应值（`snap-align:` 为简写） |

加全局关键字。

### `scroll-snap-stop:` / `snap-stop:` → `scroll-snap-stop`

| 名称 | 结果 |
|---|---|
| `scroll-snap-stop:normal` / `always` | 对应值（`snap-stop:` 为简写） |

加全局关键字。

### `scroll-m*:` → `scroll-margin*` · `scroll-p*:` → `scroll-padding*`

间距类,镜像 `m:` / `p:`:数值走 spacing scale,带方向后缀,支持任意值与负值。

| 名称 | 结果 |
|---|---|
| `scroll-m:4` | `scroll-margin: calc(var(--spacing) * 4)` |
| `scroll-mt:2` / `scroll-mr` / `scroll-mb` / `scroll-ml` | `scroll-margin-top: …` 等方向 |
| `scroll-mx:4` / `scroll-my:4` | `scroll-margin-inline` / `scroll-margin-block` |
| `scroll-m:[10px]` | `scroll-margin: 10px`（任意值） |
| `scroll-m:-4` | `scroll-margin: calc(var(--spacing) * -4)`（负值写在值里） |
| `scroll-p:4` / `scroll-pt:2` / `scroll-px:4` … | `scroll-padding*` 同理 |

> 枚举类(behavior / overscroll / snap-*)走静态枚举 + `[…]`/`$x` 兜底;`scroll-margin`/`scroll-padding` 复用 `directionSize`(同 `p`/`m`)。`@cond`/`!important` 走现有管线。
> - 实现说明:`scroll-behavior` / `scroll-snap-align` / `scroll-snap-stop` 原在 interactivity,本次迁入新建的 Scroll 系列;`overscroll-behavior`(+轴)、`scroll-snap-type`、`scroll-margin`/`scroll-padding` 为本次新增。
> - 现状:**已实现**。见 [scroll.ts](../packages/preset-standard/src/rules/scroll.ts) / [constants.ts](../packages/preset-standard/src/constants.ts);测试见 [scroll.test.ts](../packages/preset-standard/src/rules/scroll.test.ts)。
> - 参考:[Master CSS · scroll-behavior](https://css.master.co/docs/scroll-behavior) / [overscroll-behavior](https://css.master.co/docs/overscroll-behavior) / [scroll-snap-type](https://css.master.co/docs/scroll-snap-type) / [scroll-margin](https://css.master.co/docs/scroll-margin) / [scroll-padding](https://css.master.co/docs/scroll-padding)。

## Accessibility

无障碍相关。规则在 [accessibility.ts](../packages/preset-standard/src/rules/accessibility.ts);测试见 [accessibility.test.ts](../packages/preset-standard/src/rules/accessibility.test.ts)。

### `forced-color-adjust:` → `forced-color-adjust`

| 名称 | 结果 |
|---|---|
| `forced-color-adjust:auto` | `forced-color-adjust: auto` |
| `forced-color-adjust:none` | `forced-color-adjust: none` |

加全局关键字。

### `image-rendering:` → `image-rendering`

| 名称 | 结果 |
|---|---|
| `image-rendering:auto` | `image-rendering: auto` |
| `image-rendering:edge` | `image-rendering: crisp-edges`（`edge` 是 `crisp-edges` 的别名，valueMap） |
| `image-rendering:crisp-edges` | `image-rendering: crisp-edges`（标准值，直接写） |
| `image-rendering:pixelated` | `image-rendering: pixelated` |
| `image-rendering:smooth` | `image-rendering: smooth` |
| `image-rendering:high-quality` | `image-rendering: high-quality` |

加全局关键字。

### `screen-reader:` / `sr:` → 视觉隐藏工具

固定声明组(无单一属性映射),`sr:` 为简写。

| 名称 | 结果 |
|---|---|
| `screen-reader:only` / `sr:only` | `position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip:rect(0,0,0,0); white-space:nowrap; border-width:0`（屏幕阅读器可读、视觉隐藏） |
| `screen-reader:visible` / `sr:visible` | `position:static; width:auto; height:auto; padding:0; margin:0; overflow:visible; clip:auto; white-space:normal`（取消隐藏） |

> `@cond` / `!important` 走现有管线。`screen-reader` 经 valueMap 发射固定声明组(模式同 Tailwind 的 `sr-only` / `not-sr-only`)。
> - 现状:**已实现**(本次仅补文档)。`forced-color-adjust` / `image-rendering` 为静态枚举(无任意值兜底);`screen-reader` 为固定声明组。
> - 参考:[Master CSS · screen-readers](https://css.master.co/docs/screen-readers);`forced-color-adjust` / `image-rendering` 取 MDN 标准值。

## Layout

布局相关(对应 Master CSS 的 Layout 分组)。规则在 [layouts.ts](../packages/preset-standard/src/rules/layouts.ts);测试见 [layouts.test.ts](../packages/preset-standard/src/rules/layouts.test.ts)。`overscroll-behavior` 归在 [Scroll](#scroll) 分组。

### 枚举类(名称 → 属性 / 取值)

| 词条 | 属性 | 取值要点 |
|---|---|---|
| `columns:` | `columns` | `1c`–`9c`→`var(--container-Nc)`(消费 `theme.container`)、`auto`、列数(number)、任意值/`$x` |
| `break-before:` / `break-after:` | 同名 | `auto` `avoid` `all` `avoid-page` `page` `left` `right` `column` |
| `break-inside:` | `break-inside` | `auto` `avoid` `avoid-page` `avoid-column` |
| `box-decoration-break:` / `box-decoration:` | `box-decoration-break` | `slice` `clone` |
| `box-sizing:` | `box-sizing` | `border`→`border-box`、`content`→`content-box` |
| `display:` | `display` | 全量 display 值;`hidden`→`none`;任意值兜底 |
| `float:` | `float` | `left` `right` `none`;`start`→`inline-start`、`end`→`inline-end` |
| `clear:` | `clear` | `left` `right` `both` `none`;`start`/`end`→`inline-*` |
| `isolation:` | `isolation` | `auto` `isolate` |
| `object-fit:` / `object:` | `object-fit` | `contain` `cover` `fill` `none` `scale-down` |
| `object-position:` | `object-position` | placement 关键字(`top-left`→`top left`);任意值兜底 |
| `overflow:` / `overflow-x:` / `overflow-y:` | 同名 | `auto` `hidden` `clip` `visible` `scroll` `overlay`;任意值兜底 |
| `position:` | `position` | `static` `fixed` `absolute` `relative` `sticky` |
| `visibility:` | `visibility` | `visible` `hidden` `collapse` |
| `z-index:` / `z:` | `z-index` | `auto` `1` `10` `100` `-1`;任意值兜底 |

### `aspect:` → `aspect-ratio`

| 名称 | 结果 |
|---|---|
| `aspect:square` | `aspect-ratio: 1/1` |
| `aspect:video` | `aspect-ratio: 16/9` |
| `aspect:16/9` | `aspect-ratio: 16/9`（直接分数） |
| `aspect:[4/3]` | `aspect-ratio: 4/3`（任意值） |
| `aspect:auto` | `aspect-ratio: auto` |

### inset 定位边(spacing scale,镜像 `m:`/`p:`)

| 名称 | 结果 |
|---|---|
| `top:4` / `right:` / `bottom:` / `left:` | `top: calc(var(--spacing) * 4)` 等单边 |
| `inset:4` | `inset: calc(var(--spacing) * 4)`（四边） |
| `inset-x:2` | `left` + `right` |
| `inset-y:2` | `top` + `bottom` |
| `start:4` / `end:4` | `inset-inline-start` / `inset-inline-end` |
| `top:1x` / `left:-4` / `top:full` / `top:[10px]` | 命名 scale / 负值 / 分数 / 任意值（同 `m:`） |

> 枚举类经 `rulesStaticMap` 优先,部分(display/overflow/object-position/z-index)带 `[…]`/`$x` 兜底;inset 边复用 `resolveSpacingValue`(同 `m:`/`p:`/`scroll-m:`)。`@cond`/`!important` 走现有管线。
> - 现状:**已实现**。常量见 [constants.ts](../packages/preset-standard/src/constants.ts)。
> - 实现说明:`overscroll-behavior` 已在 Scroll 分组,layouts 不重复;`resolveSpacingValue` 本次从 `directionSize` 抽出复用。
> - 参考:Master CSS Layout 分组 / MDN 标准值。

## Sizing

尺寸相关(对应 teasim/Master CSS 的 Sizing 分组)。规则在 [sizing.ts](../packages/preset-standard/src/rules/sizing.ts);测试见 [sizing.test.ts](../packages/preset-standard/src/rules/sizing.test.ts)。

词条:`w:` `h:`、`min-w:` `max-w:` `min-h:` `max-h:`、`size:`(同时设宽高)、`size-min:` `size-max:`。

**取值解析(所有词条统一,镜像 teasim `getSizeValue`)**:

| 输入 | 结果 | 说明 |
|---|---|---|
| `w:4` | `width: calc(var(--spacing) * 4)` | 数值 → spacing scale |
| `w:0.5` | `width: calc(var(--spacing) * 0.5)` | 小数同理 |
| `w:1/2` | `width: 50%` | 分数 → 百分比 |
| `w:1x` … `9x` | `width: var(--spacing-Nx)` | 命名 spacing key |
| `w:1c` … `9c` | `width: var(--container-Nc)` | container key(消费 `theme.container`) |
| `w:auto` | `width: auto` | |
| `w:full` | `width: 100%` | |
| `w:screen` | `width: 100vw`（`h:screen` → `100vh`） | 轴相关 |
| `w:min` / `max` / `fit` | `width: min-content` / `max-content` / `fit-content` | |
| `w:stretch` | `width: stretch` | |
| `w:dvw` / `svh` / `lvh` / `px` … | `width: 100dvw` / `100svh` / … / `1px` | 视口单位 / px |
| `w:[2px]` / `w:[--var]` / `w:$x` | 任意值 / 变量 | |

**词条 → 属性**:`w:`→`width`、`h:`→`height`,`min-`/`max-` 前缀加到对应属性(`min-w:`→`min-width` 等);`size:`→`width`+`height`,`size-min:`→`min-width`+`min-height`,`size-max:`→`max-width`+`max-height`。

**逻辑尺寸**(Tailwind v4):`is:`→`inline-size`、`bs:`→`block-size`,同样支持 `min-`/`max-` 前缀(`min-is:`→`min-inline-size`)。取值解析同上(`is` 走 inline/`bs` 走 block 的 screen 轴)。

> `@cond`/`!important` 走现有管线。取值解析无效则丢弃。
> - 现状:**已实现**。语义照搬 teasim `getSizeValue`,语法改为 TeaCSS 冒号(`w:1` 而非 `w-1`);teasim 专有的裸 `w`→`var(--ts-w)` 与 `w:screen-<bp>` 断点变体**未移植**(非核心取值)。
> - 参考:teasim `styles/src/unocss/rules/sizings.ts`;[Master CSS · width](https://css.master.co/docs/width) 等。

## Spacing

内外边距与子元素间距。规则在 [spacings.ts](../packages/preset-standard/src/rules/spacings.ts);测试见 [spacings.test.ts](../packages/preset-standard/src/rules/spacings.test.ts)。

### `p*:` → `padding*` · `m*:` → `margin*`

数值走 spacing scale,带方向后缀,支持任意值、命名 key、分数、负值(负号写在值里,无 `-m:4` 属性侧写法)。

| 名称 | 结果 |
|---|---|
| `p:4` | `padding: calc(var(--spacing) * 4)` |
| `px:4` / `py:4` | `padding-inline` / `padding-block` |
| `pt:1` / `pr` / `pb` / `pl` | `padding-top` 等物理方向 |
| `ps:4` / `pe:4` | `padding-inline-start` / `padding-inline-end` |
| `pbs:2` / `pbe` / `pis` / `pie` | `padding-block-start` 等逻辑方向 |
| `m:4` / `mt:` / `mx:` … | `margin*` 同理(全部方向后缀同 `p`) |
| `m:auto` / `mx:auto` | `margin: auto` / `margin-inline: auto` |
| `m:1x` | `margin: var(--spacing-1x)`（命名 scale key） |
| `m:1/2` | `margin: calc(var(--spacing) * 0.5)`（分数） |
| `m:-4` | `margin: calc(var(--spacing) * -4)`（负值写在值里） |
| `m:[10px]` / `m:$x` | 任意值 / 变量 |

方向后缀全集(p/m 通用):无后缀、`x`/`y`(inline/block 轴)、`t`/`r`/`b`/`l`(物理)、`s`/`e`(inline-start/end)、`bs`/`be`/`is`/`ie`(逻辑)。

### `space-x:` / `space-y:` → 子元素间距

给 `> :not(:last-child)` 加 margin,用 `--T-space-{x,y}-reverse` 变量支持反向。

| 名称 | 结果 |
|---|---|
| `space-x:4` | `:where(.space-x\:4>:not(:last-child)){--T-space-x-reverse:0; margin-inline-start: calc(… * var(--T-space-x-reverse)); margin-inline-end: calc(… * calc(1 - var(--T-space-x-reverse)))}` + `@property` 声明 |
| `space-y:2` | 同理,作用于 `margin-block-*` |
| `space-x:reverse` | `--T-space-x-reverse: 1`（翻转间距方向） |

> `@cond`/`!important` 走现有管线。`p`/`m` 复用 `directionSize`(同 sizing/scroll 的 `resolveSpacingValue`);`space-*` 发射 `@property` 注册 reverse 变量。
> - 现状:**已实现**(本次仅补文档)。语义与 teasim `spacings.ts` 一致,语法为 TeaCSS 冒号。
> - 参考:teasim `styles/src/unocss/rules/spacings.ts`;[Master CSS · margin](https://css.master.co/docs/margin) / [padding](https://css.master.co/docs/padding) / [gap](https://css.master.co/docs/gap)。

## Flexbox & Grid

弹性盒与网格(对应 teasim/Master CSS 的 Flex + Grid 分组)。规则在 [flexbox.ts](../packages/preset-standard/src/rules/flexbox.ts);测试见 [flexbox.test.ts](../packages/preset-standard/src/rules/flexbox.test.ts)。

### flex

| 名称 | 结果 |
|---|---|
| `flex:1` / `auto` / `initial` / `none` | `flex: 1 1 0%` / `1 1 auto` / `0 1 auto` / `none` |
| `flex:2` / `flex:[4]` / `flex:$x` | `flex: 2` / `4` / `var(--x)`（数值/任意值/变量） |
| `flex:row` / `row-reverse` / `column` / `column-reverse` | `flex-direction: …` |
| `flex:wrap` / `nowrap` / `wrap-reverse` | `flex-wrap: …` |
| `basis:2` / `1x` / `1c` / `auto` / `full` / `px` | `flex-basis`（spacing scale / 命名 / container / 关键字） |
| `grow:2` / `grow:[--var]` | `flex-grow` |
| `shrink:none` / `shrink:2` | `flex-shrink`（`none`→`0`） |
| `order:first` / `last` / `none` / `2` / `-2` | `order`（`first`→`calc(-infinity)`、`last`→`calc(infinity)`） |

### gap

| 名称 | 结果 |
|---|---|
| `gap:2` / `gap:1x` / `gap:[2]` | `gap`（spacing scale / 命名 / 任意值） |
| `gap-x:2` / `gap-y:2` | `column-gap` / `row-gap` |

### grid

| 名称 | 结果 |
|---|---|
| `grid-cols:3` / `grid-rows:2` | `grid-template-columns/rows: repeat(N,minmax(0,1fr))` |
| `grid-cols:none` / `subgrid` / `stretch` / `[…]` | `grid-template-columns: none` / `subgrid` / `minmax(0, 1fr)` / 任意值 |
| `grid-col:2` / `grid-row:auto` | `grid-column` / `grid-row`（行级定位,单数属性） |
| `grid-col-span:2` / `grid-col-span:full` | `grid-column: span 2/span 2` / `1/-1` |
| `grid-col-start:2` / `grid-row-end:3` | `grid-column-start` / `grid-row-end` |
| `grid-flow:row` / `row-dense` / `column` … | `grid-auto-flow`（`row-dense`→`row dense`） |
| `grid-auto-cols:min` / `grid-auto-rows:max` | `grid-auto-columns/rows`（`min`→`min-content`） |
| `grid-area:[a]` | `grid-area` |

### justify / align / place(对齐)

| 词条 | 属性 |
|---|---|
| `justify:` | `justify-content`（`between`→`space-between` 等,值经 align map） |
| `justify-items:` / `justify-self:` | `justify-items` / `justify-self` |
| `align-content:` | `align-content` |
| `items:` | `align-items`（`start`→`flex-start`、`end`→`flex-end`） |
| `self:` | `align-self` |
| `place-content:` / `place-items:` / `place-self:` | `place-*` |

> 对齐值经 `flexboxAlignMap`(flex 容器,`start`→`flex-start`)/`flexboxPlaceMap`(grid,`start`→`start`)映射。`@cond`/`!important` 走现有管线。
> - 现状:**已实现**。语义照搬 teasim `flexbox.ts`,语法改为 TeaCSS 冒号(`flex:row` 而非 `flex-row`、`justify:center` 而非 `justify-center`);teasim 专有的裸值 `flex`→`var(--ts-*)` 未移植。grid 行级(`grid-col`)用单数属性、模板/auto(`grid-cols`/`grid-auto-cols`)用复数属性。
> - 参考:teasim `styles/src/unocss/rules/flexbox.ts`。

## Typography

字体与文本(对应 teasim/Master CSS 的 Font + Text + List 分组)。规则在 [typography.ts](../packages/preset-standard/src/rules/typography.ts);测试见 [typography.test.ts](../packages/preset-standard/src/rules/typography.test.ts)。消费主题排版 scale(`font-weight`/`font-size`/`line-height`/`letter-spacing`/`word-spacing`/`font-family`,由 preflight 发为 CSS 变量)。

### font

| 名称 | 结果 |
|---|---|
| `font:italic` / `oblique` / `normal` | `font-style` |
| `font:sans` / `serif` / `mono` | `font-family: var(--font-family-sans)` 等 |
| `font:thin` / `light` / `regular` / `medium` / `bold` | `font-weight: var(--font-weight-bold)` 等 |
| `font:3x` / `font:[20px]` | `font-size`（shorthand;主题 key → `var(--font-size-3x)`,否则 raw） |
| `font-size:3x` / `font-weight:600` / `font-family:[Inter]` | 显式属性 |
| `font-stretch:` / `font-synthesis:` / `font-variant-numeric:` | 各自属性(`normal-nums`→`normal`) |

### text

| 名称 | 结果 |
|---|---|
| `text:left` / `center` / `right` / `justify` / `start` / `end` | `text-align` |
| `text:uppercase` / `lowercase` / `capitalize` / `normalcase` | `text-transform`（`normalcase`→`none`） |
| `text:wrap` / `nowrap` / `balance` / `pretty` | `text-wrap` |
| `text:ellipsis` / `clip` / `truncate` | `text-overflow`（`truncate`→`ellipsis`） |
| `text:mixed` / `upright` / `sideways` | `text-orientation` |
| `text-truncate` | `overflow:hidden; text-overflow:ellipsis; white-space:nowrap`（固定组） |
| `text:red-09` / `text:[#abc]` / `text:current` / `text:blue-09/50` | **颜色**(动态兜底,复用 colorHandler;`/NN`→oklab 混合) |
| `text-indent:4` | `text-indent`（spacing scale / 任意值） |

> `text:` 重载:对齐/变换等枚举值经 rulesStaticMap 优先;其余落到 `text:<color>` 颜色兜底。

### decoration / line / list

| 名称 | 结果 |
|---|---|
| `decoration:underline` / `overline` / `strikeline` / `none` | `text-decoration-line`（`strikeline`→`line-through`） |
| `decoration:solid` / `dashed` / `wavy` … | `text-decoration-style` |
| `decoration:auto` / `from-font` | `text-decoration-thickness` |
| `decoration:red-09` | `text-decoration-color`（颜色） |
| `decoration-thickness:2` / `underline-offset:2` | 厚度 / 下划线偏移 |
| `leading:tight` / `none` / `1x` / `[1.4]` | `line-height`（主题 key → var、`none`→`1`、否则 raw） |
| `line-clamp:3` / `line-clamp:none` | `-webkit-line-clamp` 固定组 |
| `list:inside` / `outside` | `list-style-position` |
| `list-type:disc` / `zero` / … | `list-style-type`（`zero`→`decimal-leading-zero`） |
| `list-image:[url(x.png)]` | `list-style-image` |

### 间距 / 换行 / 其它

| 名称 | 结果 |
|---|---|
| `tracking:normal` / `widest` / `1x` | `letter-spacing`（主题 key → var,否则 raw） |
| `word-spacing:1x` | `word-spacing` |
| `word-break:normal` / `all` / `keep` | `word-break`（`all`→`break-all`,经 map） |
| `white-space:` | `white-space` |
| `align:middle` / `vertical-align:` | `vertical-align` |
| `writing-mode:vertical-rl` … | `writing-mode`（`normal`→`horizontal-tb`） |
| `hyphens:auto` … | `hyphens` |
| `content-visibility:auto` … | `content-visibility` |
| `content:[…]` | `content`（CSS content 属性,任意值/`none`/`empty`/`$x`） |
| `tab:4` | `tab-size` |
| `wrap:normal` / `break` / `anywhere` | `overflow-wrap`（`break`→`break-word`） |
| `font-feature:[…]` | `font-feature-settings`（任意值/变量） |

> 主题排版 scale 本批新增(`themes/typography.ts`),preflight 循环发为 `--font-weight-bold`/`--font-size-3x`/… 等变量。`@cond`/`!important` 走现有管线。
> - 实现说明:语义照搬 teasim `typography.ts`,语法改冒号;teasim 的 opacity CSS-var 机制改用颜色 `/NN` oklab 混合;新增 6 个排版主题 scale + 扩展 preflight 发射。**`content:` 释放**——flexbox 的 align-content 同批从 `content:` 改回全名 `align-content:`,`content:` 现专用于 CSS content 属性。
> - 参考:teasim `styles/src/unocss/rules/typography.ts`。

## Backgrounds

背景相关(对应 teasim/Master CSS 的 Background 分组),**非渐变部分**。规则在 [backgrounds.ts](../packages/preset-standard/src/rules/backgrounds.ts);测试见 [backgrounds.test.ts](../packages/preset-standard/src/rules/backgrounds.test.ts)。`bg:<color>` 背景色在 [colors.ts](../packages/preset-standard/src/rules/colors.ts)(见 §Interactivity 同款 colorHandler);渐变(from/via/to、linear/radial/conic)留后续 PR。

| 名称 | 结果 |
|---|---|
| `bg-position:center` / `top-left` / `[10px_20px]` | `background-position`（placement → 空格,任意值） |
| `bg-origin:border` / `content` | `background-origin`（→ `*-box`） |
| `bg-clip:border` / `text` | `background-clip`（→ `*-box` / `text`） |
| `bg-repeat:x` / `y` / `both` / `none` / `space` / `round` | `background-repeat`（`x`→`repeat-x`、`none`→`no-repeat`、`both`→`repeat`） |
| `bg-image:none` / `[url(x.png)]` | `background-image` |
| `bg-attach:fixed` / `local` / `scroll` | `background-attachment` |
| `bg-blend:multiply` … | `background-blend-mode` |
| `bg-size:cover` / `contain` / `auto` / `full` / `[200px]` | `background-size`（`full`→`100%`） |

> background-position 用显式 `bg-position:` 前缀(不占 `bg:`),避免与 `bg:<color>` 冲突(`bg:center` 否则会被当颜色)。枚举类经 map 映射 + 任意值兜底。`@cond`/`!important` 走现有管线。
> - 现状:**已实现(非渐变)**。常量/映射(placementMap/boxMap/repeatMap)已就绪。渐变见下。
> - 参考:teasim `styles/src/unocss/rules/backgrounds.ts`。

### 背景渐变

规则在 [gradients.ts](../packages/preset-standard/src/rules/gradients.ts);测试见 [gradients.test.ts](../packages/preset-standard/src/rules/gradients.test.ts)。用 `--T-gradient-*` CSS 变量族 + `@property` 声明,`bg-linear/radial/conic` 建立渐变,`bg-from/via/to` 设色标。

| 名称 | 结果 |
|---|---|
| `bg-linear-45` / `bg-conic-90` | `--T-gradient-position: 45deg in oklab` + `background-image: linear-gradient(var(--T-gradient-stops))` |
| `bg-linear-to-top-right` | `--T-gradient-position: to top right in oklab` + image |
| `bg-radial` | radial-gradient |
| `bg-linear-45/oklch` | 插值方法修饰(`/oklch`→`in oklch`、`/longer`→`in oklch longer hue`、`/[…]`自定义) |
| `bg-from:red-09` / `bg-to:[#abc]` / `bg-from:current` | `--T-gradient-from/to` 色标(颜色全语法)+ stops 链 |
| `bg-via:blue-09` | `--T-gradient-via` + via-stops 链 |
| `bg-from-position:20%` | `--T-gradient-from-position`（色标位置） |

> 用法:`bg-linear-45 bg-from:red-09 bg-to:blue-09` 组合成 `linear-gradient(45deg in oklab, var(--color-red-09) 0%, var(--color-blue-09) 100%)`。色标复用 colorHandler 的 resolveColor;插值默认 `in oklab`。`@cond`/`!important` 走现有管线。
> - 现状:**已实现**。
> - 参考:teasim `styles/src/unocss/rules/backgrounds.ts`(gradient 部分)。

## Borders

边框相关(对应 teasim/Master CSS 的 Border 分组):border 宽/色/样式、radius(rounded)、outline、divide。规则在 [borders.ts](../packages/preset-standard/src/rules/borders.ts);测试见 [borders.test.ts](../packages/preset-standard/src/rules/borders.test.ts)。颜色复用 colorHandler;宽度走 spacing scale;radius 消费 `theme.radius`。

### border 宽度 / 颜色 / 样式

| 名称 | 结果 |
|---|---|
| `border` / `b` | `border-width: 1px`（裸 = 四边 1px） |
| `border-x` / `border-t` … | 方向 1px（`border-inline-width` / `border-top-width`） |
| `border:2` / `border-t:2` / `border:[3px]` | `border*-width`（spacing scale / 任意值） |
| `border-color:red-09` / `border-t-color:blue-09` / `[#abc]` | `border*-color`（颜色全语法） |
| `border-style:solid` / `dashed` … | `border-style` |

> 方向后缀同 spacing(`x/y/t/r/b/l/s/e/bs/be/is/ie`)。`border:` 只解析宽度;边框色用 `border-color:`。

### radius — `rounded:` / `rd:`

| 名称 | 结果 |
|---|---|
| `rounded` / `rd` | `border-radius`（默认 radius） |
| `rounded:3x` | `border-radius: var(--radius-3x)`（消费 theme.radius） |
| `rounded:full` / `rounded:none` | `calc(infinity * 1px)` / `0px` |
| `rounded-t:2x` / `rounded-tl:1x` | 角后缀（`t`→上两角、`tl`→左上角） |
| `rounded:[10px]` | 任意值 |

### outline

| 名称 | 结果 |
|---|---|
| `outline:2` / `outline-width:2` | `outline-width` |
| `outline-offset:2` | `outline-offset` |
| `outline-color:red-09` | `outline-color`（颜色） |
| `outline-style:dashed` … | `outline-style` |

### divide(子元素分隔边框)

| 名称 | 结果 |
|---|---|
| `divide-x:2` / `divide-y:1` | `> :not(:last-child)` 的 `border-left/right-width`（x）或 `border-top/bottom-width`（y） |
| `divide-color:red-09` | 子元素 `border-color`（颜色） |
| `divide-style:dashed` | 子元素 `border-style` |

> `@cond`/`!important` 走现有管线。teasim 的逐方向 opacity CSS-var 机制未移植(改用颜色 `/NN` oklab 混合);divide 用 `notLastChildSelector` 作用于 `> :not(:last-child)`(teasim 的 reverse 变量暂未移植)。
> - 现状:**已实现**。常量/映射(cornerMap/directionMap/borderStyleValues/radius)已就绪。
> - 参考:teasim `styles/src/unocss/rules/borders.ts`。

## Effects

视觉效果(对应 teasim/Master CSS 的 Effect 分组):opacity、mix-blend-mode、box-shadow/text-shadow、ring、mask 静态属性。规则在 [effects.ts](../packages/preset-standard/src/rules/effects.ts);测试见 [effects.test.ts](../packages/preset-standard/src/rules/effects.test.ts)。shadow scale 见 [themes/shadow.ts](../packages/preset-standard/src/themes/shadow.ts)。

| 名称 | 结果 |
|---|---|
| `op:50` / `opacity:50` / `op:[0.5]` | `opacity`（percent / 任意值） |
| `mix-blend:multiply` … | `mix-blend-mode` |
| `shadow:2x` / `shadow:none` / `shadow:[…]` | `box-shadow`（主题 scale 层叠 / `none` / 任意值） |
| `inset-shadow:1x` | `box-shadow`（inset 主题 scale） |
| `text-shadow:2x` / `none` | `text-shadow`（主题 scale） |
| `ring` / `ring:2` | 环形 box-shadow（含 offset 间隙合成:`offset-shadow, 0 0 0 calc(Npx + offset) var(--T-ring-color, currentColor)`） |
| `ring-color:blue-09` | `--T-ring-color`（颜色） |
| `inset-ring` / `inset-ring:2` | inset 版 ring |
| `ring-offset:2` | `--T-ring-offset-width`（环与元素间的间隙） |
| `ring-offset-color:red-09` | `--T-ring-offset-color`（间隙填充色） |
| `mask-clip:` / `mask-origin:` / `mask-repeat:` / `mask-type:` / `mask-mode:` / `mask-size:` / `mask-position:` / `mask-composite:` | 各 mask 属性（经 map:`border`→`*-box`、`x`→`repeat-x`、`match`→`match-source`、`full`→`100%`、`none`→`no-clip`） |
| `mask-image:[…]` | `mask-image`（任意值） |

> shadow scale 用**自包含字面 rgba**(不依赖透明色板),`themes/shadow.ts` 的 `boxShadow`/`insetShadow`/`textShadow` 每项是层列表,规则 join 成一条。ring 用 box-shadow 组合 + `--T-ring-color` / `--T-ring-offset-*` 变量(`@property` 默认 offset 0)。`@cond`/`!important` 走现有管线。
> - 现状:**已实现(核心 + ring-offset)**。
> - mask 渐变图像引擎见下;teasim 的逐层 opacity CSS-var 等高级机制未移植(用颜色 `/NN`)。
> - 参考:teasim `styles/src/unocss/rules/effects.ts`。

### mask 渐变图像

规则在 [mask-gradients.ts](../packages/preset-standard/src/rules/mask-gradients.ts);测试见 [mask-gradients.test.ts](../packages/preset-standard/src/rules/mask-gradients.test.ts)。用 `--T-mask-*` 变量族 + `@property`,把 `--T-mask-linear/radial/conic` 合成 `mask-image`(`mask-composite: intersect`)。

| 名称 | 结果 |
|---|---|
| `mask-linear-45` / `mask-conic-90` | `--T-mask-linear: linear-gradient(...)` + 位置 |
| `mask-linear-from-black` / `mask-conic-from-red-09` / `mask-linear-to-transparent` | 设 `--T-mask-<g>-stops` 链 + `--T-mask-<g>-from/to-color`（颜色全语法） |
| `mask-radial-from-0%` | radial stops |
| `mask-t-from-50%` / `mask-b-to-red-09` / `mask-x-from-20%` | 边缘遮罩(`mask-t/r/b/l/x/y`),各方向 linear-gradient |

> 移植自 teasim 的 `handleMaskImage`(`--ts-mask-*`→`--T-mask-*`),颜色经 resolveColor。未命中色标时由 `@property` 初值(from=black/to=transparent)兜底。`@cond`/`!important` 走现有管线。
> - 现状:**已实现**。
> - 参考:teasim `styles/src/unocss/rules/effects.ts`(mask 部分)。

## Filters

滤镜(对应 teasim/Master CSS 的 Filter 分组):filter 各子滤镜 + backdrop-* 对应项。规则在 [filters.ts](../packages/preset-standard/src/rules/filters.ts);测试见 [filters.test.ts](../packages/preset-standard/src/rules/filters.test.ts)。blur/dropShadow scale 见 [themes/filter.ts](../packages/preset-standard/src/themes/filter.ts)。

每个子滤镜写一个 `--T-<name>` 变量,复合 `filter` / `backdrop-filter` 重读全部变量 → 多滤镜可叠加。

| 名称 | 结果 |
|---|---|
| `filter` / `backdrop-filter` | 复合滤镜(重读所有子变量) |
| `blur-2x` / `blur-[2px]` | `--T-blur: blur(0.5rem)`（消费 theme.blur）+ 复合 |
| `brightness-50` / `contrast-125` / `saturate-150` | `--T-*: brightness(50%)` 等 + 复合 |
| `grayscale` / `grayscale-50` / `invert` / `sepia` | percent（默认 100%）+ 复合 |
| `hue-rotate-90` | `--T-hue-rotate: hue-rotate(90deg)` |
| `backdrop-blur-3x` / `backdrop-grayscale` / `backdrop-opacity-50` … | backdrop 版(发 `-webkit-` + 标准) |
| `drop-shadow` / `drop-shadow-2x` / `drop-shadow-[…]` / `drop-shadow-none` | `--T-drop-shadow: drop-shadow(...)`（theme.dropShadow 层叠 / 任意值） |
| `filter:[…]` / `backdrop-filter:[…]` | 复合任意值 |

> 复合机制照搬 teasim(`--T-<name>` 变量 + `@property` 声明)。blur 消费 `theme.blur`,drop-shadow 消费 `theme.dropShadow`(层列表 join 成多个 `drop-shadow()`)。drop-shadow 的颜色拆分(teasim colorableShadows)未移植,用 theme scale + 任意值。`@cond`/`!important` 走现有管线。
> - 现状:**已实现**。
> - 参考:teasim `styles/src/unocss/rules/filters.ts`。

## Transforms

变换(对应 teasim/Master CSS 的 Transform 分组)。规则在 [transforms.ts](../packages/preset-standard/src/rules/transforms.ts);测试见 [transforms.test.ts](../packages/preset-standard/src/rules/transforms.test.ts)。用 CSS 现代独立变换属性(`translate`/`rotate`/`scale`),skew 走 `transform`。

| 名称 | 结果 |
|---|---|
| `translate:4` / `translate-x:4` / `translate-y:full` / `translate-z:2` | `translate`（数值→spacing scale、`full`→100%、轴定位补 0） |
| `translate:none` / `translate:[10px]` | `translate: none` / 任意值 |
| `rotate:45` / `rotate-x:90` | `rotate: 45deg` / `rotate: x 90deg` |
| `rotate:none` / `rotate:[0.5turn]` | `rotate: none` / 任意值 |
| `scale:50` / `scale-x:75` | `scale: 50%` / `scale: 75% 1`（轴补 1） |
| `scale:none` / `scale:[1.5]` | `scale: none` / 任意值 |
| `skew-x:6` / `skew-y:12` | `transform: skewX(6deg)` / `skewY(12deg)` |
| `backface:hidden` / `visible` | `backface-visibility` |
| `perspective:none` / `perspective:[800px]` | `perspective` |
| `perspective-origin:center` … | `perspective-origin`（placement） |
| `origin:center` / `top-left` / `[…]` | `transform-origin`（placement / 任意值） |
| `transform:border` | `transform-box: border-box` |
| `transform:flat` / `3d` | `transform-style`（`3d`→`preserve-3d`） |
| `transform:none` / `transform:[…]` | `transform` shorthand |
| `zoom:50` / `normal` / `reset` / `[1.5]` | `zoom`（数值→`%`,Tailwind v4） |

> 用独立变换属性(非 `transform` 简写),所以多个变换通过 `translate`/`rotate`/`scale` 各自属性叠加;teasim 的 `--ts-*` xyz 变量组合 + gpu/cpu 模式未移植。`@cond`/`!important` 走现有管线。
> - 现状:**已实现**。
> - 参考:teasim `styles/src/unocss/rules/transforms.ts`。

## Transitions

过渡(对应 teasim/Master CSS 的 Transition 分组)。规则在 [transitions.ts](../packages/preset-standard/src/rules/transitions.ts);测试见 [transitions.test.ts](../packages/preset-standard/src/rules/transitions.test.ts)。

| 名称 | 结果 |
|---|---|
| `transition` | 默认过渡(常用属性集 + `ease` + `150ms`) |
| `transition:colors` / `opacity` / `shadow` / `transform` / `none` | `transition-property` 关键字映射(`colors`→色相关属性列表等) + 默认 timing/duration |
| `transition:[width]` | 任意 property |
| `transition-behavior:normal` / `discrete` | `transition-behavior`（`discrete`→`allow-discrete`） |
| `property:transform` / `[width,height]` | `transition-property`（关键字 / 任意值） |
| `duration:150` / `none` / `[2s]` | `transition-duration`（theme.duration:`none`→`0s`,否则 time:150→150ms） |
| `delay:100` / `[0.5s]` | `transition-delay` |
| `timing:ease-in` / `tooltip` / `linear` / `[cubic-bezier(...)]` | `transition-timing-function`（theme.timing 缓动曲线 → 关键字 → 任意值） |

> `duration:`/`timing:` 先查 theme.duration/theme.timing(如 `timing:ease-in`→tuned cubic-bezier、`duration:none`→`0s`),再回退 time handler / 关键字。property 经关键字 map。`@cond`/`!important` 走现有管线。
> - 现状:**已实现**。
> - 参考:teasim `styles/src/unocss/rules/transitions.ts`。

## Animations

动画(对应 teasim/Master CSS 的 Animation 分组),显式子属性形式。规则在 [animations.ts](../packages/preset-standard/src/rules/animations.ts);测试见 [animations.test.ts](../packages/preset-standard/src/rules/animations.test.ts)。

| 名称 | 结果 |
|---|---|
| `animation:none` / `animation:spin` / `animation:[…]` | `animation`（name / 简写任意值） |
| `animation-name:spin` | `animation-name` |
| `animation-duration:1s` / `[2000ms]` | `animation-duration`（time） |
| `animation-delay:100` | `animation-delay`（100→100ms） |
| `animation-timing:linear` / `[ease-in-out]` | `animation-timing-function` |
| `animation-count:3` / `infinite` | `animation-iteration-count` |
| `animation-direction:normal` / `reverse` / `alternate` / `alternate-reverse` | `animation-direction` |
| `animation-fill:none` / `forwards` / `backwards` / `both` | `animation-fill-mode` |
| `animation-play:paused` / `running` | `animation-play-state` |

> animation-duration:/timing: 复用 theme.duration/timing scale;keyframes 由用户定义未做 scale;采用显式子属性(而非 teasim 的重载式 `animate-*`)。`@cond`/`!important` 走现有管线。
> - 现状:**已实现**。
> - 参考:teasim `styles/src/unocss/rules/animations.ts`。

## Tables

表格(对应 teasim/Master CSS 的 Table 分组)。规则在 [tables.ts](../packages/preset-standard/src/rules/tables.ts);测试见 [tables.test.ts](../packages/preset-standard/src/rules/tables.test.ts)。

| 名称 | 结果 |
|---|---|
| `border-collapse:collapse` / `separate` | `border-collapse` |
| `table-layout:fixed` / `table:auto` | `table-layout` |
| `caption-side:top` / `caption:bottom` | `caption-side` |
| `cells-empty:show` / `hide` | `empty-cells` |
| `border-spacing:4` / `bsp:2` | `border-spacing`（spacing scale,x/y 同值) |
| `bsp-x:4` / `bsp-y:2` | 单轴(`--T-bsp-x`/`--T-bsp-y` 变量组合) |
| `bsp:[3px]` | 任意值 |

> **命名注意**:用 `cells-empty:`(非 `empty-cells:`)——`empty-` 前缀会与 `:empty` 伪类变体冲突(被解析成 `empty` 伪类 + `cells:hide`)。`@cond`/`!important` 走现有管线。
> - 现状:**已实现**。
> - 参考:teasim `styles/src/unocss/rules/tables.ts`。

## SVG

SVG 描边/填充(对应 teasim/Master CSS 的 SVG 分组)。规则在 [svg.ts](../packages/preset-standard/src/rules/svg.ts);测试见 [svg.test.ts](../packages/preset-standard/src/rules/svg.test.ts)。

| 名称 | 结果 |
|---|---|
| `fill:none` / `fill:red-09` / `[#abc]` / `current` | `fill`（颜色全语法 + none） |
| `stroke:none` | `stroke: none` |
| `stroke:2` / `stroke:1/2` | `stroke-width`（数值/分数 → 宽度） |
| `stroke:blue-09` / `[#abc]` / `current` | `stroke`（非数值 → 描边色） |
| `stroke-width:2` | `stroke-width` |
| `stroke-array:4` | `stroke-dasharray` |
| `stroke-offset:2` | `stroke-dashoffset`（2→2px） |
| `stroke-cap:round` / `auto` / `square` | `stroke-linecap`（`auto`→`butt`） |
| `stroke-join:bevel` / `auto` / `clip` | `stroke-linejoin`（`auto`→`miter`、`clip`→`miter-clip`） |

> `fill:`/`stroke:` 颜色复用 colorHandler。`stroke:` 重载:**数值/分数→stroke-width**,否则当描边色。`@cond`/`!important` 走现有管线。
> - 现状:**已实现**。
> - 参考:teasim `styles/src/unocss/rules/svg.ts`。

## Variables

`$` 主题变量(proposal-v0 §值 5,#14)。规则在 [variable.ts](../packages/preset-standard/src/rules/variable.ts);测试见 [variable.test.ts](../packages/preset-standard/src/rules/variable.test.ts)。

`$` 按位置区分引用与定义:

| 名称 | 结果 | 说明 |
|---|---|---|
| `$size:2.5rem` | `--size: 2.5rem` | **属性侧** = 定义自定义属性(`$`-去除后的名字,无命名空间映射) |
| `$gap:1rem` | `--gap: 1rem` | 同上 |
| `$color-card-red:#f00` | `--color-card-red: #f00` | 名字可含连字符 |
| `m:$gap` | `margin: var(--gap)` | **值侧** = 逐字引用(由各规则的 cssvar handler / 颜色 resolveColor 处理) |

> 属性侧 `$name:value` → `--name:value`;值侧 `$name` → `var(--name)`。尾随 `@cond`(如 `$size:2.5rem@dark`)由 `@` 条件轴作用于整条声明,即"在该条件/模式下定义此变量"。`!important` 走现有管线。
> - 现状:**已实现**。
> - 参考:proposal-v0 §值 5。
