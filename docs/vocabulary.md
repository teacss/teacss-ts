# TeaCSS preset-standard 词汇表

`presetStandard` 的词条总表。每条记录 **名称 → 结果 → 说明**。

- 语法以 proposal-v0 为准(冒号 `property:value`、`@cond` 条件、`!` important)。
- 所有词条均支持 `@cond` 与 `!important`(走现有管线),下表不再逐条标注。
- 所有标准 CSS 属性均接受全局关键字(`inherit` / `initial` / `revert` / `revert-layer` / `unset`),下表不再逐条标注;`transform:` / `text:` / `decoration:` 等重载前缀的 `<prefix>:inherit` 走各自的动态兜底属性。
- 覆盖完整的 CSS utility 词汇 + 背景/遮罩渐变引擎。

---

## Colors

| 名称 | 结果 | 说明 |
|---|---|---|
| `text-color:red-09` / `text:red-09` | `color: var(--color-red-09)` | 调色板 `name-NN` → CSS 变量;`color` 全称 `text-color:`、缩写 `text:` |
| `bg-color:blue-09` / `bg:blue-09` | `background-color: var(--color-blue-09)` | 全称 `bg-color:`、缩写 `bg:`(整套颜色语法);本组 `bg` 替代 `background`,无 `background-*` 拼写前缀;`bg:` 重载,位置关键字优先、颜色兜底;**`bg:` 不处理全局(`bg:inherit` 无输出,歧义),全局用 `bg-color:`/`bg-position:`** |
| `text:#fff` / `bg:rgb(...)` / `text:transparent` | 原值 | 裸值透传 |
| `text:current` | `color: currentColor` | `current` 简写 |
| `text:[var(--x)]` / `text:$x` | `color: var(--x)` | 任意值 / `$` css-var 简写 |
| `text:red-09/50` | `color: color-mix(in oklab, var(--color-red-09) 50%, transparent)` | `/NN`(0–100)透明度,oklab 混合;`()` 内的 `/` 不算分隔 |
| `text:red-20` | （无输出） | `red` 是已知调色板族但 step 不存在 → 非法引用,不产出 |

所有颜色规则(`c` `bg` `accent` `caret` `text` `decoration` `fill` `stroke` `border-color` …)共用此语法。

## Interactivity

### `appearance:` → `appearance`

| 名称 | 结果 | 说明 |
|---|---|---|
| `appearance:none` / `auto` / `base` / `base-select` / `textfield` / `menulist-button` / `button` / `searchfield` / `textarea` / `push-button` / `slider-horizontal` / `checkbox` / `radio` / `square-button` / `menulist` / `listbox` / `meter` / `progress-bar` | `appearance: <值>` | W3C 全量值集 + 全局关键字 |
| `appearance:[foo]` | `appearance: foo` | 任意值兜底 |
| `appearance:[bar_baz]` | `appearance: bar baz` | `_` → 空格 |
| `appearance:$x` | `appearance: var(--x)` | css-var |

### `accent-color:` / `accent:` → `accent-color`

| 名称 | 结果 | 说明 |
|---|---|---|
| `accent:blue-09` | `accent-color: var(--color-blue-09)` | 调色板;`accent:` 是简写 |
| `accent:auto` | `accent-color: auto` | CSS 关键字裸值透传 |
| `accent:#fff` / `rgb(...)` | 原值 | 裸值透传 |
| `accent:current` | `accent-color: currentColor` | `current` 别名 |
| `accent:[#abc]` | `accent-color: #abc` | 任意值 |
| `accent:$x` | `accent-color: var(--x)` | css-var(`$x,fallback` → `var(--x, fallback)`) |
| `accent:blue-09/50` | `accent-color: color-mix(in oklab, var(--color-blue-09) 50%, transparent)` | `/NN` 透明度 |

复用 `colorHandler`,继承整套颜色语法(同 `text:`/`bg:`)。

### `caret-color:` / `caret:` → `caret-color`

| 名称 | 结果 | 说明 |
|---|---|---|
| `caret:blue-09` | `caret-color: var(--color-blue-09)` | 调色板;`caret:` 是简写 |
| `caret:auto` | `caret-color: auto` | CSS 关键字 |
| `caret:transparent` / `#fff` | 原值 | 裸值透传 |
| `caret:current` | `caret-color: currentColor` | `current` 别名 |
| `caret:[#abc]` | `caret-color: #abc` | 任意值 |
| `caret:$x` | `caret-color: var(--x)` | css-var |
| `caret:blue-09/50` | `caret-color: color-mix(in oklab, …)` | `/NN` 透明度 |
| `caret-shape:bar` / `block` / `underscore` / `auto` | `caret-shape: <值>` | 枚举 + 兜底 |
| `print-color-adjust:economy` / `exact` | `print-color-adjust: <值>` | 枚举 + 兜底 |

与 `accent-color` 完全平行,复用 `colorHandler`。

### `color-scheme:` / `scheme:` → `color-scheme`

| 名称 | 结果 | 说明 |
|---|---|---|
| `color-scheme:normal` / `dark` / `light` | `color-scheme: <值>` | `scheme:` 是简写;+ 全局关键字 |
| `color-scheme:light-dark` / `dark-light` | `color-scheme: light dark` / `dark light` | 连字符 → 空格;顺序表偏好 |
| `color-scheme:only-dark` / `only-light` | `color-scheme: only dark` / `only light` | 连字符 → 空格 |
| `color-scheme:[light_dark_only]` | `color-scheme: light dark only` | 任意组合 / `<custom-ident>`,`_` → 空格 |
| `color-scheme:$x` | `color-scheme: var(--x)` | 变量兜底 |

### `cursor:` → `cursor`

| 名称 | 结果 | 说明 |
|---|---|---|
| `cursor:pointer` / `default` / `wait` / … | `cursor: <值>` | 全量 36 值(`auto` `default` `none` `context-menu` `help` `pointer` `progress` `wait` `cell` `crosshair` `text` `vertical-text` `alias` `copy` `move` `no-drop` `not-allowed` `grab` `grabbing` `all-scroll` `*-resize`×14 `zoom-in` `zoom-out`)+ 全局关键字 |
| `cursor:[url(c.png)_4_4,auto]` | `cursor: url(c.png) 4 4,auto` | url 光标 + `<x> <y>` 热点 + 回退 |
| `cursor:[url(hand.cur)]` | `cursor: url(hand.cur)` | 任意值(自定义光标) |
| `cursor:$x` | `cursor: var(--x)` | css-var |

### `field-sizing:` → `field-sizing`

| 名称 | 结果 | 说明 |
|---|---|---|
| `field-sizing:fixed` / `content` | `field-sizing: <值>` | + 全局关键字 |
| `field-sizing:$x` | `field-sizing: var(--x)` | 任意值/变量兜底 |

### `pointer-events:` → `pointer-events`

| 名称 | 结果 | 说明 |
|---|---|---|
| `pointer-events:auto` / `none` | `pointer-events: <值>` | |
| `pointer-events:visiblePainted` / `visibleFill` / `visibleStroke` / `visible` / `painted` / `fill` / `stroke` / `all` / `bounding-box` | `pointer-events: <值>` | SVG 全集 |
| `pointer-events:$x` | `pointer-events: var(--x)` | 任意值/变量兜底 |

### `resize:` → `resize`

| 名称 | 结果 | 说明 |
|---|---|---|
| `resize:none` / `both` / `horizontal` / `vertical` / `block` / `inline` | `resize: <值>` | 标准值 |
| `resize:x` | `resize: horizontal` | 简写(valueMap) |
| `resize:y` | `resize: vertical` | 简写(valueMap) |
| `resize:$x` | `resize: var(--x)` | 任意值/变量兜底 |

### `touch-action:` → `touch-action`

| 名称 | 结果 | 说明 |
|---|---|---|
| `touch-action:auto` / `none` / `pan-x` / `pan-y` / `pan-left` / `pan-right` / `pan-up` / `pan-down` / `pinch-zoom` / `manipulation` | `touch-action: <值>` | + 全局关键字 |
| `touch-action:[pan-x_pan-y]` | `touch-action: pan-x pan-y` | 任意值,多值 `_` → 空格 |
| `touch-action:$x` | `touch-action: var(--x)` | css-var |

### `user-select:` → `user-select`

| 名称 | 结果 | 说明 |
|---|---|---|
| `user-select:auto` / `text` / `none` / `contain` / `all` | `user-select: <值>` | + 全局关键字 |
| `user-select:$x` | `user-select: var(--x)` | 任意值/变量兜底 |

### `user-drag:` → `user-drag`

| 名称 | 结果 | 说明 |
|---|---|---|
| `user-drag:auto` / `element` / `none` | `user-drag: <值>` | 输出无前缀属性,浏览器前缀交给 PostCSS;+ 全局关键字 |
| `user-drag:$x` | `user-drag: var(--x)` | 任意值/变量兜底 |

## Optimization

### `will-change:` → `will-change`

| 名称 | 结果 | 说明 |
|---|---|---|
| `will-change:auto` / `scroll` / `contents` / `transform` | `will-change: <值>` | `scroll` → `scroll-position`(valueMap);+ 全局关键字 |
| `will-change:scroll-position` / `opacity` / `top` … | `will-change: <值>` | 裸 `<custom-ident>`(属性名)直接透传 |
| `will-change:[transform,opacity]` / `$x` | `will-change: transform,opacity` / `var(--x)` | 逗号列表 / 变量 |

### `contain:` → `contain`

| 名称 | 结果 | 说明 |
|---|---|---|
| `contain:none` / `strict` / `content` / `size` / `inline-size` / `layout` / `style` / `paint` | `contain: <值>` | + 全局关键字 |
| `contain:[layout_paint]` | `contain: layout paint` | 任意值,多值 `_` → 空格 |
| `contain:$x` | `contain: var(--x)` | css-var |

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

### `font-smoothing:` / `fsm:` → `-webkit-font-smoothing` + `-moz-osx-font-smoothing`

| 名称 | 结果 | 说明 |
|---|---|---|
| `font-smoothing:antialiased` / `fsm:antialiased` | `-webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale` | 全名 + `fsm:` 简写;无标准属性,发射厂商前缀对 |
| `font-smoothing:subpixel-antialiased` | `-webkit-font-smoothing: auto; -moz-osx-font-smoothing: auto` | 固定双声明,无兜底 |

### `font-synthesis:` / `fsn:` → `font-synthesis`

| 名称 | 结果 | 说明 |
|---|---|---|
| `font-synthesis:` / `fsn:` | `font-synthesis: <值>` | 全名 + `fsn:` 简写;`none` / `weight`·`style`·`small-caps`·`position` / 组合走 `[weight_style]` / `$var` / 全局 |

## Scroll

### `scroll-behavior:` / `scroll:` → `scroll-behavior`

| 名称 | 结果 | 说明 |
|---|---|---|
| `scroll-behavior:auto` / `smooth` | `scroll-behavior: <值>` | `scroll:` 是简写;+ 全局关键字。`instant` 是 JS scrollIntoView 的值,非 CSS 关键字 → 不生成 |
| `scroll-behavior:$x` / `[…]` / `scroll:$x` | `scroll-behavior: var(--x)` | 任意值/变量兜底,全名与 `scroll:` 简写均可 |

### `overscroll-behavior:` / `overscroll:` (+ `-x` / `-y`)

| 名称 | 结果 | 说明 |
|---|---|---|
| `overscroll-behavior:auto` / `contain` / `none` | `overscroll-behavior: <值>` | `overscroll:` 是简写 |
| `overscroll-x:none` / `overscroll-behavior-x:none` | `overscroll-behavior-x: none` | x 轴 |
| `overscroll-y:auto` / `overscroll-behavior-y:auto` | `overscroll-behavior-y: auto` | y 轴 |
| `overscroll-behavior:$x` / `overscroll:$x` / `overscroll-x:$x` / `overscroll-y:[…]` | `overscroll-behavior*: var(--x)` | 全名、`overscroll:` 简写、x/y 轴均有 `[…]`/`$var` 兜底 |
| `overscroll-behavior:[contain_auto]` | `overscroll-behavior: contain auto` | 双值简写(x y)走任意值 |

### `scroll-snap-type:` / `snap-type:` → `scroll-snap-type`

| 名称 | 结果 | 说明 |
|---|---|---|
| `snap-type:none` / `x` / `y` / `both` / `block` / `inline` | `scroll-snap-type: <值>` | `snap-type:` 是简写(与 `snap-align` / `snap-stop` 一致) |
| `snap-type:x-mandatory` | `scroll-snap-type: x mandatory` | 轴-严格度,连字号 → 空格(valueMap) |
| `snap-type:both-proximity` | `scroll-snap-type: both proximity` | 同上 |
| `scroll-snap-type:$x` / `snap-type:$x` | `scroll-snap-type: var(--x)` | 任意值/变量兜底,两种前缀 |

### `scroll-snap-align:` / `snap-align:` → `scroll-snap-align`

| 名称 | 结果 | 说明 |
|---|---|---|
| `scroll-snap-align:none` / `start` / `end` / `center` | `scroll-snap-align: <值>` | `snap-align:` 是简写;+ 全局关键字 |
| `scroll-snap-align:[start_end]` / `$x` | `scroll-snap-align: start end` | 任意值兜底(双值 block inline) |

### `scroll-snap-stop:` / `snap-stop:` → `scroll-snap-stop`

| 名称 | 结果 | 说明 |
|---|---|---|
| `scroll-snap-stop:normal` / `always` | `scroll-snap-stop: <值>` | `snap-stop:` 是简写;+ 全局关键字;`$x`/`[…]` 兜底 |

### `scroll-m*:` → `scroll-margin*` · `scroll-p*:` → `scroll-padding*`

| 名称 | 结果 | 说明 |
|---|---|---|
| `scroll-m:4` | `scroll-margin: calc(var(--spacing) * 4)` | 数值走 spacing scale |
| `scroll-mt:2` / `scroll-mr` / `scroll-mb` / `scroll-ml` | `scroll-margin-top: …` 等 | 物理方向 |
| `scroll-mx:4` / `scroll-my:4` | `scroll-margin-inline` / `scroll-margin-block` | 轴方向 |
| `scroll-m:[10px]` | `scroll-margin: 10px` | 任意值 |
| `scroll-m:-4` | `scroll-margin: calc(var(--spacing) * -4)` | 负值写在值里 |
| `scroll-p:4` / `scroll-pt:2` / `scroll-px:4` … | `scroll-padding*` | 同 `scroll-m` |

镜像 `m:`/`p:`,复用 `directionSize`。

### scrollbar

| 名称 | 结果 | 说明 |
|---|---|---|
| `scrollbar-width:auto` / `thin` / `none` | `scrollbar-width: <值>` | + 全局关键字;`$x`/`[…]` 兜底 |
| `scrollbar-gutter:auto` / `stable` / `both-edges` | `scrollbar-gutter: <值>` | `both-edges` → `stable both-edges`;`$x`/`[…]` 兜底 |
| `scroll-timeline-name:--t` / `-axis:block` / `scroll-timeline:--t`(view- 同款 + `view-timeline-inset:`) | `scroll/view-timeline*: <值>` | 滚动驱动动画定义端;name `none`+dashed-ident 透传;axis `block`/`inline`/`x`/`y`;inset auto+长度 |
| `scrollbar-color:red-09` / `auto` / `[red_blue]` | `scrollbar-color: <thumb> <track>` | 颜色,复用 colorHandler;`auto` / 双色任意值 / `$var` |
| `scrollbar:auto` / `thin` / `none` | `scrollbar-width: <值>` | `scrollbar:` 重载缩写——宽度关键字 |
| `scrollbar:#abc` / `red-09` / `rgb(…)` / `current` / `red` / `transparent` | `scrollbar-color: <色>` | 明确颜色(hex/调色板/函数/current/CSS 命名色)→ thumb 色 |
| `scrollbar:stable` / `foobar` / `$x` / `[…]` / 全局 | (空) | 非颜色 ident / 歧义值不分派,用 `scrollbar-width:` / `scrollbar-color:` 显式前缀(颜色 `auto` 用 `scrollbar-color:auto`) |

## Accessibility

### `forced-color-adjust:` → `forced-color-adjust`

| 名称 | 结果 | 说明 |
|---|---|---|
| `forced-color-adjust:auto` / `none` / `preserve-parent-color` | `forced-color-adjust: <值>` | `preserve-parent-color` 为 L2 值(实验);+ 全局关键字 |

### `screen-reader:` / `sr:` → 视觉隐藏工具

| 名称 | 结果 | 说明 |
|---|---|---|
| `screen-reader:only` / `sr:only` | `position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip:rect(0,0,0,0); white-space:nowrap; border-width:0` | 屏幕阅读器可读、视觉隐藏(固定声明组);`sr:` 是简写 |
| `screen-reader:visible` / `sr:visible` | `position:static; width:auto; height:auto; padding:0; margin:0; overflow:visible; clip:auto; white-space:normal` | 取消隐藏 |

## Layout

### 枚举类

| 名称 | 结果 | 说明 |
|---|---|---|
| `columns:auto` / `1c`–`9c` / `<num>` | `columns: <值>` | `1c`–`9c` → `var(--container-Nc)`(消费 `theme.container`);任意值/`$x` |
| `column-span:none` / `all` | `column-span: <值>` | W3C `none`/`all`(多列布局);`[…]`/`$var`/全局走兜底 |
| `direction:ltr` / `rtl` | `direction: <值>` | W3C `ltr`/`rtl`;`[…]`/`$var`/全局走兜底 |
| `break-before:auto` / `avoid` / `always` / `all` / `avoid-page` / `page` / `left` / `right` / `recto` / `verso` / `avoid-column` / `column` / `avoid-region` / `region` | `break-before: <值>` | CSS Fragmentation L4 全集(generic/page/column/region)+ 全局关键字;`break-after:` 同值集 |
| `break-inside:auto` / `avoid` / `avoid-page` / `avoid-column` / `avoid-region` | `break-inside: <值>` | CSS Fragmentation L4 全集 + 全局关键字 |
| `box-decoration-break:slice` / `box:slice` / `clone` | `box-decoration-break: <值>` | `box:` 是简写;+ 全局关键字 |
| `box-sizing:border` / `content` | `box-sizing: border-box` / `content-box` | 别名(valueMap);字面 `border-box`/`content-box` 也可;+ 全局关键字 |
| `border-box` / `content-box`（裸类名） | `box-sizing: border-box` / `content-box` | 无需 `box-sizing:` 前缀,直接作为值 |
| `display:flex` / `grid` / `block` / … / `flow` / `ruby` / `ruby-*` / `hidden` | `display: <值>` | CSS Display L3 全量(含 ruby 系);`d:` 是简写;`hidden`→`none`;双值用 `[inline_flow-root]`;+ 全局关键字 / 任意值兜底 |
| `flex` / `block` / `grid` / `hidden` …（裸类名） | `display: <值>` | 非全局值的单值模式,无需 `display:` 前缀;`hidden`→`none`(裸 `none` 不用,用 `hidden`) |
| `float:left` / `right` / `none` / `start` / `end` | `float: <值>` | `start`/`end` → `inline-start`/`inline-end`(字面 `inline-start`/`inline-end` 也可);+ 全局关键字 |
| `clear:left` / `right` / `both` / `none` / `start` / `end` | `clear: <值>` | `start`/`end` → `inline-*`(字面 `inline-start`/`inline-end` 也可);+ 全局关键字 |
| `isolation:auto` / `isolate` | `isolation: <值>` | `iso:` 是简写;+ 全局关键字 |
| `object-fit:contain` / `cover` / `fill` / `none` / `scale-down` | `object-fit: <值>` | `object:` 是简写;+ 全局关键字 |
| `object-position:top-left` / `object:center` / … | `object-position: top left` / `center` / … | placement 关键字;`object:` 是简写(与 object-fit 共用,值集不重叠);任意值 / `$x` / 全局关键字 |
| `overflow:auto` / `hidden` / `clip` / `visible` / `scroll` / `overlay` | `overflow: <值>` | `overflow-x:` / `overflow-y:` 同值集;双值用 `[hidden_scroll]`;任意值 / `$x` / 全局关键字(三者均支持) |
| `position:static` / `fixed` / `absolute` / `relative` / `sticky` | `position: <值>` | + 全局关键字 |
| `static` / `fixed` / `absolute` / `relative` / `sticky`（裸类名） | `position: <值>` | 无需 `position:` 前缀,直接作为值 |
| `visibility:visible` / `hidden` / `collapse` | `visibility: <值>` | `vis:` 是简写;+ 全局关键字 |
| `z-index:auto` / `7` / `-5` / `100` | `z-index: <值>` | `z:` 是简写;裸整数(含负数)、`[…]` / `$x` / 全局关键字 |
| `container-type:normal` / `size` / `inline-size` | `container-type: <值>` | 容器查询**定义**端(查询端是 `@container-*` 条件);枚举 + `[…]`/`$var`/全局 |
| `container-name:none` / `sidebar` / `[a_b]` / `$x` | `container-name: <值>` | `none` + custom-ident(原样透传)+ `[…]`/`$var`/全局 |
| `overflow-anchor:auto` / `none` | `overflow-anchor: <值>` | 枚举 + 兜底 |
| `overflow-clip-margin:5` / `content-box` / `[10px]` | `overflow-clip-margin: <值>` | 裸数→px、box ident 透传、`[…]` |
| `anchor-name:--btn` / `position-anchor:--btn` / `position-area:[top_left]` | 锚点定位 | name `none`+dashed-ident;position-anchor `auto`+ident;position-area `none`+关键字(组合走 `[…]`)|

### `aspect-ratio:` / `aspect:` → `aspect-ratio`

| 名称 | 结果 | 说明 |
|---|---|---|
| `aspect:square` | `aspect-ratio: 1/1` | `aspect-ratio:` 是全名写法 |
| `aspect:video` | `aspect-ratio: 16/9` | |
| `aspect:16/9` / `1.5` | `aspect-ratio: 16/9` / `1.5` | 直接分数 / 单数值 |
| `aspect:[auto_16/9]` | `aspect-ratio: auto 16/9` | 任意值(auto + ratio 组合) |
| `aspect:auto` / `$x` | `aspect-ratio: auto` / `var(--x)` | |

### inset 定位边

| 名称 | 结果 | 说明 |
|---|---|---|
| `top:4` / `right:` / `bottom:` / `left:` | `top: calc(var(--spacing) * 4)` 等 | 单边,spacing scale |
| `inset:4` | `inset: calc(var(--spacing) * 4)` | 四边 |
| `inset-x:2` | `left` + `right` | |
| `inset-y:2` | `top` + `bottom` | |
| `start:4` / `end:4` | `inset-inline-start` / `inset-inline-end` | |
| `top:1x` / `left:-4` / `top:[10px]` / `top:$x` | 命名 scale / 负值 / 任意值 / 变量 | 整数与命名键走 spacing scale + 全局关键字 |
| `top:1/2` / `inset:full` | `top: 50%` / `inset: 100%` | 分数与 `full` 按定位惯例解析为**百分比**(非 spacing 倍数) |

## Sizing

`w:` `h:`、`min-w:` `max-w:` `min-h:` `max-h:`、`size:`(同时设宽高)、`min-size:` `max-size:`。取值解析对所有词条统一:

| 名称 | 结果 | 说明 |
|---|---|---|
| `w:4` | `width: calc(var(--spacing) * 4)` | 数值 → spacing scale |
| `w:0.5` | `width: calc(var(--spacing) * 0.5)` | 小数同理 |
| `w:1/2` | `width: 50%` | 分数 → 百分比 |
| `w:1x` … `9x` | `width: var(--spacing-Nx)` | 命名 spacing key |
| `w:1c` … `9c` | `width: var(--container-Nc)` | container key(消费 `theme.container`) |
| `w:auto` | `width: auto` | |
| `w:full` | `width: 100%` | |
| `w:screen` | `width: 100vw` | 轴相关(`h:screen` → `100vh`) |
| `w:min` / `max` / `fit` | `width: min-content` / `max-content` / `fit-content` | |
| `w:stretch` | `width: stretch` | |
| `w:dvw` / `svh` / `lvh` / `px` … | `width: 100dvw` / `100svh` / … / `1px` | 视口单位 / px |
| `w:[2px]` / `w:[--var]` / `w:$x` | 任意值 / 变量 | |
| `min-w:4` / `max-h:full` … | `min-width` / `max-height` … | `min-`/`max-` 前缀加到对应属性 |
| `size:4` | `width` + `height` | 同时设两轴 |
| `min-size:4` / `max-size:9c` | `min-width`+`min-height` / `max-width`+`max-height` | |
| `inline-size:4` / `block-size:1c` | `inline-size` / `block-size` | 逻辑尺寸(全名,无缩写);支持 `min-`/`max-` 前缀 |
| `max-w:none` / `max-h:none` / `max-size:none` | `max-*: none` | `none` 仅对 `max-*` 有效;`w:none`/`min-*:none`/`h:none` 非法,不输出 |

## Spacing

### `p*:` → `padding*` · `m*:` → `margin*`

| 名称 | 结果 | 说明 |
|---|---|---|
| `p:4` | `padding: calc(var(--spacing) * 4)` | 数值走 spacing scale |
| `px:4` / `py:4` | `padding-inline` / `padding-block` | 轴方向 |
| `pt:1` / `pr` / `pb` / `pl` | `padding-top` 等 | 物理方向 |
| `ps:4` / `pe:4` | `padding-inline-start` / `padding-inline-end` | |
| `pbs:2` / `pbe` / `pis` / `pie` | `padding-block-start` 等 | 逻辑方向 |
| `m:4` / `mt:` / `mx:` … | `margin*` | 方向后缀同 `p` |
| `m:auto` / `mx:auto` | `margin: auto` / `margin-inline: auto` | |
| `m:1x` | `margin: var(--spacing-1x)` | 命名 scale key |
| `m:1/2` | `margin: calc(var(--spacing) * 0.5)` | 分数 |
| `m:-4` | `margin: calc(var(--spacing) * -4)` | 负值写在值里(无 `-m:4` 属性侧写法) |
| `m:[10px]` / `m:$x` | 任意值 / 变量 | |

方向后缀全集(p/m 通用):无后缀、`x`/`y`、`t`/`r`/`b`/`l`、`s`/`e`、`bs`/`be`/`is`/`ie`。

### `space-x:` / `space-y:` → 子元素间距

| 名称 | 结果 | 说明 |
|---|---|---|
| `space-x:4` | `:where(.space-x\:4>:not(:last-child))` 上的 `margin-inline-*` | 用 `--T-space-x-reverse` 变量 + `@property` 声明支持反向 |
| `space-y:2` | 同理,`margin-block-*` | |
| `space-x:-4` / `space-y:-1x` | 负间距 | 值侧负数(与 `m` 对齐):数值与负命名 scale key 均可;`auto` 不支持 |
| `space-x:reverse` | `--T-space-x-reverse: 1` | 翻转间距方向 |

## Flexbox & Grid

### flex

| 名称 | 结果 | 说明 |
|---|---|---|
| `flex:1` / `auto` / `initial` / `none` | `flex: 1 1 0%` / `1 1 auto` / `0 1 auto` / `none` | |
| `flex:2` / `flex:[4]` / `flex:[2_2_0%]` / `flex:$x` | `flex: 2` / `4` / `2 2 0%` / `var(--x)` | 数值/任意值(三值简写)/变量;+ 全局关键字 |
| `flex-direction:row` / `row-reverse` / `column` / `column-reverse` | `flex-direction: <值>` | 便捷裸写:`flex-row` / `flex-row-reverse` / `flex-column` / `flex-column-reverse` |
| `flex-wrap:wrap` / `nowrap` / `wrap-reverse` | `flex-wrap: <值>` | 便捷裸写:`flex-wrap` / `flex-nowrap` / `flex-wrap-reverse` |
| `flex-basis:` / `basis:` | `flex-basis: <值>` | 两前缀等价;spacing scale(`2`)/ 命名(`1x`)/ container(`1c`)/ `auto` / `full`(100%)/ `content` / `min`·`max`·`fit`(→ `*-content`)/ `stretch` / 任意值 / `$var` / 全局 |
| `flex-grow:` / `grow:` | `flex-grow: <值>` | 两前缀等价;数值 / 任意值 `[…]` / `$var` / 全局 |
| `flex-shrink:` / `shrink:` | `flex-shrink: <值>` | 两前缀等价;数值 / 任意值 / `$var` / 全局;`none` → `0`(便捷) |
| `order:first` / `last` / `none` / `<整数>` / `[…]` / `$var` | `order: <值>` | `<integer>`(含负数、`0`)/ 任意值 / 变量 / 全局;`first` → `calc(-infinity)`、`last` → `calc(infinity)`、`none` → `0` |

### gap

| 名称 | 结果 | 说明 |
|---|---|---|
| `gap:2` / `1x` / `[2]` / `normal` / `$var` | `gap: <值>` | spacing scale / 命名 / 任意值 / `normal` / 变量 / 全局 |
| `gap-x:` · `gap-y:` | `column-gap` / `row-gap` | 仅 `gap-x`/`gap-y`(已去掉 `column-gap:`/`row-gap:` 全名,把 `column`/`row` 前缀留给 grid);同 `gap` 的值集 |

### grid

| 名称 | 结果 | 说明 |
|---|---|---|
| `grid-columns:` / `grid-template-columns:` | `grid-template-columns: <值>` | 短写与全称等价;`<num>` → `repeat(N,minmax(0,1fr))`、`none`、`subgrid`、`stretch` → `minmax(0, 1fr)`、`[…]` 任意 track-list、`$var`、全局 |
| `grid-rows:` / `grid-template-rows:` | `grid-template-rows: <值>` | 同上(row 轴) |
| `grid-column:` · `grid-row:` | `grid-column` / `grid-row` | 行级定位(不缩写 column);`<整数>`(含负)/ `auto` / `[…]` / `$var` / 全局 |
| `grid-column-span:2` / `grid-column-span:full` | `grid-column: span 2/span 2` / `1/-1` | `span:full` → `1/-1` |
| `grid-column-start:2` / `grid-column-end:3` / `grid-row-end:3` | `grid-column-start` / `grid-column-end` / `grid-row-*` | |
| `grid-auto-flow:` / `auto-flow:` | `grid-auto-flow: <值>` | 短写与全称等价;`row` / `column` / `dense` / `row-dense` → `row dense` / `column-dense` → `column dense` / 全局 |
| `grid-auto-columns:` / `auto-columns:` / `grid-auto-rows:` / `auto-rows:` | `grid-auto-columns/rows: <值>` | 全名 + `auto-columns`/`auto-rows` 简写;`auto` / `min` → `min-content` / `max` → `max-content` / `fr` → `minmax(0,1fr)` / `[…]`(length·minmax·fit-content)/ `$var` / 全局 |
| `grid-area:auto` / `[a]` / `[1/1/3/3]` / `$var` | `grid-area: <值>` | `auto` / 命名区域或行式简写走任意值 `[…]` / 变量 / 全局 |

### 对齐

| 名称 | 结果 | 说明 |
|---|---|---|
| `justify-c:` / `justify-content:` | `justify-content: <值>` | 短写与全称等价;`between` → `space-between` 等,`start`/`end` → `flex-start`/`flex-end`(align map);不含 `baseline`(非 `justify-content` 合法值) |
| `justify-i:` / `justify-items:` | `justify-items: <值>` | 短写与全称等价;place map(`start`/`end` 保持) |
| `justify-s:` / `justify-self:` | `justify-self: <值>` | 短写与全称等价;place map(`start`/`end` 保持);额外含 `auto` |
| `align-c:` / `align-content:` | `align-content: <值>` | 短写与全称等价;`between` → `space-between` 等,`start`/`end` → `flex-start`/`flex-end`(align map);含 `baseline`(`justify-content` 不含) |
| `align-i:` / `align-items:` | `align-items: <值>` | 短写与全称等价;align map(`start`/`end` → `flex-start`/`flex-end`) |
| `align-s:` / `align-self:` | `align-self: <值>` | 短写与全称等价;align map;额外含 `auto` |
| `place-c:` / `place-content:` | `place-content: <值>` | 短写与全称等价;place map(`start`/`end` 保持);不含 `baseline`(单值对 `justify-content` 非法) |
| `place-i:` / `place-items:` | `place-items: <值>` | 短写与全称等价;place map;含 `baseline`(对 `align-items`/`justify-items` 均合法) |
| `place-s:` / `place-self:` | `place-self: <值>` | 短写与全称等价;place map;额外含 `auto` |

## Typography

### font

| 名称 | 结果 | 说明 |
|---|---|---|
| `font-style:` / `fsy:` | `font-style: <值>` | 全名 + `fsy:` 简写;`normal`/`italic`/`oblique`;`oblique <angle>` 走 `[oblique_14deg]`;`$var` / 全局 |
| `font-size:` / `fsz:` | `font-size: <值>` | 全名 + `fsz:` 简写;主题 key(`3x`)/ 长度(`20px` / `[…]`)/ `$var` / W3C 关键字(`small`…`xxx-large`、`larger`/`smaller`)/ 全局 |
| `font-weight:` / `fwt:` | `font-weight: <值>` | 全名 + `fwt:` 简写;主题 scale `1x`–`9x`(→ var,100–900)/ W3C 关键字(`normal`/`bold`/`bolder`/`lighter`)/ `<number>` / `[…]` / `$var` / 全局 |
| `font-family:` / `ffm:` | `font-family: <值>` | 全名 + `ffm:` 简写;主题 key(`sans`/`classic`/`mono` → var;`classic` 即 serif 栈)/ W3C generic-family(`serif`/`sans-serif`/`monospace`/`system-ui`/`ui-*`/`cursive`/`fantasy`/`emoji`/`math`/`fangsong`)/ 自定义名走 `[…]` / `$var` / 全局 |
| `font-stretch:` | `font-stretch: <值>` | `normal` / `*-condensed`·`*-expanded` 关键字 / `<percentage>` 走 `[75%]` / `$var` / 全局 |
| `font-variant-numeric:` / `font-numeric:` / `fvn:` / 裸值(`tabular-nums` 等) | `font-variant-numeric: <值>` | 全名 + `font-numeric:`/`fvn:` 简写;`normal-nums`→`normal`、`ordinal-nums`→`ordinal`,其余 `*-nums`/`*-fractions`/`slashed-zero` 原样;裸值可直接当类名(全局除外);组合走 `[…]`;`$var` / 全局 |
| `font-feature-settings:` / `font-feature:` / `ffs:` | `font-feature-settings: <值>` | 三前缀等价;`normal` / feature-tag 列表走 `$var`(带引号的标签无法内联)/ 全局 |

### text

| 名称 | 结果 | 说明 |
|---|---|---|
| `text-align:` / `text:`(align) | `text-align: <值>` | 短写与全称等价;`left`/`center`/`right`/`justify`/`start`/`end`/`match-parent`(W3C)/`justify-all`(CSS Text L4);全称前缀另收 `[…]` / `$var` / 全局(`text:` 重载,`text:<color>` 走颜色兜底) |
| `text-align-last:auto` / `justify` / `center` … | `text-align-last: <值>` | W3C `auto`/`start`/`end`/`left`/`right`/`center`/`justify`;`[…]`/`$var`/全局走兜底 |
| `text-transform:` / `text:`(transform) | `text-transform: <值>` | 短写与全称等价;`none`/`uppercase`/`lowercase`/`capitalize`/`normalcase`(→`none`)/`full-width`/`full-size-kana`;组合走 `[…]`;全称前缀另收 `$var`/全局 |
| `text-wrap:` / `text:`(wrap) | `text-wrap: <值>` | 短写与全称等价;`wrap`/`nowrap`/`balance`/`pretty`/`stable`(`stable` 为 L4);全称前缀另收 `[…]`/`$var`/全局 |
| `text-overflow:` / `text:`(overflow) | `text-overflow: <值>` | 短写与全称等价;`clip`/`ellipsis`/`truncate`(→`ellipsis`);`<string>`/两值走 `[…]` 或 `$var`;全称另收全局 |
| `text-orientation:` / `text:`(orient) | `text-orientation: <值>` | 短写与全称等价;`mixed`/`upright`/`sideways`/`sideways-right`/`use-glyph-orientation`;全称前缀另收 `[…]`/`$var`/全局 |
| `text-color:` / `text:`(color) | `color: <值>` | 全称 `text-color:` + 缩写 `text:`(动态兜底,复用 colorHandler);`text:` 上枚举优先于颜色;`red-09`/`[#abc]`/`current`/`blue-09/50` |
| `text-truncate` | `overflow:hidden; text-overflow:ellipsis; white-space:nowrap` | 固定组 |
| `text-indent:` | `text-indent: <值>` | `<length-percentage>`(数值→rem scale / `50%` / 分数 / `[2em]`)/ `hanging`·`each-line` 走 `[2em_hanging]` / `$var` / 全局 |

### decoration / line / list

| 名称 | 结果 | 说明 |
|---|---|---|
| `text-decoration-line:` / `decoration-line:` / `decoration:` | `text-decoration-line: <值>` | `underline`/`overline`/`strikeline`(→`line-through`)/`blink`(W3C 弃用)/`none`;全称与 `decoration-line:` 另收 `[…]`/`$var`/全局 |
| `text-emphasis-style:filled` / `sesame` / `[filled_dot]` / `-color:` / `-position:over` / `text-emphasis:none` | `text-emphasis-*: <值>` | style 枚举 + 组合走 `[…]`;color 复用颜色语法;position `over`/`under`;shorthand `none`/组合 |
| `text-decoration-style:` / `decoration-style:` / `decoration:` | `text-decoration-style: <值>` | `solid`/`double`/`dotted`/`dashed`/`wavy` |
| `text-decoration-color:` / `decoration-color:` / `decoration:`(color) | `text-decoration-color: <值>` | 整套颜色语法(复用 colorHandler);`decoration:` 上枚举优先于颜色 |
| `text-decoration-thickness:` / `decoration-thickness:` / `decoration:` | `text-decoration-thickness: <值>` | `auto`/`from-font`(也可走 `decoration:`)/`<length>`(裸值→`px`)/`<percentage>`/`[…]`/`$var`/全局 |
| `text-underline-offset:` / `underline-offset:` | `text-underline-offset: <值>` | `auto`/`<length>`(裸值→`px`)/`<percentage>`/`[…]`/`$var`/全局 |
| `text-stroke:` / `text-stroke-width:` / `text-stroke-color:` | `-webkit-text-stroke{,-width,-color}: <值>` | 非标准 `-webkit-text-stroke`;简写裸数字→`px`(宽度)、`[2px_red]` 同时设宽+色;`text-stroke-width:` 裸值→`px`;`text-stroke-color:` 整套颜色语法 |
| `line-height:` / `line-h:` | `line-height: <值>` | 主题 key → var、`none`→`1`、`normal`→`normal`、裸数字保持无单位(`<number>`)、`<length>`/`<percentage>`/`[…]`/`$var`/全局透传 |
| `line-clamp:3` / `line-c:3` / `none` / `[5]` / `$x` | `-webkit-line-clamp` 固定组 | 全名 + `line-c:` 简写;W3C `none`/`<integer>`;整数(或 `[n]`/`$var`)设 `-webkit-box` 截断组,`none` 复位 |
| `list-style:`(共享缩写) | 按值分派 / `list-style` 简写 | 重载前缀(类比 `decoration:`):`inside`/`outside`→position;counter-style/`none`/`zero`→type;`[…]`/`$var` → `list-style` 简写属性。**全局关键字不在缩写处理,需用全称 `list-style-*:`** |
| `list-style-position:` / `list-style:`(inside·outside) | `list-style-position: <值>` | W3C `inside`/`outside`;全称另收 `[…]`/`$var`/全局 |
| `list-style-type:` / `list-style:`(counter-style) | `list-style-type: <值>` | W3C `<counter-style>`(disc/circle/square/decimal/decimal-leading-zero/lower-roman/upper-roman/lower-greek/upper-greek/lower-latin/upper-latin/lower-alpha/upper-alpha/armenian/georgian)/`none`/`<string>`;`zero`→`decimal-leading-zero`;全称另收 `[…]`/`$var`/全局 |
| `list-style-image:` / `list-image:` | `list-style-image: <值>` | W3C `<image>`/`none`;`[url(…)]`/`$var`/全局(不参与 `list-style:` 重载) |

### 间距 / 换行 / 其它

| 名称 | 结果 | 说明 |
|---|---|---|
| `letter-spacing:normal` / `lsp:1x` | `letter-spacing: <值>` | 全名 + `lsp:` 简写;`normal` → CSS 关键字、主题 key(`1x`…)→ var、裸数字→间距刻度长度、`<length>`/`[…]`/`$var`/全局透传 |
| `word-spacing:normal` / `wsp:1x` | `word-spacing: <值>` | 全名 + `wsp:` 简写;W3C `normal`/`<length>`/`<percentage>`;主题 key → var、裸数字→间距刻度长度、`[…]`/`$var`/全局透传 |
| `word-break:normal` / `break-all` / `keep-all` / `break-word` / `auto-phrase` / `all` / `keep` | `word-break: <值>` | W3C 全量(`break-word` 为旧版);`all`→`break-all`、`keep`→`keep-all`;`[…]`/`$var`/全局走兜底 |
| `overflow-wrap:` | `overflow-wrap: <值>` | 仅全称(无缩写);W3C `normal`/`break-word`/`anywhere`;`break`→`break-word` 值缩写;`[…]`/`$var`/全局走兜底 |
| `white-space:` | `white-space: <值>` | 仅全称;W3C `normal`/`pre`/`nowrap`/`pre-wrap`/`pre-line`/`break-spaces`;`[…]`/`$var`/全局走兜底 |
| `vertical-align:` / `align:` | `vertical-align: <值>` | W3C `baseline`/`sub`/`super`/`text-top`/`text-bottom`/`middle`/`top`/`bottom` + `<length>`/`<percentage>`(裸数字→rem);`[…]`/`$var`/全局走兜底 |
| `writing-mode:` | `writing-mode: <值>` | 仅全称;W3C `horizontal-tb`/`vertical-rl`/`vertical-lr`/`sideways-rl`/`sideways-lr`;`normal`→`horizontal-tb` 别名;`[…]`/`$var`/全局走兜底 |
| `hyphens:` | `hyphens: <值>` | 仅全称;W3C `none`/`manual`/`auto`;`[…]`/`$var`/全局走兜底 |
| `counter-reset:none` / `[section_1]` / `counter-increment:` / `counter-set:` | `counter-*: <值>` | `none` + name/value 对走 `[…]`(下划线→空格)+ 裸 ident 透传 + `$var`/全局 |
| `content-visibility:` / `content-vis:` | `content-visibility: <值>` | W3C `visible`/`auto`/`hidden`;`[…]`/`$var`/全局走兜底 |
| `content:` | `content: <值>` | W3C `normal`/`none`/`open-quote`/`close-quote`/`no-open-quote`/`no-close-quote`;`empty`→`""`;字符串/图像/计数器/`attr()` 用 `[…]`;`$var`/全局走兜底 |
| `tab-size:` / `tab:` | `tab-size: <值>` | W3C `<number>`(裸数字保持无单位)/`<length>`(透传);`[…]`/`$var`/全局走兜底 |

## Backgrounds

| 名称 | 结果 | 说明 |
|---|---|---|
| `bg-position:` / `bg:`(关键字·`<length-percentage>`) | `background-position: <值>` | 全称 `bg-position:`;关键字/组合(`top-left`→`top left`);`bg:` 重载按格式分派:关键字与带单位的 `<length-percentage>`(`bg:50%`)→ 位置;`[…]`/`$var`/全局走 `bg-position:` |
| `bg-origin:` | `background-origin: <值>` | W3C `border-box`/`padding-box`/`content-box`;`border`/`padding`/`content` 缩写(boxMap);`[…]`/`$var`/全局走兜底 |
| `bg-clip:` | `background-clip: <值>` | W3C `border-box`/`padding-box`/`content-box`/`text`;`border`/`padding`/`content` 缩写(boxMap);`[…]`/`$var`/全局走兜底 |
| `bg-repeat:` | `background-repeat: <值>` | W3C `repeat`/`repeat-x`/`repeat-y`/`no-repeat`/`space`/`round`;缩写 `both`→`repeat`、`x`→`repeat-x`、`y`→`repeat-y`、`none`→`no-repeat`;`[…]`(双值)/`$var`/全局走兜底 |
| `bg-image:none` / `[url(x.png)]` | `background-image: <值>` | W3C `none`/`<image>`;图像(url/渐变/image-set)用任意值 `[…]`;`$var`/全局走兜底 |
| `bg-attach:fixed` / `local` / `scroll` | `background-attachment: <值>` | W3C `scroll`/`fixed`/`local`;`[…]`/`$var`/全局走兜底 |
| `bg-blend:multiply` … | `background-blend-mode: <值>` | W3C `<blend-mode>` 全 16 种(normal/multiply/screen/overlay/darken/lighten/color-dodge/color-burn/hard-light/soft-light/difference/exclusion/hue/saturation/color/luminosity);`[…]`/`$var`/全局走兜底 |
| `bg-size:cover` / `contain` / `auto` / `full` / `50%` / `[…]` | `background-size: <值>` | W3C `cover`/`contain`/`<length-percentage>`/`auto`(单/双值);`full`→`100%`;`[…]`/`$var`/全局走兜底 |

`bg:` 是重载前缀,**只分派格式明确的值**:位置关键字(`bg:center`)与带单位的 `<length-percentage>`(`bg:50%`/`bg:10px`)→ `background-position`;调色板/命名/hex/`current` 颜色 → `background-color`(类比 `text:`)。**格式无法判定类型的值一律不处理** —— 全局关键字(`bg:inherit`)、css 变量(`bg:$x`)、任意值(`bg:[…]`)都无输出,必须写显式的 `bg-color:` / `bg-position:`。这是重载前缀的通用原则,详见 [proposal-v0](proposals/proposal-v0.md)。`bg:<color>` 背景色见 [Colors](#colors)。

### 背景渐变

`--T-bg-gradient-*` 变量族 + `@property` 声明;`bg-linear/radial/conic` 建立渐变,`bg-from/via/to` 设色标。渐变首段由**独立分量变量**拼装(`--T-bg-gradient-position` 角度/方向、`--T-bg-gradient-shape` 形状、`--T-bg-gradient-size` 尺寸、`--T-bg-gradient-at` 位置、`--T-bg-gradient-interp` 插值,默认 `in oklab`),各工具只写自己那格,因此**可叠加而非互相覆盖**(如 `bg-radial:circle bg-radial:closest-side bg-radial-at:center` 三者共存)。

| 名称 | 结果 | 说明 |
|---|---|---|
| `bg-linear` / `bg-linear:45` / `bg-linear:0.5turn` | `--T-bg-gradient-position: <角度>` + `background-image: linear-gradient(var(--T-bg-gradient-stops))` | `bg-linear` 为 key,值在 `:` 后;裸值=默认方向;纯数字→`deg`;带单位 `30deg`/`0.5turn`/`1.5rad`/`100grad` 原样;`[…]` 任意 |
| `bg-linear-to:{top,bottom,left,right,top-left,…,bottom-right}` | `--T-bg-gradient-position: to <side-or-corner>` + image | 方向用显式 `bg-linear-to:<方位>`(值更纯,类比 `bg-radial-at:`);8 个方向 → `to …`;`[…]`/`$var` 任意;`/<插值>` |
| `bg-radial` / `bg-radial:circle` / `:closest-side` / `bg-radial-at:center` | `--T-bg-gradient-shape`/`--T-bg-gradient-size`/`--T-bg-gradient-at` + `background-image: radial-gradient(...)` | 形状(`circle`/`ellipse`)→`--T-bg-gradient-shape`;尺寸(`closest-side`/`farthest-corner`…)→`--T-bg-gradient-size`;位置用显式 `bg-radial-at:<位置>`→`--T-bg-gradient-at`(值更纯,三者可同时用);`[…]` 任意(整段落 size 槽);`/<插值>` |
| `bg-conic` / `bg-conic:90` / `:0.5turn` / `bg-conic-at:center` | `--T-bg-gradient-position: from <角度>` + `--T-bg-gradient-at: at <位置>` + `background-image: conic-gradient(...)` | conic 角度→`from <角度>`(裸数字补 `deg`)落 `--T-bg-gradient-position`;位置用显式 `bg-conic-at:<位置>`→`--T-bg-gradient-at`(可同时用);`[…]` 逐字(自己写 `from`/`at`);`/<插值>` |
| `bg-linear:oklch` / `:longer` / `:45/oklch` / `:to-right/hsl` | `--T-bg-gradient-interp: in oklch`(独立变量,不动几何) | `/` 仅作「几何/插值」分隔符;**插值单独写时裸写**(非几何裸值自动归插值,无 leading-`/` 形式);插值落 `--T-bg-gradient-interp`,与角度/形状互不覆盖;`in` 始终自动补(只写色彩空间,如 `hsl`→`in hsl`);连字符 `oklch-longer`→`in oklch longer hue`;带连字符/数字的色彩空间 `srgb-linear`/`display-p3`/`rec2020` 原样;`[…]` 自定义 |
| `bg-from:red-09` / `:current` / `:[#abc]` / `:$x` / `:red-09/50` | `--T-bg-gradient-from` 色标 + stops 链 | 整套颜色语法(调色板/命名/hex/`current`/`$var`);`/NN` 透明度→`color-mix`;裸 `%`(`bg-from:50%`)→色标位置;无效色阶无输出 |
| `bg-via:blue-09` / `:[#abc]` / `:$x` / `:blue-09/50` | `--T-bg-gradient-via` 色标 + 切到 3 段 via-stops 链 | 同 `bg-from` 颜色语法;额外把 `--T-bg-gradient-stops` 指向 `--T-bg-gradient-via-stops`;裸 `%`→色标位置 |
| `bg-to:blue-09` / `:[#abc]` / `:$x` / `:blue-09/50` | `--T-bg-gradient-to` 色标 + stops 链 | 同 `bg-from` 颜色语法(终点色标);裸 `%`→色标位置 |
| `bg-via:blue-09` | `--T-bg-gradient-via` + via-stops 链 | |
| `bg-from-position:` / `bg-via-position:` / `bg-to-position:` | `--T-bg-gradient-{from,via,to}-position: <值>` | 色标位置兜底;W3C `<length-percentage>`(裸数字→`%`、`[长度/calc]`、`$var`、负值);百分比可直接用 `bg-from:20%` 捷径,非百分比须用此显式前缀 |

用法:`bg-linear:45 bg-from:red-09 bg-to:blue-09` → `linear-gradient(45deg in oklab, var(--color-red-09) 0%, var(--color-blue-09) 100%)`。默认插值 `in oklab`。

## Borders

### border 宽度 / 颜色 / 样式

| 名称 | 结果 | 说明 |
|---|---|---|
| `border` | `border-width: 1px` | 裸 = 四边 1px;无 `b` 简写(太易混淆) |
| `border-x` / `border-t` … | `border-inline-width` / `border-top-width`: 1px | 方向 1px |
| `border:2` / `border:1x` | `border-width: <值>` | `border:` 重载:数字/spacing → 宽度 |
| `border:solid` / `dashed` / `dotted` / `double` / `none` … | `border-style: <值>` | `border:` 重载:风格关键字 → border-style |
| `border:red` / `red-09` / `#abc` / `current` / `transparent` | `border-color: <色>` | `border:` 重载:明确颜色 → border-color |
| `border:$x` / `[3px]` / `inherit` | (空) | 歧义(宽/色/风格)不分派,用 `border-width:` / `border-color:` / `border-style:` |
| `border-t:2` / `border-x:dashed` / `border-b:red-09` | `border-top-width` / `border-inline-style` / `border-bottom-color` | 方向式 `border-<dir>:` 同样重载(宽/风格/色),镜像 `border:` |
| `border-image-source:none` / `border-image-slice:30` / `-width:` / `-outset:` / `-repeat:round` / `border-image:[…]` | `border-image-*: <值>` | source `none`+`[…]`;slice/width/outset 数值+`[…]`;repeat `stretch`/`repeat`/`round`/`space`;shorthand 走 `[…]` |
| `border-t:$x` / `[2px]` / `inherit` | (空) | 方向重载歧义不分派,用 `border-<dir>-width\|color\|style:` |
| `border-width:2` / `border-t-width:$x` / `[3px]` / `1x` | `border*-width: <值>` | 宽度显式兜底(全名 + 方向;spacing / 任意值 / `$var` / 全局) |
| `border-color:red-09` / `border-t-color:blue-09` / `[#abc]` | `border*-color: <值>` | 颜色全语法(全名 + 方向) |
| `border-style:solid` / `border-t-style:dashed` / `[…]` / `$x` | `border*-style: <值>` | 风格全名 + 方向 + `[…]`/`$var`/全局 |

方向后缀同 spacing(`x/y/t/r/b/l/s/e/bs/be/is/ie`)。

### radius — `rounded:`

| 名称 | 结果 | 说明 |
|---|---|---|
| `rounded` | `border-radius` | 默认 radius;无 `rd` 简写 |
| `rounded:3x` | `border-radius: var(--radius-3x)` | 消费 `theme.radius` |
| `rounded:full` / `none` | `calc(infinity * 1px)` / `0px` | |
| `rounded-t:2x` / `rounded-tl:1x` | 角后缀 | `t` → 上两角、`tl` → 左上角 |
| `rounded:[10px]` | `border-radius: 10px` | 任意值 |

### outline

| 名称 | 结果 | 说明 |
|---|---|---|
| `outline:2` / `thin` / `medium` / `thick` | `outline-width: <值>` | `outline:` 重载:数字/关键字宽度 → 宽度 |
| `outline:solid` / `dashed` / `none` … | `outline-style: <值>` | `outline:` 重载:线型关键字 → outline-style |
| `outline:red` / `red-09` / `#abc` | `outline-color: <色>` | `outline:` 重载:明确颜色 → outline-color |
| `outline:auto` / `invert` / `$x` / `[…]` / `inherit` | (空) | 歧义(宽/色/型)不分派,用 `outline-width:` / `outline-color:` / `outline-style:`(`auto` 用 `outline-style:`/`outline-color:`) |
| `outline-width:2` / `thin` / `[3px]` / `$x` / `inherit` | `outline-width: <值>` | 宽度兜底:关键字 + 裸数字→px + 任意值/`$var`/全局 |
| `outline-offset:2` / `[2px]` | `outline-offset: 2px` | |
| `outline-color:red-09` / `auto` / `invert` | `outline-color: <值>` | 整套颜色语法 + `auto`/`invert` |
| `outline-style:solid` / `auto` / `[…]` / `$var` | `outline-style: <值>` | W3C 枚举(含 `auto`,无 `hidden`)+ 任意值/`$var`/全局 |

### divide(子元素分隔边框)

| 名称 | 结果 | 说明 |
|---|---|---|
| `divide-x` / `divide-y` | 子元素内边 `border-width: 1px` | 裸 = 1px(子元素之间) |
| `divide-x:2` / `divide-y:1` | `> :not(:last-child)` 轴边 `border-*-width` | `divide-x:`/`divide-y:` 重载:数字 → 轴宽度 |
| `divide-x:solid` / `divide-y:dashed` | 轴边 `border-*-style` | 重载:线型 → 轴边 border-style |
| `divide-x:red` / `divide-y:red-09` | 轴边 `border-*-color` | 重载:明确颜色 → 轴边 border-color |
| `divide-x:$x` / `[3px]` / `inherit` | (空) | 歧义不分派,用 `divide-x-width:` / `divide-color:` / `divide-style:` |
| `divide-x-width:2` / `[3px]` / `$x` | 轴边 `border-*-width` | 轴宽度兜底(任意值/`$var`/全局) |
| `divide-color:red-09` | 子元素 `border-color: …`(全边) | 整套颜色语法 |
| `divide-style:dashed` | 子元素 `border-style: dashed`(全边) | 风格枚举 |

## Effects

| 名称 | 结果 | 说明 |
|---|---|---|
| `op:50` / `opacity:50` / `op:0.5` / `op:[0.3]` | `opacity: <值>` | W3C `<number>`/`<percentage>`;裸整数=0–100 百分比刻度(`50`→`50%`)、裸小数=数字(`0.5`→`0.5`)、`%`/`[…]`/`$var`/全局透传 |
| `mix-blend-mode:` / `mix-blend:` | `mix-blend-mode: <值>` | W3C `<blend-mode>`(16 种)+ `plus-darker`/`plus-lighter`;`[…]`/`$var`/全局走兜底 |
| `shadow:2x` / `:1x/20` / `none` / `red-09` / `red-09/50` | `--T-shadow: var(--shadow-2x)` + 组合 `box-shadow`(或 `--T-shadow-color`) | 主题 key(`none`/`px`/`1x`–`6x`)→引用 `:root` 里发出的 `var(--shadow-<key>)`(可全局覆盖);**`<key>/<NN>` 透明度修饰**(`shadow:1x/20` = 1x 尺寸 + 默认黑阴影压到 20%);明确颜色→`--T-shadow-color`(整套颜色语法+`/NN`)。**`shadow:` 是重载缩写(阴影值 vs 颜色)**:`$var`/`[…]`/全局歧义 → 空,用 `box-shadow:`(值)/`shadow-color:`(色)。scale 各层颜色为 `var(--T-shadow-color, rgb(0 0 0 / α))`,故 `shadow:2x shadow:red-09/50` 按色重新着色 |
| `box-shadow:[…]` / `:$x` / `:inherit` | `--T-shadow: <值>` + 组合 `box-shadow` | `shadow` 的全称——阴影**值**逃生口,收任意值/`$var`/全局(`shadow:` 拒收的歧义值在此明确为值) |
| `shadow-color:$x` / `:red-09/50` | `--T-shadow-color: …` | 阴影**颜色**逃生口(整套颜色语法,含 `$var`/`[…]`) |
| `inset-shadow:1x` / `:1x/20` / `none` / `[…]` / `red-09` | `--T-inset-shadow: var(--inset-shadow-1x)` + 组合 `box-shadow`(或 `--T-inset-shadow-color`) | 主题 key→`var(--inset-shadow-<key>)`(`none`/`px`/`1x`–`3x`,自带 `inset`);`<key>/<NN>` 透明度修饰;颜色→**独立的** `--T-inset-shadow-color`(与 `--T-shadow-color` 分开,故 `shadow:red` 不影响 inset);`[…]`/`$var` 写入 `--T-inset-shadow`;全局→`box-shadow` |
| `text-shadow:2x` / `:2x/30` / `none` / `[…]` / `red-09` | `text-shadow: var(--text-shadow-2x)`(或 `--T-text-shadow-color`) | 独立属性(不组合);主题 key→`var(--text-shadow-<key>)`(`none`/`1x`–`5x`);`<key>/<NN>` 透明度修饰;颜色→独立的 `--T-text-shadow-color`;`[…]`/`$var`/全局 |
| `ring` / `ring:2` | `--T-ring-shadow: offset, 0 0 0 calc(<宽> + offset) var(--T-ring-color, currentColor)` + 组合 `box-shadow` | 裸=1px;**`ring:` 缩写只收明确的裸数字宽度**;`$var`/`[…]`(宽色歧义)→空,走显式前缀;含 offset 间隙 |
| `ring-width:[3px]` / `:$x` / `:2` | 同 `ring` | 显式环宽兜底(收 `[…]`/`$var`/数字)——`ring:` 拒收的歧义值在此明确指定为宽度;与 `ring-color` 成对(类比 `border-width`/`-color`) |
| `ring-color:blue-09` | `--T-ring-color: …` | 整套颜色语法 |
| `inset-ring` / `inset-ring:2` | `--T-inset-ring-shadow: inset 0 0 0 <宽> var(--T-inset-ring-color, currentColor)` + 组合 `box-shadow` | 纯 inset、无 offset(对齐标准);裸=1px;`inset-ring:` 同样只收裸数字,`$var`/`[…]`→空 |
| `inset-ring-width:[3px]` / `:$x` | 同 `inset-ring` | 显式 inset 环宽兜底 |
| `inset-ring-color:red-09` | `--T-inset-ring-color: …` | inset 环的颜色,**独立于** `--T-ring-color` |
| `ring-offset:2` | `--T-ring-offset-width: 2px` | 外环与元素间隙(仅外环) |
| `ring-offset-color:red-09` | `--T-ring-offset-color: …` | 间隙填充色 |

`box-shadow` 由 `var(--T-inset-shadow, …), var(--T-inset-ring-shadow, …), var(--T-ring-shadow, …), var(--T-shadow, …)` **拼接**——`shadow`/`inset-shadow`/`ring`/`inset-ring` 各写各的层变量,因此**可同时叠加而非互相覆盖**。主题 scale 作为 `--shadow-*` / `--inset-shadow-*` / `--text-shadow-*` 变量发到 `:root`,工具引用它们(可全局覆盖,类比 `@theme`),且各 scale 的层颜色包成对应的色变量;`--T-ring-*` offset `@property` 默认 0。`--T-shadow-color` / `--T-inset-shadow-color` / `--T-text-shadow-color` / `--T-ring-color` **各自独立**,且注册为 `@property{inherits:false}`(通用语法、无 initial,保留层内 fallback),故 `shadow:red` / `inset-shadow:blue` / `text-shadow:green` 互不干扰、也不渗入子元素。

### mask 静态属性

| 名称 | 结果 | 说明 |
|---|---|---|
| `mask-clip:` / `mask-origin:` / `mask-repeat:` / `mask-type:` / `mask-mode:` / `mask-size:` / `mask-position:` / `mask-composite:` / `mask-image:` | 各 mask 属性 | 字面 W3C 关键字 + 缩写 map(`border`→`*-box`、`x`→`repeat-x`、`match`→`match-source`、`full`→`100%`、`none`→`no-clip`);`size`/`position` 收 `<length-percentage>`;各属性 `[…]`/`$var`/全局走兜底;`mask-image:none`/`[…]` |
| `mask-image:[…]` | `mask-image: …` | 任意值 |
| `clip-path:none` / `[circle(50%)]` / `$x` | `clip-path: <值>` | `none` + 形状/几何盒/`url()` 走 `[…]`、`$var`、全局;非法裸值 → 空 |

### mask 渐变图像

`--T-mask-*` 变量族 + `@property`,把 `--T-mask-linear/radial/conic` 合成 `mask-image`(`mask-composite: intersect`)。

| 名称 | 结果 | 说明 |
|---|---|---|
| `mask-linear` / `mask-linear:45` / `:30deg` / `:0.5turn` / `mask-conic:90` / `mask-radial:50%` / `mask-radial-at:center` / `mask-conic-at:left` | `--T-mask-<g>` 渐变 + 角度/尺寸/位置 | 值在 `:` 后(类比 `bg-linear:`);裸数字→`calc(1deg * n)`、带单位 `30deg`/`0.5turn` 原样;radial 尺寸用 `mask-radial:`,位置用显式 `mask-radial-at:`(写入 `--T-mask-radial-position`);conic 角度用 `mask-conic:`,中心用显式 `mask-conic-at:`(写入 `--T-mask-conic-at`,角度仍在 `-position`);值更纯 |
| `mask-linear-from:black` / `mask-conic-from:red-09` / `mask-linear-to:transparent` / `:red-09/50` | `--T-mask-<g>-stops` 链 + `--T-mask-<g>-from/to-color` | 整套颜色语法(命名/调色板/hex/`current`/`$var`);`/NN` 透明度→`color-mix`;from/to 链含 `var(--T-mask-<g>-via-stops, …)` 条件兜底 |
| `mask-linear-via:red-09` / `mask-radial-via:transparent` / `mask-conic-via:current/50` / `:50%` | `--T-mask-<g>-via-stops`(3 段)+ `--T-mask-<g>-stops` 指向它 + `--T-mask-<g>-via-color/position` | 中间色标,条件切换(同 `bg-via`);仅 linear/radial/conic,边缘遮罩(mask-t/r/b/l/x/y)不支持(无输出) |
| `mask-radial-from:0%` | radial stops 位置 | 裸数字→间距位置、`%`→位置;否则颜色 |
| `mask-t-from:50%` / `mask-b-to:red-09` / `mask-x-from:20%` | 各方向 linear-gradient | 边缘遮罩(`mask-t/r/b/l/x/y`),值在 `:` 后 |

未命中色标时由 `@property` 初值(from=black / via=transparent / to=transparent,via-position=50%)兜底。`via` 未写时走 2 段链(`via-stops` 未设 → fallback);写了 `via` 才切 3 段。

**可动画**:linear/conic 的角度 `--T-mask-<g>-position` 注册为 `<angle>`、色标颜色为 `<color>`、色标位置为 `<length-percentage>`,都是带类型的 `@property`,因此可 `transition`/`@keyframes` 平滑补间(如旋转锥形遮罩、渐显)或由 JS `setProperty` 驱动。几何中的 shape/size/center(keyword/length 混合)为通用语法,只能离散切换。

## Filters

每个子滤镜写一个 `--T-<name>` 变量,复合 `filter` / `backdrop-filter` 重读全部变量 → 多滤镜可叠加。

| 名称 | 结果 | 说明 |
|---|---|---|
| `filter` / `backdrop-filter` | 复合滤镜 | 重读所有子变量;`filter:none`/全局 |
| `blur:2x` / `blur:[2px]` / `blur:$x` | `--T-blur: blur(var(--blur-2x))` + 复合 | theme 键引用 `--blur-<key>` 变量(由 preflight 发出);任意值内联;**冒号语法**(非 `blur-2x`) |
| `brightness:50` / `contrast:125` / `saturate:150` | `--T-*: brightness(50%)` 等 + 复合 | percent(可超 100%) |
| `grayscale` / `grayscale:50` / `invert` / `sepia` | percent(默认 100%,≤100)+ 复合 | 裸 = 100% |
| `hue-rotate:90` | `--T-hue-rotate: hue-rotate(90deg)` | degree |
| `backdrop-blur:3x` / `backdrop-grayscale` / `backdrop-opacity:50` … | backdrop 版 | 发 `-webkit-` + 标准 |
| `drop-shadow:2x` / `[…]` / `$x` / `none` | `--T-drop-shadow: var(--drop-shadow-2x)` | theme 键引用 `--drop-shadow-<key>` 变量(preflight 把各层包 `drop-shadow()` 空格连接);任意值内联;`none` 清空;**裸 `drop-shadow` 不输出**(同 box-shadow,无 DEFAULT) |
| `filter:[…]` / `filter:$x` / `backdrop-filter:[…]` | 复合任意值 | |

## Transforms

`translate` / `scale` / 平面 `rotate` 用 CSS 现代独立变换属性(各属性原生叠加)。`rotate-x/-y/-z` 与 `skew-x/-y` 无法在单个 `rotate` 属性里多轴组合,故共用一条可叠加的 `transform` 链(各轴写各自的 `rotateX()/skewX()` 等函数)。

| 名称 | 结果 | 说明 |
|---|---|---|
| `translate:4` / `translate-x:4` / `translate-y:full` / `translate-z:2` | `--T-translate-<axis>` + `translate: var(--T-translate-x,0) var(--T-translate-y,0) var(--T-translate-z,0)` | 各轴独立变量(可叠加,`-x`/`-y`/`-z` 互不覆盖);数值 → spacing scale、`full` → 100%、未设轴回退 0 |
| `translate:none` / `[10px]` | `translate: none` / 任意值 | |
| `rotate:45` / `rotate:[0.5turn]` / `rotate:$x` | `rotate: 45deg`(`rotate` 属性,2D) | degree;`none`/全局也走 `rotate` 属性 |
| `rotate-x:90` / `rotate-y` / `rotate-z` | `--T-rotate-<axis>: rotateX(90deg)` + `transform: <链>` | 走共享 transform 链(可与彼此及 skew 叠加);轴向全局 → `transform: <kw>` |
| `scale:50` / `scale-x:75` / `scale-y` / `scale-z` | `--T-scale-<axis>` + `scale: var(--T-scale-x,1) var(--T-scale-y,1) var(--T-scale-z,1)` | 各轴独立变量(可叠加,互不覆盖);裸数 → `%`、未设轴回退 1;`$var` |
| `scale:none` / `[1.5]` / `inherit` | `scale: none` / 任意值 / 全局 | 全局单值,不跨轴翻倍 |
| `skew:6` / `skew-x:6` / `skew-y:12` | `--T-skew-<axis>: skewX(6deg)` + `transform: <链>` | 无轴 `skew:` 同时设 x+y;与 rotate 轴共用 transform 链(可叠加) |
| `backface-visibility:hidden` / `backface-vis:visible` / `[…]` / `$x` | `backface-visibility: <值>` | 全名 + `backface-vis` 缩写;`visible`/`hidden`/全局,任意值/`$var` 走兜底 |
| `perspective:none` / `[800px]` | `perspective: <值>` | |
| `perspective-origin:center` … | `perspective-origin: <值>` | placement |
| `transform-origin:center` / `top-left` / `[…]` | `transform-origin: <值>` | 仅全名(无 `origin:` 简写);placement / 任意值 |
| `transform-box:border` / `content` / `fill` / `stroke` / `view` | `transform-box: <值>-box` | 全名前缀 `transform-box:` + 短值,经 valueMap → 规范 `*-box`(`border`→`border-box` 等);无全局/任意值 |
| `transform-style:flat` / `3d` | `transform-style: <值>` | 全名前缀 `transform-style:`;`3d` → `preserve-3d` |
| `transform:none` / `[…]` / `$x` / 全局 | `transform: <值>` | 简写:`none`/任意值(下划线→空格)/`$var`/全局;裸函数须加括号 |
| `zoom:50` / `normal` / `reset` / `[1.5]` | `zoom: <值>` | 数值 → `%` |

## Transitions

| 名称 | 结果 | 说明 |
|---|---|---|
| `transition` | 默认过渡 | 常用属性集 + `ease` + `150ms` |
| `transition:colors` / `opacity` / `shadow` / `transform` / `none` | `transition-property: <列表>` + 默认 timing/duration | 关键字映射(`colors` → 色相关属性列表等) |
| `transition:[width]` | `transition-property: width` | 任意 property |
| `transition-behavior:normal` / `discrete` | `transition-behavior: <值>` | `discrete` → `allow-discrete` |
| `transition-property:transform` / `none` / `all` / `colors` / `opacity` / `shadow` / `[width,height]` | `transition-property: <值>` | 仅全名(无 `property:` 简写);关键字映射 / 任意值 / `$var` / 全局;裸非关键字须加括号 |
| `transition-duration:150` / `duration:150` / `0` / `[2s]` | `transition-duration: <值>` | 全名 + `duration:` 简写;无 theme 档,走 time(`150` → `150ms`、`0` → `0s`)/ 任意值 / `$var` / 全局 |
| `transition-delay:100` / `delay:100` / `[0.5s]` | `transition-delay: <值>` | 全名 + `delay:` 简写 |
| `transition-timing-function:ease-in` / `timing:ease-in` / `tooltip` / `linear` / `[cubic-bezier(...)]` | `transition-timing-function: var(--timing-ease-in)` | 全名 + `timing:` 简写;theme 缓动引用 `--timing-<key>` 变量(preflight 发出)/ 任意值 / `$var` / 全局 / 白名单关键字(linear ease ease-in/out/in-out step-start/end);其余裸值拒绝 |

## Animations

显式子属性形式(每个子属性独立词条)。

| 名称 | 结果 | 说明 |
|---|---|---|
| `animate:spin` / `pulse` … | `animation: <name> <dur> <timing> <count>` + 按需 `@keyframes <name>{…}` | 命名动画(仅 theme 名):从 `theme.animation`(keyframes/durations/timingFns/counts/properties)组装简写,**只在用到时**发出 `@keyframes`(自动去重);duration 缺省 → `1s`;`none`/未知名 → 空(用 `animation:none`) |
| `animate:[spin,pulse]` | `animation: spin …,pulse …` + 各自 `@keyframes` | 多动画合并:`[…]` 内逗号项**全是裸 theme 关键帧名**时按 theme 展开每条并合并、按需发 keyframes;有单位/下划线/非 theme 名 → 空(改用 `animation:`) |
| `keyframes:spin` / `pulse` … | 仅 `@keyframes <name>{…}`(无选择器规则) | 按需独立发出 theme keyframes(不带简写);配合自定义 `animation:[…]` 用;未知名 → 空 |
| `animation:none` / `spin` / `[…]` | `animation: <值>` | **纯**原始简写转义(任意 custom-ident / 任意值,原样输出;不展开 theme、不发 keyframes) |
| `animation-name:spin` | `animation-name: spin` | |
| `animation-duration:1s` / `[2000ms]` | `animation-duration: <值>` | time handler(无 theme 档)|
| `animation-delay:100` | `animation-delay: 100ms` | |
| `animation-timing-function:linear` / `animation-timing:ease-in` / `[ease-in-out]` | `animation-timing-function: <值>` | 全名 + `animation-timing:` 简写;theme 缓动引用 `--timing-<key>` 变量 / 任意值 / `$var` / 全局 / 白名单关键字;其余裸值拒绝 |
| `animation-iteration-count:infinite` / `animation-count:3` | `animation-iteration-count: <值>` | 全名 + `animation-count:` 简写;`<number>` / `infinite` / 任意值 / `$var` / 全局;其余裸值拒绝 |
| `animation-direction:normal` / `reverse` / `alternate` / `alternate-reverse` | `animation-direction: <值>` | + 全局 |
| `animation-fill-mode:both` / `animation-fill:none` / `forwards` / `backwards` / `both` | `animation-fill-mode: <值>` | 全名 + `animation-fill:` 简写 |
| `animation-play-state:paused` / `animation-play:paused` / `running` | `animation-play-state: <值>` | 全名 + `animation-play:` 简写 |
| `animation-composition:replace` / `add` / `accumulate` | `animation-composition: <值>` | 枚举 + 兜底(滚动驱动动画)|
| `animation-timeline:auto` / `none` / `--t` / `[scroll()]` | `animation-timeline: <值>` | auto/none/dashed-ident 透传;`scroll()`/`view()` 走 `[…]` |
| `animation-range:[entry_exit]` / `-start:` / `-end:` | `animation-range*: <值>` | `normal`/范围名/长度;组合走 `[…]` |

## Tables

| 名称 | 结果 | 说明 |
|---|---|---|
| `border-collapse:collapse` / `separate` | `border-collapse: <值>` | 另支持 `[…]` / `$var` 兜底 |
| `border-collapse` / `border-separate` | `border-collapse: collapse` / `separate` | 裸关键字简写 |
| `table-layout:auto` / `fixed` | `table-layout: <值>` | 仅全名,无 `table:` 简写(会被误读为 `table` 属性);另支持 `[…]` / `$var` |
| `caption-side:top` / `bottom` / `inline-start` / `inline-end` | `caption-side: <值>` | 仅全名,无 `caption:` 简写(会被误读为 `caption` 属性);`inline-*` 为逻辑值;另支持 `[…]` / `$var` |
| `cells-empty:show` / `hide` | `empty-cells: <值>` | 前缀用 `cells-empty:`——`empty` 词被 `:empty` 伪类变体吃掉,全名无法做前缀;另支持 `[…]` / `$var` |
| `border-spacing:4` / `bsp:2` | `border-spacing: <值> <值>` | spacing scale,x/y 同值 |
| `border-spacing-x:4` / `bsp-x:4` / `border-spacing-y:2` / `bsp-y:2` | 单轴 | `--T-bsp-x`/`--T-bsp-y` 变量组合,可叠加 |
| `bsp:[3px]` / `bsp:$x` | `border-spacing: 3px 3px` | 任意值 / 自定义属性 |

## SVG

| 名称 | 结果 | 说明 |
|---|---|---|
| `fill:none` / `red-09` / `current` / `[#abc]` / `$x` / `red-09/50` / `[url(#g)]` / `[url(#g)_red]` / `context-fill` / `context-stroke` | `fill: <paint>` | W3C `<paint>` 全集:`none` + 整套颜色语法(调色板/命名/hex/`current`/`$var`/`/NN`)+ `url` 及颜色兜底 + SVG2 `context-fill`/`context-stroke` + 全局。非数值 ident 直接透传(宽松,非严格枚举) |
| `stroke:none` | `stroke: none` | |
| `stroke:2` / `stroke:1/2` | `stroke-width: 2` / `50%` | 裸数值/分数 → 宽度 |
| `stroke:blue-09` / `current` / `context-stroke` | `stroke: <paint>` | 明确颜色/paint 关键字 → 描边色 |
| `stroke:$x` / `[…]` / 全局 | —(空) | **重载(宽度 vs 描边色)歧义** → 空,用 `stroke-width:` / `stroke-color:` |
| `stroke-color:red-09` / `$x` / `[#abc]` / `[url(#g)]` | `stroke: <paint>` | 描边色显式逃生口(整套颜色语法 + url) |
| `stroke-width:2` / `[2px]` / `$x` | `stroke-width: <值>` | 描边宽度显式(数值/长度/`$var`/全局) |
| `stroke-dasharray:4` / `:none` / `[4_2]` / `$x` | `stroke-dasharray: <值>` | 标准名;数值/列表/`none`/`[…]`/`$var`/全局 |
| `stroke-dashoffset:2` / `[2px]` | `stroke-dashoffset: <值>` | 标准名;长度/数值/`[…]`/`$var`/全局 |
| `stroke-linecap:butt` / `round` / `square` / `[…]` / `$x` | `stroke-linecap: <值>` | 标准名 + 标准枚举(`butt`/`round`/`square`)+ `[…]`/`$var`/全局 |
| `stroke-linejoin:miter` / `round` / `bevel` / `arcs` / `miter-clip` / `[…]` / `$x` | `stroke-linejoin: <值>` | 标准名 + 标准枚举 + `[…]`/`$var`/全局 |
| `stroke-miterlimit:4` / `[2.5]` | `stroke-miterlimit: <number>` | 数值 + `[…]`/`$var`/全局 |
| `fill-opacity:0.5` / `50` / `$x` / `stroke-opacity:…` | `fill-opacity` / `stroke-opacity: <alpha>` | `<alpha-value>`:裸小数原样、其余数值 → `%`(同 `opacity:`) |
| `fill-rule:nonzero` / `evenodd` / `clip-rule:…` | `fill-rule` / `clip-rule: <值>` | `nonzero \| evenodd` + 全局;非法 → 空 |
| `paint-order:normal` / `fill` / `stroke` / `markers` / `[stroke_fill]` | `paint-order: <值>` | 单关键字枚举;组合走 `[…]`(下划线→空格)|

## Variables

`$` 主题变量(proposal-v0 §值 5)。`$` 按位置区分引用与定义:

| 名称 | 结果 | 说明 |
|---|---|---|
| `$size:2.5rem` | `--size: 2.5rem` | **属性侧** = 定义自定义属性(`$`-去除后的名字,无命名空间映射) |
| `$gap:1rem` | `--gap: 1rem` | 同上 |
| `$color-card-red:#f00` | `--color-card-red: #f00` | 名字可含连字符 |
| `$shadow:[0_0_4px_red]` | `--shadow: 0 0 4px red` | 值走 bracket 处理:`[…]` 去括号、`_` → 空格 |
| `$x:$y` | `--x: var(--y)` | 值侧 `$` 引用也解析 |
| `m:$gap` | `margin: var(--gap)` | **值侧** = 逐字引用(由各规则的 cssvar handler / 颜色 resolveColor 处理) |

尾随 `@cond`(如 `$size:2.5rem@dark`)由 `@` 条件轴作用于整条声明,即"在该条件/模式下定义此变量"。
