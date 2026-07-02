# TeaCSS preset-standard 词汇表

`presetStandard` 的词条总表,**每个 CSS 属性一节**(对齐 Storybook 画廊的属性页)。每条记录 **名称 → 结果 → 说明**。

- Rule group 的目标结构见 [Rule 分组结构](rule-groups.md)。本文件仍以详细 property page 为主,迁移期间不把分组变化混同为语法变化。
- 语法以 v00 为准(冒号 `property:value`、`@cond` 条件、`!` important)。
- 每节列**代表性示例**(关键枚举、任意值 `[]`、`$var`、以及重载/scale/歧义等行为),不穷举所有值;完整逐值枚举见 Storybook 画廊。
- 所有词条均支持 `@cond` 与 `!important`(走现有管线),下表不再逐条标注。
- 所有标准 CSS 属性均接受全局关键字(`inherit` / `initial` / `revert` / `revert-layer` / `unset`),下表不再逐条标注;各前缀的 `<prefix>:inherit` 走其对应属性(已无按值分派的重载前缀,v00.01)。
- 覆盖完整的 CSS utility 词汇 + 背景/遮罩渐变引擎。

## 目录

- [Colors](#colors)
- [Variable](#variable) · [Spacing](#spacing) · [Sizing](#sizing)
- [Positioning](#positioning) · [Flexbox](#flexbox) · [Grid](#grid) · [Alignments](#alignments)
- [Layout](#layout) · [Containment](#containment) · [Fonts](#fonts) · [Typography](#typography)
- [Text](#text) · [Counters](#counters) · [Backgrounds](#backgrounds) · [Borders](#borders)
- [Shadows](#shadows) · [Filters](#filters) · [Compositing](#compositing) · [Masking](#masking)
- [Transforms](#transforms) · [Transitions](#transitions) · [Animations](#animations) · [Scrolling](#scrolling)
- [Tables](#tables) · [Interactivity](#interactivity) · [Speech](#speech) · [SVG](#svg) · [Rendering](#rendering)
- [A11y](#a11y)

---

## Colors

| 名称 | 结果 | 说明 |
|---|---|---|
| `text-color:red-800` | `color: var(--color-red-800)` | 调色板 `name-NN` → CSS 变量;`text-color:` 是 color 的唯一前缀(无 `text:` 重载,v00.01) |
| `bg-color:blue-800` | `background-color: var(--color-blue-800)` | `bg-color:` 是 background-color 的唯一前缀(无 `bg:` 重载、无 `background` 简写,v00.01);位置走 `bg-position:` |
| `text-color:#fff` / `bg-color:rgb(...)` / `text-color:transparent` | 原值 | 裸值透传 |
| `text-color:current` | `color: currentColor` | `current` 简写 |
| `text-color:[var(--x)]` / `text-color:$x` / `text-color:$x|red` | `color: var(--x)` / `var(--x, red)` | 任意值 / `$` css-var 简写;fallback 用 `|`,不是 `,` |
| `text-color:red-800/50` | `color: color-mix(in oklab, var(--color-red-800) 50%, transparent)` | `/NN`(0–100)透明度,oklab 混合;`()` 内的 `/` 不算分隔 |
| `text-color:red-20` | （无输出） | `red` 是已知调色板族但 step 不存在 → 非法引用,不产出 |

所有颜色规则(`bg-color` `accent` `caret` `text-color` `decoration-color` `fill` `stroke` `border-color` …)共用此语法。下文各颜色属性只给代表行并回指本节。

---

## Variable

### `$name:value` → `--name: value`(定义) · 值侧 `$name` / `$name|fallback` → `var(--name)` / `var(--name, fallback)`(引用)

| 名称 | 结果 | 说明 |
|---|---|---|
| `$gap:1rem` | `--gap: 1rem` | 属性侧定义:`$` 后到首个 `:` 为变量名,逐字保留(无命名空间映射);单 token 值原样透传 |
| `$brand:#7c3aed` | `--brand: #7c3aed` | 值经共享 bracket / `$`-ref 处理器 |
| `$shadow:[0_0_4px_red]` | `--shadow: 0 0 4px red` | 多 token 任意值,`_` → 空格 |
| `$x:$y` | `--x: var(--y)` | 定义侧的值又是引用 |
| `$x:$y|1rem` | `--x: var(--y, 1rem)` | 定义侧的引用也可带 fallback;fallback 字符串原样作为 CSS 输出 |
| `m:$gap` / `p:$gap` / `w:$gap` | `margin: var(--gap)` / `padding:…` / `width:…` | 值侧 `$name` 逐字引用,由各规则的 `cssvar` 值处理器解析 |
| `m:$gap|1rem` / `p:$gap|2px` | `margin: var(--gap, 1rem)` / `padding: var(--gap, 2px)` | 值侧 fallback 用 `|`;`$gap,1rem` 不再表示 fallback |
| `$size:2.5rem@dark` | `--size: 2.5rem`(在 `@dark` 条件下) | 尾随 `@cond` 由 `@` 条件轴施加于整条声明,无需特殊处理 |

---

## Spacing

### `p:` / `p<dir>:` → `padding`

| 名称 | 结果 | 说明 |
|---|---|---|
| `p:4` | `padding: calc(var(--spacing) * 4)` | 裸数值走 spacing scale;`p:0` → `0` |
| `px:4` / `py:4` | `padding-inline: …` / `padding-block: …` | 轴向后缀(x→inline,y→block 简写属性) |
| `pt:1` / `pr` / `pb` / `pl` | `padding-top` 等 | 物理方向 |
| `pis:4` / `pie:4` / `pbs:2` / `pbe:2` | `padding-inline-start` / `-inline-end` / `-block-start` / `-block-end` | 逻辑方向后缀:inline 用 `is`/`ie`,block 用 `bs`/`be` |
| `p:1x` | `padding: var(--spacing-1x)` | 命名 scale key |
| `p:1/2` | `padding: calc(var(--spacing) * 0.5)` | 分数化为倍数 |
| `p:[10px]` / `p:$x` / `p:$x|2px` | `padding: 10px` / `var(--x)` / `var(--x, 2px)` | 任意值 / css-var |

### `m:` / `m<dir>:` → `margin`

| 名称 | 结果 | 说明 |
|---|---|---|
| `m:4` / `mx:4` / `mt:1` … | `margin*: …` | 方向后缀全集同 `p`(无后缀、`x`/`y`、`t`/`r`/`b`/`l`、`is`/`ie`、`bs`/`be`) |
| `m:auto` / `mx:auto` | `margin: auto` / `margin-inline: auto` | `margin` 额外支持 `auto`(`padding` 不支持) |
| `m:-4` | `margin: calc(var(--spacing) * -4)` | 负值写在值侧(无 `-m:4` 属性侧写法) |
| `m:-1x` | `margin: calc(var(--spacing-1x) * -1)` | 负命名 scale key 取反 |
| `m:[10px]` / `m:$x` / `m:$x|2px` | `margin: 10px` / `var(--x)` / `var(--x, 2px)` | 任意值 / css-var |

### `space-x:` / `space-y:` → 子元素间距(`margin-inline-*` / `margin-block-*`)

| 名称 | 结果 | 说明 |
|---|---|---|
| `space-x:4` | `:not(:last-child)` 上的 `margin-inline-*: calc(… * var(--T-space-x-reverse))` | 子项间距;配 `@property --T-space-x-reverse` 声明 |
| `space-y:2` | 同理写 `margin-block-*` | y 轴用 `--T-space-y-reverse` |
| `space-x:-1x` | 负命名 scale key | 值侧负数;`space-*:auto` 不支持(`calc(auto*…)` 非法) |
| `space-x:reverse` | `--T-space-x-reverse: 1` | 翻转间距施加方向 |

---

## Sizing

`w:` `h:` `min-w:` `max-w:` `min-h:` `max-h:` `square:`(同设宽高)及其 `min-`/`max-` 变体、`inline-size:` `block-size:`(逻辑轴,用 W3C 全名)与各自 `min-`/`max-` 变体共用同一套取值解析。下表以 `w:` 为代表,其余前缀仅改写目标属性。

### `w:` → `width`

| 名称 | 结果 | 说明 |
|---|---|---|
| `w:4` / `w:0.5` | `width: calc(var(--spacing) * 4)` / `* 0.5` | 裸数值 → spacing scale |
| `w:1/2` | `width: 50%` | 分数 → 百分比 |
| `w:1x`…`9x` / `w:1c`…`9c` | `width: var(--spacing-Nx)` / `var(--container-Nc)` | 命名 spacing key / container key(消费 `theme.container`) |
| `w:full` / `w:screen` | `width: 100%` / `100vw` | `screen` 轴相关(见 `h:`) |
| `w:min` / `max` / `fit` | `width: min-content` / `max-content` / `fit-content` | 内容关键字 |
| `w:auto` / `w:stretch` / `w:[2px]` / `w:$x` / `w:$x|10rem` | `width: auto` / `stretch` / `2px` / `var(--x)` / `var(--x, 10rem)` | 关键字 / 视口单位(dvw/svh…)/ 任意值 / css-var |

### `min-width:` → `min-width` · `max-width:` → `max-width`

| 名称 | 结果 | 说明 |
|---|---|---|
| `min-w:4` / `max-w:full` | `min-width: …` / `max-width: 100%` | `min-`/`max-` 前缀加到对应属性,取值同 `w:` |
| `max-w:none` | `max-width: none` | `none` 仅对 `max-*` 有效 |
| `min-w:none` | (不输出) | `min-width: none` 非法,丢弃声明 |

### `height:` → `height` · `min-height:` → `min-height` · `max-height:` → `max-height`

| 名称 | 结果 | 说明 |
|---|---|---|
| `h:4` / `h:full` | `height: calc(var(--spacing) * 4)` / `100%` | 取值同 `w:` |
| `h:screen` | `height: 100vh` | `screen` 在高度轴解析为 `100vh` |
| `min-h:1c` / `max-h:none` | `min-height: var(--container-1c)` / `max-height: none` | `none` 仅 `max-*` 有效 |
| `h:none` / `min-h:none` | (不输出) | 非法,丢弃 |

### `square:` → `width` + `height` · `min-square:` · `max-square:`

> v00.03:语义重命名,旧前缀 `size`/`min-size`/`max-size` 已删(更明确:设的是正方形)。

| 名称 | 结果 | 说明 |
|---|---|---|
| `square:4` | `width: …` + `height: …` | 同时设两轴等值(轴相关值如 `screen` 各取各轴) |
| `min-square:4` / `max-square:9c` | `min-width`+`min-height` / `max-width`+`max-height` | 加 `min-`/`max-` 前缀到两轴 |
| `max-square:none` | `max-width: none` + `max-height: none` | `none` 仅 `max-square` 有效 |

### `inline-size:` / `block-size:` 及 `min-`/`max-` 变体 → 逻辑尺寸

> 用 W3C 全名前缀(不缩成 `inline:`/`block:`——那会与 `display: block`/`inline` 的裸值双关,降低可预测性)。

| 名称 | 结果 | 说明 |
|---|---|---|
| `inline-size:4` | `inline-size: calc(var(--spacing) * 4)` | 逻辑行向轴(按 `w` 轴解析,如 `screen`→`100vw`) |
| `block-size:1c` | `block-size: var(--container-1c)` | 逻辑块向轴(按 `h` 轴解析) |
| `min-inline-size:full` / `max-block-size:none` | `min-inline-size: 100%` / `max-block-size: none` | `min-`/`max-` 前缀;`none` 仅 `max-*` |
| `inline-size:$x` / `block-size:[20vh]` | `inline-size: var(--x)` / `block-size: 20vh` | css-var / 任意值 |

### `min-intrinsic-sizing:` → `min-intrinsic-sizing`

| 名称 | 结果 | 说明 |
|---|---|---|
| `min-intrinsic-sizing:legacy` | `min-intrinsic-sizing: legacy` | 传统 intrinsic minimum 计算 |
| `min-intrinsic-sizing:zero-if-scroll` / `zero-if-extrinsic` | `min-intrinsic-sizing: <值>` | 控制特定场景下最小 intrinsic 贡献是否归零 |
| `min-intrinsic-sizing:[zero-if-scroll_zero-if-extrinsic]` | `min-intrinsic-sizing: zero-if-scroll zero-if-extrinsic` | 组合值走任意值 |
| `min-intrinsic-sizing:$x` / 全局关键字 | `min-intrinsic-sizing: …` | css-var / 全局兜底 |

### `interpolate-size:` → `interpolate-size`

| 名称 | 结果 | 说明 |
|---|---|---|
| `interpolate-size:numeric-only` | `interpolate-size: numeric-only` | 只插值数值尺寸 |
| `interpolate-size:allow-keywords` | `interpolate-size: allow-keywords` | 允许 intrinsic size 关键字参与支持的过渡 |
| `interpolate-size:$x` / 全局关键字 | `interpolate-size: …` | css-var / 全局兜底 |

---

## Positioning

### `box-decoration:` → `box-decoration-break`

| 名称 | 结果 | 说明 |
|---|---|---|
| `box-decoration:slice` / `clone` | `box-decoration: <值>` | + 全局关键字 |
| `box-decoration:slice` / `box-decoration:clone` | `box-decoration: <值>` | `box-decoration:` 是简写 |

### `box-sizing:` → `box-sizing`

| 名称 | 结果 | 说明 |
|---|---|---|
| `box-sizing:border` / `content` | `box-sizing: border-box` / `content-box` | 别名(valueMap) |
| `box-sizing:border-box` / `content-box` | `box-sizing: <值>` | 字面值也接受;+ 全局关键字 |
| `border-box` / `content-box`(裸类名) | `box-sizing: border-box` / `content-box` | 无需前缀,直接作值 |

### `display:` → `display`

| 名称 | 结果 | 说明 |
|---|---|---|
| `display:flex` / `grid` / `block` / `flow-root` / `ruby` / `list-item` … | `display: <值>` | CSS Display L3 全量(含 table/ruby/flow 系) |
| `display:hidden` / `display:hidden` | `display: none` | `hidden`→`none`(valueMap);`display:` 是简写 |
| `flex` / `block` / `grid` / `hidden`(裸类名) | `display: <值>` | 单值裸模式;裸 `none` 被排除(用 `hidden`) |
| `display:[inline_flow-root]` / `display:$x` | `display: inline flow-root` / `var(--x)` | 任意值(`_`→空格)/ css-var / 全局兜底 |

### `reading-flow:` / `reading-order:` → CSS Display L4 reading order

| 名称 | 结果 | 说明 |
|---|---|---|
| `reading-flow:normal` / `source-order` | `reading-flow: <值>` | 控制语音朗读和顺序导航的阅读流;`source-order` 建立 reading flow container |
| `reading-flow:flex-visual` / `flex-flow` | `reading-flow: <值>` | flex 容器阅读顺序关键词 |
| `reading-flow:grid-rows` / `grid-columns` / `grid-order` | `reading-flow: <值>` | grid 容器阅读顺序关键词 |
| `reading-flow:$flow` / 全局关键字 | `reading-flow: …` | css-var / 全局兜底;未枚举裸 ident 不输出 |
| `reading-order:0` / `-1` / `3` | `reading-order: <integer>` | reading flow 子项排序组;接受整数(含负数和 0) |
| `reading-order:$order` / 全局关键字 | `reading-order: …` | css-var / 全局兜底;裸小数和普通 ident 不输出 |

### `vis:` → `visibility`

| 名称 | 结果 | 说明 |
|---|---|---|
| `vis:visible` / `vis:hidden` / `vis:collapse` | `visibility: visible` / `hidden` / `collapse` | `vis:` 是简写;+ 全局关键字 |
| `visible` / `invisible` / `collapse` | `visibility: visible` / `hidden` / `collapse` | 裸值;`invisible` 对应 `hidden`(裸 `hidden` 已是 `display:none`) |

### `float:` → `float`

| 名称 | 结果 | 说明 |
|---|---|---|
| `float:left` / `right` / `none` | `float: <值>` | + 全局关键字 |
| `float:start` / `end` | `float: inline-start` / `inline-end` | 别名(valueMap);字面 `inline-start`/`inline-end` 也接受 |

### `clear:` → `clear`

| 名称 | 结果 | 说明 |
|---|---|---|
| `clear:left` / `right` / `both` / `none` | `clear: <值>` | + 全局关键字 |
| `clear:start` / `end` | `clear: inline-start` / `inline-end` | 别名(valueMap);字面 `inline-*` 也接受 |

### `z:` → `z-index`

| 名称 | 结果 | 说明 |
|---|---|---|
| `z:auto` / `1` / `10` / `100` / `-1` | `z: <值>` | 预置枚举(makeStaticRules) |
| `z:7` / `z:-5` | `z: 7` / `-5` | `z:` 简写;裸整数(含负数)走动态兜底 |
| `z:[var(--top)]` / `z:$x` / 全局关键字 | `z: …` | 任意值 / css-var / 全局 |

### inset 定位边 → `inset` / `inset-block` / `inset-inline` / physical/logical edges

| 名称 | 结果 | 说明 |
|---|---|---|
| `top:4` / `inset:4` | `top: calc(var(--spacing) * 4)` / `inset: …` | 整数/命名键走 spacing scale(镜像 `m:`/`p:`) |
| `inset-x:2` / `inset-y:2` | `left`+`right` / `top`+`bottom` | 双边 |
| `inset-block:2` / `inset-inline:2` | `inset-block` / `inset-inline` | W3C 逻辑轴长属性,按书写模式生效 |
| `inset-block-start:4` / `inset-block-end:4` | `inset-block-start` / `inset-block-end` | 块轴起止边 |
| `start:4` / `end:4` | `inset-inline-start` / `inset-inline-end` | 逻辑边 |
| `top:1/2` / `inset:full` | `top: 50%` / `inset: 100%` | 分数与 `full` 按定位惯例解析为**百分比**(非 spacing 倍数) |
| `top:-4` / `top:auto` / `top:[10px]` / `top:$x` | 负值 / `auto` / 任意值 / 变量 | 负数写在值侧;其余走 spacing 兜底链 |

### `anchor-name:` → `anchor-name`

| 名称 | 结果 | 说明 |
|---|---|---|
| `anchor-name:--anchor` / `--tooltip` | `anchor-name: <值>` | dashed-ident 锚点名,原样透传;供 `position-anchor` 引用 |
| `anchor-name:none` | `anchor-name: none` | 不作为锚点 |
| `anchor-name:[…]` / `$x` / 全局关键字 | `anchor-name: …` | 任意值 / css-var / 全局兜底 |

### `anchor-scope:` → `anchor-scope`

| 名称 | 结果 | 说明 |
|---|---|---|
| `anchor-scope:none` / `all` | `anchor-scope: <值>` | 控制子树可见的 anchor 名称范围 |
| `anchor-scope:--anchor` | `anchor-scope: --anchor` | dashed-ident 锚点名 |
| `anchor-scope:[--anchor,_--tooltip]` | `anchor-scope: --anchor, --tooltip` | dashed-ident 列表专用解析;不把 `[--x]` 当 `var(--x)` |
| `anchor-scope:$x` / 全局关键字 | `anchor-scope: …` | css-var / 全局兜底 |

### `position-anchor:` → `position-anchor`

| 名称 | 结果 | 说明 |
|---|---|---|
| `position-anchor:--anchor` | `position-anchor: --anchor` | 引用具名锚点,原样透传 |
| `position-anchor:auto` | `position-anchor: auto` | 自动绑定隐式锚点 |
| `position-anchor:[…]` / `$x` / 全局关键字 | `position-anchor: …` | 任意值 / css-var / 全局兜底 |

### `position-area:` → `position-area`

| 名称 | 结果 | 说明 |
|---|---|---|
| `position-area:top` / `center` / `span-all` / `block-start` … | `position-area: <值>` | 单关键字枚举(白名单,W3C `<position-area>`) |
| `position-area:[bottom_right]` | `position-area: bottom right` | 多关键字组合用 `[…]`(`_`→空格) |
| `position-area:none` | `position-area: none` | 不使用区域定位 |
| `position-area:[…]` / `$x` / 全局关键字 | `position-area: …` | 任意值 / css-var / 全局兜底;未枚举的裸 ident 不再透传 |

### `position-try-fallbacks:` → `position-try-fallbacks`

| 名称 | 结果 | 说明 |
|---|---|---|
| `position-try-fallbacks:none` | `position-try-fallbacks: none` | 不尝试 fallback |
| `position-try-fallbacks:flip-inline` / `flip-block` / `flip-start` | `position-try-fallbacks: <值>` | 标准 try-tactic 枚举 |
| `position-try-fallbacks:top` / `inline-end` | `position-try-fallbacks: <position-area>` | 可复用 `position-area` 单关键字 |
| `position-try-fallbacks:--fallback` | `position-try-fallbacks: --fallback` | 自定义 `@position-try` 名称(dashed-ident) |
| `position-try-fallbacks:[flip-inline_flip-block,_--fallback]` | `position-try-fallbacks: flip-inline flip-block, --fallback` | 多项/组合 fallback 用任意值 |
| `position-try-fallbacks:$x` / 全局关键字 | `position-try-fallbacks: …` | css-var / 全局兜底 |

### `position-try-order:` → `position-try-order`

| 名称 | 结果 | 说明 |
|---|---|---|
| `position-try-order:normal` | `position-try-order: normal` | 按源顺序尝试 fallback |
| `position-try-order:most-width` / `most-height` / `most-block-size` / `most-inline-size` | `position-try-order: <值>` | 按可用尺寸优先级挑选 fallback |
| `position-try-order:$x` / 全局关键字 | `position-try-order: …` | css-var / 全局兜底 |

### `position-vis:` → `position-visibility`

| 名称 | 结果 | 说明 |
|---|---|---|
| `position-vis:always` | `position-visibility: always` | 始终显示 anchor-positioned box |
| `position-vis:anchors-valid` / `anchors-visible` / `no-overflow` | `position-visibility: <值>` | 根据 anchor 有效性、可见性或 overflow 状态隐藏 |
| `position-vis:[anchors-valid_no-overflow]` | `position-visibility: anchors-valid no-overflow` | 多关键字组合用任意值 |
| `position-vis:$x` / 全局关键字 | `position-visibility: …` | css-var / 全局兜底 |

### `overlay:` → `overlay`

| 名称 | 结果 | 说明 |
|---|---|---|
| `overlay:auto` / `none` | `overlay: <值>` | 控制 top layer overlay 转换期间的渲染行为 |
| `overlay:$x` / 全局关键字 | `overlay: …` | css-var / 全局兜底 |

---

## Flexbox

### `flex-direction:` → `flex-direction`

| 名称 | 结果 | 说明 |
|---|---|---|
| `flex-direction:row` | `flex-direction: row` | 枚举:`row` / `row-reverse` / `column` / `column-reverse` |
| `flex-direction:column-reverse` | `flex-direction: column-reverse` | |
| `flex-row` / `flex-row-reverse` | `flex-direction: row` / `row-reverse` | 便捷裸写形式(无冒号) |
| `flex-column` / `flex-column-reverse` | `flex-direction: column` / `column-reverse` | 便捷裸写形式 |

### `flex-wrap:` → `flex-wrap`

| 名称 | 结果 | 说明 |
|---|---|---|
| `flex-wrap:wrap` | `flex-wrap: wrap` | 枚举:`wrap` / `nowrap` / `wrap-reverse` |
| `flex-wrap:wrap-reverse` | `flex-wrap: wrap-reverse` | |
| `flex-wrap` / `flex-nowrap` | `flex-wrap: wrap` / `nowrap` | 便捷裸写形式(无冒号) |
| `flex-wrap-reverse` | `flex-wrap: wrap-reverse` | 便捷裸写形式 |

### `flex:` → `flex`

| 名称 | 结果 | 说明 |
|---|---|---|
| `flex:1` | `flex: 1 1 0%` | 别名简写 |
| `flex:auto` / `flex:initial` / `flex:none` | `flex: 1 1 auto` / `0 1 auto` / `none` | 别名简写 |
| `flex:2` | `flex: 2` | 数值直传 |
| `flex:[2_2_0%]` | `flex: 2 2 0%` | 任意值(可写三值简写) |
| `flex:$x` | `flex: var(--x)` | 变量;另支持全局关键字 |

### `flex-basis:` → `flex-basis`

| 名称 | 结果 | 说明 |
|---|---|---|
| `flex-basis:4` | `flex-basis: calc(var(--spacing) * 4)` | 数值走 spacing scale;两前缀等价 |
| `flex-basis:1c` | `flex-basis: var(--container-1c)` | container 命名值(`1c`…`9c`) |
| `flex-basis:auto` / `flex-basis:full` | `flex-basis: auto` / `100%` | |
| `flex-basis:fit` / `min` / `max` | `flex-basis: fit-content` 等 | `fit`/`min`/`max` → `*-content`;`content`·`stretch` 直传 |
| `flex-basis:[20rem]` / `flex-basis:$x` | 任意值 / 变量 | 另支持全局关键字 |

### `flex-grow:` → `flex-grow`

| 名称 | 结果 | 说明 |
|---|---|---|
| `flex-grow:1` | `flex-grow: 1` | 数值直传;两前缀等价 |
| `flex-grow:0` | `flex-grow: 0` | |
| `flex-grow:[2]` / `flex-grow:$x` | 任意值 / 变量 | 另支持全局关键字 |

### `flex-shrink:` → `flex-shrink`

| 名称 | 结果 | 说明 |
|---|---|---|
| `flex-shrink:1` | `flex-shrink: 1` | 数值直传;两前缀等价 |
| `flex-shrink:none` | `flex-shrink: 0` | `none` 便捷映射为 `0` |
| `flex-shrink:[2]` / `flex-shrink:$x` | 任意值 / 变量 | 另支持全局关键字 |

### `order:` → `order`

| 名称 | 结果 | 说明 |
|---|---|---|
| `order:1` | `order: 1` | `<integer>`(含负数、`0`) |
| `order:first` / `last` / `none` | `order: calc(-infinity)` / `calc(infinity)` / `0` | 别名简写 |
| `order:[3]` / `order:$x` | 任意值 / 变量 | 另支持全局关键字 |

### `gap:` / `gap-x:` / `gap-y:` → `gap` / `column-gap` / `row-gap`

| 名称 | 结果 | 说明 |
|---|---|---|
| `gap:2` | `gap: calc(var(--spacing) * 2)` | 数值走 spacing scale |
| `gap:1x` | `gap: var(--spacing-1x)` | 命名 scale key |
| `gap:normal` | `gap: normal` | |
| `gap-x:4` / `gap-y:4` | `column-gap` / `row-gap` | 仅 `gap-x`/`gap-y`(无 `column-gap:`/`row-gap:` 全名;`column`/`row` 前缀留给 grid) |
| `gap:[10px]` / `gap:$x` | 任意值 / 变量 | |

---

## CSS Gaps Decorations

> CSS Gaps Level 1 的 gap decoration longhand。`gap:`/`gap-x:`/`gap-y:` 仍在 Flexbox 章节;这里仅记录 row/column gap rule 装饰线。W3C shorthand (`rule-*`, `column-rule-inset*`, `row-rule-inset*`) 暂不提供,保持 longhand 输出可预测。

### `column-rule-break:` / `row-rule-break:` → gap decoration break behavior

| 名称 | 结果 | 说明 |
|---|---|---|
| `column-rule-break:normal` / `row-rule-break:normal` | `<prop>: normal` | 默认 decoration segment break 行为 |
| `column-rule-break:none` / `row-rule-break:none` | `<prop>: none` | 不因 spanning items 中断 decoration |
| `column-rule-break:intersection` / `row-rule-break:intersection` | `<prop>: intersection` | 在 gap segment intersection 处中断 |
| `column-rule-break:$mode` / 全局关键字 | `<prop>: …` | css-var / 全局兜底 |

### inset endpoint longhands → `*-rule-inset-(cap|junction)-(start|end)`

| 名称 | 结果 | 说明 |
|---|---|---|
| `column-rule-inset-cap-start:2` | `column-rule-inset-cap-start: calc(var(--spacing) * 2)` | 数值走 spacing scale |
| `column-rule-inset-cap-end:1x` | `column-rule-inset-cap-end: var(--spacing-1x)` | 命名 spacing key |
| `row-rule-inset-junction-start:[-5px]` | `row-rule-inset-junction-start: -5px` | 任意 length/percentage/list grammar 用 `[…]` |
| `row-rule-inset-junction-end:$inset` | `row-rule-inset-junction-end: var(--inset)` | 变量 |
| `column-rule-inset-cap-start:overlap-join` | `overlap-join` | W3C endpoint join 关键字;另支持全局关键字 |

支持的 endpoint 前缀: `column-rule-inset-cap-start:`, `column-rule-inset-cap-end:`, `column-rule-inset-junction-start:`, `column-rule-inset-junction-end:`, `row-rule-inset-cap-start:`, `row-rule-inset-cap-end:`, `row-rule-inset-junction-start:`, `row-rule-inset-junction-end:`。

### `column-rule-visibility-items:` / `row-rule-visibility-items:` → item-based rule visibility

| 名称 | 结果 | 说明 |
|---|---|---|
| `column-rule-visibility-items:all` | `column-rule-visibility-items: all` | 绘制全部相关 item decoration |
| `column-rule-visibility-items:around` | `<prop>: around` | 围绕 item 边绘制 |
| `row-rule-visibility-items:between` | `row-rule-visibility-items: between` | 仅在相邻 item 之间绘制 |
| `row-rule-visibility-items:normal` | `<prop>: normal` | W3C 默认行为 |
| `column-rule-visibility-items:$visibility` / 全局关键字 | `<prop>: …` | css-var / 全局兜底 |

### `rule-overlap:` → gap decoration paint order

| 名称 | 结果 | 说明 |
|---|---|---|
| `rule-overlap:row-over-column` | `rule-overlap: row-over-column` | row-direction decoration 在交叉处画在 column-direction 上方 |
| `rule-overlap:column-over-row` | `rule-overlap: column-over-row` | column-direction decoration 画在 row-direction 上方 |
| `rule-overlap:$paint` / 全局关键字 | `rule-overlap: …` | css-var / 全局兜底 |

### color/style/width longhands → `column-rule-*` / `row-rule-*`

| 名称 | 结果 | 说明 |
|---|---|---|
| `column-rule-color:red-800` / `row-rule-color:current` | `column-rule-color: var(--color-red-800)` / `row-rule-color: currentColor` | 复用 TeaCSS color grammar |
| `column-rule-color:[red,_blue]` | `column-rule-color: red, blue` | W3C color list 用任意值携带 |
| `row-rule-color:[repeat(2,_red,_blue)]` | `row-rule-color: repeat(2, red, blue)` | `repeat()` list grammar 用 `[…]` |
| `column-rule-style:solid` / `row-rule-style:dotted` | `<prop>: solid` / `dotted` | 复用 border-style 关键字 |
| `column-rule-style:[solid,_dashed]` | `column-rule-style: solid, dashed` | style list |
| `column-rule-width:thin` / `row-rule-width:2` | `<prop>: thin` / `2px` | keyword 或 px 数值 |
| `row-rule-width:[repeat(2,_1px,_3px)]` | `row-rule-width: repeat(2, 1px, 3px)` | width list / repeat grammar |

---

## Grid

### `grid-columns:` / `grid-template-columns:` (+ `-rows`) → `grid-template-{columns,rows}`

| 名称 | 结果 | 说明 |
|---|---|---|
| `grid-columns:3` | `grid-template-columns: repeat(3,minmax(0,1fr))` | `<num>` 展开为等分 repeat;短写与全称等价 |
| `grid-columns:none` / `subgrid` | `grid-template-columns: none` / `subgrid` | |
| `grid-columns:stretch` | `grid-template-columns: minmax(0, 1fr)` | |
| `grid-rows:2` | `grid-template-rows: repeat(2,minmax(0,1fr))` | row 轴同理 |
| `grid-columns:[200px_1fr]` / `$x` | 任意 track-list / 变量 | 另支持全局关键字 |

### `grid-auto-flow:` → `grid-auto-flow`

| 名称 | 结果 | 说明 |
|---|---|---|
| `grid-auto-flow:row` / `column` / `dense` | `grid-auto-flow: row` 等 | 短写与全称等价 |
| `grid-auto-flow:row-dense` | `grid-auto-flow: row dense` | valueMap 拼接 |
| `grid-auto-flow:column-dense` | `grid-auto-flow: column dense` | valueMap 拼接;另支持全局关键字 |

### `item-direction:` / `item-track:` → Grid 3 generic item axis

| 名称 | 结果 | 说明 |
|---|---|---|
| `item-direction:row` / `column` | `item-direction: row` / `column` | flow-oriented 草案名称,控制泛用 item placement 主方向 |
| `item-direction:row-reverse` / `column-reverse` | `item-direction: <值>` | 反向放置顺序 |
| `item-track:row` / `column` | `item-track: row` / `column` | track-oriented 草案名称,与 `item-direction:` 同一 W3C propdef 的配对命名 |
| `item-direction:$axis` / `item-track:$track` | `var(--axis)` / `var(--track)` | 变量;另支持全局关键字 |

> `item-direction:` 与 `item-track:` 在合并时互斥,因为 CSS Grid 3 当前把它们作为同一草案能力的两种命名方向讨论。

### `item-wrap:` / `item-cross:` → Grid 3 generic item cross-axis placement

| 名称 | 结果 | 说明 |
|---|---|---|
| `item-wrap:wrap` / `nowrap` / `auto` | `item-wrap: <值>` | flow-oriented wrapping 控制 |
| `item-wrap:normal` / `reverse` / `wrap-reverse` | `item-wrap: <值>` | cross-axis 方向控制 |
| `item-wrap:[wrap_reverse]` | `item-wrap: wrap reverse` | `||` 组合语法用 `[…]` 明确表达 |
| `item-cross:wrap` / `item-cross:[nowrap_reverse]` | `item-cross: <值>` | track-oriented 配对命名;变量和全局关键字同样支持 |

> `item-wrap:` 与 `item-cross:` 合并互斥;二者共享 W3C 当前草案语法。

### `item-pack:` / `flow-tolerance:` → Grid 3 packing and placement slack

| 名称 | 结果 | 说明 |
|---|---|---|
| `item-pack:normal` / `dense` / `balance` | `item-pack: <值>` | 控制泛用 item packing 策略 |
| `item-pack:dense-balance` | `item-pack: dense balance` | TeaCSS 仅为常见组合提供可预测 dash value;其它组合用 `[…]` |
| `item-pack:[balance_dense]` / `$pack` | 任意组合 / 变量 | 另支持全局关键字 |
| `flow-tolerance:normal` / `infinite` | `flow-tolerance: <值>` | Grid 3 placement slack 阈值 |
| `flow-tolerance:2` / `[12%]` / `$slack` | `0.5rem` / `12%` / `var(--slack)` | 长度/百分比、任意值、变量;另支持全局关键字 |

> `item-flow:` 是 W3C shorthand,当前不新增 TeaCSS 规则;由上述 longhand-style controls 承接。

### `grid-auto-columns:` (+ `-rows`) → `grid-auto-{columns,rows}`

| 名称 | 结果 | 说明 |
|---|---|---|
| `grid-auto-columns:auto` | `grid-auto-columns: auto` | 全名(无简写别名) |
| `grid-auto-columns:min` / `max` | `grid-auto-columns: min-content` / `max-content` | gridDirectionMap |
| `grid-auto-columns:fr` | `grid-auto-columns: minmax(0,1fr)` | gridDirectionMap |
| `grid-auto-rows:[100px]` / `$x` | 任意值 / 变量 | row 轴同理;另支持全局关键字 |

### `grid-area:` → `grid-area`

| 名称 | 结果 | 说明 |
|---|---|---|
| `grid-area:[1/1/2/3]` | `grid-area: 1/1/2/3` | `[…]` 写 row/col 起止四线 |
| `grid-area:[a]` | `grid-area: a` | 引用具名网格区域 |
| `grid-area:auto` | `grid-area: auto` | 自动放置 |
| `grid-area:[…]` / `$x` / 全局关键字 | `grid-area: …` | 任意值 / css-var / 全局兜底 |

### `grid-template-areas:` → `grid-template-areas`

> 区域模板是带引号的字符串(`"a a" "b c"`),`[…]` 无法发射引号,故自定义模板须经 `$var` 传入;直接支持 `none` / `$var` / 全局。

| 名称 | 结果 | 说明 |
|---|---|---|
| `grid-template-areas:none` | `grid-template-areas: none` | 清除具名模板 |
| `grid-template-areas:$layout` | `grid-template-areas: var(--layout)` | 真实模板经 `$var` 传入(行字符串带引号) |
| `grid-template-areas:inherit` 等 | `grid-template-areas: …` | 全局兜底 |

### `grid-column:` → `grid-column`

| 名称 | 结果 | 说明 |
|---|---|---|
| `grid-column:[1/3]` | `grid-column: 1/3` | `[…]` 写起止线 |
| `grid-column:[span_2/auto]` | `grid-column: span 2/auto` | 跨度 + 终点(`_`→空格) |
| `grid-column:auto` | `grid-column: auto` | 自动列定位 |
| `grid-column:[…]` / `$x` / 全局关键字 | `grid-column: …` | 任意值 / css-var / 全局兜底 |

### `grid-row:` → `grid-row`

| 名称 | 结果 | 说明 |
|---|---|---|
| `grid-row:[1/3]` | `grid-row: 1/3` | `[…]` 写起止线 |
| `grid-row:[span_2/auto]` | `grid-row: span 2/auto` | 跨度 + 终点(`_`→空格) |
| `grid-row:auto` | `grid-row: auto` | 自动行定位 |
| `grid-row:[…]` / `$x` / 全局关键字 | `grid-row: …` | 任意值 / css-var / 全局兜底 |

### `grid-column-span:` → `grid-column`

| 名称 | 结果 | 说明 |
|---|---|---|
| `grid-column-span:2` | `grid-column: span 2/span 2` | 数字 → 列跨度 |
| `grid-column-span:full` | `grid-column: 1/-1` | `full` 跨满整行 |
| `grid-column-span:<num>` | `grid-column: span <num>/span <num>` | 仅接受数字或 `full`,无 `[…]`/`$x`/全局兜底 |

### `grid-row-span:` → `grid-row`

| 名称 | 结果 | 说明 |
|---|---|---|
| `grid-row-span:2` | `grid-row: span 2/span 2` | 数字 → 行跨度 |
| `grid-row-span:full` | `grid-row: 1/-1` | `full` 跨满整列 |
| `grid-row-span:<num>` | `grid-row: span <num>/span <num>` | 仅接受数字或 `full`,无 `[…]`/`$x`/全局兜底 |

### `grid-column-start:` / `grid-column-end:` / `grid-row-start:` / `grid-row-end:` → 单条网格线

| 名称 | 结果 | 说明 |
|---|---|---|
| `grid-column-start:2` / `grid-column-end:-1` | `grid-column-start: 2` / `grid-column-end: -1` | 单条起/止网格线(整数,含负数)。row 轴同理 |
| `grid-column-start:auto` | `grid-column-start: auto` | 自动定位 |
| `grid-row-start:[span_2]` | `grid-row-start: span 2`(`_`→空格) | 任意值(如 `span N` / 具名线) |
| `grid-column-end:$x` / 全局关键字 | `grid-column-end: …` | css-var / 全局兜底 |

> 这四个是 `grid-column` / `grid-row` 简写的 longhand 分量;要一次写起止两条线用简写(`grid-column:[1/3]`)。

---

## Alignments

### `justify-content:` → `justify-content`

| 名称 | 结果 | 说明 |
|---|---|---|
| `justify-content:center` | `justify-content: center` | 短写与全称等价 |
| `justify-content:start` / `end` | `justify-content: flex-start` / `flex-end` | align map(`start`/`end` → `flex-*`) |
| `justify-content:between` / `around` / `evenly` | `justify-content: space-between` 等 | |
| `justify-content:end-safe` | `justify-content: safe flex-end` | safe 变体 |
| `justify-content:normal` / `stretch` | `justify-content: normal` / `stretch` | 不含 `baseline`(非 `justify-content` 合法值);另支持全局关键字 |

### `justify-items:` → `justify-items`

| 名称 | 结果 | 说明 |
|---|---|---|
| `justify-items:center` | `justify-items: center` | 短写与全称等价 |
| `justify-items:start` / `end` | `justify-items: start` / `end` | place map(`start`/`end` 保持,不转 `flex-*`) |
| `justify-items:end-safe` | `justify-items: safe end` | safe 变体 |
| `justify-items:normal` / `stretch` | `justify-items: normal` / `stretch` | 另支持全局关键字 |

### `justify-self:` → `justify-self`

| 名称 | 结果 | 说明 |
|---|---|---|
| `justify-self:auto` | `justify-self: auto` | 额外含 `auto`(items 不含) |
| `justify-self:center` | `justify-self: center` | 短写与全称等价 |
| `justify-self:start` / `end` | `justify-self: start` / `end` | place map(`start`/`end` 保持) |
| `justify-self:stretch` | `justify-self: stretch` | 另支持全局关键字 |

### `align-content:` → `align-content`

| 名称 | 结果 | 说明 |
|---|---|---|
| `align-content:center` | `align-content: center` | 短写与全称等价 |
| `align-content:start` / `end` | `align-content: flex-start` / `flex-end` | align map(`start`/`end` → `flex-*`) |
| `align-content:between` / `around` / `evenly` | `align-content: space-between` 等 | |
| `align-content:baseline` | `align-content: baseline` | 含 `baseline`(`justify-content` 不含) |
| `align-content:normal` / `stretch` | `align-content: normal` / `stretch` | 另支持全局关键字 |

### `align-items:` → `align-items`

| 名称 | 结果 | 说明 |
|---|---|---|
| `align-items:center` | `align-items: center` | 短写与全称等价 |
| `align-items:start` / `end` | `align-items: flex-start` / `flex-end` | align map(`start`/`end` → `flex-*`) |
| `align-items:baseline` | `align-items: baseline` | |
| `align-items:baseline-last` | `align-items: last baseline` | valueMap 拼接 |
| `align-items:stretch` | `align-items: stretch` | 另支持全局关键字 |

### `align-self:` → `align-self`

| 名称 | 结果 | 说明 |
|---|---|---|
| `align-self:auto` | `align-self: auto` | 额外含 `auto`(items 不含) |
| `align-self:center` | `align-self: center` | 短写与全称等价 |
| `align-self:start` / `end` | `align-self: flex-start` / `flex-end` | align map |
| `align-self:baseline-last` | `align-self: last baseline` | |
| `align-self:stretch` | `align-self: stretch` | 另支持全局关键字 |

### `place-content:` → `place-content`

| 名称 | 结果 | 说明 |
|---|---|---|
| `place-content:center` | `place-content: center` | 短写与全称等价 |
| `place-content:start` / `end` | `place-content: start` / `end` | place map(`start`/`end` 保持) |
| `place-content:between` / `around` / `evenly` | `place-content: space-between` 等 | |
| `place-content:stretch` | `place-content: stretch` | 不含 `baseline`(单值对 `justify-content` 非法);另支持全局关键字 |

### `place-items:` → `place-items`

| 名称 | 结果 | 说明 |
|---|---|---|
| `place-items:center` | `place-items: center` | 短写与全称等价 |
| `place-items:start` / `end` | `place-items: start` / `end` | place map(`start`/`end` 保持) |
| `place-items:baseline` | `place-items: baseline` | 含 `baseline`(对 `align-items`/`justify-items` 均合法) |
| `place-items:end-safe` | `place-items: safe end` | safe 变体 |
| `place-items:stretch` | `place-items: stretch` | 另支持全局关键字 |

### `place-self:` → `place-self`

| 名称 | 结果 | 说明 |
|---|---|---|
| `place-self:auto` | `place-self: auto` | 额外含 `auto`(items 不含) |
| `place-self:center` | `place-self: center` | 短写与全称等价 |
| `place-self:start` / `end` | `place-self: start` / `end` | place map(`start`/`end` 保持) |
| `place-self:stretch` | `place-self: stretch` | 另支持全局关键字 |

---

## Layout

### `columns:` → `columns`

| 名称 | 结果 | 说明 |
|---|---|---|
| `columns:3` | `columns: 3` | 列数(`<integer>`) |
| `columns:1c` / `3c` | `columns: var(--container-1c)` / `var(--container-3c)` | 容器尺度键 → 列宽 |
| `columns:auto` | `columns: auto` | 关键字 |
| `columns:[200px_3]` | `columns: 200px 3` | 任意值(列宽 + 列数组合) |
| `columns:[…]` / `$x` / 全局关键字 | `columns: …` | 动态兜底(`h.bracket.cssvar.global.auto.number`) |

### `column-count:` / `column-width:` / `column-fill:` → multicol longhands

| 名称 | 结果 | 说明 |
|---|---|---|
| `column-count:auto` / `column-count:3` | `column-count: auto` / `3` | 列数 longhand;裸值只接受正整数(`<integer [1,∞]>`) |
| `column-count:$cols` / 全局关键字 | `column-count: var(--cols)` / `<global>` | css-var / 全局兜底;`0`、负数和小数不输出 |
| `column-width:auto` / `column-width:12` | `column-width: auto` / `12px` | 列宽 longhand;裸数字按 length → `px` |
| `column-width:1c` / `[20ch]` / `$measure` | `column-width: var(--container-1c)` / `20ch` / `var(--measure)` | 复用 container 尺度键,也支持任意值 / css-var / 全局 |
| `column-fill:auto` / `balance` / `balance-all` | `column-fill: <值>` | 多列填充策略枚举;+ 全局关键字 |
| `column-fill:$fill` | `column-fill: var(--fill)` | css-var 兜底;未枚举裸 ident 不输出 |

### `column-span:` → `column-span`

| 名称 | 结果 | 说明 |
|---|---|---|
| `column-span:none` / `all` | `column-span: <值>` | W3C 多列布局值集(makeStaticRules) |
| `column-span:[…]` / `$x` / 全局关键字 | `column-span: …` | 动态兜底(`h.bracket.cssvar.global`) |

### `break-before:` → `break-before` · `break-after:` → `break-after`

| 名称 | 结果 | 说明 |
|---|---|---|
| `break-before:auto` / `avoid` / `always` / `all` / `page` / `column` / `region` … | `break-before: <值>` | CSS Fragmentation L4 全集(generic/page/column/region,含 `recto`/`verso`/`avoid-page`/`avoid-column`/`avoid-region`/`left`/`right`)+ 全局关键字 |
| `break-after:page` | `break-after: page` | 与 `break-before:` 同值集 |

### `break-inside:` → `break-inside`

| 名称 | 结果 | 说明 |
|---|---|---|
| `break-inside:auto` / `avoid` | `break-inside: <值>` | + `avoid-page` / `avoid-column` / `avoid-region` |
| `break-inside:<global>` | `break-inside: <值>` | 全局关键字 |

### `page:` → CSS Paged Media named page

| 名称 | 结果 | 说明 |
|---|---|---|
| `page:auto` | `page: auto` | 使用最近非 `auto` 祖先的命名页面;没有时回到默认页面 |
| `page:invoice` / `page:appendix` | `page: <custom-ident>` | 把元素分配到命名页面类型,配合 `@page invoice { … }` 等打印规则 |
| `page:$page` / `page:[narrow]` / 全局关键字 | `page: …` | css-var / 任意值 / 全局兜底;复杂或转义 ident 用 `[…]` |
| `page:123` / `page:chapter()` | （无输出） | 裸值只接受简单 CSS identifier;函数或复杂值需显式 `[…]` |

### `margin-trim:` → `margin-trim`

| 名称 | 结果 | 说明 |
|---|---|---|
| `margin-trim:none` / `block` / `inline` | `margin-trim: <值>` | 容器边缘是否裁剪子元素 margin |
| `margin-trim:block-start` / `inline-end` | `margin-trim: <值>` | 单边关键词:`block-start` / `block-end` / `inline-start` / `inline-end` |
| `margin-trim:[block_inline]` | `margin-trim: block inline` | 多关键词组合走任意值,`_` → 空格 |
| `margin-trim:$trim` / 全局关键字 | `margin-trim: …` | css-var / 全局兜底 |

### `orphans:` / `widows:` → pagination line controls

| 名称 | 结果 | 说明 |
|---|---|---|
| `orphans:2` / `widows:3` | `orphans: 2` / `widows: 3` | 分页/分栏断开前后至少保留的行数;只接受正整数 |
| `orphans:$lines` / `widows:inherit` | `orphans: var(--lines)` / `widows: inherit` | css-var / 全局兜底;`0`、负数和小数不输出 |

### `all:` → CSS cascade reset

| 名称 | 结果 | 说明 |
|---|---|---|
| `all:initial` / `inherit` / `unset` / `revert` / `revert-layer` | `all: <值>` | 只枚举 CSS-wide cascade reset 关键字 |
| `all:$reset` | `all: var(--reset)` | css-var 逃生口;`all:none` 不输出 |

### `object-fit:` → `object-fit`

| 名称 | 结果 | 说明 |
|---|---|---|
| `object-fit:contain` / `cover` / `fill` / `none` / `scale-down` | `object-fit: <值>` | 枚举(makeStaticRules) |
| `object-fit:[…]` / `$x` / 全局关键字 | `object-fit: …` | 任意值 / css-var / 全局兜底 |

> 无 `object:` 缩写(v00.01:取消按值分派的重载前缀);设 fit 用 `object-fit:`、设 position 用 `object-position:`。

### `object-position:` → `object-position`

| 名称 | 结果 | 说明 |
|---|---|---|
| `object-position:top` / `center` / `bottom-right` … | `object-position: top` / `center` / `bottom right` | placement 关键字;`*-*` → 空格分隔(valueMap) |
| `object-position:[…]` / `$x` / 全局关键字 | `object-position: …` | 任意值 / css-var / 全局兜底 |

### `overflow:` (+ `-x` / `-y` / `-block` / `-inline`) → `overflow`

| 名称 | 结果 | 说明 |
|---|---|---|
| `overflow:auto` / `hidden` / `clip` / `visible` / `scroll` / `overlay` | `overflow: <值>` | 枚举 + 全局关键字 |
| `overflow-x:scroll` / `overflow-y:hidden` | `overflow-x` / `overflow-y` | 同值集,单轴 |
| `overflow-block:clip` / `overflow-inline:auto` | `overflow-block` / `overflow-inline` | 逻辑轴 longhand,随书写模式解释 block/inline |
| `overflow:[hidden_scroll]` / `$x` | `overflow: hidden scroll` / `var(--x)` | 任意值(双值 `_`→空格)/ css-var(三者均支持) |

### `overflow-anchor:` → `overflow-anchor`

| 名称 | 结果 | 说明 |
|---|---|---|
| `overflow-anchor:auto` / `none` | `overflow-anchor: <值>` | 启用 / 关闭滚动锚定 |
| `overflow-anchor:[…]` / `$x` / 全局关键字 | `overflow-anchor: …` | 任意值 / css-var / 全局兜底 |

### `overflow-clip-margin:` → `overflow-clip-margin`

| 名称 | 结果 | 说明 |
|---|---|---|
| `overflow-clip-margin:4` | `overflow-clip-margin: 4px` | 裸数字 → px;`overflow:clip` 的可见外延 |
| `overflow-clip-mx:4` / `overflow-clip-my:4` | `overflow-clip-margin-inline` / `overflow-clip-margin-block` | 逻辑双边;沿用 `m` 族方向缩写 |
| `overflow-clip-mt:4` / `overflow-clip-mr:4` / `overflow-clip-mb:4` / `overflow-clip-ml:4` | physical side longhand | 物理单边 |
| `overflow-clip-mis:4` / `mie` / `mbs` / `mbe` | logical side longhand | 逻辑单边 |
| `overflow-clip-margin:[1rem]` | `overflow-clip-margin: 1rem` | `[…]` 带单位长度 |
| `overflow-clip-margin:[content-box_2px]` | `overflow-clip-margin: content-box 2px` | visual-box + 长度组合(`_`→空格) |
| `overflow-clip-margin:[…]` / `$x` / 全局关键字 | `overflow-clip-margin: …` | 任意值 / css-var / 全局兜底 |

### `block-ellipsis:` / `continue:` / `max-lines:` → CSS Overflow L4 longhands

| 名称 | 结果 | 说明 |
|---|---|---|
| `block-ellipsis:no-ellipsis` / `auto` | `block-ellipsis: <值>` | 控制 block overflow 截断标记;字符串用 `block-ellipsis:[quoted:more]` |
| `continue:auto` / `discard` / `collapse` | `continue: <值>` | 控制盒子耗尽空间后的延续/丢弃行为 |
| `max-lines:none` / `max-lines:3` | `max-lines: none` / `3` | 裸值仅接受正整数;`0`、负数、小数不输出 |
| `block-ellipsis:$x` / `continue:$x` / `max-lines:$x` / 全局关键字 | `<property>: …` | css-var / 全局兜底 |

### `wrap-flow:` / `wrap-through:` → CSS Exclusions

> 让 block-level 元素贡献 exclusion area,并控制后代是否继承父 wrapping context。

| 名称 | 结果 | 说明 |
|---|---|---|
| `wrap-flow:auto` / `both` / `start` / `end` | `wrap-flow: <值>` | `auto` 不创建 exclusion;其它值控制行内内容在哪侧绕排 |
| `wrap-flow:minimum` / `maximum` / `clear` | `wrap-flow: <值>` | 选择较小/较大可用侧,或只允许 block 方向前后排布 |
| `wrap-through:wrap` / `none` | `wrap-through: <值>` | `wrap` 继承父 wrapping context,`none` 阻断外部 exclusion |
| `wrap-flow:$flow` / `wrap-through:$mode` / `[…]` / 全局关键字 | `<property>: …` | css-var / 任意值 / 全局兜底 |

### `aspect-ratio:` → `aspect-ratio`

| 名称 | 结果 | 说明 |
|---|---|---|
| `aspect-ratio:square` / `video` | `aspect-ratio: 1/1` / `16/9` | 关键字别名 |
| `aspect-ratio:16/9` / `1.5` | `aspect-ratio: 16/9` / `1.5` | 分数 / 单数值原样 |
| `aspect-ratio:[auto_16/9]` | `aspect-ratio: auto 16/9` | 任意值(`auto` + ratio 组合) |
| `aspect-ratio:auto` / `$x` | `aspect-ratio: auto` / `var(--x)` | 关键字 / css-var;`aspect-ratio:` 是全名 |

### `shape-outside:` / `shape-inside:` / `shape-margin:` / `shape-image-threshold:` / `border-boundary:` → CSS Shapes / Round Display

> 让行内文字绕排浮动元素的几何形状,或在圆形屏幕里约束内部内容和边框。基础形状/图片经 `[…]`(如 `[circle(50%)]`、`[url(mask.png)]`)。

| 名称 | 结果 | 说明 |
|---|---|---|
| `shape-outside:none` / `margin-box` / `border-box` / `padding-box` / `content-box` | `shape-outside: <值>` | shape-box 关键字枚举 + 全局 |
| `shape-outside:[circle(50%)]` / `[url(mask.png)]` / `$x` | `shape-outside: …` | 基础形状 / 图片 / css-var 走任意值兜底 |
| `shape-inside:auto` / `outside-shape` / `display` | `shape-inside: <值>` | `display` 是 Round Display 专项值,表示让内容贴合显示边界 |
| `shape-inside:margin-box` / `border-box` / `padding-box` / `content-box` | `shape-inside: <shape-box>` | inside shape 的参考盒关键字 |
| `shape-inside:[circle(50%)]` / `[circle(50%)_border-box]` / `[url(mask.png)]` / `$x` | `shape-inside: …` | 基础形状、shape-box 组合、图片和 css-var |
| `shape-margin:8` / `1rem` / `10%` | `shape-margin: 8rem` / `1rem` / `10%` | `<length-percentage>`,裸数字→rem |
| `shape-image-threshold:0.5` / `50%` | `shape-image-threshold: 0.5` / `50%` | alpha 阈值 `<number>`/`<percentage>` 原样;`[…]`/`$var`/全局兜底 |
| `border-boundary:none` / `parent` / `display` | `border-boundary: <值>` | `parent` 按父边界约束额外边框,`display` 按圆形显示边界约束 |
| `border-boundary:$mode` / 全局关键字 | `border-boundary: …` | css-var / 全局兜底 |

---

## Containment

### `contain:` → `contain`

| 名称 | 结果 | 说明 |
|---|---|---|
| `contain:none` / `strict` / `content` / `size` / `inline-size` / `layout` / `style` / `paint` | `contain: <值>` | + 全局关键字 |
| `contain:[layout_paint]` | `contain: layout paint` | 任意值,多值 `_` → 空格 |
| `contain:$x` | `contain: var(--x)` | css-var |

### `content-vis:` → `content-visibility`

| 名称 | 结果 | 说明 |
|---|---|---|
| `content-vis:visible` / `hidden` / `auto` | `content-vis: <值>` | W3C 全量关键字;`content-vis:` 是缩写 |
| `content-vis:[…]` / `$x` / 全局 | `content-vis: <值>` | 任意值/css-var/全局兜底 |

### `contain-intrinsic-size:` / `-width` / `-height` / `-block-size` / `-inline-size` → 同名属性

> `content-visibility:auto` 的尺寸占位搭档:在内容未渲染时给出占位尺寸,避免滚动跳动。语法 `auto? [ none | <length> ]`。

| 名称 | 结果 | 说明 |
|---|---|---|
| `contain-intrinsic-size:none` | `contain-intrinsic-size: none` | 无占位 |
| `contain-intrinsic-size:300` / `300px` | `contain-intrinsic-size: 300px` | 裸数字→px |
| `contain-intrinsic-width:[auto_300px]` | `contain-intrinsic-width: auto 300px` | `auto + 长度` 走任意值(`_`→空格) |
| `contain-intrinsic-height:$x` / 全局 | `contain-intrinsic-height: …` | css-var / 全局兜底(`-block-size` / `-inline-size` 同理) |

### `container-type:` → `container-type`

| 名称 | 结果 | 说明 |
|---|---|---|
| `container-type:normal` / `size` / `inline-size` | `container-type: <值>` | 容器查询**定义**端(查询端是 `@container-*` 条件) |
| `container-type:[…]` / `$x` / 全局关键字 | `container-type: …` | 任意值 / css-var / 全局兜底 |

### `container-name:` → `container-name`

| 名称 | 结果 | 说明 |
|---|---|---|
| `container-name:sidebar` / `main` | `container-name: <值>` | 自定义容器标识符,原样透传;供容器查询按名引用 |
| `container-name:none` | `container-name: none` | 无容器名 |
| `container-name:[…]` / `$x` / 全局关键字 | `container-name: …` | 任意值 / css-var / 全局兜底 |

---

## Fonts

### `font-style:` → `font-style`

| 名称 | 结果 | 说明 |
|---|---|---|
| `font-style:normal` / `font-style:italic` / `oblique` | `font-style: <值>` | 全名 + `font-style:` 简写;W3C 关键字 `normal`/`italic`/`oblique` 直透 |
| `font-style:[oblique_10deg]` | `font-style: oblique 10deg` | `oblique <angle>` 组合走任意值(下划线→空格) |
| `font-style:$x` / `inherit` | `font-style: <值>` | 非关键字走 `$var` / 全局兜底 |

### `font-weight:` → `font-weight`

| 名称 | 结果 | 说明 |
|---|---|---|
| `font-weight:1x` … `9x` | `font-weight: var(--font-weight-1x)` | 优先解析 `theme.font-weight` 主题 key |
| `font-weight:bold` / `normal` / `bolder` / `lighter` | `font-weight: <值>` | W3C 关键字直透 |
| `font-weight:700` | `font-weight: 700` | 裸数字直透 |
| `font-weight:[450]` / `$x` / `inherit` | `font-weight: <值>` | 任意值 / `$var` / 全局兜底 |

### `font-family:` → `font-family`

| 名称 | 结果 | 说明 |
|---|---|---|
| `font-family:sans` / `classic` / `mono` | `font-family: var(--font-family-sans)` | 优先解析 `theme.font-family` 主题 key |
| `font-family:serif` / `monospace` / `system-ui` / `ui-sans-serif` … | `font-family: <值>` | W3C 通用族关键字直透 |
| `font-family:[Inter,sans-serif]` / `$x` / `inherit` | `font-family: <值>` | 自定义字体族用任意值(下划线→空格);`$var` / 全局兜底 |

### `font-stretch:` → `font-stretch`

| 名称 | 结果 | 说明 |
|---|---|---|
| `font-stretch:normal` / `condensed` / `expanded` / `semi-condensed` … | `font-stretch: <值>` | 全名 + `font-stretch:` 简写;W3C 关键字(`normal` 及 `*-condensed`/`*-expanded` 全系)直透 |
| `font-stretch:[75%]` | `font-stretch: 75%` | `<percentage>` 走任意值 `[…]` |
| `font-stretch:$x` / `inherit` | `font-stretch: <值>` | 非关键字走 `$var` / 全局兜底 |

### `font-width:` → `font-width`

| 名称 | 结果 | 说明 |
|---|---|---|
| `font-width:normal` / `condensed` / `expanded` / `semi-condensed` … | `font-width: <值>` | CSS Fonts 4 标准属性名;关键字与 `font-stretch:` 同组直透 |
| `font-width:[75%]` | `font-width: 75%` | `<percentage>` 走任意值 `[…]` |
| `font-width:$x` / `inherit` | `font-width: <值>` | 非关键字走 `$var` / 全局兜底 |

### `font-size:` → `font-size`

| 名称 | 结果 | 说明 |
|---|---|---|
| `font-size:1x` … `9x` | `font-size: var(--font-size-1x)` | 优先解析 `theme.font-size` 主题 key |
| `font-size:small` / `medium` / `large` / `larger` / `xx-large` … | `font-size: <值>` | W3C 绝对/相对尺寸关键字直透 |
| `font-size:16` / `[1.25rem]` / `$x` / `inherit` | `font-size: <值>` | 裸数字→`rem`;任意值 / `$var` / 全局兜底 |

### `font-variant-numeric:` → `font-variant-numeric`

| 名称 | 结果 | 说明 |
|---|---|---|
| `font-variant-numeric:tabular-nums` / `slashed-zero` / `oldstyle-nums` … | `font-variant-numeric: <值>` | longhand,保持全名前缀;单值枚举 |
| `font-variant-numeric:normal-nums` / `ordinal-nums` | `font-variant-numeric: normal` / `ordinal` | 别名:`normal-nums`→`normal`、`ordinal-nums`→`ordinal`(避开与他属性同名 token) |
| `font-variant-numeric:[lining-nums_tabular-nums]` / `$x` / `inherit` | `font-variant-numeric: <值>` | 多值组合走任意值(下划线→空格);`$var` / 全局兜底 |

### `font-variant-caps:` → `font-variant-caps`

| 名称 | 结果 | 说明 |
|---|---|---|
| `font-variant-caps:small-caps` / `all-small-caps` / `petite-caps` / `all-petite-caps` / `unicase` / `titling-caps` / `normal` | `font-variant-caps: <值>` | 大写族 longhand,单值枚举直透 |
| `font-variant-caps:[…]` / `$x` / 全局关键字 | `font-variant-caps: …` | 任意值 / `$var` / 全局兜底 |

### `font-variant-emoji:` → `font-variant-emoji`

| 名称 | 结果 | 说明 |
|---|---|---|
| `font-variant-emoji:normal` / `text` / `emoji` / `unicode` | `font-variant-emoji: <值>` | emoji 呈现 longhand,单值枚举直透 |
| `font-variant-emoji:[…]` / `$x` / 全局关键字 | `font-variant-emoji: …` | 任意值 / `$var` / 全局兜底 |

### `font-variant-ligatures:` → `font-variant-ligatures`

| 名称 | 结果 | 说明 |
|---|---|---|
| `font-variant-ligatures:common-ligatures` / `no-common-ligatures` / `discretionary-ligatures` / `historical-ligatures` / `contextual` / `no-contextual` / `none` / `normal` … | `font-variant-ligatures: <值>` | 连字开关枚举,单值直透 |
| `font-variant-ligatures:[common-ligatures_no-contextual]` | `font-variant-ligatures: common-ligatures no-contextual` | 多值组合走任意值(下划线→空格) |
| `font-variant-ligatures:$x` / 全局关键字 | `font-variant-ligatures: …` | `$var` / 全局兜底 |

### `font-variant-east-asian:` → `font-variant-east-asian`

| 名称 | 结果 | 说明 |
|---|---|---|
| `font-variant-east-asian:jis78` / `jis83` / `jis90` / `jis04` / `simplified` / `traditional` / `full-width` / `proportional-width` / `ruby` / `normal` | `font-variant-east-asian: <值>` | CJK 字形/字宽枚举,单值直透 |
| `font-variant-east-asian:[jis83_full-width]` | `font-variant-east-asian: jis83 full-width` | 多值组合走任意值(下划线→空格) |
| `font-variant-east-asian:$x` / 全局关键字 | `font-variant-east-asian: …` | `$var` / 全局兜底 |

### `font-variant-alternates:` → `font-variant-alternates`

| 名称 | 结果 | 说明 |
|---|---|---|
| `font-variant-alternates:normal` / `historical-forms` | `font-variant-alternates: <值>` | 单值枚举直透 |
| `font-variant-alternates:[styleset(my-set)]` | `font-variant-alternates: styleset(my-set)` | 函数式取值(`stylistic()` / `styleset()` / …)走任意值 |
| `font-variant-alternates:$x` / 全局关键字 | `font-variant-alternates: …` | `$var` / 全局兜底 |

### `font-variant-position:` → `font-variant-position`

| 名称 | 结果 | 说明 |
|---|---|---|
| `font-variant-position:normal` / `sub` / `super` | `font-variant-position: <值>` | 单值枚举直透(真上/下标字形) |
| `font-variant-position:[…]` / `$x` / 全局关键字 | `font-variant-position: …` | 任意值 / `$var` / 全局兜底 |

### `font-smoothing:` → `-webkit-font-smoothing` + `-moz-osx-font-smoothing`

| 名称 | 结果 | 说明 |
|---|---|---|
| `font-smoothing:antialiased` / `font-smoothing:antialiased` | `-webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale` | 全名 + `font-smoothing:` 简写;无标准属性,发射厂商前缀对 |
| `font-smoothing:subpixel-antialiased` | `-webkit-font-smoothing: auto; -moz-osx-font-smoothing: auto` | 固定双声明,无兜底 |

### `font-synthesis:` → `font-synthesis`

| 名称 | 结果 | 说明 |
|---|---|---|
| `font-synthesis:none` / `weight` / `style` / `small-caps` / `position` | `font-synthesis: <值>` | 全名 + `font-synthesis:` 简写;单值枚举直透 |
| `font-synthesis:[weight_style]` | `font-synthesis: weight style` | 组合走任意值(下划线→空格) |
| `font-synthesis:$x` / `inherit` | `font-synthesis: <值>` | 非关键字走 `$var` / 全局兜底 |

### `font-synthesis-weight:` → `font-synthesis-weight`

| 名称 | 结果 | 说明 |
|---|---|---|
| `font-synthesis-weight:auto` / `none` | `font-synthesis-weight: <值>` | 控制是否允许合成粗体,单值枚举直透 |
| `font-synthesis-weight:[…]` / `$x` / 全局关键字 | `font-synthesis-weight: …` | 任意值 / `$var` / 全局兜底 |

### `font-synthesis-style:` → `font-synthesis-style`

| 名称 | 结果 | 说明 |
|---|---|---|
| `font-synthesis-style:auto` / `none` / `oblique-only` | `font-synthesis-style: <值>` | 控制是否允许合成斜体/倾斜体;`oblique-only` 只允许合成 oblique |
| `font-synthesis-style:[…]` / `$x` / 全局关键字 | `font-synthesis-style: …` | 任意值 / `$var` / 全局兜底 |

### `font-synthesis-small-caps:` → `font-synthesis-small-caps`

| 名称 | 结果 | 说明 |
|---|---|---|
| `font-synthesis-small-caps:auto` / `none` | `font-synthesis-small-caps: <值>` | 控制是否允许合成小型大写字形 |
| `font-synthesis-small-caps:[…]` / `$x` / 全局关键字 | `font-synthesis-small-caps: …` | 任意值 / `$var` / 全局兜底 |

### `font-synthesis-position:` → `font-synthesis-position`

| 名称 | 结果 | 说明 |
|---|---|---|
| `font-synthesis-position:auto` / `none` | `font-synthesis-position: <值>` | 控制是否允许合成上下标字形 |
| `font-synthesis-position:[…]` / `$x` / 全局关键字 | `font-synthesis-position: …` | 任意值 / `$var` / 全局兜底 |

### `font-feature:` → `font-feature-settings`

> 前缀去掉 `-settings`;输出仍为 W3C 全名 `font-feature-settings`。

| 名称 | 结果 | 说明 |
|---|---|---|
| `font-feature:normal` | `font-feature-settings: normal` | 字面关键字 |
| `font-feature:[smcp]` | `font-feature-settings: smcp` | 特性标签经 `[…]` 透传 |
| `font-feature:[liga_1]` | `font-feature-settings: liga 1` | 标签 + 值(`_`→空格) |
| `font-feature-settings:[…]` / `$x` / 全局关键字 | `font-feature-settings: …` | 任意值 / css-var / 全局兜底 |

### `font-variation:` → `font-variation-settings`

> 前缀去掉 `-settings`,与 `font-feature:` 对称;输出仍为 W3C 全名。轴标签在 `[…]` 内不带引号,如 `[wght_700]`(与 `font-feature:[liga_1]` 一致)。

| 名称 | 结果 | 说明 |
|---|---|---|
| `font-variation:normal` | `font-variation-settings: normal` | 字面关键字 |
| `font-variation:[wght_700]` | `font-variation-settings: wght 700` | 轴标签 + 值(`_`→空格) |
| `font-variation:$x` / 全局关键字 | `font-variation-settings: …` | `$var` / 全局兜底 |

### `font-kerning:` → `font-kerning`

| 名称 | 结果 | 说明 |
|---|---|---|
| `font-kerning:auto` / `normal` / `none` | `font-kerning: <值>` | 单值枚举直透 |
| `font-kerning:[…]` / `$x` / 全局关键字 | `font-kerning: …` | 任意值 / `$var` / 全局兜底 |

### `font-optical-sizing:` → `font-optical-sizing`

| 名称 | 结果 | 说明 |
|---|---|---|
| `font-optical-sizing:auto` / `none` | `font-optical-sizing: <值>` | 单值枚举直透(可变字体 `opsz` 轴) |
| `font-optical-sizing:[…]` / `$x` / 全局关键字 | `font-optical-sizing: …` | 任意值 / `$var` / 全局兜底 |

### `font-size-adjust:` → `font-size-adjust`

| 名称 | 结果 | 说明 |
|---|---|---|
| `font-size-adjust:none` | `font-size-adjust: none` | 关闭调整 |
| `font-size-adjust:0.5` | `font-size-adjust: 0.5` | 裸数字 = aspect 比例 |
| `font-size-adjust:from-font` | `font-size-adjust: from-font` | 关键字直透 |
| `font-size-adjust:[ex-height_0.5]` | `font-size-adjust: ex-height 0.5` | `<metric> <number>` 走任意值(下划线→空格) |
| `font-size-adjust:$x` / 全局关键字 | `font-size-adjust: …` | `$var` / 全局兜底 |

### `font-language-override:` → `font-language-override`

| 名称 | 结果 | 说明 |
|---|---|---|
| `font-language-override:normal` | `font-language-override: normal` | 使用元素语言决定 OpenType language system |
| `font-language-override:["SRB"]` | `font-language-override: "SRB"` | 字符串 tag 走任意值 `[…]`;保留引号 |
| `font-language-override:$lang` / 全局关键字 | `font-language-override: <值>` | `$var` / 全局兜底 |

### `font-palette:` → `font-palette`

| 名称 | 结果 | 说明 |
|---|---|---|
| `font-palette:normal` / `light` / `dark` | `font-palette: <值>` | color font palette 关键字直透 |
| `font-palette:[--brand]` | `font-palette: --brand` | `<dashed-ident>` named palette 走任意值;不转成 `var(--brand)` |
| `font-palette:[palette-mix(in_oklab,normal_40%,dark)]` | `font-palette: palette-mix(in oklab,normal 40%,dark)` | `palette-mix()` 走任意值(下划线→空格) |
| `font-palette:$palette` / 全局关键字 | `font-palette: <值>` | `$var` / 全局兜底 |

---

## Typography

### `line-height:` → `line-height`

| 名称 | 结果 | 说明 |
|---|---|---|
| `line-height:3x` | `line-height: var(--line-height-3x)` | 数值刻度 `1x`–`9x` → 主题变量 |
| `line-height:none` | `line-height: 1` | `none` 别名 → `1` |
| `line-height:normal` | `line-height: normal` | `normal` 关键字 |
| `line-height:1.5` | `line-height: 1.5` | 裸数字保持无单位 |
| `line-height:[2]` / `line-height:$x` | `line-height: 2` / `var(--x)` | 任意值 / css-var |

### `line-clamp:` → `-webkit-line-clamp`

| 名称 | 结果 | 说明 |
|---|---|---|
| `line-clamp:3` | `-webkit-line-clamp: 3; overflow: hidden; display: -webkit-box; -webkit-box-orient: vertical` | 整数设置截断行数,连带 `-webkit-box` 组属性 |
| `line-clamp:none` | `-webkit-line-clamp: unset; overflow: visible; display: block; -webkit-box-orient: horizontal` | `none` 复位截断 |
| `line-clamp:[5]` / `line-clamp:$n` | `-webkit-line-clamp: 5` / `$n`(+box 组) | 任意值 / css-var |

### `line-grid:` → `line-grid`

| 名称 | 结果 | 说明 |
|---|---|---|
| `line-grid:match-parent` | `line-grid: match-parent` | 使用父元素的 baseline grid |
| `line-grid:create` | `line-grid: create` | 用当前块的字体和行布局创建新 baseline grid |
| `line-grid:[…]` / `$x` / 全局 | `line-grid: <值>` | 任意值/css-var/全局兜底 |

### `line-snap:` → `line-snap`

| 名称 | 结果 | 说明 |
|---|---|---|
| `line-snap:none` | `line-snap: none` | line box 不贴合 baseline grid |
| `line-snap:baseline` | `line-snap: baseline` | dominant baseline 贴合 grid |
| `line-snap:contain` | `line-snap: contain` | 以 line box 包含关系贴合 grid |
| `line-snap:[…]` / `$x` / 全局 | `line-snap: <值>` | 任意值/css-var/全局兜底 |

### `box-snap:` → `box-snap`

| 名称 | 结果 | 说明 |
|---|---|---|
| `box-snap:none` | `box-snap: none` | block box 不贴合 baseline grid |
| `box-snap:block-start` / `block-end` / `center` | `box-snap: <值>` | 用 block 边或中心贴合 grid |
| `box-snap:first-baseline` / `last-baseline` | `box-snap: <值>` | 用首行或末行 dominant baseline 贴合 grid |
| `box-snap:[…]` / `$x` / 全局 | `box-snap: <值>` | 任意值/css-var/全局兜底 |

### `block-step*:` / `line-height-step:` → CSS Rhythm L1

| 名称 | 结果 | 说明 |
|---|---|---|
| `block-step-size:none` / `6` / `24px` | `block-step-size: <值>` | 设置 block outer size 对齐的 rhythm step;长度必须非负 |
| `block-step-insert:margin-box` / `padding-box` / `content-box` | `block-step-insert: <值>` | 选择调整空间插在 margin、padding 或 content box |
| `block-step-align:auto` / `center` / `start` / `end` | `block-step-align: <值>` | 选择调整空间在 block 两侧的分配方式 |
| `block-step-round:up` / `down` / `nearest` | `block-step-round: <值>` | 选择增大、缩小或就近对齐到 step |
| `block-step:none` / `6` / `[24px_padding-box_start_nearest]` | `block-step: <值>` | CSS shorthand;组合值用 bracket 写完整语法 |
| `line-height-step:0` / `6` / `24px` | `line-height-step: <值>` | 将 line box 高度对齐到非负 step;`0` 关闭 step |
| `$x` / `[…]` / 全局关键字 | `<property>: …` | css-var / 任意值 / 全局兜底 |

### `initial-letter:` → `initial-letter`

| 名称 | 结果 | 说明 |
|---|---|---|
| `initial-letter:normal` | `initial-letter: normal` | 关闭首字下沉 |
| `initial-letter:2` | `initial-letter: 2` | 裸数字 = 首字高度(行数) |
| `initial-letter:[2_1]` | `initial-letter: 2 1` | `<size> <sink>` 走任意值(下划线→空格) |
| `initial-letter:$x` / 全局 | `initial-letter: var(--x)` / `<全局>` | css-var / 全局兜底 |

### `dominant-baseline:` → `dominant-baseline`

| 名称 | 结果 | 说明 |
|---|---|---|
| `dominant-baseline:auto` | `dominant-baseline: auto` | 浏览器按书写模式/脚本选择 dominant baseline |
| `dominant-baseline:central` | `dominant-baseline: central` | 使用 central baseline |
| `dominant-baseline:hanging` | `dominant-baseline: hanging` | 使用 hanging baseline |
| `dominant-baseline:$x` / 全局 | `dominant-baseline: var(--x)` / `<全局>` | css-var / 全局兜底 |

### `baseline-source:` → `baseline-source`

| 名称 | 结果 | 说明 |
|---|---|---|
| `baseline-source:auto` | `baseline-source: auto` | 使用当前格式化上下文默认 baseline set |
| `baseline-source:first` | `baseline-source: first` | 使用 first baseline set |
| `baseline-source:last` | `baseline-source: last` | 使用 last baseline set |
| `baseline-source:$x` / 全局 | `baseline-source: var(--x)` / `<全局>` | css-var / 全局兜底 |

### `alignment-baseline:` → `alignment-baseline`

| 名称 | 结果 | 说明 |
|---|---|---|
| `alignment-baseline:baseline` | `alignment-baseline: baseline` | 对齐到 alignment context 的 dominant baseline |
| `alignment-baseline:alphabetic` | `alignment-baseline: alphabetic` | 使用 alphabetic baseline |
| `alignment-baseline:mathematical` | `alignment-baseline: mathematical` | 使用 mathematical baseline |
| `alignment-baseline:[text-before-edge]` | `alignment-baseline: text-before-edge` | 任意值可表达 legacy / 实验 baseline 关键字 |
| `alignment-baseline:$x` / 全局 | `alignment-baseline: var(--x)` / `<全局>` | css-var / 全局兜底 |

### `baseline-shift:` → `baseline-shift`

| 名称 | 结果 | 说明 |
|---|---|---|
| `baseline-shift:sub` | `baseline-shift: sub` | 下移到 subscript 位置 |
| `baseline-shift:super` | `baseline-shift: super` | 上移到 superscript 位置 |
| `baseline-shift:top` | `baseline-shift: top` | 对齐到 line box 顶部参考 |
| `baseline-shift:10px` / `baseline-shift:50%` | `baseline-shift: 10px` / `50%` | `<length-percentage>` 直通 |
| `baseline-shift:$x` / 全局 | `baseline-shift: var(--x)` / `<全局>` | css-var / 全局兜底 |

### `line-fit-edge:` → `line-fit-edge`

| 名称 | 结果 | 说明 |
|---|---|---|
| `line-fit-edge:leading` | `line-fit-edge: leading` | 使用 ascent/descent 加 half-leading |
| `line-fit-edge:text` | `line-fit-edge: text` | 使用 text over/under metric |
| `line-fit-edge:ideographic-ink` | `line-fit-edge: ideographic-ink` | 使用 ideographic ink metric |
| `line-fit-edge:[cap_alphabetic]` | `line-fit-edge: cap alphabetic` | 两段 `<text-edge>` 值走任意值 |
| `line-fit-edge:$x` / 全局 | `line-fit-edge: var(--x)` / `<全局>` | css-var / 全局兜底 |

### `text-box-trim:` → `text-box-trim`

| 名称 | 结果 | 说明 |
|---|---|---|
| `text-box-trim:none` | `text-box-trim: none` | 不裁掉文字盒 leading |
| `text-box-trim:trim-start` | `text-box-trim: trim-start` | 裁掉 block-start edge 的 leading |
| `text-box-trim:trim-end` | `text-box-trim: trim-end` | 裁掉 block-end edge 的 leading |
| `text-box-trim:trim-both` | `text-box-trim: trim-both` | 两侧都裁掉 leading |
| `text-box-trim:$x` / 全局 | `text-box-trim: var(--x)` / `<全局>` | css-var / 全局兜底 |

### `text-box-edge:` → `text-box-edge`

| 名称 | 结果 | 说明 |
|---|---|---|
| `text-box-edge:auto` | `text-box-edge: auto` | 从 `line-fit-edge` 继承相关 metric |
| `text-box-edge:text` | `text-box-edge: text` | 使用 text over/under metric |
| `text-box-edge:ideographic` | `text-box-edge: ideographic` | 使用 ideographic metric |
| `text-box-edge:[cap_alphabetic]` | `text-box-edge: cap alphabetic` | 两段 `<text-edge>` 值走任意值 |
| `text-box-edge:$x` / 全局 | `text-box-edge: var(--x)` / `<全局>` | css-var / 全局兜底 |

### `inline-sizing:` → `inline-sizing`

| 名称 | 结果 | 说明 |
|---|---|---|
| `inline-sizing:normal` | `inline-sizing: normal` | inline box 使用普通文字 metric |
| `inline-sizing:stretch` | `inline-sizing: stretch` | inline box 拉伸到 line box 高度 |
| `inline-sizing:$x` / 全局 | `inline-sizing: var(--x)` / `<全局>` | css-var / 全局兜底 |

### `initial-letter-align:` → `initial-letter-align`

| 名称 | 结果 | 说明 |
|---|---|---|
| `initial-letter-align:alphabetic` | `initial-letter-align: alphabetic` | 使用 Latin 常见 cap-height / alphabetic baseline |
| `initial-letter-align:ideographic` | `initial-letter-align: ideographic` | 使用 CJK ideographic metric |
| `initial-letter-align:hanging` | `initial-letter-align: hanging` | 使用 hanging-script metric |
| `initial-letter-align:border-box` | `initial-letter-align: border-box` | 使用 initial-letter box 的 border edge |
| `initial-letter-align:[border-box_ideographic]` | `initial-letter-align: border-box ideographic` | 组合值走任意值 |
| `initial-letter-align:$x` / 全局 | `initial-letter-align: var(--x)` / `<全局>` | css-var / 全局兜底 |

### `initial-letter-wrap:` → `initial-letter-wrap`

| 名称 | 结果 | 说明 |
|---|---|---|
| `initial-letter-wrap:none` | `initial-letter-wrap: none` | 行盒贴 initial letter 的矩形边缘 |
| `initial-letter-wrap:first` | `initial-letter-wrap: first` | 只让第一条受影响行贴 glyph 轮廓 |
| `initial-letter-wrap:all` | `initial-letter-wrap: all` | 所有受影响行都贴 glyph 轮廓 |
| `initial-letter-wrap:grid` | `initial-letter-wrap: grid` | 排除区扩展到字符网格 |
| `initial-letter-wrap:-40%` / `initial-letter-wrap:[0.1em]` | `initial-letter-wrap: -40%` / `0.1em` | `<length-percentage>` 直通 / 任意值 |
| `initial-letter-wrap:$x` / 全局 | `initial-letter-wrap: var(--x)` / `<全局>` | css-var / 全局兜底 |

### `letter-spacing:` → `letter-spacing`

| 名称 | 结果 | 说明 |
|---|---|---|
| `letter-spacing:2x` | `letter-spacing: var(--letter-spacing-2x)` | 数值刻度 `1x`–`9x` → 主题变量 |
| `letter-spacing:normal` | `letter-spacing: normal` | `normal` 关键字 |
| `letter-spacing:[2px]` / `letter-spacing:$x` | `letter-spacing: 2px` / `var(--x)` | 任意值 / css-var |
| `letter-spacing:4` | `letter-spacing: 1rem` | 裸数字 → spacing 刻度长度(rem) |

### `word-spacing:` → `word-spacing`

| 名称 | 结果 | 说明 |
|---|---|---|
| `word-spacing:5x` | `word-spacing: var(--word-spacing-5x)` | 数值刻度 `1x`–`9x` → 主题变量 |
| `word-spacing:normal` | `word-spacing: normal` | `normal` 关键字 |
| `word-spacing:[0.1em]` / `word-spacing:$x` | `word-spacing: 0.1em` / `var(--x)` | 任意值 / css-var |
| `word-spacing:4` | `word-spacing: 1rem` | 裸数字 → spacing 刻度长度(rem) |

### `line-padding:` → `line-padding`

| 名称 | 结果 | 说明 |
|---|---|---|
| `line-padding:2` | `line-padding: 2px` | CSS Text L4 line start/end padding;裸数字→px |
| `line-padding:0.5em` / `[0.5em]` | `line-padding: 0.5em` | 带单位长度 / 任意值 |
| `line-padding:$x` / 全局 | `line-padding: <值>` | css-var / 全局兜底 |

### `word-break:` → `word-break`

| 名称 | 结果 | 说明 |
|---|---|---|
| `word-break:normal` / `break-all` / `keep-all` / `break-word` / `auto-phrase` | `word-break: <值>` | W3C 全量关键字 |
| `word-break:all` | `word-break: break-all` | `all` 缩写 |
| `word-break:keep` | `word-break: keep-all` | `keep` 缩写 |
| `word-break:[…]` / `$x` / 全局 | `word-break: <值>` | 任意值/css-var/全局兜底 |

### `word-space-transform:` → `word-space-transform`

| 名称 | 结果 | 说明 |
|---|---|---|
| `word-space-transform:none` / `space` / `ideographic-space` / `auto-phrase` | `word-space-transform: <值>` | CSS Text L4 词间空白转换 |
| `word-space-transform:[ideographic-space_auto-phrase]` | `word-space-transform: ideographic-space auto-phrase` | 组合值用任意值(`_`→空格) |
| `word-space-transform:$x` / 全局 | `word-space-transform: <值>` | css-var / 全局兜底 |

### `line-break:` → `line-break`

| 名称 | 结果 | 说明 |
|---|---|---|
| `line-break:auto` / `loose` / `normal` / `strict` / `anywhere` | `line-break: <值>` | W3C 全量关键字(主要影响 CJK 标点换行) |
| `line-break:[…]` / `$x` / 全局 | `line-break: <值>` | 任意值/css-var/全局兜底 |

### `wrap-before:` / `wrap-after:` / `wrap-inside:` → CSS Text L4 wrap controls

| 名称 | 结果 | 说明 |
|---|---|---|
| `wrap-before:auto` / `avoid` / `avoid-line` / `avoid-flex` / `line` / `flex` | `wrap-before: <值>` | 元素前的换行/分组机会;`wrap-after:` 同值集 |
| `wrap-after:flex` | `wrap-after: flex` | 元素后的换行/分组机会 |
| `wrap-inside:auto` / `avoid` | `wrap-inside: <值>` | 元素内部是否避免换行 |
| `wrap-before:[avoid-flex]` / `$x` / 全局 | `<property>: <值>` | 任意值 / css-var / 全局兜底 |

### `overflow-wrap:` → `overflow-wrap`

| 名称 | 结果 | 说明 |
|---|---|---|
| `overflow-wrap:normal` / `anywhere` | `overflow-wrap: <值>` | W3C 关键字 |
| `overflow-wrap:break-word` | `overflow-wrap: break-word` | 标准关键字 |
| `overflow-wrap:break` | `overflow-wrap: break-word` | `break` 值缩写 |
| `overflow-wrap:[…]` / `$x` / 全局 | `overflow-wrap: <值>` | 任意值/css-var/全局兜底 |

### `white-space:` → `white-space`

| 名称 | 结果 | 说明 |
|---|---|---|
| `white-space:normal` / `nowrap` / `pre` / `pre-line` / `pre-wrap` / `break-spaces` | `white-space: <值>` | W3C 全量关键字(仅全称前缀) |
| `white-space:[…]` / `$x` / 全局 | `white-space: <值>` | 任意值/css-var/全局兜底 |

### `white-space-collapse:` → `white-space-collapse`

| 名称 | 结果 | 说明 |
|---|---|---|
| `white-space-collapse:collapse` / `preserve` / `preserve-breaks` / `preserve-spaces` / `break-spaces` | `white-space-collapse: <值>` | W3C 全量关键字(`white-space` 的折叠 longhand) |
| `white-space-collapse:discard` | `white-space-collapse: discard` | CSS Text L4 新增关键字 |
| `white-space-collapse:[…]` / `$x` / 全局 | `white-space-collapse: <值>` | 任意值/css-var/全局兜底 |

### `white-space-trim:` → `white-space-trim`

| 名称 | 结果 | 说明 |
|---|---|---|
| `white-space-trim:none` / `discard-before` / `discard-after` / `discard-inner` | `white-space-trim: <值>` | 控制布局前丢弃哪些空白 |
| `white-space-trim:[discard-before_discard-after]` | `white-space-trim: discard-before discard-after` | 多关键字组合用任意值 |
| `white-space-trim:$x` / 全局 | `white-space-trim: <值>` | css-var / 全局兜底 |

### `vertical-align:` → `vertical-align`

| 名称 | 结果 | 说明 |
|---|---|---|
| `vertical-align:baseline` / `sub` / `super` / `text-top` / `middle` / `top` / `bottom` / … | `vertical-align: <值>` | W3C 关键字;`vertical-align:` 是缩写 |
| `vertical-align:2px` | `vertical-align: 2px` | 裸长度/百分比 → rem(`px` 等带单位透传) |
| `vertical-align:[…]` / `$x` / 全局 | `vertical-align: <值>` | 任意值/css-var/全局兜底 |

### `writing-mode:` → `writing-mode`

| 名称 | 结果 | 说明 |
|---|---|---|
| `writing-mode:horizontal-tb` / `vertical-rl` / `vertical-lr` / `sideways-rl` / `sideways-lr` | `writing-mode: <值>` | W3C 全量关键字(仅全称前缀) |
| `writing-mode:normal` | `writing-mode: horizontal-tb` | `normal` 别名 |
| `writing-mode:[…]` / `$x` / 全局 | `writing-mode: <值>` | 任意值/css-var/全局兜底 |

### `text-combine-upright:` → `text-combine-upright`

| 名称 | 结果 | 说明 |
|---|---|---|
| `text-combine-upright:none` / `all` | `text-combine-upright: <值>` | 单值枚举直透(纵排中的横中竖) |
| `text-combine-upright:[digits_2]` | `text-combine-upright: digits 2` | `digits <n>` 走任意值(下划线→空格) |
| `text-combine-upright:$x` / 全局 | `text-combine-upright: <值>` | css-var / 全局兜底 |

### `hanging-punctuation:` → `hanging-punctuation`

| 名称 | 结果 | 说明 |
|---|---|---|
| `hanging-punctuation:none` / `first` / `last` / `force-end` / `allow-end` | `hanging-punctuation: <值>` | 单值枚举直透 |
| `hanging-punctuation:[first_force-end]` | `hanging-punctuation: first force-end` | 多值组合走任意值(下划线→空格) |
| `hanging-punctuation:$x` / 全局 | `hanging-punctuation: <值>` | css-var / 全局兜底 |

### `hyphens:` → `hyphens`

| 名称 | 结果 | 说明 |
|---|---|---|
| `hyphens:none` / `manual` / `auto` | `hyphens: <值>` | W3C 全量关键字(仅全称前缀) |
| `hyphens:[…]` / `$x` / 全局 | `hyphens: <值>` | 任意值/css-var/全局兜底 |

### `hyphenate-character:` → `hyphenate-character`

> CSS 字符串值需要引号,而 `[…]` 任意值不支持引号(同 `font-feature:` 限制),故自定义连字符字形须经 `$var` 传入。

| 名称 | 结果 | 说明 |
|---|---|---|
| `hyphenate-character:auto` | `hyphenate-character: auto` | UA 默认连字符字形 |
| `hyphenate-character:$hy` / 全局 | `hyphenate-character: var(--hy)` / `<全局>` | css-var(自定义字形)/ 全局兜底 |

### `hyphenate-limit-*:` → CSS Text L4 hyphenation limits

| 名称 | 结果 | 说明 |
|---|---|---|
| `hyphenate-limit-zone:2` / `25%` / `[4em]` | `hyphenate-limit-zone: 2px` / `25%` / `4em` | zone 是 `<length-percentage>`;裸数字→px |
| `hyphenate-limit-chars:auto` / `6` / `[auto_3_4]` | `hyphenate-limit-chars: auto` / `6` / `auto 3 4` | 裸整数必须为正数;组合值用 `[…]` |
| `hyphenate-limit-lines:no-limit` / `2` | `hyphenate-limit-lines: no-limit` / `2` | 裸整数必须为正数 |
| `hyphenate-limit-last:none` / `always` / `column` / `page` / `spread` | `hyphenate-limit-last: <值>` | 控制最后一行/分页场景是否允许断字 |
| `hyphenate-limit-*: $x` / 全局 | `<property>: <值>` | css-var / 全局兜底 |

### `tab-size:` → `tab-size`

| 名称 | 结果 | 说明 |
|---|---|---|
| `tab-size:4` | `tab-size: 4` | 裸数字 → 无单位整数 |
| `tab-size:[2em]` | `tab-size: 2em` | 任意值(长度透传) |
| `tab-size:$x` / 全局 | `tab-size: var(--x)` / `<全局>` | css-var / 全局 |

### `direction:` → `direction`

| 名称 | 结果 | 说明 |
|---|---|---|
| `direction:ltr` / `rtl` | `direction: <值>` | W3C 枚举 |
| `direction:[…]` / `$x` / 全局关键字 | `direction: …` | 任意值 / css-var / 全局兜底 |

### `unicode-bidi:` → `unicode-bidi`

| 名称 | 结果 | 说明 |
|---|---|---|
| `unicode-bidi:normal` / `embed` / `isolate` / `bidi-override` / `isolate-override` / `plaintext` | `unicode-bidi: <值>` | 双向文本嵌入、隔离和 override 控制 |
| `unicode-bidi:$x` / 全局 | `unicode-bidi: <值>` | css-var / 全局兜底 |

### `ruby-position:` / `ruby-merge:` / `ruby-align:` / `ruby-overhang:` → CSS Ruby

| 名称 | 结果 | 说明 |
|---|---|---|
| `ruby-position:alternate` / `over` / `under` / `inter-character` | `ruby-position: <值>` | ruby 标注位置 |
| `ruby-position:[alternate_under]` | `ruby-position: alternate under` | 组合值用任意值 |
| `ruby-merge:separate` / `merge` / `auto` | `ruby-merge: <值>` | 相邻 ruby 是否合并 |
| `ruby-align:start` / `center` / `space-between` / `space-around` | `ruby-align: <值>` | ruby 与 base 的对齐 |
| `ruby-overhang:auto` / `none` | `ruby-overhang: <值>` | ruby 是否可伸出相邻 base |
| `ruby-*:$x` / 全局 | `<property>: <值>` | css-var / 全局兜底 |

---

## Text

> 以下 `text-*` 均为 1:1 单属性前缀,**无 `text:` 重载**(v00.01):对齐用 `text-align:`、大小写用 `text-transform:`、换行用 `text-wrap:`、朝向用 `text-orientation:`、溢出用 `text-overflow:`、颜色用 `text-color:`。

### `text-align:` → `text-align`

| 名称 | 结果 | 说明 |
|---|---|---|
| `text-align:left` / `center` / `right` / `justify` / `start` / `end` / `match-parent` / `justify-all` | `text-align: <值>` | W3C 关键字 |
| `text-align:[…]` / `$x` / 全局 | `text-align: <值>` | 任意值/css-var/全局兜底 |

### `text-align-all:` / `text-group-align:` → CSS Text L4 alignment

| 名称 | 结果 | 说明 |
|---|---|---|
| `text-align-all:start` / `end` / `left` / `right` / `center` / `justify` / `match-parent` | `text-align-all: <值>` | 对所有行应用的文本对齐 longhand |
| `text-align-all:[center]` / `$x` / 全局 | `text-align-all: <值>` | 任意值 / css-var / 全局兜底 |
| `text-group-align:none` / `start` / `end` / `left` / `right` / `center` | `text-group-align: <值>` | 分组文本对齐 |
| `text-group-align:[end]` / `$x` / 全局 | `text-group-align: <值>` | 任意值 / css-var / 全局兜底 |

### `text-transform:` → `text-transform`

| 名称 | 结果 | 说明 |
|---|---|---|
| `text-transform:uppercase` / `lowercase` / `capitalize` / `none` / `full-width` / `full-size-kana` | `text-transform: <值>` | W3C 关键字 |
| `text-transform:normalcase` | `text-transform: none` | `normalcase` 别名 |
| `text-transform:[…]` / `$x` / 全局 | `text-transform: <值>` | 任意值/css-var/全局 |

### `text-wrap:` → `text-wrap`

| 名称 | 结果 | 说明 |
|---|---|---|
| `text-wrap:wrap` / `nowrap` / `balance` / `pretty` / `stable` | `text-wrap: <值>` | W3C 关键字 |
| `text-wrap:[…]` / `$x` / 全局 | `text-wrap: <值>` | 任意值/css-var/全局 |

### `text-wrap-mode:` → `text-wrap-mode`

| 名称 | 结果 | 说明 |
|---|---|---|
| `text-wrap-mode:wrap` / `nowrap` | `text-wrap-mode: <值>` | 是否允许软换行(独立前缀,与 `text-wrap:` 不冲突) |
| `text-wrap-mode:[…]` / `$x` / 全局 | `text-wrap-mode: <值>` | 任意值/css-var/全局兜底 |

### `text-wrap-style:` → `text-wrap-style`

| 名称 | 结果 | 说明 |
|---|---|---|
| `text-wrap-style:auto` / `balance` / `stable` / `pretty` | `text-wrap-style: <值>` | 换行平衡策略 |
| `text-wrap-style:[…]` / `$x` / 全局 | `text-wrap-style: <值>` | 任意值/css-var/全局兜底 |

### `text-autospace:` / `text-spacing-trim:` / `text-spacing:` → CSS Text L4 spacing

| 名称 | 结果 | 说明 |
|---|---|---|
| `text-autospace:normal` / `auto` / `no-autospace` / `ideograph-alpha` / `ideograph-numeric` / `punctuation` / `insert` / `replace` | `text-autospace: <值>` | 自动插入/替换跨文字系统间距 |
| `text-autospace:[ideograph-alpha_ideograph-numeric_replace]` | `text-autospace: ideograph-alpha ideograph-numeric replace` | 多关键字组合用任意值 |
| `text-spacing-trim:space-all` / `normal` / `space-first` / `trim-start` / `trim-both` / `trim-all` / `auto` | `text-spacing-trim: <值>` | 标点/行边间距修剪 |
| `text-spacing:auto` / `none` / `normal` / `trim-both` / `ideograph-alpha` | `text-spacing: <值>` | `text-spacing-trim` + `text-autospace` shorthand |
| `text-spacing:[trim-both_ideograph-alpha]` / `$x` / 全局 | `text-spacing: <值>` | 任意值 / css-var / 全局兜底 |

### `text-orientation:` → `text-orientation`

| 名称 | 结果 | 说明 |
|---|---|---|
| `text-orientation:mixed` / `upright` / `sideways` / `sideways-right` / `use-glyph-orientation` | `text-orientation: <值>` | W3C 关键字 |
| `text-orientation:[…]` / `$x` / 全局 | `text-orientation: <值>` | 任意值/css-var/全局 |

### `text-overflow:` → `text-overflow`

| 名称 | 结果 | 说明 |
|---|---|---|
| `text-overflow:clip` / `ellipsis` | `text-overflow: <值>` | W3C 关键字 |
| `text-overflow:truncate` | `text-overflow: ellipsis` | `truncate` 别名 |
| `text-truncate` | `overflow: hidden; text-overflow: ellipsis; white-space: nowrap` | 裸词复合工具(单行省略号) |
| `text-overflow:[…]` / `$x` / 全局 | `text-overflow: <值>` | 字符串/任意值/css-var/全局 |

### `text-align-last:` → `text-align-last`

| 名称 | 结果 | 说明 |
|---|---|---|
| `text-align-last:auto` / `start` / `end` / `left` / `right` / `center` / `justify` | `text-align-last: <值>` | W3C 全量关键字(仅全称前缀) |
| `text-align-last:[…]` / `$x` / 全局 | `text-align-last: <值>` | 任意值/css-var/全局兜底 |

### `text-justify:` → `text-justify`

| 名称 | 结果 | 说明 |
|---|---|---|
| `text-justify:auto` / `none` / `inter-word` / `inter-character` | `text-justify: <值>` | `text-align:justify` 时的两端对齐算法 |
| `text-justify:[…]` / `$x` / 全局 | `text-justify: <值>` | 任意值/css-var/全局兜底 |

### `text-color:` → `color`

| 名称 | 结果 | 说明 |
|---|---|---|
| `text-color:red-800` | `color: var(--color-red-800)` | 调色板 `name-NN` → CSS 变量 |
| `text-color:current` / `text-color:#fff` | `color: currentColor` / `#fff` | `current` 简写 / 裸值透传 |
| `text-color:[var(--x)]` / `text-color:$x` | `color: var(--x)` | 任意值 / css-var |

`text-color:` 是 color 的唯一前缀(无 `text:` 重载,v00.01);共用颜色语法,详见 ## Colors。

### `text-indent:` → `text-indent`

| 名称 | 结果 | 说明 |
|---|---|---|
| `text-indent:4` | `text-indent: 1rem` | 裸数字 → spacing 刻度长度(rem) |
| `text-indent:1/2` | `text-indent: 50%` | 分数 → 百分比 |
| `text-indent:[2em]` / `text-indent:50%` | `text-indent: 2em` / `50%` | 任意值 / 百分比透传 |
| `text-indent:$x` / 全局 | `text-indent: var(--x)` / `<全局>` | css-var / 全局 |

> decoration 四个子属性各用 1:1 前缀,**无 `decoration:` 族重载**(v00.01):line 用 `decoration-line:`、style 用 `decoration-style:`、color 用 `decoration-color:`、thickness 用 `decoration-thickness:`(各自也有 `text-decoration-*:` 全称)。

### `decoration-line:` → `text-decoration-line`

| 名称 | 结果 | 说明 |
|---|---|---|
| `decoration-line:underline` / `overline` / `blink` / `none` | `decoration-line: <值>` | W3C 关键字 |
| `decoration-line:strikeline` | `decoration-line: line-through` | `strikeline` 别名 |
| `decoration-line:[…]` / `$x` / 全局 | `decoration-line: <值>` | 任意值/css-var/全局 |

裸值 `*line` 家族(无前缀):

| 名称 | 结果 | 说明 |
|---|---|---|
| `underline` / `overline` | `text-decoration-line: underline` / `overline` | 裸值 |
| `strikeline` | `text-decoration-line: line-through` | 裸值别名 |
| `blinkline` | `text-decoration-line: blink` | bare-only(前缀仍用 `decoration-line:blink`) |
| `noneline` | `text-decoration-line: none` | bare-only(避开 `no-` 命名空间;前缀仍用 `decoration-line:none`) |

### `decoration-style:` → `text-decoration-style`

| 名称 | 结果 | 说明 |
|---|---|---|
| `decoration-style:solid` / `double` / `dotted` / `dashed` / `wavy` | `decoration-style: <值>` | W3C 全量关键字 |
| `decoration-style:[…]` / `$x` / 全局 | `decoration-style: <值>` | 任意值/css-var/全局 |

### `decoration-color:` → `text-decoration-color`

| 名称 | 结果 | 说明 |
|---|---|---|
| `decoration-color:red-400` | `decoration-color: var(--color-red-400)` | 调色板 |
| `decoration-color:#fff` / `current` | `decoration-color: #fff` / `currentColor` | 裸值透传 / `current` 简写 |
| `decoration-color:$x` | `decoration-color: var(--x)` | css-var |

共用颜色语法,详见 ## Colors。

### `decoration-thickness:` → `text-decoration-thickness`

| 名称 | 结果 | 说明 |
|---|---|---|
| `decoration-thickness:auto` / `from-font` | `decoration-thickness: <值>` | W3C 关键字 |
| `decoration-thickness:2` | `decoration-thickness: 2px` | 裸数字 → px |
| `decoration-thickness:[3px]` / `$x` / 全局 | `decoration-thickness: <值>` | 任意值/css-var/全局 |

### `underline-offset:` → `text-underline-offset`

| 名称 | 结果 | 说明 |
|---|---|---|
| `underline-offset:4` | `underline-offset: 4px` | 裸数字 → px |
| `underline-offset:auto` | `underline-offset: auto` | `auto` 关键字 |
| `underline-offset:[0.2em]` / `50%` | `underline-offset: 0.2em` / `50%` | 任意值 / 百分比 |
| `underline-offset:$x` / 全局 | `underline-offset: var(--x)` / `<全局>` | css-var / 全局 |

### `text-underline-position:` / `text-decoration-inset:` → underline positioning

| 名称 | 结果 | 说明 |
|---|---|---|
| `text-underline-position:auto` / `under` / `left` / `right` | `text-underline-position: <值>` | 下划线相对文字的位置 |
| `text-underline-position:[under_left]` | `text-underline-position: under left` | 组合值用任意值 |
| `text-decoration-inset:auto` / `2` / `[1em_-1em]` | `text-decoration-inset: auto` / `2px` / `1em -1em` | 装饰线起止 inset;裸数字→px |
| `text-decoration-inset:$x` / 全局 | `text-decoration-inset: <值>` | css-var / 全局兜底 |

### `text-decoration-skip*:` → text decoration skip controls

| 名称 | 结果 | 说明 |
|---|---|---|
| `text-decoration-skip:auto` / `none` | `text-decoration-skip: <值>` | skip shorthand |
| `text-decoration-skip-box:none` / `all` | `text-decoration-skip-box: <值>` | 是否跳过 box |
| `text-decoration-skip-inset:none` / `auto` | `text-decoration-skip-inset: <值>` | inset skip 控制 |
| `text-decoration-skip-self:auto` / `skip-all` / `skip-underline` / `skip-overline` / `skip-line-through` / `no-skip` | `text-decoration-skip-self: <值>` | 自身 decoration skip |
| `text-decoration-skip-self:[skip-underline_skip-overline]` | `text-decoration-skip-self: skip-underline skip-overline` | 多关键字组合用任意值 |
| `text-decoration-skip-spaces:none` / `all` / `start` / `end` / `[start_end]` | `text-decoration-skip-spaces: <值>` | 空白处 decoration skip |
| `text-decoration-skip*:$x` / 全局 | `<property>: <值>` | css-var / 全局兜底 |

### `text-decoration-skip-ink:` → `text-decoration-skip-ink`

| 名称 | 结果 | 说明 |
|---|---|---|
| `text-decoration-skip-ink:auto` / `none` / `all` | `text-decoration-skip-ink: <值>` | 下划线/上划线是否避让字形下伸笔画 |
| `text-decoration-skip-ink:[…]` / `$x` / 全局 | `text-decoration-skip-ink: <值>` | 任意值/css-var/全局兜底 |

> text-emphasis longhand 仍使用既有短前缀(`emphasis-style:` / `emphasis-color:` / `emphasis-position:`);shorthand 使用完整 `text-emphasis:` 前缀。输出均为 W3C 全名 `text-emphasis-*`。

### `emphasis-style:` → `text-emphasis-style`

| 名称 | 结果 | 说明 |
|---|---|---|
| `emphasis-style:none` / `filled` / `open` / `dot` / `circle` / `double-circle` / `triangle` / `sesame` | `text-emphasis-style: <值>` | W3C 关键字 |
| `emphasis-style:[filled_dot]` | `text-emphasis-style: filled dot` | 组合值经 `[…]`,`_` → 空格 |
| `emphasis-style:$x` / 全局 | `text-emphasis-style: var(--x)` / `<全局>` | css-var / 全局 |

### `emphasis-position:` → `text-emphasis-position`

| 名称 | 结果 | 说明 |
|---|---|---|
| `emphasis-position:over` / `under` | `text-emphasis-position: <值>` | W3C 关键字 |
| `emphasis-position:[over_right]` | `text-emphasis-position: over right` | 组合值经 `[…]`,`_` → 空格 |
| `emphasis-position:$x` / 全局 | `text-emphasis-position: var(--x)` / `<全局>` | css-var / 全局 |

### `emphasis-color:` → `text-emphasis-color`

| 名称 | 结果 | 说明 |
|---|---|---|
| `emphasis-color:red-800` | `text-emphasis-color: var(--color-red-800)` | 色板 token |
| `emphasis-color:current` | `text-emphasis-color: currentColor` | `current` 简写 |
| `emphasis-color:red-800/50` | `text-emphasis-color: color-mix(in oklab, … 50%, transparent)` | `/NN` 透明度 |
| `emphasis-color:[#abc]` / `$x` / 全局关键字 | `text-emphasis-color: …` | 任意值 / css-var / 全局兜底 |

### `text-emphasis:` → `text-emphasis`(简写)

| 名称 | 结果 | 说明 |
|---|---|---|
| `text-emphasis:none` | `text-emphasis: none` | 关闭强调标记 |
| `text-emphasis:[filled_red]` | `text-emphasis: filled red` | 组合值经 `[…]`,`_` → 空格 |
| `text-emphasis:$x` / 全局 | `text-emphasis: var(--x)` / `<全局>` | css-var / 全局 |

### `text-emphasis-skip:` → `text-emphasis-skip`

| 名称 | 结果 | 说明 |
|---|---|---|
| `text-emphasis-skip:spaces` / `punctuation` / `symbols` / `narrow` | `text-emphasis-skip: <值>` | 指定 emphasis mark 跳过的字符类型 |
| `text-emphasis-skip:[spaces_punctuation]` | `text-emphasis-skip: spaces punctuation` | 多关键字组合用任意值 |
| `text-emphasis-skip:$x` / 全局 | `text-emphasis-skip: <值>` | css-var / 全局兜底 |

### `text-stroke-width:` → `-webkit-text-stroke-width`

| 名称 | 结果 | 说明 |
|---|---|---|
| `text-stroke-width:2` | `-webkit-text-stroke-width: 2px` | 裸数值 → `px` |
| `text-stroke-width:px` | `-webkit-text-stroke-width: 1px` | `px` 简写 → `1px` |
| `text-stroke-width:[…]` / `$x` / 全局关键字 | `-webkit-text-stroke-width: …` | 任意值 / css-var / 全局兜底 |

### `text-stroke-color:` → `-webkit-text-stroke-color`

| 名称 | 结果 | 说明 |
|---|---|---|
| `text-stroke-color:red-800` | `-webkit-text-stroke-color: var(--color-red-800)` | 色板 token |
| `text-stroke-color:current` | `-webkit-text-stroke-color: currentColor` | `current` 简写 |
| `text-stroke-color:[#abc]` / `$x` / 全局关键字 | `-webkit-text-stroke-color: …` | 任意值 / css-var / 全局兜底 |

### `text-stroke:` → `-webkit-text-stroke`(简写)

| 名称 | 结果 | 说明 |
|---|---|---|
| `text-stroke:2` | `-webkit-text-stroke: 2px` | 裸数值 → `px` 宽度 |
| `text-stroke:[2px_red]` | `-webkit-text-stroke: 2px red` | 宽度 + 颜色(`_`→空格) |
| `text-stroke:[…]` / `$x` / 全局关键字 | `-webkit-text-stroke: …` | 任意值 / css-var / 全局兜底 |

---

## Counters

### `list-style-position:` → `list-style-position`

| 名称 | 结果 | 说明 |
|---|---|---|
| `list-style-position:inside` / `outside` | `list-style-position: <值>` | W3C `inside \| outside` |
| `list-style-position:[…]` / `$x` / 全局 | `list-style-position: <值>` | 任意值/css-var/全局兜底 |

> 无 `list-style:` 缩写(v00.01:取消按值分派的重载前缀);三个子属性各用完整前缀:position 用 `list-style-position:`、type 用 `list-style-type:`、image 用 `list-style-image:`(`[url(…)]` / `$var` / `none` / 全局)。

### `list-marker-side:` → `marker-side`

TeaCSS 使用 `list-marker-side:` 前缀,避免与既有 `marker-*` 标记伪元素/位置 token 族混淆。

| 名称 | 结果 | 说明 |
|---|---|---|
| `list-marker-side:match-self` | `marker-side: match-self` | outside marker 跟随当前 list item 自己的 direction |
| `list-marker-side:match-parent` | `marker-side: match-parent` | outside marker 跟随父列表 direction,混合方向列表共用同一侧 gutter |
| `list-marker-side:[…]` / `$x` / 全局 | `marker-side: <值>` | 任意值/css-var/全局兜底 |

### `list-style-type:` → `list-style-type`

| 名称 | 结果 | 说明 |
|---|---|---|
| `list-style-type:disc` / `circle` / `square` / `decimal` / `lower-roman` / … | `list-style-type: <值>` | counter-style 关键字(全 17 个) |
| `list-style-type:zero` | `list-style-type: decimal-leading-zero` | `zero` 别名 |
| `list-style-type:[…]` / `$x` / `none` / 全局 | `list-style-type: <值>` | 任意值/css-var/none/全局兜底 |

### `content:` → `content`

| 名称 | 结果 | 说明 |
|---|---|---|
| `content:normal` / `none` / `open-quote` / `close-quote` / `no-open-quote` / `no-close-quote` | `content: <值>` | W3C 关键字 |
| `content:empty` | `content: ""` | `empty` → 空串 |
| `content:[attr(x)]` / `content:["·"]` | `content: attr(x)` / `"·"` | 任意值(字符串/image/counter/attr) |
| `content:$x` / 全局 | `content: var(--x)` / `<全局>` | css-var / 全局 |

### `quotes:` → `quotes`

> 决定 `content:open-quote` / `close-quote` 使用的引号字形。自定义引号对是带引号的字符串,`[…]` 无法发射引号,故须经 `$var` 传入;直接支持 `none` / `auto` / 全局。

| 名称 | 结果 | 说明 |
|---|---|---|
| `quotes:none` | `quotes: none` | open-quote/close-quote 不插入任何字形 |
| `quotes:auto` | `quotes: auto` | 按语言环境取默认引号 |
| `quotes:$q` | `quotes: var(--q)` | 自定义引号对(如 `"«" "»"`)经 `$var` 传入 |
| `quotes:inherit` 等 | `quotes: …` | 全局兜底 |

### `counter-increment:` → `counter-increment`

| 名称 | 结果 | 说明 |
|---|---|---|
| `counter-increment:[section]` | `counter-increment: section` | 裸计数器名经 `[…]` 透传 |
| `counter-increment:[section_2]` | `counter-increment: section 2` | name + int 组合(`_`→空格) |
| `counter-increment:none` | `counter-increment: none` | 字面关键字 |
| `counter-increment:[…]` / `$x` / 全局关键字 | `counter-increment: …` | 任意值 / css-var / 全局兜底 |

### `counter-reset:` → `counter-reset`

| 名称 | 结果 | 说明 |
|---|---|---|
| `counter-reset:[section]` | `counter-reset: section` | 裸计数器名经 `[…]` 透传 |
| `counter-reset:[section_0]` | `counter-reset: section 0` | name + int 组合(`_`→空格) |
| `counter-reset:none` | `counter-reset: none` | 字面关键字 |
| `counter-reset:[…]` / `$x` / 全局关键字 | `counter-reset: …` | 任意值 / css-var / 全局兜底 |

### `counter-set:` → `counter-set`

| 名称 | 结果 | 说明 |
|---|---|---|
| `counter-set:[section]` | `counter-set: section` | 裸计数器名经 `[…]` 透传 |
| `counter-set:[section_1]` | `counter-set: section 1` | name + int 组合(`_`→空格) |
| `counter-set:none` | `counter-set: none` | 字面关键字 |
| `counter-set:[…]` / `$x` / 全局关键字 | `counter-set: …` | 任意值 / css-var / 全局兜底 |

### `string-set:` → `string-set`

> 用于分页媒体(named strings):把当前元素的文字或 content-list 捕获到命名字符串,再由页眉/页脚引用。复杂 `<content-list>` 必须用 `[…]`;不接受裸 `string-set:heading`,避免把不完整语法误当有效规则。

| 名称 | 结果 | 说明 |
|---|---|---|
| `string-set:none` | `string-set: none` | 清除命名字符串捕获 |
| `string-set:[heading_content(text)]` | `string-set: heading content(text)` | 把元素文本捕获到 `heading` 命名字符串 |
| `string-set:[chapter_'_'counter(chapter)]` | `string-set: chapter ' 'counter(chapter)` | content-list 任意值;`_` → 空格 |
| `string-set:$strings` / 全局关键字 | `string-set: var(--strings)` / `inherit` | css-var / 全局兜底 |

### `bookmark-level:` / `bookmark-label:` / `bookmark-state:` → document bookmarks

> 这些 CSS Generated Content 属性用于生成文档/PDF 书签轮廓。TeaCSS 保持三个 longhand 前缀,方便教学和合并覆盖。

| 名称 | 结果 | 说明 |
|---|---|---|
| `bookmark-level:none` | `bookmark-level: none` | 不生成书签 |
| `bookmark-level:1` / `2` / `3` | `bookmark-level: <integer>` | 正整数 outline 层级;`0`/负数不生成 |
| `bookmark-level:$level` / 全局关键字 | `bookmark-level: var(--level)` / `inherit` | css-var / 全局兜底 |
| `bookmark-label:[content(text)]` | `bookmark-label: content(text)` | 使用元素文本作为书签标签 |
| `bookmark-label:[attr(title)]` | `bookmark-label: attr(title)` | 使用属性值作为书签标签 |
| `bookmark-label:$label` / 全局关键字 | `bookmark-label: var(--label)` / `initial` | css-var / 全局兜底 |
| `bookmark-state:open` / `closed` | `bookmark-state: open` / `closed` | 生成书签默认展开或折叠 |
| `bookmark-state:$state` / 全局关键字 | `bookmark-state: var(--state)` / `inherit` | css-var / 全局兜底 |

### `running:` → running

> GCPM running elements 用真实元素作为分页页眉/页脚来源。`running:` 属性只接受 `none`、custom-ident、`$var`、`[…]` 或全局关键字;`running:running(header)` 是 `position:running(header)` 旧式写法,不会由本前缀生成。

| 名称 | 结果 | 说明 |
|---|---|---|
| `running:none` | `running: none` | 不捕获为 running element |
| `running:chapter` / `running:--folio` | `running: chapter` / `--folio` | custom-ident 来源名 |
| `running:$name` / 全局关键字 | `running: var(--name)` / `inherit` | css-var / 全局兜底 |

### `footnote-display:` / `footnote-policy:` → footnotes

> GCPM footnote 属性用于分页/出版排版。`footnote-display:` 决定脚注区布局方式;`footnote-policy:` 决定脚注引用与脚注内容跨页时要保留在一起的程度。

| 名称 | 结果 | 说明 |
|---|---|---|
| `footnote-display:block` | `footnote-display: block` | 每条脚注单独成块 |
| `footnote-display:inline` | `footnote-display: inline` | 短脚注可同行排布 |
| `footnote-display:compact` | `footnote-display: compact` | 可行时 inline,否则 block |
| `footnote-display:$display` / 全局关键字 | `footnote-display: var(--display)` / `inherit` | css-var / 全局兜底 |
| `footnote-policy:auto` | `footnote-policy: auto` | 由 formatter 决定保留策略 |
| `footnote-policy:line` | `footnote-policy: line` | 至少让脚注第一行跟随引用 |
| `footnote-policy:block` | `footnote-policy: block` | 尽量让整块脚注跟随引用 |
| `footnote-policy:$policy` / 全局关键字 | `footnote-policy: var(--policy)` / `inherit` | css-var / 全局兜底 |

---

## Backgrounds

### `bg-color:` → `background-color`

| 名称 | 结果 | 说明 |
|---|---|---|
| `bg-color:red-800` / `red` / `#abc` / `current` | `background-color: <色>` | 整套颜色语法(调色板/命名/hex/`current`) |
| `bg-color:[oklch(…)]` / `$x` / 全局关键字 | `background-color: <值>` | 任意值 / `$var` / 全局 |

共用颜色语法,详见 ## Colors。

### `bg-position:` → `background-position`

| 名称 | 结果 | 说明 |
|---|---|---|
| `bg-position:center` / `top-left` / `bottom-right` | `background-position: center` / `top left` … | 关键字(placementMap,`top-left`→`top left`)|
| `bg-position:50%` / `10px` | `background-position: 50%` / `10px` | `<length-percentage>` |
| `bg-position:[center_top]` / `$x` / 全局关键字 | `background-position: <值>` | 任意值(下划线→空格)/ `$var` / 全局 |

### `bg-position-x:` / `bg-position-y:` → `background-position-x` / `background-position-y`

| 名称 | 结果 | 说明 |
|---|---|---|
| `bg-position-x:left` / `center` / `right` | `background-position-x: <值>` | 物理水平轴背景位置 |
| `bg-position-y:top` / `center` / `bottom` | `background-position-y: <值>` | 物理垂直轴背景位置 |
| `bg-position-x:[left_2rem]` / `bg-position-y:[top_10%]` | `background-position-*: …` | 带偏移的任意值 |
| `bg-position-x:$x` / `bg-position-y:$y` / 全局关键字 | `background-position-*: …` | css-var / 全局兜底 |

> 无 `bg:` 缩写、也不做 `background` 简写(v00.01:取消按值分派的重载前缀)。背景色用 `bg-color:`、位置用 `bg-position:`,其余 `bg-origin:`/`bg-repeat:`/`bg-clip:`/`bg-image:`/`bg-attachment:`/`bg-blend-mode:`/`bg-size:`。

### `bg-origin:` → `background-origin`

| 名称 | 结果 | 说明 |
|---|---|---|
| `bg-origin:border-box` / `padding-box` / `content-box` | `background-origin: <值>` | W3C 三值 |
| `bg-origin:border` / `padding` / `content` | `background-origin: border-box` … | 缩写(boxMap) |
| `bg-origin:[…]` / `$x` / `inherit` | `background-origin: <值>` | 任意值 / `$var` / 全局兜底 |

### `bg-repeat:` → `background-repeat`

| 名称 | 结果 | 说明 |
|---|---|---|
| `bg-repeat:repeat` / `repeat-x` / `repeat-y` / `no-repeat` / `space` / `round` | `background-repeat: <值>` | W3C 枚举 |
| `bg-repeat:both` / `x` / `y` / `none` | `background-repeat: repeat` / `repeat-x` / `repeat-y` / `no-repeat` | 缩写(repeatMap) |
| `bg-repeat:[…]` / `$x` / `inherit` | `background-repeat: <值>` | 双值等任意值 / `$var` / 全局兜底 |

### `bg-clip:` → `background-clip`

| 名称 | 结果 | 说明 |
|---|---|---|
| `bg-clip:border-box` / `padding-box` / `content-box` / `text` | `background-clip: <值>` | W3C 枚举(含 `text`) |
| `bg-clip:border` / `padding` / `content` | `background-clip: border-box` … | 缩写(boxMap) |
| `bg-clip:[…]` / `$x` / `inherit` | `background-clip: <值>` | 任意值 / `$var` / 全局兜底 |

### `bg-image:` → `background-image`

| 名称 | 结果 | 说明 |
|---|---|---|
| `bg-image:none` | `background-image: none` | 唯一静态关键字 |
| `bg-image:[url(x.png)]` / `[linear-gradient(…)]` | `background-image: <值>` | 图像(url/渐变/image-set)用任意值 `[…]` |
| `bg-image:$x` / `inherit` | `background-image: <值>` | `$var` / 全局兜底 |

### `bg-attachment:` → `background-attachment`

| 名称 | 结果 | 说明 |
|---|---|---|
| `bg-attachment:fixed` / `local` / `scroll` | `background-attachment: <值>` | W3C 三值 |
| `bg-attachment:[…]` / `$x` / `inherit` | `background-attachment: <值>` | 任意值 / `$var` / 全局兜底 |

### `bg-size:` → `background-size`

| 名称 | 结果 | 说明 |
|---|---|---|
| `bg-size:cover` / `contain` / `auto` | `background-size: <值>` | W3C 关键字 |
| `bg-size:full` | `background-size: 100%` | 别名 `full`→`100%` |
| `bg-size:50%` / `[200px_auto]` / `$x` / `inherit` | `background-size: <值>` | `<length-percentage>`(裸数字→`rem`)/ 任意值(下划线→空格)/ `$var` / 全局兜底 |

### `bg-linear` / `bg-radial` / `bg-conic` — 渐变引擎(+ 方向 `bg-linear-to:` / 位置 `bg-radial-at:` `bg-conic-at:`)→ `background-image: <type>-gradient(…)`(可叠加分量变量)

引擎把渐变首段拆成多个独立分量变量,工具类各写各的变量、互相叠加而非覆盖:几何角度/方向 → `--T-bg-gradient-position`,radial 形状 → `--T-bg-gradient-shape`,radial 尺寸 → `--T-bg-gradient-size`,`-at:` 位置 → `--T-bg-gradient-at`,插值 → `--T-bg-gradient-interp`(默认 `in oklab`)。

| 名称 | 结果 | 说明 |
|---|---|---|
| `bg-linear:45` / `bg-linear:-45` / `bg-linear:[0.5turn]` | `--T-bg-gradient-position: 45deg`;`background-image: linear-gradient(var(--T-bg-gradient-stops))` | 裸数 → `deg`,带单位/`[]` 逐字;支持负角度 |
| `bg-linear-to:top-right` / `bg-linear-to:left-top` | `--T-bg-gradient-position: to top right`;`background-image: linear-gradient(…)` | 纯方向写独立 `to <side>` 变量,可与角度分量并存;未知裸词不产出 |
| `bg-radial:circle` / `bg-radial:closest-side` / `bg-radial-at:center` / `bg-radial-at:left-10px-top-20px` | `--T-bg-gradient-shape: circle` / `--T-bg-gradient-size: closest-side` / `--T-bg-gradient-at: at center` | shape、size、position 各落不同分量变量;position 支持明确方向/偏移 grammar;`bg-radial` 裸词条即 `radial-gradient(…)` |
| `bg-conic:90` / `bg-conic-at:center` | `--T-bg-gradient-position: from 90deg` / `--T-bg-gradient-at: at center` | conic 角度前缀 `from`;位置用 `-at:` |
| `bg-linear:oklch` / `bg-linear:longer` / `bg-linear:45/oklch-longer` | `--T-bg-gradient-interp: in oklch` / `in oklch longer hue` | 已知 CSS color interpolation token 才作为插值;`/<interp>` 是几何→插值分隔;`srgb-linear`/`display-p3` 连字符保留,`[in_oklch_longer_hue]` 任意值 |

### `bg-from:` / `bg-via:` / `bg-to:` — 渐变色标(+ 位置 `bg-from-position:` / `bg-via-position:` / `bg-to-position:`)→ 色标分量变量

色标按 from/via/to 写入 `--T-bg-gradient-from/via/to`(`@property` 类型化 `<color>`)与对应 `-position`,组装进 `--T-bg-gradient-stops` 链;用到 `via` 时切换到三段的 `--T-bg-gradient-via-stops` 链。

| 名称 | 结果 | 说明 |
|---|---|---|
| `bg-from:red-800` | `--T-bg-gradient-from: var(--color-red-800)`;装配 `--T-bg-gradient-stops` 链 | 色标;复用全套颜色语法 |
| `bg-via:blue-400/50` | `--T-bg-gradient-via: color-mix(in oklab, …)`;`--T-bg-gradient-stops: var(--T-bg-gradient-via-stops)` | `via` 触发三段链;`/NN` 透明度 |
| `bg-to:transparent` / `bg-to:current` | `--T-bg-gradient-to: transparent` / `currentColor` | 终点色标 |
| `bg-from:50%` | `--T-bg-gradient-from-position: 50%` | 裸百分比 → 该段位置,而非颜色 |
| `bg-from-position:[10px]` / `bg-via-position:$x` | `--T-bg-gradient-from-position: 10px` | 显式位置词条;`percent`/`[]`/`$var` |

---

## Borders

### `border` / `border-width:`(+ 方向)→ `border-width`(+ 默认线型)

裸 `border`、方向式与 `border-width:` 都同时补一条 `border-style: var(--T-border-style, solid)`,故"只写宽度也可见 solid",并与单写的 `border-style:` 组合(详见 §一 默认线型机制)。

| 名称 | 结果 | 说明 |
|---|---|---|
| `border` / `border-x` / `border-t` | `border-width: 1px; border-style: var(--T-border-style, solid)`(方向式同结构) | 裸 = 四边 1px,方向式 = 该向 1px;无 `b` 简写 |
| `border-width:2` / `border-t-width:[3px]` / `$x` | `border*-width: <值>; border*-style: var(--T-border-style, solid)` | 全名 + 方向;spacing / 裸数字→px / 任意值 / `$var` / 全局 |

方向后缀同 spacing(`x/y/t/r/b/l/s/e/bs/be`)。`border:` 单值(`border:2` `border:solid` `border:red` …)不再分派,须用对应 longhand。

### `border-color:`(+ 方向)→ `border-color`

| 名称 | 结果 | 说明 |
|---|---|---|
| `border-color:red-800` / `border-t-color:blue-800` / `#abc` / `current` / `[#abc]` / `$x` | `border*-color: <值>` | 全名 + 方向,整套颜色语法 |

共用颜色语法,详见 ## Colors。

### `border-style:`(+ 方向)→ `border-style`

`border-style:` 同时写共享变量 `--T-border-style` 与具体 `border*-style`,故它就是所有"只写宽度"边的默认线型(影响同元素所有边)。

| 名称 | 结果 | 说明 |
|---|---|---|
| `border-style:solid` / `dashed` / `dotted` / `double` / `none` / `[…]` / `$x` / `inherit` | `--T-border-style: <值>; border-style: <值>` | 枚举 + 任意值/`$var`/全局 |
| `border-t-style:dashed` / `border-x-style:$x` | `--T-border-style: <值>; border-top-style` / `border-inline-style: <值>` | 方向式:写共享变量 + 该向具体线型 |

### `border` / `border-<dir>:` 简写逃生口 → `border` / `border-<dir>`

| 名称 | 结果 | 说明 |
|---|---|---|
| `border:[1px_solid_red]` / `$x` / `inherit` | `border: <值>` | 整段简写只收任意值 `[…]` / `$var` / 全局 |
| `border-t:[2px_solid_red]` / `border-x:$x` | `border-top` / `border-inline: <值>` | 方向式整段简写同理 |

### `border-radius:` / `rounded:` → `border-radius`

| 名称 | 结果 | 说明 |
|---|---|---|
| `rounded` | `border-radius: var(--radius-DEFAULT)`(无则 `0.25rem`) | 短前缀为 `rounded:`(无 `rd` 简写) |
| `rounded:3x` | `border-radius: var(--radius-3x)` | 消费 `theme.radius` |
| `rounded:full` / `none` | `calc(infinity * 1px)` / `0px` | 特例 |
| `rounded-t:2x` / `rounded-tl:1x` | 角后缀 `border*-radius` | `t`→上两角、`tl`→左上角(cornerMap) |
| `rounded:[10px]` / `1/2` / `$x` | `border-radius: <值>` | 任意值 / 分数 / `$var` / 全局兜底 |
| `border-top-radius:2x` / `border-block-start-radius:2x` | `border-top-radius: var(--radius-2x)` / `border-block-start-radius: var(--radius-2x)` | CSS Borders 4 侧边 radius 简写;直接写真实 CSS property,不改变 `rounded-*` 的角 longhand 行为 |
| `border-top-radius:[10px_20px]` | `border-top-radius: 10px 20px` | W3C 两角值语义:按该侧边的两个 corner 分配,区别于 `rounded-t:[10px_20px]` 把同一个 radius 值写给两个角 |
| `border-block-start-radius:[10px_20px/30px_40px]` / `$edgeRadius` / `inherit` | `border-block-start-radius: <值>` | 支持 slash 水平/垂直 radius 语法、任意值、`$var` 和全局关键字 |

### `corner-shape:` / `corner:` / `border-shape:` → CSS Borders 4 corner shaping

| 名称 | 结果 | 说明 |
|---|---|---|
| `corner-shape:bevel` / `corner-top-shape:[scoop_notch]` | `corner-shape: bevel` / `corner-top-shape: scoop notch` | 直接输出 CSS Borders 4 corner-shape property;值集为 `round`/`scoop`/`bevel`/`notch`/`square`/`squircle`、`superellipse()`、任意多值、`$var` 和全局关键字 |
| `corner-top-left-shape:superellipse(2)` / `corner-start-start-shape:$x` | `corner-top-left-shape: superellipse(2)` / `corner-start-start-shape: var(--x)` | 单角 physical/logical longhand;`corner-shape:none` 不输出,因为 W3C shape 值没有 `none` |
| `corner:2x` / `corner:none` / `corner:bevel` | `corner: var(--radius-2x)` / `corner: 0px` / `corner: bevel` | `corner*` 是 radius+shape 简写;单值可走 theme radius、`none`/`full`、shape 关键字、`superellipse()`、`$var` 或全局关键字 |
| `corner:[10px_bevel]` / `corner-top:[10px_20px_scoop_notch]` | `corner: 10px bevel` / `corner-top: 10px 20px scoop notch` | 需要空格的真实 CSS shorthand 使用 `[…]`;侧边和单角前缀都保留 W3C 原 property 名 |
| `border-shape:none` / `[circle(50%)]` / `[circle(50%)_padding-box,_inset(10%)_content-box]` | `border-shape: <值>` | `border-shape` 改变整条 border path;非 `none` 时规范绘制会忽略 `border-radius`/`corner-shape` |

### `outline` / `outline:` → `outline`(简写)

| 名称 | 结果 | 说明 |
|---|---|---|
| `outline` | `outline-width: 1px; outline-style: var(--T-outline-style, solid)` | 裸关键字 → 默认 1px 可见描边;线型走 `--T-outline-style` 默认变量(默认 `solid`) |
| `outline:[2px_solid_red]` / `$x` / `inherit` | `outline: <值>` | 简写只收任意值 `[…]` / `$var` / 全局;`outline:2` `outline:solid` `outline:red` 等单值不分派(返回空),须用对应 longhand |

### `outline-width:` → `outline-width`

| 名称 | 结果 | 说明 |
|---|---|---|
| `outline-width:2` / `thin` / `medium` / `thick` / `[3px]` / `$x` / `inherit` | `outline-width: <值>; outline-style: var(--T-outline-style, solid)` | 关键字 + 裸数字→px + 任意值/`$var`/全局;同时补默认线型保证可见 |

### `outline-style:` → `outline-style`

| 名称 | 结果 | 说明 |
|---|---|---|
| `outline-style:solid` / `dashed` / `dotted` / `double` / `auto` / `[…]` / `$var` | `--T-outline-style: <值>; outline-style: <值>` | W3C 枚举(含 `auto`,无 `hidden`)+ 任意值/`$var`/全局;同时写 `--T-outline-style` 供 `outline` / `outline-width:` 复用 |

### `outline-color:` → `outline-color`

| 名称 | 结果 | 说明 |
|---|---|---|
| `outline-color:red-800` / `#abc` / `auto` / `invert` | `outline-color: <值>` | 整套颜色语法 + `auto`/`invert` |

### `outline-offset:` → `outline-offset`

| 名称 | 结果 | 说明 |
|---|---|---|
| `outline-offset:2` / `[2px]` / `$x` | `outline-offset: <值>` | 裸数字→px + 任意值/`$var`/全局 |

颜色共用颜色语法,详见 ## Colors。

### `divide-x` / `divide-y` / `divide-x-width:` → `divide-width`

| 名称 | 结果 | 说明 |
|---|---|---|
| `divide-x` / `divide-y` | `> :not(:last-child)` 轴内边 `border-*-width: 1px` | 裸 = 子元素之间 1px |
| `divide-x-width:2` / `[3px]` / `$x` / `inherit` | 轴边 `border-left/right-width`(`y` → top/bottom) | px / 任意值 / `$var` / 全局(`0`→`0px`) |

`divide-x:` 单值不再分派(v00.01),宽度走 `divide-x-width:`,颜色 / 线型走 `divide-color:` / `divide-style:`。

### `divide-style:` → `divide-style`

| 名称 | 结果 | 说明 |
|---|---|---|
| `divide-style:dashed` / `dotted` / `double` | 子元素 `> :not(:last-child)` `border-style: <值>`(全边) | 风格枚举(仅接受 `borderStyleValues` 内值) |

### `divide-color:` → `divide-color`

| 名称 | 结果 | 说明 |
|---|---|---|
| `divide-color:red-800` / `current` / `[#abc]` / `$x` | 子元素 `> :not(:last-child)` `border-color: <色>`(全边) | 全边着色 |

共用颜色语法,详见 ## Colors。

### `border-repeat:` → `border-image-repeat`

> v00.03:前缀由 `border-image-repeat` 改为 `border-repeat`,对齐 `bg-repeat`/`mask-repeat` 的 `-repeat` 工具族(属性仍是 `border-image-repeat`)。

| 名称 | 结果 | 说明 |
|---|---|---|
| `border-repeat:stretch` / `repeat` / `round` / `space` | `border-image-repeat: <值>` | W3C 单值枚举(含全局走静态规则) |
| `border-repeat:[stretch_round]` / `$x` / `inherit` | `border-image-repeat: <值>` | 双值组合走任意值(下划线→空格)/ `$var` / 全局兜底 |

### `border-image-source:` → `border-image-source`

| 名称 | 结果 | 说明 |
|---|---|---|
| `border-image-source:none` | `border-image-source: none` | 关闭边框图,回退到 border-style |
| `border-image-source:[url(star.png)]` | `border-image-source: url(star.png)` | 任意值:图片 URL |
| `border-image-source:[linear-gradient(red,blue)]` | `border-image-source: linear-gradient(red,blue)` | 任意值:渐变作边框图 |
| `border-image-source:[…]` / `$x` / 全局关键字 | `border-image-source: …` | 任意值 / css-var / 全局兜底 |

### `border-image-slice:` → `border-image-slice`

| 名称 | 结果 | 说明 |
|---|---|---|
| `border-image-slice:30` | `border-image-slice: 30` | 数字切片偏移 |
| `border-image-slice:[30_fill]` | `border-image-slice: 30 fill` | 任意值:含 `fill` 关键字(`_`→空格) |
| `border-image-slice:[…]` / `$x` / 全局关键字 | `border-image-slice: …` | 任意值 / css-var / 全局兜底 |

### `border-image-width:` → `border-image-width`

| 名称 | 结果 | 说明 |
|---|---|---|
| `border-image-width:3` | `border-image-width: 3` | 数字宽度倍数 |
| `border-image-width:[10px]` | `border-image-width: 10px` | 任意值:带单位长度 |
| `border-image-width:[…]` / `$x` / 全局关键字 | `border-image-width: …` | 任意值 / css-var / 全局兜底 |

### `border-image-outset:` → `border-image-outset`

| 名称 | 结果 | 说明 |
|---|---|---|
| `border-image-outset:2` | `border-image-outset: 2` | 数字外延量 |
| `border-image-outset:[7px]` | `border-image-outset: 7px` | 任意值:带单位长度 |
| `border-image-outset:[…]` / `$x` / 全局关键字 | `border-image-outset: …` | 任意值 / css-var / 全局兜底 |

### `border-linear` / `border-radial` / `border-conic` — 渐变边框引擎(+ 色标 `border-from:` / `border-via:` / `border-to:`)→ `border-image-source`(可叠加分量变量)

与背景渐变引擎同构,但产出到 `border-image-source`(+ `border-image-slice: 1`),并用**独立的** `--T-border-gradient-*` 分量变量(与 `--T-bg-gradient-*` 分开,故同一元素背景渐变和边框渐变可共存)。几何类产出图像;`border-from:`/`-via:`/`-to:` 各写自己的色标变量。**渐变边框需要边框宽度**:配 `border` / `border-width:<n>`。

| 名称 | 结果 | 说明 |
|---|---|---|
| `border-width:4 border-linear border-from:red-500 border-to:blue-500` | `border-image-source: linear-gradient(…); border-image-slice: 1`(+ 宽度来自 `border-width:4`) | 最小可见组合:宽度 + 类型 + 起止色标 |
| `border-linear:45` / `border-linear:-45` / `border-linear:[0.5turn]` | `--T-border-gradient-position: 45deg`;`border-image-source: linear-gradient(var(--T-border-gradient-stops))` | 数字 → `deg`;支持负角度;方向用 `border-linear-to:right` |
| `border-radial:circle` / `border-radial-at:center` / `border-radial-at:left-10px-top-20px` | `--T-border-gradient-shape: circle` / `--T-border-gradient-at: at center` | shape/size/position 各落分量变量;position 支持明确方向/偏移 grammar |
| `border-conic:90` / `border-conic-at:center` | `--T-border-gradient-position: from 90deg` / `--T-border-gradient-at: at center` | conic 角度前缀 `from` |
| `border-from:red-500` / `border-via:blue-400/50` / `border-to:transparent` | `--T-border-gradient-from/via/to: …`;装配 stops 链 | 复用全套颜色语法(`/NN` 透明度);`via` 触发三段链 |
| `border-from:50%` / `border-to-position:75%` | `--T-border-gradient-from-position: 50%` / `--T-border-gradient-to-position: 75%` | 裸百分比 → 该段位置;显式位置词条 |
| `border-linear:oklch` / `border-linear:45/longer` | `--T-border-gradient-interp: in oklch` / `in oklch longer hue` | 已知 CSS color interpolation token 才作为插值;`/<interp>` 是几何→插值分隔 |

---

## Shadows

### `box-shadow:` → `box-shadow`(无 `shadow:` 缩写,值前缀)

`shadow:` 缩写已删除(v00.01,一前缀一属性):值走 `box-shadow:`,颜色走 `shadow-color:`。值前缀只收阴影值,不再当颜色。

| 名称 | 结果 | 说明 |
|---|---|---|
| `box-shadow:1x` | `--T-shadow: var(--shadow-1x); box-shadow: <composed>` | 主题 `theme.shadow` 键 → 引用其 `--shadow-*` 变量,写入独立层变量 `--T-shadow` |
| `box-shadow:1x/50` | `--T-shadow: …; --T-shadow-color: …#000 50%…` | `<key>/NN`:主题尺寸 + 把默认黑色阴影调暗到 NN% |
| `box-shadow:[0_2px_4px_#0003]` / `$x` | `--T-shadow: <值>; box-shadow: <composed>` | 任意值 / `$var` |
| `box-shadow:none` | `--T-shadow: none; box-shadow: <composed>` | 清除本层 |
| `box-shadow:red-800` | (空) | 裸颜色不再分派 → 用 `shadow-color:` |

层变量组合:`box-shadow` 始终写成 `var(--T-inset-shadow,…), var(--T-inset-ring-shadow,…), var(--T-ring-shadow,…), var(--T-shadow,…)`,inset-shadow / ring / inset-ring 各写自己的层变量,因此可叠加而非互相覆盖;色变量以 `@property`(`inherits:false`)注册,父级阴影色不渗入子级。

### `box-shadow-*:` → CSS Borders 4 `box-shadow` longhands

这些前缀写真实 CSS longhand,不碰 TeaCSS 的组合层变量。`box-shadow-color:` 与 `shadow-color:` 名字接近但语义不同:前者输出 `box-shadow-color`,后者输出 `--T-shadow-color`。

| 名称 | 结果 | 说明 |
|---|---|---|
| `box-shadow-color:red-800` / `current` / `[red,_blue]` / `$shadowColors` | `box-shadow-color: <color>#` | CSS Borders 4 颜色 longhand;逗号列表用任意值表达 |
| `box-shadow-offset:none` / `2` / `-2` / `[2px_4px,_0_1px]` / `$shadowOffset` | `box-shadow-offset: <none-or-length-list>` | `none` 禁用对应层;裸数字→px;单长度同时设置水平/垂直 offset |
| `box-shadow-blur:4` / `[4px,_8px]` / `$shadowBlur` | `box-shadow-blur: <length-list>` | 裸数字→px;负的裸 blur 不输出,因为 CSS 规定负 blur 无效 |
| `box-shadow-spread:4` / `-2` / `[2px,_-1px]` / `$shadowSpread` | `box-shadow-spread: <length-list>` | 正值扩张阴影形状,负值收缩 |
| `box-shadow-position:outset` / `inset` / `[outset,_inset]` / `$shadowPosition` | `box-shadow-position: <outset-inset-list>` | `outset` 外阴影,`inset` 内阴影;逗号列表逐层对应 |

### `shadow-color:` → 阴影色(`--T-shadow-color`)

| 名称 | 结果 | 说明 |
|---|---|---|
| `shadow-color:red-800` / `current` / `$x` / `red-800/50` | `--T-shadow-color: <色>` | 主题阴影层引用此色变量;`/NN` 透明度 |

### `inset-shadow:` → `box-shadow`(inset 层) / `inset-shadow-color:`

| 名称 | 结果 | 说明 |
|---|---|---|
| `inset-shadow:sm` | `--T-inset-shadow: var(--inset-shadow-sm); box-shadow: <composed>` | 主题 `theme['inset-shadow']` 键 → 写 `--T-inset-shadow` 层 |
| `inset-shadow:1x/20` | `--T-inset-shadow: …; --T-inset-shadow-color: …#000 20%…` | `<key>/NN` 调暗 |
| `inset-shadow:[inset_0_2px_4px_#0003]` / `$x` | `--T-inset-shadow: <值>; …` | 任意值 / `$var` |
| `inset-shadow:none` | `--T-inset-shadow: none; …` | 清除本层 |
| `inset-shadow:red-800` | (空) | 裸颜色不再分派 → 用 `inset-shadow-color:` |
| `inset-shadow-color:red-800` / `current` / `$x` / `red-800/50` | `--T-inset-shadow-color: <色>` | 独立 inset 阴影色(v00.01 新增) |

### `text-shadow:` → `text-shadow` / `text-shadow-color:`

| 名称 | 结果 | 说明 |
|---|---|---|
| `text-shadow:sm` | `text-shadow: var(--text-shadow-sm)` | 主题 `theme['text-shadow']` 键;`text-shadow` 是独立属性,不进 box-shadow 组合链 |
| `text-shadow:2x/30` | `text-shadow: …; --T-text-shadow-color: …#000 30%…` | `<key>/NN` 调暗 |
| `text-shadow:[0_1px_2px_#0006]` / `$x` | `text-shadow: <值>` | 任意值,直接写属性 |
| `text-shadow:inherit` | `text-shadow: inherit` | 全局关键字直接落在属性上 |
| `text-shadow:red-800` | (空) | 裸颜色不再分派 → 用 `text-shadow-color:` |
| `text-shadow-color:red-800` / `current` / `$x` / `red-800/50` | `--T-text-shadow-color: <色>` | 独立文字阴影色(v00.01 新增) |

### `ring` / `ring-width:` → `box-shadow`(ring 层)

裸 `ring` / `inset-ring`(1px 默认环)保留;宽度走 `ring-width:` / `inset-ring-width:`,`ring:` / `inset-ring:` 冒号形已删除(v00.01)。

| 名称 | 结果 | 说明 |
|---|---|---|
| `ring` | `--T-ring-shadow: …0 0 0 calc(1px + var(--T-ring-offset-width,0px)) var(--T-ring-color,currentColor); box-shadow: <composed>` | 裸 `ring` 默认 1px 外环,坐落在可选 offset 间隙之外 |
| `ring-width:2` / `[3px]` / `$w` | `--T-ring-shadow: …<宽度>…; box-shadow: <composed>` | 宽度:裸数字→px / 任意值 / 变量 |
| `ring-offset:2` | `--T-ring-offset-width: 2px` | offset 间隙宽度(`@property` 默认 0) |
| `inset-ring` / `inset-ring-width:2` | `--T-inset-ring-shadow: inset 0 0 0 <宽度> var(--T-inset-ring-color,currentColor); …` | 纯 inset 环,无 offset,自带 `--T-inset-ring-color` |

ring / inset-ring 各写一个层变量进同一条 box-shadow 组合链,与 box-shadow / inset-shadow 叠加。

### `ring-color:` → `box-shadow`(ring 颜色)

| 名称 | 结果 | 说明 |
|---|---|---|
| `ring-color:blue-800` | `--T-ring-color: var(--color-blue-800)` | 写环色变量;`inset-ring-color:` / `ring-offset-color:` / `shadow-color:` 平行 |
| `ring-color:current` | `--T-ring-color: currentColor` | `current` 简写 |
| `ring-color:blue-800/50` | `--T-ring-color: color-mix(in oklab, …)` | `/NN` 透明度 |

颜色属性,共用颜色语法,详见 ## Colors。

---

## Filters

### `blur:` / `backdrop-blur:` / `filter-blur:` → `filter` / `backdrop-filter`

| 名称 | 结果 | 说明 |
|---|---|---|
| `blur:md` | `--T-blur: blur(var(--blur-md)); filter: <composed>` | 主题 `theme.blur` 键;写子滤镜变量 `--T-blur`,合成 `filter` 重读全部子滤镜 |
| `blur:[2px]` / `blur:$x` | `--T-blur: blur(2px); filter: <composed>` | 任意值/变量,经 `h.bracket.cssvar.px` |
| `blur` | `--T-blur: blur(); filter: <composed>` | 裸前缀走默认(`blur` 无参) |
| `backdrop-blur:md` | `--T-backdrop-blur: blur(var(--blur-md)); backdrop-filter: <composed>` | `backdrop-` 前缀写入背景滤镜链(同时含 `-webkit-backdrop-filter`) |
| `blur:none` | `--T-blur: blur(0); filter: <composed>` | `none` 归零 |

子滤镜组合:`filter` 写成 `var(--T-blur,) var(--T-brightness,) …`(空兜底丢弃未设槽),每个子滤镜各写 `--T-<name>`,因此可叠加;`backdrop-*` 是平行的独立链。

### `drop-shadow:` / `filter-drop-shadow:` → `filter`(drop-shadow 子滤镜)

| 名称 | 结果 | 说明 |
|---|---|---|
| `drop-shadow:md` | `--T-drop-shadow: var(--drop-shadow-md); filter: <composed>` | 主题 `theme.dropShadow` 键 → 引用 preflight 发出的 `--drop-shadow-*`(已是拼接的 drop-shadow() 层) |
| `drop-shadow:[0_1px_2px_#0006]` | `--T-drop-shadow: drop-shadow(0 1px 2px #0006); …` | 任意值包进 `drop-shadow()` |
| `drop-shadow:none` | `--T-drop-shadow: ; …` | 清除本子滤镜 |
| `drop-shadow` | （无输出) | 裸前缀无 DEFAULT,不产出(同 box-shadow) |

drop-shadow 仅在 `filter`(无 backdrop 对应),写入与 blur 等共用的同一条 filter 组合链。

### `brightness:` / `backdrop-brightness:` … → `filter` / `backdrop-filter`(百分比类子滤镜)

| 名称 | 结果 | 说明 |
|---|---|---|
| `brightness:125` | `--T-brightness: brightness(125%); filter: <composed>` | 百分比子滤镜(`h.bracket.cssvar.percent`);`contrast` / `saturate` 同形 |
| `brightness:[1.5]` / `brightness:$x` | `--T-brightness: brightness(1.5); …` | 任意值/变量 |
| `backdrop-brightness:125` | `--T-backdrop-brightness: brightness(125%); backdrop-filter: <composed>` | `backdrop-` 写背景滤镜链 |

### `grayscale:` / `invert:` / `sepia:` … → `filter` / `backdrop-filter`(0–100 类子滤镜)

| 名称 | 结果 | 说明 |
|---|---|---|
| `grayscale` | `--T-grayscale: grayscale(100%); filter: <composed>` | 裸前缀默认 100%;`invert` / `sepia` 同形 |
| `grayscale:50` | `--T-grayscale: grayscale(50%); …` | 百分比限定 ≤100% |
| `grayscale:[0.5]` / `grayscale:$x` | `--T-grayscale: grayscale(0.5); …` | 任意值/变量优先 |
| `backdrop-opacity:80` | `--T-backdrop-opacity: opacity(80%); backdrop-filter: <composed>` | `backdrop-opacity` 仅背景滤镜侧 |

### `hue-rotate:` / `backdrop-hue-rotate:` → `filter` / `backdrop-filter`

| 名称 | 结果 | 说明 |
|---|---|---|
| `hue-rotate:90` | `--T-hue-rotate: hue-rotate(90deg); filter: <composed>` | 角度子滤镜(`h.bracket.cssvar.degree`,裸数补 `deg`) |
| `hue-rotate:[0.5turn]` / `hue-rotate:$x` | `--T-hue-rotate: hue-rotate(0.5turn); …` | 任意值/变量 |
| `backdrop-hue-rotate:90` | `--T-backdrop-hue-rotate: hue-rotate(90deg); backdrop-filter: <composed>` | 背景滤镜链 |

### `filter:` / `backdrop-filter:` → `filter` / `backdrop-filter`(合成属性)

| 名称 | 结果 | 说明 |
|---|---|---|
| `filter` | `filter: var(--T-blur,) var(--T-brightness,) …` | 裸前缀重建合成链(读取全部子滤镜变量) |
| `filter:none` | `filter: none` | 静态枚举 `none` + 全局关键字 |
| `filter:[blur(2px)_invert()]` | `filter: blur(2px) invert()` | 任意完整 filter 值,绕过子滤镜变量 |
| `backdrop-filter:[blur(4px)]` | `-webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px)` | 任意值,带 `-webkit-` 前缀对 |

### SVG filter effects presentation attributes

| 名称 | 结果 | 说明 |
|---|---|---|
| `color-interpolation-filters:auto` | `color-interpolation-filters: auto` | W3C `auto | sRGB | linearRGB`;控制 SVG filter primitive 的颜色运算空间 |
| `color-interpolation-filters:$space` / `color-interpolation-filters:[linearRGB]` | `color-interpolation-filters: var(--space)` / `linearRGB` | 变量、任意值和全局关键字走动态分支;未知裸词不产出 |
| `flood-color:sky-500` | `flood-color: var(--color-sky-500)` | `feFlood` / `feDropShadow` 的 flood 颜色;沿用标准颜色语法 |
| `flood-color:sky-500/40` | `flood-color: color-mix(in oklab, var(--color-sky-500) 40%, transparent)` | 颜色后缀 `/NN` 透明度混合 |
| `flood-opacity:50` / `flood-opacity:0.5` | `flood-opacity: 50%` / `0.5` | `<alpha-value>`;裸整数按百分比,小数原样输出 |
| `lighting-color:amber-300` | `lighting-color: var(--color-amber-300)` | `feDiffuseLighting` / `feSpecularLighting` 的光源颜色;沿用标准颜色语法 |

---

## Compositing

### `isolation:` → `isolation`

| 名称 | 结果 | 说明 |
|---|---|---|
| `isolation:auto` / `isolate` | `isolation: <值>` | + 全局关键字 |
| `isolation:isolate` | `isolation: isolate` | `isolation:` 是简写 |

### `mix-blend-mode:` → `mix-blend-mode`

| 名称 | 结果 | 说明 |
|---|---|---|
| `mix-blend-mode:multiply` / `screen` / `overlay` / `difference` … | `mix-blend-mode: <值>` | W3C 全量混合模式枚举(含 `plus-darker` / `plus-lighter`),属性名直接可预测 |
| `mix-blend-mode:[var(--m)]` | `mix-blend-mode: var(--m)` | 任意值 / 全局关键字兜底 |
| `mix-blend-mode:$x` | `mix-blend-mode: var(--x)` | css-var 简写 |

### `bg-blend-mode:` → `background-blend-mode`

| 名称 | 结果 | 说明 |
|---|---|---|
| `bg-blend-mode:multiply` / `screen` / `overlay` / `hue` … | `background-blend-mode: <值>` | W3C `<blend-mode>` 全 16 种(normal/multiply/screen/overlay/darken/lighten/color-dodge/color-burn/hard-light/soft-light/difference/exclusion/hue/saturation/color/luminosity) |
| `bg-blend-mode:[…]` / `$x` / `inherit` | `background-blend-mode: <值>` | 多值等任意值 / `$var` / 全局兜底 |

### `opacity:` → `opacity`

| 名称 | 结果 | 说明 |
|---|---|---|
| `opacity:50` | `opacity: 50%` | 裸整数按 0–100 百分比尺度,`<alpha-value>` 的 percentage 写法 |
| `opacity:0.5` | `opacity: 0.5` | 裸小数(`\d*\.\d+`)按 number 写法直接透传 |
| `opacity:[0.6]` | `opacity: 0.6` | 任意值 |
| `opacity:$x` | `opacity: var(--x)` | css-var 简写 |

---

## Masking

### `mask-clip:` → `mask-clip`

| 名称 | 结果 | 说明 |
|---|---|---|
| `mask-clip:border-box` / `padding` / `fill` / `view` | `mask-clip: border-box` / `padding-box` / `fill-box` / `view-box` | 静态枚举,`border`/`padding`/`content`/`fill`/`stroke`/`view` 简写(boxMap) |
| `mask-clip:none` | `mask-clip: no-clip` | `none` → `no-clip`(valueMap) |
| `mask-clip:[…]` / `$x` / 全局 | `mask-clip: …` | 动态兜底 |

### `mask-origin:` → `mask-origin`

| 名称 | 结果 | 说明 |
|---|---|---|
| `mask-origin:content` / `border` / `stroke` | `mask-origin: content-box` / `border-box` / `stroke-box` | `<coord-box>` 枚举,box 简写(boxMap) |
| `mask-origin:[…]` / `$x` / 全局 | `mask-origin: …` | 动态兜底 |

### `mask-repeat:` → `mask-repeat`

| 名称 | 结果 | 说明 |
|---|---|---|
| `mask-repeat:repeat` / `space` / `round` | `mask-repeat: <值>` | W3C 枚举 |
| `mask-repeat:both` / `x` / `y` / `none` | `mask-repeat: repeat` / `repeat-x` / `repeat-y` / `no-repeat` | 简写(repeatMap) |
| `mask-repeat:[…]` / `$x` / 全局 | `mask-repeat: …` | 动态兜底 |

### `mask-type:` → `mask-type`

| 名称 | 结果 | 说明 |
|---|---|---|
| `mask-type:luminance` / `alpha` | `mask-type: <值>` | 静态枚举 |
| `mask-type:[…]` / `$x` / 全局 | `mask-type: …` | 动态兜底 |

### `mask-mode:` → `mask-mode`

| 名称 | 结果 | 说明 |
|---|---|---|
| `mask-mode:alpha` / `luminance` | `mask-mode: <值>` | 静态枚举 |
| `mask-mode:match` | `mask-mode: match-source` | `match` → `match-source`(valueMap) |
| `mask-mode:[…]` / `$x` / 全局 | `mask-mode: …` | 动态兜底 |

### `mask-composite:` → `mask-composite`

| 名称 | 结果 | 说明 |
|---|---|---|
| `mask-composite:add` / `subtract` / `intersect` / `exclude` | `mask-composite: <值>` | W3C 全量枚举 |
| `mask-composite:[…]` / `$x` / 全局 | `mask-composite: …` | 动态兜底 |

### `mask-size:` → `mask-size`

| 名称 | 结果 | 说明 |
|---|---|---|
| `mask-size:cover` / `contain` / `auto` | `mask-size: <值>` | 关键字枚举 |
| `mask-size:full` | `mask-size: 100%` | `full` → `100%`(valueMap) |
| `mask-size:[50%_auto]` / `$x` / 全局 | `mask-size: 50% auto` | 动态兜底,`<length>` 走 rem 处理器 |

### `mask-position:` → `mask-position`

| 名称 | 结果 | 说明 |
|---|---|---|
| `mask-position:top-left` / `center` | `mask-position: top left` / `center` | 位置关键字(placementMap,角点 → 空格) |
| `mask-position:[10px_20px]` / `$x` / 全局 | `mask-position: 10px 20px` | 动态兜底,`<length>` 走 rem 处理器 |

### `mask-image:` → `mask-image`

| 名称 | 结果 | 说明 |
|---|---|---|
| `mask-image:none` | `mask-image: none` | 静态枚举 |
| `mask-image:[url(m.svg)]` / `$x` / 全局 | `mask-image: url(m.svg)` | `<image>` 经 `[]` / css-var / 全局 |

### `mask-border-source:` → `mask-border-source`

| 名称 | 结果 | 说明 |
|---|---|---|
| `mask-border-source:none` | `mask-border-source: none` | 字面关键字(并行 `border-image-source`) |
| `mask-border-source:[url(m.png)]` / `[linear-gradient(…)]` | `mask-border-source: url(m.png)` / `linear-gradient(…)` | `<image>` 经 `[…]` 透传 |
| `mask-border-source:$x` / 全局关键字 | `mask-border-source: …` | css-var / 全局兜底 |

### `mask-border-slice:` → `mask-border-slice`

| 名称 | 结果 | 说明 |
|---|---|---|
| `mask-border-slice:30` / `30%` | `mask-border-slice: 30` / `30%` | `[<number>|<percentage>]{1,4}` 裸值直透 |
| `mask-border-slice:[30_fill]` | `mask-border-slice: 30 fill` | 多值组合 + `fill` 经任意值(`_`→空格) |
| `mask-border-slice:$x` / 全局关键字 | `mask-border-slice: …` | css-var / 全局兜底 |

### `mask-border-width:` → `mask-border-width`

| 名称 | 结果 | 说明 |
|---|---|---|
| `mask-border-width:auto` / `10` / `10px` | `mask-border-width: <值>` | `[<length-percentage>|<number>|auto]{1,4}` 裸值直透 |
| `mask-border-width:[10px_20px]` | `mask-border-width: 10px 20px` | 多值组合经任意值(`_`→空格) |
| `mask-border-width:$x` / 全局关键字 | `mask-border-width: …` | css-var / 全局兜底 |

### `mask-border-outset:` → `mask-border-outset`

| 名称 | 结果 | 说明 |
|---|---|---|
| `mask-border-outset:0` / `2` | `mask-border-outset: <值>` | `[<length>|<number>]{1,4}` 裸值直透 |
| `mask-border-outset:[2_4]` | `mask-border-outset: 2 4` | 多值组合经任意值(`_`→空格) |
| `mask-border-outset:$x` / 全局关键字 | `mask-border-outset: …` | css-var / 全局兜底 |

### `mask-border-repeat:` → `mask-border-repeat`

| 名称 | 结果 | 说明 |
|---|---|---|
| `mask-border-repeat:stretch` / `repeat` / `round` / `space` | `mask-border-repeat: <值>` | 单关键字枚举 |
| `mask-border-repeat:[round_space]` | `mask-border-repeat: round space` | 横/纵两值组合经任意值(`_`→空格) |
| `mask-border-repeat:$x` / 全局关键字 | `mask-border-repeat: …` | css-var / 全局兜底 |

### `mask-border-mode:` → `mask-border-mode`

| 名称 | 结果 | 说明 |
|---|---|---|
| `mask-border-mode:luminance` / `alpha` | `mask-border-mode: <值>` | W3C 全量枚举 |
| `mask-border-mode:[…]` / `$x` / 全局关键字 | `mask-border-mode: …` | 任意值 / css-var / 全局兜底 |

### `clip-path:` → `clip-path`

| 名称 | 结果 | 说明 |
|---|---|---|
| `clip-path:none` | `clip-path: none` | 字面关键字 |
| `clip-path:[circle(50%)]` | `clip-path: circle(50%)` | basic-shape 经 `[…]` 透传 |
| `clip-path:[polygon(0_0,100%_0,50%_100%)]` | `clip-path: polygon(0 0,100% 0,50% 100%)` | 多边形(`_`→空格) |
| `clip-path:[…]` / `$x` / 全局关键字 | `clip-path: …` | 任意值 / css-var / 全局兜底 |

### `mask-linear` / `mask-radial` / `mask-conic` / `mask-edges`(`mask-t/r/b/l/x/y`)— 遮罩渐变引擎(+ 位置 `mask-radial-at:` / `mask-conic-at:`)→ `mask-image`(可叠加分量变量)

遮罩渐变引擎把 `--T-mask-linear` / `--T-mask-radial` / `--T-mask-conic` 三条渐变合成进 `mask-image`(`mask-composite: intersect`,各自 `@property` 初值 `linear-gradient(#fff,#fff)`,未用即透明)。边缘遮罩 `mask-t/r/b/l/x/y` 展开为对应方向的 `linear-gradient(to <dir>, …)`,通过 `--T-mask-<dir>-*` 分量叠加。`mask-conic-at:` 是 TeaCSS 自有扩展(标准 conic 无独立 at 关键字)。

| 名称 | 结果 | 说明 |
|---|---|---|
| `mask-linear:45` / `mask-linear:-45` / `mask-conic:90` | `--T-mask-linear-position: calc(1deg * 45)`(`@property <angle>`,可补间)/ conic 同理 | 裸数 → `calc(1deg * n)`,带单位 `30deg`/`-0.5turn` 逐字;角度变量类型化以便 transition/`@keyframes` 旋转遮罩 |
| `mask-radial:circle` / `mask-radial:closest-side` | `--T-mask-radial-shape: circle` / `--T-mask-radial-size: closest-side`;`--T-mask-radial: radial-gradient(…)` | radial 值按 shape / size 分量分流;`shape` 默认 `ellipse`、`size` 默认 `farthest-corner` |
| `mask-radial-at:center` / `mask-conic-at:top-right` / `mask-conic-at:left-10px-top-20px` | `--T-mask-radial-position: center` / `--T-mask-conic-at: top right` | 位置分量变量(placementMap/明确方向偏移 grammar);`mask-conic-at:` 为自有扩展 |
| `mask-linear`(裸)| `mask-image: var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic)`;`mask-composite: intersect` | 默认装配,各分量初值透明 |

### `mask-stops` — `mask-<g>-from:` / `mask-<g>-to:` / `mask-<g>-via:`(`g` = linear/radial/conic 或边缘 t/r/b/l/x/y)→ 色标 / 位置分量变量

色标镜像背景渐变的 from/via/to:数值/分数 → 位置(`calc(var(--spacing) * n)`),`%` → 位置,否则解析为颜色(命名/调色板/hex/`current`/`$var`,`/NN` → color-mix)。各落 `--T-mask-<g>-<from|to|via>-color/-position`(`@property` 类型化);用到 `via` 时切到三段的 `--T-mask-<g>-via-stops` 条件链。边缘遮罩仅有 `from`/`to`,无 `via`。

| 名称 | 结果 | 说明 |
|---|---|---|
| `mask-linear-from:black` / `mask-linear-to:transparent` | `--T-mask-linear-from-color: black` / `--T-mask-linear-to-color: transparent`;装配 stops 链 | 颜色色标;复用颜色语法 |
| `mask-radial-via:white/50` | `--T-mask-radial-via-color: color-mix(…)`;切换 `--T-mask-radial-via-stops` 三段链 | `via` 中间段(linear/radial/conic 限定,边缘遮罩无) |
| `mask-t-from:50%` / `mask-y-to:0` | `--T-mask-top-from-position: 50%` / 边缘 `--T-mask-<dir>-to-position: calc(var(--spacing) * 0)` | 边缘遮罩(`t/b/l/r` 单边,`x`=左右、`y`=上下);裸数 → spacing 刻度,`%` → 位置 |
| `mask-conic-from:black` | `--T-mask-conic-from-color: black`;`--T-mask-conic-stops` 装入 `from <pos> at <at>` 基段 | conic 色标,基段含 `from`/`at` 分量变量 |

---

## Transforms

### `rotate:` / `rotate-x:` / `rotate-y:` / `rotate-z:` → `rotate` / `transform`

| 名称 | 结果 | 说明 |
|---|---|---|
| `rotate:45` | `rotate: 45deg` | 平面旋转用独立 `rotate` 属性(`h…degree`,裸数补 `deg`) |
| `rotate:none` | `rotate: none` | 单值,直接写属性 |
| `rotate:inherit` | `rotate: inherit` | 全局关键字不能进 var()/函数,直接写属性 |
| `rotate-x:30` | `--T-rotate-x: rotateX(30deg); transform: <chain>` | 轴旋转改走 `transform` 组合链(`rotate` 属性只能存单轴) |
| `rotate-z:[0.25turn]` / `rotate-y:$x` | `--T-rotate-z: rotateZ(0.25turn); …` | 任意值/变量 |

`transform` 组合链 = `var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew-x,) var(--T-skew-y,)`,空兜底丢弃未设槽,故轴旋转与 skew 互相叠加。

### `scale:` / `scale-x:` / `scale-y:` / `scale-z:` → `scale`

| 名称 | 结果 | 说明 |
|---|---|---|
| `scale:150` | `--T-scale-x: 150%; --T-scale-y: 150%; scale: <composed>` | 无轴 `scale:` 同设 x、y;接受 fraction/percent/none |
| `scale-x:[1.2]` / `scale-x:$x` | `--T-scale-x: 1.2; scale: <composed>` | 单轴;任意值/变量 |
| `scale:none` | `scale: none` | 单值直接写属性 |
| `scale:inherit` | `scale: inherit` | 全局关键字直接写属性(不进 var()) |

scale 组合 `var(--T-scale-x,1) var(--T-scale-y,1) var(--T-scale-z,1)`,未设轴回退恒等值 1,各轴可叠加;变量 `@property`(`inherits:false`)不渗子级。

### `translate:` / `translate-x:` / `translate-y:` / `translate-z:` → `translate`

| 名称 | 结果 | 说明 |
|---|---|---|
| `translate:4` | `--T-translate-x: calc(var(--spacing) * 4); --T-translate-y: …; translate: <composed>` | 裸数走 spacing 尺度;无轴同设 x、y |
| `translate:full` | `--T-translate-x: 100%; …` | `full` → 100% |
| `translate-x:[10px]` / `translate-y:$x` | `--T-translate-x: 10px; …` | 单轴;任意值/变量/fraction/rem |
| `translate:none` | `translate: none` | 单值直接写属性 |
| `translate:inherit` | `translate: inherit` | 全局关键字直接写属性 |

translate 组合 `var(--T-translate-x,0) var(--T-translate-y,0) var(--T-translate-z,0)`,未设轴回退 0,各轴可叠加。

### `transform:` → `transform`

| 名称 | 结果 | 说明 |
|---|---|---|
| `transform:none` | `transform: none` | 静态枚举 `none` |
| `transform:[rotate(45deg)_scale(1.2)]` | `transform: rotate(45deg) scale(1.2)` | 任意完整 transform 值 |
| `transform:$x` | `transform: var(--x)` | css-var |
| `transform:inherit` | `transform: inherit` | 全局关键字 |

注:`skew:` / `skew-x:` / `skew-y:` 与轴旋转共用上述 `transform` 组合链(各写 `--T-skew-x` / `--T-skew-y`)。

### `transform-box:` → `transform-box`

| 名称 | 结果 | 说明 |
|---|---|---|
| `transform-box:border` / `content` / `fill` / `stroke` / `view` | `transform-box: border-box` / `content-box` / `fill-box` / `stroke-box` / `view-box` | 简写键 → 完整 `*-box` 值(valueMap) |
| `transform-box:[content-box]` | `transform-box: content-box` | 任意值兜底 |

### `transform-style:` → `transform-style`

| 名称 | 结果 | 说明 |
|---|---|---|
| `transform-style:flat` | `transform-style: flat` | 平面 |
| `transform-style:3d` | `transform-style: preserve-3d` | `3d` → `preserve-3d`(valueMap) |

### `transform-origin:` → `transform-origin`

| 名称 | 结果 | 说明 |
|---|---|---|
| `transform-origin:top-left` | `transform-origin: top left` | placement 关键字 → 空格分隔(valueMap);仅全称,无 `origin:` 缩写 |
| `transform-origin:center` | `transform-origin: center` | placement 枚举 |
| `transform-origin:[50%_0]` | `transform-origin: 50% 0` | 任意值,`_` → 空格 |
| `transform-origin:$x` | `transform-origin: var(--x)` | css-var / 全局兜底 |

### `perspective:` → `perspective`

| 名称 | 结果 | 说明 |
|---|---|---|
| `perspective:none` | `perspective: none` | 静态枚举 |
| `perspective:500` | `perspective: 500px` | 裸数补 `px`(`numberWithUnit`) |
| `perspective:[20rem]` / `perspective:$x` | `perspective: 20rem` | 任意值/变量/全局 |

### `perspective-origin:` → `perspective-origin`

| 名称 | 结果 | 说明 |
|---|---|---|
| `perspective-origin:top-right` | `perspective-origin: top right` | placement 关键字 → 空格(valueMap) |
| `perspective-origin:center` | `perspective-origin: center` | placement 枚举 |
| `perspective-origin:[50%_50%]` / `perspective-origin:$x` | `perspective-origin: 50% 50%` | 任意值 / css-var / 全局 |

### `backface-vis:` → `backface-visibility`

| 名称 | 结果 | 说明 |
|---|---|---|
| `backface-vis:visible` / `hidden` | `backface-vis: <值>` | W3C `visible \| hidden`;全称与缩写 `backface-vis:` 等价 |
| `backface-vis:[var(--b)]` | `backface-vis: var(--b)` | 任意值 / 全局关键字兜底 |
| `backface-vis:$x` | `backface-vis: var(--x)` | css-var 简写 |

### `skew:` (+ `-x` / `-y`) → `transform`(skew 分量)

| 名称 | 结果 | 说明 |
|---|---|---|
| `skew:6` | `--T-skew-x: skewX(6deg); --T-skew-y: skewY(6deg)` | 裸数字 → 度;双轴同时写入 transform 组合链 |
| `skew-x:6` / `skew-y:6` | `--T-skew-x: skewX(6deg)` / `--T-skew-y: skewY(6deg)` | 单轴分量(与轴旋转共用组合链,可叠加) |

### `zoom:` → `zoom`

| 名称 | 结果 | 说明 |
|---|---|---|
| `zoom:150` | `zoom: 150%` | 裸数字 → 百分比缩放 |
| `zoom:100` | `zoom: 100%` | 原始大小 |
| `zoom:[…]` / `$x` / 全局关键字 | `zoom: …` | 任意值 / css-var / 全局兜底 |

### `offset-path:` → `offset-path`(CSS Motion Path)

| 名称 | 结果 | 说明 |
|---|---|---|
| `offset-path:none` | `offset-path: none` | 字面关键字 |
| `offset-path:[ray(45deg)]` / `[circle(50%)]` | `offset-path: ray(45deg)` / `circle(50%)` | `<ray()>` / `<basic-shape>` 经 `[…]` 透传 |
| `offset-path:border-box` | `offset-path: border-box` | `<coord-box>` 关键字 `?? s` 透传 |
| `offset-path:$x` / 全局关键字 | `offset-path: …` | css-var / 全局兜底;`path("…")` 需带引号字符串,`[…]` 无法生成 → 走 `$var` |

### `offset-distance:` → `offset-distance`

| 名称 | 结果 | 说明 |
|---|---|---|
| `offset-distance:10` | `offset-distance: 2.5rem` | 裸数字 → rem |
| `offset-distance:50%` | `offset-distance: 50%` | 百分比直透 |
| `offset-distance:[10px]` / `$x` / 全局关键字 | `offset-distance: …` | 任意值 / css-var / 全局兜底 |

### `offset-rotate:` → `offset-rotate`

| 名称 | 结果 | 说明 |
|---|---|---|
| `offset-rotate:auto` / `reverse` / `90deg` | `offset-rotate: <值>` | `[auto|reverse] || <angle>`,`?? s` 透传 |
| `offset-rotate:[auto_90deg]` | `offset-rotate: auto 90deg` | 组合经任意值(`_`→空格) |
| `offset-rotate:$x` / 全局关键字 | `offset-rotate: …` | css-var / 全局兜底 |

### `offset-anchor:` → `offset-anchor`

| 名称 | 结果 | 说明 |
|---|---|---|
| `offset-anchor:auto` | `offset-anchor: auto` | 字面关键字 |
| `offset-anchor:center` | `offset-anchor: center` | `<position>` 关键字 `?? s` 透传 |
| `offset-anchor:[top_left]` | `offset-anchor: top left` | `<position>` 经任意值(`_`→空格) |
| `offset-anchor:$x` / 全局关键字 | `offset-anchor: …` | css-var / 全局兜底 |

### `offset-position:` → `offset-position`

| 名称 | 结果 | 说明 |
|---|---|---|
| `offset-position:normal` | `offset-position: normal` | `normal` 关键字 `?? s` 透传 |
| `offset-position:auto` | `offset-position: auto` | 字面关键字 |
| `offset-position:[top_left]` | `offset-position: top left` | `<position>` 经任意值(`_`→空格) |
| `offset-position:$x` / 全局关键字 | `offset-position: …` | css-var / 全局兜底 |

---

## Transitions

### `transition` (裸) / `transition:<kw>` / `transition-property:` → `transition-property` (+ 默认 timing/duration)

| 名称 | 结果 | 说明 |
|---|---|---|
| `transition` | `transition-property: <常用属性集>; transition-timing-function: ease; transition-duration: 150ms` | 裸词条;property 为 color/bg/border/opacity/shadow/transform/filter… 全套默认集,并附带 `ease` + `150ms` |
| `transition:colors` | `transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke` (+ ease/150ms) | 关键字映射到属性列表;另有 `none` `all` `opacity` `shadow` `transform` |
| `transition:[width]` / `transition:$x` | `transition-property: width` / `var(--x)` (+ ease/150ms) | 任意值 / css-var / 全局兜底 |
| `transition-property:opacity` | `transition-property: opacity` | 全称仅设 property,不附带 timing/duration;同样接受关键字映射与 `[]`/`$var` |

### `transition-behavior:` → `transition-behavior`

| 名称 | 结果 | 说明 |
|---|---|---|
| `transition-behavior:normal` | `transition-behavior: normal` | 静态枚举 |
| `transition-behavior:discrete` | `transition-behavior: allow-discrete` | `discrete` → `allow-discrete`(valueMap) |
| `transition-behavior:[…]` / `$x` / 全局 | `transition-behavior: …` | 动态兜底(全局关键字走静态集) |

### `transition-timing:` → `transition-timing-function`

| 名称 | 结果 | 说明 |
|---|---|---|
| `transition-timing:ease-in-out` | `transition-timing: ease-in-out` | 白名单 CSS 缓动关键字(`linear`/`ease`/`ease-in`/`ease-out`/`ease-in-out`/`step-start`/`step-end`) |
| `transition-timing:$timing-name` | `transition-timing: var(--timing-name)` | 主题 `--timing-*` 缓动曲线 |
| `transition-timing:[steps(4)]` / `transition-timing:[cubic-bezier(.4,0,.2,1)]` | `transition-timing: steps(4)` | 函数式缓动用 `[]` |
| `transition-timing:foo` | (无输出) | 非白名单/非曲线的裸 token 被拒,不盲透传 |

### `transition-duration:` → `transition-duration`

| 名称 | 结果 | 说明 |
|---|---|---|
| `transition-duration:150ms` / `transition-duration:.3s` | `transition-duration: 150ms` | time 处理器,无主题刻度 |
| `transition-duration:300` | `transition-duration: 300ms` | 裸数 → `ms` |
| `transition-duration:[2s]` / `transition-duration:$x` | `transition-duration: 2s` / `var(--x)` | 任意值 / css-var / 全局 |

### `transition-delay:` → `transition-delay`

| 名称 | 结果 | 说明 |
|---|---|---|
| `transition-delay:150ms` / `transition-delay:75` | `transition-delay: 150ms` / `75ms` | time 处理器,裸数 → `ms`;同 `transition-duration:` 形态 |
| `transition-delay:[2s]` / `transition-delay:$x` | `transition-delay: 2s` / `var(--x)` | 任意值 / css-var / 全局 |

---

## Animations

### `animation:<name>` / `keyframes:` / `animation-name:` → `animation` (具名动画)

裸值 = 主题 keyframe 名(解析 + 按需发 `@keyframes`);`[…]` / `$var` = raw shorthand 逃生口(逐字,不展开主题、不发 keyframes,自己提供时序与 keyframes)。结构同其它前缀的"裸值取词表、`[…]` 任意值"。

| 名称 | 结果 | 说明 |
|---|---|---|
| `animation:spin` | `animation: spin 1s linear infinite` + 按需 `@keyframes spin{…}` | 主题具名动画:从 `theme.animation` 解析 shorthand(duration 默认 `1s`,timing/count 取主题),并按需注入对应 `@keyframes`,附带每名的额外声明(`properties`) |
| `animation:none` | `animation: none` | 复位 |
| `animation:[spin_2s_linear]` / `[a,b]` / `$x` | `animation: spin 2s linear` | raw shorthand 逃生口(逐字,`_`→空格,逗号保留);不展开主题、不发 keyframes |
| `keyframes:spin` | 仅 `@keyframes spin{…}` | 只按需注入 keyframes 块,不发 shorthand;配合 `animation-name:` + 时序 longhand 控时使用 |
| `animation-name:foo` / `$x` | `animation-name: foo` | 原始 custom-ident(指定播放哪个 keyframes 名) |

### `animation-timing:` → `animation-timing-function`

| 名称 | 结果 | 说明 |
|---|---|---|
| `animation-timing:ease-out` | `animation-timing-function: ease-out` | 白名单缓动关键字,同 `transition-timing:` |
| `animation-timing:$timing-name` | `animation-timing-function: var(--timing-name)` | 共享主题 `--timing-*` 曲线 |
| `animation-timing:[steps(3)]` | `animation-timing-function: steps(3)` | 函数式用 `[]`;非白名单裸 token 被拒 |

### `animation-direction:` → `animation-direction`

| 名称 | 结果 | 说明 |
|---|---|---|
| `animation-direction:normal` / `reverse` / `alternate` / `alternate-reverse` | `animation-direction: <值>` | 静态枚举 + 全局关键字 |

### `animation-fill:` → `animation-fill-mode`

| 名称 | 结果 | 说明 |
|---|---|---|
| `animation-fill:forwards` / `backwards` / `both` / `none` | `animation-fill-mode: <值>` | 静态枚举 + 全局(规范名 `animation-fill`,丢尾部 `-mode`) |

### `animation-play:` → `animation-play-state`

| 名称 | 结果 | 说明 |
|---|---|---|
| `animation-play:paused` / `running` | `animation-play-state: <值>` | 静态枚举 + 全局(规范名 `animation-play`,丢尾部 `-state`) |

### `animation-iteration:` → `animation-iteration-count`

| 名称 | 结果 | 说明 |
|---|---|---|
| `animation-iteration:infinite` | `animation-iteration-count: infinite` | `infinite` 关键字(规范名取中间名 `animation-iteration`) |
| `animation-iteration:3` / `2.5` | `animation-iteration-count: 3` | `<number>`(含小数) |
| `animation-iteration:[…]` / `$x` / 全局 | `animation-iteration-count: …` | bracket/css-var/全局;其余裸值被拒 |

### `animation-composition:` → `animation-composition`

| 名称 | 结果 | 说明 |
|---|---|---|
| `animation-composition:replace` / `add` / `accumulate` | `animation-composition: <值>` | 静态枚举 + 全局 |
| `animation-composition:[…]` / `$x` | `animation-composition: …` | bracket/css-var/全局动态兜底 |

### `animation-delay:` → `animation-delay`

| 名称 | 结果 | 说明 |
|---|---|---|
| `animation-delay:0` | `animation-delay: 0s` | 纯 `0` → `0s` |
| `animation-delay:200` / `500` | `animation-delay: 200ms` / `500ms` | 裸数字 → 毫秒 |
| `animation-delay:[…]` / `$x` / 全局关键字 | `animation-delay: …` | 任意值 / css-var / 全局兜底 |

### `animation-duration:` → `animation-duration`

| 名称 | 结果 | 说明 |
|---|---|---|
| `animation-duration:300` / `1000` | `animation-duration: 300ms` / `1000ms` | 裸数字 → 毫秒 |
| `animation-duration:[…]` / `$x` / 全局关键字 | `animation-duration: …` | 任意值 / css-var / 全局兜底 |

### `animation-timeline:` → `animation-timeline`

| 名称 | 结果 | 说明 |
|---|---|---|
| `animation-timeline:auto` / `none` | `animation-timeline: <值>` | 关键字直传 |
| `animation-timeline:[scroll()]` / `[view()]` | `animation-timeline: scroll()` / `view()` | 任意值:滚动 / 视图时间线函数 |
| `animation-timeline:[…]` / `$x` / 全局关键字 | `animation-timeline: …` | 任意值 / css-var / 全局兜底;ident 原样透传 |

### `animation-range:` → `animation-range` · `-start:` · `-end:`

| 名称 | 结果 | 说明 |
|---|---|---|
| `animation-range:normal` | `animation-range: normal` | 默认范围 |
| `animation-range:[cover]` / `[entry]` / `[exit]` | `animation-range: cover` / `entry` / `exit` | 任意值:范围名(组合经 `[…]`) |
| `animation-range-start:[entry]` / `animation-range-end:[exit]` | `animation-range-start: entry` / `animation-range-end: exit` | 各自起 / 止端,语法同上 |
| `animation-range:[…]` / `$x` / 全局关键字 | `animation-range*: …` | 任意值 / css-var / 全局兜底;ident 原样透传 |

---

## Scrolling

### `scroll-behavior:` → `scroll-behavior`

| 名称 | 结果 | 说明 |
|---|---|---|
| `scroll-behavior:auto` / `smooth` | `scroll-behavior: <值>` | `scroll-behavior:` 是简写;+ 全局关键字。`instant` 是 JS scrollIntoView 的值,非 CSS 关键字 → 不生成 |
| `scroll-behavior:$x` / `[…]` / `scroll-behavior:$x` | `scroll-behavior: var(--x)` | 任意值/变量兜底,全名与 `scroll-behavior:` 简写均可 |

### `overscroll-behavior:` (+ `-x` / `-y` / `-block` / `-inline`) → `overscroll-behavior`

| 名称 | 结果 | 说明 |
|---|---|---|
| `overscroll-behavior:auto` / `contain` / `none` | `overscroll-behavior: <值>` | 全名(v00.03:留短 `overscroll` 已删);+ 全局关键字 |
| `overscroll-behavior-x:none` | `overscroll-behavior-x: none` | x 轴 |
| `overscroll-behavior-y:auto` | `overscroll-behavior-y: auto` | y 轴 |
| `overscroll-behavior-block:contain` / `overscroll-behavior-inline:none` | logical axis longhands | 逻辑轴,随书写模式解释 block/inline |
| `overscroll-behavior:[contain_auto]` | `overscroll-behavior: contain auto` | 双值简写(x y)走任意值 |
| `overscroll-behavior:$x` / `overscroll-behavior-x:$x` / `overscroll-behavior-block:[…]` | `overscroll-behavior*: var(--x)` | shorthand、物理轴、逻辑轴均有 `[…]`/`$var` 兜底 |

### `scroll-marker-group:` / `scroll-target-group:` → Overflow L5 scroll controls

| 名称 | 结果 | 说明 |
|---|---|---|
| `scroll-marker-group:none` / `before` / `after` / `links` / `tabs` | `scroll-marker-group: <值>` | 设置 scroll marker group 的生成位置/类型 |
| `scroll-marker-group:[before_tabs]` | `scroll-marker-group: before tabs` | 组合值用任意值 |
| `scroll-target-group:auto` / `none` | `scroll-target-group: <值>` | 控制 scroll targets 是否成组 |
| `scroll-marker-group:$x` / `scroll-target-group:$x` / 全局关键字 | `<property>: …` | css-var / 全局兜底 |

### `snap-type:` → `scroll-snap-type`

| 名称 | 结果 | 说明 |
|---|---|---|
| `snap-type:none` / `x` / `y` / `both` / `block` / `inline` | `snap-type: <值>` | `snap-type:` 是简写;+ 全局关键字 |
| `snap-type:x-mandatory` | `snap-type: x mandatory` | 轴-严格度,连字符 → 空格(valueMap) |
| `snap-type:both-proximity` | `snap-type: both proximity` | 同上(5 轴 × 2 严格度) |
| `snap-type:$x` / `snap-type:[…]` | `snap-type: var(--x)` | 任意值/变量兜底,两种前缀 |

### `snap-align:` → `scroll-snap-align`

| 名称 | 结果 | 说明 |
|---|---|---|
| `snap-align:none` / `start` / `end` / `center` | `snap-align: <值>` | `snap-align:` 是简写;+ 全局关键字 |
| `snap-align:[start_end]` / `$x` | `snap-align: start end` / `var(--x)` | 任意值兜底(双值 block inline) |

### `snap-stop:` → `scroll-snap-stop`

| 名称 | 结果 | 说明 |
|---|---|---|
| `snap-stop:normal` / `always` | `snap-stop: <值>` | `snap-stop:` 是简写;+ 全局关键字 |
| `snap-stop:$x` / `[…]` | `snap-stop: var(--x)` | 任意值/变量兜底 |

### `scroll-start-target:` / `scroll-initial-target:` → CSS Scroll Snap L2 initial target

| 名称 | 结果 | 说明 |
|---|---|---|
| `scroll-start-target:none` / `auto` | `scroll-start-target: <值>` | FPWD 名称;`auto` 标记 first-layout scroll target |
| `scroll-initial-target:none` / `nearest` | `scroll-initial-target: <值>` | 当前 ED 名称;`nearest` 标记 nearest scroll container 的 initial target |
| `$x` / 全局关键字 | `<property>: …` | css-var / 全局兜底 |

### `scroll-timeline-axis:` → `scroll-timeline-axis`

| 名称 | 结果 | 说明 |
|---|---|---|
| `scroll-timeline-axis:block` / `inline` / `x` / `y` | `scroll-timeline-axis: <值>` | 滚动驱动动画定义端;全部值集 + 全局关键字。`view-timeline-axis:` 同值集 |
| `scroll-timeline-axis:[foo]` | `scroll-timeline-axis: foo` | 任意值 |
| `scroll-timeline-axis:$x` | `scroll-timeline-axis: var(--x)` | css-var(`.global` 兜底) |

### `scrollbar-width:` → `scrollbar-width`

| 名称 | 结果 | 说明 |
|---|---|---|
| `scrollbar-width:auto` / `thin` / `none` | `scrollbar-width: <值>` | 全部值集 + 全局关键字 |
| `scrollbar-width:$x` / `[…]` | `scrollbar-width: var(--x)` | 任意值/变量兜底 |

> 无 `scrollbar:` 缩写(v00.01:取消按值分派的重载前缀);宽度用 `scrollbar-width:`、thumb 颜色用 `scrollbar-color:`(后者走整套颜色语法,含 `auto`/双色 `[thumb_track]`)。

### `scroll-margin:` (`scroll-m*:`) → `scroll-margin*`

| 名称 | 结果 | 说明 |
|---|---|---|
| `scroll-m:4` | `scroll-margin: calc(var(--spacing) * 4)` | 数值走 spacing scale |
| `scroll-mt:2` / `scroll-mr` / `scroll-mb` / `scroll-ml` | `scroll-margin-top: …` 等 | 物理方向(另有 `is`/`ie`/`bs`/`be` 逻辑方向) |
| `scroll-mx:4` / `scroll-my:4` | `scroll-margin-inline` / `scroll-margin-block` | 轴方向 |
| `scroll-m:-4` | `scroll-margin: calc(var(--spacing) * -4)` | 负值写在值里 |
| `scroll-m:[10px]` / `$x` | `scroll-margin: 10px` / `var(--x)` | 任意值/变量 |

镜像 `m:`,复用 `directionSize`。

### `scroll-padding:` (`scroll-p*:`) → `scroll-padding*`

| 名称 | 结果 | 说明 |
|---|---|---|
| `scroll-p:4` | `scroll-padding: calc(var(--spacing) * 4)` | 数值走 spacing scale |
| `scroll-pt:2` / `scroll-pr` / `scroll-pb` / `scroll-pl` | `scroll-padding-top: …` 等 | 物理方向(另有逻辑方向 `is`/`ie`/`bs`/`be`) |
| `scroll-px:4` / `scroll-py:4` | `scroll-padding-inline` / `scroll-padding-block` | 轴方向 |
| `scroll-p:[10px]` / `$x` | `scroll-padding: 10px` / `var(--x)` | 任意值/变量 |

镜像 `p:`,复用 `directionSize`。

### `scrollbar-color:` → `scrollbar-color`

| 名称 | 结果 | 说明 |
|---|---|---|
| `scrollbar-color:slate-850` | `scrollbar-color: var(--color-slate-850)` | thumb 颜色,走整套调色板 |
| `scrollbar-color:[…]` / `$x` / 全局关键字 | `scrollbar-color: …` | 完整颜色语法(含 `auto` / 双色 `[thumb_track]`) / css-var / 全局兜底 |

### `scrollbar-thumb:` / `scrollbar-track:` → `scrollbar-color` 的可组合两半

> `scrollbar-color` 是 `<thumb> <track>` 两值。`scrollbar-thumb:` / `scrollbar-track:` 各设一个分量变量(`--T-scrollbar-thumb` / `--T-scrollbar-track`)并发射同一条 `scrollbar-color: var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent)`,未设的一半回退 `transparent`,所以两者**可叠加**:同时写 `scrollbar-thumb:X scrollbar-track:Y` → `scrollbar-color: X Y`。两侧都走整套颜色语法(调色板 `red-500`、`current`、`/NN` 透明度、`[#abc]`、`$var`);非法调色板引用(如 `red-20`)不发射。

| 名称 | 结果 | 说明 |
|---|---|---|
| `scrollbar-thumb:red-500` | `--T-scrollbar-thumb: var(--color-red-500)` + 组合 | 仅设 thumb,track 回退 transparent |
| `scrollbar-track:gray-150` | `--T-scrollbar-track: var(--color-gray-150)` + 组合 | 仅设 track |
| `scrollbar-thumb:red-500 scrollbar-track:gray-150` | `scrollbar-color: <red> <gray>` | 两半叠加成完整两值 |
| `scrollbar-thumb:current` / `red-500/50` / `[#abc]` / `$x` | `--T-scrollbar-thumb: …` + 组合 | currentColor / `/NN` 透明度 / 任意值 / css-var |

### `scrollbar-gutter:` → `scrollbar-gutter`

| 名称 | 结果 | 说明 |
|---|---|---|
| `scrollbar-gutter:auto` / `stable` | `scrollbar-gutter: <值>` | 值集 + 全局关键字(静态规则) |
| `scrollbar-gutter:both-edges` | `scrollbar-gutter: stable both-edges` | 连字符 → `stable both-edges`(valueMap) |
| `scrollbar-gutter:[…]` / `$x` | `scrollbar-gutter: …` | 任意值 / css-var 兜底 |

### `scroll-timeline-name:` → `scroll-timeline-name` · `view-timeline-name:` → `view-timeline-name`

| 名称 | 结果 | 说明 |
|---|---|---|
| `scroll-timeline-name:--reveal` | `scroll-timeline-name: --reveal` | dashed-ident 原样透传 |
| `view-timeline-name:--page` | `view-timeline-name: --page` | 视图时间线同理 |
| `scroll-timeline-name:none` | `scroll-timeline-name: none` | 不命名时间线 |
| `<prefix>:[…]` / `$x` / 全局关键字 | `…-timeline-name: …` | 任意值 / css-var / 全局兜底 |

### `timeline-scope:` → `timeline-scope`

| 名称 | 结果 | 说明 |
|---|---|---|
| `timeline-scope:none` | `timeline-scope: none` | 不扩展任何 timeline 名称作用域 |
| `timeline-scope:--reveal` | `timeline-scope: --reveal` | dashed-ident 原样透传;让共享祖先内的动画可引用同名 descendant timeline |
| `timeline-scope:[--reveal,--page]` | `timeline-scope: --reveal,--page` | 多个 timeline 名称用 bracket 任意值 |
| `timeline-scope:$scope` / 全局关键字 | `timeline-scope: var(--scope)` | css-var / 全局兜底 |

### `view-timeline:` → `view-timeline`(简写)

| 名称 | 结果 | 说明 |
|---|---|---|
| `view-timeline:--reveal` | `view-timeline: --reveal` | dashed-ident 原样透传 |
| `view-timeline:[--reveal_block]` | `view-timeline: var(--reveal block)` | 任意值:名 + 轴(`_`→空格) |
| `view-timeline:none` | `view-timeline: none` | 清空 |
| `view-timeline:[…]` / `$x` / 全局关键字 | `view-timeline: …` | 任意值 / css-var / 全局兜底 |

### `view-timeline-inset:` → `view-timeline-inset`

| 名称 | 结果 | 说明 |
|---|---|---|
| `view-timeline-inset:auto` / `0` | `view-timeline-inset: auto` / `0` | `auto` 关键字 / 数字 |
| `view-timeline-inset:[10%]` | `view-timeline-inset: 10%` | 任意值:百分比 |
| `view-timeline-inset:[auto_20%]` | `view-timeline-inset: auto 20%` | 任意值:双值(`_`→空格) |
| `view-timeline-inset:[…]` / `$x` / 全局关键字 | `view-timeline-inset: …` | 任意值 / css-var / 全局兜底 |

---

## Tables

### `border-collapse:` / `border-collapse` / `border-separate` → `border-collapse`

| 名称 | 结果 | 说明 |
|---|---|---|
| `border-collapse:collapse` / `separate` | `border-collapse: <值>` | 枚举静态规则(`makeStaticRules`);+ 全局关键字 |
| `border-collapse`(裸) | `border-collapse: collapse` | 裸关键字简写 |
| `border-separate`(裸) | `border-collapse: separate` | 裸关键字简写 |
| `border-collapse:[…]` / `$x` | `border-collapse: var(--x)` | 任意值/变量/全局兜底 |

### `table-layout:` → `table-layout`

| 名称 | 结果 | 说明 |
|---|---|---|
| `table-layout:auto` / `fixed` | `table-layout: <值>` | 仅全名,无 `table:` 简写(会读作 `table` 简写,非 CSS 属性);+ 全局关键字 |
| `table-layout:[…]` / `$x` | `table-layout: var(--x)` | 任意值/变量/全局兜底 |

### `caption-side:` → `caption-side`

| 名称 | 结果 | 说明 |
|---|---|---|
| `caption-side:top` / `bottom` | `caption-side: <值>` | 仅全名,无 `caption:` 简写(会读作 `caption` 简写);+ 全局关键字 |
| `caption-side:inline-start` / `inline-end` | `caption-side: <值>` | 逻辑方向值 |
| `caption-side:[…]` / `$x` | `caption-side: var(--x)` | 任意值/变量/全局兜底 |

### `cells-empty:` → `empty-cells`

| 名称 | 结果 | 说明 |
|---|---|---|
| `cells-empty:show` / `hide` | `empty-cells: <值>` | 前缀是 `cells-empty:` 而非 `empty-cells:`——`empty` token 被 `:empty` 伪类变体占用,全名无法作前缀;+ 全局关键字 |
| `cells-empty:[…]` / `$x` | `empty-cells: var(--x)` | 任意值/变量/全局兜底 |

### `border-spacing:` (+ `-x` / `-y`) → `border-spacing`

| 名称 | 结果 | 说明 |
|---|---|---|
| `border-spacing:4` / `border-spacing:4` | `--T-bsp-x: …; --T-bsp-y: …; border-spacing: var(--T-bsp-x, 0) var(--T-bsp-y, 0)` | 走 spacing scale;`border-spacing:` 是简写;x/y 同时写入分量变量 |
| `border-spacing-x:4` / `border-spacing-x:4` | `--T-bsp-x: …; border-spacing: var(--T-bsp-x, 0) var(--T-bsp-y, 0)` | 只设 x 轴分量变量(可与 y 叠加) |
| `border-spacing-y:2` / `border-spacing-y:2` | `--T-bsp-y: …; border-spacing: var(--T-bsp-x, 0) var(--T-bsp-y, 0)` | 只设 y 轴分量变量 |
| `border-spacing:[10px]` / `$x` / `auto` / `1/2` | `border-spacing: …`(经分量变量) | 任意值/变量/`auto`/分数,经 `bspValue` 兜底 |

---

## Interactivity

### `appearance:` → `appearance`

| 名称 | 结果 | 说明 |
|---|---|---|
| `appearance:none` / `auto` / `base` / `textfield` / `button` / `menulist` / `checkbox` / `radio` / `meter` / `progress-bar` … | `appearance: <值>` | W3C 全量值集(共 19 个,含 `base-select` `menulist-button` `searchfield` `textarea` `push-button` `slider-horizontal` `square-button` `listbox`)+ 全局关键字,`makeStaticRules` |
| `appearance:[foo]` | `appearance: foo` | 任意值兜底 |
| `appearance:[bar_baz]` | `appearance: bar baz` | `_` → 空格 |
| `appearance:$x` | `appearance: var(--x)` | css-var |

### `color-scheme:` → `color-scheme`

| 名称 | 结果 | 说明 |
|---|---|---|
| `color-scheme:normal` / `dark` / `light` | `color-scheme: <值>` | `color-scheme:` 是简写;+ 全局关键字 |
| `color-scheme:light-dark` / `dark-light` | `color-scheme: light dark` / `dark light` | 连字符 → 空格(valueMap) |
| `color-scheme:only-dark` / `only-light` | `color-scheme: only dark` / `only light` | 连字符 → 空格(valueMap) |
| `color-scheme:[light_dark_only]` | `color-scheme: light dark only` | 任意组合,`_` → 空格 |
| `color-scheme:$x` | `color-scheme: var(--x)` | css-var 兜底 |

### `cursor:` → `cursor`

| 名称 | 结果 | 说明 |
|---|---|---|
| `cursor:pointer` / `default` / `wait` / `grab` / `*-resize` … | `cursor: <值>` | 全量 34 值(`auto` `none` `context-menu` `help` `progress` `cell` `crosshair` `text` `vertical-text` `alias` `copy` `move` `no-drop` `not-allowed` `grabbing` `all-scroll` `col-resize` `row-resize` `*-resize`×12 方向 `zoom-in` `zoom-out`)+ 全局关键字 |
| `cursor:[url(c.png)_4_4,auto]` | `cursor: url(c.png) 4 4,auto` | url 光标 + `<x> <y>` 热点 + 回退 |
| `cursor:[url(hand.cur)]` | `cursor: url(hand.cur)` | 任意值(自定义光标) |
| `cursor:$x` | `cursor: var(--x)` | css-var |

### `field-sizing:` → `field-sizing`

| 名称 | 结果 | 说明 |
|---|---|---|
| `field-sizing:fixed` / `content` | `field-sizing: <值>` | 全部值集 + 全局关键字 |
| `field-sizing:[foo]` | `field-sizing: foo` | 任意值 |
| `field-sizing:$x` | `field-sizing: var(--x)` | css-var 兜底 |

### `pointer-events:` → `pointer-events`

| 名称 | 结果 | 说明 |
|---|---|---|
| `pointer-events:auto` / `none` / `all` | `pointer-events: <值>` | + 全局关键字 |
| `pointer-events:visiblePainted` / `visibleFill` / `visibleStroke` / `visible` / `painted` / `fill` / `stroke` / `bounding-box` | `pointer-events: <值>` | SVG 全集 |
| `pointer-events:$x` | `pointer-events: var(--x)` | 任意值/变量兜底 |

### `resize:` → `resize`

| 名称 | 结果 | 说明 |
|---|---|---|
| `resize:none` / `both` / `horizontal` / `vertical` / `block` / `inline` | `resize: <值>` | 标准值 + 全局关键字 |
| `resize:x` | `resize: horizontal` | 简写(valueMap) |
| `resize:y` | `resize: vertical` | 简写(valueMap) |
| `resize:$x` | `resize: var(--x)` | 任意值/变量兜底 |

### `touch-action:` → `touch-action`

| 名称 | 结果 | 说明 |
|---|---|---|
| `touch-action:auto` / `none` / `pan-x` / `pan-y` / `pan-left` / `pan-right` / `pan-up` / `pan-down` / `pinch-zoom` / `manipulation` | `touch-action: <值>` | + 全局关键字 |
| `touch-action:[pan-x_pan-y]` | `touch-action: pan-x pan-y` | 任意值,`_` → 空格 |
| `touch-action:$x` | `touch-action: var(--x)` | css-var |

### `user-select:` → `user-select`

| 名称 | 结果 | 说明 |
|---|---|---|
| `user-select:auto` / `text` / `none` / `contain` / `all` | `user-select: <值>` | + 全局关键字 |
| `user-select:[foo]` | `user-select: foo` | 任意值 |
| `user-select:$x` | `user-select: var(--x)` | css-var 兜底 |

### `user-drag:` → `user-drag`

| 名称 | 结果 | 说明 |
|---|---|---|
| `user-drag:auto` / `element` / `none` | `user-drag: <值>` | 输出无前缀属性,浏览器前缀交给 PostCSS;+ 全局关键字 |
| `user-drag:$x` | `user-drag: var(--x)` | 任意值/变量兜底 |

### `caret-shape:` → `caret-shape`

| 名称 | 结果 | 说明 |
|---|---|---|
| `caret-shape:auto` / `bar` / `block` / `underscore` | `caret-shape: <值>` | 全部值集 + 全局关键字 |
| `caret-shape:[foo]` | `caret-shape: foo` | 任意值 |
| `caret-shape:$x` | `caret-shape: var(--x)` | css-var(`.global` 兜底) |

### `caret-animation:` / `interactivity:` → UI interaction longhands

| 名称 | 结果 | 说明 |
|---|---|---|
| `caret-animation:auto` / `manual` | `caret-animation: <值>` | 控制插入光标动画 |
| `interactivity:auto` / `inert` | `interactivity: <值>` | 控制元素子树是否参与交互 |
| `caret-animation:$x` / `interactivity:$x` / 全局关键字 | `<property>: …` | css-var / 全局兜底 |

### `interest-delay:` / `interest-delay-start:` / `interest-delay-end:` → interest delays

| 名称 | 结果 | 说明 |
|---|---|---|
| `interest-delay:200` | `interest-delay: 200ms` | 裸数字按时间解析,与 transition/animation delay 一致 |
| `interest-delay:normal` | `interest-delay: normal` | 标准关键字 |
| `interest-delay:[120ms_400ms]` | `interest-delay: 120ms 400ms` | shorthand 双时间值用任意值 |
| `interest-delay-start:150` / `interest-delay-end:[0.4s]` | `interest-delay-start: 150ms` / `interest-delay-end: 0.4s` | longhand |
| `interest-delay:$x` / 全局关键字 | `interest-delay: …` | css-var / 全局兜底 |

### `nav-up:` / `nav-right:` / `nav-down:` / `nav-left:` → spatial navigation

| 名称 | 结果 | 说明 |
|---|---|---|
| `nav-up:auto` | `nav-up: auto` | 自动空间导航 |
| `nav-right:[#next_current]` | `nav-right: #next current` | 目标选择器/关键字组合用任意值;裸 `next` 不输出 |
| `nav-down:$target` / `nav-left:inherit` | `nav-down: var(--target)` / `nav-left: inherit` | css-var / 全局兜底 |

### `spatial-navigation-contain:` / `spatial-navigation-action:` / `spatial-navigation-function:` → CSS Spatial Navigation

| 名称 | 结果 | 说明 |
|---|---|---|
| `spatial-navigation-contain:auto` / `contain` | `spatial-navigation-contain: <值>` | 控制是否建立 spatial navigation container |
| `spatial-navigation-action:auto` / `focus` / `scroll` | `spatial-navigation-action: <值>` | 控制方向键请求在滚动容器中移动焦点还是滚动 |
| `spatial-navigation-function:normal` / `grid` | `spatial-navigation-function: <值>` | 选择普通距离算法或网格导向算法 |
| `$x` / 全局关键字 | `<property>: …` | css-var / 全局兜底 |

### `dynamic-range-limit:` → CSS Color HDR dynamic range

| 名称 | 结果 | 说明 |
|---|---|---|
| `dynamic-range-limit:standard` | `dynamic-range-limit: standard` | 把 HDR 高光限制到 reference white,接近 SDR 输出 |
| `dynamic-range-limit:no-limit` | `dynamic-range-limit: no-limit` | 允许 HDR 内容使用可用显示 headroom |
| `dynamic-range-limit:constrained` | `dynamic-range-limit: constrained` | 保留部分 HDR 高光,让 SDR/HDR 混合内容更舒适 |
| `dynamic-range-limit:[dynamic-range-limit-mix(standard_40%,no-limit_60%)]` | `dynamic-range-limit: dynamic-range-limit-mix(standard 40%,no-limit 60%)` | 函数/组合值用 bracket escape;`_` → 空格 |
| `dynamic-range-limit:$hdr` / 全局关键字 | `dynamic-range-limit: var(--hdr)` / `inherit` | css-var / 全局兜底 |

### `window-drag:` → `window-drag`

| 名称 | 结果 | 说明 |
|---|---|---|
| `window-drag:none` / `move` | `window-drag: <值>` | 控制支持环境中的窗口拖拽区域 |
| `window-drag:$x` / 全局关键字 | `window-drag: …` | css-var / 全局兜底 |

### `print-color-adjust:` → `print-color-adjust`

| 名称 | 结果 | 说明 |
|---|---|---|
| `print-color-adjust:economy` / `exact` | `print-color-adjust: <值>` | 全部值集 + 全局关键字 |
| `print-color-adjust:[foo]` | `print-color-adjust: foo` | 任意值 |
| `print-color-adjust:$x` | `print-color-adjust: var(--x)` | css-var(`.global` 兜底) |

### `accent-color:` → `accent-color`

| 名称 | 结果 | 说明 |
|---|---|---|
| `accent-color:blue-800` | `accent-color: var(--color-blue-800)` | 调色板;`accent-color:` 是简写 |
| `accent-color:auto` / `#fff` / `current` | `accent-color: auto` / `#fff` / `currentColor` | CSS 关键字裸值透传 / `current` 别名 |
| `accent-color:blue-800/50` | `accent-color: color-mix(in oklab, var(--color-blue-800) 50%, transparent)` | `/NN` 透明度 |

复用 `colorHandler`,共用颜色语法,详见 ## Colors。

### `caret-color:` → `caret-color`

| 名称 | 结果 | 说明 |
|---|---|---|
| `caret-color:blue-800` | `caret-color: var(--color-blue-800)` | 调色板;`caret-color:` 是简写 |
| `caret-color:auto` / `transparent` / `current` | `caret-color: auto` / `transparent` / `currentColor` | CSS 关键字裸值 / `current` 别名 |
| `caret-color:blue-800/50` | `caret-color: color-mix(in oklab, …)` | `/NN` 透明度 |

与 `accent-color` 完全平行,共用颜色语法,详见 ## Colors。

---

## Speech

CSS Speech 1 的属性面向 aural rendering 与 speech synthesis。TeaCSS 使用 W3C property 全名前缀,避免把语音媒体的旧 CSS2 aural 语法混进常规视觉属性。

### `pause:` / `pause-before:` / `pause-after:` → aural pause boundaries

| 名称 | 结果 | 说明 |
|---|---|---|
| `pause:medium` / `pause-before:strong` / `pause-after:none` | `pause: medium` / `pause-before: strong` / `pause-after: none` | W3C 关键字:`none` `x-weak` `weak` `medium` `strong` `x-strong` + 全局关键字 |
| `pause:200` / `pause-before:1s` | `pause: 200ms` / `pause-before: 1s` | 裸数字按非负时间解析为 ms;负时间不输出 |
| `pause:[30ms_40ms]` | `pause: 30ms 40ms` | shorthand 双时间值用任意值,`_` → 空格 |
| `pause:$boundary` / `pause:inherit` | `pause: var(--boundary)` / `pause: inherit` | css-var / 全局关键字 |

### `rest:` / `rest-before:` / `rest-after:` → inner aural rests

| 名称 | 结果 | 说明 |
|---|---|---|
| `rest:weak` / `rest-before:x-weak` / `rest-after:x-strong` | `rest: weak` / `rest-before: x-weak` / `rest-after: x-strong` | 与 `pause*` 相同的边界关键字集 |
| `rest:120` / `rest-after:1s` | `rest: 120ms` / `rest-after: 1s` | 裸数字按非负时间解析为 ms;负时间不输出 |
| `rest:[80ms_120ms]` / `rest:$space` | `rest: 80ms 120ms` / `rest: var(--space)` | 任意双值 / css-var |

### `cue:` / `cue-before:` / `cue-after:` → aural cues

| 名称 | 结果 | 说明 |
|---|---|---|
| `cue:none` / `cue-before:none` / `cue-after:none` | `<property>: none` | 清除对应 audio cue |
| `cue-before:url(#chime)` | `cue-before: url(#chime)` | 直接 URL 透传 |
| `cue-before:[url(#chime)_-3dB]` / `cue-after:[url(#chime)_+3dB]` | `cue-before: url(#chime) -3dB` / `cue-after: url(#chime) +3dB` | URL + `<decibel>` 组合值用任意值 |
| `cue:[url(#chime)_none]` / `cue:$cue` / `cue:initial` | `cue: url(#chime) none` / `var(--cue)` / `initial` | shorthand 双值 / css-var / 全局关键字 |

### `speak:` / `speak-as:` → speech inclusion and pronunciation

| 名称 | 结果 | 说明 |
|---|---|---|
| `speak:auto` / `speak:never` / `speak:always` | `speak: <值>` | 控制元素是否参与 aural rendering |
| `speak-as:normal` / `spell-out` / `digits` / `literal-punctuation` / `no-punctuation` | `speak-as: <值>` | 控制文本如何发音 |
| `speak-as:[spell-out_digits]` / `[digits_literal-punctuation]` | `speak-as: spell-out digits` / `digits literal-punctuation` | 组合值走任意值 |
| `speak:$mode` / `speak-as:unset` | `speak: var(--mode)` / `speak-as: unset` | css-var / 全局关键字 |

### `voice-*:` → speech synthesis voice controls

| 名称 | 结果 | 说明 |
|---|---|---|
| `voice-balance:left` / `center` / `right` / `leftwards` / `rightwards` | `voice-balance: <值>` | 声像平衡关键字 |
| `voice-balance:-50` / `0` / `50` | `voice-balance: <number>` | 仅接受 -100 到 100 的裸数字 |
| `voice-duration:auto` / `voice-duration:500` / `voice-duration:1.25s` | `voice-duration: auto` / `500ms` / `1.25s` | `auto` 或非负时间 |
| `voice-family:male` / `female` / `neutral` / `preserve` | `voice-family: <值>` | 标准 generic voice 与 preserve |
| `voice-family:[announcer,_old_male]` | `voice-family: announcer, old male` | 具名 voice family 与列表用任意值表达 |
| `voice-pitch:medium` / `voice-range:low` | `<property>: <值>` | pitch/range 关键字:`x-low` `low` `medium` `high` `x-high` |
| `voice-pitch:+2st` / `voice-range:50%` / `voice-pitch:[200Hz_absolute]` | `<property>: <值>` | 接受 `<frequency>`、`<semitones>`、百分比、组合任意值 |
| `voice-rate:normal` / `slow` / `fast` / `voice-rate:120` | `voice-rate: normal` / `slow` / `fast` / `120%` | 裸数字转百分比;负值不输出 |
| `voice-stress:normal` / `strong` / `moderate` / `none` / `reduced` | `voice-stress: <值>` | 语音重音强度 |
| `voice-volume:silent` / `soft` / `loud` / `voice-volume:-6dB` / `[soft_-3dB]` | `voice-volume: <值>` | 静音/音量关键字、dB、组合任意值 |

---

## SVG

### `fill-color:` → `fill`

| 名称 | 结果 | 说明 |
|---|---|---|
| `fill-color:none` | `fill-color: none` | 优先匹配的字面规则 |
| `fill-color:red-800` / `current` / `[#abc]` / `$x` / `red-800/50` / `[url(#g)]` / `context-fill` | `fill-color: <paint>` | W3C `<paint>` 全集:整套颜色语法 + `url` + SVG2 `context-fill`/`context-stroke`;非数值 ident 宽松透传 |

复用 `colorHandler`,共用颜色语法,详见 ## Colors。

### `stroke-color:` → `stroke`(SVG paint)

`stroke-color:` 1:1 对应 `stroke` paint 属性,且**只收 paint**(颜色 / `none` / `url()` / `context-*` / 转义口);**宽度走 `stroke-width:`**(v00.01)。比 `fill-color:`(原样透传)更严格。

| 名称 | 结果 | 说明 |
|---|---|---|
| `stroke-color:none` | `stroke-color: none` | 字面规则 |
| `stroke-color:blue-800` / `current` / `#abc` / `context-stroke` | `stroke-color: <paint>` | 整套颜色语法 + paint 关键字 + `url`(`url(#g)` / `[url(#g)]`)|
| `stroke-color:blue-800/50` | `stroke-color: color-mix(…)` | `/NN` 透明度 |
| `stroke-color:$x` / `[…]` / 全局 | `stroke-color: <值>` | css-var / 任意值 / 全局是显式转义口,正常产出 |
| `stroke-color:2` / `stroke-color:foobar` | (空) | 非 paint(裸宽度 / 未知 ident)不产出;要宽度写 `stroke-width:2` |

颜色共用语法,详见 ## Colors。(`stroke-color:` 现与 `stroke-color:` 等价,属冗余别名,留待缩写去重轮移除。)

### `stroke-width:` → `stroke-width`

| 名称 | 结果 | 说明 |
|---|---|---|
| `stroke-width:2` | `stroke-width: 2` | 裸数值 |
| `stroke-width:1/2` | `stroke-width: 50%` | 分数 → 百分比 |
| `stroke-width:[2px]` / `$x` | `stroke-width: 2px` / `var(--x)` | 长度任意值/变量/全局 |

### `stroke-dasharray:` → `stroke-dasharray`

| 名称 | 结果 | 说明 |
|---|---|---|
| `stroke-dasharray:4` | `stroke-dasharray: 4` | 数值 |
| `stroke-dasharray:none` | `stroke-dasharray: none` | `none` 关键字 |
| `stroke-dasharray:[4_2]` | `stroke-dasharray: 4 2` | 列表任意值,`_` → 空格 |
| `stroke-dasharray:$x` | `stroke-dasharray: var(--x)` | 变量/全局兜底 |

### `stroke-dashoffset:` → `stroke-dashoffset`

| 名称 | 结果 | 说明 |
|---|---|---|
| `stroke-dashoffset:2` | `stroke-dashoffset: 2px` | 裸数值带单位 → `px` |
| `stroke-dashoffset:[2px]` / `[5%]` | `stroke-dashoffset: 2px` / `5%` | 长度/百分比任意值 |
| `stroke-dashoffset:$x` | `stroke-dashoffset: var(--x)` | 变量/全局兜底 |

### `stroke-linecap:` → `stroke-linecap`

| 名称 | 结果 | 说明 |
|---|---|---|
| `stroke-linecap:butt` / `round` / `square` | `stroke-linecap: <值>` | 标准枚举 + 全局关键字 |
| `stroke-linecap:[foo]` | `stroke-linecap: foo` | 任意值 |
| `stroke-linecap:$x` | `stroke-linecap: var(--x)` | css-var 兜底 |

### `stroke-linejoin:` → `stroke-linejoin`

| 名称 | 结果 | 说明 |
|---|---|---|
| `stroke-linejoin:miter` / `round` / `bevel` / `arcs` / `miter-clip` | `stroke-linejoin: <值>` | 标准枚举 + 全局关键字 |
| `stroke-linejoin:[foo]` | `stroke-linejoin: foo` | 任意值 |
| `stroke-linejoin:$x` | `stroke-linejoin: var(--x)` | css-var 兜底 |

### `fill-rule:` → `fill-rule`

| 名称 | 结果 | 说明 |
|---|---|---|
| `fill-rule:nonzero` / `evenodd` | `fill-rule: <值>` | `nonzero \| evenodd` 枚举 + 全局关键字 |
| `fill-rule:[foo]` | `fill-rule: foo` | 任意值 |
| `fill-rule:$x` | `fill-rule: var(--x)` | css-var 兜底 |

### `clip-rule:` → `clip-rule`

| 名称 | 结果 | 说明 |
|---|---|---|
| `clip-rule:nonzero` / `evenodd` | `clip-rule: <值>` | 与 `fill-rule` 共用值集 + 全局关键字 |
| `clip-rule:[foo]` | `clip-rule: foo` | 任意值 |
| `clip-rule:$x` | `clip-rule: var(--x)` | css-var 兜底 |

### `paint-order:` → `paint-order`

| 名称 | 结果 | 说明 |
|---|---|---|
| `paint-order:normal` / `fill` / `stroke` / `markers` | `paint-order: <值>` | 单关键字枚举 + 全局关键字 |
| `paint-order:[stroke_fill]` | `paint-order: stroke fill` | 组合走任意值,`_` → 空格 |
| `paint-order:$x` | `paint-order: var(--x)` | css-var 兜底 |

### `svg-marker-start:` / `svg-marker-mid:` / `svg-marker-end:` → SVG vertex markers

| 名称 | 结果 | 说明 |
|---|---|---|
| `svg-marker-start:none` / `svg-marker-mid:none` / `svg-marker-end:none` | `marker-*: none` | 不绘制对应顶点 marker |
| `svg-marker-start:url(#arrow-start)` | `marker-start: url(#arrow-start)` | 直写 SVG `<marker>` URL 引用;`marker-mid` 作用于中间顶点,`marker-end` 作用于最终顶点 |
| `svg-marker-mid:[url(#marker-dot)]` | `marker-mid: url(#marker-dot)` | 任意值入口,适合需要完整控制 URL 语法时使用 |
| `svg-marker-end:$marker` | `marker-end: var(--marker)` | CSS 变量和全局关键字走动态兜底 |

### `fill-opacity:` → `fill-opacity`

| 名称 | 结果 | 说明 |
|---|---|---|
| `fill-opacity:0.5` | `fill-opacity: 0.5` | 裸小数原样保留 |
| `fill-opacity:50` | `fill-opacity: 50%` | 其余数值 → `%`(同 `opacity:`) |
| `fill-opacity:[…]` / `$x` | `fill-opacity: <值>` | 任意值/变量/全局。`stroke-opacity:` 同款逻辑 |

### `stroke-miterlimit:` → `stroke-miterlimit`

| 名称 | 结果 | 说明 |
|---|---|---|
| `stroke-miterlimit:1` / `4` / `10` | `stroke-miterlimit: <值>` | 裸数值(CSS 默认 `4`) |
| `stroke-miterlimit:[…]` / `$x` / 全局关键字 | `stroke-miterlimit: …` | 任意值 / css-var / 全局兜底 |

---

## Rendering

### `will-change:` → `will-change`

| 名称 | 结果 | 说明 |
|---|---|---|
| `will-change:auto` / `scroll` / `contents` / `transform` | `will-change: <值>` | `scroll` → `scroll-position`(valueMap);+ 全局关键字 |
| `will-change:scroll-position` / `opacity` / `top` … | `will-change: <值>` | 裸 `<custom-ident>`(属性名)直接透传 |
| `will-change:[transform,opacity]` / `$x` | `will-change: transform,opacity` / `var(--x)` | 逗号列表 / 变量 |

### `text-rendering:` → `text-rendering`

| 名称 | 结果 | 说明 |
|---|---|---|
| `text-rendering:auto` / `optimizeSpeed` / `optimizeLegibility` / `geometricPrecision` | `text-rendering: <值>` | + 全局关键字 |
| `text-rendering:speed` / `legibility` / `precision` | `text-rendering: optimizeSpeed` / `optimizeLegibility` / `geometricPrecision` | 简写别名(valueMap) |
| `text-rendering:$x` | `text-rendering: var(--x)` | 任意值/变量兜底 |

### `image-rendering:` → `image-rendering`

| 名称 | 结果 | 说明 |
|---|---|---|
| `image-rendering:auto` | `image-rendering: auto` | |
| `image-rendering:edge` | `image-rendering: crisp-edges` | `edge` 是 `crisp-edges` 别名(valueMap) |
| `image-rendering:crisp-edges` | `image-rendering: crisp-edges` | 标准值直接写 |
| `image-rendering:pixelated` | `image-rendering: pixelated` | |
| `image-rendering:smooth` | `image-rendering: smooth` | |
| `image-rendering:high-quality` | `image-rendering: high-quality` | + 全局关键字 |
| `image-rendering:$x` | `image-rendering: var(--x)` | 任意值/变量兜底 |

### `image-resolution:` → `image-resolution`

| 名称 | 结果 | 说明 |
|---|---|---|
| `image-resolution:from-image` | `image-resolution: from-image` | 使用图片文件自身的分辨率 metadata |
| `image-resolution:1dppx` / `2dppx` / `96dpi` / `300dpi` | `image-resolution: <resolution>` | 常见屏幕/打印分辨率 |
| `image-resolution:[from-image_snap]` / `[from-image_300dpi]` / `[300dpi_snap]` | `image-resolution: from-image snap` / `from-image 300dpi` / `300dpi snap` | 组合值用 bracket,下划线转空格 |
| `image-resolution:$x` / 全局关键字 | `image-resolution: var(--x)` / 全局 | css-var / 全局兜底 |

### `image-orientation:` → `image-orientation`

| 名称 | 结果 | 说明 |
|---|---|---|
| `image-orientation:from-image` / `none` | `image-orientation: <值>` | 静态枚举(`from-image` 遵循 EXIF 方向) |
| `image-orientation:[90deg]` / `[flip]` / `[90deg_flip]` | `image-orientation: 90deg` / `flip` / `90deg flip` | `[<angle>? flip?]` 经任意值(`_`→空格) |
| `image-orientation:$x` / 全局关键字 | `image-orientation: …` | css-var / 全局兜底 |

### `view-transition-name:` → `view-transition-name`

| 名称 | 结果 | 说明 |
|---|---|---|
| `view-transition-name:none` | `view-transition-name: none` | 字面关键字 |
| `view-transition-name:header` | `view-transition-name: header` | `<custom-ident>` 裸值 `?? v` 透传 |
| `view-transition-name:[a]` / `$x` / 全局关键字 | `view-transition-name: …` | 任意值 / css-var / 全局兜底 |

### `view-transition-class:` / `view-transition-group:` / `view-transition-scope:` → View Transitions L2

| 名称 | 结果 | 说明 |
|---|---|---|
| `view-transition-class:none` / `card` | `view-transition-class: <值>` | `none` 或自定义 ident;多 class 用 `[…]` |
| `view-transition-class:[card_featured]` | `view-transition-class: card featured` | 多个自定义 ident |
| `view-transition-group:normal` / `contain` / `nearest` / `gallery` | `view-transition-group: <值>` | 枚举 + 自定义 ident |
| `view-transition-scope:none` / `all` | `view-transition-scope: <值>` | 范围枚举;未枚举裸值不输出 |
| `view-transition-*: $x` / 全局关键字 | `<property>: …` | css-var / 全局兜底 |

---

## A11y

### `forced-color-adjust:` → `forced-color-adjust`

| 名称 | 结果 | 说明 |
|---|---|---|
| `forced-color-adjust:auto` / `none` / `preserve-parent-color` | `forced-color-adjust: <值>` | `preserve-parent-color` 为 L2 值(实验);+ 全局关键字 |

### `sr:` → 视觉隐藏工具

| 名称 | 结果 | 说明 |
|---|---|---|
| `sr:only` / `sr:only` | `position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip:rect(0,0,0,0); white-space:nowrap; border-width:0` | 屏幕阅读器可读、视觉隐藏(固定声明组);`sr:` 是简写 |
| `sr:visible` / `sr:visible` | `position:static; width:auto; height:auto; padding:0; margin:0; overflow:visible; clip:auto; white-space:normal` | 取消隐藏 |
