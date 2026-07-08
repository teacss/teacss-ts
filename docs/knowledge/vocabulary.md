# TeaCSS preset-standard 词汇表

`presetStandard` 的词汇参考按 `stories/_vocab/categories.ts` 的 canonical group 顺序排列。每个二级标题是 canonical group id,每个三级标题是一页 canonical rule / property 页面;多个前缀可以合并到同一页面。

- 语法以 v00 为准:冒号 `property:value`、统一 `@cond` 条件轴、值后 `!` important。
- 本文件列每页的代表性生成示例;完整逐值表以 Storybook `standard/<group>` 页面和 `stories/_vocab/tables.generated.json` 为准。
- 所有 utility 仍支持条件和 important 管线;若 spec 批准 token 迁移或重命名,以对应 spec 的 public contract 为准。
- 颜色值共用调色板 / 原始 CSS color / `$var` / `$var|fallback` / `/NN` 透明度语法,由各颜色属性自己的前缀承载。
- `bases/reset` 承载 cascade-wide `all:*`;不再有独立 `all` group/page。

Group order:

- [bases](#bases)
- [spacing](#spacing)
- [sizing](#sizing)
- [layouts](#layouts)
- [flexbox](#flexbox)
- [grids](#grids)
- [alignments](#alignments)
- [gutters](#gutters)
- [containments](#containments)
- [tables](#tables)
- [publishing](#publishing)
- [wrapping](#wrapping)
- [overflows](#overflows)
- [scrolling](#scrolling)
- [scrollbars](#scrollbars)
- [fonts](#fonts)
- [typography](#typography)
- [decorations](#decorations)
- [contents](#contents)
- [speech](#speech)
- [gradients](#gradients)
- [backgrounds](#backgrounds)
- [borders](#borders)
- [outlines](#outlines)
- [dividers](#dividers)
- [shadows](#shadows)
- [graphics](#graphics)
- [svgs](#svgs)
- [filters](#filters)
- [compositing](#compositing)
- [masking](#masking)
- [transforms](#transforms)
- [motions](#motions)
- [transitions](#transitions)
- [animations](#animations)
- [adjustments](#adjustments)
- [navigations](#navigations)

---

## bases

### variable

| 名称 | 结果 |
|---|---|
| `$gap:1rem` | `--gap:1rem;` |
| `$brand:#0f766e` | `--brand:#0f766e;` |
| `$x:$gap` | `--x:var(--gap);` |
| `m:$gap` | `margin:var(--gap);` |
| `p:$gap` | `padding:var(--gap);` |
| `w:$gap` | `width:var(--gap);` |

### reset

| 名称 | 结果 |
|---|---|
| `all:inherit` | `all:inherit;` |
| `all:initial` | `all:initial;` |
| `all:revert` | `all:revert;` |
| `all:revert-layer` | `all:revert-layer;` |
| `all:unset` | `all:unset;` |
| `all:$reset` | `all:var(--reset);` |

## spacing

### padding

| 名称 | 结果 |
|---|---|
| `p:1x` | `padding:var(--spacing-1x);` |
| `p:2x` | `padding:var(--spacing-2x);` |
| `p:3x` | `padding:var(--spacing-3x);` |
| `p:4x` | `padding:var(--spacing-4x);` |
| `p:5x` | `padding:var(--spacing-5x);` |
| `p:6x` | `padding:var(--spacing-6x);` |
| `p:7x` | `padding:var(--spacing-7x);` |
| `p:8x` | `padding:var(--spacing-8x);` |
| `p:9x` | `padding:var(--spacing-9x);` |
| … | Storybook 展示剩余 108 条生成示例 |

### margin

| 名称 | 结果 |
|---|---|
| `m:1x` | `margin:var(--spacing-1x);` |
| `m:2x` | `margin:var(--spacing-2x);` |
| `m:3x` | `margin:var(--spacing-3x);` |
| `m:4x` | `margin:var(--spacing-4x);` |
| `m:5x` | `margin:var(--spacing-5x);` |
| `m:6x` | `margin:var(--spacing-6x);` |
| `m:7x` | `margin:var(--spacing-7x);` |
| `m:8x` | `margin:var(--spacing-8x);` |
| `m:9x` | `margin:var(--spacing-9x);` |
| … | Storybook 展示剩余 121 条生成示例 |

### space

| 名称 | 结果 |
|---|---|
| `space-x:1x` | `--T-space-x-reverse:0;margin-left: calc(var(--spacing-1x) * var(--T-space-x-reverse));margin-right: calc(var(--spacing-1x) * calc(1 - var(--T-space-x-reverse)));` |
| `space-x:2x` | `--T-space-x-reverse:0;margin-left: calc(var(--spacing-2x) * var(--T-space-x-reverse));margin-right: calc(var(--spacing-2x) * calc(1 - var(--T-space-x-reverse)));` |
| `space-x:3x` | `--T-space-x-reverse:0;margin-left: calc(var(--spacing-3x) * var(--T-space-x-reverse));margin-right: calc(var(--spacing-3x) * calc(1 - var(--T-space-x-reverse)));` |
| `space-x:4x` | `--T-space-x-reverse:0;margin-left: calc(var(--spacing-4x) * var(--T-space-x-reverse));margin-right: calc(var(--spacing-4x) * calc(1 - var(--T-space-x-reverse)));` |
| `space-x:5x` | `--T-space-x-reverse:0;margin-left: calc(var(--spacing-5x) * var(--T-space-x-reverse));margin-right: calc(var(--spacing-5x) * calc(1 - var(--T-space-x-reverse)));` |
| `space-x:6x` | `--T-space-x-reverse:0;margin-left: calc(var(--spacing-6x) * var(--T-space-x-reverse));margin-right: calc(var(--spacing-6x) * calc(1 - var(--T-space-x-reverse)));` |
| `space-x:7x` | `--T-space-x-reverse:0;margin-left: calc(var(--spacing-7x) * var(--T-space-x-reverse));margin-right: calc(var(--spacing-7x) * calc(1 - var(--T-space-x-reverse)));` |
| `space-x:8x` | `--T-space-x-reverse:0;margin-left: calc(var(--spacing-8x) * var(--T-space-x-reverse));margin-right: calc(var(--spacing-8x) * calc(1 - var(--T-space-x-reverse)));` |
| `space-x:9x` | `--T-space-x-reverse:0;margin-left: calc(var(--spacing-9x) * var(--T-space-x-reverse));margin-right: calc(var(--spacing-9x) * calc(1 - var(--T-space-x-reverse)));` |
| … | Storybook 展示剩余 27 条生成示例 |

### inset

| 名称 | 结果 |
|---|---|
| `i:auto` | `inset:auto;` |
| `i:0` | `inset:0;` |
| `i:1x` | `inset:var(--spacing-1x);` |
| `i:2x` | `inset:var(--spacing-2x);` |
| `i:3x` | `inset:var(--spacing-3x);` |
| `i:4x` | `inset:var(--spacing-4x);` |
| `i:5x` | `inset:var(--spacing-5x);` |
| `i:6x` | `inset:var(--spacing-6x);` |
| `i:7x` | `inset:var(--spacing-7x);` |
| … | Storybook 展示剩余 251 条生成示例 |

## sizing

### width

| 名称 | 结果 |
|---|---|
| `w:auto` | `width:auto;` |
| `w:full` | `width:100%;` |
| `w:1c` | `width:var(--container-1c);` |
| `w:2c` | `width:var(--container-2c);` |
| `w:3c` | `width:var(--container-3c);` |
| `w:4c` | `width:var(--container-4c);` |
| `w:5c` | `width:var(--container-5c);` |
| `w:6c` | `width:var(--container-6c);` |
| `w:7c` | `width:var(--container-7c);` |
| … | Storybook 展示剩余 85 条生成示例 |

### height

| 名称 | 结果 |
|---|---|
| `h:auto` | `height:auto;` |
| `h:full` | `height:100%;` |
| `h:1c` | `height:var(--container-1c);` |
| `h:2c` | `height:var(--container-2c);` |
| `h:3c` | `height:var(--container-3c);` |
| `h:4c` | `height:var(--container-4c);` |
| `h:5c` | `height:var(--container-5c);` |
| `h:6c` | `height:var(--container-6c);` |
| `h:7c` | `height:var(--container-7c);` |
| … | Storybook 展示剩余 85 条生成示例 |

### inline-size

| 名称 | 结果 |
|---|---|
| `a-size:auto` | `inline-size:auto;` |
| `a-size:full` | `inline-size:100%;` |
| `a-size:1c` | `inline-size:var(--container-1c);` |
| `a-size:2c` | `inline-size:var(--container-2c);` |
| `a-size:3c` | `inline-size:var(--container-3c);` |
| `a-size:4c` | `inline-size:var(--container-4c);` |
| `a-size:5c` | `inline-size:var(--container-5c);` |
| `a-size:6c` | `inline-size:var(--container-6c);` |
| `a-size:7c` | `inline-size:var(--container-7c);` |
| … | Storybook 展示剩余 85 条生成示例 |

### block-size

| 名称 | 结果 |
|---|---|
| `c-size:auto` | `block-size:auto;` |
| `c-size:full` | `block-size:100%;` |
| `c-size:1c` | `block-size:var(--container-1c);` |
| `c-size:2c` | `block-size:var(--container-2c);` |
| `c-size:3c` | `block-size:var(--container-3c);` |
| `c-size:4c` | `block-size:var(--container-4c);` |
| `c-size:5c` | `block-size:var(--container-5c);` |
| `c-size:6c` | `block-size:var(--container-6c);` |
| `c-size:7c` | `block-size:var(--container-7c);` |
| … | Storybook 展示剩余 85 条生成示例 |

## layouts

### display

| 名称 | 结果 |
|---|---|
| `display:block` | `display:block;` |
| `display:inline` | `display:inline;` |
| `display:inline-block` | `display:inline-block;` |
| `display:inline-flex` | `display:inline-flex;` |
| `display:inline-grid` | `display:inline-grid;` |
| `display:inline-table` | `display:inline-table;` |
| `display:flex` | `display:flex;` |
| `display:grid` | `display:grid;` |
| `display:table` | `display:table;` |
| … | Storybook 展示剩余 46 条生成示例 |

### visibility

| 名称 | 结果 |
|---|---|
| `vis:visible` | `visibility:visible;` |
| `vis:hidden` | `visibility:hidden;` |
| `vis:collapse` | `visibility:collapse;` |
| `vis:inherit` | `visibility:inherit;` |
| `vis:initial` | `visibility:initial;` |
| `vis:revert` | `visibility:revert;` |
| `vis:revert-layer` | `visibility:revert-layer;` |
| `vis:unset` | `visibility:unset;` |

### position

| 名称 | 结果 |
|---|---|
| `position:static` | `position:static;` |
| `position:fixed` | `position:fixed;` |
| `position:absolute` | `position:absolute;` |
| `position:relative` | `position:relative;` |
| `position:sticky` | `position:sticky;` |
| `position:inherit` | `position:inherit;` |
| `position:initial` | `position:initial;` |
| `position:revert` | `position:revert;` |
| `position:revert-layer` | `position:revert-layer;` |
| … | Storybook 展示剩余 6 条生成示例 |

### box-sizing

| 名称 | 结果 |
|---|---|
| `box-sizing:border` | `box-sizing:border-box;` |
| `box-sizing:content` | `box-sizing:content-box;` |
| `box-sizing:border-box` | `box-sizing:border-box;` |
| `box-sizing:content-box` | `box-sizing:content-box;` |
| `box-sizing:inherit` | `box-sizing:inherit;` |
| `box-sizing:initial` | `box-sizing:initial;` |
| `box-sizing:revert` | `box-sizing:revert;` |
| `box-sizing:revert-layer` | `box-sizing:revert-layer;` |
| `box-sizing:unset` | `box-sizing:unset;` |
| … | Storybook 展示剩余 2 条生成示例 |

### float

| 名称 | 结果 |
|---|---|
| `float:left` | `float:left;` |
| `float:right` | `float:right;` |
| `float:start` | `float:inline-start;` |
| `float:end` | `float:inline-end;` |
| `float:inline-start` | `float:inline-start;` |
| `float:inline-end` | `float:inline-end;` |
| `float:none` | `float:none;` |
| `float:inherit` | `float:inherit;` |
| `float:initial` | `float:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

### clear

| 名称 | 结果 |
|---|---|
| `clear:left` | `clear:left;` |
| `clear:right` | `clear:right;` |
| `clear:both` | `clear:both;` |
| `clear:start` | `clear:inline-start;` |
| `clear:end` | `clear:inline-end;` |
| `clear:inline-start` | `clear:inline-start;` |
| `clear:inline-end` | `clear:inline-end;` |
| `clear:none` | `clear:none;` |
| `clear:inherit` | `clear:inherit;` |
| … | Storybook 展示剩余 4 条生成示例 |

### z-index

| 名称 | 结果 |
|---|---|
| `z-index:auto` | `z-index:auto;` |
| `z-index:1` | `z-index:1;` |
| `z-index:10` | `z-index:10;` |
| `z-index:100` | `z-index:100;` |
| `z-index:-1` | `z-index:-1;` |

### overlay

| 名称 | 结果 |
|---|---|
| `overlay:auto` | `overlay:auto;` |
| `overlay:none` | `overlay:none;` |
| `overlay:inherit` | `overlay:inherit;` |
| `overlay:initial` | `overlay:initial;` |
| `overlay:revert` | `overlay:revert;` |
| `overlay:revert-layer` | `overlay:revert-layer;` |
| `overlay:unset` | `overlay:unset;` |

### anchor-name

| 名称 | 结果 |
|---|---|
| `anchor-name:none` | `anchor-name:none;` |
| `anchor-name:--anchor` | `anchor-name:--anchor;` |
| `anchor-name:--tooltip` | `anchor-name:--tooltip;` |

### anchor-scope

| 名称 | 结果 |
|---|---|
| `anchor-scope:none` | `anchor-scope:none;` |
| `anchor-scope:all` | `anchor-scope:all;` |
| `anchor-scope:--anchor` | `anchor-scope:--anchor;` |
| `anchor-scope:[--anchor,_--tooltip]` | `anchor-scope:--anchor, --tooltip;` |

### position-anchor

| 名称 | 结果 |
|---|---|
| `position-anchor:auto` | `position-anchor:auto;` |
| `position-anchor:--anchor` | `position-anchor:--anchor;` |
| `position-anchor:--tooltip` | `position-anchor:--tooltip;` |

### position-area

| 名称 | 结果 |
|---|---|
| `position-area:top` | `position-area:top;` |
| `position-area:bottom` | `position-area:bottom;` |
| `position-area:left` | `position-area:left;` |
| `position-area:right` | `position-area:right;` |
| `position-area:center` | `position-area:center;` |
| `position-area:start` | `position-area:start;` |
| `position-area:end` | `position-area:end;` |
| `position-area:span-all` | `position-area:span-all;` |
| `position-area:block-start` | `position-area:block-start;` |
| … | Storybook 展示剩余 4 条生成示例 |

### position-visibility

| 名称 | 结果 |
|---|---|
| `position-vis:always` | `position-visibility:always;` |
| `position-vis:anchors-valid` | `position-visibility:anchors-valid;` |
| `position-vis:anchors-visible` | `position-visibility:anchors-visible;` |
| `position-vis:no-overflow` | `position-visibility:no-overflow;` |
| `position-vis:inherit` | `position-visibility:inherit;` |
| `position-vis:initial` | `position-visibility:initial;` |
| `position-vis:revert` | `position-visibility:revert;` |
| `position-vis:revert-layer` | `position-visibility:revert-layer;` |
| `position-vis:unset` | `position-visibility:unset;` |
| … | Storybook 展示剩余 1 条生成示例 |

### position-try

| 名称 | 结果 |
|---|---|
| `position-try:none` | `position-try:none;` |
| `position-try:flip-block` | `position-try:flip-block;` |
| `position-try:flip-inline` | `position-try:flip-inline;` |
| `position-try:top` | `position-try:top;` |
| `position-try:--fallback` | `position-try:--fallback;` |
| `position-try:[most-height_flip-block]` | `position-try:most-height flip-block;` |
| `position-try:[most-width_flip-inline,_--fallback]` | `position-try:most-width flip-inline, --fallback;` |
| `position-try:$try` | `position-try:var(--try);` |
| `position-try:normal` | `position-try:normal;` |
| … | Storybook 展示剩余 9 条生成示例 |

### position-try-fallbacks

| 名称 | 结果 |
|---|---|
| `position-try-fallbacks:none` | `position-try-fallbacks:none;` |
| `position-try-fallbacks:flip-block` | `position-try-fallbacks:flip-block;` |
| `position-try-fallbacks:flip-inline` | `position-try-fallbacks:flip-inline;` |
| `position-try-fallbacks:flip-start` | `position-try-fallbacks:flip-start;` |
| `position-try-fallbacks:top` | `position-try-fallbacks:top;` |
| `position-try-fallbacks:inline-end` | `position-try-fallbacks:inline-end;` |
| `position-try-fallbacks:--fallback` | `position-try-fallbacks:--fallback;` |
| `position-try-fallbacks:[flip-inline_flip-block,_--fallback]` | `position-try-fallbacks:flip-inline flip-block, --fallback;` |

### position-try-order

| 名称 | 结果 |
|---|---|
| `position-try-order:normal` | `position-try-order:normal;` |
| `position-try-order:most-width` | `position-try-order:most-width;` |
| `position-try-order:most-height` | `position-try-order:most-height;` |
| `position-try-order:most-block-size` | `position-try-order:most-block-size;` |
| `position-try-order:most-inline-size` | `position-try-order:most-inline-size;` |
| `position-try-order:inherit` | `position-try-order:inherit;` |
| `position-try-order:initial` | `position-try-order:initial;` |
| `position-try-order:revert` | `position-try-order:revert;` |
| `position-try-order:revert-layer` | `position-try-order:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

## flexbox

### flex

| 名称 | 结果 |
|---|---|
| `flex:none` | `flex:none;` |
| `flex:initial` | `flex:0 1 auto;` |
| `flex:auto` | `flex:1 1 auto;` |

### flex-direction

| 名称 | 结果 |
|---|---|
| `flex-direction:row` | `flex-direction:row;` |
| `flex-direction:row-reverse` | `flex-direction:row-reverse;` |
| `flex-direction:column` | `flex-direction:column;` |
| `flex-direction:column-reverse` | `flex-direction:column-reverse;` |

### flex-wrap

| 名称 | 结果 |
|---|---|
| `flex-wrap:wrap` | `flex-wrap:wrap;` |
| `flex-wrap:nowrap` | `flex-wrap:nowrap;` |
| `flex-wrap:wrap-reverse` | `flex-wrap:wrap-reverse;` |
| `flex-wrap` | `flex-wrap:wrap;` |
| `flex-nowrap` | `flex-wrap:nowrap;` |
| `flex-wrap-reverse` | `flex-wrap:wrap-reverse;` |

### flex-basis

| 名称 | 结果 |
|---|---|
| `flex-basis:auto` | `flex-basis:auto;` |
| `flex-basis:full` | `flex-basis:100%;` |
| `flex-basis:content` | `flex-basis:content;` |
| `flex-basis:min` | `flex-basis:min-content;` |
| `flex-basis:max` | `flex-basis:max-content;` |
| `flex-basis:fit` | `flex-basis:fit-content;` |
| `flex-basis:stretch` | `flex-basis:stretch;` |
| `flex-basis:px` | `flex-basis:1px;` |
| `flex-basis:1c` | `flex-basis:var(--container-1c);` |
| … | Storybook 展示剩余 8 条生成示例 |

### flex-grow

| 名称 | 结果 |
|---|---|
| `flex-grow:0` | `flex-grow:0;` |
| `flex-grow:1` | `flex-grow:1;` |

### flex-shrink

| 名称 | 结果 |
|---|---|
| `flex-shrink:0` | `flex-shrink:0;` |
| `flex-shrink:1` | `flex-shrink:1;` |
| `flex-shrink:none` | `flex-shrink:0;` |

### order

| 名称 | 结果 |
|---|---|
| `order:first` | `order:calc(-infinity);` |
| `order:last` | `order:calc(infinity);` |
| `order:none` | `order:0;` |

## grids

### grid-columns

| 名称 | 结果 |
|---|---|
| `grid-columns:none` | `grid-template-columns:none;` |
| `grid-columns:subgrid` | `grid-template-columns:subgrid;` |
| `grid-columns:stretch` | `grid-template-columns:minmax(0, 1fr);` |
| `grid-columns:1` | `grid-template-columns:repeat(1,minmax(0,1fr));` |
| `grid-columns:2` | `grid-template-columns:repeat(2,minmax(0,1fr));` |
| `grid-columns:3` | `grid-template-columns:repeat(3,minmax(0,1fr));` |
| `grid-columns:4` | `grid-template-columns:repeat(4,minmax(0,1fr));` |
| `grid-columns:5` | `grid-template-columns:repeat(5,minmax(0,1fr));` |
| `grid-columns:6` | `grid-template-columns:repeat(6,minmax(0,1fr));` |
| … | Storybook 展示剩余 3 条生成示例 |

### grid-rows

| 名称 | 结果 |
|---|---|
| `grid-rows:none` | `grid-template-rows:none;` |
| `grid-rows:subgrid` | `grid-template-rows:subgrid;` |
| `grid-rows:stretch` | `grid-template-rows:minmax(0, 1fr);` |
| `grid-rows:1` | `grid-template-rows:repeat(1,minmax(0,1fr));` |
| `grid-rows:2` | `grid-template-rows:repeat(2,minmax(0,1fr));` |
| `grid-rows:3` | `grid-template-rows:repeat(3,minmax(0,1fr));` |
| `grid-rows:4` | `grid-template-rows:repeat(4,minmax(0,1fr));` |
| `grid-rows:5` | `grid-template-rows:repeat(5,minmax(0,1fr));` |
| `grid-rows:6` | `grid-template-rows:repeat(6,minmax(0,1fr));` |
| … | Storybook 展示剩余 3 条生成示例 |

### grid-auto-flow

| 名称 | 结果 |
|---|---|
| `grid-auto-flow:row` | `grid-auto-flow:row;` |
| `grid-auto-flow:column` | `grid-auto-flow:column;` |
| `grid-auto-flow:dense` | `grid-auto-flow:dense;` |
| `grid-auto-flow:row-dense` | `grid-auto-flow:row dense;` |
| `grid-auto-flow:column-dense` | `grid-auto-flow:column dense;` |
| `grid-auto-flow:inherit` | `grid-auto-flow:inherit;` |
| `grid-auto-flow:initial` | `grid-auto-flow:initial;` |
| `grid-auto-flow:revert` | `grid-auto-flow:revert;` |
| `grid-auto-flow:revert-layer` | `grid-auto-flow:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### grid-auto-columns

| 名称 | 结果 |
|---|---|
| `grid-auto-columns:auto` | `grid-auto-columns:auto;` |
| `grid-auto-columns:min` | `grid-auto-columns:min-content;` |
| `grid-auto-columns:max` | `grid-auto-columns:max-content;` |
| `grid-auto-columns:fr` | `grid-auto-columns:minmax(0,1fr);` |

### grid-auto-rows

| 名称 | 结果 |
|---|---|
| `grid-auto-rows:auto` | `grid-auto-rows:auto;` |
| `grid-auto-rows:min` | `grid-auto-rows:min-content;` |
| `grid-auto-rows:max` | `grid-auto-rows:max-content;` |
| `grid-auto-rows:fr` | `grid-auto-rows:minmax(0,1fr);` |

### grid-area

| 名称 | 结果 |
|---|---|
| `grid-area:[1/1/2/3]` | `grid-area:1/1/2/3;` |
| `grid-area:[a]` | `grid-area:a;` |
| `grid-area:auto` | `grid-area:auto;` |

### grid-areas

| 名称 | 结果 |
|---|---|
| `grid-areas:none` | `grid-template-areas:none;` |
| `grid-areas:$layout` | `grid-template-areas:var(--layout);` |

### grid-column

| 名称 | 结果 |
|---|---|
| `grid-column:[1/3]` | `grid-column:1/3;` |
| `grid-column:[span_2/auto]` | `grid-column:span 2/auto;` |
| `grid-column:auto` | `grid-column:auto;` |

### grid-column-span

| 名称 | 结果 |
|---|---|
| `grid-column-span:1` | `grid-column:span 1/span 1;` |
| `grid-column-span:2` | `grid-column:span 2/span 2;` |
| `grid-column-span:3` | `grid-column:span 3/span 3;` |
| `grid-column-span:full` | `grid-column:1/-1;` |

### grid-column-start

| 名称 | 结果 |
|---|---|
| `grid-column-start:1` | `grid-column-start:1;` |
| `grid-column-start:2` | `grid-column-start:2;` |
| `grid-column-start:-1` | `grid-column-start:-1;` |
| `grid-column-start:auto` | `grid-column-start:auto;` |
| `grid-column-start:[span_2]` | `grid-column-start:span 2;` |

### grid-column-end

| 名称 | 结果 |
|---|---|
| `grid-column-end:1` | `grid-column-end:1;` |
| `grid-column-end:3` | `grid-column-end:3;` |
| `grid-column-end:-1` | `grid-column-end:-1;` |
| `grid-column-end:auto` | `grid-column-end:auto;` |
| `grid-column-end:[span_2]` | `grid-column-end:span 2;` |

### grid-row

| 名称 | 结果 |
|---|---|
| `grid-row:[1/3]` | `grid-row:1/3;` |
| `grid-row:[span_2/auto]` | `grid-row:span 2/auto;` |
| `grid-row:auto` | `grid-row:auto;` |

### grid-row-span

| 名称 | 结果 |
|---|---|
| `grid-row-span:1` | `grid-row:span 1/span 1;` |
| `grid-row-span:2` | `grid-row:span 2/span 2;` |
| `grid-row-span:3` | `grid-row:span 3/span 3;` |
| `grid-row-span:full` | `grid-row:1/-1;` |

### grid-row-start

| 名称 | 结果 |
|---|---|
| `grid-row-start:1` | `grid-row-start:1;` |
| `grid-row-start:2` | `grid-row-start:2;` |
| `grid-row-start:-1` | `grid-row-start:-1;` |
| `grid-row-start:auto` | `grid-row-start:auto;` |
| `grid-row-start:[span_2]` | `grid-row-start:span 2;` |

### grid-row-end

| 名称 | 结果 |
|---|---|
| `grid-row-end:1` | `grid-row-end:1;` |
| `grid-row-end:3` | `grid-row-end:3;` |
| `grid-row-end:-1` | `grid-row-end:-1;` |
| `grid-row-end:auto` | `grid-row-end:auto;` |
| `grid-row-end:[span_2]` | `grid-row-end:span 2;` |

### item-direction

| 名称 | 结果 |
|---|---|
| `item-direction:auto` | `item-direction:auto;` |
| `item-direction:row` | `item-direction:row;` |
| `item-direction:column` | `item-direction:column;` |
| `item-direction:row-reverse` | `item-direction:row-reverse;` |
| `item-direction:column-reverse` | `item-direction:column-reverse;` |
| `item-direction:inherit` | `item-direction:inherit;` |
| `item-direction:initial` | `item-direction:initial;` |
| `item-direction:revert` | `item-direction:revert;` |
| `item-direction:revert-layer` | `item-direction:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### item-track

| 名称 | 结果 |
|---|---|
| `item-track:auto` | `item-track:auto;` |
| `item-track:row` | `item-track:row;` |
| `item-track:column` | `item-track:column;` |
| `item-track:row-reverse` | `item-track:row-reverse;` |
| `item-track:column-reverse` | `item-track:column-reverse;` |
| `item-track:inherit` | `item-track:inherit;` |
| `item-track:initial` | `item-track:initial;` |
| `item-track:revert` | `item-track:revert;` |
| `item-track:revert-layer` | `item-track:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### item-wrap

| 名称 | 结果 |
|---|---|
| `item-wrap:auto` | `item-wrap:auto;` |
| `item-wrap:nowrap` | `item-wrap:nowrap;` |
| `item-wrap:wrap` | `item-wrap:wrap;` |
| `item-wrap:normal` | `item-wrap:normal;` |
| `item-wrap:reverse` | `item-wrap:reverse;` |
| `item-wrap:wrap-reverse` | `item-wrap:wrap-reverse;` |
| `item-wrap:inherit` | `item-wrap:inherit;` |
| `item-wrap:initial` | `item-wrap:initial;` |
| `item-wrap:revert` | `item-wrap:revert;` |
| … | Storybook 展示剩余 3 条生成示例 |

### item-cross

| 名称 | 结果 |
|---|---|
| `item-cross:auto` | `item-cross:auto;` |
| `item-cross:nowrap` | `item-cross:nowrap;` |
| `item-cross:wrap` | `item-cross:wrap;` |
| `item-cross:normal` | `item-cross:normal;` |
| `item-cross:reverse` | `item-cross:reverse;` |
| `item-cross:wrap-reverse` | `item-cross:wrap-reverse;` |
| `item-cross:inherit` | `item-cross:inherit;` |
| `item-cross:initial` | `item-cross:initial;` |
| `item-cross:revert` | `item-cross:revert;` |
| … | Storybook 展示剩余 3 条生成示例 |

### item-pack

| 名称 | 结果 |
|---|---|
| `item-pack:normal` | `item-pack:normal;` |
| `item-pack:dense` | `item-pack:dense;` |
| `item-pack:balance` | `item-pack:balance;` |
| `item-pack:dense-balance` | `item-pack:dense balance;` |
| `item-pack:inherit` | `item-pack:inherit;` |
| `item-pack:initial` | `item-pack:initial;` |
| `item-pack:revert` | `item-pack:revert;` |
| `item-pack:revert-layer` | `item-pack:revert-layer;` |
| `item-pack:unset` | `item-pack:unset;` |
| … | Storybook 展示剩余 1 条生成示例 |

### flow-tolerance

| 名称 | 结果 |
|---|---|
| `flow-tolerance:normal` | `flow-tolerance:normal;` |
| `flow-tolerance:infinite` | `flow-tolerance:infinite;` |
| `flow-tolerance:2` | `flow-tolerance:0.5rem;` |
| `flow-tolerance:[12%]` | `flow-tolerance:12%;` |
| `flow-tolerance:$slack` | `flow-tolerance:var(--slack);` |
| `flow-tolerance:inherit` | `flow-tolerance:inherit;` |
| `flow-tolerance:initial` | `flow-tolerance:initial;` |
| `flow-tolerance:revert` | `flow-tolerance:revert;` |
| `flow-tolerance:revert-layer` | `flow-tolerance:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

## alignments

### justify-content

| 名称 | 结果 |
|---|---|
| `justify-content:center` | `justify-content:center;` |
| `justify-content:safe-center` | `justify-content:safe center;` |
| `justify-content:start` | `justify-content:flex-start;` |
| `justify-content:end` | `justify-content:flex-end;` |
| `justify-content:safe-end` | `justify-content:safe flex-end;` |
| `justify-content:normal` | `justify-content:normal;` |
| `justify-content:between` | `justify-content:space-between;` |
| `justify-content:around` | `justify-content:space-around;` |
| `justify-content:evenly` | `justify-content:space-evenly;` |
| … | Storybook 展示剩余 6 条生成示例 |

### justify-items

| 名称 | 结果 |
|---|---|
| `justify-items:center` | `justify-items:center;` |
| `justify-items:safe-center` | `justify-items:safe center;` |
| `justify-items:start` | `justify-items:start;` |
| `justify-items:end` | `justify-items:end;` |
| `justify-items:safe-end` | `justify-items:safe end;` |
| `justify-items:normal` | `justify-items:normal;` |
| `justify-items:stretch` | `justify-items:stretch;` |
| `justify-items:inherit` | `justify-items:inherit;` |
| `justify-items:initial` | `justify-items:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

### justify-self

| 名称 | 结果 |
|---|---|
| `justify-self:auto` | `justify-self:auto;` |
| `justify-self:center` | `justify-self:center;` |
| `justify-self:safe-center` | `justify-self:safe center;` |
| `justify-self:start` | `justify-self:start;` |
| `justify-self:end` | `justify-self:end;` |
| `justify-self:safe-end` | `justify-self:safe end;` |
| `justify-self:stretch` | `justify-self:stretch;` |
| `justify-self:inherit` | `justify-self:inherit;` |
| `justify-self:initial` | `justify-self:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

### align-content

| 名称 | 结果 |
|---|---|
| `align-content:center` | `align-content:center;` |
| `align-content:start` | `align-content:flex-start;` |
| `align-content:end` | `align-content:flex-end;` |
| `align-content:normal` | `align-content:normal;` |
| `align-content:between` | `align-content:space-between;` |
| `align-content:around` | `align-content:space-around;` |
| `align-content:evenly` | `align-content:space-evenly;` |
| `align-content:baseline` | `align-content:baseline;` |
| `align-content:stretch` | `align-content:stretch;` |
| … | Storybook 展示剩余 5 条生成示例 |

### align-items

| 名称 | 结果 |
|---|---|
| `align-items:center` | `align-items:center;` |
| `align-items:safe-center` | `align-items:safe center;` |
| `align-items:start` | `align-items:flex-start;` |
| `align-items:end` | `align-items:flex-end;` |
| `align-items:safe-end` | `align-items:safe flex-end;` |
| `align-items:baseline` | `align-items:baseline;` |
| `align-items:last` | `align-items:last baseline;` |
| `align-items:stretch` | `align-items:stretch;` |
| `align-items:inherit` | `align-items:inherit;` |
| … | Storybook 展示剩余 4 条生成示例 |

### align-self

| 名称 | 结果 |
|---|---|
| `align-self:auto` | `align-self:auto;` |
| `align-self:center` | `align-self:center;` |
| `align-self:safe-center` | `align-self:safe center;` |
| `align-self:start` | `align-self:flex-start;` |
| `align-self:end` | `align-self:flex-end;` |
| `align-self:safe-end` | `align-self:safe flex-end;` |
| `align-self:baseline` | `align-self:baseline;` |
| `align-self:last` | `align-self:last baseline;` |
| `align-self:stretch` | `align-self:stretch;` |
| … | Storybook 展示剩余 5 条生成示例 |

### place-content

| 名称 | 结果 |
|---|---|
| `place-content:center` | `place-content:center;` |
| `place-content:safe-center` | `place-content:safe center;` |
| `place-content:start` | `place-content:start;` |
| `place-content:end` | `place-content:end;` |
| `place-content:safe-end` | `place-content:safe end;` |
| `place-content:between` | `place-content:space-between;` |
| `place-content:around` | `place-content:space-around;` |
| `place-content:evenly` | `place-content:space-evenly;` |
| `place-content:stretch` | `place-content:stretch;` |
| … | Storybook 展示剩余 5 条生成示例 |

### place-items

| 名称 | 结果 |
|---|---|
| `place-items:center` | `place-items:center;` |
| `place-items:safe-center` | `place-items:safe center;` |
| `place-items:start` | `place-items:start;` |
| `place-items:end` | `place-items:end;` |
| `place-items:safe-end` | `place-items:safe end;` |
| `place-items:baseline` | `place-items:baseline;` |
| `place-items:stretch` | `place-items:stretch;` |
| `place-items:inherit` | `place-items:inherit;` |
| `place-items:initial` | `place-items:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

### place-self

| 名称 | 结果 |
|---|---|
| `place-self:auto` | `place-self:auto;` |
| `place-self:center` | `place-self:center;` |
| `place-self:safe-center` | `place-self:safe center;` |
| `place-self:start` | `place-self:start;` |
| `place-self:end` | `place-self:end;` |
| `place-self:safe-end` | `place-self:safe end;` |
| `place-self:stretch` | `place-self:stretch;` |
| `place-self:inherit` | `place-self:inherit;` |
| `place-self:initial` | `place-self:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

## gutters

### gap

| 名称 | 结果 |
|---|---|
| `gap:0` | `gap:0;` |
| `gap:1x` | `gap:var(--spacing-1x);` |
| `gap:2x` | `gap:var(--spacing-2x);` |
| `gap:3x` | `gap:var(--spacing-3x);` |
| `gap:4x` | `gap:var(--spacing-4x);` |
| `gap:5x` | `gap:var(--spacing-5x);` |
| `gap:6x` | `gap:var(--spacing-6x);` |
| `gap:7x` | `gap:var(--spacing-7x);` |
| `gap:8x` | `gap:var(--spacing-8x);` |
| … | Storybook 展示剩余 2 条生成示例 |

### column-gap

| 名称 | 结果 |
|---|---|
| `gap-column:0` | `column-gap:0;` |
| `gap-column:1x` | `column-gap:var(--spacing-1x);` |
| `gap-column:2x` | `column-gap:var(--spacing-2x);` |
| `gap-column:3x` | `column-gap:var(--spacing-3x);` |
| `gap-column:4x` | `column-gap:var(--spacing-4x);` |
| `gap-column:5x` | `column-gap:var(--spacing-5x);` |
| `gap-column:6x` | `column-gap:var(--spacing-6x);` |
| `gap-column:7x` | `column-gap:var(--spacing-7x);` |
| `gap-column:8x` | `column-gap:var(--spacing-8x);` |
| … | Storybook 展示剩余 2 条生成示例 |

### row-gap

| 名称 | 结果 |
|---|---|
| `gap-row:0` | `row-gap:0;` |
| `gap-row:1x` | `row-gap:var(--spacing-1x);` |
| `gap-row:2x` | `row-gap:var(--spacing-2x);` |
| `gap-row:3x` | `row-gap:var(--spacing-3x);` |
| `gap-row:4x` | `row-gap:var(--spacing-4x);` |
| `gap-row:5x` | `row-gap:var(--spacing-5x);` |
| `gap-row:6x` | `row-gap:var(--spacing-6x);` |
| `gap-row:7x` | `row-gap:var(--spacing-7x);` |
| `gap-row:8x` | `row-gap:var(--spacing-8x);` |
| … | Storybook 展示剩余 2 条生成示例 |

### rule

| 名称 | 结果 |
|---|---|
| `rule` | `rule:1px solid var(--color-border, #D9D9D9);` |
| `rule:[2px_solid_red]` | `rule:2px solid red;` |
| `rule:[thin_dashed_currentColor]` | `rule:thin dashed currentColor;` |
| `rule:[repeat(2,_1px_solid_red,_3px_dotted_blue)]` | `rule:repeat(2, 1px solid red, 3px dotted blue);` |
| `rule:$rule` | `rule:var(--rule);` |
| `rule:inherit` | `rule:inherit;` |
| `rule:initial` | `rule:initial;` |
| `rule:revert` | `rule:revert;` |
| `rule:revert-layer` | `rule:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### column-rule

| 名称 | 结果 |
|---|---|
| `rule-column` | `column-rule:1px solid var(--color-border, #D9D9D9);` |
| `rule-column:[2px_solid_red]` | `column-rule:2px solid red;` |
| `rule-column:[thin_dashed_currentColor]` | `column-rule:thin dashed currentColor;` |
| `rule-column:[repeat(2,_1px_solid_red,_3px_dotted_blue)]` | `column-rule:repeat(2, 1px solid red, 3px dotted blue);` |
| `rule-column:$rule` | `column-rule:var(--rule);` |
| `rule-column:inherit` | `column-rule:inherit;` |
| `rule-column:initial` | `column-rule:initial;` |
| `rule-column:revert` | `column-rule:revert;` |
| `rule-column:revert-layer` | `column-rule:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### row-rule

| 名称 | 结果 |
|---|---|
| `rule-row` | `row-rule:1px solid var(--color-border, #D9D9D9);` |
| `rule-row:[2px_solid_red]` | `row-rule:2px solid red;` |
| `rule-row:[thin_dashed_currentColor]` | `row-rule:thin dashed currentColor;` |
| `rule-row:[repeat(2,_1px_solid_red,_3px_dotted_blue)]` | `row-rule:repeat(2, 1px solid red, 3px dotted blue);` |
| `rule-row:$rule` | `row-rule:var(--rule);` |
| `rule-row:inherit` | `row-rule:inherit;` |
| `rule-row:initial` | `row-rule:initial;` |
| `rule-row:revert` | `row-rule:revert;` |
| `rule-row:revert-layer` | `row-rule:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### rule-break

| 名称 | 结果 |
|---|---|
| `rule-break:normal` | `rule-break:normal;` |
| `rule-break:none` | `rule-break:none;` |
| `rule-break:intersection` | `rule-break:intersection;` |
| `rule-break:inherit` | `rule-break:inherit;` |
| `rule-break:initial` | `rule-break:initial;` |
| `rule-break:revert` | `rule-break:revert;` |
| `rule-break:revert-layer` | `rule-break:revert-layer;` |
| `rule-break:unset` | `rule-break:unset;` |

### column-rule-break

| 名称 | 结果 |
|---|---|
| `rule-column-break:normal` | `column-rule-break:normal;` |
| `rule-column-break:none` | `column-rule-break:none;` |
| `rule-column-break:intersection` | `column-rule-break:intersection;` |
| `rule-column-break:inherit` | `column-rule-break:inherit;` |
| `rule-column-break:initial` | `column-rule-break:initial;` |
| `rule-column-break:revert` | `column-rule-break:revert;` |
| `rule-column-break:revert-layer` | `column-rule-break:revert-layer;` |
| `rule-column-break:unset` | `column-rule-break:unset;` |

### row-rule-break

| 名称 | 结果 |
|---|---|
| `rule-row-break:normal` | `row-rule-break:normal;` |
| `rule-row-break:none` | `row-rule-break:none;` |
| `rule-row-break:intersection` | `row-rule-break:intersection;` |
| `rule-row-break:inherit` | `row-rule-break:inherit;` |
| `rule-row-break:initial` | `row-rule-break:initial;` |
| `rule-row-break:revert` | `row-rule-break:revert;` |
| `rule-row-break:revert-layer` | `row-rule-break:revert-layer;` |
| `rule-row-break:unset` | `row-rule-break:unset;` |

### rule-color

| 名称 | 结果 |
|---|---|
| `rule-color:gray-100` | `rule-color:var(--color-gray-100);` |
| `rule-color:gray-150` | `rule-color:var(--color-gray-150);` |
| `rule-color:gray-200` | `rule-color:var(--color-gray-200);` |
| `rule-color:gray-300` | `rule-color:var(--color-gray-300);` |
| `rule-color:gray-400` | `rule-color:var(--color-gray-400);` |
| `rule-color:gray-500` | `rule-color:var(--color-gray-500);` |
| `rule-color:gray-600` | `rule-color:var(--color-gray-600);` |
| `rule-color:gray-700` | `rule-color:var(--color-gray-700);` |
| `rule-color:gray-800` | `rule-color:var(--color-gray-800);` |
| … | Storybook 展示剩余 370 条生成示例 |

### column-rule-color

| 名称 | 结果 |
|---|---|
| `rule-column-color:gray-100` | `column-rule-color:var(--color-gray-100);` |
| `rule-column-color:gray-150` | `column-rule-color:var(--color-gray-150);` |
| `rule-column-color:gray-200` | `column-rule-color:var(--color-gray-200);` |
| `rule-column-color:gray-300` | `column-rule-color:var(--color-gray-300);` |
| `rule-column-color:gray-400` | `column-rule-color:var(--color-gray-400);` |
| `rule-column-color:gray-500` | `column-rule-color:var(--color-gray-500);` |
| `rule-column-color:gray-600` | `column-rule-color:var(--color-gray-600);` |
| `rule-column-color:gray-700` | `column-rule-color:var(--color-gray-700);` |
| `rule-column-color:gray-800` | `column-rule-color:var(--color-gray-800);` |
| … | Storybook 展示剩余 370 条生成示例 |

### row-rule-color

| 名称 | 结果 |
|---|---|
| `rule-row-color:gray-100` | `row-rule-color:var(--color-gray-100);` |
| `rule-row-color:gray-150` | `row-rule-color:var(--color-gray-150);` |
| `rule-row-color:gray-200` | `row-rule-color:var(--color-gray-200);` |
| `rule-row-color:gray-300` | `row-rule-color:var(--color-gray-300);` |
| `rule-row-color:gray-400` | `row-rule-color:var(--color-gray-400);` |
| `rule-row-color:gray-500` | `row-rule-color:var(--color-gray-500);` |
| `rule-row-color:gray-600` | `row-rule-color:var(--color-gray-600);` |
| `rule-row-color:gray-700` | `row-rule-color:var(--color-gray-700);` |
| `rule-row-color:gray-800` | `row-rule-color:var(--color-gray-800);` |
| … | Storybook 展示剩余 370 条生成示例 |

### rule-inset

| 名称 | 结果 |
|---|---|
| `rule-inset:0` | `rule-inset:0;` |
| `rule-inset:1` | `rule-inset:calc(var(--spacing) * 1);` |
| `rule-inset:1x` | `rule-inset:var(--spacing-1x);` |
| `rule-inset:2` | `rule-inset:calc(var(--spacing) * 2);` |
| `rule-inset:[10%]` | `rule-inset:10%;` |
| `rule-inset:[-5px]` | `rule-inset:-5px;` |
| `rule-inset:[2px_4px/6px_8px]` | `rule-inset:2px 4px/6px 8px;` |
| `rule-inset:$inset` | `rule-inset:var(--inset);` |
| `rule-inset:overlap-join` | `rule-inset:overlap-join;` |
| … | Storybook 展示剩余 5 条生成示例 |

### column-rule-inset

| 名称 | 结果 |
|---|---|
| `rule-column-inset:0` | `column-rule-inset:0;` |
| `rule-column-inset:1` | `column-rule-inset:calc(var(--spacing) * 1);` |
| `rule-column-inset:1x` | `column-rule-inset:var(--spacing-1x);` |
| `rule-column-inset:2` | `column-rule-inset:calc(var(--spacing) * 2);` |
| `rule-column-inset:[10%]` | `column-rule-inset:10%;` |
| `rule-column-inset:[-5px]` | `column-rule-inset:-5px;` |
| `rule-column-inset:[2px_4px/6px_8px]` | `column-rule-inset:2px 4px/6px 8px;` |
| `rule-column-inset:$inset` | `column-rule-inset:var(--inset);` |
| `rule-column-inset:overlap-join` | `column-rule-inset:overlap-join;` |
| … | Storybook 展示剩余 5 条生成示例 |

### row-rule-inset

| 名称 | 结果 |
|---|---|
| `rule-row-inset:0` | `row-rule-inset:0;` |
| `rule-row-inset:1` | `row-rule-inset:calc(var(--spacing) * 1);` |
| `rule-row-inset:1x` | `row-rule-inset:var(--spacing-1x);` |
| `rule-row-inset:2` | `row-rule-inset:calc(var(--spacing) * 2);` |
| `rule-row-inset:[10%]` | `row-rule-inset:10%;` |
| `rule-row-inset:[-5px]` | `row-rule-inset:-5px;` |
| `rule-row-inset:[2px_4px/6px_8px]` | `row-rule-inset:2px 4px/6px 8px;` |
| `rule-row-inset:$inset` | `row-rule-inset:var(--inset);` |
| `rule-row-inset:overlap-join` | `row-rule-inset:overlap-join;` |
| … | Storybook 展示剩余 5 条生成示例 |

### rule-overlap

| 名称 | 结果 |
|---|---|
| `rule-overlap:row-over-column` | `rule-overlap:row-over-column;` |
| `rule-overlap:column-over-row` | `rule-overlap:column-over-row;` |
| `rule-overlap:inherit` | `rule-overlap:inherit;` |
| `rule-overlap:initial` | `rule-overlap:initial;` |
| `rule-overlap:revert` | `rule-overlap:revert;` |
| `rule-overlap:revert-layer` | `rule-overlap:revert-layer;` |
| `rule-overlap:unset` | `rule-overlap:unset;` |

### rule-style

| 名称 | 结果 |
|---|---|
| `rule-style:solid` | `rule-style:solid;` |
| `rule-style:dashed` | `rule-style:dashed;` |
| `rule-style:dotted` | `rule-style:dotted;` |
| `rule-style:double` | `rule-style:double;` |
| `rule-style:groove` | `rule-style:groove;` |
| `rule-style:ridge` | `rule-style:ridge;` |
| `rule-style:inset` | `rule-style:inset;` |
| `rule-style:outset` | `rule-style:outset;` |
| `rule-style:hidden` | `rule-style:hidden;` |
| … | Storybook 展示剩余 9 条生成示例 |

### column-rule-style

| 名称 | 结果 |
|---|---|
| `rule-column-style:solid` | `column-rule-style:solid;` |
| `rule-column-style:dashed` | `column-rule-style:dashed;` |
| `rule-column-style:dotted` | `column-rule-style:dotted;` |
| `rule-column-style:double` | `column-rule-style:double;` |
| `rule-column-style:groove` | `column-rule-style:groove;` |
| `rule-column-style:ridge` | `column-rule-style:ridge;` |
| `rule-column-style:inset` | `column-rule-style:inset;` |
| `rule-column-style:outset` | `column-rule-style:outset;` |
| `rule-column-style:hidden` | `column-rule-style:hidden;` |
| … | Storybook 展示剩余 9 条生成示例 |

### row-rule-style

| 名称 | 结果 |
|---|---|
| `rule-row-style:solid` | `row-rule-style:solid;` |
| `rule-row-style:dashed` | `row-rule-style:dashed;` |
| `rule-row-style:dotted` | `row-rule-style:dotted;` |
| `rule-row-style:double` | `row-rule-style:double;` |
| `rule-row-style:groove` | `row-rule-style:groove;` |
| `rule-row-style:ridge` | `row-rule-style:ridge;` |
| `rule-row-style:inset` | `row-rule-style:inset;` |
| `rule-row-style:outset` | `row-rule-style:outset;` |
| `rule-row-style:hidden` | `row-rule-style:hidden;` |
| … | Storybook 展示剩余 9 条生成示例 |

### rule-visibility-items

| 名称 | 结果 |
|---|---|
| `rule-vis:all` | `rule-visibility-items:all;` |
| `rule-vis:around` | `rule-visibility-items:around;` |
| `rule-vis:between` | `rule-visibility-items:between;` |
| `rule-vis:normal` | `rule-visibility-items:normal;` |
| `rule-vis:inherit` | `rule-visibility-items:inherit;` |
| `rule-vis:initial` | `rule-visibility-items:initial;` |
| `rule-vis:revert` | `rule-visibility-items:revert;` |
| `rule-vis:revert-layer` | `rule-visibility-items:revert-layer;` |
| `rule-vis:unset` | `rule-visibility-items:unset;` |
| … | Storybook 展示剩余 1 条生成示例 |

### column-rule-visibility-items

| 名称 | 结果 |
|---|---|
| `rule-column-vis:all` | `column-rule-visibility-items:all;` |
| `rule-column-vis:around` | `column-rule-visibility-items:around;` |
| `rule-column-vis:between` | `column-rule-visibility-items:between;` |
| `rule-column-vis:normal` | `column-rule-visibility-items:normal;` |
| `rule-column-vis:inherit` | `column-rule-visibility-items:inherit;` |
| `rule-column-vis:initial` | `column-rule-visibility-items:initial;` |
| `rule-column-vis:revert` | `column-rule-visibility-items:revert;` |
| `rule-column-vis:revert-layer` | `column-rule-visibility-items:revert-layer;` |
| `rule-column-vis:unset` | `column-rule-visibility-items:unset;` |
| … | Storybook 展示剩余 1 条生成示例 |

### row-rule-visibility-items

| 名称 | 结果 |
|---|---|
| `rule-row-vis:all` | `row-rule-visibility-items:all;` |
| `rule-row-vis:around` | `row-rule-visibility-items:around;` |
| `rule-row-vis:between` | `row-rule-visibility-items:between;` |
| `rule-row-vis:normal` | `row-rule-visibility-items:normal;` |
| `rule-row-vis:inherit` | `row-rule-visibility-items:inherit;` |
| `rule-row-vis:initial` | `row-rule-visibility-items:initial;` |
| `rule-row-vis:revert` | `row-rule-visibility-items:revert;` |
| `rule-row-vis:revert-layer` | `row-rule-visibility-items:revert-layer;` |
| `rule-row-vis:unset` | `row-rule-visibility-items:unset;` |
| … | Storybook 展示剩余 1 条生成示例 |

### rule-width

| 名称 | 结果 |
|---|---|
| `rule-width:thin` | `rule-width:thin;` |
| `rule-width:medium` | `rule-width:medium;` |
| `rule-width:thick` | `rule-width:thick;` |
| `rule-width:inherit` | `rule-width:inherit;` |
| `rule-width:initial` | `rule-width:initial;` |
| `rule-width:revert` | `rule-width:revert;` |
| `rule-width:revert-layer` | `rule-width:revert-layer;` |
| `rule-width:unset` | `rule-width:unset;` |
| `rule-width:1` | `rule-width:1px;` |
| … | Storybook 展示剩余 4 条生成示例 |

### column-rule-width

| 名称 | 结果 |
|---|---|
| `rule-column-width:thin` | `column-rule-width:thin;` |
| `rule-column-width:medium` | `column-rule-width:medium;` |
| `rule-column-width:thick` | `column-rule-width:thick;` |
| `rule-column-width:inherit` | `column-rule-width:inherit;` |
| `rule-column-width:initial` | `column-rule-width:initial;` |
| `rule-column-width:revert` | `column-rule-width:revert;` |
| `rule-column-width:revert-layer` | `column-rule-width:revert-layer;` |
| `rule-column-width:unset` | `column-rule-width:unset;` |
| `rule-column-width:1` | `column-rule-width:1px;` |
| … | Storybook 展示剩余 4 条生成示例 |

### row-rule-width

| 名称 | 结果 |
|---|---|
| `rule-row-width:thin` | `row-rule-width:thin;` |
| `rule-row-width:medium` | `row-rule-width:medium;` |
| `rule-row-width:thick` | `row-rule-width:thick;` |
| `rule-row-width:inherit` | `row-rule-width:inherit;` |
| `rule-row-width:initial` | `row-rule-width:initial;` |
| `rule-row-width:revert` | `row-rule-width:revert;` |
| `rule-row-width:revert-layer` | `row-rule-width:revert-layer;` |
| `rule-row-width:unset` | `row-rule-width:unset;` |
| `rule-row-width:1` | `row-rule-width:1px;` |
| … | Storybook 展示剩余 4 条生成示例 |

## containments

### contain

| 名称 | 结果 |
|---|---|
| `contain:none` | `contain:none;` |
| `contain:strict` | `contain:strict;` |
| `contain:content` | `contain:content;` |
| `contain:size` | `contain:size;` |
| `contain:inline-size` | `contain:inline-size;` |
| `contain:layout` | `contain:layout;` |
| `contain:style` | `contain:style;` |
| `contain:paint` | `contain:paint;` |
| `contain:inherit` | `contain:inherit;` |
| … | Storybook 展示剩余 4 条生成示例 |

### content-visibility

| 名称 | 结果 |
|---|---|
| `content-vis:visible` | `content-visibility:visible;` |
| `content-vis:hidden` | `content-visibility:hidden;` |
| `content-vis:auto` | `content-visibility:auto;` |

### container-type

| 名称 | 结果 |
|---|---|
| `container-type:normal` | `container-type:normal;` |
| `container-type:size` | `container-type:size;` |
| `container-type:inline-size` | `container-type:inline-size;` |
| `container-type:inherit` | `container-type:inherit;` |
| `container-type:initial` | `container-type:initial;` |
| `container-type:revert` | `container-type:revert;` |
| `container-type:revert-layer` | `container-type:revert-layer;` |
| `container-type:unset` | `container-type:unset;` |

### container-name

| 名称 | 结果 |
|---|---|
| `container-name:none` | `container-name:none;` |
| `container-name:sidebar` | `container-name:sidebar;` |
| `container-name:main` | `container-name:main;` |
| `container-name:card` | `container-name:card;` |

### contain-intrinsic-width

| 名称 | 结果 |
|---|---|
| `contain-intrinsic-w:none` | `contain-intrinsic-width:none;` |
| `contain-intrinsic-w:1c` | `contain-intrinsic-width:var(--container-1c);` |
| `contain-intrinsic-w:4x` | `contain-intrinsic-width:var(--spacing-4x);` |
| `contain-intrinsic-w:300px` | `contain-intrinsic-width:300px;` |
| `contain-intrinsic-w:300` | `contain-intrinsic-width:300px;` |
| `contain-intrinsic-w:[auto_300px]` | `contain-intrinsic-width:auto 300px;` |

### contain-intrinsic-height

| 名称 | 结果 |
|---|---|
| `contain-intrinsic-h:none` | `contain-intrinsic-height:none;` |
| `contain-intrinsic-h:1c` | `contain-intrinsic-height:var(--container-1c);` |
| `contain-intrinsic-h:4x` | `contain-intrinsic-height:var(--spacing-4x);` |
| `contain-intrinsic-h:200px` | `contain-intrinsic-height:200px;` |
| `contain-intrinsic-h:200` | `contain-intrinsic-height:200px;` |
| `contain-intrinsic-h:[auto_200px]` | `contain-intrinsic-height:auto 200px;` |

### contain-intrinsic-block-size

| 名称 | 结果 |
|---|---|
| `contain-intrinsic-c-size:none` | `contain-intrinsic-block-size:none;` |
| `contain-intrinsic-c-size:2c` | `contain-intrinsic-block-size:var(--container-2c);` |
| `contain-intrinsic-c-size:3x` | `contain-intrinsic-block-size:var(--spacing-3x);` |
| `contain-intrinsic-c-size:100px` | `contain-intrinsic-block-size:100px;` |
| `contain-intrinsic-c-size:100` | `contain-intrinsic-block-size:100px;` |
| `contain-intrinsic-c-size:[auto_100px]` | `contain-intrinsic-block-size:auto 100px;` |

### contain-intrinsic-inline-size

| 名称 | 结果 |
|---|---|
| `contain-intrinsic-a-size:none` | `contain-intrinsic-inline-size:none;` |
| `contain-intrinsic-a-size:2c` | `contain-intrinsic-inline-size:var(--container-2c);` |
| `contain-intrinsic-a-size:3x` | `contain-intrinsic-inline-size:var(--spacing-3x);` |
| `contain-intrinsic-a-size:50px` | `contain-intrinsic-inline-size:50px;` |
| `contain-intrinsic-a-size:50` | `contain-intrinsic-inline-size:50px;` |
| `contain-intrinsic-a-size:[auto_50px]` | `contain-intrinsic-inline-size:auto 50px;` |

### min-intrinsic-sizing

| 名称 | 结果 |
|---|---|
| `min-intrinsic-sizing:legacy` | `min-intrinsic-sizing:legacy;` |
| `min-intrinsic-sizing:zero-if-scroll` | `min-intrinsic-sizing:zero-if-scroll;` |
| `min-intrinsic-sizing:zero-if-extrinsic` | `min-intrinsic-sizing:zero-if-extrinsic;` |
| `min-intrinsic-sizing:inherit` | `min-intrinsic-sizing:inherit;` |
| `min-intrinsic-sizing:initial` | `min-intrinsic-sizing:initial;` |
| `min-intrinsic-sizing:revert` | `min-intrinsic-sizing:revert;` |
| `min-intrinsic-sizing:revert-layer` | `min-intrinsic-sizing:revert-layer;` |
| `min-intrinsic-sizing:unset` | `min-intrinsic-sizing:unset;` |
| `min-intrinsic-sizing:[zero-if-scroll_zero-if-extrinsic]` | `min-intrinsic-sizing:zero-if-scroll zero-if-extrinsic;` |

### interpolate-size

| 名称 | 结果 |
|---|---|
| `interpolate-size:numeric-only` | `interpolate-size:numeric-only;` |
| `interpolate-size:allow-keywords` | `interpolate-size:allow-keywords;` |
| `interpolate-size:inherit` | `interpolate-size:inherit;` |
| `interpolate-size:initial` | `interpolate-size:initial;` |
| `interpolate-size:revert` | `interpolate-size:revert;` |
| `interpolate-size:revert-layer` | `interpolate-size:revert-layer;` |
| `interpolate-size:unset` | `interpolate-size:unset;` |

## tables

### table-layout

| 名称 | 结果 |
|---|---|
| `table-layout:auto` | `table-layout:auto;` |
| `table-layout:fixed` | `table-layout:fixed;` |
| `table-layout:inherit` | `table-layout:inherit;` |
| `table-layout:initial` | `table-layout:initial;` |
| `table-layout:revert` | `table-layout:revert;` |
| `table-layout:revert-layer` | `table-layout:revert-layer;` |
| `table-layout:unset` | `table-layout:unset;` |

### border-collapse

| 名称 | 结果 |
|---|---|
| `border-collapse:collapse` | `border-collapse:collapse;` |
| `border-collapse:separate` | `border-collapse:separate;` |
| `border-collapse:inherit` | `border-collapse:inherit;` |
| `border-collapse:initial` | `border-collapse:initial;` |
| `border-collapse:revert` | `border-collapse:revert;` |
| `border-collapse:revert-layer` | `border-collapse:revert-layer;` |
| `border-collapse:unset` | `border-collapse:unset;` |
| `border-collapse` | `border-collapse:collapse;` |
| `border-separate` | `border-collapse:separate;` |

### border-spacing

| 名称 | 结果 |
|---|---|
| `border-spacing:1x` | `--T-bsp-x:var(--spacing-1x);--T-bsp-y:var(--spacing-1x);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);` |
| `border-spacing:2x` | `--T-bsp-x:var(--spacing-2x);--T-bsp-y:var(--spacing-2x);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);` |
| `border-spacing:3x` | `--T-bsp-x:var(--spacing-3x);--T-bsp-y:var(--spacing-3x);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);` |
| `border-spacing:4x` | `--T-bsp-x:var(--spacing-4x);--T-bsp-y:var(--spacing-4x);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);` |
| `border-spacing:5x` | `--T-bsp-x:var(--spacing-5x);--T-bsp-y:var(--spacing-5x);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);` |
| `border-spacing:6x` | `--T-bsp-x:var(--spacing-6x);--T-bsp-y:var(--spacing-6x);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);` |
| `border-spacing:7x` | `--T-bsp-x:var(--spacing-7x);--T-bsp-y:var(--spacing-7x);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);` |
| `border-spacing:8x` | `--T-bsp-x:var(--spacing-8x);--T-bsp-y:var(--spacing-8x);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);` |
| `border-spacing:9x` | `--T-bsp-x:var(--spacing-9x);--T-bsp-y:var(--spacing-9x);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);` |
| … | Storybook 展示剩余 18 条生成示例 |

### caption-side

| 名称 | 结果 |
|---|---|
| `caption-side:top` | `caption-side:top;` |
| `caption-side:bottom` | `caption-side:bottom;` |
| `caption-side:inline-start` | `caption-side:inline-start;` |
| `caption-side:inline-end` | `caption-side:inline-end;` |
| `caption-side:inherit` | `caption-side:inherit;` |
| `caption-side:initial` | `caption-side:initial;` |
| `caption-side:revert` | `caption-side:revert;` |
| `caption-side:revert-layer` | `caption-side:revert-layer;` |
| `caption-side:unset` | `caption-side:unset;` |

### empty-cells

| 名称 | 结果 |
|---|---|
| `cells-empty:show` | `empty-cells:show;` |
| `cells-empty:hide` | `empty-cells:hide;` |
| `cells-empty:inherit` | `empty-cells:inherit;` |
| `cells-empty:initial` | `empty-cells:initial;` |
| `cells-empty:revert` | `empty-cells:revert;` |
| `cells-empty:revert-layer` | `empty-cells:revert-layer;` |
| `cells-empty:unset` | `empty-cells:unset;` |

## publishing

### columns

| 名称 | 结果 |
|---|---|
| `columns:auto` | `columns:auto;` |
| `columns:1` | `columns:1;` |
| `columns:2` | `columns:2;` |
| `columns:3` | `columns:3;` |
| `columns:4` | `columns:4;` |
| `columns:5` | `columns:5;` |
| `columns:6` | `columns:6;` |
| `columns:7` | `columns:7;` |
| `columns:8` | `columns:8;` |
| … | Storybook 展示剩余 10 条生成示例 |

### column-count

| 名称 | 结果 |
|---|---|
| `column-count:auto` | `column-count:auto;` |
| `column-count:1` | `column-count:1;` |
| `column-count:2` | `column-count:2;` |
| `column-count:3` | `column-count:3;` |
| `column-count:4` | `column-count:4;` |
| `column-count:5` | `column-count:5;` |

### column-width

| 名称 | 结果 |
|---|---|
| `column-width:auto` | `column-width:auto;` |
| `column-width:12` | `column-width:12px;` |
| `column-width:1c` | `column-width:var(--container-1c);` |
| `column-width:[20ch]` | `column-width:20ch;` |
| `column-width:$measure` | `column-width:var(--measure);` |

### column-fill

| 名称 | 结果 |
|---|---|
| `column-fill:auto` | `column-fill:auto;` |
| `column-fill:balance` | `column-fill:balance;` |
| `column-fill:balance-all` | `column-fill:balance-all;` |
| `column-fill:inherit` | `column-fill:inherit;` |
| `column-fill:initial` | `column-fill:initial;` |
| `column-fill:revert` | `column-fill:revert;` |
| `column-fill:revert-layer` | `column-fill:revert-layer;` |
| `column-fill:unset` | `column-fill:unset;` |

### column-span

| 名称 | 结果 |
|---|---|
| `column-span:none` | `column-span:none;` |
| `column-span:all` | `column-span:all;` |
| `column-span:inherit` | `column-span:inherit;` |
| `column-span:initial` | `column-span:initial;` |
| `column-span:revert` | `column-span:revert;` |
| `column-span:revert-layer` | `column-span:revert-layer;` |
| `column-span:unset` | `column-span:unset;` |

### break-before

| 名称 | 结果 |
|---|---|
| `break-before:auto` | `break-before:auto;` |
| `break-before:avoid` | `break-before:avoid;` |
| `break-before:always` | `break-before:always;` |
| `break-before:all` | `break-before:all;` |
| `break-before:avoid-page` | `break-before:avoid-page;` |
| `break-before:page` | `break-before:page;` |
| `break-before:left` | `break-before:left;` |
| `break-before:right` | `break-before:right;` |
| `break-before:recto` | `break-before:recto;` |
| … | Storybook 展示剩余 10 条生成示例 |

### break-after

| 名称 | 结果 |
|---|---|
| `break-after:auto` | `break-after:auto;` |
| `break-after:avoid` | `break-after:avoid;` |
| `break-after:always` | `break-after:always;` |
| `break-after:all` | `break-after:all;` |
| `break-after:avoid-page` | `break-after:avoid-page;` |
| `break-after:page` | `break-after:page;` |
| `break-after:left` | `break-after:left;` |
| `break-after:right` | `break-after:right;` |
| `break-after:recto` | `break-after:recto;` |
| … | Storybook 展示剩余 10 条生成示例 |

### break-inside

| 名称 | 结果 |
|---|---|
| `break-inside:auto` | `break-inside:auto;` |
| `break-inside:avoid` | `break-inside:avoid;` |
| `break-inside:avoid-page` | `break-inside:avoid-page;` |
| `break-inside:avoid-column` | `break-inside:avoid-column;` |
| `break-inside:avoid-region` | `break-inside:avoid-region;` |
| `break-inside:inherit` | `break-inside:inherit;` |
| `break-inside:initial` | `break-inside:initial;` |
| `break-inside:revert` | `break-inside:revert;` |
| `break-inside:revert-layer` | `break-inside:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### box-decoration-break

| 名称 | 结果 |
|---|---|
| `box-decoration-break:slice` | `box-decoration-break:slice;` |
| `box-decoration-break:clone` | `box-decoration-break:clone;` |
| `box-decoration-break:inherit` | `box-decoration-break:inherit;` |
| `box-decoration-break:initial` | `box-decoration-break:initial;` |
| `box-decoration-break:revert` | `box-decoration-break:revert;` |
| `box-decoration-break:revert-layer` | `box-decoration-break:revert-layer;` |
| `box-decoration-break:unset` | `box-decoration-break:unset;` |

### m-trim

| 名称 | 结果 |
|---|---|
| `m-trim:none` | `margin-trim:none;` |
| `m-trim:block` | `margin-trim:block;` |
| `m-trim:inline` | `margin-trim:inline;` |
| `m-trim:block-start` | `margin-trim:block-start;` |
| `m-trim:inline-start` | `margin-trim:inline-start;` |
| `m-trim:block-end` | `margin-trim:block-end;` |
| `m-trim:inline-end` | `margin-trim:inline-end;` |
| `m-trim:inherit` | `margin-trim:inherit;` |
| `m-trim:initial` | `margin-trim:initial;` |
| … | Storybook 展示剩余 4 条生成示例 |

### page

| 名称 | 结果 |
|---|---|
| `page:auto` | `page:auto;` |
| `page:inherit` | `page:inherit;` |
| `page:initial` | `page:initial;` |
| `page:revert` | `page:revert;` |
| `page:revert-layer` | `page:revert-layer;` |
| `page:unset` | `page:unset;` |
| `page:invoice` | `page:invoice;` |
| `page:appendix` | `page:appendix;` |
| `page:$page` | `page:var(--page);` |
| … | Storybook 展示剩余 1 条生成示例 |

### orphans

| 名称 | 结果 |
|---|---|
| `orphans:1` | `orphans:1;` |
| `orphans:2` | `orphans:2;` |
| `orphans:3` | `orphans:3;` |
| `orphans:$lines` | `orphans:var(--lines);` |

### widows

| 名称 | 结果 |
|---|---|
| `widows:1` | `widows:1;` |
| `widows:2` | `widows:2;` |
| `widows:3` | `widows:3;` |
| `widows:$lines` | `widows:var(--lines);` |

### running

| 名称 | 结果 |
|---|---|
| `running:none` | `running:none;` |
| `running:chapter` | `running:chapter;` |
| `running:--folio` | `running:--folio;` |
| `running:$name` | `running:var(--name);` |

### bookmark-level

| 名称 | 结果 |
|---|---|
| `bookmark-level:none` | `bookmark-level:none;` |
| `bookmark-level:1` | `bookmark-level:1;` |
| `bookmark-level:2` | `bookmark-level:2;` |
| `bookmark-level:3` | `bookmark-level:3;` |
| `bookmark-level:$level` | `bookmark-level:var(--level);` |

### bookmark-label

| 名称 | 结果 |
|---|---|
| `bookmark-label:[content(text)]` | `bookmark-label:content(text);` |
| `bookmark-label:[attr(title)]` | `bookmark-label:attr(title);` |
| `bookmark-label:$label` | `bookmark-label:var(--label);` |

### bookmark-state

| 名称 | 结果 |
|---|---|
| `bookmark-state:open` | `bookmark-state:open;` |
| `bookmark-state:closed` | `bookmark-state:closed;` |
| `bookmark-state:$state` | `bookmark-state:var(--state);` |

### footnote-display

| 名称 | 结果 |
|---|---|
| `footnote-display:block` | `footnote-display:block;` |
| `footnote-display:inline` | `footnote-display:inline;` |
| `footnote-display:compact` | `footnote-display:compact;` |
| `footnote-display:$display` | `footnote-display:var(--display);` |

### footnote-policy

| 名称 | 结果 |
|---|---|
| `footnote-policy:auto` | `footnote-policy:auto;` |
| `footnote-policy:line` | `footnote-policy:line;` |
| `footnote-policy:block` | `footnote-policy:block;` |
| `footnote-policy:$policy` | `footnote-policy:var(--policy);` |

## wrapping

### shape-outside

| 名称 | 结果 |
|---|---|
| `shape-outside:none` | `shape-outside:none;` |
| `shape-outside:margin-box` | `shape-outside:margin-box;` |
| `shape-outside:border-box` | `shape-outside:border-box;` |
| `shape-outside:padding-box` | `shape-outside:padding-box;` |
| `shape-outside:content-box` | `shape-outside:content-box;` |
| `shape-outside:inherit` | `shape-outside:inherit;` |
| `shape-outside:initial` | `shape-outside:initial;` |
| `shape-outside:revert` | `shape-outside:revert;` |
| `shape-outside:revert-layer` | `shape-outside:revert-layer;` |
| … | Storybook 展示剩余 3 条生成示例 |

### shape-inside

| 名称 | 结果 |
|---|---|
| `shape-inside:auto` | `shape-inside:auto;` |
| `shape-inside:outside-shape` | `shape-inside:outside-shape;` |
| `shape-inside:display` | `shape-inside:display;` |
| `shape-inside:margin-box` | `shape-inside:margin-box;` |
| `shape-inside:border-box` | `shape-inside:border-box;` |
| `shape-inside:padding-box` | `shape-inside:padding-box;` |
| `shape-inside:content-box` | `shape-inside:content-box;` |
| `shape-inside:inherit` | `shape-inside:inherit;` |
| `shape-inside:initial` | `shape-inside:initial;` |
| … | Storybook 展示剩余 7 条生成示例 |

### shape-margin

| 名称 | 结果 |
|---|---|
| `shape-margin:8` | `shape-margin:2rem;` |
| `shape-margin:1rem` | `shape-margin:1rem;` |
| `shape-margin:10%` | `shape-margin:10%;` |
| `shape-margin:[2px]` | `shape-margin:2px;` |

### shape-image-threshold

| 名称 | 结果 |
|---|---|
| `shape-image-threshold:0` | `shape-image-threshold:0;` |
| `shape-image-threshold:0.5` | `shape-image-threshold:0.5;` |
| `shape-image-threshold:1` | `shape-image-threshold:1;` |
| `shape-image-threshold:50%` | `shape-image-threshold:50%;` |

### border-boundary

| 名称 | 结果 |
|---|---|
| `border-boundary:none` | `border-boundary:none;` |
| `border-boundary:parent` | `border-boundary:parent;` |
| `border-boundary:display` | `border-boundary:display;` |
| `border-boundary:inherit` | `border-boundary:inherit;` |
| `border-boundary:initial` | `border-boundary:initial;` |
| `border-boundary:revert` | `border-boundary:revert;` |
| `border-boundary:revert-layer` | `border-boundary:revert-layer;` |
| `border-boundary:unset` | `border-boundary:unset;` |
| `border-boundary:$mode` | `border-boundary:var(--mode);` |

### wrap-flow

| 名称 | 结果 |
|---|---|
| `wrap-flow:auto` | `wrap-flow:auto;` |
| `wrap-flow:both` | `wrap-flow:both;` |
| `wrap-flow:start` | `wrap-flow:start;` |
| `wrap-flow:end` | `wrap-flow:end;` |
| `wrap-flow:minimum` | `wrap-flow:minimum;` |
| `wrap-flow:maximum` | `wrap-flow:maximum;` |
| `wrap-flow:clear` | `wrap-flow:clear;` |
| `wrap-flow:inherit` | `wrap-flow:inherit;` |
| `wrap-flow:initial` | `wrap-flow:initial;` |
| … | Storybook 展示剩余 5 条生成示例 |

### wrap-through

| 名称 | 结果 |
|---|---|
| `wrap-through:wrap` | `wrap-through:wrap;` |
| `wrap-through:none` | `wrap-through:none;` |
| `wrap-through:inherit` | `wrap-through:inherit;` |
| `wrap-through:initial` | `wrap-through:initial;` |
| `wrap-through:revert` | `wrap-through:revert;` |
| `wrap-through:revert-layer` | `wrap-through:revert-layer;` |
| `wrap-through:unset` | `wrap-through:unset;` |
| `wrap-through:$mode` | `wrap-through:var(--mode);` |

## overflows

### overflow

| 名称 | 结果 |
|---|---|
| `overflow:auto` | `overflow:auto;` |
| `overflow:hidden` | `overflow:hidden;` |
| `overflow:clip` | `overflow:clip;` |
| `overflow:visible` | `overflow:visible;` |
| `overflow:scroll` | `overflow:scroll;` |
| `overflow:overlay` | `overflow:overlay;` |
| `overflow:inherit` | `overflow:inherit;` |
| `overflow:initial` | `overflow:initial;` |
| `overflow:revert` | `overflow:revert;` |
| … | Storybook 展示剩余 46 条生成示例 |

### overflow-anchor

| 名称 | 结果 |
|---|---|
| `overflow-anchor:auto` | `overflow-anchor:auto;` |
| `overflow-anchor:none` | `overflow-anchor:none;` |

### overflow-clip-margin

| 名称 | 结果 |
|---|---|
| `overflow-m:0` | `overflow-clip-margin:0px;` |
| `overflow-m:2` | `overflow-clip-margin:2px;` |
| `overflow-m:4` | `overflow-clip-margin:4px;` |
| `overflow-m:content-box` | `overflow-clip-margin:content-box;` |
| `overflow-m:[1rem]` | `overflow-clip-margin:1rem;` |
| `overflow-m:[content-box_2px]` | `overflow-clip-margin:content-box 2px;` |
| `overflow-m-x:0` | `overflow-clip-margin-left:0px;overflow-clip-margin-right:0px;` |
| `overflow-m-x:2` | `overflow-clip-margin-left:2px;overflow-clip-margin-right:2px;` |
| `overflow-m-x:4` | `overflow-clip-margin-left:4px;overflow-clip-margin-right:4px;` |
| … | Storybook 展示剩余 69 条生成示例 |

### text-overflow

| 名称 | 结果 |
|---|---|
| `text-overflow:clip` | `text-overflow:clip;` |
| `text-overflow:ellipsis` | `text-overflow:ellipsis;` |
| `text-overflow:truncate` | `text-overflow:ellipsis;` |

### text-truncate

| 名称 | 结果 |
|---|---|
| `text-truncate` | `overflow:hidden;text-overflow:ellipsis;white-space:nowrap;` |

### block-ellipsis

| 名称 | 结果 |
|---|---|
| `block-ellipsis:no-ellipsis` | `block-ellipsis:no-ellipsis;` |
| `block-ellipsis:auto` | `block-ellipsis:auto;` |
| `block-ellipsis:[quoted:more]` | `block-ellipsis:"more";` |

### line-clamp

| 名称 | 结果 |
|---|---|
| `line-clamp:none` | `-webkit-line-clamp:unset;overflow:visible;display:block;-webkit-box-orient:horizontal;` |
| `line-clamp:1` | `-webkit-line-clamp:1;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;` |
| `line-clamp:2` | `-webkit-line-clamp:2;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;` |
| `line-clamp:3` | `-webkit-line-clamp:3;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;` |
| `line-clamp:4` | `-webkit-line-clamp:4;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;` |
| `line-clamp:5` | `-webkit-line-clamp:5;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;` |
| `line-clamp:6` | `-webkit-line-clamp:6;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;` |
| `line-clamp:7` | `-webkit-line-clamp:7;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;` |
| `line-clamp:8` | `-webkit-line-clamp:8;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;` |
| … | Storybook 展示剩余 1 条生成示例 |

### max-lines

| 名称 | 结果 |
|---|---|
| `max-lines:none` | `max-lines:none;` |
| `max-lines:1` | `max-lines:1;` |
| `max-lines:2` | `max-lines:2;` |
| `max-lines:3` | `max-lines:3;` |
| `max-lines:4` | `max-lines:4;` |

### continue

| 名称 | 结果 |
|---|---|
| `continue:auto` | `continue:auto;` |
| `continue:discard` | `continue:discard;` |
| `continue:collapse` | `continue:collapse;` |
| `continue:inherit` | `continue:inherit;` |
| `continue:initial` | `continue:initial;` |
| `continue:revert` | `continue:revert;` |
| `continue:revert-layer` | `continue:revert-layer;` |
| `continue:unset` | `continue:unset;` |

## scrolling

### scroll-behavior

| 名称 | 结果 |
|---|---|
| `scroll-behavior:auto` | `scroll-behavior:auto;` |
| `scroll-behavior:smooth` | `scroll-behavior:smooth;` |
| `scroll-behavior:inherit` | `scroll-behavior:inherit;` |
| `scroll-behavior:initial` | `scroll-behavior:initial;` |
| `scroll-behavior:revert` | `scroll-behavior:revert;` |
| `scroll-behavior:revert-layer` | `scroll-behavior:revert-layer;` |
| `scroll-behavior:unset` | `scroll-behavior:unset;` |

### overscroll-behavior

| 名称 | 结果 |
|---|---|
| `overscroll-behavior:auto` | `overscroll-behavior:auto;` |
| `overscroll-behavior:contain` | `overscroll-behavior:contain;` |
| `overscroll-behavior:none` | `overscroll-behavior:none;` |
| `overscroll-behavior:inherit` | `overscroll-behavior:inherit;` |
| `overscroll-behavior:initial` | `overscroll-behavior:initial;` |
| `overscroll-behavior:revert` | `overscroll-behavior:revert;` |
| `overscroll-behavior:revert-layer` | `overscroll-behavior:revert-layer;` |
| `overscroll-behavior:unset` | `overscroll-behavior:unset;` |
| `overscroll-behavior-x:auto` | `overscroll-behavior-x:auto;` |
| … | Storybook 展示剩余 31 条生成示例 |

### scroll-margin

| 名称 | 结果 |
|---|---|
| `scroll-m:1x` | `scroll-margin:var(--spacing-1x);` |
| `scroll-m:2x` | `scroll-margin:var(--spacing-2x);` |
| `scroll-m:3x` | `scroll-margin:var(--spacing-3x);` |
| `scroll-m:4x` | `scroll-margin:var(--spacing-4x);` |
| `scroll-m:5x` | `scroll-margin:var(--spacing-5x);` |
| `scroll-m:6x` | `scroll-margin:var(--spacing-6x);` |
| `scroll-m:7x` | `scroll-margin:var(--spacing-7x);` |
| `scroll-m:8x` | `scroll-margin:var(--spacing-8x);` |
| `scroll-m:9x` | `scroll-margin:var(--spacing-9x);` |
| … | Storybook 展示剩余 108 条生成示例 |

### scroll-padding

| 名称 | 结果 |
|---|---|
| `scroll-p:1x` | `scroll-padding:var(--spacing-1x);` |
| `scroll-p:2x` | `scroll-padding:var(--spacing-2x);` |
| `scroll-p:3x` | `scroll-padding:var(--spacing-3x);` |
| `scroll-p:4x` | `scroll-padding:var(--spacing-4x);` |
| `scroll-p:5x` | `scroll-padding:var(--spacing-5x);` |
| `scroll-p:6x` | `scroll-padding:var(--spacing-6x);` |
| `scroll-p:7x` | `scroll-padding:var(--spacing-7x);` |
| `scroll-p:8x` | `scroll-padding:var(--spacing-8x);` |
| `scroll-p:9x` | `scroll-padding:var(--spacing-9x);` |
| … | Storybook 展示剩余 108 条生成示例 |

### scroll-snap-type

| 名称 | 结果 |
|---|---|
| `snap-type:none` | `scroll-snap-type:none;` |
| `snap-type:x` | `scroll-snap-type:x;` |
| `snap-type:y` | `scroll-snap-type:y;` |
| `snap-type:both` | `scroll-snap-type:both;` |
| `snap-type:block` | `scroll-snap-type:block;` |
| `snap-type:inline` | `scroll-snap-type:inline;` |
| `snap-type:x-mandatory` | `scroll-snap-type:x mandatory;` |
| `snap-type:y-mandatory` | `scroll-snap-type:y mandatory;` |
| `snap-type:both-mandatory` | `scroll-snap-type:both mandatory;` |
| … | Storybook 展示剩余 12 条生成示例 |

### scroll-snap-align

| 名称 | 结果 |
|---|---|
| `snap-align:none` | `scroll-snap-align:none;` |
| `snap-align:start` | `scroll-snap-align:start;` |
| `snap-align:end` | `scroll-snap-align:end;` |
| `snap-align:center` | `scroll-snap-align:center;` |
| `snap-align:inherit` | `scroll-snap-align:inherit;` |
| `snap-align:initial` | `scroll-snap-align:initial;` |
| `snap-align:revert` | `scroll-snap-align:revert;` |
| `snap-align:revert-layer` | `scroll-snap-align:revert-layer;` |
| `snap-align:unset` | `scroll-snap-align:unset;` |

### scroll-snap-stop

| 名称 | 结果 |
|---|---|
| `snap-stop:normal` | `scroll-snap-stop:normal;` |
| `snap-stop:always` | `scroll-snap-stop:always;` |
| `snap-stop:inherit` | `scroll-snap-stop:inherit;` |
| `snap-stop:initial` | `scroll-snap-stop:initial;` |
| `snap-stop:revert` | `scroll-snap-stop:revert;` |
| `snap-stop:revert-layer` | `scroll-snap-stop:revert-layer;` |
| `snap-stop:unset` | `scroll-snap-stop:unset;` |

### scroll-marker-group

| 名称 | 结果 |
|---|---|
| `scroll-marker-group:none` | `scroll-marker-group:none;` |
| `scroll-marker-group:before` | `scroll-marker-group:before;` |
| `scroll-marker-group:after` | `scroll-marker-group:after;` |
| `scroll-marker-group:links` | `scroll-marker-group:links;` |
| `scroll-marker-group:tabs` | `scroll-marker-group:tabs;` |
| `scroll-marker-group:inherit` | `scroll-marker-group:inherit;` |
| `scroll-marker-group:initial` | `scroll-marker-group:initial;` |
| `scroll-marker-group:revert` | `scroll-marker-group:revert;` |
| `scroll-marker-group:revert-layer` | `scroll-marker-group:revert-layer;` |
| … | Storybook 展示剩余 2 条生成示例 |

### scroll-target-group

| 名称 | 结果 |
|---|---|
| `scroll-target-group:auto` | `scroll-target-group:auto;` |
| `scroll-target-group:none` | `scroll-target-group:none;` |
| `scroll-target-group:inherit` | `scroll-target-group:inherit;` |
| `scroll-target-group:initial` | `scroll-target-group:initial;` |
| `scroll-target-group:revert` | `scroll-target-group:revert;` |
| `scroll-target-group:revert-layer` | `scroll-target-group:revert-layer;` |
| `scroll-target-group:unset` | `scroll-target-group:unset;` |

### scroll-start-target

| 名称 | 结果 |
|---|---|
| `scroll-start-target:none` | `scroll-start-target:none;` |
| `scroll-start-target:auto` | `scroll-start-target:auto;` |
| `scroll-start-target:inherit` | `scroll-start-target:inherit;` |
| `scroll-start-target:initial` | `scroll-start-target:initial;` |
| `scroll-start-target:revert` | `scroll-start-target:revert;` |
| `scroll-start-target:revert-layer` | `scroll-start-target:revert-layer;` |
| `scroll-start-target:unset` | `scroll-start-target:unset;` |

### scroll-initial-target

| 名称 | 结果 |
|---|---|
| `scroll-initial-target:none` | `scroll-initial-target:none;` |
| `scroll-initial-target:nearest` | `scroll-initial-target:nearest;` |
| `scroll-initial-target:inherit` | `scroll-initial-target:inherit;` |
| `scroll-initial-target:initial` | `scroll-initial-target:initial;` |
| `scroll-initial-target:revert` | `scroll-initial-target:revert;` |
| `scroll-initial-target:revert-layer` | `scroll-initial-target:revert-layer;` |
| `scroll-initial-target:unset` | `scroll-initial-target:unset;` |

### scroll-timeline

| 名称 | 结果 |
|---|---|
| `scroll-timeline:none` | `scroll-timeline:none;` |
| `scroll-timeline:--reveal` | `scroll-timeline:--reveal;` |
| `scroll-timeline:--page` | `scroll-timeline:--page;` |

### scroll-timeline-name

| 名称 | 结果 |
|---|---|
| `scroll-timeline-name:none` | `scroll-timeline-name:none;` |
| `scroll-timeline-name:--reveal` | `scroll-timeline-name:--reveal;` |
| `scroll-timeline-name:--page` | `scroll-timeline-name:--page;` |

### scroll-timeline-axis

| 名称 | 结果 |
|---|---|
| `scroll-timeline-axis:block` | `scroll-timeline-axis:block;` |
| `scroll-timeline-axis:inline` | `scroll-timeline-axis:inline;` |
| `scroll-timeline-axis:x` | `scroll-timeline-axis:x;` |
| `scroll-timeline-axis:y` | `scroll-timeline-axis:y;` |
| `scroll-timeline-axis:inherit` | `scroll-timeline-axis:inherit;` |
| `scroll-timeline-axis:initial` | `scroll-timeline-axis:initial;` |
| `scroll-timeline-axis:revert` | `scroll-timeline-axis:revert;` |
| `scroll-timeline-axis:revert-layer` | `scroll-timeline-axis:revert-layer;` |
| `scroll-timeline-axis:unset` | `scroll-timeline-axis:unset;` |

### view-timeline

| 名称 | 结果 |
|---|---|
| `view-timeline:none` | `view-timeline:none;` |
| `view-timeline:--reveal` | `view-timeline:--reveal;` |
| `view-timeline:--page` | `view-timeline:--page;` |

### view-timeline-name

| 名称 | 结果 |
|---|---|
| `view-timeline-name:none` | `view-timeline-name:none;` |
| `view-timeline-name:--reveal` | `view-timeline-name:--reveal;` |
| `view-timeline-name:--page` | `view-timeline-name:--page;` |

### view-timeline-axis

| 名称 | 结果 |
|---|---|
| `view-timeline-axis:block` | `view-timeline-axis:block;` |
| `view-timeline-axis:inline` | `view-timeline-axis:inline;` |
| `view-timeline-axis:x` | `view-timeline-axis:x;` |
| `view-timeline-axis:y` | `view-timeline-axis:y;` |
| `view-timeline-axis:inherit` | `view-timeline-axis:inherit;` |
| `view-timeline-axis:initial` | `view-timeline-axis:initial;` |
| `view-timeline-axis:revert` | `view-timeline-axis:revert;` |
| `view-timeline-axis:revert-layer` | `view-timeline-axis:revert-layer;` |
| `view-timeline-axis:unset` | `view-timeline-axis:unset;` |

### view-timeline-inset

| 名称 | 结果 |
|---|---|
| `view-timeline-inset:auto` | `view-timeline-inset:auto;` |
| `view-timeline-inset:0` | `view-timeline-inset:0;` |
| `view-timeline-inset:[10%]` | `view-timeline-inset:10%;` |
| `view-timeline-inset:[auto_20%]` | `view-timeline-inset:auto 20%;` |

### timeline-scope

| 名称 | 结果 |
|---|---|
| `timeline-scope:none` | `timeline-scope:none;` |
| `timeline-scope:--reveal` | `timeline-scope:--reveal;` |
| `timeline-scope:--page` | `timeline-scope:--page;` |
| `timeline-scope:[--reveal,--page]` | `timeline-scope:--reveal,--page;` |
| `timeline-scope:$scope` | `timeline-scope:var(--scope);` |
| `timeline-scope:inherit` | `timeline-scope:inherit;` |
| `timeline-scope:initial` | `timeline-scope:initial;` |
| `timeline-scope:revert` | `timeline-scope:revert;` |
| `timeline-scope:revert-layer` | `timeline-scope:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

## scrollbars

### scrollbar-width

| 名称 | 结果 |
|---|---|
| `scrollbar-width:auto` | `scrollbar-width:auto;` |
| `scrollbar-width:thin` | `scrollbar-width:thin;` |
| `scrollbar-width:none` | `scrollbar-width:none;` |

### scrollbar-color

| 名称 | 结果 |
|---|---|
| `scrollbar-color:gray-100` | `--T-scrollbar-thumb:var(--color-gray-100);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-color:gray-150` | `--T-scrollbar-thumb:var(--color-gray-150);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-color:gray-200` | `--T-scrollbar-thumb:var(--color-gray-200);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-color:gray-300` | `--T-scrollbar-thumb:var(--color-gray-300);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-color:gray-400` | `--T-scrollbar-thumb:var(--color-gray-400);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-color:gray-500` | `--T-scrollbar-thumb:var(--color-gray-500);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-color:gray-600` | `--T-scrollbar-thumb:var(--color-gray-600);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-color:gray-700` | `--T-scrollbar-thumb:var(--color-gray-700);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-color:gray-800` | `--T-scrollbar-thumb:var(--color-gray-800);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| … | Storybook 展示剩余 367 条生成示例 |

### scrollbar-thumb

| 名称 | 结果 |
|---|---|
| `scrollbar-thumb:gray-100` | `--T-scrollbar-thumb:var(--color-gray-100);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-thumb:gray-150` | `--T-scrollbar-thumb:var(--color-gray-150);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-thumb:gray-200` | `--T-scrollbar-thumb:var(--color-gray-200);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-thumb:gray-300` | `--T-scrollbar-thumb:var(--color-gray-300);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-thumb:gray-400` | `--T-scrollbar-thumb:var(--color-gray-400);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-thumb:gray-500` | `--T-scrollbar-thumb:var(--color-gray-500);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-thumb:gray-600` | `--T-scrollbar-thumb:var(--color-gray-600);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-thumb:gray-700` | `--T-scrollbar-thumb:var(--color-gray-700);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-thumb:gray-800` | `--T-scrollbar-thumb:var(--color-gray-800);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| … | Storybook 展示剩余 367 条生成示例 |

### scrollbar-track

| 名称 | 结果 |
|---|---|
| `scrollbar-track:gray-100` | `--T-scrollbar-track:var(--color-gray-100);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-track:gray-150` | `--T-scrollbar-track:var(--color-gray-150);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-track:gray-200` | `--T-scrollbar-track:var(--color-gray-200);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-track:gray-300` | `--T-scrollbar-track:var(--color-gray-300);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-track:gray-400` | `--T-scrollbar-track:var(--color-gray-400);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-track:gray-500` | `--T-scrollbar-track:var(--color-gray-500);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-track:gray-600` | `--T-scrollbar-track:var(--color-gray-600);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-track:gray-700` | `--T-scrollbar-track:var(--color-gray-700);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-track:gray-800` | `--T-scrollbar-track:var(--color-gray-800);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| … | Storybook 展示剩余 367 条生成示例 |

### scrollbar-gutter

| 名称 | 结果 |
|---|---|
| `scrollbar-gutter:auto` | `scrollbar-gutter:auto;` |
| `scrollbar-gutter:stable` | `scrollbar-gutter:stable;` |
| `scrollbar-gutter:both-edges` | `scrollbar-gutter:stable both-edges;` |

## fonts

### font-family

| 名称 | 结果 |
|---|---|
| `font-family:sans` | `font-family:var(--font-family-sans);` |
| `font-family:classic` | `font-family:var(--font-family-classic);` |
| `font-family:mono` | `font-family:var(--font-family-mono);` |
| `font-family:serif` | `font-family:serif;` |
| `font-family:sans-serif` | `font-family:sans-serif;` |
| `font-family:monospace` | `font-family:monospace;` |
| `font-family:cursive` | `font-family:cursive;` |
| `font-family:fantasy` | `font-family:fantasy;` |
| `font-family:system-ui` | `font-family:system-ui;` |
| … | Storybook 展示剩余 7 条生成示例 |

### font-size

| 名称 | 结果 |
|---|---|
| `font-size:1x` | `font-size:var(--font-size-1x);` |
| `font-size:2x` | `font-size:var(--font-size-2x);` |
| `font-size:3x` | `font-size:var(--font-size-3x);` |
| `font-size:4x` | `font-size:var(--font-size-4x);` |
| `font-size:5x` | `font-size:var(--font-size-5x);` |
| `font-size:6x` | `font-size:var(--font-size-6x);` |
| `font-size:7x` | `font-size:var(--font-size-7x);` |
| `font-size:8x` | `font-size:var(--font-size-8x);` |
| `font-size:9x` | `font-size:var(--font-size-9x);` |
| … | Storybook 展示剩余 10 条生成示例 |

### font-size-adjust

| 名称 | 结果 |
|---|---|
| `font-size-adjust:none` | `font-size-adjust:none;` |
| `font-size-adjust:0.5` | `font-size-adjust:0.5;` |
| `font-size-adjust:0.6` | `font-size-adjust:0.6;` |
| `font-size-adjust:from-font` | `font-size-adjust:from-font;` |
| `font-size-adjust:[ex-height_0.5]` | `font-size-adjust:ex-height 0.5;` |

### font-weight

| 名称 | 结果 |
|---|---|
| `font-weight:1x` | `font-weight:var(--font-weight-1x);` |
| `font-weight:2x` | `font-weight:var(--font-weight-2x);` |
| `font-weight:3x` | `font-weight:var(--font-weight-3x);` |
| `font-weight:4x` | `font-weight:var(--font-weight-4x);` |
| `font-weight:5x` | `font-weight:var(--font-weight-5x);` |
| `font-weight:6x` | `font-weight:var(--font-weight-6x);` |
| `font-weight:7x` | `font-weight:var(--font-weight-7x);` |
| `font-weight:8x` | `font-weight:var(--font-weight-8x);` |
| `font-weight:9x` | `font-weight:var(--font-weight-9x);` |
| … | Storybook 展示剩余 4 条生成示例 |

### font-style

| 名称 | 结果 |
|---|---|
| `font-style:normal` | `font-style:normal;` |
| `font-style:italic` | `font-style:italic;` |
| `font-style:oblique` | `font-style:oblique;` |

### font-stretch

| 名称 | 结果 |
|---|---|
| `font-stretch:normal` | `font-stretch:normal;` |
| `font-stretch:ultra-condensed` | `font-stretch:ultra-condensed;` |
| `font-stretch:extra-condensed` | `font-stretch:extra-condensed;` |
| `font-stretch:condensed` | `font-stretch:condensed;` |
| `font-stretch:semi-condensed` | `font-stretch:semi-condensed;` |
| `font-stretch:semi-expanded` | `font-stretch:semi-expanded;` |
| `font-stretch:expanded` | `font-stretch:expanded;` |
| `font-stretch:extra-expanded` | `font-stretch:extra-expanded;` |
| `font-stretch:ultra-expanded` | `font-stretch:ultra-expanded;` |
| … | Storybook 展示剩余 5 条生成示例 |

### font-width

| 名称 | 结果 |
|---|---|
| `font-width:normal` | `font-width:normal;` |
| `font-width:ultra-condensed` | `font-width:ultra-condensed;` |
| `font-width:extra-condensed` | `font-width:extra-condensed;` |
| `font-width:condensed` | `font-width:condensed;` |
| `font-width:semi-condensed` | `font-width:semi-condensed;` |
| `font-width:semi-expanded` | `font-width:semi-expanded;` |
| `font-width:expanded` | `font-width:expanded;` |
| `font-width:extra-expanded` | `font-width:extra-expanded;` |
| `font-width:ultra-expanded` | `font-width:ultra-expanded;` |
| … | Storybook 展示剩余 6 条生成示例 |

### font-smoothing

| 名称 | 结果 |
|---|---|
| `font-smoothing:antialiased` | `-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;` |
| `font-smoothing:subpixel-antialiased` | `-webkit-font-smoothing:auto;-moz-osx-font-smoothing:auto;` |

### font-kerning

| 名称 | 结果 |
|---|---|
| `font-kerning:auto` | `font-kerning:auto;` |
| `font-kerning:normal` | `font-kerning:normal;` |
| `font-kerning:none` | `font-kerning:none;` |
| `font-kerning:inherit` | `font-kerning:inherit;` |
| `font-kerning:initial` | `font-kerning:initial;` |
| `font-kerning:revert` | `font-kerning:revert;` |
| `font-kerning:revert-layer` | `font-kerning:revert-layer;` |
| `font-kerning:unset` | `font-kerning:unset;` |

### font-optical-sizing

| 名称 | 结果 |
|---|---|
| `font-optical-sizing:auto` | `font-optical-sizing:auto;` |
| `font-optical-sizing:none` | `font-optical-sizing:none;` |
| `font-optical-sizing:inherit` | `font-optical-sizing:inherit;` |
| `font-optical-sizing:initial` | `font-optical-sizing:initial;` |
| `font-optical-sizing:revert` | `font-optical-sizing:revert;` |
| `font-optical-sizing:revert-layer` | `font-optical-sizing:revert-layer;` |
| `font-optical-sizing:unset` | `font-optical-sizing:unset;` |

### font-feature-settings

| 名称 | 结果 |
|---|---|
| `font-feature:normal` | `font-feature-settings:normal;` |
| `font-feature:[liga_1]` | `font-feature-settings:liga 1;` |
| `font-feature:[smcp]` | `font-feature-settings:smcp;` |
| `font-feature:[tnum]` | `font-feature-settings:tnum;` |

### font-variation-settings

| 名称 | 结果 |
|---|---|
| `font-variation:normal` | `font-variation-settings:normal;` |
| `font-variation:[wght_700]` | `font-variation-settings:wght 700;` |
| `font-variation:[wght_300]` | `font-variation-settings:wght 300;` |
| `font-variation:[opsz_48]` | `font-variation-settings:opsz 48;` |

### font-variant-numeric

| 名称 | 结果 |
|---|---|
| `font-variant-numeric:normal-nums` | `font-variant-numeric:normal;` |
| `font-variant-numeric:ordinal-nums` | `font-variant-numeric:ordinal;` |
| `font-variant-numeric:slashed-zero` | `font-variant-numeric:slashed-zero;` |
| `font-variant-numeric:lining-nums` | `font-variant-numeric:lining-nums;` |
| `font-variant-numeric:oldstyle-nums` | `font-variant-numeric:oldstyle-nums;` |
| `font-variant-numeric:proportional-nums` | `font-variant-numeric:proportional-nums;` |
| `font-variant-numeric:tabular-nums` | `font-variant-numeric:tabular-nums;` |
| `font-variant-numeric:diagonal-fractions` | `font-variant-numeric:diagonal-fractions;` |
| `font-variant-numeric:stacked-fractions` | `font-variant-numeric:stacked-fractions;` |
| … | Storybook 展示剩余 5 条生成示例 |

### font-variant-caps

| 名称 | 结果 |
|---|---|
| `font-variant-caps:normal` | `font-variant-caps:normal;` |
| `font-variant-caps:small-caps` | `font-variant-caps:small-caps;` |
| `font-variant-caps:all-small-caps` | `font-variant-caps:all-small-caps;` |
| `font-variant-caps:petite-caps` | `font-variant-caps:petite-caps;` |
| `font-variant-caps:all-petite-caps` | `font-variant-caps:all-petite-caps;` |
| `font-variant-caps:unicase` | `font-variant-caps:unicase;` |
| `font-variant-caps:titling-caps` | `font-variant-caps:titling-caps;` |
| `font-variant-caps:inherit` | `font-variant-caps:inherit;` |
| `font-variant-caps:initial` | `font-variant-caps:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

### font-variant-ligatures

| 名称 | 结果 |
|---|---|
| `font-variant-ligatures:normal` | `font-variant-ligatures:normal;` |
| `font-variant-ligatures:none` | `font-variant-ligatures:none;` |
| `font-variant-ligatures:common-ligatures` | `font-variant-ligatures:common-ligatures;` |
| `font-variant-ligatures:no-common-ligatures` | `font-variant-ligatures:no-common-ligatures;` |
| `font-variant-ligatures:discretionary-ligatures` | `font-variant-ligatures:discretionary-ligatures;` |
| `font-variant-ligatures:no-discretionary-ligatures` | `font-variant-ligatures:no-discretionary-ligatures;` |
| `font-variant-ligatures:historical-ligatures` | `font-variant-ligatures:historical-ligatures;` |
| `font-variant-ligatures:no-historical-ligatures` | `font-variant-ligatures:no-historical-ligatures;` |
| `font-variant-ligatures:contextual` | `font-variant-ligatures:contextual;` |
| … | Storybook 展示剩余 6 条生成示例 |

### font-variant-east-asian

| 名称 | 结果 |
|---|---|
| `font-variant-east-asian:normal` | `font-variant-east-asian:normal;` |
| `font-variant-east-asian:jis78` | `font-variant-east-asian:jis78;` |
| `font-variant-east-asian:jis83` | `font-variant-east-asian:jis83;` |
| `font-variant-east-asian:jis90` | `font-variant-east-asian:jis90;` |
| `font-variant-east-asian:jis04` | `font-variant-east-asian:jis04;` |
| `font-variant-east-asian:simplified` | `font-variant-east-asian:simplified;` |
| `font-variant-east-asian:traditional` | `font-variant-east-asian:traditional;` |
| `font-variant-east-asian:full-width` | `font-variant-east-asian:full-width;` |
| `font-variant-east-asian:proportional-width` | `font-variant-east-asian:proportional-width;` |
| … | Storybook 展示剩余 6 条生成示例 |

### font-variant-alternates

| 名称 | 结果 |
|---|---|
| `font-variant-alternates:normal` | `font-variant-alternates:normal;` |
| `font-variant-alternates:historical-forms` | `font-variant-alternates:historical-forms;` |
| `font-variant-alternates:inherit` | `font-variant-alternates:inherit;` |
| `font-variant-alternates:initial` | `font-variant-alternates:initial;` |
| `font-variant-alternates:revert` | `font-variant-alternates:revert;` |
| `font-variant-alternates:revert-layer` | `font-variant-alternates:revert-layer;` |
| `font-variant-alternates:unset` | `font-variant-alternates:unset;` |
| `font-variant-alternates:[styleset(my-set)]` | `font-variant-alternates:styleset(my-set);` |

### font-variant-position

| 名称 | 结果 |
|---|---|
| `font-variant-position:normal` | `font-variant-position:normal;` |
| `font-variant-position:sub` | `font-variant-position:sub;` |
| `font-variant-position:super` | `font-variant-position:super;` |
| `font-variant-position:inherit` | `font-variant-position:inherit;` |
| `font-variant-position:initial` | `font-variant-position:initial;` |
| `font-variant-position:revert` | `font-variant-position:revert;` |
| `font-variant-position:revert-layer` | `font-variant-position:revert-layer;` |
| `font-variant-position:unset` | `font-variant-position:unset;` |

### font-variant-emoji

| 名称 | 结果 |
|---|---|
| `font-variant-emoji:normal` | `font-variant-emoji:normal;` |
| `font-variant-emoji:text` | `font-variant-emoji:text;` |
| `font-variant-emoji:emoji` | `font-variant-emoji:emoji;` |
| `font-variant-emoji:unicode` | `font-variant-emoji:unicode;` |
| `font-variant-emoji:inherit` | `font-variant-emoji:inherit;` |
| `font-variant-emoji:initial` | `font-variant-emoji:initial;` |
| `font-variant-emoji:revert` | `font-variant-emoji:revert;` |
| `font-variant-emoji:revert-layer` | `font-variant-emoji:revert-layer;` |
| `font-variant-emoji:unset` | `font-variant-emoji:unset;` |

### font-synthesis

| 名称 | 结果 |
|---|---|
| `font-synthesis:weight` | `font-synthesis:weight;` |
| `font-synthesis:style` | `font-synthesis:style;` |
| `font-synthesis:small-caps` | `font-synthesis:small-caps;` |
| `font-synthesis:position` | `font-synthesis:position;` |
| `font-synthesis:none` | `font-synthesis:none;` |
| `font-synthesis:inherit` | `font-synthesis:inherit;` |
| `font-synthesis:initial` | `font-synthesis:initial;` |
| `font-synthesis:revert` | `font-synthesis:revert;` |
| `font-synthesis:revert-layer` | `font-synthesis:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### font-synthesis-weight

| 名称 | 结果 |
|---|---|
| `font-synthesis-weight:auto` | `font-synthesis-weight:auto;` |
| `font-synthesis-weight:none` | `font-synthesis-weight:none;` |
| `font-synthesis-weight:inherit` | `font-synthesis-weight:inherit;` |
| `font-synthesis-weight:initial` | `font-synthesis-weight:initial;` |
| `font-synthesis-weight:revert` | `font-synthesis-weight:revert;` |
| `font-synthesis-weight:revert-layer` | `font-synthesis-weight:revert-layer;` |
| `font-synthesis-weight:unset` | `font-synthesis-weight:unset;` |

### font-synthesis-style

| 名称 | 结果 |
|---|---|
| `font-synthesis-style:auto` | `font-synthesis-style:auto;` |
| `font-synthesis-style:none` | `font-synthesis-style:none;` |
| `font-synthesis-style:oblique-only` | `font-synthesis-style:oblique-only;` |
| `font-synthesis-style:inherit` | `font-synthesis-style:inherit;` |
| `font-synthesis-style:initial` | `font-synthesis-style:initial;` |
| `font-synthesis-style:revert` | `font-synthesis-style:revert;` |
| `font-synthesis-style:revert-layer` | `font-synthesis-style:revert-layer;` |
| `font-synthesis-style:unset` | `font-synthesis-style:unset;` |

### font-synthesis-small-caps

| 名称 | 结果 |
|---|---|
| `font-synthesis-small-caps:auto` | `font-synthesis-small-caps:auto;` |
| `font-synthesis-small-caps:none` | `font-synthesis-small-caps:none;` |
| `font-synthesis-small-caps:inherit` | `font-synthesis-small-caps:inherit;` |
| `font-synthesis-small-caps:initial` | `font-synthesis-small-caps:initial;` |
| `font-synthesis-small-caps:revert` | `font-synthesis-small-caps:revert;` |
| `font-synthesis-small-caps:revert-layer` | `font-synthesis-small-caps:revert-layer;` |
| `font-synthesis-small-caps:unset` | `font-synthesis-small-caps:unset;` |

### font-synthesis-position

| 名称 | 结果 |
|---|---|
| `font-synthesis-position:auto` | `font-synthesis-position:auto;` |
| `font-synthesis-position:none` | `font-synthesis-position:none;` |
| `font-synthesis-position:inherit` | `font-synthesis-position:inherit;` |
| `font-synthesis-position:initial` | `font-synthesis-position:initial;` |
| `font-synthesis-position:revert` | `font-synthesis-position:revert;` |
| `font-synthesis-position:revert-layer` | `font-synthesis-position:revert-layer;` |
| `font-synthesis-position:unset` | `font-synthesis-position:unset;` |

### font-language-override

| 名称 | 结果 |
|---|---|
| `font-language-override:normal` | `font-language-override:normal;` |
| `font-language-override:["SRB"]` | `font-language-override:"SRB";` |
| `font-language-override:$lang` | `font-language-override:var(--lang);` |
| `font-language-override:inherit` | `font-language-override:inherit;` |
| `font-language-override:initial` | `font-language-override:initial;` |
| `font-language-override:revert` | `font-language-override:revert;` |
| `font-language-override:revert-layer` | `font-language-override:revert-layer;` |
| `font-language-override:unset` | `font-language-override:unset;` |

### font-palette

| 名称 | 结果 |
|---|---|
| `font-palette:normal` | `font-palette:normal;` |
| `font-palette:light` | `font-palette:light;` |
| `font-palette:dark` | `font-palette:dark;` |
| `font-palette:inherit` | `font-palette:inherit;` |
| `font-palette:initial` | `font-palette:initial;` |
| `font-palette:revert` | `font-palette:revert;` |
| `font-palette:revert-layer` | `font-palette:revert-layer;` |
| `font-palette:unset` | `font-palette:unset;` |
| `font-palette:[--brand]` | `font-palette:--brand;` |
| … | Storybook 展示剩余 2 条生成示例 |

## typography

### text-align

| 名称 | 结果 |
|---|---|
| `text-align:left` | `text-align:left;` |
| `text-align:center` | `text-align:center;` |
| `text-align:right` | `text-align:right;` |
| `text-align:justify` | `text-align:justify;` |
| `text-align:start` | `text-align:start;` |
| `text-align:end` | `text-align:end;` |
| `text-align:match-parent` | `text-align:match-parent;` |
| `text-align:justify-all` | `text-align:justify-all;` |

### text-align-last

| 名称 | 结果 |
|---|---|
| `text-align-last:auto` | `text-align-last:auto;` |
| `text-align-last:start` | `text-align-last:start;` |
| `text-align-last:end` | `text-align-last:end;` |
| `text-align-last:left` | `text-align-last:left;` |
| `text-align-last:right` | `text-align-last:right;` |
| `text-align-last:center` | `text-align-last:center;` |
| `text-align-last:justify` | `text-align-last:justify;` |
| `text-align-last:inherit` | `text-align-last:inherit;` |
| `text-align-last:initial` | `text-align-last:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

### text-align-all

| 名称 | 结果 |
|---|---|
| `text-align-all:start` | `text-align-all:start;` |
| `text-align-all:end` | `text-align-all:end;` |
| `text-align-all:left` | `text-align-all:left;` |
| `text-align-all:right` | `text-align-all:right;` |
| `text-align-all:center` | `text-align-all:center;` |
| `text-align-all:justify` | `text-align-all:justify;` |
| `text-align-all:match-parent` | `text-align-all:match-parent;` |
| `text-align-all:inherit` | `text-align-all:inherit;` |
| `text-align-all:initial` | `text-align-all:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

### text-group-align

| 名称 | 结果 |
|---|---|
| `text-group-align:none` | `text-group-align:none;` |
| `text-group-align:start` | `text-group-align:start;` |
| `text-group-align:end` | `text-group-align:end;` |
| `text-group-align:left` | `text-group-align:left;` |
| `text-group-align:right` | `text-group-align:right;` |
| `text-group-align:center` | `text-group-align:center;` |
| `text-group-align:inherit` | `text-group-align:inherit;` |
| `text-group-align:initial` | `text-group-align:initial;` |
| `text-group-align:revert` | `text-group-align:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### text-justify

| 名称 | 结果 |
|---|---|
| `text-justify:auto` | `text-justify:auto;` |
| `text-justify:none` | `text-justify:none;` |
| `text-justify:inter-word` | `text-justify:inter-word;` |
| `text-justify:inter-character` | `text-justify:inter-character;` |
| `text-justify:inherit` | `text-justify:inherit;` |
| `text-justify:initial` | `text-justify:initial;` |
| `text-justify:revert` | `text-justify:revert;` |
| `text-justify:revert-layer` | `text-justify:revert-layer;` |
| `text-justify:unset` | `text-justify:unset;` |

### text-indent

| 名称 | 结果 |
|---|---|
| `text-indent:px` | `text-indent:1px;` |

### line-height

| 名称 | 结果 |
|---|---|
| `line-height:none` | `line-height:1;` |
| `line-height:1x` | `line-height:var(--line-height-1x);` |
| `line-height:2x` | `line-height:var(--line-height-2x);` |
| `line-height:3x` | `line-height:var(--line-height-3x);` |
| `line-height:4x` | `line-height:var(--line-height-4x);` |
| `line-height:5x` | `line-height:var(--line-height-5x);` |
| `line-height:6x` | `line-height:var(--line-height-6x);` |
| `line-height:7x` | `line-height:var(--line-height-7x);` |
| `line-height:8x` | `line-height:var(--line-height-8x);` |
| … | Storybook 展示剩余 1 条生成示例 |

### initial-letter

| 名称 | 结果 |
|---|---|
| `initial-letter:normal` | `initial-letter:normal;` |
| `initial-letter:1` | `initial-letter:1;` |
| `initial-letter:2` | `initial-letter:2;` |
| `initial-letter:3` | `initial-letter:3;` |
| `initial-letter:[2_1]` | `initial-letter:2 1;` |

### initial-letter-align

| 名称 | 结果 |
|---|---|
| `initial-letter-align:alphabetic` | `initial-letter-align:alphabetic;` |
| `initial-letter-align:ideographic` | `initial-letter-align:ideographic;` |
| `initial-letter-align:hanging` | `initial-letter-align:hanging;` |
| `initial-letter-align:leading` | `initial-letter-align:leading;` |
| `initial-letter-align:border-box` | `initial-letter-align:border-box;` |
| `initial-letter-align:inherit` | `initial-letter-align:inherit;` |
| `initial-letter-align:initial` | `initial-letter-align:initial;` |
| `initial-letter-align:revert` | `initial-letter-align:revert;` |
| `initial-letter-align:revert-layer` | `initial-letter-align:revert-layer;` |
| … | Storybook 展示剩余 2 条生成示例 |

### initial-letter-wrap

| 名称 | 结果 |
|---|---|
| `initial-letter-wrap:none` | `initial-letter-wrap:none;` |
| `initial-letter-wrap:first` | `initial-letter-wrap:first;` |
| `initial-letter-wrap:all` | `initial-letter-wrap:all;` |
| `initial-letter-wrap:grid` | `initial-letter-wrap:grid;` |
| `initial-letter-wrap:inherit` | `initial-letter-wrap:inherit;` |
| `initial-letter-wrap:initial` | `initial-letter-wrap:initial;` |
| `initial-letter-wrap:revert` | `initial-letter-wrap:revert;` |
| `initial-letter-wrap:revert-layer` | `initial-letter-wrap:revert-layer;` |
| `initial-letter-wrap:unset` | `initial-letter-wrap:unset;` |
| … | Storybook 展示剩余 2 条生成示例 |

### text-box-trim

| 名称 | 结果 |
|---|---|
| `text-box-trim:none` | `text-box-trim:none;` |
| `text-box-trim:trim-start` | `text-box-trim:trim-start;` |
| `text-box-trim:trim-end` | `text-box-trim:trim-end;` |
| `text-box-trim:trim-both` | `text-box-trim:trim-both;` |
| `text-box-trim:inherit` | `text-box-trim:inherit;` |
| `text-box-trim:initial` | `text-box-trim:initial;` |
| `text-box-trim:revert` | `text-box-trim:revert;` |
| `text-box-trim:revert-layer` | `text-box-trim:revert-layer;` |
| `text-box-trim:unset` | `text-box-trim:unset;` |

### text-box-edge

| 名称 | 结果 |
|---|---|
| `text-box-edge:auto` | `text-box-edge:auto;` |
| `text-box-edge:text` | `text-box-edge:text;` |
| `text-box-edge:ideographic` | `text-box-edge:ideographic;` |
| `text-box-edge:ideographic-ink` | `text-box-edge:ideographic-ink;` |
| `text-box-edge:inherit` | `text-box-edge:inherit;` |
| `text-box-edge:initial` | `text-box-edge:initial;` |
| `text-box-edge:revert` | `text-box-edge:revert;` |
| `text-box-edge:revert-layer` | `text-box-edge:revert-layer;` |
| `text-box-edge:unset` | `text-box-edge:unset;` |
| … | Storybook 展示剩余 1 条生成示例 |

### text-wrap

| 名称 | 结果 |
|---|---|
| `text-wrap:wrap` | `text-wrap:wrap;` |
| `text-wrap:nowrap` | `text-wrap:nowrap;` |
| `text-wrap:balance` | `text-wrap:balance;` |
| `text-wrap:pretty` | `text-wrap:pretty;` |
| `text-wrap:stable` | `text-wrap:stable;` |

### text-wrap-mode

| 名称 | 结果 |
|---|---|
| `text-wrap-mode:wrap` | `text-wrap-mode:wrap;` |
| `text-wrap-mode:nowrap` | `text-wrap-mode:nowrap;` |
| `text-wrap-mode:inherit` | `text-wrap-mode:inherit;` |
| `text-wrap-mode:initial` | `text-wrap-mode:initial;` |
| `text-wrap-mode:revert` | `text-wrap-mode:revert;` |
| `text-wrap-mode:revert-layer` | `text-wrap-mode:revert-layer;` |
| `text-wrap-mode:unset` | `text-wrap-mode:unset;` |

### text-wrap-style

| 名称 | 结果 |
|---|---|
| `text-wrap-style:auto` | `text-wrap-style:auto;` |
| `text-wrap-style:balance` | `text-wrap-style:balance;` |
| `text-wrap-style:stable` | `text-wrap-style:stable;` |
| `text-wrap-style:pretty` | `text-wrap-style:pretty;` |
| `text-wrap-style:inherit` | `text-wrap-style:inherit;` |
| `text-wrap-style:initial` | `text-wrap-style:initial;` |
| `text-wrap-style:revert` | `text-wrap-style:revert;` |
| `text-wrap-style:revert-layer` | `text-wrap-style:revert-layer;` |
| `text-wrap-style:unset` | `text-wrap-style:unset;` |

### white-space

| 名称 | 结果 |
|---|---|
| `white-space:normal` | `white-space:normal;` |
| `white-space:nowrap` | `white-space:nowrap;` |
| `white-space:pre` | `white-space:pre;` |
| `white-space:pre-line` | `white-space:pre-line;` |
| `white-space:pre-wrap` | `white-space:pre-wrap;` |
| `white-space:break-spaces` | `white-space:break-spaces;` |

### white-space-collapse

| 名称 | 结果 |
|---|---|
| `white-space-collapse:collapse` | `white-space-collapse:collapse;` |
| `white-space-collapse:discard` | `white-space-collapse:discard;` |
| `white-space-collapse:preserve` | `white-space-collapse:preserve;` |
| `white-space-collapse:preserve-breaks` | `white-space-collapse:preserve-breaks;` |
| `white-space-collapse:preserve-spaces` | `white-space-collapse:preserve-spaces;` |
| `white-space-collapse:break-spaces` | `white-space-collapse:break-spaces;` |
| `white-space-collapse:inherit` | `white-space-collapse:inherit;` |
| `white-space-collapse:initial` | `white-space-collapse:initial;` |
| `white-space-collapse:revert` | `white-space-collapse:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### white-space-trim

| 名称 | 结果 |
|---|---|
| `white-space-trim:none` | `white-space-trim:none;` |
| `white-space-trim:discard-before` | `white-space-trim:discard-before;` |
| `white-space-trim:discard-after` | `white-space-trim:discard-after;` |
| `white-space-trim:discard-inner` | `white-space-trim:discard-inner;` |
| `white-space-trim:inherit` | `white-space-trim:inherit;` |
| `white-space-trim:initial` | `white-space-trim:initial;` |
| `white-space-trim:revert` | `white-space-trim:revert;` |
| `white-space-trim:revert-layer` | `white-space-trim:revert-layer;` |
| `white-space-trim:unset` | `white-space-trim:unset;` |
| … | Storybook 展示剩余 1 条生成示例 |

### wrap-before

| 名称 | 结果 |
|---|---|
| `wrap-before:auto` | `wrap-before:auto;` |
| `wrap-before:avoid` | `wrap-before:avoid;` |
| `wrap-before:avoid-line` | `wrap-before:avoid-line;` |
| `wrap-before:avoid-flex` | `wrap-before:avoid-flex;` |
| `wrap-before:line` | `wrap-before:line;` |
| `wrap-before:flex` | `wrap-before:flex;` |
| `wrap-before:inherit` | `wrap-before:inherit;` |
| `wrap-before:initial` | `wrap-before:initial;` |
| `wrap-before:revert` | `wrap-before:revert;` |
| … | Storybook 展示剩余 3 条生成示例 |

### wrap-after

| 名称 | 结果 |
|---|---|
| `wrap-after:auto` | `wrap-after:auto;` |
| `wrap-after:avoid` | `wrap-after:avoid;` |
| `wrap-after:avoid-line` | `wrap-after:avoid-line;` |
| `wrap-after:avoid-flex` | `wrap-after:avoid-flex;` |
| `wrap-after:line` | `wrap-after:line;` |
| `wrap-after:flex` | `wrap-after:flex;` |
| `wrap-after:inherit` | `wrap-after:inherit;` |
| `wrap-after:initial` | `wrap-after:initial;` |
| `wrap-after:revert` | `wrap-after:revert;` |
| … | Storybook 展示剩余 3 条生成示例 |

### wrap-inside

| 名称 | 结果 |
|---|---|
| `wrap-inside:auto` | `wrap-inside:auto;` |
| `wrap-inside:avoid` | `wrap-inside:avoid;` |
| `wrap-inside:inherit` | `wrap-inside:inherit;` |
| `wrap-inside:initial` | `wrap-inside:initial;` |
| `wrap-inside:revert` | `wrap-inside:revert;` |
| `wrap-inside:revert-layer` | `wrap-inside:revert-layer;` |
| `wrap-inside:unset` | `wrap-inside:unset;` |

### line-break

| 名称 | 结果 |
|---|---|
| `line-break:auto` | `line-break:auto;` |
| `line-break:loose` | `line-break:loose;` |
| `line-break:normal` | `line-break:normal;` |
| `line-break:strict` | `line-break:strict;` |
| `line-break:anywhere` | `line-break:anywhere;` |
| `line-break:inherit` | `line-break:inherit;` |
| `line-break:initial` | `line-break:initial;` |
| `line-break:revert` | `line-break:revert;` |
| `line-break:revert-layer` | `line-break:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### overflow-wrap

| 名称 | 结果 |
|---|---|
| `overflow-wrap:normal` | `overflow-wrap:normal;` |
| `overflow-wrap:break-word` | `overflow-wrap:break-word;` |
| `overflow-wrap:anywhere` | `overflow-wrap:anywhere;` |
| `overflow-wrap:break` | `overflow-wrap:break-word;` |

### word-break

| 名称 | 结果 |
|---|---|
| `word-break:normal` | `word-break:normal;` |
| `word-break:break-all` | `word-break:break-all;` |
| `word-break:keep-all` | `word-break:keep-all;` |
| `word-break:break-word` | `word-break:break-word;` |
| `word-break:auto-phrase` | `word-break:auto-phrase;` |
| `word-break:all` | `word-break:break-all;` |
| `word-break:keep` | `word-break:keep-all;` |

### text-color

| 名称 | 结果 |
|---|---|
| `text-color:gray-100` | `color:var(--color-gray-100);` |
| `text-color:gray-150` | `color:var(--color-gray-150);` |
| `text-color:gray-200` | `color:var(--color-gray-200);` |
| `text-color:gray-300` | `color:var(--color-gray-300);` |
| `text-color:gray-400` | `color:var(--color-gray-400);` |
| `text-color:gray-500` | `color:var(--color-gray-500);` |
| `text-color:gray-600` | `color:var(--color-gray-600);` |
| `text-color:gray-700` | `color:var(--color-gray-700);` |
| `text-color:gray-800` | `color:var(--color-gray-800);` |
| … | Storybook 展示剩余 367 条生成示例 |

### text-transform

| 名称 | 结果 |
|---|---|
| `text-transform:none` | `text-transform:none;` |
| `text-transform:uppercase` | `text-transform:uppercase;` |
| `text-transform:lowercase` | `text-transform:lowercase;` |
| `text-transform:capitalize` | `text-transform:capitalize;` |
| `text-transform:normalcase` | `text-transform:none;` |
| `text-transform:full-width` | `text-transform:full-width;` |
| `text-transform:full-size-kana` | `text-transform:full-size-kana;` |

### text-autospace

| 名称 | 结果 |
|---|---|
| `text-autospace:normal` | `text-autospace:normal;` |
| `text-autospace:auto` | `text-autospace:auto;` |
| `text-autospace:no-autospace` | `text-autospace:no-autospace;` |
| `text-autospace:ideograph-alpha` | `text-autospace:ideograph-alpha;` |
| `text-autospace:ideograph-numeric` | `text-autospace:ideograph-numeric;` |
| `text-autospace:punctuation` | `text-autospace:punctuation;` |
| `text-autospace:insert` | `text-autospace:insert;` |
| `text-autospace:replace` | `text-autospace:replace;` |
| `text-autospace:inherit` | `text-autospace:inherit;` |
| … | Storybook 展示剩余 5 条生成示例 |

### text-spacing

| 名称 | 结果 |
|---|---|
| `text-spacing:none` | `text-spacing:none;` |
| `text-spacing:auto` | `text-spacing:auto;` |
| `text-spacing:normal` | `text-spacing:normal;` |
| `text-spacing:space-all` | `text-spacing:space-all;` |
| `text-spacing:space-first` | `text-spacing:space-first;` |
| `text-spacing:trim-start` | `text-spacing:trim-start;` |
| `text-spacing:trim-both` | `text-spacing:trim-both;` |
| `text-spacing:trim-all` | `text-spacing:trim-all;` |
| `text-spacing:no-autospace` | `text-spacing:no-autospace;` |
| … | Storybook 展示剩余 11 条生成示例 |

### text-spacing-trim

| 名称 | 结果 |
|---|---|
| `text-spacing-trim:space-all` | `text-spacing-trim:space-all;` |
| `text-spacing-trim:normal` | `text-spacing-trim:normal;` |
| `text-spacing-trim:space-first` | `text-spacing-trim:space-first;` |
| `text-spacing-trim:trim-start` | `text-spacing-trim:trim-start;` |
| `text-spacing-trim:trim-both` | `text-spacing-trim:trim-both;` |
| `text-spacing-trim:trim-all` | `text-spacing-trim:trim-all;` |
| `text-spacing-trim:auto` | `text-spacing-trim:auto;` |
| `text-spacing-trim:inherit` | `text-spacing-trim:inherit;` |
| `text-spacing-trim:initial` | `text-spacing-trim:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

### letter-spacing

| 名称 | 结果 |
|---|---|
| `letter-spacing:1x` | `letter-spacing:var(--letter-spacing-1x);` |
| `letter-spacing:2x` | `letter-spacing:var(--letter-spacing-2x);` |
| `letter-spacing:3x` | `letter-spacing:var(--letter-spacing-3x);` |
| `letter-spacing:4x` | `letter-spacing:var(--letter-spacing-4x);` |
| `letter-spacing:5x` | `letter-spacing:var(--letter-spacing-5x);` |
| `letter-spacing:6x` | `letter-spacing:var(--letter-spacing-6x);` |
| `letter-spacing:7x` | `letter-spacing:var(--letter-spacing-7x);` |
| `letter-spacing:8x` | `letter-spacing:var(--letter-spacing-8x);` |
| `letter-spacing:9x` | `letter-spacing:var(--letter-spacing-9x);` |
| … | Storybook 展示剩余 1 条生成示例 |

### word-spacing

| 名称 | 结果 |
|---|---|
| `word-spacing:1x` | `word-spacing:var(--word-spacing-1x);` |
| `word-spacing:2x` | `word-spacing:var(--word-spacing-2x);` |
| `word-spacing:3x` | `word-spacing:var(--word-spacing-3x);` |
| `word-spacing:4x` | `word-spacing:var(--word-spacing-4x);` |
| `word-spacing:5x` | `word-spacing:var(--word-spacing-5x);` |
| `word-spacing:6x` | `word-spacing:var(--word-spacing-6x);` |
| `word-spacing:7x` | `word-spacing:var(--word-spacing-7x);` |
| `word-spacing:8x` | `word-spacing:var(--word-spacing-8x);` |
| `word-spacing:9x` | `word-spacing:var(--word-spacing-9x);` |

### word-space-transform

| 名称 | 结果 |
|---|---|
| `word-space-transform:none` | `word-space-transform:none;` |
| `word-space-transform:space` | `word-space-transform:space;` |
| `word-space-transform:ideographic-space` | `word-space-transform:ideographic-space;` |
| `word-space-transform:auto-phrase` | `word-space-transform:auto-phrase;` |
| `word-space-transform:inherit` | `word-space-transform:inherit;` |
| `word-space-transform:initial` | `word-space-transform:initial;` |
| `word-space-transform:revert` | `word-space-transform:revert;` |
| `word-space-transform:revert-layer` | `word-space-transform:revert-layer;` |
| `word-space-transform:unset` | `word-space-transform:unset;` |
| … | Storybook 展示剩余 1 条生成示例 |

### tab-size

| 名称 | 结果 |
|---|---|
| `tab-size:0` | `tab-size:0;` |
| `tab-size:1` | `tab-size:1;` |
| `tab-size:2` | `tab-size:2;` |
| `tab-size:4` | `tab-size:4;` |
| `tab-size:8` | `tab-size:8;` |

### hanging-punctuation

| 名称 | 结果 |
|---|---|
| `hanging-punctuation:none` | `hanging-punctuation:none;` |
| `hanging-punctuation:first` | `hanging-punctuation:first;` |
| `hanging-punctuation:last` | `hanging-punctuation:last;` |
| `hanging-punctuation:force-end` | `hanging-punctuation:force-end;` |
| `hanging-punctuation:allow-end` | `hanging-punctuation:allow-end;` |
| `hanging-punctuation:inherit` | `hanging-punctuation:inherit;` |
| `hanging-punctuation:initial` | `hanging-punctuation:initial;` |
| `hanging-punctuation:revert` | `hanging-punctuation:revert;` |
| `hanging-punctuation:revert-layer` | `hanging-punctuation:revert-layer;` |
| … | Storybook 展示剩余 2 条生成示例 |

### hyphens

| 名称 | 结果 |
|---|---|
| `hyphens:none` | `hyphens:none;` |
| `hyphens:manual` | `hyphens:manual;` |
| `hyphens:auto` | `hyphens:auto;` |

### hyphenate-character

| 名称 | 结果 |
|---|---|
| `hyphenate-character:auto` | `hyphenate-character:auto;` |
| `hyphenate-character:$hy` | `hyphenate-character:var(--hy);` |

### hyphenate-limit-zone

| 名称 | 结果 |
|---|---|
| `hyphenate-limit-zone:0` | `hyphenate-limit-zone:0px;` |
| `hyphenate-limit-zone:2` | `hyphenate-limit-zone:2px;` |
| `hyphenate-limit-zone:25%` | `hyphenate-limit-zone:25%;` |
| `hyphenate-limit-zone:[4em]` | `hyphenate-limit-zone:4em;` |
| `hyphenate-limit-zone:$x` | `hyphenate-limit-zone:var(--x);` |

### hyphenate-limit-chars

| 名称 | 结果 |
|---|---|
| `hyphenate-limit-chars:auto` | `hyphenate-limit-chars:auto;` |
| `hyphenate-limit-chars:2` | `hyphenate-limit-chars:2;` |
| `hyphenate-limit-chars:6` | `hyphenate-limit-chars:6;` |
| `hyphenate-limit-chars:[auto_3_4]` | `hyphenate-limit-chars:auto 3 4;` |
| `hyphenate-limit-chars:$x` | `hyphenate-limit-chars:var(--x);` |

### hyphenate-limit-lines

| 名称 | 结果 |
|---|---|
| `hyphenate-limit-lines:no-limit` | `hyphenate-limit-lines:no-limit;` |
| `hyphenate-limit-lines:1` | `hyphenate-limit-lines:1;` |
| `hyphenate-limit-lines:2` | `hyphenate-limit-lines:2;` |
| `hyphenate-limit-lines:$x` | `hyphenate-limit-lines:var(--x);` |

### hyphenate-limit-last

| 名称 | 结果 |
|---|---|
| `hyphenate-limit-last:none` | `hyphenate-limit-last:none;` |
| `hyphenate-limit-last:always` | `hyphenate-limit-last:always;` |
| `hyphenate-limit-last:column` | `hyphenate-limit-last:column;` |
| `hyphenate-limit-last:page` | `hyphenate-limit-last:page;` |
| `hyphenate-limit-last:spread` | `hyphenate-limit-last:spread;` |
| `hyphenate-limit-last:inherit` | `hyphenate-limit-last:inherit;` |
| `hyphenate-limit-last:initial` | `hyphenate-limit-last:initial;` |
| `hyphenate-limit-last:revert` | `hyphenate-limit-last:revert;` |
| `hyphenate-limit-last:revert-layer` | `hyphenate-limit-last:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### vertical-align

| 名称 | 结果 |
|---|---|
| `vertical-align:baseline` | `vertical-align:baseline;` |
| `vertical-align:sub` | `vertical-align:sub;` |
| `vertical-align:super` | `vertical-align:super;` |
| `vertical-align:text-top` | `vertical-align:text-top;` |
| `vertical-align:text-bottom` | `vertical-align:text-bottom;` |
| `vertical-align:middle` | `vertical-align:middle;` |
| `vertical-align:top` | `vertical-align:top;` |
| `vertical-align:bottom` | `vertical-align:bottom;` |

### line-grid

| 名称 | 结果 |
|---|---|
| `line-grid:match-parent` | `line-grid:match-parent;` |
| `line-grid:create` | `line-grid:create;` |
| `line-grid:inherit` | `line-grid:inherit;` |
| `line-grid:initial` | `line-grid:initial;` |
| `line-grid:revert` | `line-grid:revert;` |
| `line-grid:revert-layer` | `line-grid:revert-layer;` |
| `line-grid:unset` | `line-grid:unset;` |

### line-snap

| 名称 | 结果 |
|---|---|
| `line-snap:none` | `line-snap:none;` |
| `line-snap:baseline` | `line-snap:baseline;` |
| `line-snap:contain` | `line-snap:contain;` |
| `line-snap:inherit` | `line-snap:inherit;` |
| `line-snap:initial` | `line-snap:initial;` |
| `line-snap:revert` | `line-snap:revert;` |
| `line-snap:revert-layer` | `line-snap:revert-layer;` |
| `line-snap:unset` | `line-snap:unset;` |

### line-fit-edge

| 名称 | 结果 |
|---|---|
| `line-fit-edge:leading` | `line-fit-edge:leading;` |
| `line-fit-edge:text` | `line-fit-edge:text;` |
| `line-fit-edge:ideographic` | `line-fit-edge:ideographic;` |
| `line-fit-edge:ideographic-ink` | `line-fit-edge:ideographic-ink;` |
| `line-fit-edge:inherit` | `line-fit-edge:inherit;` |
| `line-fit-edge:initial` | `line-fit-edge:initial;` |
| `line-fit-edge:revert` | `line-fit-edge:revert;` |
| `line-fit-edge:revert-layer` | `line-fit-edge:revert-layer;` |
| `line-fit-edge:unset` | `line-fit-edge:unset;` |
| … | Storybook 展示剩余 1 条生成示例 |

### line-padding

| 名称 | 结果 |
|---|---|
| `line-padding:0` | `line-padding:0px;` |
| `line-padding:2` | `line-padding:2px;` |
| `line-padding:0.5em` | `line-padding:0.5em;` |
| `line-padding:[0.5em]` | `line-padding:0.5em;` |
| `line-padding:$x` | `line-padding:var(--x);` |

### line-height-step

| 名称 | 结果 |
|---|---|
| `line-height-step:0` | `line-height-step:0;` |
| `line-height-step:6` | `line-height-step:1.5rem;` |
| `line-height-step:24px` | `line-height-step:24px;` |
| `line-height-step:[calc(1lh+4px)]` | `line-height-step:calc(1lh + 4px);` |
| `line-height-step:$step` | `line-height-step:var(--step);` |
| `line-height-step:inherit` | `line-height-step:inherit;` |
| `line-height-step:initial` | `line-height-step:initial;` |
| `line-height-step:revert` | `line-height-step:revert;` |
| `line-height-step:revert-layer` | `line-height-step:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### box-snap

| 名称 | 结果 |
|---|---|
| `box-snap:none` | `box-snap:none;` |
| `box-snap:block-start` | `box-snap:block-start;` |
| `box-snap:block-end` | `box-snap:block-end;` |
| `box-snap:center` | `box-snap:center;` |
| `box-snap:first-baseline` | `box-snap:first-baseline;` |
| `box-snap:last-baseline` | `box-snap:last-baseline;` |
| `box-snap:inherit` | `box-snap:inherit;` |
| `box-snap:initial` | `box-snap:initial;` |
| `box-snap:revert` | `box-snap:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### baseline-source

| 名称 | 结果 |
|---|---|
| `baseline-source:auto` | `baseline-source:auto;` |
| `baseline-source:first` | `baseline-source:first;` |
| `baseline-source:last` | `baseline-source:last;` |
| `baseline-source:inherit` | `baseline-source:inherit;` |
| `baseline-source:initial` | `baseline-source:initial;` |
| `baseline-source:revert` | `baseline-source:revert;` |
| `baseline-source:revert-layer` | `baseline-source:revert-layer;` |
| `baseline-source:unset` | `baseline-source:unset;` |

### baseline-shift

| 名称 | 结果 |
|---|---|
| `baseline-shift:sub` | `baseline-shift:sub;` |
| `baseline-shift:super` | `baseline-shift:super;` |
| `baseline-shift:top` | `baseline-shift:top;` |
| `baseline-shift:center` | `baseline-shift:center;` |
| `baseline-shift:bottom` | `baseline-shift:bottom;` |
| `baseline-shift:inherit` | `baseline-shift:inherit;` |
| `baseline-shift:initial` | `baseline-shift:initial;` |
| `baseline-shift:revert` | `baseline-shift:revert;` |
| `baseline-shift:revert-layer` | `baseline-shift:revert-layer;` |
| … | Storybook 展示剩余 4 条生成示例 |

### dominant-baseline

| 名称 | 结果 |
|---|---|
| `dominant-baseline:auto` | `dominant-baseline:auto;` |
| `dominant-baseline:text-bottom` | `dominant-baseline:text-bottom;` |
| `dominant-baseline:alphabetic` | `dominant-baseline:alphabetic;` |
| `dominant-baseline:ideographic` | `dominant-baseline:ideographic;` |
| `dominant-baseline:middle` | `dominant-baseline:middle;` |
| `dominant-baseline:central` | `dominant-baseline:central;` |
| `dominant-baseline:mathematical` | `dominant-baseline:mathematical;` |
| `dominant-baseline:hanging` | `dominant-baseline:hanging;` |
| `dominant-baseline:text-top` | `dominant-baseline:text-top;` |
| … | Storybook 展示剩余 5 条生成示例 |

### alignment-baseline

| 名称 | 结果 |
|---|---|
| `alignment-baseline:baseline` | `alignment-baseline:baseline;` |
| `alignment-baseline:text-bottom` | `alignment-baseline:text-bottom;` |
| `alignment-baseline:alphabetic` | `alignment-baseline:alphabetic;` |
| `alignment-baseline:ideographic` | `alignment-baseline:ideographic;` |
| `alignment-baseline:middle` | `alignment-baseline:middle;` |
| `alignment-baseline:central` | `alignment-baseline:central;` |
| `alignment-baseline:mathematical` | `alignment-baseline:mathematical;` |
| `alignment-baseline:text-top` | `alignment-baseline:text-top;` |
| `alignment-baseline:inherit` | `alignment-baseline:inherit;` |
| … | Storybook 展示剩余 5 条生成示例 |

### block-step

| 名称 | 结果 |
|---|---|
| `block-step:none` | `block-step:none;` |
| `block-step:margin-box` | `block-step:margin-box;` |
| `block-step:padding-box` | `block-step:padding-box;` |
| `block-step:content-box` | `block-step:content-box;` |
| `block-step:auto` | `block-step:auto;` |
| `block-step:center` | `block-step:center;` |
| `block-step:start` | `block-step:start;` |
| `block-step:end` | `block-step:end;` |
| `block-step:up` | `block-step:up;` |
| … | Storybook 展示剩余 11 条生成示例 |

### block-step-size

| 名称 | 结果 |
|---|---|
| `block-step-size:none` | `block-step-size:none;` |
| `block-step-size:inherit` | `block-step-size:inherit;` |
| `block-step-size:initial` | `block-step-size:initial;` |
| `block-step-size:revert` | `block-step-size:revert;` |
| `block-step-size:revert-layer` | `block-step-size:revert-layer;` |
| `block-step-size:unset` | `block-step-size:unset;` |
| `block-step-size:0` | `block-step-size:0;` |
| `block-step-size:6` | `block-step-size:1.5rem;` |
| `block-step-size:24px` | `block-step-size:24px;` |
| … | Storybook 展示剩余 2 条生成示例 |

### block-step-insert

| 名称 | 结果 |
|---|---|
| `block-step-insert:margin-box` | `block-step-insert:margin-box;` |
| `block-step-insert:padding-box` | `block-step-insert:padding-box;` |
| `block-step-insert:content-box` | `block-step-insert:content-box;` |
| `block-step-insert:inherit` | `block-step-insert:inherit;` |
| `block-step-insert:initial` | `block-step-insert:initial;` |
| `block-step-insert:revert` | `block-step-insert:revert;` |
| `block-step-insert:revert-layer` | `block-step-insert:revert-layer;` |
| `block-step-insert:unset` | `block-step-insert:unset;` |

### block-step-align

| 名称 | 结果 |
|---|---|
| `block-step-align:auto` | `block-step-align:auto;` |
| `block-step-align:center` | `block-step-align:center;` |
| `block-step-align:start` | `block-step-align:start;` |
| `block-step-align:end` | `block-step-align:end;` |
| `block-step-align:inherit` | `block-step-align:inherit;` |
| `block-step-align:initial` | `block-step-align:initial;` |
| `block-step-align:revert` | `block-step-align:revert;` |
| `block-step-align:revert-layer` | `block-step-align:revert-layer;` |
| `block-step-align:unset` | `block-step-align:unset;` |

### block-step-round

| 名称 | 结果 |
|---|---|
| `block-step-round:up` | `block-step-round:up;` |
| `block-step-round:down` | `block-step-round:down;` |
| `block-step-round:nearest` | `block-step-round:nearest;` |
| `block-step-round:inherit` | `block-step-round:inherit;` |
| `block-step-round:initial` | `block-step-round:initial;` |
| `block-step-round:revert` | `block-step-round:revert;` |
| `block-step-round:revert-layer` | `block-step-round:revert-layer;` |
| `block-step-round:unset` | `block-step-round:unset;` |

### inline-sizing

| 名称 | 结果 |
|---|---|
| `inline-sizing:normal` | `inline-sizing:normal;` |
| `inline-sizing:stretch` | `inline-sizing:stretch;` |
| `inline-sizing:inherit` | `inline-sizing:inherit;` |
| `inline-sizing:initial` | `inline-sizing:initial;` |
| `inline-sizing:revert` | `inline-sizing:revert;` |
| `inline-sizing:revert-layer` | `inline-sizing:revert-layer;` |
| `inline-sizing:unset` | `inline-sizing:unset;` |

### writing-mode

| 名称 | 结果 |
|---|---|
| `writing-mode:horizontal-tb` | `writing-mode:horizontal-tb;` |
| `writing-mode:vertical-rl` | `writing-mode:vertical-rl;` |
| `writing-mode:vertical-lr` | `writing-mode:vertical-lr;` |
| `writing-mode:sideways-rl` | `writing-mode:sideways-rl;` |
| `writing-mode:sideways-lr` | `writing-mode:sideways-lr;` |
| `writing-mode:normal` | `writing-mode:horizontal-tb;` |

### direction

| 名称 | 结果 |
|---|---|
| `direction:ltr` | `direction:ltr;` |
| `direction:rtl` | `direction:rtl;` |
| `direction:inherit` | `direction:inherit;` |
| `direction:initial` | `direction:initial;` |
| `direction:revert` | `direction:revert;` |
| `direction:revert-layer` | `direction:revert-layer;` |
| `direction:unset` | `direction:unset;` |

### unicode-bidi

| 名称 | 结果 |
|---|---|
| `unicode-bidi:normal` | `unicode-bidi:normal;` |
| `unicode-bidi:embed` | `unicode-bidi:embed;` |
| `unicode-bidi:isolate` | `unicode-bidi:isolate;` |
| `unicode-bidi:bidi-override` | `unicode-bidi:bidi-override;` |
| `unicode-bidi:isolate-override` | `unicode-bidi:isolate-override;` |
| `unicode-bidi:plaintext` | `unicode-bidi:plaintext;` |
| `unicode-bidi:inherit` | `unicode-bidi:inherit;` |
| `unicode-bidi:initial` | `unicode-bidi:initial;` |
| `unicode-bidi:revert` | `unicode-bidi:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### text-orientation

| 名称 | 结果 |
|---|---|
| `text-orientation:mixed` | `text-orientation:mixed;` |
| `text-orientation:upright` | `text-orientation:upright;` |
| `text-orientation:sideways` | `text-orientation:sideways;` |
| `text-orientation:sideways-right` | `text-orientation:sideways-right;` |
| `text-orientation:use-glyph-orientation` | `text-orientation:use-glyph-orientation;` |

### text-combine-upright

| 名称 | 结果 |
|---|---|
| `text-combine-upright:none` | `text-combine-upright:none;` |
| `text-combine-upright:all` | `text-combine-upright:all;` |
| `text-combine-upright:inherit` | `text-combine-upright:inherit;` |
| `text-combine-upright:initial` | `text-combine-upright:initial;` |
| `text-combine-upright:revert` | `text-combine-upright:revert;` |
| `text-combine-upright:revert-layer` | `text-combine-upright:revert-layer;` |
| `text-combine-upright:unset` | `text-combine-upright:unset;` |

### ruby-position

| 名称 | 结果 |
|---|---|
| `ruby-position:alternate` | `ruby-position:alternate;` |
| `ruby-position:over` | `ruby-position:over;` |
| `ruby-position:under` | `ruby-position:under;` |
| `ruby-position:inter-character` | `ruby-position:inter-character;` |
| `ruby-position:inherit` | `ruby-position:inherit;` |
| `ruby-position:initial` | `ruby-position:initial;` |
| `ruby-position:revert` | `ruby-position:revert;` |
| `ruby-position:revert-layer` | `ruby-position:revert-layer;` |
| `ruby-position:unset` | `ruby-position:unset;` |
| … | Storybook 展示剩余 1 条生成示例 |

### ruby-align

| 名称 | 结果 |
|---|---|
| `ruby-align:start` | `ruby-align:start;` |
| `ruby-align:center` | `ruby-align:center;` |
| `ruby-align:space-between` | `ruby-align:space-between;` |
| `ruby-align:space-around` | `ruby-align:space-around;` |
| `ruby-align:inherit` | `ruby-align:inherit;` |
| `ruby-align:initial` | `ruby-align:initial;` |
| `ruby-align:revert` | `ruby-align:revert;` |
| `ruby-align:revert-layer` | `ruby-align:revert-layer;` |
| `ruby-align:unset` | `ruby-align:unset;` |

### ruby-merge

| 名称 | 结果 |
|---|---|
| `ruby-merge:separate` | `ruby-merge:separate;` |
| `ruby-merge:merge` | `ruby-merge:merge;` |
| `ruby-merge:auto` | `ruby-merge:auto;` |
| `ruby-merge:inherit` | `ruby-merge:inherit;` |
| `ruby-merge:initial` | `ruby-merge:initial;` |
| `ruby-merge:revert` | `ruby-merge:revert;` |
| `ruby-merge:revert-layer` | `ruby-merge:revert-layer;` |
| `ruby-merge:unset` | `ruby-merge:unset;` |

### ruby-overhang

| 名称 | 结果 |
|---|---|
| `ruby-overhang:auto` | `ruby-overhang:auto;` |
| `ruby-overhang:none` | `ruby-overhang:none;` |
| `ruby-overhang:inherit` | `ruby-overhang:inherit;` |
| `ruby-overhang:initial` | `ruby-overhang:initial;` |
| `ruby-overhang:revert` | `ruby-overhang:revert;` |
| `ruby-overhang:revert-layer` | `ruby-overhang:revert-layer;` |
| `ruby-overhang:unset` | `ruby-overhang:unset;` |

## decorations

### text-decoration-line

| 名称 | 结果 |
|---|---|
| `decoration-line:underline` | `text-decoration-line:underline;` |
| `decoration-line:overline` | `text-decoration-line:overline;` |
| `decoration-line:strikeline` | `text-decoration-line:line-through;` |
| `decoration-line:blink` | `text-decoration-line:blink;` |
| `decoration-line:none` | `text-decoration-line:none;` |
| `underline` | `text-decoration-line:underline;` |
| `overline` | `text-decoration-line:overline;` |
| `strikeline` | `text-decoration-line:line-through;` |
| `blinkline` | `text-decoration-line:blink;` |
| … | Storybook 展示剩余 1 条生成示例 |

### text-decoration-color

| 名称 | 结果 |
|---|---|
| `decoration-color:gray-100` | `text-decoration-color:var(--color-gray-100);` |
| `decoration-color:gray-150` | `text-decoration-color:var(--color-gray-150);` |
| `decoration-color:gray-200` | `text-decoration-color:var(--color-gray-200);` |
| `decoration-color:gray-300` | `text-decoration-color:var(--color-gray-300);` |
| `decoration-color:gray-400` | `text-decoration-color:var(--color-gray-400);` |
| `decoration-color:gray-500` | `text-decoration-color:var(--color-gray-500);` |
| `decoration-color:gray-600` | `text-decoration-color:var(--color-gray-600);` |
| `decoration-color:gray-700` | `text-decoration-color:var(--color-gray-700);` |
| `decoration-color:gray-800` | `text-decoration-color:var(--color-gray-800);` |
| … | Storybook 展示剩余 367 条生成示例 |

### text-decoration-style

| 名称 | 结果 |
|---|---|
| `decoration-style:solid` | `text-decoration-style:solid;` |
| `decoration-style:double` | `text-decoration-style:double;` |
| `decoration-style:dotted` | `text-decoration-style:dotted;` |
| `decoration-style:dashed` | `text-decoration-style:dashed;` |
| `decoration-style:wavy` | `text-decoration-style:wavy;` |

### text-decoration-thickness

| 名称 | 结果 |
|---|---|
| `decoration-thickness:auto` | `text-decoration-thickness:auto;` |
| `decoration-thickness:from-font` | `text-decoration-thickness:from-font;` |

### text-decoration-inset

| 名称 | 结果 |
|---|---|
| `text-decoration-inset:auto` | `text-decoration-inset:auto;` |
| `text-decoration-inset:0` | `text-decoration-inset:0px;` |
| `text-decoration-inset:1` | `text-decoration-inset:1px;` |
| `text-decoration-inset:2` | `text-decoration-inset:2px;` |
| `text-decoration-inset:[1em_-1em]` | `text-decoration-inset:1em -1em;` |
| `text-decoration-inset:$x` | `text-decoration-inset:var(--x);` |

### text-decoration-skip

| 名称 | 结果 |
|---|---|
| `text-decoration-skip:none` | `text-decoration-skip:none;` |
| `text-decoration-skip:auto` | `text-decoration-skip:auto;` |
| `text-decoration-skip:inherit` | `text-decoration-skip:inherit;` |
| `text-decoration-skip:initial` | `text-decoration-skip:initial;` |
| `text-decoration-skip:revert` | `text-decoration-skip:revert;` |
| `text-decoration-skip:revert-layer` | `text-decoration-skip:revert-layer;` |
| `text-decoration-skip:unset` | `text-decoration-skip:unset;` |

### text-decoration-skip-ink

| 名称 | 结果 |
|---|---|
| `text-decoration-skip-ink:auto` | `text-decoration-skip-ink:auto;` |
| `text-decoration-skip-ink:none` | `text-decoration-skip-ink:none;` |
| `text-decoration-skip-ink:all` | `text-decoration-skip-ink:all;` |
| `text-decoration-skip-ink:inherit` | `text-decoration-skip-ink:inherit;` |
| `text-decoration-skip-ink:initial` | `text-decoration-skip-ink:initial;` |
| `text-decoration-skip-ink:revert` | `text-decoration-skip-ink:revert;` |
| `text-decoration-skip-ink:revert-layer` | `text-decoration-skip-ink:revert-layer;` |
| `text-decoration-skip-ink:unset` | `text-decoration-skip-ink:unset;` |

### text-decoration-skip-box

| 名称 | 结果 |
|---|---|
| `text-decoration-skip-box:none` | `text-decoration-skip-box:none;` |
| `text-decoration-skip-box:all` | `text-decoration-skip-box:all;` |
| `text-decoration-skip-box:inherit` | `text-decoration-skip-box:inherit;` |
| `text-decoration-skip-box:initial` | `text-decoration-skip-box:initial;` |
| `text-decoration-skip-box:revert` | `text-decoration-skip-box:revert;` |
| `text-decoration-skip-box:revert-layer` | `text-decoration-skip-box:revert-layer;` |
| `text-decoration-skip-box:unset` | `text-decoration-skip-box:unset;` |

### text-decoration-skip-inset

| 名称 | 结果 |
|---|---|
| `text-decoration-skip-inset:none` | `text-decoration-skip-inset:none;` |
| `text-decoration-skip-inset:auto` | `text-decoration-skip-inset:auto;` |
| `text-decoration-skip-inset:inherit` | `text-decoration-skip-inset:inherit;` |
| `text-decoration-skip-inset:initial` | `text-decoration-skip-inset:initial;` |
| `text-decoration-skip-inset:revert` | `text-decoration-skip-inset:revert;` |
| `text-decoration-skip-inset:revert-layer` | `text-decoration-skip-inset:revert-layer;` |
| `text-decoration-skip-inset:unset` | `text-decoration-skip-inset:unset;` |

### text-decoration-skip-self

| 名称 | 结果 |
|---|---|
| `text-decoration-skip-self:auto` | `text-decoration-skip-self:auto;` |
| `text-decoration-skip-self:skip-all` | `text-decoration-skip-self:skip-all;` |
| `text-decoration-skip-self:skip-underline` | `text-decoration-skip-self:skip-underline;` |
| `text-decoration-skip-self:skip-overline` | `text-decoration-skip-self:skip-overline;` |
| `text-decoration-skip-self:skip-line-through` | `text-decoration-skip-self:skip-line-through;` |
| `text-decoration-skip-self:no-skip` | `text-decoration-skip-self:no-skip;` |
| `text-decoration-skip-self:inherit` | `text-decoration-skip-self:inherit;` |
| `text-decoration-skip-self:initial` | `text-decoration-skip-self:initial;` |
| `text-decoration-skip-self:revert` | `text-decoration-skip-self:revert;` |
| … | Storybook 展示剩余 3 条生成示例 |

### text-decoration-skip-spaces

| 名称 | 结果 |
|---|---|
| `text-decoration-skip-spaces:none` | `text-decoration-skip-spaces:none;` |
| `text-decoration-skip-spaces:all` | `text-decoration-skip-spaces:all;` |
| `text-decoration-skip-spaces:start` | `text-decoration-skip-spaces:start;` |
| `text-decoration-skip-spaces:end` | `text-decoration-skip-spaces:end;` |
| `text-decoration-skip-spaces:inherit` | `text-decoration-skip-spaces:inherit;` |
| `text-decoration-skip-spaces:initial` | `text-decoration-skip-spaces:initial;` |
| `text-decoration-skip-spaces:revert` | `text-decoration-skip-spaces:revert;` |
| `text-decoration-skip-spaces:revert-layer` | `text-decoration-skip-spaces:revert-layer;` |
| `text-decoration-skip-spaces:unset` | `text-decoration-skip-spaces:unset;` |
| … | Storybook 展示剩余 1 条生成示例 |

### text-underline-offset

| 名称 | 结果 |
|---|---|
| `underline-offset:auto` | `text-underline-offset:auto;` |

### text-underline-position

| 名称 | 结果 |
|---|---|
| `text-underline-position:auto` | `text-underline-position:auto;` |
| `text-underline-position:under` | `text-underline-position:under;` |
| `text-underline-position:left` | `text-underline-position:left;` |
| `text-underline-position:right` | `text-underline-position:right;` |
| `text-underline-position:inherit` | `text-underline-position:inherit;` |
| `text-underline-position:initial` | `text-underline-position:initial;` |
| `text-underline-position:revert` | `text-underline-position:revert;` |
| `text-underline-position:revert-layer` | `text-underline-position:revert-layer;` |
| `text-underline-position:unset` | `text-underline-position:unset;` |
| … | Storybook 展示剩余 1 条生成示例 |

### text-emphasis

| 名称 | 结果 |
|---|---|
| `text-emphasis:none` | `text-emphasis:none;` |
| `text-emphasis:[filled_red]` | `text-emphasis:filled red;` |
| `text-emphasis:[open_dot]` | `text-emphasis:open dot;` |
| `text-emphasis:inherit` | `text-emphasis:inherit;` |

### text-emphasis-style

| 名称 | 结果 |
|---|---|
| `emphasis-style:none` | `text-emphasis-style:none;` |
| `emphasis-style:filled` | `text-emphasis-style:filled;` |
| `emphasis-style:open` | `text-emphasis-style:open;` |
| `emphasis-style:dot` | `text-emphasis-style:dot;` |
| `emphasis-style:circle` | `text-emphasis-style:circle;` |
| `emphasis-style:double-circle` | `text-emphasis-style:double-circle;` |
| `emphasis-style:triangle` | `text-emphasis-style:triangle;` |
| `emphasis-style:sesame` | `text-emphasis-style:sesame;` |
| `emphasis-style:inherit` | `text-emphasis-style:inherit;` |
| … | Storybook 展示剩余 4 条生成示例 |

### text-emphasis-color

| 名称 | 结果 |
|---|---|
| `emphasis-color:gray-100` | `text-emphasis-color:var(--color-gray-100);` |
| `emphasis-color:gray-150` | `text-emphasis-color:var(--color-gray-150);` |
| `emphasis-color:gray-200` | `text-emphasis-color:var(--color-gray-200);` |
| `emphasis-color:gray-300` | `text-emphasis-color:var(--color-gray-300);` |
| `emphasis-color:gray-400` | `text-emphasis-color:var(--color-gray-400);` |
| `emphasis-color:gray-500` | `text-emphasis-color:var(--color-gray-500);` |
| `emphasis-color:gray-600` | `text-emphasis-color:var(--color-gray-600);` |
| `emphasis-color:gray-700` | `text-emphasis-color:var(--color-gray-700);` |
| `emphasis-color:gray-800` | `text-emphasis-color:var(--color-gray-800);` |
| … | Storybook 展示剩余 367 条生成示例 |

### text-emphasis-position

| 名称 | 结果 |
|---|---|
| `emphasis-position:over` | `text-emphasis-position:over;` |
| `emphasis-position:under` | `text-emphasis-position:under;` |
| `emphasis-position:inherit` | `text-emphasis-position:inherit;` |
| `emphasis-position:initial` | `text-emphasis-position:initial;` |
| `emphasis-position:revert` | `text-emphasis-position:revert;` |
| `emphasis-position:revert-layer` | `text-emphasis-position:revert-layer;` |
| `emphasis-position:unset` | `text-emphasis-position:unset;` |

### text-emphasis-skip

| 名称 | 结果 |
|---|---|
| `text-emphasis-skip:spaces` | `text-emphasis-skip:spaces;` |
| `text-emphasis-skip:punctuation` | `text-emphasis-skip:punctuation;` |
| `text-emphasis-skip:symbols` | `text-emphasis-skip:symbols;` |
| `text-emphasis-skip:narrow` | `text-emphasis-skip:narrow;` |
| `text-emphasis-skip:inherit` | `text-emphasis-skip:inherit;` |
| `text-emphasis-skip:initial` | `text-emphasis-skip:initial;` |
| `text-emphasis-skip:revert` | `text-emphasis-skip:revert;` |
| `text-emphasis-skip:revert-layer` | `text-emphasis-skip:revert-layer;` |
| `text-emphasis-skip:unset` | `text-emphasis-skip:unset;` |
| … | Storybook 展示剩余 1 条生成示例 |

### text-stroke

| 名称 | 结果 |
|---|---|
| `text-stroke:0` | `-webkit-text-stroke:0px;` |
| `text-stroke:1` | `-webkit-text-stroke:1px;` |
| `text-stroke:2` | `-webkit-text-stroke:2px;` |
| `text-stroke:[2px_red]` | `-webkit-text-stroke:2px red;` |
| `text-stroke:inherit` | `-webkit-text-stroke:inherit;` |

### text-stroke-width

| 名称 | 结果 |
|---|---|
| `text-stroke-width:px` | `-webkit-text-stroke-width:1px;` |
| `text-stroke-width:0` | `-webkit-text-stroke-width:0px;` |
| `text-stroke-width:1` | `-webkit-text-stroke-width:1px;` |
| `text-stroke-width:2` | `-webkit-text-stroke-width:2px;` |
| `text-stroke-width:3` | `-webkit-text-stroke-width:3px;` |
| `text-stroke-width:4` | `-webkit-text-stroke-width:4px;` |
| `text-stroke-width:5` | `-webkit-text-stroke-width:5px;` |
| `text-stroke-width:6` | `-webkit-text-stroke-width:6px;` |
| `text-stroke-width:7` | `-webkit-text-stroke-width:7px;` |
| … | Storybook 展示剩余 2 条生成示例 |

### text-stroke-color

| 名称 | 结果 |
|---|---|
| `text-stroke-color:gray-100` | `-webkit-text-stroke-color:var(--color-gray-100);` |
| `text-stroke-color:gray-150` | `-webkit-text-stroke-color:var(--color-gray-150);` |
| `text-stroke-color:gray-200` | `-webkit-text-stroke-color:var(--color-gray-200);` |
| `text-stroke-color:gray-300` | `-webkit-text-stroke-color:var(--color-gray-300);` |
| `text-stroke-color:gray-400` | `-webkit-text-stroke-color:var(--color-gray-400);` |
| `text-stroke-color:gray-500` | `-webkit-text-stroke-color:var(--color-gray-500);` |
| `text-stroke-color:gray-600` | `-webkit-text-stroke-color:var(--color-gray-600);` |
| `text-stroke-color:gray-700` | `-webkit-text-stroke-color:var(--color-gray-700);` |
| `text-stroke-color:gray-800` | `-webkit-text-stroke-color:var(--color-gray-800);` |
| … | Storybook 展示剩余 367 条生成示例 |

## contents

### content

| 名称 | 结果 |
|---|---|
| `content:normal` | `content:normal;` |
| `content:none` | `content:none;` |
| `content:open-quote` | `content:open-quote;` |
| `content:close-quote` | `content:close-quote;` |
| `content:no-open-quote` | `content:no-open-quote;` |
| `content:no-close-quote` | `content:no-close-quote;` |

### quotes

| 名称 | 结果 |
|---|---|
| `quotes:none` | `quotes:none;` |
| `quotes:auto` | `quotes:auto;` |
| `quotes:$q` | `quotes:var(--q);` |

### string-set

| 名称 | 结果 |
|---|---|
| `string-set:none` | `string-set:none;` |
| `string-set:[heading_content(text)]` | `string-set:heading content(text);` |
| `string-set:[chapter_'_'counter(chapter)]` | `string-set:chapter ' 'counter(chapter);` |
| `string-set:$strings` | `string-set:var(--strings);` |

### list-style-type

| 名称 | 结果 |
|---|---|
| `list-style-type:none` | `list-style-type:none;` |
| `list-style-type:disc` | `list-style-type:disc;` |
| `list-style-type:circle` | `list-style-type:circle;` |
| `list-style-type:square` | `list-style-type:square;` |
| `list-style-type:decimal` | `list-style-type:decimal;` |
| `list-style-type:decimal-leading-zero` | `list-style-type:decimal-leading-zero;` |
| `list-style-type:lower-roman` | `list-style-type:lower-roman;` |
| `list-style-type:upper-roman` | `list-style-type:upper-roman;` |
| `list-style-type:lower-greek` | `list-style-type:lower-greek;` |
| … | Storybook 展示剩余 8 条生成示例 |

### list-style-position

| 名称 | 结果 |
|---|---|
| `list-style-position:inside` | `list-style-position:inside;` |
| `list-style-position:outside` | `list-style-position:outside;` |

### list-style-image

| 名称 | 结果 |
|---|---|
| `list-style-image:[url(checkmark.png)]` | `list-style-image:url(checkmark.png);` |
| `list-style-image:none` | `list-style-image:none;` |

### marker-side

| 名称 | 结果 |
|---|---|
| `list-marker-side:match-self` | `marker-side:match-self;` |
| `list-marker-side:match-parent` | `marker-side:match-parent;` |
| `list-marker-side:inherit` | `marker-side:inherit;` |
| `list-marker-side:initial` | `marker-side:initial;` |
| `list-marker-side:revert` | `marker-side:revert;` |
| `list-marker-side:revert-layer` | `marker-side:revert-layer;` |
| `list-marker-side:unset` | `marker-side:unset;` |

### counter-increment

| 名称 | 结果 |
|---|---|
| `counter-increment:[section]` | `counter-increment:section;` |
| `counter-increment:[section_2]` | `counter-increment:section 2;` |
| `counter-increment:none` | `counter-increment:none;` |

### counter-reset

| 名称 | 结果 |
|---|---|
| `counter-reset:[section]` | `counter-reset:section;` |
| `counter-reset:[section_0]` | `counter-reset:section 0;` |
| `counter-reset:none` | `counter-reset:none;` |

### counter-set

| 名称 | 结果 |
|---|---|
| `counter-set:[section]` | `counter-set:section;` |
| `counter-set:[section_1]` | `counter-set:section 1;` |
| `counter-set:none` | `counter-set:none;` |

## speech

### speak

| 名称 | 结果 |
|---|---|
| `speak:auto` | `speak:auto;` |
| `speak:never` | `speak:never;` |
| `speak:always` | `speak:always;` |
| `speak:inherit` | `speak:inherit;` |
| `speak:initial` | `speak:initial;` |
| `speak:revert` | `speak:revert;` |
| `speak:revert-layer` | `speak:revert-layer;` |
| `speak:unset` | `speak:unset;` |

### speak-as

| 名称 | 结果 |
|---|---|
| `speak-as:normal` | `speak-as:normal;` |
| `speak-as:spell-out` | `speak-as:spell-out;` |
| `speak-as:digits` | `speak-as:digits;` |
| `speak-as:literal-punctuation` | `speak-as:literal-punctuation;` |
| `speak-as:no-punctuation` | `speak-as:no-punctuation;` |
| `speak-as:inherit` | `speak-as:inherit;` |
| `speak-as:initial` | `speak-as:initial;` |
| `speak-as:revert` | `speak-as:revert;` |
| `speak-as:revert-layer` | `speak-as:revert-layer;` |
| … | Storybook 展示剩余 3 条生成示例 |

### voice-family

| 名称 | 结果 |
|---|---|
| `voice-family:preserve` | `voice-family:preserve;` |
| `voice-family:male` | `voice-family:male;` |
| `voice-family:female` | `voice-family:female;` |
| `voice-family:neutral` | `voice-family:neutral;` |
| `voice-family:inherit` | `voice-family:inherit;` |
| `voice-family:initial` | `voice-family:initial;` |
| `voice-family:revert` | `voice-family:revert;` |
| `voice-family:revert-layer` | `voice-family:revert-layer;` |
| `voice-family:unset` | `voice-family:unset;` |
| … | Storybook 展示剩余 2 条生成示例 |

### voice-rate

| 名称 | 结果 |
|---|---|
| `voice-rate:normal` | `voice-rate:normal;` |
| `voice-rate:x-slow` | `voice-rate:x-slow;` |
| `voice-rate:slow` | `voice-rate:slow;` |
| `voice-rate:medium` | `voice-rate:medium;` |
| `voice-rate:fast` | `voice-rate:fast;` |
| `voice-rate:x-fast` | `voice-rate:x-fast;` |
| `voice-rate:inherit` | `voice-rate:inherit;` |
| `voice-rate:initial` | `voice-rate:initial;` |
| `voice-rate:revert` | `voice-rate:revert;` |
| … | Storybook 展示剩余 5 条生成示例 |

### voice-pitch

| 名称 | 结果 |
|---|---|
| `voice-pitch:x-low` | `voice-pitch:x-low;` |
| `voice-pitch:low` | `voice-pitch:low;` |
| `voice-pitch:medium` | `voice-pitch:medium;` |
| `voice-pitch:high` | `voice-pitch:high;` |
| `voice-pitch:x-high` | `voice-pitch:x-high;` |
| `voice-pitch:inherit` | `voice-pitch:inherit;` |
| `voice-pitch:initial` | `voice-pitch:initial;` |
| `voice-pitch:revert` | `voice-pitch:revert;` |
| `voice-pitch:revert-layer` | `voice-pitch:revert-layer;` |
| … | Storybook 展示剩余 4 条生成示例 |

### voice-range

| 名称 | 结果 |
|---|---|
| `voice-range:x-low` | `voice-range:x-low;` |
| `voice-range:low` | `voice-range:low;` |
| `voice-range:medium` | `voice-range:medium;` |
| `voice-range:high` | `voice-range:high;` |
| `voice-range:x-high` | `voice-range:x-high;` |
| `voice-range:inherit` | `voice-range:inherit;` |
| `voice-range:initial` | `voice-range:initial;` |
| `voice-range:revert` | `voice-range:revert;` |
| `voice-range:revert-layer` | `voice-range:revert-layer;` |
| … | Storybook 展示剩余 4 条生成示例 |

### voice-volume

| 名称 | 结果 |
|---|---|
| `voice-volume:silent` | `voice-volume:silent;` |
| `voice-volume:x-soft` | `voice-volume:x-soft;` |
| `voice-volume:soft` | `voice-volume:soft;` |
| `voice-volume:medium` | `voice-volume:medium;` |
| `voice-volume:loud` | `voice-volume:loud;` |
| `voice-volume:x-loud` | `voice-volume:x-loud;` |
| `voice-volume:inherit` | `voice-volume:inherit;` |
| `voice-volume:initial` | `voice-volume:initial;` |
| `voice-volume:revert` | `voice-volume:revert;` |
| … | Storybook 展示剩余 5 条生成示例 |

### voice-stress

| 名称 | 结果 |
|---|---|
| `voice-stress:normal` | `voice-stress:normal;` |
| `voice-stress:strong` | `voice-stress:strong;` |
| `voice-stress:moderate` | `voice-stress:moderate;` |
| `voice-stress:none` | `voice-stress:none;` |
| `voice-stress:reduced` | `voice-stress:reduced;` |
| `voice-stress:inherit` | `voice-stress:inherit;` |
| `voice-stress:initial` | `voice-stress:initial;` |
| `voice-stress:revert` | `voice-stress:revert;` |
| `voice-stress:revert-layer` | `voice-stress:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### voice-balance

| 名称 | 结果 |
|---|---|
| `voice-balance:left` | `voice-balance:left;` |
| `voice-balance:center` | `voice-balance:center;` |
| `voice-balance:right` | `voice-balance:right;` |
| `voice-balance:leftwards` | `voice-balance:leftwards;` |
| `voice-balance:rightwards` | `voice-balance:rightwards;` |
| `voice-balance:inherit` | `voice-balance:inherit;` |
| `voice-balance:initial` | `voice-balance:initial;` |
| `voice-balance:revert` | `voice-balance:revert;` |
| `voice-balance:revert-layer` | `voice-balance:revert-layer;` |
| … | Storybook 展示剩余 4 条生成示例 |

### voice-duration

| 名称 | 结果 |
|---|---|
| `voice-duration:auto` | `voice-duration:auto;` |
| `voice-duration:inherit` | `voice-duration:inherit;` |
| `voice-duration:initial` | `voice-duration:initial;` |
| `voice-duration:revert` | `voice-duration:revert;` |
| `voice-duration:revert-layer` | `voice-duration:revert-layer;` |
| `voice-duration:unset` | `voice-duration:unset;` |
| `voice-duration:500` | `voice-duration:500ms;` |
| `voice-duration:1.25s` | `voice-duration:1.25s;` |

### pause

| 名称 | 结果 |
|---|---|
| `pause:none` | `pause:none;` |
| `pause:x-weak` | `pause:x-weak;` |
| `pause:weak` | `pause:weak;` |
| `pause:medium` | `pause:medium;` |
| `pause:strong` | `pause:strong;` |
| `pause:x-strong` | `pause:x-strong;` |
| `pause:inherit` | `pause:inherit;` |
| `pause:initial` | `pause:initial;` |
| `pause:revert` | `pause:revert;` |
| … | Storybook 展示剩余 4 条生成示例 |

### pause-before

| 名称 | 结果 |
|---|---|
| `pause-before:none` | `pause-before:none;` |
| `pause-before:x-weak` | `pause-before:x-weak;` |
| `pause-before:weak` | `pause-before:weak;` |
| `pause-before:medium` | `pause-before:medium;` |
| `pause-before:strong` | `pause-before:strong;` |
| `pause-before:x-strong` | `pause-before:x-strong;` |
| `pause-before:inherit` | `pause-before:inherit;` |
| `pause-before:initial` | `pause-before:initial;` |
| `pause-before:revert` | `pause-before:revert;` |
| … | Storybook 展示剩余 4 条生成示例 |

### pause-after

| 名称 | 结果 |
|---|---|
| `pause-after:none` | `pause-after:none;` |
| `pause-after:x-weak` | `pause-after:x-weak;` |
| `pause-after:weak` | `pause-after:weak;` |
| `pause-after:medium` | `pause-after:medium;` |
| `pause-after:strong` | `pause-after:strong;` |
| `pause-after:x-strong` | `pause-after:x-strong;` |
| `pause-after:inherit` | `pause-after:inherit;` |
| `pause-after:initial` | `pause-after:initial;` |
| `pause-after:revert` | `pause-after:revert;` |
| … | Storybook 展示剩余 4 条生成示例 |

### rest

| 名称 | 结果 |
|---|---|
| `rest:none` | `rest:none;` |
| `rest:x-weak` | `rest:x-weak;` |
| `rest:weak` | `rest:weak;` |
| `rest:medium` | `rest:medium;` |
| `rest:strong` | `rest:strong;` |
| `rest:x-strong` | `rest:x-strong;` |
| `rest:inherit` | `rest:inherit;` |
| `rest:initial` | `rest:initial;` |
| `rest:revert` | `rest:revert;` |
| … | Storybook 展示剩余 4 条生成示例 |

### rest-before

| 名称 | 结果 |
|---|---|
| `rest-before:none` | `rest-before:none;` |
| `rest-before:x-weak` | `rest-before:x-weak;` |
| `rest-before:weak` | `rest-before:weak;` |
| `rest-before:medium` | `rest-before:medium;` |
| `rest-before:strong` | `rest-before:strong;` |
| `rest-before:x-strong` | `rest-before:x-strong;` |
| `rest-before:inherit` | `rest-before:inherit;` |
| `rest-before:initial` | `rest-before:initial;` |
| `rest-before:revert` | `rest-before:revert;` |
| … | Storybook 展示剩余 4 条生成示例 |

### rest-after

| 名称 | 结果 |
|---|---|
| `rest-after:none` | `rest-after:none;` |
| `rest-after:x-weak` | `rest-after:x-weak;` |
| `rest-after:weak` | `rest-after:weak;` |
| `rest-after:medium` | `rest-after:medium;` |
| `rest-after:strong` | `rest-after:strong;` |
| `rest-after:x-strong` | `rest-after:x-strong;` |
| `rest-after:inherit` | `rest-after:inherit;` |
| `rest-after:initial` | `rest-after:initial;` |
| `rest-after:revert` | `rest-after:revert;` |
| … | Storybook 展示剩余 4 条生成示例 |

### cue

| 名称 | 结果 |
|---|---|
| `cue:none` | `cue:none;` |
| `cue:inherit` | `cue:inherit;` |
| `cue:initial` | `cue:initial;` |
| `cue:revert` | `cue:revert;` |
| `cue:revert-layer` | `cue:revert-layer;` |
| `cue:unset` | `cue:unset;` |
| `cue:[url(#chime)]` | `cue:url(#chime);` |
| `cue:[url(#chime)_none]` | `cue:url(#chime) none;` |

### cue-before

| 名称 | 结果 |
|---|---|
| `cue-before:none` | `cue-before:none;` |
| `cue-before:inherit` | `cue-before:inherit;` |
| `cue-before:initial` | `cue-before:initial;` |
| `cue-before:revert` | `cue-before:revert;` |
| `cue-before:revert-layer` | `cue-before:revert-layer;` |
| `cue-before:unset` | `cue-before:unset;` |
| `cue-before:url(#chime)` | `cue-before:url(#chime);` |
| `cue-before:[url(#chime)_-3dB]` | `cue-before:url(#chime) -3dB;` |

### cue-after

| 名称 | 结果 |
|---|---|
| `cue-after:none` | `cue-after:none;` |
| `cue-after:inherit` | `cue-after:inherit;` |
| `cue-after:initial` | `cue-after:initial;` |
| `cue-after:revert` | `cue-after:revert;` |
| `cue-after:revert-layer` | `cue-after:revert-layer;` |
| `cue-after:unset` | `cue-after:unset;` |
| `cue-after:url(#chime)` | `cue-after:url(#chime);` |
| `cue-after:[url(#chime)_+3dB]` | `cue-after:url(#chime) +3dB;` |

## gradients

### bg-linear

| 名称 | 结果 |
|---|---|
| `bg-linear` | `background-image:linear-gradient(var(--T-bg-gradient-stops));` |
| `bg-linear:45` | `--T-bg-gradient-position:45deg;background-image:linear-gradient(var(--T-bg-gradient-stops));` |
| `bg-linear:90` | `--T-bg-gradient-position:90deg;background-image:linear-gradient(var(--T-bg-gradient-stops));` |
| `bg-linear:135` | `--T-bg-gradient-position:135deg;background-image:linear-gradient(var(--T-bg-gradient-stops));` |
| `bg-linear:180` | `--T-bg-gradient-position:180deg;background-image:linear-gradient(var(--T-bg-gradient-stops));` |
| `bg-linear:[0.5turn]` | `--T-bg-gradient-position:0.5turn;background-image:linear-gradient(var(--T-bg-gradient-stops));` |
| `bg-linear:oklch` | `--T-bg-gradient-interp:in oklch;background-image:linear-gradient(var(--T-bg-gradient-stops));` |
| `bg-linear:longer` | `--T-bg-gradient-interp:in oklch longer hue;background-image:linear-gradient(var(--T-bg-gradient-stops));` |
| `bg-linear-to:top` | `--T-bg-gradient-position:to top;background-image:linear-gradient(var(--T-bg-gradient-stops));` |
| … | Storybook 展示剩余 5 条生成示例 |

### bg-radial

| 名称 | 结果 |
|---|---|
| `bg-radial` | `background-image:radial-gradient(var(--T-bg-gradient-stops));` |
| `bg-radial:circle` | `--T-bg-gradient-shape:circle;background-image:radial-gradient(var(--T-bg-gradient-stops));` |
| `bg-radial:ellipse` | `--T-bg-gradient-shape:ellipse;background-image:radial-gradient(var(--T-bg-gradient-stops));` |
| `bg-radial:closest-side` | `--T-bg-gradient-size:closest-side;background-image:radial-gradient(var(--T-bg-gradient-stops));` |
| `bg-radial:closest-corner` | `--T-bg-gradient-size:closest-corner;background-image:radial-gradient(var(--T-bg-gradient-stops));` |
| `bg-radial:farthest-side` | `--T-bg-gradient-size:farthest-side;background-image:radial-gradient(var(--T-bg-gradient-stops));` |
| `bg-radial:farthest-corner` | `--T-bg-gradient-size:farthest-corner;background-image:radial-gradient(var(--T-bg-gradient-stops));` |
| `bg-radial-at:top` | `--T-bg-gradient-at:at top;background-image:radial-gradient(var(--T-bg-gradient-stops));` |
| `bg-radial-at:bottom` | `--T-bg-gradient-at:at bottom;background-image:radial-gradient(var(--T-bg-gradient-stops));` |
| … | Storybook 展示剩余 7 条生成示例 |

### bg-conic

| 名称 | 结果 |
|---|---|
| `bg-conic` | `background-image:conic-gradient(var(--T-bg-gradient-stops));` |
| `bg-conic:45` | `--T-bg-gradient-position:from 45deg;background-image:conic-gradient(var(--T-bg-gradient-stops));` |
| `bg-conic:90` | `--T-bg-gradient-position:from 90deg;background-image:conic-gradient(var(--T-bg-gradient-stops));` |
| `bg-conic:135` | `--T-bg-gradient-position:from 135deg;background-image:conic-gradient(var(--T-bg-gradient-stops));` |
| `bg-conic:180` | `--T-bg-gradient-position:from 180deg;background-image:conic-gradient(var(--T-bg-gradient-stops));` |
| `bg-conic:[0.5turn]` | `--T-bg-gradient-position:0.5turn;background-image:conic-gradient(var(--T-bg-gradient-stops));` |
| `bg-conic-at:top` | `--T-bg-gradient-at:at top;background-image:conic-gradient(var(--T-bg-gradient-stops));` |
| `bg-conic-at:bottom` | `--T-bg-gradient-at:at bottom;background-image:conic-gradient(var(--T-bg-gradient-stops));` |
| `bg-conic-at:left` | `--T-bg-gradient-at:at left;background-image:conic-gradient(var(--T-bg-gradient-stops));` |
| … | Storybook 展示剩余 6 条生成示例 |

### bg-from

| 名称 | 结果 |
|---|---|
| `bg-from:gray-100` | `--T-bg-gradient-from:var(--color-gray-100);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops, var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position));` |
| `bg-from:gray-150` | `--T-bg-gradient-from:var(--color-gray-150);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops, var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position));` |
| `bg-from:gray-200` | `--T-bg-gradient-from:var(--color-gray-200);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops, var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position));` |
| `bg-from:gray-300` | `--T-bg-gradient-from:var(--color-gray-300);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops, var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position));` |
| `bg-from:gray-400` | `--T-bg-gradient-from:var(--color-gray-400);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops, var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position));` |
| `bg-from:gray-500` | `--T-bg-gradient-from:var(--color-gray-500);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops, var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position));` |
| `bg-from:gray-600` | `--T-bg-gradient-from:var(--color-gray-600);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops, var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position));` |
| `bg-from:gray-700` | `--T-bg-gradient-from:var(--color-gray-700);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops, var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position));` |
| `bg-from:gray-800` | `--T-bg-gradient-from:var(--color-gray-800);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops, var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position));` |
| … | Storybook 展示剩余 370 条生成示例 |

### bg-via

| 名称 | 结果 |
|---|---|
| `bg-via:gray-100` | `--T-bg-gradient-via:var(--color-gray-100);--T-bg-gradient-via-stops:var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-via) var(--T-bg-gradient-via-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops);` |
| `bg-via:gray-150` | `--T-bg-gradient-via:var(--color-gray-150);--T-bg-gradient-via-stops:var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-via) var(--T-bg-gradient-via-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops);` |
| `bg-via:gray-200` | `--T-bg-gradient-via:var(--color-gray-200);--T-bg-gradient-via-stops:var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-via) var(--T-bg-gradient-via-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops);` |
| `bg-via:gray-300` | `--T-bg-gradient-via:var(--color-gray-300);--T-bg-gradient-via-stops:var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-via) var(--T-bg-gradient-via-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops);` |
| `bg-via:gray-400` | `--T-bg-gradient-via:var(--color-gray-400);--T-bg-gradient-via-stops:var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-via) var(--T-bg-gradient-via-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops);` |
| `bg-via:gray-500` | `--T-bg-gradient-via:var(--color-gray-500);--T-bg-gradient-via-stops:var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-via) var(--T-bg-gradient-via-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops);` |
| `bg-via:gray-600` | `--T-bg-gradient-via:var(--color-gray-600);--T-bg-gradient-via-stops:var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-via) var(--T-bg-gradient-via-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops);` |
| `bg-via:gray-700` | `--T-bg-gradient-via:var(--color-gray-700);--T-bg-gradient-via-stops:var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-via) var(--T-bg-gradient-via-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops);` |
| `bg-via:gray-800` | `--T-bg-gradient-via:var(--color-gray-800);--T-bg-gradient-via-stops:var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-via) var(--T-bg-gradient-via-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops);` |
| … | Storybook 展示剩余 370 条生成示例 |

### bg-to

| 名称 | 结果 |
|---|---|
| `bg-to:gray-100` | `--T-bg-gradient-to:var(--color-gray-100);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops, var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position));` |
| `bg-to:gray-150` | `--T-bg-gradient-to:var(--color-gray-150);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops, var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position));` |
| `bg-to:gray-200` | `--T-bg-gradient-to:var(--color-gray-200);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops, var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position));` |
| `bg-to:gray-300` | `--T-bg-gradient-to:var(--color-gray-300);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops, var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position));` |
| `bg-to:gray-400` | `--T-bg-gradient-to:var(--color-gray-400);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops, var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position));` |
| `bg-to:gray-500` | `--T-bg-gradient-to:var(--color-gray-500);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops, var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position));` |
| `bg-to:gray-600` | `--T-bg-gradient-to:var(--color-gray-600);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops, var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position));` |
| `bg-to:gray-700` | `--T-bg-gradient-to:var(--color-gray-700);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops, var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position));` |
| `bg-to:gray-800` | `--T-bg-gradient-to:var(--color-gray-800);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops, var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position));` |
| … | Storybook 展示剩余 370 条生成示例 |

### border-linear

| 名称 | 结果 |
|---|---|
| `border-linear` | `border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-linear:45` | `--T-border-gradient-position:45deg;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-linear:90` | `--T-border-gradient-position:90deg;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-linear:135` | `--T-border-gradient-position:135deg;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-linear:180` | `--T-border-gradient-position:180deg;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-linear:[0.5turn]` | `--T-border-gradient-position:0.5turn;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-linear:oklch` | `--T-border-gradient-interp:in oklch;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-linear:longer` | `--T-border-gradient-interp:in oklch longer hue;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-linear-to:top` | `--T-border-gradient-position:to top;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| … | Storybook 展示剩余 5 条生成示例 |

### border-radial

| 名称 | 结果 |
|---|---|
| `border-radial` | `border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-radial:circle` | `--T-border-gradient-shape:circle;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-radial:ellipse` | `--T-border-gradient-shape:ellipse;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-radial:closest-side` | `--T-border-gradient-size:closest-side;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-radial:closest-corner` | `--T-border-gradient-size:closest-corner;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-radial:farthest-side` | `--T-border-gradient-size:farthest-side;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-radial:farthest-corner` | `--T-border-gradient-size:farthest-corner;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-radial-at:top` | `--T-border-gradient-at:at top;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-radial-at:bottom` | `--T-border-gradient-at:at bottom;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| … | Storybook 展示剩余 7 条生成示例 |

### border-conic

| 名称 | 结果 |
|---|---|
| `border-conic` | `border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-conic:45` | `--T-border-gradient-position:from 45deg;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-conic:90` | `--T-border-gradient-position:from 90deg;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-conic:135` | `--T-border-gradient-position:from 135deg;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-conic:180` | `--T-border-gradient-position:from 180deg;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-conic:[0.5turn]` | `--T-border-gradient-position:0.5turn;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-conic-at:top` | `--T-border-gradient-at:at top;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-conic-at:bottom` | `--T-border-gradient-at:at bottom;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-conic-at:left` | `--T-border-gradient-at:at left;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| … | Storybook 展示剩余 6 条生成示例 |

### border-from

| 名称 | 结果 |
|---|---|
| `border-from:gray-100` | `--T-border-gradient-from:var(--color-gray-100);--T-border-gradient-stops:var(--T-border-gradient-via-stops, var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position));` |
| `border-from:gray-150` | `--T-border-gradient-from:var(--color-gray-150);--T-border-gradient-stops:var(--T-border-gradient-via-stops, var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position));` |
| `border-from:gray-200` | `--T-border-gradient-from:var(--color-gray-200);--T-border-gradient-stops:var(--T-border-gradient-via-stops, var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position));` |
| `border-from:gray-300` | `--T-border-gradient-from:var(--color-gray-300);--T-border-gradient-stops:var(--T-border-gradient-via-stops, var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position));` |
| `border-from:gray-400` | `--T-border-gradient-from:var(--color-gray-400);--T-border-gradient-stops:var(--T-border-gradient-via-stops, var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position));` |
| `border-from:gray-500` | `--T-border-gradient-from:var(--color-gray-500);--T-border-gradient-stops:var(--T-border-gradient-via-stops, var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position));` |
| `border-from:gray-600` | `--T-border-gradient-from:var(--color-gray-600);--T-border-gradient-stops:var(--T-border-gradient-via-stops, var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position));` |
| `border-from:gray-700` | `--T-border-gradient-from:var(--color-gray-700);--T-border-gradient-stops:var(--T-border-gradient-via-stops, var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position));` |
| `border-from:gray-800` | `--T-border-gradient-from:var(--color-gray-800);--T-border-gradient-stops:var(--T-border-gradient-via-stops, var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position));` |
| … | Storybook 展示剩余 370 条生成示例 |

### border-via

| 名称 | 结果 |
|---|---|
| `border-via:gray-100` | `--T-border-gradient-via:var(--color-gray-100);--T-border-gradient-via-stops:var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-via) var(--T-border-gradient-via-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position);--T-border-gradient-stops:var(--T-border-gradient-via-stops);` |
| `border-via:gray-150` | `--T-border-gradient-via:var(--color-gray-150);--T-border-gradient-via-stops:var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-via) var(--T-border-gradient-via-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position);--T-border-gradient-stops:var(--T-border-gradient-via-stops);` |
| `border-via:gray-200` | `--T-border-gradient-via:var(--color-gray-200);--T-border-gradient-via-stops:var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-via) var(--T-border-gradient-via-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position);--T-border-gradient-stops:var(--T-border-gradient-via-stops);` |
| `border-via:gray-300` | `--T-border-gradient-via:var(--color-gray-300);--T-border-gradient-via-stops:var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-via) var(--T-border-gradient-via-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position);--T-border-gradient-stops:var(--T-border-gradient-via-stops);` |
| `border-via:gray-400` | `--T-border-gradient-via:var(--color-gray-400);--T-border-gradient-via-stops:var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-via) var(--T-border-gradient-via-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position);--T-border-gradient-stops:var(--T-border-gradient-via-stops);` |
| `border-via:gray-500` | `--T-border-gradient-via:var(--color-gray-500);--T-border-gradient-via-stops:var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-via) var(--T-border-gradient-via-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position);--T-border-gradient-stops:var(--T-border-gradient-via-stops);` |
| `border-via:gray-600` | `--T-border-gradient-via:var(--color-gray-600);--T-border-gradient-via-stops:var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-via) var(--T-border-gradient-via-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position);--T-border-gradient-stops:var(--T-border-gradient-via-stops);` |
| `border-via:gray-700` | `--T-border-gradient-via:var(--color-gray-700);--T-border-gradient-via-stops:var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-via) var(--T-border-gradient-via-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position);--T-border-gradient-stops:var(--T-border-gradient-via-stops);` |
| `border-via:gray-800` | `--T-border-gradient-via:var(--color-gray-800);--T-border-gradient-via-stops:var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-via) var(--T-border-gradient-via-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position);--T-border-gradient-stops:var(--T-border-gradient-via-stops);` |
| … | Storybook 展示剩余 370 条生成示例 |

### border-to

| 名称 | 结果 |
|---|---|
| `border-to:gray-100` | `--T-border-gradient-to:var(--color-gray-100);--T-border-gradient-stops:var(--T-border-gradient-via-stops, var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position));` |
| `border-to:gray-150` | `--T-border-gradient-to:var(--color-gray-150);--T-border-gradient-stops:var(--T-border-gradient-via-stops, var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position));` |
| `border-to:gray-200` | `--T-border-gradient-to:var(--color-gray-200);--T-border-gradient-stops:var(--T-border-gradient-via-stops, var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position));` |
| `border-to:gray-300` | `--T-border-gradient-to:var(--color-gray-300);--T-border-gradient-stops:var(--T-border-gradient-via-stops, var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position));` |
| `border-to:gray-400` | `--T-border-gradient-to:var(--color-gray-400);--T-border-gradient-stops:var(--T-border-gradient-via-stops, var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position));` |
| `border-to:gray-500` | `--T-border-gradient-to:var(--color-gray-500);--T-border-gradient-stops:var(--T-border-gradient-via-stops, var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position));` |
| `border-to:gray-600` | `--T-border-gradient-to:var(--color-gray-600);--T-border-gradient-stops:var(--T-border-gradient-via-stops, var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position));` |
| `border-to:gray-700` | `--T-border-gradient-to:var(--color-gray-700);--T-border-gradient-stops:var(--T-border-gradient-via-stops, var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position));` |
| `border-to:gray-800` | `--T-border-gradient-to:var(--color-gray-800);--T-border-gradient-stops:var(--T-border-gradient-via-stops, var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position));` |
| … | Storybook 展示剩余 370 条生成示例 |

## backgrounds

### background-color

| 名称 | 结果 |
|---|---|
| `bg-color:gray-100` | `background-color:var(--color-gray-100);` |
| `bg-color:gray-150` | `background-color:var(--color-gray-150);` |
| `bg-color:gray-200` | `background-color:var(--color-gray-200);` |
| `bg-color:gray-300` | `background-color:var(--color-gray-300);` |
| `bg-color:gray-400` | `background-color:var(--color-gray-400);` |
| `bg-color:gray-500` | `background-color:var(--color-gray-500);` |
| `bg-color:gray-600` | `background-color:var(--color-gray-600);` |
| `bg-color:gray-700` | `background-color:var(--color-gray-700);` |
| `bg-color:gray-800` | `background-color:var(--color-gray-800);` |
| … | Storybook 展示剩余 367 条生成示例 |

### background-image

| 名称 | 结果 |
|---|---|
| `bg-image:none` | `background-image:none;` |

### background-position

| 名称 | 结果 |
|---|---|
| `bg-position:top` | `background-position:top;` |
| `bg-position:bottom` | `background-position:bottom;` |
| `bg-position:left` | `background-position:left;` |
| `bg-position:right` | `background-position:right;` |
| `bg-position:center` | `background-position:center;` |
| `bg-position:top-left` | `background-position:top left;` |
| `bg-position:top-right` | `background-position:top right;` |
| `bg-position:bottom-left` | `background-position:bottom left;` |
| `bg-position:bottom-right` | `background-position:bottom right;` |
| … | Storybook 展示剩余 5 条生成示例 |

### background-position-x

| 名称 | 结果 |
|---|---|
| `bg-position-x:left` | `background-position-x:left;` |
| `bg-position-x:center` | `background-position-x:center;` |
| `bg-position-x:right` | `background-position-x:right;` |
| `bg-position-x:inherit` | `background-position-x:inherit;` |
| `bg-position-x:initial` | `background-position-x:initial;` |
| `bg-position-x:revert` | `background-position-x:revert;` |
| `bg-position-x:revert-layer` | `background-position-x:revert-layer;` |
| `bg-position-x:unset` | `background-position-x:unset;` |
| `bg-position-x:[left_2rem]` | `background-position-x:left 2rem;` |

### background-position-y

| 名称 | 结果 |
|---|---|
| `bg-position-y:top` | `background-position-y:top;` |
| `bg-position-y:center` | `background-position-y:center;` |
| `bg-position-y:bottom` | `background-position-y:bottom;` |
| `bg-position-y:inherit` | `background-position-y:inherit;` |
| `bg-position-y:initial` | `background-position-y:initial;` |
| `bg-position-y:revert` | `background-position-y:revert;` |
| `bg-position-y:revert-layer` | `background-position-y:revert-layer;` |
| `bg-position-y:unset` | `background-position-y:unset;` |
| `bg-position-y:[top_10%]` | `background-position-y:top 10%;` |

### background-position-inline

| 名称 | 结果 |
|---|---|
| `bg-position-a:start` | `background-position-inline:start;` |
| `bg-position-a:end` | `background-position-inline:end;` |
| `bg-position-a:center` | `background-position-inline:center;` |
| `bg-position-a:inherit` | `background-position-inline:inherit;` |
| `bg-position-a:initial` | `background-position-inline:initial;` |
| `bg-position-a:revert` | `background-position-inline:revert;` |
| `bg-position-a:revert-layer` | `background-position-inline:revert-layer;` |
| `bg-position-a:unset` | `background-position-inline:unset;` |
| `bg-position-a:[start_2rem]` | `background-position-inline:start 2rem;` |

### background-position-block

| 名称 | 结果 |
|---|---|
| `bg-position-c:start` | `background-position-block:start;` |
| `bg-position-c:end` | `background-position-block:end;` |
| `bg-position-c:center` | `background-position-block:center;` |
| `bg-position-c:inherit` | `background-position-block:inherit;` |
| `bg-position-c:initial` | `background-position-block:initial;` |
| `bg-position-c:revert` | `background-position-block:revert;` |
| `bg-position-c:revert-layer` | `background-position-block:revert-layer;` |
| `bg-position-c:unset` | `background-position-block:unset;` |
| `bg-position-c:[end_10%]` | `background-position-block:end 10%;` |

### background-size

| 名称 | 结果 |
|---|---|
| `bg-size:auto` | `background-size:auto;` |
| `bg-size:cover` | `background-size:cover;` |
| `bg-size:contain` | `background-size:contain;` |
| `bg-size:full` | `background-size:100%;` |

### background-repeat

| 名称 | 结果 |
|---|---|
| `bg-repeat:repeat` | `background-repeat:repeat;` |
| `bg-repeat:repeat-x` | `background-repeat:repeat-x;` |
| `bg-repeat:repeat-y` | `background-repeat:repeat-y;` |
| `bg-repeat:no-repeat` | `background-repeat:no-repeat;` |
| `bg-repeat:space` | `background-repeat:space;` |
| `bg-repeat:round` | `background-repeat:round;` |
| `bg-repeat:both` | `background-repeat:repeat;` |
| `bg-repeat:x` | `background-repeat:repeat-x;` |
| `bg-repeat:y` | `background-repeat:repeat-y;` |
| … | Storybook 展示剩余 1 条生成示例 |

### background-attachment

| 名称 | 结果 |
|---|---|
| `bg-attachment:fixed` | `background-attachment:fixed;` |
| `bg-attachment:local` | `background-attachment:local;` |
| `bg-attachment:scroll` | `background-attachment:scroll;` |

### background-origin

| 名称 | 结果 |
|---|---|
| `bg-origin:border-box` | `background-origin:border-box;` |
| `bg-origin:padding-box` | `background-origin:padding-box;` |
| `bg-origin:content-box` | `background-origin:content-box;` |
| `bg-origin:border` | `background-origin:border-box;` |
| `bg-origin:padding` | `background-origin:padding-box;` |
| `bg-origin:content` | `background-origin:content-box;` |

### background-clip

| 名称 | 结果 |
|---|---|
| `bg-clip:border-box` | `background-clip:border-box;` |
| `bg-clip:padding-box` | `background-clip:padding-box;` |
| `bg-clip:content-box` | `background-clip:content-box;` |
| `bg-clip:text` | `background-clip:text;` |
| `bg-clip:border` | `background-clip:border-box;` |
| `bg-clip:padding` | `background-clip:padding-box;` |
| `bg-clip:content` | `background-clip:content-box;` |

## borders

### border

| 名称 | 结果 |
|---|---|
| `border` | `border:1px solid var(--color-border, #D9D9D9);` |
| `border-x` | `border-left:1px solid var(--color-border, #D9D9D9);border-right:1px solid var(--color-border, #D9D9D9);` |
| `border-y` | `border-top:1px solid var(--color-border, #D9D9D9);border-bottom:1px solid var(--color-border, #D9D9D9);` |
| `border-a` | `border-inline:1px solid var(--color-border, #D9D9D9);` |
| `border-c` | `border-block:1px solid var(--color-border, #D9D9D9);` |
| `border-t` | `border-top:1px solid var(--color-border, #D9D9D9);` |
| `border-r` | `border-right:1px solid var(--color-border, #D9D9D9);` |
| `border-b` | `border-bottom:1px solid var(--color-border, #D9D9D9);` |
| `border-l` | `border-left:1px solid var(--color-border, #D9D9D9);` |
| … | Storybook 展示剩余 4 条生成示例 |

### border-width

| 名称 | 结果 |
|---|---|
| `border-width:px` | `border-width:1px;` |
| `border-width:0` | `border-width:0px;` |
| `border-width:1` | `border-width:1px;` |
| `border-width:2` | `border-width:2px;` |
| `border-width:3` | `border-width:3px;` |
| `border-width:4` | `border-width:4px;` |
| `border-width:5` | `border-width:5px;` |
| `border-width:6` | `border-width:6px;` |
| `border-width:7` | `border-width:7px;` |
| … | Storybook 展示剩余 134 条生成示例 |

### border-style

| 名称 | 结果 |
|---|---|
| `border-style:solid` | `border-style:solid;` |
| `border-style:dashed` | `border-style:dashed;` |
| `border-style:dotted` | `border-style:dotted;` |
| `border-style:double` | `border-style:double;` |
| `border-style:groove` | `border-style:groove;` |
| `border-style:ridge` | `border-style:ridge;` |
| `border-style:inset` | `border-style:inset;` |
| `border-style:outset` | `border-style:outset;` |
| `border-style:hidden` | `border-style:hidden;` |
| … | Storybook 展示剩余 186 条生成示例 |

### border-color

| 名称 | 结果 |
|---|---|
| `border-color:gray-100` | `border-color:var(--color-gray-100);` |
| `border-color:gray-150` | `border-color:var(--color-gray-150);` |
| `border-color:gray-200` | `border-color:var(--color-gray-200);` |
| `border-color:gray-300` | `border-color:var(--color-gray-300);` |
| `border-color:gray-400` | `border-color:var(--color-gray-400);` |
| `border-color:gray-500` | `border-color:var(--color-gray-500);` |
| `border-color:gray-600` | `border-color:var(--color-gray-600);` |
| `border-color:gray-700` | `border-color:var(--color-gray-700);` |
| `border-color:gray-800` | `border-color:var(--color-gray-800);` |
| … | Storybook 展示剩余 4879 条生成示例 |

### border-shape

| 名称 | 结果 |
|---|---|
| `border-shape:none` | `border-shape:none;` |
| `border-shape:inherit` | `border-shape:inherit;` |
| `border-shape:initial` | `border-shape:initial;` |
| `border-shape:revert` | `border-shape:revert;` |
| `border-shape:revert-layer` | `border-shape:revert-layer;` |
| `border-shape:unset` | `border-shape:unset;` |
| `border-shape:[circle(50%)]` | `border-shape:circle(50%);` |
| `border-shape:[circle(50%)_padding-box,_inset(10%)_content-box]` | `border-shape:circle(50%) padding-box, inset(10%) content-box;` |
| `border-shape:$borderShape` | `border-shape:var(--borderShape);` |

### border-image

| 名称 | 结果 |
|---|---|
| `border-image:[url(star.png)_30_round]` | `border-image:url(star.png) 30 round;` |
| `border-image:[linear-gradient(red,blue)_1]` | `border-image:linear-gradient(red,blue) 1;` |
| `border-image:inherit` | `border-image:inherit;` |

### border-image-source

| 名称 | 结果 |
|---|---|
| `border-image-source:none` | `border-image-source:none;` |
| `border-image-source:[url(star.png)]` | `border-image-source:url(star.png);` |
| `border-image-source:[linear-gradient(red,blue)]` | `border-image-source:linear-gradient(red,blue);` |
| `border-image-source:inherit` | `border-image-source:inherit;` |

### border-image-slice

| 名称 | 结果 |
|---|---|
| `border-image-slice:0` | `border-image-slice:0;` |
| `border-image-slice:1` | `border-image-slice:1;` |
| `border-image-slice:2` | `border-image-slice:2;` |
| `border-image-slice:3` | `border-image-slice:3;` |
| `border-image-slice:4` | `border-image-slice:4;` |
| `border-image-slice:[30_fill]` | `border-image-slice:30 fill;` |

### border-image-width

| 名称 | 结果 |
|---|---|
| `border-image-width:0` | `border-image-width:0;` |
| `border-image-width:1` | `border-image-width:1;` |
| `border-image-width:2` | `border-image-width:2;` |
| `border-image-width:3` | `border-image-width:3;` |
| `border-image-width:4` | `border-image-width:4;` |
| `border-image-width:[10px]` | `border-image-width:10px;` |

### border-image-outset

| 名称 | 结果 |
|---|---|
| `border-image-outset:0` | `border-image-outset:0;` |
| `border-image-outset:1` | `border-image-outset:1;` |
| `border-image-outset:2` | `border-image-outset:2;` |
| `border-image-outset:3` | `border-image-outset:3;` |
| `border-image-outset:4` | `border-image-outset:4;` |
| `border-image-outset:[7px]` | `border-image-outset:7px;` |

### border-repeat

| 名称 | 结果 |
|---|---|
| `border-repeat:stretch` | `border-image-repeat:stretch;` |
| `border-repeat:repeat` | `border-image-repeat:repeat;` |
| `border-repeat:round` | `border-image-repeat:round;` |
| `border-repeat:space` | `border-image-repeat:space;` |
| `border-repeat:inherit` | `border-image-repeat:inherit;` |
| `border-repeat:initial` | `border-image-repeat:initial;` |
| `border-repeat:revert` | `border-image-repeat:revert;` |
| `border-repeat:revert-layer` | `border-image-repeat:revert-layer;` |
| `border-repeat:unset` | `border-image-repeat:unset;` |

### border-radius

| 名称 | 结果 |
|---|---|
| `radius:none` | `border-radius:0px;` |
| `radius:full` | `border-radius:calc(infinity * 1px);` |
| `radius:1x` | `border-radius:var(--radius-1x);` |
| `radius:2x` | `border-radius:var(--radius-2x);` |
| `radius:3x` | `border-radius:var(--radius-3x);` |
| `radius:4x` | `border-radius:var(--radius-4x);` |
| `radius:5x` | `border-radius:var(--radius-5x);` |
| `radius:6x` | `border-radius:var(--radius-6x);` |
| `radius:[10px_20px]` | `border-radius:10px 20px;` |
| … | Storybook 展示剩余 195 条生成示例 |

### corner

| 名称 | 结果 |
|---|---|
| `corner:none` | `corner:0px;` |
| `corner:full` | `corner:calc(infinity * 1px);` |
| `corner:1x` | `corner:var(--radius-1x);` |
| `corner:2x` | `corner:var(--radius-2x);` |
| `corner:3x` | `corner:var(--radius-3x);` |
| `corner:4x` | `corner:var(--radius-4x);` |
| `corner:5x` | `corner:var(--radius-5x);` |
| `corner:6x` | `corner:var(--radius-6x);` |
| `corner:round` | `corner:round;` |
| … | Storybook 展示剩余 382 条生成示例 |

### corner-shape

| 名称 | 结果 |
|---|---|
| `corner-shape:round` | `corner-shape:round;` |
| `corner-shape:scoop` | `corner-shape:scoop;` |
| `corner-shape:bevel` | `corner-shape:bevel;` |
| `corner-shape:notch` | `corner-shape:notch;` |
| `corner-shape:square` | `corner-shape:square;` |
| `corner-shape:squircle` | `corner-shape:squircle;` |
| `corner-shape:[round_scoop]` | `corner-shape:round scoop;` |
| `corner-shape:[superellipse(2)]` | `corner-shape:superellipse(2);` |
| `corner-shape:$cornerShape` | `corner-shape:var(--cornerShape);` |
| … | Storybook 展示剩余 229 条生成示例 |

## outlines

### outline

| 名称 | 结果 |
|---|---|
| `outline` | `outline:1px solid var(--color-border, #D9D9D9);` |

### outline-width

| 名称 | 结果 |
|---|---|
| `outline-width:px` | `outline-width:1px;` |
| `outline-width:0` | `outline-width:0px;` |
| `outline-width:1` | `outline-width:1px;` |
| `outline-width:2` | `outline-width:2px;` |
| `outline-width:3` | `outline-width:3px;` |
| `outline-width:4` | `outline-width:4px;` |
| `outline-width:5` | `outline-width:5px;` |
| `outline-width:6` | `outline-width:6px;` |
| `outline-width:7` | `outline-width:7px;` |
| … | Storybook 展示剩余 2 条生成示例 |

### outline-style

| 名称 | 结果 |
|---|---|
| `outline-style:auto` | `outline-style:auto;` |
| `outline-style:none` | `outline-style:none;` |
| `outline-style:dotted` | `outline-style:dotted;` |
| `outline-style:dashed` | `outline-style:dashed;` |
| `outline-style:solid` | `outline-style:solid;` |
| `outline-style:double` | `outline-style:double;` |
| `outline-style:groove` | `outline-style:groove;` |
| `outline-style:ridge` | `outline-style:ridge;` |
| `outline-style:inset` | `outline-style:inset;` |
| … | Storybook 展示剩余 6 条生成示例 |

### outline-color

| 名称 | 结果 |
|---|---|
| `outline-color:gray-100` | `outline-color:var(--color-gray-100);` |
| `outline-color:gray-150` | `outline-color:var(--color-gray-150);` |
| `outline-color:gray-200` | `outline-color:var(--color-gray-200);` |
| `outline-color:gray-300` | `outline-color:var(--color-gray-300);` |
| `outline-color:gray-400` | `outline-color:var(--color-gray-400);` |
| `outline-color:gray-500` | `outline-color:var(--color-gray-500);` |
| `outline-color:gray-600` | `outline-color:var(--color-gray-600);` |
| `outline-color:gray-700` | `outline-color:var(--color-gray-700);` |
| `outline-color:gray-800` | `outline-color:var(--color-gray-800);` |
| … | Storybook 展示剩余 367 条生成示例 |

### outline-offset

| 名称 | 结果 |
|---|---|
| `outline-offset:px` | `outline-offset:1px;` |
| `outline-offset:0` | `outline-offset:0px;` |
| `outline-offset:1` | `outline-offset:1px;` |
| `outline-offset:2` | `outline-offset:2px;` |
| `outline-offset:3` | `outline-offset:3px;` |
| `outline-offset:4` | `outline-offset:4px;` |
| `outline-offset:5` | `outline-offset:5px;` |
| `outline-offset:6` | `outline-offset:6px;` |
| `outline-offset:7` | `outline-offset:7px;` |
| … | Storybook 展示剩余 2 条生成示例 |

## dividers

### divide-width

| 名称 | 结果 |
|---|---|
| `divide-x-width:px` | `border-left-width:1px;border-right-width:1px;` |
| `divide-x-width:0` | `border-left-width:0px;border-right-width:0px;` |
| `divide-x-width:1` | `border-left-width:1px;border-right-width:1px;` |
| `divide-x-width:2` | `border-left-width:2px;border-right-width:2px;` |
| `divide-x-width:3` | `border-left-width:3px;border-right-width:3px;` |
| `divide-x-width:4` | `border-left-width:4px;border-right-width:4px;` |
| `divide-x-width:5` | `border-left-width:5px;border-right-width:5px;` |
| `divide-x-width:6` | `border-left-width:6px;border-right-width:6px;` |
| `divide-x-width:7` | `border-left-width:7px;border-right-width:7px;` |
| … | Storybook 展示剩余 13 条生成示例 |

### divide-style

| 名称 | 结果 |
|---|---|
| `divide-style:solid` | `border-style:solid;` |
| `divide-style:dashed` | `border-style:dashed;` |
| `divide-style:dotted` | `border-style:dotted;` |
| `divide-style:double` | `border-style:double;` |
| `divide-style:groove` | `border-style:groove;` |
| `divide-style:ridge` | `border-style:ridge;` |
| `divide-style:inset` | `border-style:inset;` |
| `divide-style:outset` | `border-style:outset;` |
| `divide-style:hidden` | `border-style:hidden;` |
| … | Storybook 展示剩余 6 条生成示例 |

### divide-color

| 名称 | 结果 |
|---|---|
| `divide-color:gray-100` | `border-color:var(--color-gray-100);` |
| `divide-color:gray-150` | `border-color:var(--color-gray-150);` |
| `divide-color:gray-200` | `border-color:var(--color-gray-200);` |
| `divide-color:gray-300` | `border-color:var(--color-gray-300);` |
| `divide-color:gray-400` | `border-color:var(--color-gray-400);` |
| `divide-color:gray-500` | `border-color:var(--color-gray-500);` |
| `divide-color:gray-600` | `border-color:var(--color-gray-600);` |
| `divide-color:gray-700` | `border-color:var(--color-gray-700);` |
| `divide-color:gray-800` | `border-color:var(--color-gray-800);` |
| … | Storybook 展示剩余 367 条生成示例 |

## shadows

### shadow-color

| 名称 | 结果 |
|---|---|
| `shadow-color:gray-100` | `--T-shadow-color:var(--color-gray-100);` |
| `shadow-color:gray-150` | `--T-shadow-color:var(--color-gray-150);` |
| `shadow-color:gray-200` | `--T-shadow-color:var(--color-gray-200);` |
| `shadow-color:gray-300` | `--T-shadow-color:var(--color-gray-300);` |
| `shadow-color:gray-400` | `--T-shadow-color:var(--color-gray-400);` |
| `shadow-color:gray-500` | `--T-shadow-color:var(--color-gray-500);` |
| `shadow-color:gray-600` | `--T-shadow-color:var(--color-gray-600);` |
| `shadow-color:gray-700` | `--T-shadow-color:var(--color-gray-700);` |
| `shadow-color:gray-800` | `--T-shadow-color:var(--color-gray-800);` |
| … | Storybook 展示剩余 367 条生成示例 |

### box-shadow

| 名称 | 结果 |
|---|---|
| `box-shadow:none` | `--T-shadow:var(--shadow-none);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `box-shadow:1x` | `--T-shadow:var(--shadow-1x);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `box-shadow:2x` | `--T-shadow:var(--shadow-2x);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `box-shadow:3x` | `--T-shadow:var(--shadow-3x);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `box-shadow:4x` | `--T-shadow:var(--shadow-4x);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `box-shadow:5x` | `--T-shadow:var(--shadow-5x);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `box-shadow:6x` | `--T-shadow:var(--shadow-6x);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |

### box-shadow-color

| 名称 | 结果 |
|---|---|
| `box-shadow-color:gray-100` | `box-shadow-color:var(--color-gray-100);` |
| `box-shadow-color:gray-150` | `box-shadow-color:var(--color-gray-150);` |
| `box-shadow-color:gray-200` | `box-shadow-color:var(--color-gray-200);` |
| `box-shadow-color:gray-300` | `box-shadow-color:var(--color-gray-300);` |
| `box-shadow-color:gray-400` | `box-shadow-color:var(--color-gray-400);` |
| `box-shadow-color:gray-500` | `box-shadow-color:var(--color-gray-500);` |
| `box-shadow-color:gray-600` | `box-shadow-color:var(--color-gray-600);` |
| `box-shadow-color:gray-700` | `box-shadow-color:var(--color-gray-700);` |
| `box-shadow-color:gray-800` | `box-shadow-color:var(--color-gray-800);` |
| … | Storybook 展示剩余 369 条生成示例 |

### box-shadow-offset

| 名称 | 结果 |
|---|---|
| `box-shadow-offset:none` | `box-shadow-offset:none;` |
| `box-shadow-offset:0` | `box-shadow-offset:0px;` |
| `box-shadow-offset:1` | `box-shadow-offset:1px;` |
| `box-shadow-offset:2` | `box-shadow-offset:2px;` |
| `box-shadow-offset:-1` | `box-shadow-offset:-1px;` |
| `box-shadow-offset:[2px_4px]` | `box-shadow-offset:2px 4px;` |
| `box-shadow-offset:[2px_4px,_0_1px]` | `box-shadow-offset:2px 4px, 0 1px;` |
| `box-shadow-offset:$shadowOffset` | `box-shadow-offset:var(--shadowOffset);` |
| `box-shadow-offset:inherit` | `box-shadow-offset:inherit;` |
| … | Storybook 展示剩余 4 条生成示例 |

### box-shadow-blur

| 名称 | 结果 |
|---|---|
| `box-shadow-blur:0` | `box-shadow-blur:0px;` |
| `box-shadow-blur:1` | `box-shadow-blur:1px;` |
| `box-shadow-blur:2` | `box-shadow-blur:2px;` |
| `box-shadow-blur:4` | `box-shadow-blur:4px;` |
| `box-shadow-blur:[4px,_8px]` | `box-shadow-blur:4px, 8px;` |
| `box-shadow-blur:$shadowBlur` | `box-shadow-blur:var(--shadowBlur);` |
| `box-shadow-blur:inherit` | `box-shadow-blur:inherit;` |
| `box-shadow-blur:initial` | `box-shadow-blur:initial;` |
| `box-shadow-blur:revert` | `box-shadow-blur:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### box-shadow-spread

| 名称 | 结果 |
|---|---|
| `box-shadow-spread:0` | `box-shadow-spread:0px;` |
| `box-shadow-spread:1` | `box-shadow-spread:1px;` |
| `box-shadow-spread:2` | `box-shadow-spread:2px;` |
| `box-shadow-spread:-1` | `box-shadow-spread:-1px;` |
| `box-shadow-spread:[2px,_-1px]` | `box-shadow-spread:2px, -1px;` |
| `box-shadow-spread:$shadowSpread` | `box-shadow-spread:var(--shadowSpread);` |
| `box-shadow-spread:inherit` | `box-shadow-spread:inherit;` |
| `box-shadow-spread:initial` | `box-shadow-spread:initial;` |
| `box-shadow-spread:revert` | `box-shadow-spread:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### box-shadow-position

| 名称 | 结果 |
|---|---|
| `box-shadow-position:outset` | `box-shadow-position:outset;` |
| `box-shadow-position:inset` | `box-shadow-position:inset;` |
| `box-shadow-position:inherit` | `box-shadow-position:inherit;` |
| `box-shadow-position:initial` | `box-shadow-position:initial;` |
| `box-shadow-position:revert` | `box-shadow-position:revert;` |
| `box-shadow-position:revert-layer` | `box-shadow-position:revert-layer;` |
| `box-shadow-position:unset` | `box-shadow-position:unset;` |
| `box-shadow-position:[outset,_inset]` | `box-shadow-position:outset, inset;` |
| `box-shadow-position:$shadowPosition` | `box-shadow-position:var(--shadowPosition);` |

### inset-shadow

| 名称 | 结果 |
|---|---|
| `inset-shadow:none` | `--T-inset-shadow:var(--inset-shadow-none);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `inset-shadow:1x` | `--T-inset-shadow:var(--inset-shadow-1x);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `inset-shadow:2x` | `--T-inset-shadow:var(--inset-shadow-2x);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `inset-shadow:3x` | `--T-inset-shadow:var(--inset-shadow-3x);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |

### inset-shadow-color

| 名称 | 结果 |
|---|---|
| `inset-shadow-color:gray-100` | `--T-inset-shadow-color:var(--color-gray-100);` |
| `inset-shadow-color:gray-150` | `--T-inset-shadow-color:var(--color-gray-150);` |
| `inset-shadow-color:gray-200` | `--T-inset-shadow-color:var(--color-gray-200);` |
| `inset-shadow-color:gray-300` | `--T-inset-shadow-color:var(--color-gray-300);` |
| `inset-shadow-color:gray-400` | `--T-inset-shadow-color:var(--color-gray-400);` |
| `inset-shadow-color:gray-500` | `--T-inset-shadow-color:var(--color-gray-500);` |
| `inset-shadow-color:gray-600` | `--T-inset-shadow-color:var(--color-gray-600);` |
| `inset-shadow-color:gray-700` | `--T-inset-shadow-color:var(--color-gray-700);` |
| `inset-shadow-color:gray-800` | `--T-inset-shadow-color:var(--color-gray-800);` |
| … | Storybook 展示剩余 367 条生成示例 |

### ring

| 名称 | 结果 |
|---|---|
| `ring` | `--T-ring-shadow:0 0 0 var(--T-ring-offset-width, 0px) var(--T-ring-offset-color, #fff), 0 0 0 calc(1px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |

### ring-width

| 名称 | 结果 |
|---|---|
| `ring-width:px` | `--T-ring-shadow:0 0 0 var(--T-ring-offset-width, 0px) var(--T-ring-offset-color, #fff), 0 0 0 calc(1px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `ring-width:0` | `--T-ring-shadow:0 0 0 var(--T-ring-offset-width, 0px) var(--T-ring-offset-color, #fff), 0 0 0 calc(0px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `ring-width:1` | `--T-ring-shadow:0 0 0 var(--T-ring-offset-width, 0px) var(--T-ring-offset-color, #fff), 0 0 0 calc(1px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `ring-width:2` | `--T-ring-shadow:0 0 0 var(--T-ring-offset-width, 0px) var(--T-ring-offset-color, #fff), 0 0 0 calc(2px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `ring-width:3` | `--T-ring-shadow:0 0 0 var(--T-ring-offset-width, 0px) var(--T-ring-offset-color, #fff), 0 0 0 calc(3px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `ring-width:4` | `--T-ring-shadow:0 0 0 var(--T-ring-offset-width, 0px) var(--T-ring-offset-color, #fff), 0 0 0 calc(4px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `ring-width:5` | `--T-ring-shadow:0 0 0 var(--T-ring-offset-width, 0px) var(--T-ring-offset-color, #fff), 0 0 0 calc(5px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `ring-width:6` | `--T-ring-shadow:0 0 0 var(--T-ring-offset-width, 0px) var(--T-ring-offset-color, #fff), 0 0 0 calc(6px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `ring-width:7` | `--T-ring-shadow:0 0 0 var(--T-ring-offset-width, 0px) var(--T-ring-offset-color, #fff), 0 0 0 calc(7px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| … | Storybook 展示剩余 2 条生成示例 |

### ring-color

| 名称 | 结果 |
|---|---|
| `ring-color:gray-100` | `--T-ring-color:var(--color-gray-100);` |
| `ring-color:gray-150` | `--T-ring-color:var(--color-gray-150);` |
| `ring-color:gray-200` | `--T-ring-color:var(--color-gray-200);` |
| `ring-color:gray-300` | `--T-ring-color:var(--color-gray-300);` |
| `ring-color:gray-400` | `--T-ring-color:var(--color-gray-400);` |
| `ring-color:gray-500` | `--T-ring-color:var(--color-gray-500);` |
| `ring-color:gray-600` | `--T-ring-color:var(--color-gray-600);` |
| `ring-color:gray-700` | `--T-ring-color:var(--color-gray-700);` |
| `ring-color:gray-800` | `--T-ring-color:var(--color-gray-800);` |
| … | Storybook 展示剩余 367 条生成示例 |

### ring-offset

| 名称 | 结果 |
|---|---|
| `ring-offset:px` | `--T-ring-offset-width:1px;` |
| `ring-offset:0` | `--T-ring-offset-width:0px;` |
| `ring-offset:1` | `--T-ring-offset-width:1px;` |
| `ring-offset:2` | `--T-ring-offset-width:2px;` |
| `ring-offset:3` | `--T-ring-offset-width:3px;` |
| `ring-offset:4` | `--T-ring-offset-width:4px;` |
| `ring-offset:5` | `--T-ring-offset-width:5px;` |
| `ring-offset:6` | `--T-ring-offset-width:6px;` |
| `ring-offset:7` | `--T-ring-offset-width:7px;` |
| … | Storybook 展示剩余 2 条生成示例 |

### ring-offset-color

| 名称 | 结果 |
|---|---|
| `ring-offset-color:gray-100` | `--T-ring-offset-color:var(--color-gray-100);` |
| `ring-offset-color:gray-150` | `--T-ring-offset-color:var(--color-gray-150);` |
| `ring-offset-color:gray-200` | `--T-ring-offset-color:var(--color-gray-200);` |
| `ring-offset-color:gray-300` | `--T-ring-offset-color:var(--color-gray-300);` |
| `ring-offset-color:gray-400` | `--T-ring-offset-color:var(--color-gray-400);` |
| `ring-offset-color:gray-500` | `--T-ring-offset-color:var(--color-gray-500);` |
| `ring-offset-color:gray-600` | `--T-ring-offset-color:var(--color-gray-600);` |
| `ring-offset-color:gray-700` | `--T-ring-offset-color:var(--color-gray-700);` |
| `ring-offset-color:gray-800` | `--T-ring-offset-color:var(--color-gray-800);` |
| … | Storybook 展示剩余 367 条生成示例 |

### inset-ring

| 名称 | 结果 |
|---|---|
| `inset-ring` | `--T-inset-ring-shadow:inset 0 0 0 1px var(--T-inset-ring-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |

### inset-ring-width

| 名称 | 结果 |
|---|---|
| `inset-ring-width:px` | `--T-inset-ring-shadow:inset 0 0 0 1px var(--T-inset-ring-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `inset-ring-width:0` | `--T-inset-ring-shadow:inset 0 0 0 0px var(--T-inset-ring-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `inset-ring-width:1` | `--T-inset-ring-shadow:inset 0 0 0 1px var(--T-inset-ring-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `inset-ring-width:2` | `--T-inset-ring-shadow:inset 0 0 0 2px var(--T-inset-ring-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `inset-ring-width:3` | `--T-inset-ring-shadow:inset 0 0 0 3px var(--T-inset-ring-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `inset-ring-width:4` | `--T-inset-ring-shadow:inset 0 0 0 4px var(--T-inset-ring-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `inset-ring-width:5` | `--T-inset-ring-shadow:inset 0 0 0 5px var(--T-inset-ring-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `inset-ring-width:6` | `--T-inset-ring-shadow:inset 0 0 0 6px var(--T-inset-ring-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `inset-ring-width:7` | `--T-inset-ring-shadow:inset 0 0 0 7px var(--T-inset-ring-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| … | Storybook 展示剩余 2 条生成示例 |

### inset-ring-color

| 名称 | 结果 |
|---|---|
| `inset-ring-color:gray-100` | `--T-inset-ring-color:var(--color-gray-100);` |
| `inset-ring-color:gray-150` | `--T-inset-ring-color:var(--color-gray-150);` |
| `inset-ring-color:gray-200` | `--T-inset-ring-color:var(--color-gray-200);` |
| `inset-ring-color:gray-300` | `--T-inset-ring-color:var(--color-gray-300);` |
| `inset-ring-color:gray-400` | `--T-inset-ring-color:var(--color-gray-400);` |
| `inset-ring-color:gray-500` | `--T-inset-ring-color:var(--color-gray-500);` |
| `inset-ring-color:gray-600` | `--T-inset-ring-color:var(--color-gray-600);` |
| `inset-ring-color:gray-700` | `--T-inset-ring-color:var(--color-gray-700);` |
| `inset-ring-color:gray-800` | `--T-inset-ring-color:var(--color-gray-800);` |
| … | Storybook 展示剩余 367 条生成示例 |

### text-shadow

| 名称 | 结果 |
|---|---|
| `text-shadow:none` | `text-shadow:var(--text-shadow-none);` |
| `text-shadow:1x` | `text-shadow:var(--text-shadow-1x);` |
| `text-shadow:2x` | `text-shadow:var(--text-shadow-2x);` |
| `text-shadow:3x` | `text-shadow:var(--text-shadow-3x);` |
| `text-shadow:4x` | `text-shadow:var(--text-shadow-4x);` |
| `text-shadow:5x` | `text-shadow:var(--text-shadow-5x);` |

### text-shadow-color

| 名称 | 结果 |
|---|---|
| `text-shadow-color:gray-100` | `--T-text-shadow-color:var(--color-gray-100);` |
| `text-shadow-color:gray-150` | `--T-text-shadow-color:var(--color-gray-150);` |
| `text-shadow-color:gray-200` | `--T-text-shadow-color:var(--color-gray-200);` |
| `text-shadow-color:gray-300` | `--T-text-shadow-color:var(--color-gray-300);` |
| `text-shadow-color:gray-400` | `--T-text-shadow-color:var(--color-gray-400);` |
| `text-shadow-color:gray-500` | `--T-text-shadow-color:var(--color-gray-500);` |
| `text-shadow-color:gray-600` | `--T-text-shadow-color:var(--color-gray-600);` |
| `text-shadow-color:gray-700` | `--T-text-shadow-color:var(--color-gray-700);` |
| `text-shadow-color:gray-800` | `--T-text-shadow-color:var(--color-gray-800);` |
| … | Storybook 展示剩余 367 条生成示例 |

## graphics

### aspect-ratio

| 名称 | 结果 |
|---|---|
| `aspect-ratio:auto` | `aspect-ratio:auto;` |
| `aspect-ratio:square` | `aspect-ratio:1/1;` |
| `aspect-ratio:video` | `aspect-ratio:16/9;` |

### object-fit

| 名称 | 结果 |
|---|---|
| `object-fit:contain` | `object-fit:contain;` |
| `object-fit:cover` | `object-fit:cover;` |
| `object-fit:fill` | `object-fit:fill;` |
| `object-fit:none` | `object-fit:none;` |
| `object-fit:scale-down` | `object-fit:scale-down;` |

### object-position

| 名称 | 结果 |
|---|---|
| `object-position:top` | `object-position:top;` |
| `object-position:bottom` | `object-position:bottom;` |
| `object-position:left` | `object-position:left;` |
| `object-position:right` | `object-position:right;` |
| `object-position:center` | `object-position:center;` |
| `object-position:top-left` | `object-position:top left;` |
| `object-position:top-right` | `object-position:top right;` |
| `object-position:bottom-left` | `object-position:bottom left;` |
| `object-position:bottom-right` | `object-position:bottom right;` |

### image-orientation

| 名称 | 结果 |
|---|---|
| `image-orientation:from-image` | `image-orientation:from-image;` |
| `image-orientation:none` | `image-orientation:none;` |
| `image-orientation:inherit` | `image-orientation:inherit;` |
| `image-orientation:initial` | `image-orientation:initial;` |
| `image-orientation:revert` | `image-orientation:revert;` |
| `image-orientation:revert-layer` | `image-orientation:revert-layer;` |
| `image-orientation:unset` | `image-orientation:unset;` |

### will-change

| 名称 | 结果 |
|---|---|
| `will-change:auto` | `will-change:auto;` |
| `will-change:scroll` | `will-change:scroll-position;` |
| `will-change:contents` | `will-change:contents;` |
| `will-change:transform` | `will-change:transform;` |
| `will-change:inherit` | `will-change:inherit;` |
| `will-change:initial` | `will-change:initial;` |
| `will-change:revert` | `will-change:revert;` |
| `will-change:revert-layer` | `will-change:revert-layer;` |
| `will-change:unset` | `will-change:unset;` |

### dynamic-range-limit

| 名称 | 结果 |
|---|---|
| `dynamic-range-limit:standard` | `dynamic-range-limit:standard;` |
| `dynamic-range-limit:no-limit` | `dynamic-range-limit:no-limit;` |
| `dynamic-range-limit:constrained` | `dynamic-range-limit:constrained;` |
| `dynamic-range-limit:inherit` | `dynamic-range-limit:inherit;` |
| `dynamic-range-limit:initial` | `dynamic-range-limit:initial;` |
| `dynamic-range-limit:revert` | `dynamic-range-limit:revert;` |
| `dynamic-range-limit:revert-layer` | `dynamic-range-limit:revert-layer;` |
| `dynamic-range-limit:unset` | `dynamic-range-limit:unset;` |
| `dynamic-range-limit:[dynamic-range-limit-mix(standard_40%,no-limit_60%)]` | `dynamic-range-limit:dynamic-range-limit-mix(standard 40%,no-limit 60%);` |

### text-rendering

| 名称 | 结果 |
|---|---|
| `text-rendering:auto` | `text-rendering:auto;` |
| `text-rendering:optimizeSpeed` | `text-rendering:optimizeSpeed;` |
| `text-rendering:speed` | `text-rendering:optimizeSpeed;` |
| `text-rendering:optimizeLegibility` | `text-rendering:optimizeLegibility;` |
| `text-rendering:legibility` | `text-rendering:optimizeLegibility;` |
| `text-rendering:geometricPrecision` | `text-rendering:geometricPrecision;` |
| `text-rendering:precision` | `text-rendering:geometricPrecision;` |
| `text-rendering:inherit` | `text-rendering:inherit;` |
| `text-rendering:initial` | `text-rendering:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

### image-rendering

| 名称 | 结果 |
|---|---|
| `image-rendering:auto` | `image-rendering:auto;` |
| `image-rendering:edge` | `image-rendering:crisp-edges;` |
| `image-rendering:crisp-edges` | `image-rendering:crisp-edges;` |
| `image-rendering:pixelated` | `image-rendering:pixelated;` |
| `image-rendering:smooth` | `image-rendering:smooth;` |
| `image-rendering:high-quality` | `image-rendering:high-quality;` |
| `image-rendering:inherit` | `image-rendering:inherit;` |
| `image-rendering:initial` | `image-rendering:initial;` |
| `image-rendering:revert` | `image-rendering:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### image-resolution

| 名称 | 结果 |
|---|---|
| `image-resolution:from-image` | `image-resolution:from-image;` |
| `image-resolution:1dppx` | `image-resolution:1dppx;` |
| `image-resolution:2dppx` | `image-resolution:2dppx;` |
| `image-resolution:96dpi` | `image-resolution:96dpi;` |
| `image-resolution:300dpi` | `image-resolution:300dpi;` |
| `image-resolution:inherit` | `image-resolution:inherit;` |
| `image-resolution:initial` | `image-resolution:initial;` |
| `image-resolution:revert` | `image-resolution:revert;` |
| `image-resolution:revert-layer` | `image-resolution:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

## svgs

### fill-color

| 名称 | 结果 |
|---|---|
| `fill-color:gray-100` | `fill:var(--color-gray-100);` |
| `fill-color:gray-150` | `fill:var(--color-gray-150);` |
| `fill-color:gray-200` | `fill:var(--color-gray-200);` |
| `fill-color:gray-300` | `fill:var(--color-gray-300);` |
| `fill-color:gray-400` | `fill:var(--color-gray-400);` |
| `fill-color:gray-500` | `fill:var(--color-gray-500);` |
| `fill-color:gray-600` | `fill:var(--color-gray-600);` |
| `fill-color:gray-700` | `fill:var(--color-gray-700);` |
| `fill-color:gray-800` | `fill:var(--color-gray-800);` |
| … | Storybook 展示剩余 367 条生成示例 |

### fill-opacity

| 名称 | 结果 |
|---|---|
| `fill-opacity:0` | `fill-opacity:0%;` |
| `fill-opacity:5` | `fill-opacity:5%;` |
| `fill-opacity:10` | `fill-opacity:10%;` |
| `fill-opacity:20` | `fill-opacity:20%;` |
| `fill-opacity:25` | `fill-opacity:25%;` |
| `fill-opacity:30` | `fill-opacity:30%;` |
| `fill-opacity:40` | `fill-opacity:40%;` |
| `fill-opacity:50` | `fill-opacity:50%;` |
| `fill-opacity:60` | `fill-opacity:60%;` |
| … | Storybook 展示剩余 6 条生成示例 |

### fill-rule

| 名称 | 结果 |
|---|---|
| `fill-rule:nonzero` | `fill-rule:nonzero;` |
| `fill-rule:evenodd` | `fill-rule:evenodd;` |
| `fill-rule:inherit` | `fill-rule:inherit;` |
| `fill-rule:initial` | `fill-rule:initial;` |
| `fill-rule:revert` | `fill-rule:revert;` |
| `fill-rule:revert-layer` | `fill-rule:revert-layer;` |
| `fill-rule:unset` | `fill-rule:unset;` |

### stroke-color

| 名称 | 结果 |
|---|---|
| `stroke-color:gray-100` | `stroke:var(--color-gray-100);` |
| `stroke-color:gray-150` | `stroke:var(--color-gray-150);` |
| `stroke-color:gray-200` | `stroke:var(--color-gray-200);` |
| `stroke-color:gray-300` | `stroke:var(--color-gray-300);` |
| `stroke-color:gray-400` | `stroke:var(--color-gray-400);` |
| `stroke-color:gray-500` | `stroke:var(--color-gray-500);` |
| `stroke-color:gray-600` | `stroke:var(--color-gray-600);` |
| `stroke-color:gray-700` | `stroke:var(--color-gray-700);` |
| `stroke-color:gray-800` | `stroke:var(--color-gray-800);` |
| … | Storybook 展示剩余 367 条生成示例 |

### stroke-width

| 名称 | 结果 |
|---|---|
| `stroke-width:1` | `stroke-width:1;` |
| `stroke-width:2` | `stroke-width:2;` |
| `stroke-width:3` | `stroke-width:3;` |
| `stroke-width:4` | `stroke-width:4;` |
| `stroke-width:5` | `stroke-width:5;` |
| `stroke-width:6` | `stroke-width:6;` |
| `stroke-width:7` | `stroke-width:7;` |
| `stroke-width:8` | `stroke-width:8;` |
| `stroke-width:9` | `stroke-width:9;` |

### stroke-opacity

| 名称 | 结果 |
|---|---|
| `stroke-opacity:0` | `stroke-opacity:0%;` |
| `stroke-opacity:5` | `stroke-opacity:5%;` |
| `stroke-opacity:10` | `stroke-opacity:10%;` |
| `stroke-opacity:20` | `stroke-opacity:20%;` |
| `stroke-opacity:25` | `stroke-opacity:25%;` |
| `stroke-opacity:30` | `stroke-opacity:30%;` |
| `stroke-opacity:40` | `stroke-opacity:40%;` |
| `stroke-opacity:50` | `stroke-opacity:50%;` |
| `stroke-opacity:60` | `stroke-opacity:60%;` |
| … | Storybook 展示剩余 6 条生成示例 |

### stroke-dasharray

| 名称 | 结果 |
|---|---|
| `stroke-dasharray:1` | `stroke-dasharray:1;` |
| `stroke-dasharray:2` | `stroke-dasharray:2;` |
| `stroke-dasharray:3` | `stroke-dasharray:3;` |
| `stroke-dasharray:4` | `stroke-dasharray:4;` |
| `stroke-dasharray:5` | `stroke-dasharray:5;` |
| `stroke-dasharray:6` | `stroke-dasharray:6;` |
| `stroke-dasharray:7` | `stroke-dasharray:7;` |
| `stroke-dasharray:8` | `stroke-dasharray:8;` |
| `stroke-dasharray:9` | `stroke-dasharray:9;` |

### stroke-dashoffset

| 名称 | 结果 |
|---|---|
| `stroke-dashoffset:1` | `stroke-dashoffset:1px;` |
| `stroke-dashoffset:2` | `stroke-dashoffset:2px;` |
| `stroke-dashoffset:3` | `stroke-dashoffset:3px;` |
| `stroke-dashoffset:4` | `stroke-dashoffset:4px;` |
| `stroke-dashoffset:5` | `stroke-dashoffset:5px;` |
| `stroke-dashoffset:6` | `stroke-dashoffset:6px;` |
| `stroke-dashoffset:7` | `stroke-dashoffset:7px;` |
| `stroke-dashoffset:8` | `stroke-dashoffset:8px;` |
| `stroke-dashoffset:9` | `stroke-dashoffset:9px;` |

### stroke-linecap

| 名称 | 结果 |
|---|---|
| `stroke-linecap:butt` | `stroke-linecap:butt;` |
| `stroke-linecap:round` | `stroke-linecap:round;` |
| `stroke-linecap:square` | `stroke-linecap:square;` |
| `stroke-linecap:inherit` | `stroke-linecap:inherit;` |
| `stroke-linecap:initial` | `stroke-linecap:initial;` |
| `stroke-linecap:revert` | `stroke-linecap:revert;` |
| `stroke-linecap:revert-layer` | `stroke-linecap:revert-layer;` |
| `stroke-linecap:unset` | `stroke-linecap:unset;` |

### stroke-linejoin

| 名称 | 结果 |
|---|---|
| `stroke-linejoin:miter` | `stroke-linejoin:miter;` |
| `stroke-linejoin:round` | `stroke-linejoin:round;` |
| `stroke-linejoin:bevel` | `stroke-linejoin:bevel;` |
| `stroke-linejoin:arcs` | `stroke-linejoin:arcs;` |
| `stroke-linejoin:miter-clip` | `stroke-linejoin:miter-clip;` |
| `stroke-linejoin:inherit` | `stroke-linejoin:inherit;` |
| `stroke-linejoin:initial` | `stroke-linejoin:initial;` |
| `stroke-linejoin:revert` | `stroke-linejoin:revert;` |
| `stroke-linejoin:revert-layer` | `stroke-linejoin:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### stroke-miterlimit

| 名称 | 结果 |
|---|---|
| `stroke-miterlimit:1` | `stroke-miterlimit:1;` |
| `stroke-miterlimit:2` | `stroke-miterlimit:2;` |
| `stroke-miterlimit:4` | `stroke-miterlimit:4;` |
| `stroke-miterlimit:10` | `stroke-miterlimit:10;` |

### clip-rule

| 名称 | 结果 |
|---|---|
| `clip-rule:nonzero` | `clip-rule:nonzero;` |
| `clip-rule:evenodd` | `clip-rule:evenodd;` |
| `clip-rule:inherit` | `clip-rule:inherit;` |
| `clip-rule:initial` | `clip-rule:initial;` |
| `clip-rule:revert` | `clip-rule:revert;` |
| `clip-rule:revert-layer` | `clip-rule:revert-layer;` |
| `clip-rule:unset` | `clip-rule:unset;` |

### paint-order

| 名称 | 结果 |
|---|---|
| `paint-order:normal` | `paint-order:normal;` |
| `paint-order:fill` | `paint-order:fill;` |
| `paint-order:stroke` | `paint-order:stroke;` |
| `paint-order:markers` | `paint-order:markers;` |
| `paint-order:inherit` | `paint-order:inherit;` |
| `paint-order:initial` | `paint-order:initial;` |
| `paint-order:revert` | `paint-order:revert;` |
| `paint-order:revert-layer` | `paint-order:revert-layer;` |
| `paint-order:unset` | `paint-order:unset;` |

### marker-start

| 名称 | 结果 |
|---|---|
| `svg-marker-start:none` | `marker-start:none;` |
| `svg-marker-start:inherit` | `marker-start:inherit;` |
| `svg-marker-start:initial` | `marker-start:initial;` |
| `svg-marker-start:revert` | `marker-start:revert;` |
| `svg-marker-start:revert-layer` | `marker-start:revert-layer;` |
| `svg-marker-start:unset` | `marker-start:unset;` |
| `svg-marker-start:url(#arrow-start)` | `marker-start:url(#arrow-start);` |
| `svg-marker-start:[url(#arrow-start)]` | `marker-start:url(#arrow-start);` |

### marker-mid

| 名称 | 结果 |
|---|---|
| `svg-marker-mid:none` | `marker-mid:none;` |
| `svg-marker-mid:inherit` | `marker-mid:inherit;` |
| `svg-marker-mid:initial` | `marker-mid:initial;` |
| `svg-marker-mid:revert` | `marker-mid:revert;` |
| `svg-marker-mid:revert-layer` | `marker-mid:revert-layer;` |
| `svg-marker-mid:unset` | `marker-mid:unset;` |
| `svg-marker-mid:url(#marker-dot)` | `marker-mid:url(#marker-dot);` |
| `svg-marker-mid:[url(#marker-dot)]` | `marker-mid:url(#marker-dot);` |

### marker-end

| 名称 | 结果 |
|---|---|
| `svg-marker-end:none` | `marker-end:none;` |
| `svg-marker-end:inherit` | `marker-end:inherit;` |
| `svg-marker-end:initial` | `marker-end:initial;` |
| `svg-marker-end:revert` | `marker-end:revert;` |
| `svg-marker-end:revert-layer` | `marker-end:revert-layer;` |
| `svg-marker-end:unset` | `marker-end:unset;` |
| `svg-marker-end:url(#arrow-end)` | `marker-end:url(#arrow-end);` |
| `svg-marker-end:[url(#arrow-end)]` | `marker-end:url(#arrow-end);` |

## filters

### blur

| 名称 | 结果 |
|---|---|
| `blur:none` | `--T-blur:blur(0);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `blur:1x` | `--T-blur:blur(var(--blur-1x));filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `blur:2x` | `--T-blur:blur(var(--blur-2x));filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `blur:3x` | `--T-blur:blur(var(--blur-3x));filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `blur:4x` | `--T-blur:blur(var(--blur-4x));filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `blur:5x` | `--T-blur:blur(var(--blur-5x));filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `blur:6x` | `--T-blur:blur(var(--blur-6x));filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |

### brightness

| 名称 | 结果 |
|---|---|
| `brightness:0` | `--T-brightness:brightness(0%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `brightness:5` | `--T-brightness:brightness(5%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `brightness:10` | `--T-brightness:brightness(10%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `brightness:20` | `--T-brightness:brightness(20%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `brightness:25` | `--T-brightness:brightness(25%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `brightness:30` | `--T-brightness:brightness(30%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `brightness:40` | `--T-brightness:brightness(40%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `brightness:50` | `--T-brightness:brightness(50%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `brightness:60` | `--T-brightness:brightness(60%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| … | Storybook 展示剩余 6 条生成示例 |

### contrast

| 名称 | 结果 |
|---|---|
| `contrast:0` | `--T-contrast:contrast(0%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `contrast:5` | `--T-contrast:contrast(5%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `contrast:10` | `--T-contrast:contrast(10%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `contrast:20` | `--T-contrast:contrast(20%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `contrast:25` | `--T-contrast:contrast(25%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `contrast:30` | `--T-contrast:contrast(30%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `contrast:40` | `--T-contrast:contrast(40%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `contrast:50` | `--T-contrast:contrast(50%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `contrast:60` | `--T-contrast:contrast(60%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| … | Storybook 展示剩余 6 条生成示例 |

### grayscale

| 名称 | 结果 |
|---|---|
| `grayscale:0` | `--T-grayscale:grayscale(0%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `grayscale:5` | `--T-grayscale:grayscale(5%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `grayscale:10` | `--T-grayscale:grayscale(10%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `grayscale:20` | `--T-grayscale:grayscale(20%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `grayscale:25` | `--T-grayscale:grayscale(25%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `grayscale:30` | `--T-grayscale:grayscale(30%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `grayscale:40` | `--T-grayscale:grayscale(40%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `grayscale:50` | `--T-grayscale:grayscale(50%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `grayscale:60` | `--T-grayscale:grayscale(60%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| … | Storybook 展示剩余 6 条生成示例 |

### invert

| 名称 | 结果 |
|---|---|
| `invert:0` | `--T-invert:invert(0%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `invert:5` | `--T-invert:invert(5%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `invert:10` | `--T-invert:invert(10%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `invert:20` | `--T-invert:invert(20%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `invert:25` | `--T-invert:invert(25%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `invert:30` | `--T-invert:invert(30%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `invert:40` | `--T-invert:invert(40%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `invert:50` | `--T-invert:invert(50%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `invert:60` | `--T-invert:invert(60%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| … | Storybook 展示剩余 6 条生成示例 |

### saturate

| 名称 | 结果 |
|---|---|
| `saturate:0` | `--T-saturate:saturate(0%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `saturate:5` | `--T-saturate:saturate(5%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `saturate:10` | `--T-saturate:saturate(10%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `saturate:20` | `--T-saturate:saturate(20%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `saturate:25` | `--T-saturate:saturate(25%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `saturate:30` | `--T-saturate:saturate(30%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `saturate:40` | `--T-saturate:saturate(40%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `saturate:50` | `--T-saturate:saturate(50%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `saturate:60` | `--T-saturate:saturate(60%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| … | Storybook 展示剩余 6 条生成示例 |

### sepia

| 名称 | 结果 |
|---|---|
| `sepia:0` | `--T-sepia:sepia(0%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `sepia:5` | `--T-sepia:sepia(5%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `sepia:10` | `--T-sepia:sepia(10%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `sepia:20` | `--T-sepia:sepia(20%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `sepia:25` | `--T-sepia:sepia(25%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `sepia:30` | `--T-sepia:sepia(30%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `sepia:40` | `--T-sepia:sepia(40%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `sepia:50` | `--T-sepia:sepia(50%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `sepia:60` | `--T-sepia:sepia(60%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| … | Storybook 展示剩余 6 条生成示例 |

### hue-rotate

| 名称 | 结果 |
|---|---|
| `hue-rotate:0` | `--T-hue-rotate:hue-rotate(0);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `hue-rotate:45` | `--T-hue-rotate:hue-rotate(45deg);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `hue-rotate:90` | `--T-hue-rotate:hue-rotate(90deg);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `hue-rotate:180` | `--T-hue-rotate:hue-rotate(180deg);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `hue-rotate:270` | `--T-hue-rotate:hue-rotate(270deg);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |

### drop-shadow

| 名称 | 结果 |
|---|---|
| `drop-shadow:none` | `--T-drop-shadow:;filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `drop-shadow:1x` | `--T-drop-shadow:var(--drop-shadow-1x);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `drop-shadow:2x` | `--T-drop-shadow:var(--drop-shadow-2x);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `drop-shadow:3x` | `--T-drop-shadow:var(--drop-shadow-3x);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `drop-shadow:4x` | `--T-drop-shadow:var(--drop-shadow-4x);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `drop-shadow:5x` | `--T-drop-shadow:var(--drop-shadow-5x);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |

### filter

| 名称 | 结果 |
|---|---|
| `filter:none` | `filter:none;` |
| `filter:inherit` | `filter:inherit;` |
| `filter:initial` | `filter:initial;` |
| `filter:revert` | `filter:revert;` |
| `filter:revert-layer` | `filter:revert-layer;` |
| `filter:unset` | `filter:unset;` |
| `filter` | `filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |

### backdrop-blur

| 名称 | 结果 |
|---|---|
| `backdrop-blur:none` | `--T-backdrop-blur:blur(0);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-blur:1x` | `--T-backdrop-blur:blur(var(--blur-1x));-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-blur:2x` | `--T-backdrop-blur:blur(var(--blur-2x));-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-blur:3x` | `--T-backdrop-blur:blur(var(--blur-3x));-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-blur:4x` | `--T-backdrop-blur:blur(var(--blur-4x));-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-blur:5x` | `--T-backdrop-blur:blur(var(--blur-5x));-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-blur:6x` | `--T-backdrop-blur:blur(var(--blur-6x));-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |

### backdrop-brightness

| 名称 | 结果 |
|---|---|
| `backdrop-brightness:0` | `--T-backdrop-brightness:brightness(0%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-brightness:5` | `--T-backdrop-brightness:brightness(5%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-brightness:10` | `--T-backdrop-brightness:brightness(10%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-brightness:20` | `--T-backdrop-brightness:brightness(20%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-brightness:25` | `--T-backdrop-brightness:brightness(25%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-brightness:30` | `--T-backdrop-brightness:brightness(30%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-brightness:40` | `--T-backdrop-brightness:brightness(40%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-brightness:50` | `--T-backdrop-brightness:brightness(50%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-brightness:60` | `--T-backdrop-brightness:brightness(60%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| … | Storybook 展示剩余 6 条生成示例 |

### backdrop-contrast

| 名称 | 结果 |
|---|---|
| `backdrop-contrast:0` | `--T-backdrop-contrast:contrast(0%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-contrast:5` | `--T-backdrop-contrast:contrast(5%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-contrast:10` | `--T-backdrop-contrast:contrast(10%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-contrast:20` | `--T-backdrop-contrast:contrast(20%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-contrast:25` | `--T-backdrop-contrast:contrast(25%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-contrast:30` | `--T-backdrop-contrast:contrast(30%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-contrast:40` | `--T-backdrop-contrast:contrast(40%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-contrast:50` | `--T-backdrop-contrast:contrast(50%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-contrast:60` | `--T-backdrop-contrast:contrast(60%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| … | Storybook 展示剩余 6 条生成示例 |

### backdrop-grayscale

| 名称 | 结果 |
|---|---|
| `backdrop-grayscale:0` | `--T-backdrop-grayscale:grayscale(0%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-grayscale:5` | `--T-backdrop-grayscale:grayscale(5%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-grayscale:10` | `--T-backdrop-grayscale:grayscale(10%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-grayscale:20` | `--T-backdrop-grayscale:grayscale(20%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-grayscale:25` | `--T-backdrop-grayscale:grayscale(25%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-grayscale:30` | `--T-backdrop-grayscale:grayscale(30%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-grayscale:40` | `--T-backdrop-grayscale:grayscale(40%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-grayscale:50` | `--T-backdrop-grayscale:grayscale(50%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-grayscale:60` | `--T-backdrop-grayscale:grayscale(60%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| … | Storybook 展示剩余 6 条生成示例 |

### backdrop-invert

| 名称 | 结果 |
|---|---|
| `backdrop-invert:0` | `--T-backdrop-invert:invert(0%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-invert:5` | `--T-backdrop-invert:invert(5%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-invert:10` | `--T-backdrop-invert:invert(10%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-invert:20` | `--T-backdrop-invert:invert(20%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-invert:25` | `--T-backdrop-invert:invert(25%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-invert:30` | `--T-backdrop-invert:invert(30%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-invert:40` | `--T-backdrop-invert:invert(40%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-invert:50` | `--T-backdrop-invert:invert(50%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-invert:60` | `--T-backdrop-invert:invert(60%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| … | Storybook 展示剩余 6 条生成示例 |

### backdrop-saturate

| 名称 | 结果 |
|---|---|
| `backdrop-saturate:0` | `--T-backdrop-saturate:saturate(0%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-saturate:5` | `--T-backdrop-saturate:saturate(5%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-saturate:10` | `--T-backdrop-saturate:saturate(10%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-saturate:20` | `--T-backdrop-saturate:saturate(20%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-saturate:25` | `--T-backdrop-saturate:saturate(25%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-saturate:30` | `--T-backdrop-saturate:saturate(30%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-saturate:40` | `--T-backdrop-saturate:saturate(40%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-saturate:50` | `--T-backdrop-saturate:saturate(50%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-saturate:60` | `--T-backdrop-saturate:saturate(60%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| … | Storybook 展示剩余 6 条生成示例 |

### backdrop-sepia

| 名称 | 结果 |
|---|---|
| `backdrop-sepia:0` | `--T-backdrop-sepia:sepia(0%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-sepia:5` | `--T-backdrop-sepia:sepia(5%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-sepia:10` | `--T-backdrop-sepia:sepia(10%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-sepia:20` | `--T-backdrop-sepia:sepia(20%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-sepia:25` | `--T-backdrop-sepia:sepia(25%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-sepia:30` | `--T-backdrop-sepia:sepia(30%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-sepia:40` | `--T-backdrop-sepia:sepia(40%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-sepia:50` | `--T-backdrop-sepia:sepia(50%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-sepia:60` | `--T-backdrop-sepia:sepia(60%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| … | Storybook 展示剩余 6 条生成示例 |

### backdrop-hue-rotate

| 名称 | 结果 |
|---|---|
| `backdrop-hue-rotate:0` | `--T-backdrop-hue-rotate:hue-rotate(0);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-hue-rotate:45` | `--T-backdrop-hue-rotate:hue-rotate(45deg);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-hue-rotate:90` | `--T-backdrop-hue-rotate:hue-rotate(90deg);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-hue-rotate:180` | `--T-backdrop-hue-rotate:hue-rotate(180deg);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-hue-rotate:270` | `--T-backdrop-hue-rotate:hue-rotate(270deg);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |

### backdrop-opacity

| 名称 | 结果 |
|---|---|
| `backdrop-opacity:0` | `--T-backdrop-opacity:opacity(0%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-opacity:5` | `--T-backdrop-opacity:opacity(5%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-opacity:10` | `--T-backdrop-opacity:opacity(10%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-opacity:20` | `--T-backdrop-opacity:opacity(20%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-opacity:25` | `--T-backdrop-opacity:opacity(25%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-opacity:30` | `--T-backdrop-opacity:opacity(30%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-opacity:40` | `--T-backdrop-opacity:opacity(40%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-opacity:50` | `--T-backdrop-opacity:opacity(50%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-opacity:60` | `--T-backdrop-opacity:opacity(60%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| … | Storybook 展示剩余 6 条生成示例 |

### backdrop-filter

| 名称 | 结果 |
|---|---|
| `backdrop-filter:none` | `backdrop-filter:none;` |
| `backdrop-filter:inherit` | `backdrop-filter:inherit;` |
| `backdrop-filter:initial` | `backdrop-filter:initial;` |
| `backdrop-filter:revert` | `backdrop-filter:revert;` |
| `backdrop-filter:revert-layer` | `backdrop-filter:revert-layer;` |
| `backdrop-filter:unset` | `backdrop-filter:unset;` |
| `backdrop-filter` | `-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |

## compositing

### opacity

| 名称 | 结果 |
|---|---|
| `opacity:0` | `opacity:0%;` |
| `opacity:5` | `opacity:5%;` |
| `opacity:10` | `opacity:10%;` |
| `opacity:20` | `opacity:20%;` |
| `opacity:25` | `opacity:25%;` |
| `opacity:30` | `opacity:30%;` |
| `opacity:40` | `opacity:40%;` |
| `opacity:50` | `opacity:50%;` |
| `opacity:60` | `opacity:60%;` |
| … | Storybook 展示剩余 6 条生成示例 |

### mix-blend-mode

| 名称 | 结果 |
|---|---|
| `mix-blend-mode:normal` | `mix-blend-mode:normal;` |
| `mix-blend-mode:multiply` | `mix-blend-mode:multiply;` |
| `mix-blend-mode:screen` | `mix-blend-mode:screen;` |
| `mix-blend-mode:overlay` | `mix-blend-mode:overlay;` |
| `mix-blend-mode:darken` | `mix-blend-mode:darken;` |
| `mix-blend-mode:lighten` | `mix-blend-mode:lighten;` |
| `mix-blend-mode:color-dodge` | `mix-blend-mode:color-dodge;` |
| `mix-blend-mode:color-burn` | `mix-blend-mode:color-burn;` |
| `mix-blend-mode:hard-light` | `mix-blend-mode:hard-light;` |
| … | Storybook 展示剩余 9 条生成示例 |

### background-blend-mode

| 名称 | 结果 |
|---|---|
| `bg-blend-mode:normal` | `background-blend-mode:normal;` |
| `bg-blend-mode:multiply` | `background-blend-mode:multiply;` |
| `bg-blend-mode:screen` | `background-blend-mode:screen;` |
| `bg-blend-mode:overlay` | `background-blend-mode:overlay;` |
| `bg-blend-mode:darken` | `background-blend-mode:darken;` |
| `bg-blend-mode:lighten` | `background-blend-mode:lighten;` |
| `bg-blend-mode:color-dodge` | `background-blend-mode:color-dodge;` |
| `bg-blend-mode:color-burn` | `background-blend-mode:color-burn;` |
| `bg-blend-mode:hard-light` | `background-blend-mode:hard-light;` |
| … | Storybook 展示剩余 7 条生成示例 |

### isolation

| 名称 | 结果 |
|---|---|
| `isolation:auto` | `isolation:auto;` |
| `isolation:isolate` | `isolation:isolate;` |
| `isolation:inherit` | `isolation:inherit;` |
| `isolation:initial` | `isolation:initial;` |
| `isolation:revert` | `isolation:revert;` |
| `isolation:revert-layer` | `isolation:revert-layer;` |
| `isolation:unset` | `isolation:unset;` |

### color-interpolation-filters

| 名称 | 结果 |
|---|---|
| `color-interpolation-filters:auto` | `color-interpolation-filters:auto;` |
| `color-interpolation-filters:sRGB` | `color-interpolation-filters:sRGB;` |
| `color-interpolation-filters:linearRGB` | `color-interpolation-filters:linearRGB;` |
| `color-interpolation-filters:inherit` | `color-interpolation-filters:inherit;` |
| `color-interpolation-filters:initial` | `color-interpolation-filters:initial;` |
| `color-interpolation-filters:revert` | `color-interpolation-filters:revert;` |
| `color-interpolation-filters:revert-layer` | `color-interpolation-filters:revert-layer;` |
| `color-interpolation-filters:unset` | `color-interpolation-filters:unset;` |

### flood-color

| 名称 | 结果 |
|---|---|
| `flood-color:gray-100` | `flood-color:var(--color-gray-100);` |
| `flood-color:gray-150` | `flood-color:var(--color-gray-150);` |
| `flood-color:gray-200` | `flood-color:var(--color-gray-200);` |
| `flood-color:gray-300` | `flood-color:var(--color-gray-300);` |
| `flood-color:gray-400` | `flood-color:var(--color-gray-400);` |
| `flood-color:gray-500` | `flood-color:var(--color-gray-500);` |
| `flood-color:gray-600` | `flood-color:var(--color-gray-600);` |
| `flood-color:gray-700` | `flood-color:var(--color-gray-700);` |
| `flood-color:gray-800` | `flood-color:var(--color-gray-800);` |
| … | Storybook 展示剩余 367 条生成示例 |

### flood-opacity

| 名称 | 结果 |
|---|---|
| `flood-opacity:0` | `flood-opacity:0%;` |
| `flood-opacity:5` | `flood-opacity:5%;` |
| `flood-opacity:10` | `flood-opacity:10%;` |
| `flood-opacity:20` | `flood-opacity:20%;` |
| `flood-opacity:25` | `flood-opacity:25%;` |
| `flood-opacity:30` | `flood-opacity:30%;` |
| `flood-opacity:40` | `flood-opacity:40%;` |
| `flood-opacity:50` | `flood-opacity:50%;` |
| `flood-opacity:60` | `flood-opacity:60%;` |
| … | Storybook 展示剩余 6 条生成示例 |

### lighting-color

| 名称 | 结果 |
|---|---|
| `lighting-color:gray-100` | `lighting-color:var(--color-gray-100);` |
| `lighting-color:gray-150` | `lighting-color:var(--color-gray-150);` |
| `lighting-color:gray-200` | `lighting-color:var(--color-gray-200);` |
| `lighting-color:gray-300` | `lighting-color:var(--color-gray-300);` |
| `lighting-color:gray-400` | `lighting-color:var(--color-gray-400);` |
| `lighting-color:gray-500` | `lighting-color:var(--color-gray-500);` |
| `lighting-color:gray-600` | `lighting-color:var(--color-gray-600);` |
| `lighting-color:gray-700` | `lighting-color:var(--color-gray-700);` |
| `lighting-color:gray-800` | `lighting-color:var(--color-gray-800);` |
| … | Storybook 展示剩余 367 条生成示例 |

## masking

### clip-path

| 名称 | 结果 |
|---|---|
| `clip-path:none` | `clip-path:none;` |
| `clip-path:[circle(50%)]` | `clip-path:circle(50%);` |
| `clip-path:[inset(10%)]` | `clip-path:inset(10%);` |
| `clip-path:[polygon(0_0,100%_0,50%_100%)]` | `clip-path:polygon(0 0,100% 0,50% 100%);` |
| `clip-path:inherit` | `clip-path:inherit;` |

### mask-image

| 名称 | 结果 |
|---|---|
| `mask-image:none` | `mask-image:none;` |

### mask-position

| 名称 | 结果 |
|---|---|
| `mask-position:top` | `mask-position:top;` |
| `mask-position:bottom` | `mask-position:bottom;` |
| `mask-position:left` | `mask-position:left;` |
| `mask-position:right` | `mask-position:right;` |
| `mask-position:center` | `mask-position:center;` |
| `mask-position:top-left` | `mask-position:top left;` |
| `mask-position:top-right` | `mask-position:top right;` |
| `mask-position:bottom-left` | `mask-position:bottom left;` |
| `mask-position:bottom-right` | `mask-position:bottom right;` |
| … | Storybook 展示剩余 5 条生成示例 |

### mask-size

| 名称 | 结果 |
|---|---|
| `mask-size:auto` | `mask-size:auto;` |
| `mask-size:cover` | `mask-size:cover;` |
| `mask-size:contain` | `mask-size:contain;` |
| `mask-size:full` | `mask-size:100%;` |

### mask-repeat

| 名称 | 结果 |
|---|---|
| `mask-repeat:repeat` | `mask-repeat:repeat;` |
| `mask-repeat:repeat-x` | `mask-repeat:repeat-x;` |
| `mask-repeat:repeat-y` | `mask-repeat:repeat-y;` |
| `mask-repeat:no-repeat` | `mask-repeat:no-repeat;` |
| `mask-repeat:space` | `mask-repeat:space;` |
| `mask-repeat:round` | `mask-repeat:round;` |
| `mask-repeat:both` | `mask-repeat:repeat;` |
| `mask-repeat:x` | `mask-repeat:repeat-x;` |
| `mask-repeat:y` | `mask-repeat:repeat-y;` |
| … | Storybook 展示剩余 1 条生成示例 |

### mask-origin

| 名称 | 结果 |
|---|---|
| `mask-origin:border-box` | `mask-origin:border-box;` |
| `mask-origin:padding-box` | `mask-origin:padding-box;` |
| `mask-origin:content-box` | `mask-origin:content-box;` |
| `mask-origin:fill-box` | `mask-origin:fill-box;` |
| `mask-origin:stroke-box` | `mask-origin:stroke-box;` |
| `mask-origin:view-box` | `mask-origin:view-box;` |
| `mask-origin:border` | `mask-origin:border-box;` |
| `mask-origin:padding` | `mask-origin:padding-box;` |
| `mask-origin:content` | `mask-origin:content-box;` |
| … | Storybook 展示剩余 3 条生成示例 |

### mask-clip

| 名称 | 结果 |
|---|---|
| `mask-clip:border-box` | `mask-clip:border-box;` |
| `mask-clip:padding-box` | `mask-clip:padding-box;` |
| `mask-clip:content-box` | `mask-clip:content-box;` |
| `mask-clip:fill-box` | `mask-clip:fill-box;` |
| `mask-clip:stroke-box` | `mask-clip:stroke-box;` |
| `mask-clip:view-box` | `mask-clip:view-box;` |
| `mask-clip:no-clip` | `mask-clip:no-clip;` |
| `mask-clip:border` | `mask-clip:border-box;` |
| `mask-clip:padding` | `mask-clip:padding-box;` |
| … | Storybook 展示剩余 5 条生成示例 |

### mask-mode

| 名称 | 结果 |
|---|---|
| `mask-mode:alpha` | `mask-mode:alpha;` |
| `mask-mode:luminance` | `mask-mode:luminance;` |
| `mask-mode:match-source` | `mask-mode:match-source;` |
| `mask-mode:match` | `mask-mode:match-source;` |

### mask-composite

| 名称 | 结果 |
|---|---|
| `mask-composite:add` | `mask-composite:add;` |
| `mask-composite:subtract` | `mask-composite:subtract;` |
| `mask-composite:intersect` | `mask-composite:intersect;` |
| `mask-composite:exclude` | `mask-composite:exclude;` |

### mask-type

| 名称 | 结果 |
|---|---|
| `mask-type:luminance` | `mask-type:luminance;` |
| `mask-type:alpha` | `mask-type:alpha;` |

### mask-border-source

| 名称 | 结果 |
|---|---|
| `mask-border-source:none` | `mask-border-source:none;` |
| `mask-border-source:[url(m.png)]` | `mask-border-source:url(m.png);` |
| `mask-border-source:[linear-gradient(black,transparent)]` | `mask-border-source:linear-gradient(black,transparent);` |

### mask-border-slice

| 名称 | 结果 |
|---|---|
| `mask-border-slice:30` | `mask-border-slice:30;` |
| `mask-border-slice:30%` | `mask-border-slice:30%;` |
| `mask-border-slice:[30_fill]` | `mask-border-slice:30 fill;` |

### mask-border-width

| 名称 | 结果 |
|---|---|
| `mask-border-width:auto` | `mask-border-width:auto;` |
| `mask-border-width:10` | `mask-border-width:10;` |
| `mask-border-width:10px` | `mask-border-width:10px;` |
| `mask-border-width:[10px_20px]` | `mask-border-width:10px 20px;` |

### mask-border-outset

| 名称 | 结果 |
|---|---|
| `mask-border-outset:0` | `mask-border-outset:0;` |
| `mask-border-outset:2` | `mask-border-outset:2;` |
| `mask-border-outset:[2_4]` | `mask-border-outset:2 4;` |

### mask-border-repeat

| 名称 | 结果 |
|---|---|
| `mask-border-repeat:stretch` | `mask-border-repeat:stretch;` |
| `mask-border-repeat:repeat` | `mask-border-repeat:repeat;` |
| `mask-border-repeat:round` | `mask-border-repeat:round;` |
| `mask-border-repeat:space` | `mask-border-repeat:space;` |
| `mask-border-repeat:inherit` | `mask-border-repeat:inherit;` |
| `mask-border-repeat:initial` | `mask-border-repeat:initial;` |
| `mask-border-repeat:revert` | `mask-border-repeat:revert;` |
| `mask-border-repeat:revert-layer` | `mask-border-repeat:revert-layer;` |
| `mask-border-repeat:unset` | `mask-border-repeat:unset;` |

### mask-border-mode

| 名称 | 结果 |
|---|---|
| `mask-border-mode:luminance` | `mask-border-mode:luminance;` |
| `mask-border-mode:alpha` | `mask-border-mode:alpha;` |
| `mask-border-mode:inherit` | `mask-border-mode:inherit;` |
| `mask-border-mode:initial` | `mask-border-mode:initial;` |
| `mask-border-mode:revert` | `mask-border-mode:revert;` |
| `mask-border-mode:revert-layer` | `mask-border-mode:revert-layer;` |
| `mask-border-mode:unset` | `mask-border-mode:unset;` |

### mask-linear

| 名称 | 结果 |
|---|---|
| `mask-linear` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:linear-gradient(var(--T-mask-linear-stops, var(--T-mask-linear-position)));--T-mask-linear-position:;` |
| `mask-linear:0` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:linear-gradient(var(--T-mask-linear-stops, var(--T-mask-linear-position)));--T-mask-linear-position:calc(1deg * 0);` |
| `mask-linear:45` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:linear-gradient(var(--T-mask-linear-stops, var(--T-mask-linear-position)));--T-mask-linear-position:calc(1deg * 45);` |
| `mask-linear:90` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:linear-gradient(var(--T-mask-linear-stops, var(--T-mask-linear-position)));--T-mask-linear-position:calc(1deg * 90);` |
| `mask-linear:180` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:linear-gradient(var(--T-mask-linear-stops, var(--T-mask-linear-position)));--T-mask-linear-position:calc(1deg * 180);` |
| `mask-linear:[0.5turn]` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:linear-gradient(var(--T-mask-linear-stops, var(--T-mask-linear-position)));--T-mask-linear-position:0.5turn;` |
| `mask-linear-from:black` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear-stops:var(--T-mask-linear-via-stops, var(--T-mask-linear-position), var(--T-mask-linear-from-color) var(--T-mask-linear-from-position), var(--T-mask-linear-to-color) var(--T-mask-linear-to-position));--T-mask-linear:linear-gradient(var(--T-mask-linear-stops));--T-mask-linear-from-color:black;` |
| `mask-linear-from:transparent` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear-stops:var(--T-mask-linear-via-stops, var(--T-mask-linear-position), var(--T-mask-linear-from-color) var(--T-mask-linear-from-position), var(--T-mask-linear-to-color) var(--T-mask-linear-to-position));--T-mask-linear:linear-gradient(var(--T-mask-linear-stops));--T-mask-linear-from-color:transparent;` |
| `mask-linear-from:white` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear-stops:var(--T-mask-linear-via-stops, var(--T-mask-linear-position), var(--T-mask-linear-from-color) var(--T-mask-linear-from-position), var(--T-mask-linear-to-color) var(--T-mask-linear-to-position));--T-mask-linear:linear-gradient(var(--T-mask-linear-stops));--T-mask-linear-from-color:white;` |
| … | Storybook 展示剩余 9 条生成示例 |

### mask-radial

| 名称 | 结果 |
|---|---|
| `mask-radial` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-radial:radial-gradient(var(--T-mask-radial-stops, var(--T-mask-radial-size)));--T-mask-radial-size:;` |
| `mask-radial:circle` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-radial:radial-gradient(var(--T-mask-radial-stops, var(--T-mask-radial-size)));--T-mask-radial-shape:circle;` |
| `mask-radial:ellipse` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-radial:radial-gradient(var(--T-mask-radial-stops, var(--T-mask-radial-size)));--T-mask-radial-shape:ellipse;` |
| `mask-radial:closest-side` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-radial:radial-gradient(var(--T-mask-radial-stops, var(--T-mask-radial-size)));--T-mask-radial-size:closest-side;` |
| `mask-radial:farthest-corner` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-radial:radial-gradient(var(--T-mask-radial-stops, var(--T-mask-radial-size)));--T-mask-radial-size:farthest-corner;` |
| `mask-radial-at:top` | `--T-mask-radial-position:top;` |
| `mask-radial-at:bottom` | `--T-mask-radial-position:bottom;` |
| `mask-radial-at:left` | `--T-mask-radial-position:left;` |
| `mask-radial-at:right` | `--T-mask-radial-position:right;` |
| … | Storybook 展示剩余 17 条生成示例 |

### mask-conic

| 名称 | 结果 |
|---|---|
| `mask-conic` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-conic:conic-gradient(var(--T-mask-conic-stops, var(--T-mask-conic-position)));--T-mask-conic-position:;` |
| `mask-conic:0` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-conic:conic-gradient(var(--T-mask-conic-stops, var(--T-mask-conic-position)));--T-mask-conic-position:calc(1deg * 0);` |
| `mask-conic:45` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-conic:conic-gradient(var(--T-mask-conic-stops, var(--T-mask-conic-position)));--T-mask-conic-position:calc(1deg * 45);` |
| `mask-conic:90` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-conic:conic-gradient(var(--T-mask-conic-stops, var(--T-mask-conic-position)));--T-mask-conic-position:calc(1deg * 90);` |
| `mask-conic:180` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-conic:conic-gradient(var(--T-mask-conic-stops, var(--T-mask-conic-position)));--T-mask-conic-position:calc(1deg * 180);` |
| `mask-conic-at:top` | `--T-mask-conic-at:top;` |
| `mask-conic-at:bottom` | `--T-mask-conic-at:bottom;` |
| `mask-conic-at:left` | `--T-mask-conic-at:left;` |
| `mask-conic-at:right` | `--T-mask-conic-at:right;` |
| … | Storybook 展示剩余 17 条生成示例 |

### mask-edges

| 名称 | 结果 |
|---|---|
| `mask-t-from:black` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-top:linear-gradient(to top, var(--T-mask-top-from-color) var(--T-mask-top-from-position), var(--T-mask-top-to-color) var(--T-mask-top-to-position));--T-mask-top-from-color:black;` |
| `mask-t-from:transparent` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-top:linear-gradient(to top, var(--T-mask-top-from-color) var(--T-mask-top-from-position), var(--T-mask-top-to-color) var(--T-mask-top-to-position));--T-mask-top-from-color:transparent;` |
| `mask-t-to:black` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-top:linear-gradient(to top, var(--T-mask-top-from-color) var(--T-mask-top-from-position), var(--T-mask-top-to-color) var(--T-mask-top-to-position));--T-mask-top-to-color:black;` |
| `mask-t-to:transparent` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-top:linear-gradient(to top, var(--T-mask-top-from-color) var(--T-mask-top-from-position), var(--T-mask-top-to-color) var(--T-mask-top-to-position));--T-mask-top-to-color:transparent;` |
| `mask-b-from:black` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-bottom:linear-gradient(to bottom, var(--T-mask-bottom-from-color) var(--T-mask-bottom-from-position), var(--T-mask-bottom-to-color) var(--T-mask-bottom-to-position));--T-mask-bottom-from-color:black;` |
| `mask-b-from:transparent` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-bottom:linear-gradient(to bottom, var(--T-mask-bottom-from-color) var(--T-mask-bottom-from-position), var(--T-mask-bottom-to-color) var(--T-mask-bottom-to-position));--T-mask-bottom-from-color:transparent;` |
| `mask-b-to:black` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-bottom:linear-gradient(to bottom, var(--T-mask-bottom-from-color) var(--T-mask-bottom-from-position), var(--T-mask-bottom-to-color) var(--T-mask-bottom-to-position));--T-mask-bottom-to-color:black;` |
| `mask-b-to:transparent` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-bottom:linear-gradient(to bottom, var(--T-mask-bottom-from-color) var(--T-mask-bottom-from-position), var(--T-mask-bottom-to-color) var(--T-mask-bottom-to-position));--T-mask-bottom-to-color:transparent;` |
| `mask-l-from:black` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-left:linear-gradient(to left, var(--T-mask-left-from-color) var(--T-mask-left-from-position), var(--T-mask-left-to-color) var(--T-mask-left-to-position));--T-mask-left-from-color:black;` |
| … | Storybook 展示剩余 15 条生成示例 |

## transforms

### transform

| 名称 | 结果 |
|---|---|
| `transform:none` | `transform:none;` |

### transform-origin

| 名称 | 结果 |
|---|---|
| `transform-origin:top` | `transform-origin:top;` |
| `transform-origin:bottom` | `transform-origin:bottom;` |
| `transform-origin:left` | `transform-origin:left;` |
| `transform-origin:right` | `transform-origin:right;` |
| `transform-origin:center` | `transform-origin:center;` |
| `transform-origin:top-left` | `transform-origin:top left;` |
| `transform-origin:top-right` | `transform-origin:top right;` |
| `transform-origin:bottom-left` | `transform-origin:bottom left;` |
| `transform-origin:bottom-right` | `transform-origin:bottom right;` |
| … | Storybook 展示剩余 5 条生成示例 |

### transform-box

| 名称 | 结果 |
|---|---|
| `transform-box:border` | `transform-box:border-box;` |
| `transform-box:content` | `transform-box:content-box;` |
| `transform-box:fill` | `transform-box:fill-box;` |
| `transform-box:stroke` | `transform-box:stroke-box;` |
| `transform-box:view` | `transform-box:view-box;` |

### transform-style

| 名称 | 结果 |
|---|---|
| `transform-style:flat` | `transform-style:flat;` |
| `transform-style:3d` | `transform-style:preserve-3d;` |

### translate

| 名称 | 结果 |
|---|---|
| `translate:full` | `--T-translate-x:100%;--T-translate-y:100%;translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |

### translate-x

| 名称 | 结果 |
|---|---|
| `translate-x:1` | `--T-translate-x:calc(var(--spacing) * 1);translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate-x:2` | `--T-translate-x:calc(var(--spacing) * 2);translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate-x:4` | `--T-translate-x:calc(var(--spacing) * 4);translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate-x:8` | `--T-translate-x:calc(var(--spacing) * 8);translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate-x:full` | `--T-translate-x:100%;translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |

### translate-y

| 名称 | 结果 |
|---|---|
| `translate-y:1` | `--T-translate-y:calc(var(--spacing) * 1);translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate-y:2` | `--T-translate-y:calc(var(--spacing) * 2);translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate-y:4` | `--T-translate-y:calc(var(--spacing) * 4);translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate-y:8` | `--T-translate-y:calc(var(--spacing) * 8);translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate-y:full` | `--T-translate-y:100%;translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |

### translate-z

| 名称 | 结果 |
|---|---|
| `translate-z:1` | `--T-translate-z:calc(var(--spacing) * 1);translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate-z:2` | `--T-translate-z:calc(var(--spacing) * 2);translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate-z:4` | `--T-translate-z:calc(var(--spacing) * 4);translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate-z:8` | `--T-translate-z:calc(var(--spacing) * 8);translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate-z:full` | `--T-translate-z:100%;translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |

### scale

| 名称 | 结果 |
|---|---|
| `scale:none` | `scale:none;` |

### scale-x

| 名称 | 结果 |
|---|---|
| `scale-x:50` | `--T-scale-x:50%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-x:75` | `--T-scale-x:75%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-x:90` | `--T-scale-x:90%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-x:100` | `--T-scale-x:100%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-x:110` | `--T-scale-x:110%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-x:125` | `--T-scale-x:125%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |

### scale-y

| 名称 | 结果 |
|---|---|
| `scale-y:50` | `--T-scale-y:50%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-y:75` | `--T-scale-y:75%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-y:90` | `--T-scale-y:90%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-y:100` | `--T-scale-y:100%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-y:110` | `--T-scale-y:110%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-y:125` | `--T-scale-y:125%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |

### scale-z

| 名称 | 结果 |
|---|---|
| `scale-z:50` | `--T-scale-z:50%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-z:75` | `--T-scale-z:75%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-z:90` | `--T-scale-z:90%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-z:100` | `--T-scale-z:100%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-z:110` | `--T-scale-z:110%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-z:125` | `--T-scale-z:125%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |

### rotate

| 名称 | 结果 |
|---|---|
| `rotate:none` | `rotate:none;` |
| `rotate:0` | `rotate:0;` |
| `rotate:45` | `rotate:45deg;` |
| `rotate:90` | `rotate:90deg;` |
| `rotate:180` | `rotate:180deg;` |
| `rotate:270` | `rotate:270deg;` |
| `rotate:360` | `rotate:360deg;` |
| `rotate:-45` | `rotate:-45deg;` |
| `rotate:-90` | `rotate:-90deg;` |
| … | Storybook 展示剩余 3 条生成示例 |

### rotate-x

| 名称 | 结果 |
|---|---|
| `rotate-x:45` | `--T-rotate-x:rotateX(45deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew-x,) var(--T-skew-y,);` |
| `rotate-x:90` | `--T-rotate-x:rotateX(90deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew-x,) var(--T-skew-y,);` |
| `rotate-x:180` | `--T-rotate-x:rotateX(180deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew-x,) var(--T-skew-y,);` |
| `rotate-x:270` | `--T-rotate-x:rotateX(270deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew-x,) var(--T-skew-y,);` |

### rotate-y

| 名称 | 结果 |
|---|---|
| `rotate-y:45` | `--T-rotate-y:rotateY(45deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew-x,) var(--T-skew-y,);` |
| `rotate-y:90` | `--T-rotate-y:rotateY(90deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew-x,) var(--T-skew-y,);` |
| `rotate-y:180` | `--T-rotate-y:rotateY(180deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew-x,) var(--T-skew-y,);` |
| `rotate-y:270` | `--T-rotate-y:rotateY(270deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew-x,) var(--T-skew-y,);` |

### rotate-z

| 名称 | 结果 |
|---|---|
| `rotate-z:45` | `--T-rotate-z:rotateZ(45deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew-x,) var(--T-skew-y,);` |
| `rotate-z:90` | `--T-rotate-z:rotateZ(90deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew-x,) var(--T-skew-y,);` |
| `rotate-z:180` | `--T-rotate-z:rotateZ(180deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew-x,) var(--T-skew-y,);` |
| `rotate-z:270` | `--T-rotate-z:rotateZ(270deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew-x,) var(--T-skew-y,);` |

### skew

| 名称 | 结果 |
|---|---|
| `skew:3` | `--T-skew-x:skewX(3deg);--T-skew-y:skewY(3deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew-x,) var(--T-skew-y,);` |
| `skew:6` | `--T-skew-x:skewX(6deg);--T-skew-y:skewY(6deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew-x,) var(--T-skew-y,);` |
| `skew:12` | `--T-skew-x:skewX(12deg);--T-skew-y:skewY(12deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew-x,) var(--T-skew-y,);` |
| `skew:45` | `--T-skew-x:skewX(45deg);--T-skew-y:skewY(45deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew-x,) var(--T-skew-y,);` |

### skew-x

| 名称 | 结果 |
|---|---|
| `skew-x:3` | `--T-skew-x:skewX(3deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew-x,) var(--T-skew-y,);` |
| `skew-x:6` | `--T-skew-x:skewX(6deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew-x,) var(--T-skew-y,);` |
| `skew-x:12` | `--T-skew-x:skewX(12deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew-x,) var(--T-skew-y,);` |
| `skew-x:45` | `--T-skew-x:skewX(45deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew-x,) var(--T-skew-y,);` |

### skew-y

| 名称 | 结果 |
|---|---|
| `skew-y:3` | `--T-skew-y:skewY(3deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew-x,) var(--T-skew-y,);` |
| `skew-y:6` | `--T-skew-y:skewY(6deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew-x,) var(--T-skew-y,);` |
| `skew-y:12` | `--T-skew-y:skewY(12deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew-x,) var(--T-skew-y,);` |
| `skew-y:45` | `--T-skew-y:skewY(45deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew-x,) var(--T-skew-y,);` |

### perspective

| 名称 | 结果 |
|---|---|
| `perspective:none` | `perspective:none;` |

### perspective-origin

| 名称 | 结果 |
|---|---|
| `perspective-origin:top` | `perspective-origin:top;` |
| `perspective-origin:bottom` | `perspective-origin:bottom;` |
| `perspective-origin:left` | `perspective-origin:left;` |
| `perspective-origin:right` | `perspective-origin:right;` |
| `perspective-origin:center` | `perspective-origin:center;` |
| `perspective-origin:top-left` | `perspective-origin:top left;` |
| `perspective-origin:top-right` | `perspective-origin:top right;` |
| `perspective-origin:bottom-left` | `perspective-origin:bottom left;` |
| `perspective-origin:bottom-right` | `perspective-origin:bottom right;` |
| … | Storybook 展示剩余 5 条生成示例 |

### backface-visibility

| 名称 | 结果 |
|---|---|
| `backface-vis:visible` | `backface-visibility:visible;` |
| `backface-vis:hidden` | `backface-visibility:hidden;` |
| `backface-vis:inherit` | `backface-visibility:inherit;` |
| `backface-vis:initial` | `backface-visibility:initial;` |
| `backface-vis:revert` | `backface-visibility:revert;` |
| `backface-vis:revert-layer` | `backface-visibility:revert-layer;` |
| `backface-vis:unset` | `backface-visibility:unset;` |

### zoom

| 名称 | 结果 |
|---|---|
| `zoom:50` | `zoom:50%;` |
| `zoom:100` | `zoom:100%;` |
| `zoom:150` | `zoom:150%;` |
| `zoom:200` | `zoom:200%;` |

## motions

### offset-path

| 名称 | 结果 |
|---|---|
| `offset-path:none` | `offset-path:none;` |
| `offset-path:[ray(45deg)]` | `offset-path:ray(45deg);` |
| `offset-path:[circle(50%)]` | `offset-path:circle(50%);` |
| `offset-path:border-box` | `offset-path:border-box;` |

### offset-distance

| 名称 | 结果 |
|---|---|
| `offset-distance:0` | `offset-distance:0;` |
| `offset-distance:10` | `offset-distance:2.5rem;` |
| `offset-distance:50%` | `offset-distance:50%;` |
| `offset-distance:100%` | `offset-distance:100%;` |

### offset-rotate

| 名称 | 结果 |
|---|---|
| `offset-rotate:auto` | `offset-rotate:auto;` |
| `offset-rotate:reverse` | `offset-rotate:reverse;` |
| `offset-rotate:90deg` | `offset-rotate:90deg;` |
| `offset-rotate:[auto_90deg]` | `offset-rotate:auto 90deg;` |

### offset-anchor

| 名称 | 结果 |
|---|---|
| `offset-anchor:auto` | `offset-anchor:auto;` |
| `offset-anchor:center` | `offset-anchor:center;` |
| `offset-anchor:[top_left]` | `offset-anchor:top left;` |

### offset-position

| 名称 | 结果 |
|---|---|
| `offset-position:normal` | `offset-position:normal;` |
| `offset-position:auto` | `offset-position:auto;` |
| `offset-position:[top_left]` | `offset-position:top left;` |

## transitions

### transition

| 名称 | 结果 |
|---|---|
| `transition` | `transition-property:color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, opacity, box-shadow, transform, translate, scale, rotate, filter, backdrop-filter;transition-timing-function:ease;transition-duration:150ms;` |

### transition-property

| 名称 | 结果 |
|---|---|
| `transition-property:none` | `transition-property:none;` |
| `transition-property:all` | `transition-property:all;` |
| `transition-property:colors` | `transition-property:color, background-color, border-color, outline-color, text-decoration-color, fill, stroke;` |
| `transition-property:opacity` | `transition-property:opacity;` |
| `transition-property:shadow` | `transition-property:box-shadow;` |
| `transition-property:transform` | `transition-property:transform, translate, scale, rotate;` |
| `transition-property:inherit` | `transition-property:inherit;` |
| `transition-property:initial` | `transition-property:initial;` |
| `transition-property:revert` | `transition-property:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### transition-duration

| 名称 | 结果 |
|---|---|
| `transition-duration:75` | `transition-duration:75ms;` |
| `transition-duration:100` | `transition-duration:100ms;` |
| `transition-duration:150` | `transition-duration:150ms;` |
| `transition-duration:200` | `transition-duration:200ms;` |
| `transition-duration:300` | `transition-duration:300ms;` |
| `transition-duration:500` | `transition-duration:500ms;` |
| `transition-duration:700` | `transition-duration:700ms;` |
| `transition-duration:1000` | `transition-duration:1000ms;` |

### transition-timing-function

| 名称 | 结果 |
|---|---|
| `transition-timing:linear` | `transition-timing-function:linear;` |
| `transition-timing:ease` | `transition-timing-function:ease;` |
| `transition-timing:ease-in` | `transition-timing-function:var(--timing-ease-in);` |
| `transition-timing:ease-out` | `transition-timing-function:var(--timing-ease-out);` |
| `transition-timing:ease-in-out` | `transition-timing-function:var(--timing-ease-in-out);` |
| `transition-timing:step-start` | `transition-timing-function:step-start;` |
| `transition-timing:step-end` | `transition-timing-function:step-end;` |

### transition-delay

| 名称 | 结果 |
|---|---|
| `transition-delay:75` | `transition-delay:75ms;` |
| `transition-delay:100` | `transition-delay:100ms;` |
| `transition-delay:150` | `transition-delay:150ms;` |
| `transition-delay:200` | `transition-delay:200ms;` |
| `transition-delay:300` | `transition-delay:300ms;` |
| `transition-delay:500` | `transition-delay:500ms;` |
| `transition-delay:700` | `transition-delay:700ms;` |
| `transition-delay:1000` | `transition-delay:1000ms;` |

### transition-behavior

| 名称 | 结果 |
|---|---|
| `transition-behavior:normal` | `transition-behavior:normal;` |
| `transition-behavior:discrete` | `transition-behavior:allow-discrete;` |
| `transition-behavior:inherit` | `transition-behavior:inherit;` |
| `transition-behavior:initial` | `transition-behavior:initial;` |
| `transition-behavior:revert` | `transition-behavior:revert;` |
| `transition-behavior:revert-layer` | `transition-behavior:revert-layer;` |
| `transition-behavior:unset` | `transition-behavior:unset;` |

### view-transition-name

| 名称 | 结果 |
|---|---|
| `view-transition-name:none` | `view-transition-name:none;` |
| `view-transition-name:header` | `view-transition-name:header;` |
| `view-transition-name:[a]` | `view-transition-name:a;` |

### view-transition-class

| 名称 | 结果 |
|---|---|
| `view-transition-class:none` | `view-transition-class:none;` |
| `view-transition-class:card` | `view-transition-class:card;` |
| `view-transition-class:[card_featured]` | `view-transition-class:card featured;` |

### view-transition-group

| 名称 | 结果 |
|---|---|
| `view-transition-group:normal` | `view-transition-group:normal;` |
| `view-transition-group:contain` | `view-transition-group:contain;` |
| `view-transition-group:nearest` | `view-transition-group:nearest;` |
| `view-transition-group:inherit` | `view-transition-group:inherit;` |
| `view-transition-group:initial` | `view-transition-group:initial;` |
| `view-transition-group:revert` | `view-transition-group:revert;` |
| `view-transition-group:revert-layer` | `view-transition-group:revert-layer;` |
| `view-transition-group:unset` | `view-transition-group:unset;` |
| `view-transition-group:gallery` | `view-transition-group:gallery;` |

### view-transition-scope

| 名称 | 结果 |
|---|---|
| `view-transition-scope:none` | `view-transition-scope:none;` |
| `view-transition-scope:all` | `view-transition-scope:all;` |
| `view-transition-scope:inherit` | `view-transition-scope:inherit;` |
| `view-transition-scope:initial` | `view-transition-scope:initial;` |
| `view-transition-scope:revert` | `view-transition-scope:revert;` |
| `view-transition-scope:revert-layer` | `view-transition-scope:revert-layer;` |
| `view-transition-scope:unset` | `view-transition-scope:unset;` |

## animations

### animation

| 名称 | 结果 |
|---|---|
| `animation:none` | `animation:none;` |
| `animation:spin` | `animation:spin 1s infinite;` |
| `animation:ping` | `animation:ping 1s cubic-bezier(0,0,.2,1) infinite;` |
| `animation:pulse` | `animation:pulse 2s cubic-bezier(0.4,0,.6,1) infinite;` |
| `animation:bounce` | `animation:bounce 1s infinite;` |
| `animation:bounce-alt` | `animation:bounce-alt 1s infinite;transform-origin:center bottom;` |
| `animation:flash` | `animation:flash 1s;` |
| `animation:pulse-alt` | `animation:pulse-alt 1s ease-in-out infinite;` |
| `animation:rubber-band` | `animation:rubber-band 1s;` |
| … | Storybook 展示剩余 95 条生成示例 |

### keyframes

| 名称 | 结果 |
|---|---|
| `keyframes:pulse` | `opacity:.5}` |
| `keyframes:bounce` | `transform:translateY(0);animation-timing-function:cubic-bezier(0,0,0.2,1)}` |
| `keyframes:spin` | `transform:rotate(360deg)}` |
| `keyframes:ping` | `transform:scale(2);opacity:0}` |
| `keyframes:bounce-alt` | `transform:translate3d(0,-4px,0)}` |
| `keyframes:flash` | `opacity:0}` |
| `keyframes:pulse-alt` | `transform:scale3d(1,1,1)}` |
| `keyframes:rubber-band` | `transform:scale3d(1,1,1)}` |
| `keyframes:shake-x` | `transform:translate3d(10px,0,0)}` |
| … | Storybook 展示剩余 94 条生成示例 |

### animation-name

| 名称 | 结果 |
|---|---|
| `animation-name:none` | `animation-name:none;` |
| `animation-name:spin` | `animation-name:spin;` |
| `animation-name:pulse` | `animation-name:pulse;` |
| `animation-name:fade-in` | `animation-name:fade-in;` |

### animation-duration

| 名称 | 结果 |
|---|---|
| `animation-duration:200` | `animation-duration:200ms;` |
| `animation-duration:300` | `animation-duration:300ms;` |
| `animation-duration:500` | `animation-duration:500ms;` |
| `animation-duration:700` | `animation-duration:700ms;` |
| `animation-duration:1000` | `animation-duration:1000ms;` |

### animation-timing-function

| 名称 | 结果 |
|---|---|
| `animation-timing:linear` | `animation-timing-function:linear;` |
| `animation-timing:ease` | `animation-timing-function:ease;` |
| `animation-timing:ease-in` | `animation-timing-function:var(--timing-ease-in);` |
| `animation-timing:ease-out` | `animation-timing-function:var(--timing-ease-out);` |
| `animation-timing:ease-in-out` | `animation-timing-function:var(--timing-ease-in-out);` |
| `animation-timing:step-start` | `animation-timing-function:step-start;` |
| `animation-timing:step-end` | `animation-timing-function:step-end;` |

### animation-delay

| 名称 | 结果 |
|---|---|
| `animation-delay:0` | `animation-delay:0s;` |
| `animation-delay:200` | `animation-delay:200ms;` |
| `animation-delay:300` | `animation-delay:300ms;` |
| `animation-delay:500` | `animation-delay:500ms;` |
| `animation-delay:700` | `animation-delay:700ms;` |
| `animation-delay:1000` | `animation-delay:1000ms;` |

### animation-iteration-count

| 名称 | 结果 |
|---|---|
| `animation-iteration:infinite` | `animation-iteration-count:infinite;` |
| `animation-iteration:1` | `animation-iteration-count:1;` |
| `animation-iteration:2` | `animation-iteration-count:2;` |
| `animation-iteration:3` | `animation-iteration-count:3;` |

### animation-direction

| 名称 | 结果 |
|---|---|
| `animation-direction:normal` | `animation-direction:normal;` |
| `animation-direction:reverse` | `animation-direction:reverse;` |
| `animation-direction:alternate` | `animation-direction:alternate;` |
| `animation-direction:alternate-reverse` | `animation-direction:alternate-reverse;` |

### animation-fill-mode

| 名称 | 结果 |
|---|---|
| `animation-fill:none` | `animation-fill-mode:none;` |
| `animation-fill:forwards` | `animation-fill-mode:forwards;` |
| `animation-fill:backwards` | `animation-fill-mode:backwards;` |
| `animation-fill:both` | `animation-fill-mode:both;` |

### animation-play-state

| 名称 | 结果 |
|---|---|
| `animation-play:paused` | `animation-play-state:paused;` |
| `animation-play:running` | `animation-play-state:running;` |

### animation-composition

| 名称 | 结果 |
|---|---|
| `animation-composition:replace` | `animation-composition:replace;` |
| `animation-composition:add` | `animation-composition:add;` |
| `animation-composition:accumulate` | `animation-composition:accumulate;` |
| `animation-composition:inherit` | `animation-composition:inherit;` |
| `animation-composition:initial` | `animation-composition:initial;` |
| `animation-composition:revert` | `animation-composition:revert;` |
| `animation-composition:revert-layer` | `animation-composition:revert-layer;` |
| `animation-composition:unset` | `animation-composition:unset;` |

### animation-timeline

| 名称 | 结果 |
|---|---|
| `animation-timeline:auto` | `animation-timeline:auto;` |
| `animation-timeline:none` | `animation-timeline:none;` |
| `animation-timeline:[scroll()]` | `animation-timeline:scroll();` |
| `animation-timeline:[view()]` | `animation-timeline:view();` |

### animation-range

| 名称 | 结果 |
|---|---|
| `animation-range:normal` | `animation-range:normal;` |
| `animation-range:[cover]` | `animation-range:cover;` |
| `animation-range:[entry]` | `animation-range:entry;` |
| `animation-range:[exit]` | `animation-range:exit;` |

### animation-range-start

| 名称 | 结果 |
|---|---|
| `animation-range-start:normal` | `animation-range-start:normal;` |
| `animation-range-start:[cover]` | `animation-range-start:cover;` |
| `animation-range-start:[entry]` | `animation-range-start:entry;` |
| `animation-range-start:[exit]` | `animation-range-start:exit;` |

### animation-range-end

| 名称 | 结果 |
|---|---|
| `animation-range-end:normal` | `animation-range-end:normal;` |
| `animation-range-end:[cover]` | `animation-range-end:cover;` |
| `animation-range-end:[entry]` | `animation-range-end:entry;` |
| `animation-range-end:[exit]` | `animation-range-end:exit;` |

## adjustments

### cursor

| 名称 | 结果 |
|---|---|
| `cursor:auto` | `cursor:auto;` |
| `cursor:default` | `cursor:default;` |
| `cursor:none` | `cursor:none;` |
| `cursor:context-menu` | `cursor:context-menu;` |
| `cursor:help` | `cursor:help;` |
| `cursor:pointer` | `cursor:pointer;` |
| `cursor:progress` | `cursor:progress;` |
| `cursor:wait` | `cursor:wait;` |
| `cursor:cell` | `cursor:cell;` |
| … | Storybook 展示剩余 32 条生成示例 |

### pointer-events

| 名称 | 结果 |
|---|---|
| `pointer-events:auto` | `pointer-events:auto;` |
| `pointer-events:none` | `pointer-events:none;` |
| `pointer-events:visiblePainted` | `pointer-events:visiblePainted;` |
| `pointer-events:visibleFill` | `pointer-events:visibleFill;` |
| `pointer-events:visibleStroke` | `pointer-events:visibleStroke;` |
| `pointer-events:visible` | `pointer-events:visible;` |
| `pointer-events:painted` | `pointer-events:painted;` |
| `pointer-events:fill` | `pointer-events:fill;` |
| `pointer-events:stroke` | `pointer-events:stroke;` |
| … | Storybook 展示剩余 7 条生成示例 |

### user-select

| 名称 | 结果 |
|---|---|
| `user-select:auto` | `user-select:auto;` |
| `user-select:text` | `user-select:text;` |
| `user-select:none` | `user-select:none;` |
| `user-select:contain` | `user-select:contain;` |
| `user-select:all` | `user-select:all;` |
| `user-select:inherit` | `user-select:inherit;` |
| `user-select:initial` | `user-select:initial;` |
| `user-select:revert` | `user-select:revert;` |
| `user-select:revert-layer` | `user-select:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### user-drag

| 名称 | 结果 |
|---|---|
| `user-drag:auto` | `user-drag:auto;` |
| `user-drag:element` | `user-drag:element;` |
| `user-drag:none` | `user-drag:none;` |
| `user-drag:inherit` | `user-drag:inherit;` |
| `user-drag:initial` | `user-drag:initial;` |
| `user-drag:revert` | `user-drag:revert;` |
| `user-drag:revert-layer` | `user-drag:revert-layer;` |
| `user-drag:unset` | `user-drag:unset;` |

### touch-action

| 名称 | 结果 |
|---|---|
| `touch-action:auto` | `touch-action:auto;` |
| `touch-action:none` | `touch-action:none;` |
| `touch-action:pan-x` | `touch-action:pan-x;` |
| `touch-action:pan-y` | `touch-action:pan-y;` |
| `touch-action:pan-left` | `touch-action:pan-left;` |
| `touch-action:pan-right` | `touch-action:pan-right;` |
| `touch-action:pan-up` | `touch-action:pan-up;` |
| `touch-action:pan-down` | `touch-action:pan-down;` |
| `touch-action:pinch-zoom` | `touch-action:pinch-zoom;` |
| … | Storybook 展示剩余 6 条生成示例 |

### resize

| 名称 | 结果 |
|---|---|
| `resize:none` | `resize:none;` |
| `resize:both` | `resize:both;` |
| `resize:horizontal` | `resize:horizontal;` |
| `resize:vertical` | `resize:vertical;` |
| `resize:block` | `resize:block;` |
| `resize:inline` | `resize:inline;` |
| `resize:inherit` | `resize:inherit;` |
| `resize:initial` | `resize:initial;` |
| `resize:revert` | `resize:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### interactivity

| 名称 | 结果 |
|---|---|
| `interactivity:auto` | `interactivity:auto;` |
| `interactivity:inert` | `interactivity:inert;` |
| `interactivity:inherit` | `interactivity:inherit;` |
| `interactivity:initial` | `interactivity:initial;` |
| `interactivity:revert` | `interactivity:revert;` |
| `interactivity:revert-layer` | `interactivity:revert-layer;` |
| `interactivity:unset` | `interactivity:unset;` |

### interest-delay

| 名称 | 结果 |
|---|---|
| `interest-delay:normal` | `interest-delay:normal;` |
| `interest-delay:100` | `interest-delay:100ms;` |
| `interest-delay:200` | `interest-delay:200ms;` |
| `interest-delay:[120ms_400ms]` | `interest-delay:120ms 400ms;` |

### interest-delay-start

| 名称 | 结果 |
|---|---|
| `interest-delay-start:normal` | `interest-delay-start:normal;` |
| `interest-delay-start:100` | `interest-delay-start:100ms;` |
| `interest-delay-start:200` | `interest-delay-start:200ms;` |

### interest-delay-end

| 名称 | 结果 |
|---|---|
| `interest-delay-end:normal` | `interest-delay-end:normal;` |
| `interest-delay-end:100` | `interest-delay-end:100ms;` |
| `interest-delay-end:200` | `interest-delay-end:200ms;` |
| `interest-delay-end:[0.4s]` | `interest-delay-end:0.4s;` |

### window-drag

| 名称 | 结果 |
|---|---|
| `window-drag:none` | `window-drag:none;` |
| `window-drag:move` | `window-drag:move;` |
| `window-drag:inherit` | `window-drag:inherit;` |
| `window-drag:initial` | `window-drag:initial;` |
| `window-drag:revert` | `window-drag:revert;` |
| `window-drag:revert-layer` | `window-drag:revert-layer;` |
| `window-drag:unset` | `window-drag:unset;` |

### appearance

| 名称 | 结果 |
|---|---|
| `appearance:none` | `appearance:none;` |
| `appearance:auto` | `appearance:auto;` |
| `appearance:base` | `appearance:base;` |
| `appearance:base-select` | `appearance:base-select;` |
| `appearance:textfield` | `appearance:textfield;` |
| `appearance:menulist-button` | `appearance:menulist-button;` |
| `appearance:button` | `appearance:button;` |
| `appearance:searchfield` | `appearance:searchfield;` |
| `appearance:textarea` | `appearance:textarea;` |
| … | Storybook 展示剩余 14 条生成示例 |

### field-sizing

| 名称 | 结果 |
|---|---|
| `field-sizing:fixed` | `field-sizing:fixed;` |
| `field-sizing:content` | `field-sizing:content;` |
| `field-sizing:inherit` | `field-sizing:inherit;` |
| `field-sizing:initial` | `field-sizing:initial;` |
| `field-sizing:revert` | `field-sizing:revert;` |
| `field-sizing:revert-layer` | `field-sizing:revert-layer;` |
| `field-sizing:unset` | `field-sizing:unset;` |

### accent-color

| 名称 | 结果 |
|---|---|
| `accent-color:gray-100` | `accent-color:var(--color-gray-100);` |
| `accent-color:gray-150` | `accent-color:var(--color-gray-150);` |
| `accent-color:gray-200` | `accent-color:var(--color-gray-200);` |
| `accent-color:gray-300` | `accent-color:var(--color-gray-300);` |
| `accent-color:gray-400` | `accent-color:var(--color-gray-400);` |
| `accent-color:gray-500` | `accent-color:var(--color-gray-500);` |
| `accent-color:gray-600` | `accent-color:var(--color-gray-600);` |
| `accent-color:gray-700` | `accent-color:var(--color-gray-700);` |
| `accent-color:gray-800` | `accent-color:var(--color-gray-800);` |
| … | Storybook 展示剩余 367 条生成示例 |

### caret-color

| 名称 | 结果 |
|---|---|
| `caret-color:gray-100` | `caret-color:var(--color-gray-100);` |
| `caret-color:gray-150` | `caret-color:var(--color-gray-150);` |
| `caret-color:gray-200` | `caret-color:var(--color-gray-200);` |
| `caret-color:gray-300` | `caret-color:var(--color-gray-300);` |
| `caret-color:gray-400` | `caret-color:var(--color-gray-400);` |
| `caret-color:gray-500` | `caret-color:var(--color-gray-500);` |
| `caret-color:gray-600` | `caret-color:var(--color-gray-600);` |
| `caret-color:gray-700` | `caret-color:var(--color-gray-700);` |
| `caret-color:gray-800` | `caret-color:var(--color-gray-800);` |
| … | Storybook 展示剩余 367 条生成示例 |

### caret-shape

| 名称 | 结果 |
|---|---|
| `caret-shape:auto` | `caret-shape:auto;` |
| `caret-shape:bar` | `caret-shape:bar;` |
| `caret-shape:block` | `caret-shape:block;` |
| `caret-shape:underscore` | `caret-shape:underscore;` |
| `caret-shape:inherit` | `caret-shape:inherit;` |
| `caret-shape:initial` | `caret-shape:initial;` |
| `caret-shape:revert` | `caret-shape:revert;` |
| `caret-shape:revert-layer` | `caret-shape:revert-layer;` |
| `caret-shape:unset` | `caret-shape:unset;` |

### caret-animation

| 名称 | 结果 |
|---|---|
| `caret-animation:auto` | `caret-animation:auto;` |
| `caret-animation:manual` | `caret-animation:manual;` |
| `caret-animation:inherit` | `caret-animation:inherit;` |
| `caret-animation:initial` | `caret-animation:initial;` |
| `caret-animation:revert` | `caret-animation:revert;` |
| `caret-animation:revert-layer` | `caret-animation:revert-layer;` |
| `caret-animation:unset` | `caret-animation:unset;` |

### color-scheme

| 名称 | 结果 |
|---|---|
| `color-scheme:normal` | `color-scheme:normal;` |
| `color-scheme:dark` | `color-scheme:dark;` |
| `color-scheme:light` | `color-scheme:light;` |
| `color-scheme:light-dark` | `color-scheme:light dark;` |
| `color-scheme:dark-light` | `color-scheme:dark light;` |
| `color-scheme:only-dark` | `color-scheme:only dark;` |
| `color-scheme:only-light` | `color-scheme:only light;` |
| `color-scheme:inherit` | `color-scheme:inherit;` |
| `color-scheme:initial` | `color-scheme:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

### forced-color-adjust

| 名称 | 结果 |
|---|---|
| `forced-color-adjust:auto` | `forced-color-adjust:auto;` |
| `forced-color-adjust:none` | `forced-color-adjust:none;` |
| `forced-color-adjust:preserve-parent-color` | `forced-color-adjust:preserve-parent-color;` |
| `forced-color-adjust:inherit` | `forced-color-adjust:inherit;` |
| `forced-color-adjust:initial` | `forced-color-adjust:initial;` |
| `forced-color-adjust:revert` | `forced-color-adjust:revert;` |
| `forced-color-adjust:revert-layer` | `forced-color-adjust:revert-layer;` |
| `forced-color-adjust:unset` | `forced-color-adjust:unset;` |

### print-color-adjust

| 名称 | 结果 |
|---|---|
| `print-color-adjust:economy` | `print-color-adjust:economy;` |
| `print-color-adjust:exact` | `print-color-adjust:exact;` |
| `print-color-adjust:inherit` | `print-color-adjust:inherit;` |
| `print-color-adjust:initial` | `print-color-adjust:initial;` |
| `print-color-adjust:revert` | `print-color-adjust:revert;` |
| `print-color-adjust:revert-layer` | `print-color-adjust:revert-layer;` |
| `print-color-adjust:unset` | `print-color-adjust:unset;` |

## navigations

### screen-reader

| 名称 | 结果 |
|---|---|
| `sr:only` | `position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border-width:0;` |
| `sr:visible` | `position:static;width:auto;height:auto;padding:0;margin:0;overflow:visible;clip:auto;white-space:normal;` |

### reading-flow

| 名称 | 结果 |
|---|---|
| `reading-flow:normal` | `reading-flow:normal;` |
| `reading-flow:source-order` | `reading-flow:source-order;` |
| `reading-flow:flex-visual` | `reading-flow:flex-visual;` |
| `reading-flow:flex-flow` | `reading-flow:flex-flow;` |
| `reading-flow:grid-rows` | `reading-flow:grid-rows;` |
| `reading-flow:grid-columns` | `reading-flow:grid-columns;` |
| `reading-flow:grid-order` | `reading-flow:grid-order;` |
| `reading-flow:inherit` | `reading-flow:inherit;` |
| `reading-flow:initial` | `reading-flow:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

### reading-order

| 名称 | 结果 |
|---|---|
| `reading-order:-1` | `reading-order:-1;` |
| `reading-order:0` | `reading-order:0;` |
| `reading-order:1` | `reading-order:1;` |
| `reading-order:2` | `reading-order:2;` |
| `reading-order:$order` | `reading-order:var(--order);` |

### nav-up

| 名称 | 结果 |
|---|---|
| `nav-up:auto` | `nav-up:auto;` |
| `nav-up:[#next_current]` | `nav-up:#next current;` |

### nav-right

| 名称 | 结果 |
|---|---|
| `nav-right:auto` | `nav-right:auto;` |
| `nav-right:[#next_current]` | `nav-right:#next current;` |

### nav-down

| 名称 | 结果 |
|---|---|
| `nav-down:auto` | `nav-down:auto;` |
| `nav-down:[#next_current]` | `nav-down:#next current;` |

### nav-left

| 名称 | 结果 |
|---|---|
| `nav-left:auto` | `nav-left:auto;` |
| `nav-left:[#next_current]` | `nav-left:#next current;` |

### spatial-navigation-contain

| 名称 | 结果 |
|---|---|
| `spatial-navigation-contain:auto` | `spatial-navigation-contain:auto;` |
| `spatial-navigation-contain:contain` | `spatial-navigation-contain:contain;` |
| `spatial-navigation-contain:inherit` | `spatial-navigation-contain:inherit;` |
| `spatial-navigation-contain:initial` | `spatial-navigation-contain:initial;` |
| `spatial-navigation-contain:revert` | `spatial-navigation-contain:revert;` |
| `spatial-navigation-contain:revert-layer` | `spatial-navigation-contain:revert-layer;` |
| `spatial-navigation-contain:unset` | `spatial-navigation-contain:unset;` |

### spatial-navigation-action

| 名称 | 结果 |
|---|---|
| `spatial-navigation-action:auto` | `spatial-navigation-action:auto;` |
| `spatial-navigation-action:focus` | `spatial-navigation-action:focus;` |
| `spatial-navigation-action:scroll` | `spatial-navigation-action:scroll;` |
| `spatial-navigation-action:inherit` | `spatial-navigation-action:inherit;` |
| `spatial-navigation-action:initial` | `spatial-navigation-action:initial;` |
| `spatial-navigation-action:revert` | `spatial-navigation-action:revert;` |
| `spatial-navigation-action:revert-layer` | `spatial-navigation-action:revert-layer;` |
| `spatial-navigation-action:unset` | `spatial-navigation-action:unset;` |

### spatial-navigation-function

| 名称 | 结果 |
|---|---|
| `spatial-navigation-function:normal` | `spatial-navigation-function:normal;` |
| `spatial-navigation-function:grid` | `spatial-navigation-function:grid;` |
| `spatial-navigation-function:inherit` | `spatial-navigation-function:inherit;` |
| `spatial-navigation-function:initial` | `spatial-navigation-function:initial;` |
| `spatial-navigation-function:revert` | `spatial-navigation-function:revert;` |
| `spatial-navigation-function:revert-layer` | `spatial-navigation-function:revert-layer;` |
| `spatial-navigation-function:unset` | `spatial-navigation-function:unset;` |
