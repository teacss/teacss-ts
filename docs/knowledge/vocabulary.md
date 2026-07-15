# TeaCSS preset-standard 词汇表

`presetStandard` 的词汇参考按 `stories/_vocab/categories.ts` 的 canonical group 顺序排列。每个二级标题是 canonical group id,每个三级标题是一页 canonical rule / property 页面;多个前缀可以合并到同一页面。该清单也统一声明页面层级、规则类型和兼容别名。

- 语法以 v00 为准:冒号 `property:value`、统一 `@cond` 条件轴、值后 `!` important。
- 本文件列每页的代表性生成示例;完整逐值表以 Storybook `standard/<group>` 页面和 `stories/_vocab/tables.generated/` 为准。
- 所有 utility 仍支持条件和 important 管线;若 spec 批准 token 迁移或重命名,以对应 spec 的 public contract 为准。
- `stable` 是默认选择;`advanced` 面向需要精确 longhand / composer 控制的场景;`experimental` 需要先确认浏览器支持。`alias` 仅保留兼容性,不作为新代码主选。
- 颜色值共用调色板 / 原始 CSS color / `$var` / `$var|fallback` / `0…100` 整数 `/NN` 透明度语法,由各颜色属性自己的前缀承载;非数字或越界修饰符不生成 CSS。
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
- [gradients](#gradients)
- [backgrounds](#backgrounds)
- [masking](#masking)
- [borders](#borders)
- [outlines](#outlines)
- [dividers](#dividers)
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
- [shadows](#shadows)
- [graphics](#graphics)
- [svgs](#svgs)
- [filters](#filters)
- [compositing](#compositing)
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
| … | Storybook 展示剩余 230 条生成示例 |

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

### space · stable · composer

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
| … | Storybook 展示剩余 128 条生成示例 |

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
| … | Storybook 展示剩余 128 条生成示例 |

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
| … | Storybook 展示剩余 128 条生成示例 |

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
| … | Storybook 展示剩余 128 条生成示例 |

## layouts

### display

| 名称 | 结果 |
|---|---|
| `d:block` | `display:block;` |
| `d:inline` | `display:inline;` |
| `d:inline-block` | `display:inline-block;` |
| `d:inline-flex` | `display:inline-flex;` |
| `d:inline-grid` | `display:inline-grid;` |
| `d:inline-table` | `display:inline-table;` |
| `d:flex` | `display:flex;` |
| `d:grid` | `display:grid;` |
| `d:table` | `display:table;` |
| … | Storybook 展示剩余 25 条生成示例 |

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
| … | Storybook 展示剩余 1 条生成示例 |

### box-sizing

| 名称 | 结果 |
|---|---|
| `box-sizing:border-box` | `box-sizing:border-box;` |
| `box-sizing:content-box` | `box-sizing:content-box;` |
| `box-sizing:inherit` | `box-sizing:inherit;` |
| `box-sizing:initial` | `box-sizing:initial;` |
| `box-sizing:revert` | `box-sizing:revert;` |
| `box-sizing:revert-layer` | `box-sizing:revert-layer;` |
| `box-sizing:unset` | `box-sizing:unset;` |

### float

| 名称 | 结果 |
|---|---|
| `float:left` | `float:left;` |
| `float:right` | `float:right;` |
| `float:inline-start` | `float:inline-start;` |
| `float:inline-end` | `float:inline-end;` |
| `float:none` | `float:none;` |
| `float:inherit` | `float:inherit;` |
| `float:initial` | `float:initial;` |
| `float:revert` | `float:revert;` |
| `float:revert-layer` | `float:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### clear

| 名称 | 结果 |
|---|---|
| `clear:left` | `clear:left;` |
| `clear:right` | `clear:right;` |
| `clear:both` | `clear:both;` |
| `clear:inline-start` | `clear:inline-start;` |
| `clear:inline-end` | `clear:inline-end;` |
| `clear:none` | `clear:none;` |
| `clear:inherit` | `clear:inherit;` |
| `clear:initial` | `clear:initial;` |
| `clear:revert` | `clear:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### z-index

| 名称 | 结果 |
|---|---|
| `z-index:auto` | `z-index:auto;` |
| `z-index:1` | `z-index:1;` |
| `z-index:10` | `z-index:10;` |
| `z-index:100` | `z-index:100;` |
| `z-index:-1` | `z-index:-1;` |
| `z-index:5` | `z-index:5;` |
| `z-index:-5` | `z-index:-5;` |
| `z-index:[5]` | `z-index:5;` |
| `z-index:$layer` | `z-index:var(--layer);` |
| … | Storybook 展示剩余 5 条生成示例 |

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
| `anchor-name:[--anchor,_--tooltip]` | `anchor-name:--anchor, --tooltip;` |
| `anchor-name:$anchor` | `anchor-name:var(--anchor);` |
| `anchor-name:inherit` | `anchor-name:inherit;` |
| `anchor-name:initial` | `anchor-name:initial;` |
| `anchor-name:revert` | `anchor-name:revert;` |
| `anchor-name:revert-layer` | `anchor-name:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### anchor-scope

| 名称 | 结果 |
|---|---|
| `anchor-scope:none` | `anchor-scope:none;` |
| `anchor-scope:all` | `anchor-scope:all;` |
| `anchor-scope:--anchor` | `anchor-scope:--anchor;` |
| `anchor-scope:[--anchor,_--tooltip]` | `anchor-scope:--anchor, --tooltip;` |
| `anchor-scope:$scope` | `anchor-scope:var(--scope);` |
| `anchor-scope:inherit` | `anchor-scope:inherit;` |
| `anchor-scope:initial` | `anchor-scope:initial;` |
| `anchor-scope:revert` | `anchor-scope:revert;` |
| `anchor-scope:revert-layer` | `anchor-scope:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### position-anchor

| 名称 | 结果 |
|---|---|
| `position-anchor:normal` | `position-anchor:normal;` |
| `position-anchor:none` | `position-anchor:none;` |
| `position-anchor:auto` | `position-anchor:auto;` |
| `position-anchor:match-parent` | `position-anchor:match-parent;` |
| `position-anchor:--anchor` | `position-anchor:--anchor;` |
| `position-anchor:--tooltip` | `position-anchor:--tooltip;` |
| `position-anchor:$anchor` | `position-anchor:var(--anchor);` |
| `position-anchor:inherit` | `position-anchor:inherit;` |
| `position-anchor:initial` | `position-anchor:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

### position-area

| 名称 | 结果 |
|---|---|
| `position-area:center` | `position-area:center;` |
| `position-area:top` | `position-area:top;` |
| `position-area:bottom` | `position-area:bottom;` |
| `position-area:left` | `position-area:left;` |
| `position-area:right` | `position-area:right;` |
| `position-area:span-top` | `position-area:span-top;` |
| `position-area:span-bottom` | `position-area:span-bottom;` |
| `position-area:span-left` | `position-area:span-left;` |
| `position-area:span-right` | `position-area:span-right;` |
| … | Storybook 展示剩余 50 条生成示例 |

### position-visibility

| 名称 | 结果 |
|---|---|
| `position-vis:always` | `position-visibility:always;` |
| `position-vis:anchor-valid` | `position-visibility:anchor-valid;` |
| `position-vis:anchor-visible` | `position-visibility:anchor-visible;` |
| `position-vis:no-overflow` | `position-visibility:no-overflow;` |
| `position-vis:inherit` | `position-visibility:inherit;` |
| `position-vis:initial` | `position-visibility:initial;` |
| `position-vis:revert` | `position-visibility:revert;` |
| `position-vis:revert-layer` | `position-visibility:revert-layer;` |
| `position-vis:unset` | `position-visibility:unset;` |
| … | Storybook 展示剩余 2 条生成示例 |

### position-try

| 名称 | 结果 |
|---|---|
| `position-try:none` | `position-try:none;` |
| `position-try:flip-block` | `position-try:flip-block;` |
| `position-try:flip-inline` | `position-try:flip-inline;` |
| `position-try:flip-start` | `position-try:flip-start;` |
| `position-try:flip-x` | `position-try:flip-x;` |
| `position-try:flip-y` | `position-try:flip-y;` |
| `position-try:center` | `position-try:center;` |
| `position-try:top` | `position-try:top;` |
| `position-try:bottom` | `position-try:bottom;` |
| … | Storybook 展示剩余 56 条生成示例 |

## flexbox

### flex · stable · shorthand

| 名称 | 结果 |
|---|---|
| `flex:1` | `flex:1 1 0%;` |
| `flex:none` | `flex:0 0 auto;` |
| `flex:initial` | `flex:0 1 auto;` |
| `flex:auto` | `flex:1 1 auto;` |
| `flex:2` | `flex:2 1 0%;` |
| `flex:[2_2_0%]` | `flex:2 2 0%;` |
| `flex:$x` | `flex:var(--x);` |
| `flex:inherit` | `flex:inherit;` |
| `flex:revert` | `flex:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### flex-direction

| 名称 | 结果 |
|---|---|
| `flex-direction:row` | `flex-direction:row;` |
| `flex-direction:row-reverse` | `flex-direction:row-reverse;` |
| `flex-direction:column` | `flex-direction:column;` |
| `flex-direction:column-reverse` | `flex-direction:column-reverse;` |
| `flex-direction:inherit` | `flex-direction:inherit;` |
| `flex-direction:initial` | `flex-direction:initial;` |
| `flex-direction:revert` | `flex-direction:revert;` |
| `flex-direction:revert-layer` | `flex-direction:revert-layer;` |
| `flex-direction:unset` | `flex-direction:unset;` |

### flex-wrap

| 名称 | 结果 |
|---|---|
| `flex-wrap:wrap` | `flex-wrap:wrap;` |
| `flex-wrap:nowrap` | `flex-wrap:nowrap;` |
| `flex-wrap:wrap-reverse` | `flex-wrap:wrap-reverse;` |
| `flex-wrap:inherit` | `flex-wrap:inherit;` |
| `flex-wrap:initial` | `flex-wrap:initial;` |
| `flex-wrap:revert` | `flex-wrap:revert;` |
| `flex-wrap:revert-layer` | `flex-wrap:revert-layer;` |
| `flex-wrap:unset` | `flex-wrap:unset;` |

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
| `flex-basis:contain` | `flex-basis:contain;` |
| `flex-basis:px` | `flex-basis:1px;` |
| … | Storybook 展示剩余 28 条生成示例 |

### flex-grow

| 名称 | 结果 |
|---|---|
| `flex-grow:0` | `flex-grow:0;` |
| `flex-grow:1` | `flex-grow:1;` |
| `flex-grow:2` | `flex-grow:2;` |
| `flex-grow:[--factor]` | `flex-grow:var(--factor);` |
| `flex-grow:$factor` | `flex-grow:var(--factor);` |
| `flex-grow:inherit` | `flex-grow:inherit;` |
| `flex-grow:initial` | `flex-grow:initial;` |
| `flex-grow:revert` | `flex-grow:revert;` |
| `flex-grow:revert-layer` | `flex-grow:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### flex-shrink

| 名称 | 结果 |
|---|---|
| `flex-shrink:0` | `flex-shrink:0;` |
| `flex-shrink:1` | `flex-shrink:1;` |
| `flex-shrink:2` | `flex-shrink:2;` |
| `flex-shrink:[--factor]` | `flex-shrink:var(--factor);` |
| `flex-shrink:$factor` | `flex-shrink:var(--factor);` |
| `flex-shrink:inherit` | `flex-shrink:inherit;` |
| `flex-shrink:initial` | `flex-shrink:initial;` |
| `flex-shrink:revert` | `flex-shrink:revert;` |
| `flex-shrink:revert-layer` | `flex-shrink:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### order

| 名称 | 结果 |
|---|---|
| `order:first` | `order:calc(-infinity);` |
| `order:last` | `order:calc(infinity);` |
| `order:0` | `order:0;` |
| `order:1` | `order:1;` |
| `order:-2` | `order:-2;` |
| `order:[3]` | `order:3;` |
| `order:$order` | `order:var(--order);` |
| `order:inherit` | `order:inherit;` |
| `order:initial` | `order:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

## grids

### grid-areas

| 名称 | 结果 |
|---|---|
| `grid-areas:none` | `grid-template-areas:none;` |
| `grid-areas:[quoted:a_a]` | `grid-template-areas:"a a";` |
| `grid-areas:$layout` | `grid-template-areas:var(--layout);` |
| `grid-areas:inherit` | `grid-template-areas:inherit;` |
| `grid-areas:initial` | `grid-template-areas:initial;` |
| `grid-areas:revert` | `grid-template-areas:revert;` |
| `grid-areas:revert-layer` | `grid-template-areas:revert-layer;` |
| `grid-areas:unset` | `grid-template-areas:unset;` |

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
| … | Storybook 展示剩余 10 条生成示例 |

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
| … | Storybook 展示剩余 10 条生成示例 |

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
| `grid-auto-columns:[minmax(0,_1fr)]` | `grid-auto-columns:minmax(0, 1fr);` |
| `grid-auto-columns:$track` | `grid-auto-columns:var(--track);` |
| `grid-auto-columns:inherit` | `grid-auto-columns:inherit;` |
| `grid-auto-columns:initial` | `grid-auto-columns:initial;` |
| `grid-auto-columns:revert` | `grid-auto-columns:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### grid-auto-rows

| 名称 | 结果 |
|---|---|
| `grid-auto-rows:auto` | `grid-auto-rows:auto;` |
| `grid-auto-rows:min` | `grid-auto-rows:min-content;` |
| `grid-auto-rows:max` | `grid-auto-rows:max-content;` |
| `grid-auto-rows:fr` | `grid-auto-rows:minmax(0,1fr);` |
| `grid-auto-rows:[minmax(0,_1fr)]` | `grid-auto-rows:minmax(0, 1fr);` |
| `grid-auto-rows:$track` | `grid-auto-rows:var(--track);` |
| `grid-auto-rows:inherit` | `grid-auto-rows:inherit;` |
| `grid-auto-rows:initial` | `grid-auto-rows:initial;` |
| `grid-auto-rows:revert` | `grid-auto-rows:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### grid-area

| 名称 | 结果 |
|---|---|
| `grid-area:[1/1/2/3]` | `grid-area:1/1/2/3;` |
| `grid-area:[a]` | `grid-area:a;` |
| `grid-area:auto` | `grid-area:auto;` |
| `grid-area:$area` | `grid-area:var(--area);` |
| `grid-area:inherit` | `grid-area:inherit;` |
| `grid-area:initial` | `grid-area:initial;` |
| `grid-area:revert` | `grid-area:revert;` |
| `grid-area:revert-layer` | `grid-area:revert-layer;` |
| `grid-area:unset` | `grid-area:unset;` |

### grid-column

| 名称 | 结果 |
|---|---|
| `grid-column:[1/3]` | `grid-column:1/3;` |
| `grid-column:[span_2/auto]` | `grid-column:span 2/auto;` |
| `grid-column:auto` | `grid-column:auto;` |
| `grid-column:$line` | `grid-column:var(--line);` |
| `grid-column:inherit` | `grid-column:inherit;` |
| `grid-column:initial` | `grid-column:initial;` |
| `grid-column:revert` | `grid-column:revert;` |
| `grid-column:revert-layer` | `grid-column:revert-layer;` |
| `grid-column:unset` | `grid-column:unset;` |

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
| `grid-column-start:$line` | `grid-column-start:var(--line);` |
| `grid-column-start:inherit` | `grid-column-start:inherit;` |
| `grid-column-start:initial` | `grid-column-start:initial;` |
| `grid-column-start:revert` | `grid-column-start:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### grid-column-end

| 名称 | 结果 |
|---|---|
| `grid-column-end:1` | `grid-column-end:1;` |
| `grid-column-end:3` | `grid-column-end:3;` |
| `grid-column-end:-1` | `grid-column-end:-1;` |
| `grid-column-end:auto` | `grid-column-end:auto;` |
| `grid-column-end:[span_2]` | `grid-column-end:span 2;` |
| `grid-column-end:$line` | `grid-column-end:var(--line);` |
| `grid-column-end:inherit` | `grid-column-end:inherit;` |
| `grid-column-end:initial` | `grid-column-end:initial;` |
| `grid-column-end:revert` | `grid-column-end:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### grid-row

| 名称 | 结果 |
|---|---|
| `grid-row:[1/3]` | `grid-row:1/3;` |
| `grid-row:[span_2/auto]` | `grid-row:span 2/auto;` |
| `grid-row:auto` | `grid-row:auto;` |
| `grid-row:$line` | `grid-row:var(--line);` |
| `grid-row:inherit` | `grid-row:inherit;` |
| `grid-row:initial` | `grid-row:initial;` |
| `grid-row:revert` | `grid-row:revert;` |
| `grid-row:revert-layer` | `grid-row:revert-layer;` |
| `grid-row:unset` | `grid-row:unset;` |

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
| `grid-row-start:$line` | `grid-row-start:var(--line);` |
| `grid-row-start:inherit` | `grid-row-start:inherit;` |
| `grid-row-start:initial` | `grid-row-start:initial;` |
| `grid-row-start:revert` | `grid-row-start:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### grid-row-end

| 名称 | 结果 |
|---|---|
| `grid-row-end:1` | `grid-row-end:1;` |
| `grid-row-end:3` | `grid-row-end:3;` |
| `grid-row-end:-1` | `grid-row-end:-1;` |
| `grid-row-end:auto` | `grid-row-end:auto;` |
| `grid-row-end:[span_2]` | `grid-row-end:span 2;` |
| `grid-row-end:$line` | `grid-row-end:var(--line);` |
| `grid-row-end:inherit` | `grid-row-end:inherit;` |
| `grid-row-end:initial` | `grid-row-end:initial;` |
| `grid-row-end:revert` | `grid-row-end:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### item-direction · experimental · direct

> CSS Grid Level 3 item-flow controls have limited browser support.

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

### item-track · experimental · direct

> CSS Grid Level 3 item-flow controls have limited browser support.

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

### item-wrap · experimental · direct

> CSS Grid Level 3 item-flow controls have limited browser support.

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

### item-cross · experimental · direct

> CSS Grid Level 3 item-flow controls have limited browser support.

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

### item-pack · experimental · direct

> CSS Grid Level 3 item-flow controls have limited browser support.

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
| `justify-content:space-between` | `justify-content:space-between;` |
| `justify-content:space-around` | `justify-content:space-around;` |
| `justify-content:space-evenly` | `justify-content:space-evenly;` |
| … | Storybook 展示剩余 8 条生成示例 |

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
| … | Storybook 展示剩余 5 条生成示例 |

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
| … | Storybook 展示剩余 5 条生成示例 |

### align-content

| 名称 | 结果 |
|---|---|
| `align-content:center` | `align-content:center;` |
| `align-content:start` | `align-content:flex-start;` |
| `align-content:end` | `align-content:flex-end;` |
| `align-content:normal` | `align-content:normal;` |
| `align-content:space-between` | `align-content:space-between;` |
| `align-content:space-around` | `align-content:space-around;` |
| `align-content:space-evenly` | `align-content:space-evenly;` |
| `align-content:baseline` | `align-content:baseline;` |
| `align-content:stretch` | `align-content:stretch;` |
| … | Storybook 展示剩余 7 条生成示例 |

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
| … | Storybook 展示剩余 6 条生成示例 |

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
| … | Storybook 展示剩余 7 条生成示例 |

### place-content

| 名称 | 结果 |
|---|---|
| `place-content:center` | `place-content:center;` |
| `place-content:safe-center` | `place-content:safe center;` |
| `place-content:start` | `place-content:start;` |
| `place-content:end` | `place-content:end;` |
| `place-content:safe-end` | `place-content:safe end;` |
| `place-content:space-between` | `place-content:space-between;` |
| `place-content:space-around` | `place-content:space-around;` |
| `place-content:space-evenly` | `place-content:space-evenly;` |
| `place-content:stretch` | `place-content:stretch;` |
| … | Storybook 展示剩余 7 条生成示例 |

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
| … | Storybook 展示剩余 5 条生成示例 |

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
| … | Storybook 展示剩余 5 条生成示例 |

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
| … | Storybook 展示剩余 24 条生成示例 |

### rule · experimental · direct

> CSS gap decorations are a draft feature with limited browser support.

| 名称 | 结果 |
|---|---|
| `rule:[2px_solid_red]` | `rule:2px solid red;` |
| `rule:[thin_dashed_currentColor]` | `rule:thin dashed currentColor;` |
| `rule:[repeat(2,_1px_solid_red,_3px_dotted_blue)]` | `rule:repeat(2, 1px solid red, 3px dotted blue);` |
| `rule:$rule` | `rule:var(--rule);` |
| `rule:inherit` | `rule:inherit;` |
| `rule:initial` | `rule:initial;` |
| `rule:revert` | `rule:revert;` |
| `rule:revert-layer` | `rule:revert-layer;` |
| `rule:unset` | `rule:unset;` |
| … | Storybook 展示剩余 18 条生成示例 |

### rule-break · experimental · direct

> CSS gap decorations are a draft feature with limited browser support.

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
| `rule-column-break:normal` | `column-rule-break:normal;` |
| … | Storybook 展示剩余 15 条生成示例 |

### rule-color · experimental · direct

> CSS gap decorations are a draft feature with limited browser support.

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
| … | Storybook 展示剩余 1155 条生成示例 |

### rule-inset · experimental · direct

> CSS gap decorations are a draft feature with limited browser support.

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
| … | Storybook 展示剩余 33 条生成示例 |

### rule-inset-cap · experimental · direct

> CSS gap decorations are a draft feature with limited browser support.

| 名称 | 结果 |
|---|---|
| `rule-inset-cap:0` | `rule-inset-cap:0;` |
| `rule-inset-cap:1` | `rule-inset-cap:calc(var(--spacing) * 1);` |
| `rule-inset-cap:1x` | `rule-inset-cap:var(--spacing-1x);` |
| `rule-inset-cap:2` | `rule-inset-cap:calc(var(--spacing) * 2);` |
| `rule-inset-cap:[10%]` | `rule-inset-cap:10%;` |
| `rule-inset-cap:[-5px]` | `rule-inset-cap:-5px;` |
| `rule-inset-cap:[2px]` | `rule-inset-cap:2px;` |
| `rule-inset-cap:$inset` | `rule-inset-cap:var(--inset);` |
| `rule-inset-cap:overlap-join` | `rule-inset-cap:overlap-join;` |
| … | Storybook 展示剩余 36 条生成示例 |

### rule-inset-junction · experimental · direct

> CSS gap decorations are a draft feature with limited browser support.

| 名称 | 结果 |
|---|---|
| `rule-inset-junction:0` | `rule-inset-junction:0;` |
| `rule-inset-junction:1` | `rule-inset-junction:calc(var(--spacing) * 1);` |
| `rule-inset-junction:1x` | `rule-inset-junction:var(--spacing-1x);` |
| `rule-inset-junction:2` | `rule-inset-junction:calc(var(--spacing) * 2);` |
| `rule-inset-junction:[10%]` | `rule-inset-junction:10%;` |
| `rule-inset-junction:[-5px]` | `rule-inset-junction:-5px;` |
| `rule-inset-junction:[2px]` | `rule-inset-junction:2px;` |
| `rule-inset-junction:$inset` | `rule-inset-junction:var(--inset);` |
| `rule-inset-junction:overlap-join` | `rule-inset-junction:overlap-join;` |
| … | Storybook 展示剩余 36 条生成示例 |

### rule-inset-start · experimental · direct

> CSS gap decorations are a draft feature with limited browser support.

| 名称 | 结果 |
|---|---|
| `rule-inset-start:0` | `rule-inset-start:0;` |
| `rule-inset-start:1` | `rule-inset-start:calc(var(--spacing) * 1);` |
| `rule-inset-start:1x` | `rule-inset-start:var(--spacing-1x);` |
| `rule-inset-start:2` | `rule-inset-start:calc(var(--spacing) * 2);` |
| `rule-inset-start:[10%]` | `rule-inset-start:10%;` |
| `rule-inset-start:[-5px]` | `rule-inset-start:-5px;` |
| `rule-inset-start:[2px]` | `rule-inset-start:2px;` |
| `rule-inset-start:$inset` | `rule-inset-start:var(--inset);` |
| `rule-inset-start:overlap-join` | `rule-inset-start:overlap-join;` |
| … | Storybook 展示剩余 33 条生成示例 |

### rule-inset-end · experimental · direct

> CSS gap decorations are a draft feature with limited browser support.

| 名称 | 结果 |
|---|---|
| `rule-inset-end:0` | `rule-inset-end:0;` |
| `rule-inset-end:1` | `rule-inset-end:calc(var(--spacing) * 1);` |
| `rule-inset-end:1x` | `rule-inset-end:var(--spacing-1x);` |
| `rule-inset-end:2` | `rule-inset-end:calc(var(--spacing) * 2);` |
| `rule-inset-end:[10%]` | `rule-inset-end:10%;` |
| `rule-inset-end:[-5px]` | `rule-inset-end:-5px;` |
| `rule-inset-end:[2px]` | `rule-inset-end:2px;` |
| `rule-inset-end:$inset` | `rule-inset-end:var(--inset);` |
| `rule-inset-end:overlap-join` | `rule-inset-end:overlap-join;` |
| … | Storybook 展示剩余 33 条生成示例 |

### rule-overlap · experimental · direct

> CSS gap decorations are a draft feature with limited browser support.

| 名称 | 结果 |
|---|---|
| `rule-overlap:row-over-column` | `rule-overlap:row-over-column;` |
| `rule-overlap:column-over-row` | `rule-overlap:column-over-row;` |
| `rule-overlap:inherit` | `rule-overlap:inherit;` |
| `rule-overlap:initial` | `rule-overlap:initial;` |
| `rule-overlap:revert` | `rule-overlap:revert;` |
| `rule-overlap:revert-layer` | `rule-overlap:revert-layer;` |
| `rule-overlap:unset` | `rule-overlap:unset;` |

### rule-style · experimental · direct

> CSS gap decorations are a draft feature with limited browser support.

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
| … | Storybook 展示剩余 45 条生成示例 |

### rule-visibility-items · experimental · direct

> CSS gap decorations are a draft feature with limited browser support.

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
| … | Storybook 展示剩余 21 条生成示例 |

### rule-width · experimental · direct

> CSS gap decorations are a draft feature with limited browser support.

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
| … | Storybook 展示剩余 30 条生成示例 |

## gradients

### background-gradient · stable · composer

| 名称 | 结果 |
|---|---|
| `bg-g:linear` | `background-image:linear-gradient(var(--T-g-bg-linear,var(--T-g-linear,)) var(--T-g-bg-in,var(--T-g-in,in oklab))var(--T-g-bg-1-position,var(--T-g-1-position,, var(--T-g-bg-1-color,var(--T-g-1-color,transparent)) var(--T-g-bg-1-at-position,var(--T-g-1-at-position,0%))))var(--T-g-bg-2-position,var(--T-g-2-position,))var(--T-g-bg-3-position,var(--T-g-3-position,))var(--T-g-bg-4-position,var(--T-g-4-position,))var(--T-g-bg-5-position,var(--T-g-5-position,))var(--T-g-bg-6-position,var(--T-g-6-position,))var(--T-g-bg-7-position,var(--T-g-7-position,))var(--T-g-bg-8-position,var(--T-g-8-position,))var(--T-g-bg-9-position,var(--T-g-9-position,, var(--T-g-bg-9-color,var(--T-g-9-color,transparent)) var(--T-g-bg-9-at-position,var(--T-g-9-at-position,100%)))));` |
| `bg-g:radial` | `background-image:radial-gradient(var(--T-g-bg-shape,var(--T-g-shape,)) var(--T-g-bg-at,var(--T-g-at,)) var(--T-g-bg-in,var(--T-g-in,in oklab))var(--T-g-bg-1-position,var(--T-g-1-position,, var(--T-g-bg-1-color,var(--T-g-1-color,transparent)) var(--T-g-bg-1-at-position,var(--T-g-1-at-position,0%))))var(--T-g-bg-2-position,var(--T-g-2-position,))var(--T-g-bg-3-position,var(--T-g-3-position,))var(--T-g-bg-4-position,var(--T-g-4-position,))var(--T-g-bg-5-position,var(--T-g-5-position,))var(--T-g-bg-6-position,var(--T-g-6-position,))var(--T-g-bg-7-position,var(--T-g-7-position,))var(--T-g-bg-8-position,var(--T-g-8-position,))var(--T-g-bg-9-position,var(--T-g-9-position,, var(--T-g-bg-9-color,var(--T-g-9-color,transparent)) var(--T-g-bg-9-at-position,var(--T-g-9-at-position,100%)))));` |
| `bg-g:conic` | `background-image:conic-gradient(var(--T-g-bg-conic,var(--T-g-conic,)) var(--T-g-bg-pivot,var(--T-g-pivot,)) var(--T-g-bg-in,var(--T-g-in,in oklab))var(--T-g-bg-1-angle,var(--T-g-1-angle,, var(--T-g-bg-1-color,var(--T-g-1-color,transparent)) var(--T-g-bg-1-at-angle,var(--T-g-1-at-angle,0%))))var(--T-g-bg-2-angle,var(--T-g-2-angle,))var(--T-g-bg-3-angle,var(--T-g-3-angle,))var(--T-g-bg-4-angle,var(--T-g-4-angle,))var(--T-g-bg-5-angle,var(--T-g-5-angle,))var(--T-g-bg-6-angle,var(--T-g-6-angle,))var(--T-g-bg-7-angle,var(--T-g-7-angle,))var(--T-g-bg-8-angle,var(--T-g-8-angle,))var(--T-g-bg-9-angle,var(--T-g-9-angle,, var(--T-g-bg-9-color,var(--T-g-9-color,transparent)) var(--T-g-bg-9-at-angle,var(--T-g-9-at-angle,100%)))));` |
| `bg-g:repeating-linear` | `background-image:repeating-linear-gradient(var(--T-g-bg-linear,var(--T-g-linear,)) var(--T-g-bg-in,var(--T-g-in,in oklab))var(--T-g-bg-1-position,var(--T-g-1-position,, var(--T-g-bg-1-color,var(--T-g-1-color,transparent)) var(--T-g-bg-1-at-position,var(--T-g-1-at-position,0%))))var(--T-g-bg-2-position,var(--T-g-2-position,))var(--T-g-bg-3-position,var(--T-g-3-position,))var(--T-g-bg-4-position,var(--T-g-4-position,))var(--T-g-bg-5-position,var(--T-g-5-position,))var(--T-g-bg-6-position,var(--T-g-6-position,))var(--T-g-bg-7-position,var(--T-g-7-position,))var(--T-g-bg-8-position,var(--T-g-8-position,))var(--T-g-bg-9-position,var(--T-g-9-position,, var(--T-g-bg-9-color,var(--T-g-9-color,transparent)) var(--T-g-bg-9-at-position,var(--T-g-9-at-position,100%)))));` |
| `bg-g:repeating-radial` | `background-image:repeating-radial-gradient(var(--T-g-bg-shape,var(--T-g-shape,)) var(--T-g-bg-at,var(--T-g-at,)) var(--T-g-bg-in,var(--T-g-in,in oklab))var(--T-g-bg-1-position,var(--T-g-1-position,, var(--T-g-bg-1-color,var(--T-g-1-color,transparent)) var(--T-g-bg-1-at-position,var(--T-g-1-at-position,0%))))var(--T-g-bg-2-position,var(--T-g-2-position,))var(--T-g-bg-3-position,var(--T-g-3-position,))var(--T-g-bg-4-position,var(--T-g-4-position,))var(--T-g-bg-5-position,var(--T-g-5-position,))var(--T-g-bg-6-position,var(--T-g-6-position,))var(--T-g-bg-7-position,var(--T-g-7-position,))var(--T-g-bg-8-position,var(--T-g-8-position,))var(--T-g-bg-9-position,var(--T-g-9-position,, var(--T-g-bg-9-color,var(--T-g-9-color,transparent)) var(--T-g-bg-9-at-position,var(--T-g-9-at-position,100%)))));` |
| `bg-g:repeating-conic` | `background-image:repeating-conic-gradient(var(--T-g-bg-conic,var(--T-g-conic,)) var(--T-g-bg-pivot,var(--T-g-pivot,)) var(--T-g-bg-in,var(--T-g-in,in oklab))var(--T-g-bg-1-angle,var(--T-g-1-angle,, var(--T-g-bg-1-color,var(--T-g-1-color,transparent)) var(--T-g-bg-1-at-angle,var(--T-g-1-at-angle,0%))))var(--T-g-bg-2-angle,var(--T-g-2-angle,))var(--T-g-bg-3-angle,var(--T-g-3-angle,))var(--T-g-bg-4-angle,var(--T-g-4-angle,))var(--T-g-bg-5-angle,var(--T-g-5-angle,))var(--T-g-bg-6-angle,var(--T-g-6-angle,))var(--T-g-bg-7-angle,var(--T-g-7-angle,))var(--T-g-bg-8-angle,var(--T-g-8-angle,))var(--T-g-bg-9-angle,var(--T-g-9-angle,, var(--T-g-bg-9-color,var(--T-g-9-color,transparent)) var(--T-g-bg-9-at-angle,var(--T-g-9-at-angle,100%)))));` |
| `g-to:top` | `--T-g-linear:to top;` |
| `g-to:right` | `--T-g-linear:to right;` |
| `g-to:bottom` | `--T-g-linear:to bottom;` |
| … | Storybook 展示剩余 561 条生成示例 |

### border-gradient · stable · composer

| 名称 | 结果 |
|---|---|
| `border-g:linear` | `border-image-source:linear-gradient(var(--T-g-border-linear,var(--T-g-linear,)) var(--T-g-border-in,var(--T-g-in,in oklab))var(--T-g-border-1-position,var(--T-g-1-position,, var(--T-g-border-1-color,var(--T-g-1-color,transparent)) var(--T-g-border-1-at-position,var(--T-g-1-at-position,0%))))var(--T-g-border-2-position,var(--T-g-2-position,))var(--T-g-border-3-position,var(--T-g-3-position,))var(--T-g-border-4-position,var(--T-g-4-position,))var(--T-g-border-5-position,var(--T-g-5-position,))var(--T-g-border-6-position,var(--T-g-6-position,))var(--T-g-border-7-position,var(--T-g-7-position,))var(--T-g-border-8-position,var(--T-g-8-position,))var(--T-g-border-9-position,var(--T-g-9-position,, var(--T-g-border-9-color,var(--T-g-9-color,transparent)) var(--T-g-border-9-at-position,var(--T-g-9-at-position,100%)))));` |
| `border-g:radial` | `border-image-source:radial-gradient(var(--T-g-border-shape,var(--T-g-shape,)) var(--T-g-border-at,var(--T-g-at,)) var(--T-g-border-in,var(--T-g-in,in oklab))var(--T-g-border-1-position,var(--T-g-1-position,, var(--T-g-border-1-color,var(--T-g-1-color,transparent)) var(--T-g-border-1-at-position,var(--T-g-1-at-position,0%))))var(--T-g-border-2-position,var(--T-g-2-position,))var(--T-g-border-3-position,var(--T-g-3-position,))var(--T-g-border-4-position,var(--T-g-4-position,))var(--T-g-border-5-position,var(--T-g-5-position,))var(--T-g-border-6-position,var(--T-g-6-position,))var(--T-g-border-7-position,var(--T-g-7-position,))var(--T-g-border-8-position,var(--T-g-8-position,))var(--T-g-border-9-position,var(--T-g-9-position,, var(--T-g-border-9-color,var(--T-g-9-color,transparent)) var(--T-g-border-9-at-position,var(--T-g-9-at-position,100%)))));` |
| `border-g:conic` | `border-image-source:conic-gradient(var(--T-g-border-conic,var(--T-g-conic,)) var(--T-g-border-pivot,var(--T-g-pivot,)) var(--T-g-border-in,var(--T-g-in,in oklab))var(--T-g-border-1-angle,var(--T-g-1-angle,, var(--T-g-border-1-color,var(--T-g-1-color,transparent)) var(--T-g-border-1-at-angle,var(--T-g-1-at-angle,0%))))var(--T-g-border-2-angle,var(--T-g-2-angle,))var(--T-g-border-3-angle,var(--T-g-3-angle,))var(--T-g-border-4-angle,var(--T-g-4-angle,))var(--T-g-border-5-angle,var(--T-g-5-angle,))var(--T-g-border-6-angle,var(--T-g-6-angle,))var(--T-g-border-7-angle,var(--T-g-7-angle,))var(--T-g-border-8-angle,var(--T-g-8-angle,))var(--T-g-border-9-angle,var(--T-g-9-angle,, var(--T-g-border-9-color,var(--T-g-9-color,transparent)) var(--T-g-border-9-at-angle,var(--T-g-9-at-angle,100%)))));` |
| `border-g:repeating-linear` | `border-image-source:repeating-linear-gradient(var(--T-g-border-linear,var(--T-g-linear,)) var(--T-g-border-in,var(--T-g-in,in oklab))var(--T-g-border-1-position,var(--T-g-1-position,, var(--T-g-border-1-color,var(--T-g-1-color,transparent)) var(--T-g-border-1-at-position,var(--T-g-1-at-position,0%))))var(--T-g-border-2-position,var(--T-g-2-position,))var(--T-g-border-3-position,var(--T-g-3-position,))var(--T-g-border-4-position,var(--T-g-4-position,))var(--T-g-border-5-position,var(--T-g-5-position,))var(--T-g-border-6-position,var(--T-g-6-position,))var(--T-g-border-7-position,var(--T-g-7-position,))var(--T-g-border-8-position,var(--T-g-8-position,))var(--T-g-border-9-position,var(--T-g-9-position,, var(--T-g-border-9-color,var(--T-g-9-color,transparent)) var(--T-g-border-9-at-position,var(--T-g-9-at-position,100%)))));` |
| `border-g:repeating-radial` | `border-image-source:repeating-radial-gradient(var(--T-g-border-shape,var(--T-g-shape,)) var(--T-g-border-at,var(--T-g-at,)) var(--T-g-border-in,var(--T-g-in,in oklab))var(--T-g-border-1-position,var(--T-g-1-position,, var(--T-g-border-1-color,var(--T-g-1-color,transparent)) var(--T-g-border-1-at-position,var(--T-g-1-at-position,0%))))var(--T-g-border-2-position,var(--T-g-2-position,))var(--T-g-border-3-position,var(--T-g-3-position,))var(--T-g-border-4-position,var(--T-g-4-position,))var(--T-g-border-5-position,var(--T-g-5-position,))var(--T-g-border-6-position,var(--T-g-6-position,))var(--T-g-border-7-position,var(--T-g-7-position,))var(--T-g-border-8-position,var(--T-g-8-position,))var(--T-g-border-9-position,var(--T-g-9-position,, var(--T-g-border-9-color,var(--T-g-9-color,transparent)) var(--T-g-border-9-at-position,var(--T-g-9-at-position,100%)))));` |
| `border-g:repeating-conic` | `border-image-source:repeating-conic-gradient(var(--T-g-border-conic,var(--T-g-conic,)) var(--T-g-border-pivot,var(--T-g-pivot,)) var(--T-g-border-in,var(--T-g-in,in oklab))var(--T-g-border-1-angle,var(--T-g-1-angle,, var(--T-g-border-1-color,var(--T-g-1-color,transparent)) var(--T-g-border-1-at-angle,var(--T-g-1-at-angle,0%))))var(--T-g-border-2-angle,var(--T-g-2-angle,))var(--T-g-border-3-angle,var(--T-g-3-angle,))var(--T-g-border-4-angle,var(--T-g-4-angle,))var(--T-g-border-5-angle,var(--T-g-5-angle,))var(--T-g-border-6-angle,var(--T-g-6-angle,))var(--T-g-border-7-angle,var(--T-g-7-angle,))var(--T-g-border-8-angle,var(--T-g-8-angle,))var(--T-g-border-9-angle,var(--T-g-9-angle,, var(--T-g-border-9-color,var(--T-g-9-color,transparent)) var(--T-g-border-9-at-angle,var(--T-g-9-at-angle,100%)))));` |
| `border-g-to:top` | `--T-g-border-linear:to top;` |
| `border-g-to:right` | `--T-g-border-linear:to right;` |
| `border-g-to:bottom` | `--T-g-border-linear:to bottom;` |
| … | Storybook 展示剩余 279 条生成示例 |

### mask-gradient · stable · composer

| 名称 | 结果 |
|---|---|
| `mask-g:linear` | `mask-image:linear-gradient(var(--T-g-mask-linear-direction,var(--T-g-linear,)) var(--T-g-mask-in,var(--T-g-in,in oklab))var(--T-g-mask-1-position,var(--T-g-1-position,, var(--T-g-mask-1-color,var(--T-g-1-color,transparent)) var(--T-g-mask-1-at-position,var(--T-g-1-at-position,0%))))var(--T-g-mask-2-position,var(--T-g-2-position,))var(--T-g-mask-3-position,var(--T-g-3-position,))var(--T-g-mask-4-position,var(--T-g-4-position,))var(--T-g-mask-5-position,var(--T-g-5-position,))var(--T-g-mask-6-position,var(--T-g-6-position,))var(--T-g-mask-7-position,var(--T-g-7-position,))var(--T-g-mask-8-position,var(--T-g-8-position,))var(--T-g-mask-9-position,var(--T-g-9-position,, var(--T-g-mask-9-color,var(--T-g-9-color,transparent)) var(--T-g-mask-9-at-position,var(--T-g-9-at-position,100%)))));` |
| `mask-g:radial` | `mask-image:radial-gradient(var(--T-g-mask-shape,var(--T-g-shape,)) var(--T-g-mask-at,var(--T-g-at,)) var(--T-g-mask-in,var(--T-g-in,in oklab))var(--T-g-mask-1-position,var(--T-g-1-position,, var(--T-g-mask-1-color,var(--T-g-1-color,transparent)) var(--T-g-mask-1-at-position,var(--T-g-1-at-position,0%))))var(--T-g-mask-2-position,var(--T-g-2-position,))var(--T-g-mask-3-position,var(--T-g-3-position,))var(--T-g-mask-4-position,var(--T-g-4-position,))var(--T-g-mask-5-position,var(--T-g-5-position,))var(--T-g-mask-6-position,var(--T-g-6-position,))var(--T-g-mask-7-position,var(--T-g-7-position,))var(--T-g-mask-8-position,var(--T-g-8-position,))var(--T-g-mask-9-position,var(--T-g-9-position,, var(--T-g-mask-9-color,var(--T-g-9-color,transparent)) var(--T-g-mask-9-at-position,var(--T-g-9-at-position,100%)))));` |
| `mask-g:conic` | `mask-image:conic-gradient(var(--T-g-mask-conic-start,var(--T-g-conic,)) var(--T-g-mask-pivot,var(--T-g-pivot,)) var(--T-g-mask-in,var(--T-g-in,in oklab))var(--T-g-mask-1-angle,var(--T-g-1-angle,, var(--T-g-mask-1-color,var(--T-g-1-color,transparent)) var(--T-g-mask-1-at-angle,var(--T-g-1-at-angle,0%))))var(--T-g-mask-2-angle,var(--T-g-2-angle,))var(--T-g-mask-3-angle,var(--T-g-3-angle,))var(--T-g-mask-4-angle,var(--T-g-4-angle,))var(--T-g-mask-5-angle,var(--T-g-5-angle,))var(--T-g-mask-6-angle,var(--T-g-6-angle,))var(--T-g-mask-7-angle,var(--T-g-7-angle,))var(--T-g-mask-8-angle,var(--T-g-8-angle,))var(--T-g-mask-9-angle,var(--T-g-9-angle,, var(--T-g-mask-9-color,var(--T-g-9-color,transparent)) var(--T-g-mask-9-at-angle,var(--T-g-9-at-angle,100%)))));` |
| `mask-g-linear` | `mask-image:var(--T-g-mask-linear,linear-gradient(#fff, #fff)), var(--T-g-mask-radial,linear-gradient(#fff, #fff)), var(--T-g-mask-conic,linear-gradient(#fff, #fff));mask-composite:intersect;--T-g-mask-linear:linear-gradient(var(--T-g-mask-linear-linear,var(--T-g-mask-linear-direction,var(--T-g-linear,))) var(--T-g-mask-linear-in,var(--T-g-mask-in,var(--T-g-in,in oklab)))var(--T-g-mask-linear-1-position,var(--T-g-mask-1-position,var(--T-g-1-position,, var(--T-g-mask-linear-1-color,var(--T-g-mask-1-color,var(--T-g-1-color,transparent))) var(--T-g-mask-linear-1-at-position,var(--T-g-mask-1-at-position,var(--T-g-1-at-position,0%))))))var(--T-g-mask-linear-2-position,var(--T-g-mask-2-position,var(--T-g-2-position,)))var(--T-g-mask-linear-3-position,var(--T-g-mask-3-position,var(--T-g-3-position,)))var(--T-g-mask-linear-4-position,var(--T-g-mask-4-position,var(--T-g-4-position,)))var(--T-g-mask-linear-5-position,var(--T-g-mask-5-position,var(--T-g-5-position,)))var(--T-g-mask-linear-6-position,var(--T-g-mask-6-position,var(--T-g-6-position,)))var(--T-g-mask-linear-7-position,var(--T-g-mask-7-position,var(--T-g-7-position,)))var(--T-g-mask-linear-8-position,var(--T-g-mask-8-position,var(--T-g-8-position,)))var(--T-g-mask-linear-9-position,var(--T-g-mask-9-position,var(--T-g-9-position,, var(--T-g-mask-linear-9-color,var(--T-g-mask-9-color,var(--T-g-9-color,transparent))) var(--T-g-mask-linear-9-at-position,var(--T-g-mask-9-at-position,var(--T-g-9-at-position,100%)))))));` |
| `mask-g-radial` | `mask-image:var(--T-g-mask-linear,linear-gradient(#fff, #fff)), var(--T-g-mask-radial,linear-gradient(#fff, #fff)), var(--T-g-mask-conic,linear-gradient(#fff, #fff));mask-composite:intersect;--T-g-mask-radial:radial-gradient(var(--T-g-mask-radial-shape,var(--T-g-mask-shape,var(--T-g-shape,))) var(--T-g-mask-radial-at,var(--T-g-mask-at,var(--T-g-at,))) var(--T-g-mask-radial-in,var(--T-g-mask-in,var(--T-g-in,in oklab)))var(--T-g-mask-radial-1-position,var(--T-g-mask-1-position,var(--T-g-1-position,, var(--T-g-mask-radial-1-color,var(--T-g-mask-1-color,var(--T-g-1-color,transparent))) var(--T-g-mask-radial-1-at-position,var(--T-g-mask-1-at-position,var(--T-g-1-at-position,0%))))))var(--T-g-mask-radial-2-position,var(--T-g-mask-2-position,var(--T-g-2-position,)))var(--T-g-mask-radial-3-position,var(--T-g-mask-3-position,var(--T-g-3-position,)))var(--T-g-mask-radial-4-position,var(--T-g-mask-4-position,var(--T-g-4-position,)))var(--T-g-mask-radial-5-position,var(--T-g-mask-5-position,var(--T-g-5-position,)))var(--T-g-mask-radial-6-position,var(--T-g-mask-6-position,var(--T-g-6-position,)))var(--T-g-mask-radial-7-position,var(--T-g-mask-7-position,var(--T-g-7-position,)))var(--T-g-mask-radial-8-position,var(--T-g-mask-8-position,var(--T-g-8-position,)))var(--T-g-mask-radial-9-position,var(--T-g-mask-9-position,var(--T-g-9-position,, var(--T-g-mask-radial-9-color,var(--T-g-mask-9-color,var(--T-g-9-color,transparent))) var(--T-g-mask-radial-9-at-position,var(--T-g-mask-9-at-position,var(--T-g-9-at-position,100%)))))));` |
| `mask-g-conic` | `mask-image:var(--T-g-mask-linear,linear-gradient(#fff, #fff)), var(--T-g-mask-radial,linear-gradient(#fff, #fff)), var(--T-g-mask-conic,linear-gradient(#fff, #fff));mask-composite:intersect;--T-g-mask-conic:conic-gradient(var(--T-g-mask-conic-conic,var(--T-g-mask-conic-start,var(--T-g-conic,))) var(--T-g-mask-conic-pivot,var(--T-g-mask-pivot,var(--T-g-pivot,))) var(--T-g-mask-conic-in,var(--T-g-mask-in,var(--T-g-in,in oklab)))var(--T-g-mask-conic-1-angle,var(--T-g-mask-1-angle,var(--T-g-1-angle,, var(--T-g-mask-conic-1-color,var(--T-g-mask-1-color,var(--T-g-1-color,transparent))) var(--T-g-mask-conic-1-at-angle,var(--T-g-mask-1-at-angle,var(--T-g-1-at-angle,0%))))))var(--T-g-mask-conic-2-angle,var(--T-g-mask-2-angle,var(--T-g-2-angle,)))var(--T-g-mask-conic-3-angle,var(--T-g-mask-3-angle,var(--T-g-3-angle,)))var(--T-g-mask-conic-4-angle,var(--T-g-mask-4-angle,var(--T-g-4-angle,)))var(--T-g-mask-conic-5-angle,var(--T-g-mask-5-angle,var(--T-g-5-angle,)))var(--T-g-mask-conic-6-angle,var(--T-g-mask-6-angle,var(--T-g-6-angle,)))var(--T-g-mask-conic-7-angle,var(--T-g-mask-7-angle,var(--T-g-7-angle,)))var(--T-g-mask-conic-8-angle,var(--T-g-mask-8-angle,var(--T-g-8-angle,)))var(--T-g-mask-conic-9-angle,var(--T-g-mask-9-angle,var(--T-g-9-angle,, var(--T-g-mask-conic-9-color,var(--T-g-mask-9-color,var(--T-g-9-color,transparent))) var(--T-g-mask-conic-9-at-angle,var(--T-g-mask-9-at-angle,var(--T-g-9-at-angle,100%)))))));` |
| `mask-g-to:top` | `--T-g-mask-linear-direction:to top;` |
| `mask-g-to:right` | `--T-g-mask-linear-direction:to right;` |
| `mask-g-to:bottom` | `--T-g-mask-linear-direction:to bottom;` |
| … | Storybook 展示剩余 814 条生成示例 |

### mask-edges · stable · composer

| 名称 | 结果 |
|---|---|
| `mask-t-1-color:black` | `mask-image:var(--T-mask-l), var(--T-mask-r), var(--T-mask-b), var(--T-mask-t);mask-composite:intersect;--T-mask-t:linear-gradient(to top, var(--T-mask-t-1-color) var(--T-mask-t-1-position), var(--T-mask-t-9-color) var(--T-mask-t-9-position));--T-mask-t-1-color:black;` |
| `mask-t-1-color:transparent` | `mask-image:var(--T-mask-l), var(--T-mask-r), var(--T-mask-b), var(--T-mask-t);mask-composite:intersect;--T-mask-t:linear-gradient(to top, var(--T-mask-t-1-color) var(--T-mask-t-1-position), var(--T-mask-t-9-color) var(--T-mask-t-9-position));--T-mask-t-1-color:transparent;` |
| `mask-t-9-color:black` | `mask-image:var(--T-mask-l), var(--T-mask-r), var(--T-mask-b), var(--T-mask-t);mask-composite:intersect;--T-mask-t:linear-gradient(to top, var(--T-mask-t-1-color) var(--T-mask-t-1-position), var(--T-mask-t-9-color) var(--T-mask-t-9-position));--T-mask-t-9-color:black;` |
| `mask-t-9-color:transparent` | `mask-image:var(--T-mask-l), var(--T-mask-r), var(--T-mask-b), var(--T-mask-t);mask-composite:intersect;--T-mask-t:linear-gradient(to top, var(--T-mask-t-1-color) var(--T-mask-t-1-position), var(--T-mask-t-9-color) var(--T-mask-t-9-position));--T-mask-t-9-color:transparent;` |
| `mask-b-1-color:black` | `mask-image:var(--T-mask-l), var(--T-mask-r), var(--T-mask-b), var(--T-mask-t);mask-composite:intersect;--T-mask-b:linear-gradient(to bottom, var(--T-mask-b-1-color) var(--T-mask-b-1-position), var(--T-mask-b-9-color) var(--T-mask-b-9-position));--T-mask-b-1-color:black;` |
| `mask-b-1-color:transparent` | `mask-image:var(--T-mask-l), var(--T-mask-r), var(--T-mask-b), var(--T-mask-t);mask-composite:intersect;--T-mask-b:linear-gradient(to bottom, var(--T-mask-b-1-color) var(--T-mask-b-1-position), var(--T-mask-b-9-color) var(--T-mask-b-9-position));--T-mask-b-1-color:transparent;` |
| `mask-b-9-color:black` | `mask-image:var(--T-mask-l), var(--T-mask-r), var(--T-mask-b), var(--T-mask-t);mask-composite:intersect;--T-mask-b:linear-gradient(to bottom, var(--T-mask-b-1-color) var(--T-mask-b-1-position), var(--T-mask-b-9-color) var(--T-mask-b-9-position));--T-mask-b-9-color:black;` |
| `mask-b-9-color:transparent` | `mask-image:var(--T-mask-l), var(--T-mask-r), var(--T-mask-b), var(--T-mask-t);mask-composite:intersect;--T-mask-b:linear-gradient(to bottom, var(--T-mask-b-1-color) var(--T-mask-b-1-position), var(--T-mask-b-9-color) var(--T-mask-b-9-position));--T-mask-b-9-color:transparent;` |
| `mask-l-1-color:black` | `mask-image:var(--T-mask-l), var(--T-mask-r), var(--T-mask-b), var(--T-mask-t);mask-composite:intersect;--T-mask-l:linear-gradient(to left, var(--T-mask-l-1-color) var(--T-mask-l-1-position), var(--T-mask-l-9-color) var(--T-mask-l-9-position));--T-mask-l-1-color:black;` |
| … | Storybook 展示剩余 51 条生成示例 |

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
| … | Storybook 展示剩余 382 条生成示例 |

### background-image

| 名称 | 结果 |
|---|---|
| `bg-image:none` | `background-image:none;` |
| `bg-image:[url(image.svg)]` | `background-image:url(image.svg);` |
| `bg-image:$image` | `background-image:var(--image);` |
| `bg-image:inherit` | `background-image:inherit;` |
| `bg-image:initial` | `background-image:initial;` |
| `bg-image:revert` | `background-image:revert;` |
| `bg-image:revert-layer` | `background-image:revert-layer;` |
| `bg-image:unset` | `background-image:unset;` |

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
| … | Storybook 展示剩余 9 条生成示例 |

### background-size

| 名称 | 结果 |
|---|---|
| `bg-size:auto` | `background-size:auto;` |
| `bg-size:cover` | `background-size:cover;` |
| `bg-size:contain` | `background-size:contain;` |
| `bg-size:full` | `background-size:100%;` |
| `bg-size:50%` | `background-size:50%;` |
| `bg-size:100px` | `background-size:100px;` |
| `bg-size:[120px_60px]` | `background-size:120px 60px;` |
| `bg-size:$size` | `background-size:var(--size);` |
| `bg-size:inherit` | `background-size:inherit;` |
| … | Storybook 展示剩余 4 条生成示例 |

### background-repeat

| 名称 | 结果 |
|---|---|
| `bg-repeat:repeat` | `background-repeat:repeat;` |
| `bg-repeat:repeat-x` | `background-repeat:repeat-x;` |
| `bg-repeat:repeat-y` | `background-repeat:repeat-y;` |
| `bg-repeat:no-repeat` | `background-repeat:no-repeat;` |
| `bg-repeat:space` | `background-repeat:space;` |
| `bg-repeat:round` | `background-repeat:round;` |
| `bg-repeat:[repeat_space]` | `background-repeat:repeat space;` |
| `bg-repeat:$repeat` | `background-repeat:var(--repeat);` |
| `bg-repeat:inherit` | `background-repeat:inherit;` |
| … | Storybook 展示剩余 4 条生成示例 |

### background-attachment

| 名称 | 结果 |
|---|---|
| `bg-attachment:fixed` | `background-attachment:fixed;` |
| `bg-attachment:local` | `background-attachment:local;` |
| `bg-attachment:scroll` | `background-attachment:scroll;` |
| `bg-attachment:[local]` | `background-attachment:local;` |
| `bg-attachment:$attachment` | `background-attachment:var(--attachment);` |
| `bg-attachment:inherit` | `background-attachment:inherit;` |
| `bg-attachment:initial` | `background-attachment:initial;` |
| `bg-attachment:revert` | `background-attachment:revert;` |
| `bg-attachment:revert-layer` | `background-attachment:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### background-origin

| 名称 | 结果 |
|---|---|
| `bg-origin:border-box` | `background-origin:border-box;` |
| `bg-origin:padding-box` | `background-origin:padding-box;` |
| `bg-origin:content-box` | `background-origin:content-box;` |
| `bg-origin:[content-box]` | `background-origin:content-box;` |
| `bg-origin:$origin` | `background-origin:var(--origin);` |
| `bg-origin:inherit` | `background-origin:inherit;` |
| `bg-origin:initial` | `background-origin:initial;` |
| `bg-origin:revert` | `background-origin:revert;` |
| `bg-origin:revert-layer` | `background-origin:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### background-clip

| 名称 | 结果 |
|---|---|
| `bg-clip:border-box` | `background-clip:border-box;` |
| `bg-clip:padding-box` | `background-clip:padding-box;` |
| `bg-clip:content-box` | `background-clip:content-box;` |
| `bg-clip:text` | `background-clip:text;` |
| `bg-clip:[content-box]` | `background-clip:content-box;` |
| `bg-clip:$clip` | `background-clip:var(--clip);` |
| `bg-clip:inherit` | `background-clip:inherit;` |
| `bg-clip:initial` | `background-clip:initial;` |
| `bg-clip:revert` | `background-clip:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

## masking

### clip-path

| 名称 | 结果 |
|---|---|
| `clip-path:none` | `clip-path:none;` |
| `clip-path:[circle(50%)]` | `clip-path:circle(50%);` |
| `clip-path:[inset(10%)]` | `clip-path:inset(10%);` |
| `clip-path:[polygon(0_0,100%_0,50%_100%)]` | `clip-path:polygon(0 0,100% 0,50% 100%);` |
| `clip-path:$value` | `clip-path:var(--value);` |
| `clip-path:inherit` | `clip-path:inherit;` |
| `clip-path:initial` | `clip-path:initial;` |
| `clip-path:revert` | `clip-path:revert;` |
| `clip-path:revert-layer` | `clip-path:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### mask-image

| 名称 | 结果 |
|---|---|
| `mask-image:none` | `mask-image:none;` |
| `mask-image:[url(mask.svg)]` | `mask-image:url(mask.svg);` |
| `mask-image:$image` | `mask-image:var(--image);` |
| `mask-image:inherit` | `mask-image:inherit;` |
| `mask-image:initial` | `mask-image:initial;` |
| `mask-image:revert` | `mask-image:revert;` |
| `mask-image:revert-layer` | `mask-image:revert-layer;` |
| `mask-image:unset` | `mask-image:unset;` |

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
| … | Storybook 展示剩余 9 条生成示例 |

### mask-size

| 名称 | 结果 |
|---|---|
| `mask-size:auto` | `mask-size:auto;` |
| `mask-size:cover` | `mask-size:cover;` |
| `mask-size:contain` | `mask-size:contain;` |
| `mask-size:full` | `mask-size:100%;` |
| `mask-size:50%` | `mask-size:50%;` |
| `mask-size:100px` | `mask-size:100px;` |
| `mask-size:[120px_60px]` | `mask-size:120px 60px;` |
| `mask-size:$size` | `mask-size:var(--size);` |
| `mask-size:inherit` | `mask-size:inherit;` |
| … | Storybook 展示剩余 4 条生成示例 |

### mask-repeat

| 名称 | 结果 |
|---|---|
| `mask-repeat:repeat` | `mask-repeat:repeat;` |
| `mask-repeat:repeat-x` | `mask-repeat:repeat-x;` |
| `mask-repeat:repeat-y` | `mask-repeat:repeat-y;` |
| `mask-repeat:no-repeat` | `mask-repeat:no-repeat;` |
| `mask-repeat:space` | `mask-repeat:space;` |
| `mask-repeat:round` | `mask-repeat:round;` |
| `mask-repeat:[repeat_space]` | `mask-repeat:repeat space;` |
| `mask-repeat:$repeat` | `mask-repeat:var(--repeat);` |
| `mask-repeat:inherit` | `mask-repeat:inherit;` |
| … | Storybook 展示剩余 4 条生成示例 |

### mask-origin

| 名称 | 结果 |
|---|---|
| `mask-origin:border-box` | `mask-origin:border-box;` |
| `mask-origin:padding-box` | `mask-origin:padding-box;` |
| `mask-origin:content-box` | `mask-origin:content-box;` |
| `mask-origin:fill-box` | `mask-origin:fill-box;` |
| `mask-origin:stroke-box` | `mask-origin:stroke-box;` |
| `mask-origin:view-box` | `mask-origin:view-box;` |
| `mask-origin:[content-box]` | `mask-origin:content-box;` |
| `mask-origin:$origin` | `mask-origin:var(--origin);` |
| `mask-origin:inherit` | `mask-origin:inherit;` |
| … | Storybook 展示剩余 4 条生成示例 |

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
| `mask-clip:[content-box]` | `mask-clip:content-box;` |
| `mask-clip:$clip` | `mask-clip:var(--clip);` |
| … | Storybook 展示剩余 5 条生成示例 |

### mask-mode

| 名称 | 结果 |
|---|---|
| `mask-mode:alpha` | `mask-mode:alpha;` |
| `mask-mode:luminance` | `mask-mode:luminance;` |
| `mask-mode:match-source` | `mask-mode:match-source;` |
| `mask-mode:[alpha]` | `mask-mode:alpha;` |
| `mask-mode:$mode` | `mask-mode:var(--mode);` |
| `mask-mode:inherit` | `mask-mode:inherit;` |
| `mask-mode:initial` | `mask-mode:initial;` |
| `mask-mode:revert` | `mask-mode:revert;` |
| `mask-mode:revert-layer` | `mask-mode:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### mask-composite

| 名称 | 结果 |
|---|---|
| `mask-composite:add` | `mask-composite:add;` |
| `mask-composite:subtract` | `mask-composite:subtract;` |
| `mask-composite:intersect` | `mask-composite:intersect;` |
| `mask-composite:exclude` | `mask-composite:exclude;` |
| `mask-composite:[add,_exclude]` | `mask-composite:add, exclude;` |
| `mask-composite:$composite` | `mask-composite:var(--composite);` |
| `mask-composite:inherit` | `mask-composite:inherit;` |
| `mask-composite:initial` | `mask-composite:initial;` |
| `mask-composite:revert` | `mask-composite:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### mask-type

| 名称 | 结果 |
|---|---|
| `mask-type:luminance` | `mask-type:luminance;` |
| `mask-type:alpha` | `mask-type:alpha;` |
| `mask-type:[alpha]` | `mask-type:alpha;` |
| `mask-type:$type` | `mask-type:var(--type);` |
| `mask-type:inherit` | `mask-type:inherit;` |
| `mask-type:initial` | `mask-type:initial;` |
| `mask-type:revert` | `mask-type:revert;` |
| `mask-type:revert-layer` | `mask-type:revert-layer;` |
| `mask-type:unset` | `mask-type:unset;` |

## borders

### border · stable · shorthand

| 名称 | 结果 |
|---|---|
| `border:[1px_solid_red]` | `border:1px solid red;` |
| `border:$border` | `border:var(--border);` |
| `border:inherit` | `border:inherit;` |
| `border:initial` | `border:initial;` |
| `border:revert` | `border:revert;` |
| `border:revert-layer` | `border:revert-layer;` |
| `border:unset` | `border:unset;` |
| `border-x:[1px_solid_red]` | `border-left:1px solid red;border-right:1px solid red;` |
| `border-x:$border` | `border-left:var(--border);border-right:var(--border);` |
| … | Storybook 展示剩余 82 条生成示例 |

### border-width

| 名称 | 结果 |
|---|---|
| `border-width:0` | `border-width:0px;` |
| `border-width:1` | `border-width:1px;` |
| `border-width:2` | `border-width:2px;` |
| `border-width:3` | `border-width:3px;` |
| `border-width:4` | `border-width:4px;` |
| `border-width:5` | `border-width:5px;` |
| `border-width:6` | `border-width:6px;` |
| `border-width:7` | `border-width:7px;` |
| `border-width:8` | `border-width:8px;` |
| … | Storybook 展示剩余 329 条生成示例 |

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
| … | Storybook 展示剩余 544 条生成示例 |

### border-shape · experimental · direct

> CSS Borders Level 4 shape controls have limited browser support.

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
| `border-image:$image` | `border-image:var(--image);` |
| `border-image:inherit` | `border-image:inherit;` |
| `border-image:initial` | `border-image:initial;` |
| `border-image:revert` | `border-image:revert;` |
| `border-image:revert-layer` | `border-image:revert-layer;` |
| `border-image:unset` | `border-image:unset;` |

### border-image-source

| 名称 | 结果 |
|---|---|
| `border-image-source:none` | `border-image-source:none;` |
| `border-image-source:[url(star.png)]` | `border-image-source:url(star.png);` |
| `border-image-source:[linear-gradient(red,blue)]` | `border-image-source:linear-gradient(red,blue);` |
| `border-image-source:$source` | `border-image-source:var(--source);` |
| `border-image-source:inherit` | `border-image-source:inherit;` |
| `border-image-source:initial` | `border-image-source:initial;` |
| `border-image-source:revert` | `border-image-source:revert;` |
| `border-image-source:revert-layer` | `border-image-source:revert-layer;` |
| `border-image-source:unset` | `border-image-source:unset;` |

### border-image-slice

| 名称 | 结果 |
|---|---|
| `border-image-slice:0` | `border-image-slice:0;` |
| `border-image-slice:1` | `border-image-slice:1;` |
| `border-image-slice:2` | `border-image-slice:2;` |
| `border-image-slice:3` | `border-image-slice:3;` |
| `border-image-slice:4` | `border-image-slice:4;` |
| `border-image-slice:[30_fill]` | `border-image-slice:30 fill;` |
| `border-image-slice:$slice` | `border-image-slice:var(--slice);` |
| `border-image-slice:inherit` | `border-image-slice:inherit;` |
| `border-image-slice:initial` | `border-image-slice:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

### border-image-width

| 名称 | 结果 |
|---|---|
| `border-image-width:0` | `border-image-width:0;` |
| `border-image-width:1` | `border-image-width:1;` |
| `border-image-width:2` | `border-image-width:2;` |
| `border-image-width:3` | `border-image-width:3;` |
| `border-image-width:4` | `border-image-width:4;` |
| `border-image-width:[10px]` | `border-image-width:10px;` |
| `border-image-width:$width` | `border-image-width:var(--width);` |
| `border-image-width:inherit` | `border-image-width:inherit;` |
| `border-image-width:initial` | `border-image-width:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

### border-image-outset

| 名称 | 结果 |
|---|---|
| `border-image-outset:0` | `border-image-outset:0;` |
| `border-image-outset:1` | `border-image-outset:1;` |
| `border-image-outset:2` | `border-image-outset:2;` |
| `border-image-outset:3` | `border-image-outset:3;` |
| `border-image-outset:4` | `border-image-outset:4;` |
| `border-image-outset:[7px]` | `border-image-outset:7px;` |
| `border-image-outset:$outset` | `border-image-outset:var(--outset);` |
| `border-image-outset:inherit` | `border-image-outset:inherit;` |
| `border-image-outset:initial` | `border-image-outset:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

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
| … | Storybook 展示剩余 2 条生成示例 |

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
| … | Storybook 展示剩余 187 条生成示例 |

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

### corner-shape · experimental · direct

> CSS Borders Level 4 shape controls have limited browser support.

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

### outline · stable · shorthand

| 名称 | 结果 |
|---|---|
| `outline:[2px_solid_red]` | `outline:2px solid red;` |
| `outline:$outline` | `outline:var(--outline);` |
| `outline:inherit` | `outline:inherit;` |
| `outline:initial` | `outline:initial;` |
| `outline:revert` | `outline:revert;` |
| `outline:revert-layer` | `outline:revert-layer;` |
| `outline:unset` | `outline:unset;` |

### outline-width

| 名称 | 结果 |
|---|---|
| `outline-width:0` | `outline-width:0px;` |
| `outline-width:1` | `outline-width:1px;` |
| `outline-width:2` | `outline-width:2px;` |
| `outline-width:3` | `outline-width:3px;` |
| `outline-width:4` | `outline-width:4px;` |
| `outline-width:5` | `outline-width:5px;` |
| `outline-width:6` | `outline-width:6px;` |
| `outline-width:7` | `outline-width:7px;` |
| `outline-width:8` | `outline-width:8px;` |
| … | Storybook 展示剩余 1 条生成示例 |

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
| … | Storybook 展示剩余 376 条生成示例 |

### outline-offset

| 名称 | 结果 |
|---|---|
| `outline-offset:0` | `outline-offset:0px;` |
| `outline-offset:1` | `outline-offset:1px;` |
| `outline-offset:2` | `outline-offset:2px;` |
| `outline-offset:3` | `outline-offset:3px;` |
| `outline-offset:4` | `outline-offset:4px;` |
| `outline-offset:5` | `outline-offset:5px;` |
| `outline-offset:6` | `outline-offset:6px;` |
| `outline-offset:7` | `outline-offset:7px;` |
| `outline-offset:8` | `outline-offset:8px;` |
| … | Storybook 展示剩余 1 条生成示例 |

## dividers

### divide-width · stable · composer

| 名称 | 结果 |
|---|---|
| `divide-x-width:0` | `--T-divide-x-width:0px;border-inline-end-width:var(--T-divide-x-width);border-block-end-width:var(--T-divide-y-width);border-inline-end-style:var(--T-divide-style);border-block-end-style:var(--T-divide-style);border-inline-end-color:var(--T-divide-color);border-block-end-color:var(--T-divide-color);` |
| `divide-x-width:1` | `--T-divide-x-width:1px;border-inline-end-width:var(--T-divide-x-width);border-block-end-width:var(--T-divide-y-width);border-inline-end-style:var(--T-divide-style);border-block-end-style:var(--T-divide-style);border-inline-end-color:var(--T-divide-color);border-block-end-color:var(--T-divide-color);` |
| `divide-x-width:2` | `--T-divide-x-width:2px;border-inline-end-width:var(--T-divide-x-width);border-block-end-width:var(--T-divide-y-width);border-inline-end-style:var(--T-divide-style);border-block-end-style:var(--T-divide-style);border-inline-end-color:var(--T-divide-color);border-block-end-color:var(--T-divide-color);` |
| `divide-x-width:3` | `--T-divide-x-width:3px;border-inline-end-width:var(--T-divide-x-width);border-block-end-width:var(--T-divide-y-width);border-inline-end-style:var(--T-divide-style);border-block-end-style:var(--T-divide-style);border-inline-end-color:var(--T-divide-color);border-block-end-color:var(--T-divide-color);` |
| `divide-x-width:4` | `--T-divide-x-width:4px;border-inline-end-width:var(--T-divide-x-width);border-block-end-width:var(--T-divide-y-width);border-inline-end-style:var(--T-divide-style);border-block-end-style:var(--T-divide-style);border-inline-end-color:var(--T-divide-color);border-block-end-color:var(--T-divide-color);` |
| `divide-x-width:5` | `--T-divide-x-width:5px;border-inline-end-width:var(--T-divide-x-width);border-block-end-width:var(--T-divide-y-width);border-inline-end-style:var(--T-divide-style);border-block-end-style:var(--T-divide-style);border-inline-end-color:var(--T-divide-color);border-block-end-color:var(--T-divide-color);` |
| `divide-x-width:6` | `--T-divide-x-width:6px;border-inline-end-width:var(--T-divide-x-width);border-block-end-width:var(--T-divide-y-width);border-inline-end-style:var(--T-divide-style);border-block-end-style:var(--T-divide-style);border-inline-end-color:var(--T-divide-color);border-block-end-color:var(--T-divide-color);` |
| `divide-x-width:7` | `--T-divide-x-width:7px;border-inline-end-width:var(--T-divide-x-width);border-block-end-width:var(--T-divide-y-width);border-inline-end-style:var(--T-divide-style);border-block-end-style:var(--T-divide-style);border-inline-end-color:var(--T-divide-color);border-block-end-color:var(--T-divide-color);` |
| `divide-x-width:8` | `--T-divide-x-width:8px;border-inline-end-width:var(--T-divide-x-width);border-block-end-width:var(--T-divide-y-width);border-inline-end-style:var(--T-divide-style);border-block-end-style:var(--T-divide-style);border-inline-end-color:var(--T-divide-color);border-block-end-color:var(--T-divide-color);` |
| … | Storybook 展示剩余 11 条生成示例 |

### divide-style · stable · composer

| 名称 | 结果 |
|---|---|
| `divide-style:solid` | `--T-divide-style:solid;border-inline-end-width:var(--T-divide-x-width);border-block-end-width:var(--T-divide-y-width);border-inline-end-style:var(--T-divide-style);border-block-end-style:var(--T-divide-style);border-inline-end-color:var(--T-divide-color);border-block-end-color:var(--T-divide-color);` |
| `divide-style:dashed` | `--T-divide-style:dashed;border-inline-end-width:var(--T-divide-x-width);border-block-end-width:var(--T-divide-y-width);border-inline-end-style:var(--T-divide-style);border-block-end-style:var(--T-divide-style);border-inline-end-color:var(--T-divide-color);border-block-end-color:var(--T-divide-color);` |
| `divide-style:dotted` | `--T-divide-style:dotted;border-inline-end-width:var(--T-divide-x-width);border-block-end-width:var(--T-divide-y-width);border-inline-end-style:var(--T-divide-style);border-block-end-style:var(--T-divide-style);border-inline-end-color:var(--T-divide-color);border-block-end-color:var(--T-divide-color);` |
| `divide-style:double` | `--T-divide-style:double;border-inline-end-width:var(--T-divide-x-width);border-block-end-width:var(--T-divide-y-width);border-inline-end-style:var(--T-divide-style);border-block-end-style:var(--T-divide-style);border-inline-end-color:var(--T-divide-color);border-block-end-color:var(--T-divide-color);` |
| `divide-style:groove` | `--T-divide-style:groove;border-inline-end-width:var(--T-divide-x-width);border-block-end-width:var(--T-divide-y-width);border-inline-end-style:var(--T-divide-style);border-block-end-style:var(--T-divide-style);border-inline-end-color:var(--T-divide-color);border-block-end-color:var(--T-divide-color);` |
| `divide-style:ridge` | `--T-divide-style:ridge;border-inline-end-width:var(--T-divide-x-width);border-block-end-width:var(--T-divide-y-width);border-inline-end-style:var(--T-divide-style);border-block-end-style:var(--T-divide-style);border-inline-end-color:var(--T-divide-color);border-block-end-color:var(--T-divide-color);` |
| `divide-style:inset` | `--T-divide-style:inset;border-inline-end-width:var(--T-divide-x-width);border-block-end-width:var(--T-divide-y-width);border-inline-end-style:var(--T-divide-style);border-block-end-style:var(--T-divide-style);border-inline-end-color:var(--T-divide-color);border-block-end-color:var(--T-divide-color);` |
| `divide-style:outset` | `--T-divide-style:outset;border-inline-end-width:var(--T-divide-x-width);border-block-end-width:var(--T-divide-y-width);border-inline-end-style:var(--T-divide-style);border-block-end-style:var(--T-divide-style);border-inline-end-color:var(--T-divide-color);border-block-end-color:var(--T-divide-color);` |
| `divide-style:hidden` | `--T-divide-style:hidden;border-inline-end-width:var(--T-divide-x-width);border-block-end-width:var(--T-divide-y-width);border-inline-end-style:var(--T-divide-style);border-block-end-style:var(--T-divide-style);border-inline-end-color:var(--T-divide-color);border-block-end-color:var(--T-divide-color);` |
| … | Storybook 展示剩余 6 条生成示例 |

### divide-color · stable · composer

| 名称 | 结果 |
|---|---|
| `divide-color:gray-100` | `--T-divide-color:var(--color-gray-100);border-inline-end-width:var(--T-divide-x-width);border-block-end-width:var(--T-divide-y-width);border-inline-end-style:var(--T-divide-style);border-block-end-style:var(--T-divide-style);border-inline-end-color:var(--T-divide-color);border-block-end-color:var(--T-divide-color);` |
| `divide-color:gray-150` | `--T-divide-color:var(--color-gray-150);border-inline-end-width:var(--T-divide-x-width);border-block-end-width:var(--T-divide-y-width);border-inline-end-style:var(--T-divide-style);border-block-end-style:var(--T-divide-style);border-inline-end-color:var(--T-divide-color);border-block-end-color:var(--T-divide-color);` |
| `divide-color:gray-200` | `--T-divide-color:var(--color-gray-200);border-inline-end-width:var(--T-divide-x-width);border-block-end-width:var(--T-divide-y-width);border-inline-end-style:var(--T-divide-style);border-block-end-style:var(--T-divide-style);border-inline-end-color:var(--T-divide-color);border-block-end-color:var(--T-divide-color);` |
| `divide-color:gray-300` | `--T-divide-color:var(--color-gray-300);border-inline-end-width:var(--T-divide-x-width);border-block-end-width:var(--T-divide-y-width);border-inline-end-style:var(--T-divide-style);border-block-end-style:var(--T-divide-style);border-inline-end-color:var(--T-divide-color);border-block-end-color:var(--T-divide-color);` |
| `divide-color:gray-400` | `--T-divide-color:var(--color-gray-400);border-inline-end-width:var(--T-divide-x-width);border-block-end-width:var(--T-divide-y-width);border-inline-end-style:var(--T-divide-style);border-block-end-style:var(--T-divide-style);border-inline-end-color:var(--T-divide-color);border-block-end-color:var(--T-divide-color);` |
| `divide-color:gray-500` | `--T-divide-color:var(--color-gray-500);border-inline-end-width:var(--T-divide-x-width);border-block-end-width:var(--T-divide-y-width);border-inline-end-style:var(--T-divide-style);border-block-end-style:var(--T-divide-style);border-inline-end-color:var(--T-divide-color);border-block-end-color:var(--T-divide-color);` |
| `divide-color:gray-600` | `--T-divide-color:var(--color-gray-600);border-inline-end-width:var(--T-divide-x-width);border-block-end-width:var(--T-divide-y-width);border-inline-end-style:var(--T-divide-style);border-block-end-style:var(--T-divide-style);border-inline-end-color:var(--T-divide-color);border-block-end-color:var(--T-divide-color);` |
| `divide-color:gray-700` | `--T-divide-color:var(--color-gray-700);border-inline-end-width:var(--T-divide-x-width);border-block-end-width:var(--T-divide-y-width);border-inline-end-style:var(--T-divide-style);border-block-end-style:var(--T-divide-style);border-inline-end-color:var(--T-divide-color);border-block-end-color:var(--T-divide-color);` |
| `divide-color:gray-800` | `--T-divide-color:var(--color-gray-800);border-inline-end-width:var(--T-divide-x-width);border-block-end-width:var(--T-divide-y-width);border-inline-end-style:var(--T-divide-style);border-block-end-style:var(--T-divide-style);border-inline-end-color:var(--T-divide-color);border-block-end-color:var(--T-divide-color);` |
| … | Storybook 展示剩余 376 条生成示例 |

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

### container-type · stable · direct

> Token-level support: `container-type:scroll-state` — experimental. CSS Conditional Rules Level 5 scroll-state containers have limited browser support.

> Token-level support: `container-type:[inline-size_scroll-state]` — experimental. CSS Conditional Rules Level 5 scroll-state containers have limited browser support.

| 名称 | 结果 |
|---|---|
| `container-type:normal` | `container-type:normal;` |
| `container-type:size` | `container-type:size;` |
| `container-type:inline-size` | `container-type:inline-size;` |
| `container-type:scroll-state` | `container-type:scroll-state;` |
| `container-type:inherit` | `container-type:inherit;` |
| `container-type:initial` | `container-type:initial;` |
| `container-type:revert` | `container-type:revert;` |
| `container-type:revert-layer` | `container-type:revert-layer;` |
| `container-type:unset` | `container-type:unset;` |
| … | Storybook 展示剩余 1 条生成示例 |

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
| `contain-intrinsic-w:[auto_300px]` | `contain-intrinsic-width:auto 300px;` |

### contain-intrinsic-height

| 名称 | 结果 |
|---|---|
| `contain-intrinsic-h:none` | `contain-intrinsic-height:none;` |
| `contain-intrinsic-h:1c` | `contain-intrinsic-height:var(--container-1c);` |
| `contain-intrinsic-h:4x` | `contain-intrinsic-height:var(--spacing-4x);` |
| `contain-intrinsic-h:200px` | `contain-intrinsic-height:200px;` |
| `contain-intrinsic-h:[auto_200px]` | `contain-intrinsic-height:auto 200px;` |

### contain-intrinsic-block-size

| 名称 | 结果 |
|---|---|
| `contain-intrinsic-c-size:none` | `contain-intrinsic-block-size:none;` |
| `contain-intrinsic-c-size:2c` | `contain-intrinsic-block-size:var(--container-2c);` |
| `contain-intrinsic-c-size:3x` | `contain-intrinsic-block-size:var(--spacing-3x);` |
| `contain-intrinsic-c-size:100px` | `contain-intrinsic-block-size:100px;` |
| `contain-intrinsic-c-size:[auto_100px]` | `contain-intrinsic-block-size:auto 100px;` |

### contain-intrinsic-inline-size

| 名称 | 结果 |
|---|---|
| `contain-intrinsic-a-size:none` | `contain-intrinsic-inline-size:none;` |
| `contain-intrinsic-a-size:2c` | `contain-intrinsic-inline-size:var(--container-2c);` |
| `contain-intrinsic-a-size:3x` | `contain-intrinsic-inline-size:var(--spacing-3x);` |
| `contain-intrinsic-a-size:50px` | `contain-intrinsic-inline-size:50px;` |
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

### border-spacing · stable · composer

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

### column-height

| 名称 | 结果 |
|---|---|
| `column-height:auto` | `column-height:auto;` |
| `column-height:12` | `column-height:12px;` |
| `column-height:1c` | `column-height:var(--container-1c);` |
| `column-height:[20ch]` | `column-height:20ch;` |
| `column-height:$height` | `column-height:var(--height);` |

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

### column-wrap

| 名称 | 结果 |
|---|---|
| `column-wrap:auto` | `column-wrap:auto;` |
| `column-wrap:nowrap` | `column-wrap:nowrap;` |
| `column-wrap:wrap` | `column-wrap:wrap;` |
| `column-wrap:$wrap` | `column-wrap:var(--wrap);` |
| `column-wrap:inherit` | `column-wrap:inherit;` |
| `column-wrap:initial` | `column-wrap:initial;` |
| `column-wrap:revert` | `column-wrap:revert;` |
| `column-wrap:revert-layer` | `column-wrap:revert-layer;` |
| `column-wrap:unset` | `column-wrap:unset;` |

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

### page · advanced · direct

> Paged-media behavior depends on print engines and document formatters; verify the target renderer.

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

### running · advanced · direct

> Paged-media behavior depends on print engines and document formatters; verify the target renderer.

| 名称 | 结果 |
|---|---|
| `running:none` | `running:none;` |
| `running:chapter` | `running:chapter;` |
| `running:--folio` | `running:--folio;` |
| `running:$name` | `running:var(--name);` |

### bookmark-level · advanced · direct

> Paged-media behavior depends on print engines and document formatters; verify the target renderer.

| 名称 | 结果 |
|---|---|
| `bookmark-level:none` | `bookmark-level:none;` |
| `bookmark-level:1` | `bookmark-level:1;` |
| `bookmark-level:2` | `bookmark-level:2;` |
| `bookmark-level:3` | `bookmark-level:3;` |
| `bookmark-level:$level` | `bookmark-level:var(--level);` |

### bookmark-label · advanced · direct

> Paged-media behavior depends on print engines and document formatters; verify the target renderer.

| 名称 | 结果 |
|---|---|
| `bookmark-label:[content(text)]` | `bookmark-label:content(text);` |
| `bookmark-label:[attr(title)]` | `bookmark-label:attr(title);` |
| `bookmark-label:$label` | `bookmark-label:var(--label);` |

### bookmark-state · advanced · direct

> Paged-media behavior depends on print engines and document formatters; verify the target renderer.

| 名称 | 结果 |
|---|---|
| `bookmark-state:open` | `bookmark-state:open;` |
| `bookmark-state:closed` | `bookmark-state:closed;` |
| `bookmark-state:$state` | `bookmark-state:var(--state);` |

### footnote-display · advanced · direct

> Paged-media behavior depends on print engines and document formatters; verify the target renderer.

| 名称 | 结果 |
|---|---|
| `footnote-display:block` | `footnote-display:block;` |
| `footnote-display:inline` | `footnote-display:inline;` |
| `footnote-display:compact` | `footnote-display:compact;` |
| `footnote-display:$display` | `footnote-display:var(--display);` |

### footnote-policy · advanced · direct

> Paged-media behavior depends on print engines and document formatters; verify the target renderer.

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

### text-overflow · stable · mixed

| 名称 | 结果 |
|---|---|
| `text-overflow:clip` | `text-overflow:clip;` |
| `text-overflow:ellipsis` | `text-overflow:ellipsis;` |
| `text-overflow:truncate` | `overflow:hidden;text-overflow:ellipsis;white-space:nowrap;` |

### line-clamp · advanced · recipe

> Uses the legacy WebKit clamp recipe; it is not the standard line-clamp shorthand.

| 名称 | 结果 |
|---|---|
| `line-clamp:1` | `-webkit-line-clamp:1;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;` |
| `line-clamp:2` | `-webkit-line-clamp:2;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;` |
| `line-clamp:3` | `-webkit-line-clamp:3;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;` |
| `line-clamp:4` | `-webkit-line-clamp:4;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;` |
| `line-clamp:5` | `-webkit-line-clamp:5;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;` |
| `line-clamp:6` | `-webkit-line-clamp:6;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;` |
| `line-clamp:7` | `-webkit-line-clamp:7;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;` |
| `line-clamp:8` | `-webkit-line-clamp:8;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;` |
| `line-clamp:9` | `-webkit-line-clamp:9;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;` |

## scrolling

### scroll-behavior

| 名称 | 结果 |
|---|---|
| `scroll:auto` | `scroll-behavior:auto;` |
| `scroll:smooth` | `scroll-behavior:smooth;` |
| `scroll:inherit` | `scroll-behavior:inherit;` |
| `scroll:initial` | `scroll-behavior:initial;` |
| `scroll:revert` | `scroll-behavior:revert;` |
| `scroll:revert-layer` | `scroll-behavior:revert-layer;` |
| `scroll:unset` | `scroll-behavior:unset;` |

### overscroll-behavior

| 名称 | 结果 |
|---|---|
| `overscroll:auto` | `overscroll-behavior:auto;` |
| `overscroll:contain` | `overscroll-behavior:contain;` |
| `overscroll:none` | `overscroll-behavior:none;` |
| `overscroll:inherit` | `overscroll-behavior:inherit;` |
| `overscroll:initial` | `overscroll-behavior:initial;` |
| `overscroll:revert` | `overscroll-behavior:revert;` |
| `overscroll:revert-layer` | `overscroll-behavior:revert-layer;` |
| `overscroll:unset` | `overscroll-behavior:unset;` |
| `overscroll-x:auto` | `overscroll-behavior-x:auto;` |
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
| `scroll-snap-type:none` | `scroll-snap-type:none;` |
| `scroll-snap-type:x` | `scroll-snap-type:x;` |
| `scroll-snap-type:y` | `scroll-snap-type:y;` |
| `scroll-snap-type:both` | `scroll-snap-type:both;` |
| `scroll-snap-type:block` | `scroll-snap-type:block;` |
| `scroll-snap-type:inline` | `scroll-snap-type:inline;` |
| `scroll-snap-type:x-mandatory` | `scroll-snap-type:x mandatory;` |
| `scroll-snap-type:y-mandatory` | `scroll-snap-type:y mandatory;` |
| `scroll-snap-type:both-mandatory` | `scroll-snap-type:both mandatory;` |
| … | Storybook 展示剩余 12 条生成示例 |

### scroll-snap-align

| 名称 | 结果 |
|---|---|
| `scroll-snap-align:none` | `scroll-snap-align:none;` |
| `scroll-snap-align:start` | `scroll-snap-align:start;` |
| `scroll-snap-align:end` | `scroll-snap-align:end;` |
| `scroll-snap-align:center` | `scroll-snap-align:center;` |
| `scroll-snap-align:inherit` | `scroll-snap-align:inherit;` |
| `scroll-snap-align:initial` | `scroll-snap-align:initial;` |
| `scroll-snap-align:revert` | `scroll-snap-align:revert;` |
| `scroll-snap-align:revert-layer` | `scroll-snap-align:revert-layer;` |
| `scroll-snap-align:unset` | `scroll-snap-align:unset;` |

### scroll-snap-stop

| 名称 | 结果 |
|---|---|
| `scroll-snap-stop:normal` | `scroll-snap-stop:normal;` |
| `scroll-snap-stop:always` | `scroll-snap-stop:always;` |
| `scroll-snap-stop:inherit` | `scroll-snap-stop:inherit;` |
| `scroll-snap-stop:initial` | `scroll-snap-stop:initial;` |
| `scroll-snap-stop:revert` | `scroll-snap-stop:revert;` |
| `scroll-snap-stop:revert-layer` | `scroll-snap-stop:revert-layer;` |
| `scroll-snap-stop:unset` | `scroll-snap-stop:unset;` |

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

### scroll-start-target · experimental · direct

> Scroll-start target selection is a draft feature with limited browser support.

| 名称 | 结果 |
|---|---|
| `scroll-start-target:none` | `scroll-start-target:none;` |
| `scroll-start-target:auto` | `scroll-start-target:auto;` |
| `scroll-start-target:inherit` | `scroll-start-target:inherit;` |
| `scroll-start-target:initial` | `scroll-start-target:initial;` |
| `scroll-start-target:revert` | `scroll-start-target:revert;` |
| `scroll-start-target:revert-layer` | `scroll-start-target:revert-layer;` |
| `scroll-start-target:unset` | `scroll-start-target:unset;` |

### scroll-initial-target · experimental · direct

> Scroll-start target selection is a draft feature with limited browser support.

| 名称 | 结果 |
|---|---|
| `scroll-initial-target:none` | `scroll-initial-target:none;` |
| `scroll-initial-target:nearest` | `scroll-initial-target:nearest;` |
| `scroll-initial-target:inherit` | `scroll-initial-target:inherit;` |
| `scroll-initial-target:initial` | `scroll-initial-target:initial;` |
| `scroll-initial-target:revert` | `scroll-initial-target:revert;` |
| `scroll-initial-target:revert-layer` | `scroll-initial-target:revert-layer;` |
| `scroll-initial-target:unset` | `scroll-initial-target:unset;` |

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
| `scrollbar-color:auto` | `scrollbar-color:auto;` |
| `scrollbar-color:[red_blue]` | `scrollbar-color:red blue;` |
| `scrollbar-color:$value` | `scrollbar-color:var(--value);` |
| `scrollbar-color:inherit` | `scrollbar-color:inherit;` |
| `scrollbar-color:initial` | `scrollbar-color:initial;` |
| `scrollbar-color:revert` | `scrollbar-color:revert;` |
| `scrollbar-color:revert-layer` | `scrollbar-color:revert-layer;` |
| `scrollbar-color:unset` | `scrollbar-color:unset;` |

### scrollbar-thumb · stable · composer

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
| … | Storybook 展示剩余 376 条生成示例 |

### scrollbar-track · stable · composer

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
| … | Storybook 展示剩余 376 条生成示例 |

### scrollbar-gutter

| 名称 | 结果 |
|---|---|
| `scrollbar-gutter:auto` | `scrollbar-gutter:auto;` |
| `scrollbar-gutter:stable` | `scrollbar-gutter:stable;` |
| `scrollbar-gutter:[stable_both-edges]` | `scrollbar-gutter:stable both-edges;` |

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
| … | Storybook 展示剩余 9 条生成示例 |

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
| … | Storybook 展示剩余 16 条生成示例 |

### font-size-adjust

| 名称 | 结果 |
|---|---|
| `font-size-adjust:none` | `font-size-adjust:none;` |
| `font-size-adjust:0.5` | `font-size-adjust:0.5;` |
| `font-size-adjust:0.6` | `font-size-adjust:0.6;` |
| `font-size-adjust:from-font` | `font-size-adjust:from-font;` |
| `font-size-adjust:[ex-height_0.5]` | `font-size-adjust:ex-height 0.5;` |
| `font-size-adjust:$adjust` | `font-size-adjust:var(--adjust);` |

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
| … | Storybook 展示剩余 7 条生成示例 |

### font-style

| 名称 | 结果 |
|---|---|
| `font-style:normal` | `font-style:normal;` |
| `font-style:italic` | `font-style:italic;` |
| `font-style:oblique` | `font-style:oblique;` |
| `font-style:[oblique_14deg]` | `font-style:oblique 14deg;` |
| `font-style:$style` | `font-style:var(--style);` |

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
| … | Storybook 展示剩余 7 条生成示例 |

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
| `font-kerning:[auto]` | `font-kerning:auto;` |
| … | Storybook 展示剩余 1 条生成示例 |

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
| `font-optical-sizing:[none]` | `font-optical-sizing:none;` |
| `font-optical-sizing:$opticalSizing` | `font-optical-sizing:var(--opticalSizing);` |

### font-feature-settings

| 名称 | 结果 |
|---|---|
| `font-feature:normal` | `font-feature-settings:normal;` |
| `font-feature:["liga"_1]` | `font-feature-settings:"liga" 1;` |
| `font-feature:["smcp"]` | `font-feature-settings:"smcp";` |
| `font-feature:["tnum"]` | `font-feature-settings:"tnum";` |
| `font-feature:$features` | `font-feature-settings:var(--features);` |

### font-variation-settings

| 名称 | 结果 |
|---|---|
| `font-variation:normal` | `font-variation-settings:normal;` |
| `font-variation:["wght"_700]` | `font-variation-settings:"wght" 700;` |
| `font-variation:["wght"_300]` | `font-variation-settings:"wght" 300;` |
| `font-variation:["opsz"_48]` | `font-variation-settings:"opsz" 48;` |
| `font-variation:$axes` | `font-variation-settings:var(--axes);` |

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
| … | Storybook 展示剩余 7 条生成示例 |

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
| … | Storybook 展示剩余 5 条生成示例 |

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
| … | Storybook 展示剩余 8 条生成示例 |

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
| … | Storybook 展示剩余 8 条生成示例 |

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
| `font-variant-alternates:$alternates` | `font-variant-alternates:var(--alternates);` |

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
| `font-variant-position:[sub]` | `font-variant-position:sub;` |
| … | Storybook 展示剩余 1 条生成示例 |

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
| `font-synthesis-weight:$synthesisWeight` | `font-synthesis-weight:var(--synthesisWeight);` |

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
| `font-synthesis-style:$synthesisStyle` | `font-synthesis-style:var(--synthesisStyle);` |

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
| `font-synthesis-small-caps:$synthesisSmallCaps` | `font-synthesis-small-caps:var(--synthesisSmallCaps);` |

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

### text-align · stable · shorthand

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
| `text-align:[center]` | `text-align:center;` |
| … | Storybook 展示剩余 6 条生成示例 |

### text-align-last · advanced · direct

| 名称 | 结果 |
|---|---|
| `text-align-last:auto` | `text-align-last:auto;` |
| `text-align-last:start` | `text-align-last:start;` |
| `text-align-last:end` | `text-align-last:end;` |
| `text-align-last:left` | `text-align-last:left;` |
| `text-align-last:right` | `text-align-last:right;` |
| `text-align-last:center` | `text-align-last:center;` |
| `text-align-last:justify` | `text-align-last:justify;` |
| `text-align-last:match-parent` | `text-align-last:match-parent;` |
| `text-align-last:inherit` | `text-align-last:inherit;` |
| … | Storybook 展示剩余 6 条生成示例 |

### text-align-all · advanced · direct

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
| … | Storybook 展示剩余 5 条生成示例 |

### text-group-align · experimental · direct

> CSS Text Level 4 draft feature with limited browser support.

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
| … | Storybook 展示剩余 4 条生成示例 |

### text-justify

| 名称 | 结果 |
|---|---|
| `text-justify:auto` | `text-justify:auto;` |
| `text-justify:none` | `text-justify:none;` |
| `text-justify:inter-word` | `text-justify:inter-word;` |
| `text-justify:inter-character` | `text-justify:inter-character;` |
| `text-justify:ruby` | `text-justify:ruby;` |
| `text-justify:no-compress` | `text-justify:no-compress;` |
| `text-justify:inherit` | `text-justify:inherit;` |
| `text-justify:initial` | `text-justify:initial;` |
| `text-justify:revert` | `text-justify:revert;` |
| … | Storybook 展示剩余 4 条生成示例 |

### text-indent

| 名称 | 结果 |
|---|---|
| `text-indent:px` | `text-indent:1px;` |
| `text-indent:2` | `text-indent:0.5rem;` |
| `text-indent:8` | `text-indent:2rem;` |
| `text-indent:16` | `text-indent:4rem;` |
| `text-indent:50%` | `text-indent:50%;` |
| `text-indent:[2em]` | `text-indent:2em;` |
| `text-indent:[2em_hanging]` | `text-indent:2em hanging;` |
| `text-indent:[2em_each-line]` | `text-indent:2em each-line;` |
| `text-indent:$indent` | `text-indent:var(--indent);` |
| … | Storybook 展示剩余 5 条生成示例 |

### line-height

| 名称 | 结果 |
|---|---|
| `line-height:none` | `line-height:1;` |
| `line-height:normal` | `line-height:normal;` |
| `line-height:1x` | `line-height:var(--line-height-1x);` |
| `line-height:2x` | `line-height:var(--line-height-2x);` |
| `line-height:3x` | `line-height:var(--line-height-3x);` |
| `line-height:4x` | `line-height:var(--line-height-4x);` |
| `line-height:5x` | `line-height:var(--line-height-5x);` |
| `line-height:6x` | `line-height:var(--line-height-6x);` |
| `line-height:7x` | `line-height:var(--line-height-7x);` |
| … | Storybook 展示剩余 12 条生成示例 |

### initial-letter

| 名称 | 结果 |
|---|---|
| `initial-letter:normal` | `initial-letter:normal;` |
| `initial-letter:1` | `initial-letter:1;` |
| `initial-letter:2` | `initial-letter:2;` |
| `initial-letter:3` | `initial-letter:3;` |
| `initial-letter:[2_1]` | `initial-letter:2 1;` |
| `initial-letter:$initialLetter` | `initial-letter:var(--initialLetter);` |
| `initial-letter:inherit` | `initial-letter:inherit;` |
| `initial-letter:initial` | `initial-letter:initial;` |
| `initial-letter:revert` | `initial-letter:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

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
| … | Storybook 展示剩余 3 条生成示例 |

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
| … | Storybook 展示剩余 3 条生成示例 |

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
| … | Storybook 展示剩余 2 条生成示例 |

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
| … | Storybook 展示剩余 2 条生成示例 |

### text-wrap · stable · shorthand

| 名称 | 结果 |
|---|---|
| `text-wrap:wrap` | `text-wrap:wrap;` |
| `text-wrap:nowrap` | `text-wrap:nowrap;` |
| `text-wrap:balance` | `text-wrap:balance;` |
| `text-wrap:pretty` | `text-wrap:pretty;` |
| `text-wrap:stable` | `text-wrap:stable;` |
| `text-wrap:[balance]` | `text-wrap:balance;` |
| `text-wrap:$wrap` | `text-wrap:var(--wrap);` |
| `text-wrap:inherit` | `text-wrap:inherit;` |
| `text-wrap:initial` | `text-wrap:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

### text-wrap-mode · advanced · direct

| 名称 | 结果 |
|---|---|
| `text-wrap-mode:wrap` | `text-wrap-mode:wrap;` |
| `text-wrap-mode:nowrap` | `text-wrap-mode:nowrap;` |
| `text-wrap-mode:inherit` | `text-wrap-mode:inherit;` |
| `text-wrap-mode:initial` | `text-wrap-mode:initial;` |
| `text-wrap-mode:revert` | `text-wrap-mode:revert;` |
| `text-wrap-mode:revert-layer` | `text-wrap-mode:revert-layer;` |
| `text-wrap-mode:unset` | `text-wrap-mode:unset;` |
| `text-wrap-mode:[nowrap]` | `text-wrap-mode:nowrap;` |
| `text-wrap-mode:$wrapMode` | `text-wrap-mode:var(--wrapMode);` |

### text-wrap-style · advanced · direct

| 名称 | 结果 |
|---|---|
| `text-wrap-style:auto` | `text-wrap-style:auto;` |
| `text-wrap-style:balance` | `text-wrap-style:balance;` |
| `text-wrap-style:stable` | `text-wrap-style:stable;` |
| `text-wrap-style:pretty` | `text-wrap-style:pretty;` |
| `text-wrap-style:avoid-orphans` | `text-wrap-style:avoid-orphans;` |
| `text-wrap-style:inherit` | `text-wrap-style:inherit;` |
| `text-wrap-style:initial` | `text-wrap-style:initial;` |
| `text-wrap-style:revert` | `text-wrap-style:revert;` |
| `text-wrap-style:revert-layer` | `text-wrap-style:revert-layer;` |
| … | Storybook 展示剩余 3 条生成示例 |

### white-space · stable · shorthand

| 名称 | 结果 |
|---|---|
| `white-space:normal` | `white-space:normal;` |
| `white-space:nowrap` | `white-space:nowrap;` |
| `white-space:pre` | `white-space:pre;` |
| `white-space:pre-line` | `white-space:pre-line;` |
| `white-space:pre-wrap` | `white-space:pre-wrap;` |
| `white-space:break-spaces` | `white-space:break-spaces;` |
| `white-space:[pre]` | `white-space:pre;` |
| `white-space:$whiteSpace` | `white-space:var(--whiteSpace);` |
| `white-space:inherit` | `white-space:inherit;` |
| … | Storybook 展示剩余 4 条生成示例 |

### white-space-collapse · advanced · direct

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
| … | Storybook 展示剩余 4 条生成示例 |

### white-space-trim · advanced · direct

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
| … | Storybook 展示剩余 2 条生成示例 |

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
| … | Storybook 展示剩余 4 条生成示例 |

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
| … | Storybook 展示剩余 4 条生成示例 |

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
| `wrap-inside:[avoid]` | `wrap-inside:avoid;` |
| `wrap-inside:$wrapInside` | `wrap-inside:var(--wrapInside);` |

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
| … | Storybook 展示剩余 3 条生成示例 |

### overflow-wrap

| 名称 | 结果 |
|---|---|
| `overflow-wrap:normal` | `overflow-wrap:normal;` |
| `overflow-wrap:break-word` | `overflow-wrap:break-word;` |
| `overflow-wrap:anywhere` | `overflow-wrap:anywhere;` |
| `overflow-wrap:[anywhere]` | `overflow-wrap:anywhere;` |
| `overflow-wrap:$overflowWrap` | `overflow-wrap:var(--overflowWrap);` |
| `overflow-wrap:inherit` | `overflow-wrap:inherit;` |
| `overflow-wrap:initial` | `overflow-wrap:initial;` |
| `overflow-wrap:revert` | `overflow-wrap:revert;` |
| `overflow-wrap:revert-layer` | `overflow-wrap:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### word-break

| 名称 | 结果 |
|---|---|
| `word-break:normal` | `word-break:normal;` |
| `word-break:break-all` | `word-break:break-all;` |
| `word-break:keep-all` | `word-break:keep-all;` |
| `word-break:break-word` | `word-break:break-word;` |
| `word-break:auto-phrase` | `word-break:auto-phrase;` |
| `word-break:manual` | `word-break:manual;` |
| `word-break:[break-all]` | `word-break:break-all;` |
| `word-break:$wordBreak` | `word-break:var(--wordBreak);` |
| `word-break:inherit` | `word-break:inherit;` |
| … | Storybook 展示剩余 4 条生成示例 |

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
| … | Storybook 展示剩余 376 条生成示例 |

### text-transform

| 名称 | 结果 |
|---|---|
| `text-transform:none` | `text-transform:none;` |
| `text-transform:uppercase` | `text-transform:uppercase;` |
| `text-transform:lowercase` | `text-transform:lowercase;` |
| `text-transform:capitalize` | `text-transform:capitalize;` |
| `text-transform:full-width` | `text-transform:full-width;` |
| `text-transform:full-size-kana` | `text-transform:full-size-kana;` |
| `text-transform:math-auto` | `text-transform:math-auto;` |
| `text-transform:[uppercase_full-width]` | `text-transform:uppercase full-width;` |
| `text-transform:$transform` | `text-transform:var(--transform);` |
| … | Storybook 展示剩余 5 条生成示例 |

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
| … | Storybook 展示剩余 6 条生成示例 |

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
| … | Storybook 展示剩余 12 条生成示例 |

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
| … | Storybook 展示剩余 5 条生成示例 |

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
| … | Storybook 展示剩余 12 条生成示例 |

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
| … | Storybook 展示剩余 13 条生成示例 |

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
| … | Storybook 展示剩余 2 条生成示例 |

### tab-size

| 名称 | 结果 |
|---|---|
| `tab-size:0` | `tab-size:0;` |
| `tab-size:1` | `tab-size:1;` |
| `tab-size:2` | `tab-size:2;` |
| `tab-size:4` | `tab-size:4;` |
| `tab-size:8` | `tab-size:8;` |
| `tab-size:4px` | `tab-size:4px;` |
| `tab-size:2em` | `tab-size:2em;` |
| `tab-size:[4]` | `tab-size:4;` |
| `tab-size:$tabSize` | `tab-size:var(--tabSize);` |
| … | Storybook 展示剩余 5 条生成示例 |

### hyphens

| 名称 | 结果 |
|---|---|
| `hyphens:none` | `hyphens:none;` |
| `hyphens:manual` | `hyphens:manual;` |
| `hyphens:auto` | `hyphens:auto;` |
| `hyphens:[manual]` | `hyphens:manual;` |
| `hyphens:$hyphens` | `hyphens:var(--hyphens);` |
| `hyphens:inherit` | `hyphens:inherit;` |
| `hyphens:initial` | `hyphens:initial;` |
| `hyphens:revert` | `hyphens:revert;` |
| `hyphens:revert-layer` | `hyphens:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### hyphenate-character

| 名称 | 结果 |
|---|---|
| `hyphenate-character:auto` | `hyphenate-character:auto;` |
| `hyphenate-character:$hy` | `hyphenate-character:var(--hy);` |
| `hyphenate-character:inherit` | `hyphenate-character:inherit;` |
| `hyphenate-character:initial` | `hyphenate-character:initial;` |
| `hyphenate-character:revert` | `hyphenate-character:revert;` |
| `hyphenate-character:revert-layer` | `hyphenate-character:revert-layer;` |
| `hyphenate-character:unset` | `hyphenate-character:unset;` |

### hyphenate-limit-zone

| 名称 | 结果 |
|---|---|
| `hyphenate-limit-zone:0` | `hyphenate-limit-zone:0px;` |
| `hyphenate-limit-zone:2` | `hyphenate-limit-zone:2px;` |
| `hyphenate-limit-zone:25%` | `hyphenate-limit-zone:25%;` |
| `hyphenate-limit-zone:[4em]` | `hyphenate-limit-zone:4em;` |
| `hyphenate-limit-zone:$zone` | `hyphenate-limit-zone:var(--zone);` |
| `hyphenate-limit-zone:inherit` | `hyphenate-limit-zone:inherit;` |
| `hyphenate-limit-zone:initial` | `hyphenate-limit-zone:initial;` |
| `hyphenate-limit-zone:revert` | `hyphenate-limit-zone:revert;` |
| `hyphenate-limit-zone:revert-layer` | `hyphenate-limit-zone:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### hyphenate-limit-chars

| 名称 | 结果 |
|---|---|
| `hyphenate-limit-chars:auto` | `hyphenate-limit-chars:auto;` |
| `hyphenate-limit-chars:0` | `hyphenate-limit-chars:0;` |
| `hyphenate-limit-chars:2` | `hyphenate-limit-chars:2;` |
| `hyphenate-limit-chars:6` | `hyphenate-limit-chars:6;` |
| `hyphenate-limit-chars:[auto_3_4]` | `hyphenate-limit-chars:auto 3 4;` |
| `hyphenate-limit-chars:$chars` | `hyphenate-limit-chars:var(--chars);` |
| `hyphenate-limit-chars:inherit` | `hyphenate-limit-chars:inherit;` |
| `hyphenate-limit-chars:initial` | `hyphenate-limit-chars:initial;` |
| `hyphenate-limit-chars:revert` | `hyphenate-limit-chars:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### hyphenate-limit-lines

| 名称 | 结果 |
|---|---|
| `hyphenate-limit-lines:no-limit` | `hyphenate-limit-lines:no-limit;` |
| `hyphenate-limit-lines:0` | `hyphenate-limit-lines:0;` |
| `hyphenate-limit-lines:1` | `hyphenate-limit-lines:1;` |
| `hyphenate-limit-lines:2` | `hyphenate-limit-lines:2;` |
| `hyphenate-limit-lines:$lines` | `hyphenate-limit-lines:var(--lines);` |
| `hyphenate-limit-lines:inherit` | `hyphenate-limit-lines:inherit;` |
| `hyphenate-limit-lines:initial` | `hyphenate-limit-lines:initial;` |
| `hyphenate-limit-lines:revert` | `hyphenate-limit-lines:revert;` |
| `hyphenate-limit-lines:revert-layer` | `hyphenate-limit-lines:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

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
| … | Storybook 展示剩余 3 条生成示例 |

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
| `vertical-align:10px` | `vertical-align:10px;` |
| … | Storybook 展示剩余 9 条生成示例 |

### line-grid · experimental · direct

> CSS Rhythmic Sizing draft feature with limited browser support.

| 名称 | 结果 |
|---|---|
| `line-grid:match-parent` | `line-grid:match-parent;` |
| `line-grid:create` | `line-grid:create;` |
| `line-grid:inherit` | `line-grid:inherit;` |
| `line-grid:initial` | `line-grid:initial;` |
| `line-grid:revert` | `line-grid:revert;` |
| `line-grid:revert-layer` | `line-grid:revert-layer;` |
| `line-grid:unset` | `line-grid:unset;` |
| `line-grid:[create]` | `line-grid:create;` |
| `line-grid:$grid` | `line-grid:var(--grid);` |

### line-snap · experimental · direct

> CSS Rhythmic Sizing draft feature with limited browser support.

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
| `line-snap:[baseline]` | `line-snap:baseline;` |
| … | Storybook 展示剩余 1 条生成示例 |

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
| … | Storybook 展示剩余 2 条生成示例 |

### line-padding

| 名称 | 结果 |
|---|---|
| `line-padding:0` | `line-padding:0px;` |
| `line-padding:2` | `line-padding:2px;` |
| `line-padding:0.5em` | `line-padding:0.5em;` |
| `line-padding:[0.5em]` | `line-padding:0.5em;` |
| `line-padding:$linePadding` | `line-padding:var(--linePadding);` |
| `line-padding:inherit` | `line-padding:inherit;` |
| `line-padding:initial` | `line-padding:initial;` |
| `line-padding:revert` | `line-padding:revert;` |
| `line-padding:revert-layer` | `line-padding:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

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

### box-snap · experimental · direct

> CSS Rhythmic Sizing draft feature with limited browser support.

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
| … | Storybook 展示剩余 4 条生成示例 |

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
| `baseline-source:[first]` | `baseline-source:first;` |
| … | Storybook 展示剩余 1 条生成示例 |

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
| … | Storybook 展示剩余 6 条生成示例 |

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
| … | Storybook 展示剩余 7 条生成示例 |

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
| … | Storybook 展示剩余 6 条生成示例 |

### block-step

| 名称 | 结果 |
|---|---|
| `block-step:[24px_padding-box_start_nearest]` | `block-step:24px padding-box start nearest;` |
| `block-step:$value` | `block-step:var(--value);` |
| `block-step:inherit` | `block-step:inherit;` |
| `block-step:initial` | `block-step:initial;` |
| `block-step:revert` | `block-step:revert;` |
| `block-step:revert-layer` | `block-step:revert-layer;` |
| `block-step:unset` | `block-step:unset;` |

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
| `block-step-insert:[padding-box]` | `block-step-insert:padding-box;` |
| … | Storybook 展示剩余 1 条生成示例 |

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
| … | Storybook 展示剩余 2 条生成示例 |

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
| `block-step-round:[nearest]` | `block-step-round:nearest;` |
| … | Storybook 展示剩余 1 条生成示例 |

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
| `inline-sizing:[stretch]` | `inline-sizing:stretch;` |
| `inline-sizing:$inlineSizing` | `inline-sizing:var(--inlineSizing);` |

### writing-mode

| 名称 | 结果 |
|---|---|
| `writing-mode:horizontal-tb` | `writing-mode:horizontal-tb;` |
| `writing-mode:vertical-rl` | `writing-mode:vertical-rl;` |
| `writing-mode:vertical-lr` | `writing-mode:vertical-lr;` |
| `writing-mode:sideways-rl` | `writing-mode:sideways-rl;` |
| `writing-mode:sideways-lr` | `writing-mode:sideways-lr;` |
| `writing-mode:[vertical-rl]` | `writing-mode:vertical-rl;` |
| `writing-mode:$writingMode` | `writing-mode:var(--writingMode);` |
| `writing-mode:inherit` | `writing-mode:inherit;` |
| `writing-mode:initial` | `writing-mode:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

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
| `direction:[rtl]` | `direction:rtl;` |
| `direction:$direction` | `direction:var(--direction);` |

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
| … | Storybook 展示剩余 4 条生成示例 |

### text-orientation

| 名称 | 结果 |
|---|---|
| `text-orientation:mixed` | `text-orientation:mixed;` |
| `text-orientation:upright` | `text-orientation:upright;` |
| `text-orientation:sideways` | `text-orientation:sideways;` |
| `text-orientation:sideways-right` | `text-orientation:sideways-right;` |
| `text-orientation:[upright]` | `text-orientation:upright;` |
| `text-orientation:$orientation` | `text-orientation:var(--orientation);` |
| `text-orientation:inherit` | `text-orientation:inherit;` |
| `text-orientation:initial` | `text-orientation:initial;` |
| `text-orientation:revert` | `text-orientation:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### text-combine-upright

| 名称 | 结果 |
|---|---|
| `text-combine-upright:none` | `text-combine-upright:none;` |
| `text-combine-upright:all` | `text-combine-upright:all;` |
| `text-combine-upright:digits` | `text-combine-upright:digits;` |
| `text-combine-upright:inherit` | `text-combine-upright:inherit;` |
| `text-combine-upright:initial` | `text-combine-upright:initial;` |
| `text-combine-upright:revert` | `text-combine-upright:revert;` |
| `text-combine-upright:revert-layer` | `text-combine-upright:revert-layer;` |
| `text-combine-upright:unset` | `text-combine-upright:unset;` |
| `text-combine-upright:[digits_2]` | `text-combine-upright:digits 2;` |
| … | Storybook 展示剩余 1 条生成示例 |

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
| … | Storybook 展示剩余 2 条生成示例 |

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
| … | Storybook 展示剩余 2 条生成示例 |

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
| `ruby-merge:[merge]` | `ruby-merge:merge;` |
| … | Storybook 展示剩余 1 条生成示例 |

### ruby-overhang

| 名称 | 结果 |
|---|---|
| `ruby-overhang:auto` | `ruby-overhang:auto;` |
| `ruby-overhang:spaces` | `ruby-overhang:spaces;` |
| `ruby-overhang:none` | `ruby-overhang:none;` |
| `ruby-overhang:inherit` | `ruby-overhang:inherit;` |
| `ruby-overhang:initial` | `ruby-overhang:initial;` |
| `ruby-overhang:revert` | `ruby-overhang:revert;` |
| `ruby-overhang:revert-layer` | `ruby-overhang:revert-layer;` |
| `ruby-overhang:unset` | `ruby-overhang:unset;` |
| `ruby-overhang:[auto]` | `ruby-overhang:auto;` |
| … | Storybook 展示剩余 1 条生成示例 |

## decorations

### text-decoration-line

| 名称 | 结果 |
|---|---|
| `decoration-line:underline` | `text-decoration-line:underline;` |
| `decoration-line:overline` | `text-decoration-line:overline;` |
| `decoration-line:strikeline` | `text-decoration-line:line-through;` |
| `decoration-line:blink` | `text-decoration-line:blink;` |
| `decoration-line:spelling-error` | `text-decoration-line:spelling-error;` |
| `decoration-line:grammar-error` | `text-decoration-line:grammar-error;` |
| `decoration-line:none` | `text-decoration-line:none;` |
| `decoration-line:[underline_overline]` | `text-decoration-line:underline overline;` |
| `decoration-line:$line` | `text-decoration-line:var(--line);` |
| … | Storybook 展示剩余 5 条生成示例 |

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
| … | Storybook 展示剩余 376 条生成示例 |

### text-decoration-style

| 名称 | 结果 |
|---|---|
| `decoration-style:solid` | `text-decoration-style:solid;` |
| `decoration-style:double` | `text-decoration-style:double;` |
| `decoration-style:dotted` | `text-decoration-style:dotted;` |
| `decoration-style:dashed` | `text-decoration-style:dashed;` |
| `decoration-style:wavy` | `text-decoration-style:wavy;` |
| `decoration-style:[wavy]` | `text-decoration-style:wavy;` |
| `decoration-style:$style` | `text-decoration-style:var(--style);` |
| `decoration-style:inherit` | `text-decoration-style:inherit;` |
| `decoration-style:initial` | `text-decoration-style:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

### text-decoration-thickness

| 名称 | 结果 |
|---|---|
| `decoration-thickness:auto` | `text-decoration-thickness:auto;` |
| `decoration-thickness:from-font` | `text-decoration-thickness:from-font;` |
| `decoration-thickness:2` | `text-decoration-thickness:2px;` |
| `decoration-thickness:4` | `text-decoration-thickness:4px;` |
| `decoration-thickness:50%` | `text-decoration-thickness:50%;` |
| `decoration-thickness:[3px]` | `text-decoration-thickness:3px;` |
| `decoration-thickness:$thickness` | `text-decoration-thickness:var(--thickness);` |
| `decoration-thickness:inherit` | `text-decoration-thickness:inherit;` |
| `decoration-thickness:initial` | `text-decoration-thickness:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

### text-decoration-skip-ink

| 名称 | 结果 |
|---|---|
| `decoration-skip-ink:auto` | `text-decoration-skip-ink:auto;` |
| `decoration-skip-ink:none` | `text-decoration-skip-ink:none;` |
| `decoration-skip-ink:all` | `text-decoration-skip-ink:all;` |
| `decoration-skip-ink:inherit` | `text-decoration-skip-ink:inherit;` |
| `decoration-skip-ink:initial` | `text-decoration-skip-ink:initial;` |
| `decoration-skip-ink:revert` | `text-decoration-skip-ink:revert;` |
| `decoration-skip-ink:revert-layer` | `text-decoration-skip-ink:revert-layer;` |
| `decoration-skip-ink:unset` | `text-decoration-skip-ink:unset;` |
| `decoration-skip-ink:[auto]` | `text-decoration-skip-ink:auto;` |
| … | Storybook 展示剩余 1 条生成示例 |

### text-decoration-skip-box

| 名称 | 结果 |
|---|---|
| `decoration-skip-box:none` | `text-decoration-skip-box:none;` |
| `decoration-skip-box:all` | `text-decoration-skip-box:all;` |
| `decoration-skip-box:inherit` | `text-decoration-skip-box:inherit;` |
| `decoration-skip-box:initial` | `text-decoration-skip-box:initial;` |
| `decoration-skip-box:revert` | `text-decoration-skip-box:revert;` |
| `decoration-skip-box:revert-layer` | `text-decoration-skip-box:revert-layer;` |
| `decoration-skip-box:unset` | `text-decoration-skip-box:unset;` |
| `decoration-skip-box:[all]` | `text-decoration-skip-box:all;` |
| `decoration-skip-box:$skip` | `text-decoration-skip-box:var(--skip);` |

### text-decoration-skip-self

| 名称 | 结果 |
|---|---|
| `decoration-skip-self:auto` | `text-decoration-skip-self:auto;` |
| `decoration-skip-self:skip-all` | `text-decoration-skip-self:skip-all;` |
| `decoration-skip-self:skip-underline` | `text-decoration-skip-self:skip-underline;` |
| `decoration-skip-self:skip-overline` | `text-decoration-skip-self:skip-overline;` |
| `decoration-skip-self:skip-line-through` | `text-decoration-skip-self:skip-line-through;` |
| `decoration-skip-self:no-skip` | `text-decoration-skip-self:no-skip;` |
| `decoration-skip-self:inherit` | `text-decoration-skip-self:inherit;` |
| `decoration-skip-self:initial` | `text-decoration-skip-self:initial;` |
| `decoration-skip-self:revert` | `text-decoration-skip-self:revert;` |
| … | Storybook 展示剩余 4 条生成示例 |

### text-decoration-skip-spaces

| 名称 | 结果 |
|---|---|
| `decoration-skip-spaces:none` | `text-decoration-skip-spaces:none;` |
| `decoration-skip-spaces:all` | `text-decoration-skip-spaces:all;` |
| `decoration-skip-spaces:start` | `text-decoration-skip-spaces:start;` |
| `decoration-skip-spaces:end` | `text-decoration-skip-spaces:end;` |
| `decoration-skip-spaces:inherit` | `text-decoration-skip-spaces:inherit;` |
| `decoration-skip-spaces:initial` | `text-decoration-skip-spaces:initial;` |
| `decoration-skip-spaces:revert` | `text-decoration-skip-spaces:revert;` |
| `decoration-skip-spaces:revert-layer` | `text-decoration-skip-spaces:revert-layer;` |
| `decoration-skip-spaces:unset` | `text-decoration-skip-spaces:unset;` |
| … | Storybook 展示剩余 2 条生成示例 |

### text-underline-offset

| 名称 | 结果 |
|---|---|
| `underline-offset:auto` | `text-underline-offset:auto;` |
| `underline-offset:2` | `text-underline-offset:2px;` |
| `underline-offset:4` | `text-underline-offset:4px;` |
| `underline-offset:50%` | `text-underline-offset:50%;` |
| `underline-offset:[3px]` | `text-underline-offset:3px;` |
| `underline-offset:$offset` | `text-underline-offset:var(--offset);` |
| `underline-offset:inherit` | `text-underline-offset:inherit;` |
| `underline-offset:initial` | `text-underline-offset:initial;` |
| `underline-offset:revert` | `text-underline-offset:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### text-underline-position

| 名称 | 结果 |
|---|---|
| `underline-position:auto` | `text-underline-position:auto;` |
| `underline-position:under` | `text-underline-position:under;` |
| `underline-position:left` | `text-underline-position:left;` |
| `underline-position:right` | `text-underline-position:right;` |
| `underline-position:inherit` | `text-underline-position:inherit;` |
| `underline-position:initial` | `text-underline-position:initial;` |
| `underline-position:revert` | `text-underline-position:revert;` |
| `underline-position:revert-layer` | `text-underline-position:revert-layer;` |
| `underline-position:unset` | `text-underline-position:unset;` |
| … | Storybook 展示剩余 2 条生成示例 |

### text-emphasis · stable · shorthand

| 名称 | 结果 |
|---|---|
| `text-emphasis:none` | `text-emphasis:none var(--color-emphasis, #D9D9D9);` |
| `text-emphasis:filled` | `text-emphasis:filled var(--color-emphasis, #D9D9D9);` |
| `text-emphasis:open` | `text-emphasis:open var(--color-emphasis, #D9D9D9);` |
| `text-emphasis:dot` | `text-emphasis:dot var(--color-emphasis, #D9D9D9);` |
| `text-emphasis:circle` | `text-emphasis:circle var(--color-emphasis, #D9D9D9);` |
| `text-emphasis:double-circle` | `text-emphasis:double-circle var(--color-emphasis, #D9D9D9);` |
| `text-emphasis:triangle` | `text-emphasis:triangle var(--color-emphasis, #D9D9D9);` |
| `text-emphasis:sesame` | `text-emphasis:sesame var(--color-emphasis, #D9D9D9);` |
| `text-emphasis:inherit` | `text-emphasis:inherit;` |
| … | Storybook 展示剩余 6 条生成示例 |

### text-emphasis-style

| 名称 | 结果 |
|---|---|
| `text-emphasis-style:none` | `text-emphasis-style:none;` |
| `text-emphasis-style:filled` | `text-emphasis-style:filled;` |
| `text-emphasis-style:open` | `text-emphasis-style:open;` |
| `text-emphasis-style:dot` | `text-emphasis-style:dot;` |
| `text-emphasis-style:circle` | `text-emphasis-style:circle;` |
| `text-emphasis-style:double-circle` | `text-emphasis-style:double-circle;` |
| `text-emphasis-style:triangle` | `text-emphasis-style:triangle;` |
| `text-emphasis-style:sesame` | `text-emphasis-style:sesame;` |
| `text-emphasis-style:inherit` | `text-emphasis-style:inherit;` |
| … | Storybook 展示剩余 6 条生成示例 |

### text-emphasis-color

| 名称 | 结果 |
|---|---|
| `text-emphasis-color:gray-100` | `text-emphasis-color:var(--color-gray-100);` |
| `text-emphasis-color:gray-150` | `text-emphasis-color:var(--color-gray-150);` |
| `text-emphasis-color:gray-200` | `text-emphasis-color:var(--color-gray-200);` |
| `text-emphasis-color:gray-300` | `text-emphasis-color:var(--color-gray-300);` |
| `text-emphasis-color:gray-400` | `text-emphasis-color:var(--color-gray-400);` |
| `text-emphasis-color:gray-500` | `text-emphasis-color:var(--color-gray-500);` |
| `text-emphasis-color:gray-600` | `text-emphasis-color:var(--color-gray-600);` |
| `text-emphasis-color:gray-700` | `text-emphasis-color:var(--color-gray-700);` |
| `text-emphasis-color:gray-800` | `text-emphasis-color:var(--color-gray-800);` |
| … | Storybook 展示剩余 376 条生成示例 |

### text-emphasis-position

| 名称 | 结果 |
|---|---|
| `text-emphasis-position:over` | `text-emphasis-position:over;` |
| `text-emphasis-position:under` | `text-emphasis-position:under;` |
| `text-emphasis-position:inherit` | `text-emphasis-position:inherit;` |
| `text-emphasis-position:initial` | `text-emphasis-position:initial;` |
| `text-emphasis-position:revert` | `text-emphasis-position:revert;` |
| `text-emphasis-position:revert-layer` | `text-emphasis-position:revert-layer;` |
| `text-emphasis-position:unset` | `text-emphasis-position:unset;` |
| `text-emphasis-position:[over_right]` | `text-emphasis-position:over right;` |
| `text-emphasis-position:$position` | `text-emphasis-position:var(--position);` |

### text-emphasis-skip · experimental · direct

> text-emphasis-skip is a draft property with limited browser support.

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
| … | Storybook 展示剩余 2 条生成示例 |

### text-stroke · advanced · shorthand

> Non-standard WebKit-prefixed shorthand; confirm browser support before production use.

| 名称 | 结果 |
|---|---|
| `text-stroke:[1px_currentColor]` | `-webkit-text-stroke:1px currentColor;` |
| `text-stroke:[2px_red]` | `-webkit-text-stroke:2px red;` |
| `text-stroke:$value` | `-webkit-text-stroke:var(--value);` |
| `text-stroke:inherit` | `-webkit-text-stroke:inherit;` |
| `text-stroke:initial` | `-webkit-text-stroke:initial;` |
| `text-stroke:revert` | `-webkit-text-stroke:revert;` |
| `text-stroke:revert-layer` | `-webkit-text-stroke:revert-layer;` |
| `text-stroke:unset` | `-webkit-text-stroke:unset;` |

### text-stroke-width

| 名称 | 结果 |
|---|---|
| `text-stroke-width:0` | `-webkit-text-stroke-width:0px;` |
| `text-stroke-width:1` | `-webkit-text-stroke-width:1px;` |
| `text-stroke-width:2` | `-webkit-text-stroke-width:2px;` |
| `text-stroke-width:3` | `-webkit-text-stroke-width:3px;` |
| `text-stroke-width:4` | `-webkit-text-stroke-width:4px;` |
| `text-stroke-width:5` | `-webkit-text-stroke-width:5px;` |
| `text-stroke-width:6` | `-webkit-text-stroke-width:6px;` |
| `text-stroke-width:7` | `-webkit-text-stroke-width:7px;` |
| `text-stroke-width:8` | `-webkit-text-stroke-width:8px;` |
| … | Storybook 展示剩余 8 条生成示例 |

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
| … | Storybook 展示剩余 376 条生成示例 |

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
| `content:empty` | `content:"";` |
| `content:[attr(data-label)]` | `content:attr(data-label);` |
| `content:$content` | `content:var(--content);` |
| … | Storybook 展示剩余 5 条生成示例 |

### quotes

| 名称 | 结果 |
|---|---|
| `quotes:none` | `quotes:none;` |
| `quotes:auto` | `quotes:auto;` |
| `quotes:inherit` | `quotes:inherit;` |
| `quotes:initial` | `quotes:initial;` |
| `quotes:revert` | `quotes:revert;` |
| `quotes:revert-layer` | `quotes:revert-layer;` |
| `quotes:unset` | `quotes:unset;` |
| `quotes:$q` | `quotes:var(--q);` |

### string-set

| 名称 | 结果 |
|---|---|
| `string-set:none` | `string-set:none;` |
| `string-set:inherit` | `string-set:inherit;` |
| `string-set:initial` | `string-set:initial;` |
| `string-set:revert` | `string-set:revert;` |
| `string-set:revert-layer` | `string-set:revert-layer;` |
| `string-set:unset` | `string-set:unset;` |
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
| … | Storybook 展示剩余 14 条生成示例 |

### list-style-position

| 名称 | 结果 |
|---|---|
| `list-style-position:inside` | `list-style-position:inside;` |
| `list-style-position:outside` | `list-style-position:outside;` |
| `list-style-position:[inside]` | `list-style-position:inside;` |
| `list-style-position:$listStylePosition` | `list-style-position:var(--listStylePosition);` |
| `list-style-position:inherit` | `list-style-position:inherit;` |
| `list-style-position:initial` | `list-style-position:initial;` |
| `list-style-position:revert` | `list-style-position:revert;` |
| `list-style-position:revert-layer` | `list-style-position:revert-layer;` |
| `list-style-position:unset` | `list-style-position:unset;` |

### list-style-image

| 名称 | 结果 |
|---|---|
| `list-style-image:none` | `list-style-image:none;` |
| `list-style-image:[url(checkmark.png)]` | `list-style-image:url(checkmark.png);` |
| `list-style-image:$markerImage` | `list-style-image:var(--markerImage);` |
| `list-style-image:inherit` | `list-style-image:inherit;` |
| `list-style-image:initial` | `list-style-image:initial;` |
| `list-style-image:revert` | `list-style-image:revert;` |
| `list-style-image:revert-layer` | `list-style-image:revert-layer;` |
| `list-style-image:unset` | `list-style-image:unset;` |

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
| `list-marker-side:[match-parent]` | `marker-side:match-parent;` |
| `list-marker-side:$markerSide` | `marker-side:var(--markerSide);` |

### counter-increment

| 名称 | 结果 |
|---|---|
| `counter-increment:none` | `counter-increment:none;` |
| `counter-increment:section` | `counter-increment:section;` |
| `counter-increment:[section_2]` | `counter-increment:section 2;` |
| `counter-increment:$counterIncrement` | `counter-increment:var(--counterIncrement);` |
| `counter-increment:inherit` | `counter-increment:inherit;` |
| `counter-increment:initial` | `counter-increment:initial;` |
| `counter-increment:revert` | `counter-increment:revert;` |
| `counter-increment:revert-layer` | `counter-increment:revert-layer;` |
| `counter-increment:unset` | `counter-increment:unset;` |

### counter-reset

| 名称 | 结果 |
|---|---|
| `counter-reset:none` | `counter-reset:none;` |
| `counter-reset:section` | `counter-reset:section;` |
| `counter-reset:[section_4]` | `counter-reset:section 4;` |
| `counter-reset:$counterReset` | `counter-reset:var(--counterReset);` |
| `counter-reset:inherit` | `counter-reset:inherit;` |
| `counter-reset:initial` | `counter-reset:initial;` |
| `counter-reset:revert` | `counter-reset:revert;` |
| `counter-reset:revert-layer` | `counter-reset:revert-layer;` |
| `counter-reset:unset` | `counter-reset:unset;` |

### counter-set

| 名称 | 结果 |
|---|---|
| `counter-set:none` | `counter-set:none;` |
| `counter-set:section` | `counter-set:section;` |
| `counter-set:[section_9]` | `counter-set:section 9;` |
| `counter-set:$counterSet` | `counter-set:var(--counterSet);` |
| `counter-set:inherit` | `counter-set:inherit;` |
| `counter-set:initial` | `counter-set:initial;` |
| `counter-set:revert` | `counter-set:revert;` |
| `counter-set:revert-layer` | `counter-set:revert-layer;` |
| `counter-set:unset` | `counter-set:unset;` |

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

### voice-family · advanced · direct

> CSS Speech support varies widely by browser and assistive technology.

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

### voice-rate · advanced · direct

> CSS Speech support varies widely by browser and assistive technology.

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

### voice-pitch · advanced · direct

> CSS Speech support varies widely by browser and assistive technology.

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

### voice-range · advanced · direct

> CSS Speech support varies widely by browser and assistive technology.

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

### voice-volume · advanced · direct

> CSS Speech support varies widely by browser and assistive technology.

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

### voice-stress · advanced · direct

> CSS Speech support varies widely by browser and assistive technology.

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

### voice-balance · advanced · direct

> CSS Speech support varies widely by browser and assistive technology.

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

### voice-duration · advanced · direct

> CSS Speech support varies widely by browser and assistive technology.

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

## shadows

### shadow · stable · mixed

| 名称 | 结果 |
|---|---|
| `shadow:none` | `--T-shadow:0 0 var(--T-shadow-color, rgb(0 0 0 / 0));box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `shadow:1x` | `--T-shadow:0 1.5px 2px 0 var(--T-shadow-color, rgb(0 0 0 / 0.06));box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `shadow:2x` | `--T-shadow:0 0 0 0.5px var(--T-shadow-color, rgb(0 0 0 / 0.04)),0 1px 1px 0 var(--T-shadow-color, rgb(0 0 0 / 0.06)),0 2px 1px -1px var(--T-shadow-color, rgb(0 0 0 / 0.04)),0 1px 3px 0 var(--T-shadow-color, rgb(0 0 0 / 0.04));box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `shadow:3x` | `--T-shadow:0 2px 3px -2px var(--T-shadow-color, rgb(0 0 0 / 0.06)),0 3px 12px -4px var(--T-shadow-color, rgb(0 0 0 / 0.08)),0 4px 16px -8px var(--T-shadow-color, rgb(0 0 0 / 0.08));box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `shadow:4x` | `--T-shadow:0 8px 40px var(--T-shadow-color, rgb(0 0 0 / 0.04)),0 12px 32px -16px var(--T-shadow-color, rgb(0 0 0 / 0.06));box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `shadow:5x` | `--T-shadow:0 12px 60px var(--T-shadow-color, rgb(0 0 0 / 0.12)),0 12px 32px -16px var(--T-shadow-color, rgb(0 0 0 / 0.2));box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `shadow:6x` | `--T-shadow:0 12px 60px var(--T-shadow-color, rgb(0 0 0 / 0.12)),0 16px 64px var(--T-shadow-color, rgb(0 0 0 / 0.06)),0 16px 36px -20px var(--T-shadow-color, rgb(0 0 0 / 0.28));box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `shadow:px` | `--T-shadow:0 0 0 1px var(--T-shadow-color, rgb(0 0 0 / 0.06));box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `shadow:[0_6px_18px_#0003]` | `--T-shadow:0 6px 18px #0003;box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| … | Storybook 展示剩余 6 条生成示例 |

### shadow-color · stable · composer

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
| … | Storybook 展示剩余 376 条生成示例 |

### shadow-outline-width · stable · composer

| 名称 | 结果 |
|---|---|
| `shadow-outline-width:0` | `--T-shadow-outline-shadow:0 0 0 var(--T-shadow-outline-offset-width, 0px) var(--T-shadow-outline-offset-color, #fff), 0 0 0 calc(0px + var(--T-shadow-outline-offset-width, 0px)) var(--T-shadow-outline-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `shadow-outline-width:1` | `--T-shadow-outline-shadow:0 0 0 var(--T-shadow-outline-offset-width, 0px) var(--T-shadow-outline-offset-color, #fff), 0 0 0 calc(1px + var(--T-shadow-outline-offset-width, 0px)) var(--T-shadow-outline-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `shadow-outline-width:2` | `--T-shadow-outline-shadow:0 0 0 var(--T-shadow-outline-offset-width, 0px) var(--T-shadow-outline-offset-color, #fff), 0 0 0 calc(2px + var(--T-shadow-outline-offset-width, 0px)) var(--T-shadow-outline-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `shadow-outline-width:3` | `--T-shadow-outline-shadow:0 0 0 var(--T-shadow-outline-offset-width, 0px) var(--T-shadow-outline-offset-color, #fff), 0 0 0 calc(3px + var(--T-shadow-outline-offset-width, 0px)) var(--T-shadow-outline-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `shadow-outline-width:4` | `--T-shadow-outline-shadow:0 0 0 var(--T-shadow-outline-offset-width, 0px) var(--T-shadow-outline-offset-color, #fff), 0 0 0 calc(4px + var(--T-shadow-outline-offset-width, 0px)) var(--T-shadow-outline-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `shadow-outline-width:5` | `--T-shadow-outline-shadow:0 0 0 var(--T-shadow-outline-offset-width, 0px) var(--T-shadow-outline-offset-color, #fff), 0 0 0 calc(5px + var(--T-shadow-outline-offset-width, 0px)) var(--T-shadow-outline-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `shadow-outline-width:6` | `--T-shadow-outline-shadow:0 0 0 var(--T-shadow-outline-offset-width, 0px) var(--T-shadow-outline-offset-color, #fff), 0 0 0 calc(6px + var(--T-shadow-outline-offset-width, 0px)) var(--T-shadow-outline-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `shadow-outline-width:7` | `--T-shadow-outline-shadow:0 0 0 var(--T-shadow-outline-offset-width, 0px) var(--T-shadow-outline-offset-color, #fff), 0 0 0 calc(7px + var(--T-shadow-outline-offset-width, 0px)) var(--T-shadow-outline-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `shadow-outline-width:8` | `--T-shadow-outline-shadow:0 0 0 var(--T-shadow-outline-offset-width, 0px) var(--T-shadow-outline-offset-color, #fff), 0 0 0 calc(8px + var(--T-shadow-outline-offset-width, 0px)) var(--T-shadow-outline-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| … | Storybook 展示剩余 1 条生成示例 |

### shadow-outline-color · stable · composer

| 名称 | 结果 |
|---|---|
| `shadow-outline-color:gray-100` | `--T-shadow-outline-color:var(--color-gray-100);` |
| `shadow-outline-color:gray-150` | `--T-shadow-outline-color:var(--color-gray-150);` |
| `shadow-outline-color:gray-200` | `--T-shadow-outline-color:var(--color-gray-200);` |
| `shadow-outline-color:gray-300` | `--T-shadow-outline-color:var(--color-gray-300);` |
| `shadow-outline-color:gray-400` | `--T-shadow-outline-color:var(--color-gray-400);` |
| `shadow-outline-color:gray-500` | `--T-shadow-outline-color:var(--color-gray-500);` |
| `shadow-outline-color:gray-600` | `--T-shadow-outline-color:var(--color-gray-600);` |
| `shadow-outline-color:gray-700` | `--T-shadow-outline-color:var(--color-gray-700);` |
| `shadow-outline-color:gray-800` | `--T-shadow-outline-color:var(--color-gray-800);` |
| … | Storybook 展示剩余 376 条生成示例 |

### shadow-outline-offset · stable · composer

| 名称 | 结果 |
|---|---|
| `shadow-outline-offset:0` | `--T-shadow-outline-offset-width:0px;` |
| `shadow-outline-offset:1` | `--T-shadow-outline-offset-width:1px;` |
| `shadow-outline-offset:2` | `--T-shadow-outline-offset-width:2px;` |
| `shadow-outline-offset:3` | `--T-shadow-outline-offset-width:3px;` |
| `shadow-outline-offset:4` | `--T-shadow-outline-offset-width:4px;` |
| `shadow-outline-offset:5` | `--T-shadow-outline-offset-width:5px;` |
| `shadow-outline-offset:6` | `--T-shadow-outline-offset-width:6px;` |
| `shadow-outline-offset:7` | `--T-shadow-outline-offset-width:7px;` |
| `shadow-outline-offset:8` | `--T-shadow-outline-offset-width:8px;` |
| … | Storybook 展示剩余 1 条生成示例 |

### shadow-outline-offset-color · stable · composer

| 名称 | 结果 |
|---|---|
| `shadow-outline-offset-color:gray-100` | `--T-shadow-outline-offset-color:var(--color-gray-100);` |
| `shadow-outline-offset-color:gray-150` | `--T-shadow-outline-offset-color:var(--color-gray-150);` |
| `shadow-outline-offset-color:gray-200` | `--T-shadow-outline-offset-color:var(--color-gray-200);` |
| `shadow-outline-offset-color:gray-300` | `--T-shadow-outline-offset-color:var(--color-gray-300);` |
| `shadow-outline-offset-color:gray-400` | `--T-shadow-outline-offset-color:var(--color-gray-400);` |
| `shadow-outline-offset-color:gray-500` | `--T-shadow-outline-offset-color:var(--color-gray-500);` |
| `shadow-outline-offset-color:gray-600` | `--T-shadow-outline-offset-color:var(--color-gray-600);` |
| `shadow-outline-offset-color:gray-700` | `--T-shadow-outline-offset-color:var(--color-gray-700);` |
| `shadow-outline-offset-color:gray-800` | `--T-shadow-outline-offset-color:var(--color-gray-800);` |
| … | Storybook 展示剩余 376 条生成示例 |

### inset-shadow · stable · mixed

| 名称 | 结果 |
|---|---|
| `inset-shadow:none` | `--T-inset-shadow:inset 0 0 var(--T-inset-shadow-color, rgb(0 0 0 / 0));box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `inset-shadow:px` | `--T-inset-shadow:inset 0 0 0 1px var(--T-inset-shadow-color, rgb(0 0 0 / 0.06));box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `inset-shadow:1x` | `--T-inset-shadow:inset 0 1.5px 2px 0 var(--T-inset-shadow-color, rgb(0 0 0 / 0.06));box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `inset-shadow:2x` | `--T-inset-shadow:inset 0 1px 1px 0 var(--T-inset-shadow-color, rgb(0 0 0 / 0.06)),inset 0 2px 1px -1px var(--T-inset-shadow-color, rgb(0 0 0 / 0.04));box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `inset-shadow:3x` | `--T-inset-shadow:inset 0 2px 3px -2px var(--T-inset-shadow-color, rgb(0 0 0 / 0.06)),inset 0 3px 12px -4px var(--T-inset-shadow-color, rgb(0 0 0 / 0.08));box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `inset-shadow:[inset_0_2px_4px_#0003]` | `--T-inset-shadow:inset 0 2px 4px #0003;box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `inset-shadow:$insetShadow` | `--T-inset-shadow:var(--insetShadow);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `inset-shadow:inherit` | `box-shadow:inherit;` |
| `inset-shadow:initial` | `box-shadow:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

### inset-shadow-color · stable · composer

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
| … | Storybook 展示剩余 376 条生成示例 |

### inset-shadow-outline-width · stable · composer

| 名称 | 结果 |
|---|---|
| `inset-shadow-outline-width:0` | `--T-inset-shadow-outline-shadow:inset 0 0 0 0px var(--T-inset-shadow-outline-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `inset-shadow-outline-width:1` | `--T-inset-shadow-outline-shadow:inset 0 0 0 1px var(--T-inset-shadow-outline-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `inset-shadow-outline-width:2` | `--T-inset-shadow-outline-shadow:inset 0 0 0 2px var(--T-inset-shadow-outline-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `inset-shadow-outline-width:3` | `--T-inset-shadow-outline-shadow:inset 0 0 0 3px var(--T-inset-shadow-outline-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `inset-shadow-outline-width:4` | `--T-inset-shadow-outline-shadow:inset 0 0 0 4px var(--T-inset-shadow-outline-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `inset-shadow-outline-width:5` | `--T-inset-shadow-outline-shadow:inset 0 0 0 5px var(--T-inset-shadow-outline-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `inset-shadow-outline-width:6` | `--T-inset-shadow-outline-shadow:inset 0 0 0 6px var(--T-inset-shadow-outline-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `inset-shadow-outline-width:7` | `--T-inset-shadow-outline-shadow:inset 0 0 0 7px var(--T-inset-shadow-outline-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `inset-shadow-outline-width:8` | `--T-inset-shadow-outline-shadow:inset 0 0 0 8px var(--T-inset-shadow-outline-color, currentColor);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| … | Storybook 展示剩余 1 条生成示例 |

### inset-shadow-outline-color · stable · composer

| 名称 | 结果 |
|---|---|
| `inset-shadow-outline-color:gray-100` | `--T-inset-shadow-outline-color:var(--color-gray-100);` |
| `inset-shadow-outline-color:gray-150` | `--T-inset-shadow-outline-color:var(--color-gray-150);` |
| `inset-shadow-outline-color:gray-200` | `--T-inset-shadow-outline-color:var(--color-gray-200);` |
| `inset-shadow-outline-color:gray-300` | `--T-inset-shadow-outline-color:var(--color-gray-300);` |
| `inset-shadow-outline-color:gray-400` | `--T-inset-shadow-outline-color:var(--color-gray-400);` |
| `inset-shadow-outline-color:gray-500` | `--T-inset-shadow-outline-color:var(--color-gray-500);` |
| `inset-shadow-outline-color:gray-600` | `--T-inset-shadow-outline-color:var(--color-gray-600);` |
| `inset-shadow-outline-color:gray-700` | `--T-inset-shadow-outline-color:var(--color-gray-700);` |
| `inset-shadow-outline-color:gray-800` | `--T-inset-shadow-outline-color:var(--color-gray-800);` |
| … | Storybook 展示剩余 376 条生成示例 |

### text-shadow · stable · mixed

> Token-level support: `text-shadow:[0_1px_2px_3px_red_inset]` — experimental. CSS Text Decoration Level 4 spread and inset text shadows have limited browser support.

| 名称 | 结果 |
|---|---|
| `text-shadow:none` | `text-shadow:0 0 var(--T-text-shadow-color, rgb(0 0 0 / 0));` |
| `text-shadow:1x` | `text-shadow:0 1px 0 var(--T-text-shadow-color, rgb(0 0 0 / 0.15));` |
| `text-shadow:2x` | `text-shadow:0 1px 1px var(--T-text-shadow-color, rgb(0 0 0 / 0.2));` |
| `text-shadow:3x` | `text-shadow:0 1px 0 var(--T-text-shadow-color, rgb(0 0 0 / 0.075)),0 1px 1px var(--T-text-shadow-color, rgb(0 0 0 / 0.075)),0 2px 2px var(--T-text-shadow-color, rgb(0 0 0 / 0.075));` |
| `text-shadow:4x` | `text-shadow:0 1px 1px var(--T-text-shadow-color, rgb(0 0 0 / 0.1)),0 1px 2px var(--T-text-shadow-color, rgb(0 0 0 / 0.1)),0 2px 4px var(--T-text-shadow-color, rgb(0 0 0 / 0.1));` |
| `text-shadow:5x` | `text-shadow:0 1px 2px var(--T-text-shadow-color, rgb(0 0 0 / 0.1)),0 3px 2px var(--T-text-shadow-color, rgb(0 0 0 / 0.1)),0 4px 8px var(--T-text-shadow-color, rgb(0 0 0 / 0.1));` |
| `text-shadow:[0_1px_2px_#0003]` | `text-shadow:0 1px 2px #0003;` |
| `text-shadow:[0_1px_2px_3px_red_inset]` | `text-shadow:0 1px 2px 3px red inset;` |
| `text-shadow:$textShadow` | `text-shadow:var(--textShadow);` |
| … | Storybook 展示剩余 5 条生成示例 |

### text-shadow-color · stable · composer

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
| … | Storybook 展示剩余 376 条生成示例 |

## graphics

### aspect-ratio

| 名称 | 结果 |
|---|---|
| `aspect-ratio:auto` | `aspect-ratio:auto;` |
| `aspect-ratio:square` | `aspect-ratio:1/1;` |
| `aspect-ratio:video` | `aspect-ratio:16/9;` |
| `aspect-ratio:[auto_16/9]` | `aspect-ratio:auto 16/9;` |

### object-fit

| 名称 | 结果 |
|---|---|
| `object-fit:contain` | `object-fit:contain;` |
| `object-fit:cover` | `object-fit:cover;` |
| `object-fit:fill` | `object-fit:fill;` |
| `object-fit:none` | `object-fit:none;` |
| `object-fit:scale-down` | `object-fit:scale-down;` |
| `object-fit:[cover_scale-down]` | `object-fit:cover scale-down;` |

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
| … | Storybook 展示剩余 1 条生成示例 |

### image-orientation · experimental · direct

> Limited browser support; prefer correctly oriented image assets when possible.

| 名称 | 结果 |
|---|---|
| `image-orientation:from-image` | `image-orientation:from-image;` |
| `image-orientation:none` | `image-orientation:none;` |
| `image-orientation:flip` | `image-orientation:flip;` |
| `image-orientation:inherit` | `image-orientation:inherit;` |
| `image-orientation:initial` | `image-orientation:initial;` |
| `image-orientation:revert` | `image-orientation:revert;` |
| `image-orientation:revert-layer` | `image-orientation:revert-layer;` |
| `image-orientation:unset` | `image-orientation:unset;` |

### will-change

| 名称 | 结果 |
|---|---|
| `will-change:auto` | `will-change:auto;` |
| `will-change:scroll-position` | `will-change:scroll-position;` |
| `will-change:contents` | `will-change:contents;` |
| `will-change:transform` | `will-change:transform;` |
| `will-change:inherit` | `will-change:inherit;` |
| `will-change:initial` | `will-change:initial;` |
| `will-change:revert` | `will-change:revert;` |
| `will-change:revert-layer` | `will-change:revert-layer;` |
| `will-change:unset` | `will-change:unset;` |
| … | Storybook 展示剩余 1 条生成示例 |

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
| `text-rendering:optimizeLegibility` | `text-rendering:optimizeLegibility;` |
| `text-rendering:geometricPrecision` | `text-rendering:geometricPrecision;` |
| `text-rendering:inherit` | `text-rendering:inherit;` |
| `text-rendering:initial` | `text-rendering:initial;` |
| `text-rendering:revert` | `text-rendering:revert;` |
| `text-rendering:revert-layer` | `text-rendering:revert-layer;` |
| `text-rendering:unset` | `text-rendering:unset;` |

### image-rendering

| 名称 | 结果 |
|---|---|
| `image-rendering:auto` | `image-rendering:auto;` |
| `image-rendering:crisp-edges` | `image-rendering:crisp-edges;` |
| `image-rendering:pixelated` | `image-rendering:pixelated;` |
| `image-rendering:smooth` | `image-rendering:smooth;` |
| `image-rendering:high-quality` | `image-rendering:high-quality;` |
| `image-rendering:inherit` | `image-rendering:inherit;` |
| `image-rendering:initial` | `image-rendering:initial;` |
| `image-rendering:revert` | `image-rendering:revert;` |
| `image-rendering:revert-layer` | `image-rendering:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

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

### fill-color · experimental · direct

> CSS fill and stroke are interoperable on SVG; verify support before applying them to non-SVG HTML.

| 名称 | 结果 |
|---|---|
| `fill-color:gray-100` | `fill-color:var(--color-gray-100);` |
| `fill-color:gray-150` | `fill-color:var(--color-gray-150);` |
| `fill-color:gray-200` | `fill-color:var(--color-gray-200);` |
| `fill-color:gray-300` | `fill-color:var(--color-gray-300);` |
| `fill-color:gray-400` | `fill-color:var(--color-gray-400);` |
| `fill-color:gray-500` | `fill-color:var(--color-gray-500);` |
| `fill-color:gray-600` | `fill-color:var(--color-gray-600);` |
| `fill-color:gray-700` | `fill-color:var(--color-gray-700);` |
| `fill-color:gray-800` | `fill-color:var(--color-gray-800);` |
| … | Storybook 展示剩余 376 条生成示例 |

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

### stroke-color · experimental · direct

> CSS fill and stroke are interoperable on SVG; verify support before applying them to non-SVG HTML.

| 名称 | 结果 |
|---|---|
| `stroke-color:gray-100` | `stroke-color:var(--color-gray-100);` |
| `stroke-color:gray-150` | `stroke-color:var(--color-gray-150);` |
| `stroke-color:gray-200` | `stroke-color:var(--color-gray-200);` |
| `stroke-color:gray-300` | `stroke-color:var(--color-gray-300);` |
| `stroke-color:gray-400` | `stroke-color:var(--color-gray-400);` |
| `stroke-color:gray-500` | `stroke-color:var(--color-gray-500);` |
| `stroke-color:gray-600` | `stroke-color:var(--color-gray-600);` |
| `stroke-color:gray-700` | `stroke-color:var(--color-gray-700);` |
| `stroke-color:gray-800` | `stroke-color:var(--color-gray-800);` |
| … | Storybook 展示剩余 377 条生成示例 |

### stroke-width

| 名称 | 结果 |
|---|---|
| `stroke-width:0` | `stroke-width:0px;` |
| `stroke-width:1` | `stroke-width:1px;` |
| `stroke-width:2` | `stroke-width:2px;` |
| `stroke-width:3` | `stroke-width:3px;` |
| `stroke-width:4` | `stroke-width:4px;` |
| `stroke-width:5` | `stroke-width:5px;` |
| `stroke-width:6` | `stroke-width:6px;` |
| `stroke-width:7` | `stroke-width:7px;` |
| `stroke-width:8` | `stroke-width:8px;` |
| … | Storybook 展示剩余 13 条生成示例 |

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
| `stroke-dasharray:none` | `stroke-dasharray:none;` |
| `stroke-dasharray:1` | `stroke-dasharray:1px;` |
| `stroke-dasharray:2` | `stroke-dasharray:2px;` |
| `stroke-dasharray:3` | `stroke-dasharray:3px;` |
| `stroke-dasharray:4` | `stroke-dasharray:4px;` |
| `stroke-dasharray:5` | `stroke-dasharray:5px;` |
| `stroke-dasharray:6` | `stroke-dasharray:6px;` |
| `stroke-dasharray:7` | `stroke-dasharray:7px;` |
| `stroke-dasharray:8` | `stroke-dasharray:8px;` |
| … | Storybook 展示剩余 8 条生成示例 |

### stroke-dashoffset

| 名称 | 结果 |
|---|---|
| `stroke-dashoffset:0` | `stroke-dashoffset:0px;` |
| `stroke-dashoffset:-2` | `stroke-dashoffset:-2px;` |
| `stroke-dashoffset:1` | `stroke-dashoffset:1px;` |
| `stroke-dashoffset:2` | `stroke-dashoffset:2px;` |
| `stroke-dashoffset:3` | `stroke-dashoffset:3px;` |
| `stroke-dashoffset:4` | `stroke-dashoffset:4px;` |
| `stroke-dashoffset:5` | `stroke-dashoffset:5px;` |
| `stroke-dashoffset:6` | `stroke-dashoffset:6px;` |
| `stroke-dashoffset:7` | `stroke-dashoffset:7px;` |
| … | Storybook 展示剩余 9 条生成示例 |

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
| `stroke-linejoin:crop` | `stroke-linejoin:crop;` |
| `stroke-linejoin:arcs` | `stroke-linejoin:arcs;` |
| `stroke-linejoin:fallback` | `stroke-linejoin:fallback;` |
| `stroke-linejoin:inherit` | `stroke-linejoin:inherit;` |
| `stroke-linejoin:initial` | `stroke-linejoin:initial;` |
| `stroke-linejoin:revert` | `stroke-linejoin:revert;` |
| … | Storybook 展示剩余 3 条生成示例 |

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
| `marker-start:none` | `marker-start:none;` |
| `marker-start:inherit` | `marker-start:inherit;` |
| `marker-start:initial` | `marker-start:initial;` |
| `marker-start:revert` | `marker-start:revert;` |
| `marker-start:revert-layer` | `marker-start:revert-layer;` |
| `marker-start:unset` | `marker-start:unset;` |
| `marker-start:url(#arrow-start)` | `marker-start:url(#arrow-start);` |
| `marker-start:[url(#arrow-start)]` | `marker-start:url(#arrow-start);` |

### marker-mid

| 名称 | 结果 |
|---|---|
| `marker-mid:none` | `marker-mid:none;` |
| `marker-mid:inherit` | `marker-mid:inherit;` |
| `marker-mid:initial` | `marker-mid:initial;` |
| `marker-mid:revert` | `marker-mid:revert;` |
| `marker-mid:revert-layer` | `marker-mid:revert-layer;` |
| `marker-mid:unset` | `marker-mid:unset;` |
| `marker-mid:url(#marker-dot)` | `marker-mid:url(#marker-dot);` |
| `marker-mid:[url(#marker-dot)]` | `marker-mid:url(#marker-dot);` |

### marker-end

| 名称 | 结果 |
|---|---|
| `marker-end:none` | `marker-end:none;` |
| `marker-end:inherit` | `marker-end:inherit;` |
| `marker-end:initial` | `marker-end:initial;` |
| `marker-end:revert` | `marker-end:revert;` |
| `marker-end:revert-layer` | `marker-end:revert-layer;` |
| `marker-end:unset` | `marker-end:unset;` |
| `marker-end:url(#arrow-end)` | `marker-end:url(#arrow-end);` |
| `marker-end:[url(#arrow-end)]` | `marker-end:url(#arrow-end);` |

## filters

### blur · stable · composer

| 名称 | 结果 |
|---|---|
| `blur:none` | `--T-blur:blur(0);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `blur:1x` | `--T-blur:blur(var(--blur-1x));filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `blur:2x` | `--T-blur:blur(var(--blur-2x));filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `blur:3x` | `--T-blur:blur(var(--blur-3x));filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `blur:4x` | `--T-blur:blur(var(--blur-4x));filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `blur:5x` | `--T-blur:blur(var(--blur-5x));filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `blur:6x` | `--T-blur:blur(var(--blur-6x));filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |

### brightness · stable · composer

| 名称 | 结果 |
|---|---|
| `brightness:0` | `--T-brightness:brightness(0%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `brightness:5` | `--T-brightness:brightness(5%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `brightness:10` | `--T-brightness:brightness(10%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `brightness:20` | `--T-brightness:brightness(20%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `brightness:25` | `--T-brightness:brightness(25%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `brightness:30` | `--T-brightness:brightness(30%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `brightness:40` | `--T-brightness:brightness(40%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `brightness:50` | `--T-brightness:brightness(50%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `brightness:60` | `--T-brightness:brightness(60%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| … | Storybook 展示剩余 9 条生成示例 |

### contrast · stable · composer

| 名称 | 结果 |
|---|---|
| `contrast:0` | `--T-contrast:contrast(0%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `contrast:5` | `--T-contrast:contrast(5%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `contrast:10` | `--T-contrast:contrast(10%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `contrast:20` | `--T-contrast:contrast(20%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `contrast:25` | `--T-contrast:contrast(25%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `contrast:30` | `--T-contrast:contrast(30%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `contrast:40` | `--T-contrast:contrast(40%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `contrast:50` | `--T-contrast:contrast(50%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `contrast:60` | `--T-contrast:contrast(60%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| … | Storybook 展示剩余 9 条生成示例 |

### grayscale · stable · composer

| 名称 | 结果 |
|---|---|
| `grayscale:0` | `--T-grayscale:grayscale(0%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `grayscale:5` | `--T-grayscale:grayscale(5%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `grayscale:10` | `--T-grayscale:grayscale(10%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `grayscale:20` | `--T-grayscale:grayscale(20%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `grayscale:25` | `--T-grayscale:grayscale(25%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `grayscale:30` | `--T-grayscale:grayscale(30%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `grayscale:40` | `--T-grayscale:grayscale(40%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `grayscale:50` | `--T-grayscale:grayscale(50%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `grayscale:60` | `--T-grayscale:grayscale(60%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| … | Storybook 展示剩余 9 条生成示例 |

### invert · stable · composer

| 名称 | 结果 |
|---|---|
| `invert:0` | `--T-invert:invert(0%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `invert:5` | `--T-invert:invert(5%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `invert:10` | `--T-invert:invert(10%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `invert:20` | `--T-invert:invert(20%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `invert:25` | `--T-invert:invert(25%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `invert:30` | `--T-invert:invert(30%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `invert:40` | `--T-invert:invert(40%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `invert:50` | `--T-invert:invert(50%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `invert:60` | `--T-invert:invert(60%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| … | Storybook 展示剩余 9 条生成示例 |

### filter-opacity · stable · composer

| 名称 | 结果 |
|---|---|
| `filter-opacity:0` | `--T-opacity:opacity(0%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `filter-opacity:5` | `--T-opacity:opacity(5%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `filter-opacity:10` | `--T-opacity:opacity(10%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `filter-opacity:20` | `--T-opacity:opacity(20%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `filter-opacity:25` | `--T-opacity:opacity(25%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `filter-opacity:30` | `--T-opacity:opacity(30%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `filter-opacity:40` | `--T-opacity:opacity(40%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `filter-opacity:50` | `--T-opacity:opacity(50%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `filter-opacity:60` | `--T-opacity:opacity(60%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| … | Storybook 展示剩余 9 条生成示例 |

### saturate · stable · composer

| 名称 | 结果 |
|---|---|
| `saturate:0` | `--T-saturate:saturate(0%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `saturate:5` | `--T-saturate:saturate(5%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `saturate:10` | `--T-saturate:saturate(10%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `saturate:20` | `--T-saturate:saturate(20%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `saturate:25` | `--T-saturate:saturate(25%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `saturate:30` | `--T-saturate:saturate(30%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `saturate:40` | `--T-saturate:saturate(40%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `saturate:50` | `--T-saturate:saturate(50%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `saturate:60` | `--T-saturate:saturate(60%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| … | Storybook 展示剩余 9 条生成示例 |

### sepia · stable · composer

| 名称 | 结果 |
|---|---|
| `sepia:0` | `--T-sepia:sepia(0%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `sepia:5` | `--T-sepia:sepia(5%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `sepia:10` | `--T-sepia:sepia(10%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `sepia:20` | `--T-sepia:sepia(20%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `sepia:25` | `--T-sepia:sepia(25%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `sepia:30` | `--T-sepia:sepia(30%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `sepia:40` | `--T-sepia:sepia(40%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `sepia:50` | `--T-sepia:sepia(50%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `sepia:60` | `--T-sepia:sepia(60%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| … | Storybook 展示剩余 9 条生成示例 |

### hue-rotate · stable · composer

| 名称 | 结果 |
|---|---|
| `hue-rotate:0` | `--T-hue-rotate:hue-rotate(0);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `hue-rotate:45` | `--T-hue-rotate:hue-rotate(45deg);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `hue-rotate:90` | `--T-hue-rotate:hue-rotate(90deg);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `hue-rotate:180` | `--T-hue-rotate:hue-rotate(180deg);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `hue-rotate:270` | `--T-hue-rotate:hue-rotate(270deg);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |

### drop-shadow · stable · composer

| 名称 | 结果 |
|---|---|
| `drop-shadow:none` | `--T-drop-shadow:;filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `drop-shadow:1x` | `--T-drop-shadow:var(--drop-shadow-1x);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `drop-shadow:2x` | `--T-drop-shadow:var(--drop-shadow-2x);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `drop-shadow:3x` | `--T-drop-shadow:var(--drop-shadow-3x);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `drop-shadow:4x` | `--T-drop-shadow:var(--drop-shadow-4x);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `drop-shadow:5x` | `--T-drop-shadow:var(--drop-shadow-5x);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-opacity,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |

### filter

| 名称 | 结果 |
|---|---|
| `filter:none` | `filter:none;` |
| `filter:inherit` | `filter:inherit;` |
| `filter:initial` | `filter:initial;` |
| `filter:revert` | `filter:revert;` |
| `filter:revert-layer` | `filter:revert-layer;` |
| `filter:unset` | `filter:unset;` |

### backdrop-blur · stable · composer

| 名称 | 结果 |
|---|---|
| `backdrop-blur:none` | `--T-backdrop-blur:blur(0);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-blur:1x` | `--T-backdrop-blur:blur(var(--blur-1x));-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-blur:2x` | `--T-backdrop-blur:blur(var(--blur-2x));-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-blur:3x` | `--T-backdrop-blur:blur(var(--blur-3x));-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-blur:4x` | `--T-backdrop-blur:blur(var(--blur-4x));-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-blur:5x` | `--T-backdrop-blur:blur(var(--blur-5x));-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-blur:6x` | `--T-backdrop-blur:blur(var(--blur-6x));-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |

### backdrop-brightness · stable · composer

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
| … | Storybook 展示剩余 9 条生成示例 |

### backdrop-contrast · stable · composer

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
| … | Storybook 展示剩余 9 条生成示例 |

### backdrop-grayscale · stable · composer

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
| … | Storybook 展示剩余 9 条生成示例 |

### backdrop-invert · stable · composer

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
| … | Storybook 展示剩余 9 条生成示例 |

### backdrop-saturate · stable · composer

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
| … | Storybook 展示剩余 9 条生成示例 |

### backdrop-sepia · stable · composer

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
| … | Storybook 展示剩余 9 条生成示例 |

### backdrop-hue-rotate · stable · composer

| 名称 | 结果 |
|---|---|
| `backdrop-hue-rotate:0` | `--T-backdrop-hue-rotate:hue-rotate(0);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-hue-rotate:45` | `--T-backdrop-hue-rotate:hue-rotate(45deg);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-hue-rotate:90` | `--T-backdrop-hue-rotate:hue-rotate(90deg);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-hue-rotate:180` | `--T-backdrop-hue-rotate:hue-rotate(180deg);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-hue-rotate:270` | `--T-backdrop-hue-rotate:hue-rotate(270deg);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |

### backdrop-opacity · stable · composer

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
| … | Storybook 展示剩余 9 条生成示例 |

### backdrop-filter

| 名称 | 结果 |
|---|---|
| `backdrop-filter:none` | `backdrop-filter:none;` |
| `backdrop-filter:inherit` | `backdrop-filter:inherit;` |
| `backdrop-filter:initial` | `backdrop-filter:initial;` |
| `backdrop-filter:revert` | `backdrop-filter:revert;` |
| `backdrop-filter:revert-layer` | `backdrop-filter:revert-layer;` |
| `backdrop-filter:unset` | `backdrop-filter:unset;` |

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
| … | Storybook 展示剩余 376 条生成示例 |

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
| … | Storybook 展示剩余 376 条生成示例 |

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
| … | Storybook 展示剩余 8 条生成示例 |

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
| … | Storybook 展示剩余 8 条生成示例 |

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

## transforms

### transform

| 名称 | 结果 |
|---|---|
| `transform:none` | `transform:none;` |
| `transform:[translateX(6px)_rotate(12deg)_scale(1.1)]` | `transform:translateX(6px) rotate(12deg) scale(1.1);` |
| `transform:$transform` | `transform:var(--transform);` |
| `transform:inherit` | `transform:inherit;` |
| `transform:initial` | `transform:initial;` |
| `transform:revert` | `transform:revert;` |
| `transform:revert-layer` | `transform:revert-layer;` |
| `transform:unset` | `transform:unset;` |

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
| … | Storybook 展示剩余 7 条生成示例 |

### transform-box

| 名称 | 结果 |
|---|---|
| `transform-box:border-box` | `transform-box:border-box;` |
| `transform-box:content-box` | `transform-box:content-box;` |
| `transform-box:fill-box` | `transform-box:fill-box;` |
| `transform-box:stroke-box` | `transform-box:stroke-box;` |
| `transform-box:view-box` | `transform-box:view-box;` |
| `transform-box:inherit` | `transform-box:inherit;` |
| `transform-box:initial` | `transform-box:initial;` |
| `transform-box:revert` | `transform-box:revert;` |
| `transform-box:revert-layer` | `transform-box:revert-layer;` |
| … | Storybook 展示剩余 3 条生成示例 |

### transform-style

| 名称 | 结果 |
|---|---|
| `transform-style:flat` | `transform-style:flat;` |
| `transform-style:preserve-3d` | `transform-style:preserve-3d;` |
| `transform-style:inherit` | `transform-style:inherit;` |
| `transform-style:initial` | `transform-style:initial;` |
| `transform-style:revert` | `transform-style:revert;` |
| `transform-style:revert-layer` | `transform-style:revert-layer;` |
| `transform-style:unset` | `transform-style:unset;` |
| `transform-style:[preserve-3d]` | `transform-style:preserve-3d;` |
| `transform-style:$transformStyle` | `transform-style:var(--transformStyle);` |

### translate · stable · mixed

| 名称 | 结果 |
|---|---|
| `translate:full` | `--T-translate-x:100%;translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate:none` | `translate:none;` |
| `translate:1` | `--T-translate-x:calc(var(--spacing) * 1);translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate:1/2` | `--T-translate-x:50%;translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate:[8px_4px]` | `--T-translate-x:8px;--T-translate-y:4px;translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate:[8px_4px_2px]` | `--T-translate-x:8px;--T-translate-y:4px;--T-translate-z:2px;translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate:$translate` | `translate:var(--translate);` |
| `translate:inherit` | `translate:inherit;` |
| `translate:initial` | `translate:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

### translate-x · advanced · composer

| 名称 | 结果 |
|---|---|
| `translate-x:1` | `--T-translate-x:calc(var(--spacing) * 1);translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate-x:2` | `--T-translate-x:calc(var(--spacing) * 2);translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate-x:4` | `--T-translate-x:calc(var(--spacing) * 4);translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate-x:8` | `--T-translate-x:calc(var(--spacing) * 8);translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate-x:1/2` | `--T-translate-x:50%;translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate-x:full` | `--T-translate-x:100%;translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate-x:[12px]` | `--T-translate-x:12px;translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate-x:$translateX` | `--T-translate-x:var(--translateX);translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |

### translate-y · advanced · composer

| 名称 | 结果 |
|---|---|
| `translate-y:1` | `--T-translate-y:calc(var(--spacing) * 1);translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate-y:2` | `--T-translate-y:calc(var(--spacing) * 2);translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate-y:4` | `--T-translate-y:calc(var(--spacing) * 4);translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate-y:8` | `--T-translate-y:calc(var(--spacing) * 8);translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate-y:1/2` | `--T-translate-y:50%;translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate-y:full` | `--T-translate-y:100%;translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate-y:[12px]` | `--T-translate-y:12px;translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate-y:$translateY` | `--T-translate-y:var(--translateY);translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |

### translate-z · advanced · composer

| 名称 | 结果 |
|---|---|
| `translate-z:1` | `--T-translate-z:calc(var(--spacing) * 1);translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate-z:2` | `--T-translate-z:calc(var(--spacing) * 2);translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate-z:4` | `--T-translate-z:calc(var(--spacing) * 4);translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate-z:8` | `--T-translate-z:calc(var(--spacing) * 8);translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate-z:[12px]` | `--T-translate-z:12px;translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate-z:[-12px]` | `--T-translate-z:-12px;translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |
| `translate-z:$translateZ` | `--T-translate-z:var(--translateZ);translate:var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0);` |

### scale · stable · mixed

| 名称 | 结果 |
|---|---|
| `scale:none` | `scale:none;` |
| `scale:50` | `--T-scale-x:50%;--T-scale-y:50%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale:100` | `--T-scale-x:100%;--T-scale-y:100%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale:150` | `--T-scale-x:150%;--T-scale-y:150%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale:[1.25]` | `--T-scale-x:1.25;--T-scale-y:1.25;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale:[1.25_0.75]` | `--T-scale-x:1.25;--T-scale-y:0.75;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale:[1.25_0.75_1]` | `--T-scale-x:1.25;--T-scale-y:0.75;--T-scale-z:1;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale:$scale` | `scale:var(--scale);` |
| `scale:inherit` | `scale:inherit;` |
| … | Storybook 展示剩余 4 条生成示例 |

### scale-x · advanced · composer

| 名称 | 结果 |
|---|---|
| `scale-x:50` | `--T-scale-x:50%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-x:75` | `--T-scale-x:75%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-x:90` | `--T-scale-x:90%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-x:100` | `--T-scale-x:100%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-x:110` | `--T-scale-x:110%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-x:125` | `--T-scale-x:125%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-x:[1.25]` | `--T-scale-x:1.25;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-x:$scaleX` | `--T-scale-x:var(--scaleX);scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |

### scale-y · advanced · composer

| 名称 | 结果 |
|---|---|
| `scale-y:50` | `--T-scale-y:50%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-y:75` | `--T-scale-y:75%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-y:90` | `--T-scale-y:90%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-y:100` | `--T-scale-y:100%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-y:110` | `--T-scale-y:110%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-y:125` | `--T-scale-y:125%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-y:[1.25]` | `--T-scale-y:1.25;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-y:$scaleY` | `--T-scale-y:var(--scaleY);scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |

### scale-z · advanced · composer

| 名称 | 结果 |
|---|---|
| `scale-z:50` | `--T-scale-z:50%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-z:75` | `--T-scale-z:75%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-z:90` | `--T-scale-z:90%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-z:100` | `--T-scale-z:100%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-z:110` | `--T-scale-z:110%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-z:125` | `--T-scale-z:125%;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-z:[1.25]` | `--T-scale-z:1.25;scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |
| `scale-z:$scaleZ` | `--T-scale-z:var(--scaleZ);scale:var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1);` |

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
| … | Storybook 展示剩余 11 条生成示例 |

### rotate-x · advanced · composer

| 名称 | 结果 |
|---|---|
| `rotate-x:45` | `--T-rotate-x:rotateX(45deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |
| `rotate-x:90` | `--T-rotate-x:rotateX(90deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |
| `rotate-x:180` | `--T-rotate-x:rotateX(180deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |
| `rotate-x:270` | `--T-rotate-x:rotateX(270deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |
| `rotate-x:[0.5turn]` | `--T-rotate-x:rotateX(0.5turn);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |
| `rotate-x:$rotateX` | `--T-rotate-x:rotateX(var(--rotateX));transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |

### rotate-y · advanced · composer

| 名称 | 结果 |
|---|---|
| `rotate-y:45` | `--T-rotate-y:rotateY(45deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |
| `rotate-y:90` | `--T-rotate-y:rotateY(90deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |
| `rotate-y:180` | `--T-rotate-y:rotateY(180deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |
| `rotate-y:270` | `--T-rotate-y:rotateY(270deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |
| `rotate-y:[0.5turn]` | `--T-rotate-y:rotateY(0.5turn);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |
| `rotate-y:$rotateY` | `--T-rotate-y:rotateY(var(--rotateY));transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |

### rotate-z · advanced · composer

| 名称 | 结果 |
|---|---|
| `rotate-z:45` | `--T-rotate-z:rotateZ(45deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |
| `rotate-z:90` | `--T-rotate-z:rotateZ(90deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |
| `rotate-z:180` | `--T-rotate-z:rotateZ(180deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |
| `rotate-z:270` | `--T-rotate-z:rotateZ(270deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |
| `rotate-z:[0.5turn]` | `--T-rotate-z:rotateZ(0.5turn);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |
| `rotate-z:$rotateZ` | `--T-rotate-z:rotateZ(var(--rotateZ));transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |

### skew · stable · composer

| 名称 | 结果 |
|---|---|
| `skew:3` | `--T-skew:skew(3deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |
| `skew:6` | `--T-skew:skew(6deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |
| `skew:12` | `--T-skew:skew(12deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |
| `skew:45` | `--T-skew:skew(45deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |
| `skew:[12deg_6deg]` | `--T-skew:skew(12deg, 6deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |
| `skew:$skew` | `--T-skew:skew(var(--skew));transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |

### skew-x · advanced · composer

| 名称 | 结果 |
|---|---|
| `skew-x:3` | `--T-skew-x:skewX(3deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |
| `skew-x:6` | `--T-skew-x:skewX(6deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |
| `skew-x:12` | `--T-skew-x:skewX(12deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |
| `skew-x:45` | `--T-skew-x:skewX(45deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |
| `skew-x:[0.5turn]` | `--T-skew-x:skewX(0.5turn);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |
| `skew-x:$skewX` | `--T-skew-x:skewX(var(--skewX));transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |

### skew-y · advanced · composer

| 名称 | 结果 |
|---|---|
| `skew-y:3` | `--T-skew-y:skewY(3deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |
| `skew-y:6` | `--T-skew-y:skewY(6deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |
| `skew-y:12` | `--T-skew-y:skewY(12deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |
| `skew-y:45` | `--T-skew-y:skewY(45deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |
| `skew-y:[0.5turn]` | `--T-skew-y:skewY(0.5turn);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |
| `skew-y:$skewY` | `--T-skew-y:skewY(var(--skewY));transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);` |

### perspective

| 名称 | 结果 |
|---|---|
| `perspective:none` | `perspective:none;` |
| `perspective:0` | `perspective:0px;` |
| `perspective:800` | `perspective:800px;` |
| `perspective:1.5` | `perspective:1.5px;` |
| `perspective:2rem` | `perspective:2rem;` |
| `perspective:[800px]` | `perspective:800px;` |
| `perspective:[calc(100px_+_1rem)]` | `perspective:calc(100px + 1rem);` |
| `perspective:$perspective` | `perspective:var(--perspective);` |
| `perspective:inherit` | `perspective:inherit;` |
| … | Storybook 展示剩余 4 条生成示例 |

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
| … | Storybook 展示剩余 7 条生成示例 |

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
| `backface-vis:[visible]` | `backface-visibility:visible;` |
| `backface-vis:$backfaceVisibility` | `backface-visibility:var(--backfaceVisibility);` |

### zoom

| 名称 | 结果 |
|---|---|
| `zoom:0.5` | `zoom:0.5;` |
| `zoom:1` | `zoom:1;` |
| `zoom:1.5` | `zoom:1.5;` |
| `zoom:2` | `zoom:2;` |
| `zoom:50%` | `zoom:50%;` |
| `zoom:100%` | `zoom:100%;` |
| `zoom:150%` | `zoom:150%;` |
| `zoom:200%` | `zoom:200%;` |
| `zoom:[calc(1_+_0.25)]` | `zoom:calc(1 + 0.25);` |
| … | Storybook 展示剩余 6 条生成示例 |

## motions

### offset-path

| 名称 | 结果 |
|---|---|
| `offset-path:none` | `offset-path:none;` |
| `offset-path:[ray(90deg_farthest-side)]` | `offset-path:ray(90deg farthest-side);` |
| `offset-path:[circle(32px_at_center)]` | `offset-path:circle(32px at center);` |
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
| `offset-rotate:90` | `offset-rotate:90deg;` |
| `offset-rotate:[auto_90deg]` | `offset-rotate:auto 90deg;` |

### offset-anchor

| 名称 | 结果 |
|---|---|
| `offset-anchor:auto` | `offset-anchor:auto;` |
| `offset-anchor:center` | `offset-anchor:center;` |
| `offset-anchor:top-left` | `offset-anchor:top left;` |

### offset-position

| 名称 | 结果 |
|---|---|
| `offset-position:normal` | `offset-position:normal;` |
| `offset-position:auto` | `offset-position:auto;` |
| `offset-position:[16px_16px]` | `offset-position:16px 16px;` |

## transitions

### transition · stable · shorthand

| 名称 | 结果 |
|---|---|
| `transition:full` | `transition-property:color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, opacity, box-shadow, transform, translate, scale, rotate, filter, backdrop-filter;transition-timing-function:ease;transition-duration:150ms;` |
| `transition:none` | `transition-property:none;transition-timing-function:ease;transition-duration:150ms;` |
| `transition:all` | `transition-property:all;transition-timing-function:ease;transition-duration:150ms;` |
| `transition:colors` | `transition-property:color, background-color, border-color, outline-color, text-decoration-color, fill, stroke;transition-timing-function:ease;transition-duration:150ms;` |
| `transition:opacity` | `transition-property:opacity;transition-timing-function:ease;transition-duration:150ms;` |
| `transition:shadow` | `transition-property:box-shadow;transition-timing-function:ease;transition-duration:150ms;` |
| `transition:transform` | `transition-property:transform, translate, scale, rotate;transition-timing-function:ease;transition-duration:150ms;` |
| `transition:[opacity_200ms_ease]` | `transition:opacity 200ms ease;` |
| `transition:$transition` | `transition:var(--transition);` |
| … | Storybook 展示剩余 5 条生成示例 |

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
| … | Storybook 展示剩余 4 条生成示例 |

### transition-duration

| 名称 | 结果 |
|---|---|
| `transition-duration:0` | `transition-duration:0s;` |
| `transition-duration:75` | `transition-duration:75ms;` |
| `transition-duration:100` | `transition-duration:100ms;` |
| `transition-duration:150` | `transition-duration:150ms;` |
| `transition-duration:200` | `transition-duration:200ms;` |
| `transition-duration:300` | `transition-duration:300ms;` |
| `transition-duration:500` | `transition-duration:500ms;` |
| `transition-duration:700` | `transition-duration:700ms;` |
| `transition-duration:1000` | `transition-duration:1000ms;` |
| … | Storybook 展示剩余 7 条生成示例 |

### transition-timing-function

| 名称 | 结果 |
|---|---|
| `transition-timing:linear` | `transition-timing-function:linear;` |
| `transition-timing:ease` | `transition-timing-function:ease;` |
| `transition-timing:ease-in` | `transition-timing-function:ease-in;` |
| `transition-timing:ease-out` | `transition-timing-function:ease-out;` |
| `transition-timing:ease-in-out` | `transition-timing-function:ease-in-out;` |
| `transition-timing:step-start` | `transition-timing-function:step-start;` |
| `transition-timing:step-end` | `transition-timing-function:step-end;` |
| `transition-timing:accelerate` | `transition-timing-function:var(--timing-accelerate);` |
| `transition-timing:decelerate` | `transition-timing-function:var(--timing-decelerate);` |
| … | Storybook 展示剩余 10 条生成示例 |

### transition-delay

| 名称 | 结果 |
|---|---|
| `transition-delay:0` | `transition-delay:0s;` |
| `transition-delay:-75` | `transition-delay:-75ms;` |
| `transition-delay:75` | `transition-delay:75ms;` |
| `transition-delay:100` | `transition-delay:100ms;` |
| `transition-delay:150` | `transition-delay:150ms;` |
| `transition-delay:200` | `transition-delay:200ms;` |
| `transition-delay:300` | `transition-delay:300ms;` |
| `transition-delay:500` | `transition-delay:500ms;` |
| `transition-delay:700` | `transition-delay:700ms;` |
| … | Storybook 展示剩余 8 条生成示例 |

### transition-behavior

| 名称 | 结果 |
|---|---|
| `transition-behavior:normal` | `transition-behavior:normal;` |
| `transition-behavior:allow-discrete` | `transition-behavior:allow-discrete;` |
| `transition-behavior:inherit` | `transition-behavior:inherit;` |
| `transition-behavior:initial` | `transition-behavior:initial;` |
| `transition-behavior:revert` | `transition-behavior:revert;` |
| `transition-behavior:revert-layer` | `transition-behavior:revert-layer;` |
| `transition-behavior:unset` | `transition-behavior:unset;` |
| `transition-behavior:[normal,_allow-discrete]` | `transition-behavior:normal, allow-discrete;` |
| `transition-behavior:$behavior` | `transition-behavior:var(--behavior);` |

### view-transition-name

| 名称 | 结果 |
|---|---|
| `view-transition-name:none` | `view-transition-name:none;` |
| `view-transition-name:auto` | `view-transition-name:auto;` |
| `view-transition-name:match-element` | `view-transition-name:match-element;` |
| `view-transition-name:header` | `view-transition-name:header;` |
| `view-transition-name:[hero-card]` | `view-transition-name:hero-card;` |
| `view-transition-name:$viewTransitionName` | `view-transition-name:var(--viewTransitionName);` |
| `view-transition-name:inherit` | `view-transition-name:inherit;` |
| `view-transition-name:initial` | `view-transition-name:initial;` |
| `view-transition-name:revert` | `view-transition-name:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### view-transition-class

| 名称 | 结果 |
|---|---|
| `view-transition-class:none` | `view-transition-class:none;` |
| `view-transition-class:card` | `view-transition-class:card;` |
| `view-transition-class:[card_featured]` | `view-transition-class:card featured;` |
| `view-transition-class:$viewTransitionClass` | `view-transition-class:var(--viewTransitionClass);` |
| `view-transition-class:inherit` | `view-transition-class:inherit;` |
| `view-transition-class:initial` | `view-transition-class:initial;` |
| `view-transition-class:revert` | `view-transition-class:revert;` |
| `view-transition-class:revert-layer` | `view-transition-class:revert-layer;` |
| `view-transition-class:unset` | `view-transition-class:unset;` |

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
| … | Storybook 展示剩余 2 条生成示例 |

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
| `view-transition-scope:[none]` | `view-transition-scope:none;` |
| `view-transition-scope:$viewTransitionScope` | `view-transition-scope:var(--viewTransitionScope);` |

## animations

### animation · stable · shorthand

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
| … | Storybook 展示剩余 102 条生成示例 |

### animation-name

| 名称 | 结果 |
|---|---|
| `animation-name:none` | `animation-name:none;` |
| `animation-name:pulse` | `animation-name:pulse;` |
| `animation-name:bounce` | `animation-name:bounce;` |
| `animation-name:spin` | `animation-name:spin;` |
| `animation-name:ping` | `animation-name:ping;` |
| `animation-name:bounce-alt` | `animation-name:bounce-alt;` |
| `animation-name:flash` | `animation-name:flash;` |
| `animation-name:pulse-alt` | `animation-name:pulse-alt;` |
| `animation-name:rubber-band` | `animation-name:rubber-band;` |
| … | Storybook 展示剩余 103 条生成示例 |

### animation-duration

| 名称 | 结果 |
|---|---|
| `animation-duration:auto` | `animation-duration:auto;` |
| `animation-duration:0` | `animation-duration:0s;` |
| `animation-duration:200` | `animation-duration:200ms;` |
| `animation-duration:300` | `animation-duration:300ms;` |
| `animation-duration:500` | `animation-duration:500ms;` |
| `animation-duration:700` | `animation-duration:700ms;` |
| `animation-duration:1000` | `animation-duration:1000ms;` |
| `animation-duration:[2s]` | `animation-duration:2s;` |
| `animation-duration:$duration` | `animation-duration:var(--duration);` |
| … | Storybook 展示剩余 5 条生成示例 |

### animation-timing-function

| 名称 | 结果 |
|---|---|
| `animation-timing:linear` | `animation-timing-function:linear;` |
| `animation-timing:ease` | `animation-timing-function:ease;` |
| `animation-timing:ease-in` | `animation-timing-function:ease-in;` |
| `animation-timing:ease-out` | `animation-timing-function:ease-out;` |
| `animation-timing:ease-in-out` | `animation-timing-function:ease-in-out;` |
| `animation-timing:step-start` | `animation-timing-function:step-start;` |
| `animation-timing:step-end` | `animation-timing-function:step-end;` |
| `animation-timing:accelerate` | `animation-timing-function:var(--timing-accelerate);` |
| `animation-timing:decelerate` | `animation-timing-function:var(--timing-decelerate);` |
| … | Storybook 展示剩余 10 条生成示例 |

### animation-delay

| 名称 | 结果 |
|---|---|
| `animation-delay:0` | `animation-delay:0s;` |
| `animation-delay:-200` | `animation-delay:-200ms;` |
| `animation-delay:200` | `animation-delay:200ms;` |
| `animation-delay:300` | `animation-delay:300ms;` |
| `animation-delay:500` | `animation-delay:500ms;` |
| `animation-delay:700` | `animation-delay:700ms;` |
| `animation-delay:1000` | `animation-delay:1000ms;` |
| `animation-delay:[calc(1s_-_200ms)]` | `animation-delay:calc(1s - 200ms);` |
| `animation-delay:$delay` | `animation-delay:var(--delay);` |
| … | Storybook 展示剩余 5 条生成示例 |

### animation-iteration-count

| 名称 | 结果 |
|---|---|
| `animation-iteration:infinite` | `animation-iteration-count:infinite;` |
| `animation-iteration:0` | `animation-iteration-count:0;` |
| `animation-iteration:1` | `animation-iteration-count:1;` |
| `animation-iteration:2` | `animation-iteration-count:2;` |
| `animation-iteration:2.5` | `animation-iteration-count:2.5;` |
| `animation-iteration:3` | `animation-iteration-count:3;` |
| `animation-iteration:[2,_infinite]` | `animation-iteration-count:2, infinite;` |
| `animation-iteration:$iterations` | `animation-iteration-count:var(--iterations);` |
| `animation-iteration:inherit` | `animation-iteration-count:inherit;` |
| … | Storybook 展示剩余 4 条生成示例 |

### animation-direction

| 名称 | 结果 |
|---|---|
| `animation-direction:normal` | `animation-direction:normal;` |
| `animation-direction:reverse` | `animation-direction:reverse;` |
| `animation-direction:alternate` | `animation-direction:alternate;` |
| `animation-direction:alternate-reverse` | `animation-direction:alternate-reverse;` |
| `animation-direction:[normal,_reverse]` | `animation-direction:normal, reverse;` |
| `animation-direction:$direction` | `animation-direction:var(--direction);` |
| `animation-direction:inherit` | `animation-direction:inherit;` |
| `animation-direction:initial` | `animation-direction:initial;` |
| `animation-direction:revert` | `animation-direction:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### animation-fill-mode

| 名称 | 结果 |
|---|---|
| `animation-fill:none` | `animation-fill-mode:none;` |
| `animation-fill:forwards` | `animation-fill-mode:forwards;` |
| `animation-fill:backwards` | `animation-fill-mode:backwards;` |
| `animation-fill:both` | `animation-fill-mode:both;` |
| `animation-fill:[none,_both]` | `animation-fill-mode:none, both;` |
| `animation-fill:$fillMode` | `animation-fill-mode:var(--fillMode);` |
| `animation-fill:inherit` | `animation-fill-mode:inherit;` |
| `animation-fill:initial` | `animation-fill-mode:initial;` |
| `animation-fill:revert` | `animation-fill-mode:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### animation-play-state

| 名称 | 结果 |
|---|---|
| `animation-play:paused` | `animation-play-state:paused;` |
| `animation-play:running` | `animation-play-state:running;` |
| `animation-play:[running,_paused]` | `animation-play-state:running, paused;` |
| `animation-play:$playState` | `animation-play-state:var(--playState);` |
| `animation-play:inherit` | `animation-play-state:inherit;` |
| `animation-play:initial` | `animation-play-state:initial;` |
| `animation-play:revert` | `animation-play-state:revert;` |
| `animation-play:revert-layer` | `animation-play-state:revert-layer;` |
| `animation-play:unset` | `animation-play-state:unset;` |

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
| `animation-composition:[replace,_add]` | `animation-composition:replace, add;` |
| … | Storybook 展示剩余 1 条生成示例 |

### animation-timeline

| 名称 | 结果 |
|---|---|
| `animation-timeline:auto` | `animation-timeline:auto;` |
| `animation-timeline:none` | `animation-timeline:none;` |
| `animation-timeline:--reveal` | `animation-timeline:--reveal;` |
| `animation-timeline:[scroll()]` | `animation-timeline:scroll();` |
| `animation-timeline:[view()]` | `animation-timeline:view();` |
| `animation-timeline:$timeline` | `animation-timeline:var(--timeline);` |
| `animation-timeline:inherit` | `animation-timeline:inherit;` |
| `animation-timeline:initial` | `animation-timeline:initial;` |
| `animation-timeline:revert` | `animation-timeline:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### animation-range-start

| 名称 | 结果 |
|---|---|
| `animation-range-start:normal` | `animation-range-start:normal;` |
| `animation-range-start:cover` | `animation-range-start:cover;` |
| `animation-range-start:contain` | `animation-range-start:contain;` |
| `animation-range-start:entry` | `animation-range-start:entry;` |
| `animation-range-start:exit` | `animation-range-start:exit;` |
| `animation-range-start:entry-crossing` | `animation-range-start:entry-crossing;` |
| `animation-range-start:exit-crossing` | `animation-range-start:exit-crossing;` |
| `animation-range-start:scroll` | `animation-range-start:scroll;` |
| `animation-range-start:10%` | `animation-range-start:10%;` |
| … | Storybook 展示剩余 7 条生成示例 |

### animation-range-end

| 名称 | 结果 |
|---|---|
| `animation-range-end:normal` | `animation-range-end:normal;` |
| `animation-range-end:cover` | `animation-range-end:cover;` |
| `animation-range-end:contain` | `animation-range-end:contain;` |
| `animation-range-end:entry` | `animation-range-end:entry;` |
| `animation-range-end:exit` | `animation-range-end:exit;` |
| `animation-range-end:entry-crossing` | `animation-range-end:entry-crossing;` |
| `animation-range-end:exit-crossing` | `animation-range-end:exit-crossing;` |
| `animation-range-end:scroll` | `animation-range-end:scroll;` |
| `animation-range-end:90%` | `animation-range-end:90%;` |
| … | Storybook 展示剩余 7 条生成示例 |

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
| … | Storybook 展示剩余 34 条生成示例 |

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
| … | Storybook 展示剩余 9 条生成示例 |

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
| … | Storybook 展示剩余 3 条生成示例 |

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
| … | Storybook 展示剩余 8 条生成示例 |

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
| … | Storybook 展示剩余 4 条生成示例 |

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
| `interactivity:[inert]` | `interactivity:inert;` |
| `interactivity:$interactivity` | `interactivity:var(--interactivity);` |

### interest-delay-start

| 名称 | 结果 |
|---|---|
| `interest-delay-start:normal` | `interest-delay-start:normal;` |
| `interest-delay-start:100` | `interest-delay-start:100ms;` |
| `interest-delay-start:200` | `interest-delay-start:200ms;` |
| `interest-delay-start:[0.4s]` | `interest-delay-start:0.4s;` |
| `interest-delay-start:$interestDelayStart` | `interest-delay-start:var(--interestDelayStart);` |
| `interest-delay-start:inherit` | `interest-delay-start:inherit;` |
| `interest-delay-start:initial` | `interest-delay-start:initial;` |
| `interest-delay-start:revert` | `interest-delay-start:revert;` |
| `interest-delay-start:revert-layer` | `interest-delay-start:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### interest-delay-end

| 名称 | 结果 |
|---|---|
| `interest-delay-end:normal` | `interest-delay-end:normal;` |
| `interest-delay-end:100` | `interest-delay-end:100ms;` |
| `interest-delay-end:200` | `interest-delay-end:200ms;` |
| `interest-delay-end:[0.4s]` | `interest-delay-end:0.4s;` |
| `interest-delay-end:$interestDelayEnd` | `interest-delay-end:var(--interestDelayEnd);` |
| `interest-delay-end:inherit` | `interest-delay-end:inherit;` |
| `interest-delay-end:initial` | `interest-delay-end:initial;` |
| `interest-delay-end:revert` | `interest-delay-end:revert;` |
| `interest-delay-end:revert-layer` | `interest-delay-end:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### window-drag · experimental · direct

> window-drag is experimental and is not broadly supported by browsers.

| 名称 | 结果 |
|---|---|
| `window-drag:none` | `window-drag:none;` |
| `window-drag:move` | `window-drag:move;` |
| `window-drag:inherit` | `window-drag:inherit;` |
| `window-drag:initial` | `window-drag:initial;` |
| `window-drag:revert` | `window-drag:revert;` |
| `window-drag:revert-layer` | `window-drag:revert-layer;` |
| `window-drag:unset` | `window-drag:unset;` |
| `window-drag:[move]` | `window-drag:move;` |
| `window-drag:$windowDrag` | `window-drag:var(--windowDrag);` |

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
| … | Storybook 展示剩余 13 条生成示例 |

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
| `field-sizing:[content]` | `field-sizing:content;` |
| `field-sizing:$fieldSizing` | `field-sizing:var(--fieldSizing);` |

### accent-color

| 名称 | 结果 |
|---|---|
| `accent-color:auto` | `accent-color:auto;` |
| `accent-color:gray-100` | `accent-color:var(--color-gray-100);` |
| `accent-color:gray-150` | `accent-color:var(--color-gray-150);` |
| `accent-color:gray-200` | `accent-color:var(--color-gray-200);` |
| `accent-color:gray-300` | `accent-color:var(--color-gray-300);` |
| `accent-color:gray-400` | `accent-color:var(--color-gray-400);` |
| `accent-color:gray-500` | `accent-color:var(--color-gray-500);` |
| `accent-color:gray-600` | `accent-color:var(--color-gray-600);` |
| `accent-color:gray-700` | `accent-color:var(--color-gray-700);` |
| … | Storybook 展示剩余 377 条生成示例 |

### caret-color

| 名称 | 结果 |
|---|---|
| `caret-color:auto` | `caret-color:auto;` |
| `caret-color:gray-100` | `caret-color:var(--color-gray-100);` |
| `caret-color:gray-150` | `caret-color:var(--color-gray-150);` |
| `caret-color:gray-200` | `caret-color:var(--color-gray-200);` |
| `caret-color:gray-300` | `caret-color:var(--color-gray-300);` |
| `caret-color:gray-400` | `caret-color:var(--color-gray-400);` |
| `caret-color:gray-500` | `caret-color:var(--color-gray-500);` |
| `caret-color:gray-600` | `caret-color:var(--color-gray-600);` |
| `caret-color:gray-700` | `caret-color:var(--color-gray-700);` |
| … | Storybook 展示剩余 378 条生成示例 |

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
| … | Storybook 展示剩余 2 条生成示例 |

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
| `caret-animation:[manual]` | `caret-animation:manual;` |
| `caret-animation:$caretAnimation` | `caret-animation:var(--caretAnimation);` |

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
| … | Storybook 展示剩余 5 条生成示例 |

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
| `forced-color-adjust:[preserve-parent-color]` | `forced-color-adjust:preserve-parent-color;` |
| … | Storybook 展示剩余 1 条生成示例 |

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
| `print-color-adjust:[exact]` | `print-color-adjust:exact;` |
| `print-color-adjust:$printColorAdjust` | `print-color-adjust:var(--printColorAdjust);` |

## navigations

### screen-reader · stable · recipe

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

### nav-up · experimental · direct

> CSS Spatial Navigation properties have limited browser support.

| 名称 | 结果 |
|---|---|
| `nav-up:auto` | `nav-up:auto;` |
| `nav-up:[#next_current]` | `nav-up:#next current;` |

### nav-right · experimental · direct

> CSS Spatial Navigation properties have limited browser support.

| 名称 | 结果 |
|---|---|
| `nav-right:auto` | `nav-right:auto;` |
| `nav-right:[#next_current]` | `nav-right:#next current;` |

### nav-down · experimental · direct

> CSS Spatial Navigation properties have limited browser support.

| 名称 | 结果 |
|---|---|
| `nav-down:auto` | `nav-down:auto;` |
| `nav-down:[#next_current]` | `nav-down:#next current;` |

### nav-left · experimental · direct

> CSS Spatial Navigation properties have limited browser support.

| 名称 | 结果 |
|---|---|
| `nav-left:auto` | `nav-left:auto;` |
| `nav-left:[#next_current]` | `nav-left:#next current;` |

### spatial-navigation-contain · experimental · direct

> CSS Spatial Navigation properties have limited browser support.

| 名称 | 结果 |
|---|---|
| `spatial-nav-contain:auto` | `spatial-navigation-contain:auto;` |
| `spatial-nav-contain:contain` | `spatial-navigation-contain:contain;` |
| `spatial-nav-contain:inherit` | `spatial-navigation-contain:inherit;` |
| `spatial-nav-contain:initial` | `spatial-navigation-contain:initial;` |
| `spatial-nav-contain:revert` | `spatial-navigation-contain:revert;` |
| `spatial-nav-contain:revert-layer` | `spatial-navigation-contain:revert-layer;` |
| `spatial-nav-contain:unset` | `spatial-navigation-contain:unset;` |

### spatial-navigation-action · experimental · direct

> CSS Spatial Navigation properties have limited browser support.

| 名称 | 结果 |
|---|---|
| `spatial-nav-action:auto` | `spatial-navigation-action:auto;` |
| `spatial-nav-action:focus` | `spatial-navigation-action:focus;` |
| `spatial-nav-action:scroll` | `spatial-navigation-action:scroll;` |
| `spatial-nav-action:inherit` | `spatial-navigation-action:inherit;` |
| `spatial-nav-action:initial` | `spatial-navigation-action:initial;` |
| `spatial-nav-action:revert` | `spatial-navigation-action:revert;` |
| `spatial-nav-action:revert-layer` | `spatial-navigation-action:revert-layer;` |
| `spatial-nav-action:unset` | `spatial-navigation-action:unset;` |

### spatial-navigation-function · experimental · direct

> CSS Spatial Navigation properties have limited browser support.

| 名称 | 结果 |
|---|---|
| `spatial-nav-function:normal` | `spatial-navigation-function:normal;` |
| `spatial-nav-function:grid` | `spatial-navigation-function:grid;` |
| `spatial-nav-function:inherit` | `spatial-navigation-function:inherit;` |
| `spatial-nav-function:initial` | `spatial-navigation-function:initial;` |
| `spatial-nav-function:revert` | `spatial-navigation-function:revert;` |
| `spatial-nav-function:revert-layer` | `spatial-navigation-function:revert-layer;` |
| `spatial-nav-function:unset` | `spatial-navigation-function:unset;` |
