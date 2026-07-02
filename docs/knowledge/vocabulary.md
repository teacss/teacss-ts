# TeaCSS preset-standard 词汇表

`presetStandard` 的词汇参考按 [Rule 分组结构](rule-groups.md) 的 canonical group 顺序排列。每个二级标题是 canonical group id,每个三级标题是一页 rule / property。

- 语法以 v00 为准:冒号 `property:value`、统一 `@cond` 条件轴、值后 `!` important。
- 本文件列每页的代表性生成示例;完整逐值表以 Storybook `standard/<group>` 页面和 `stories/_vocab/tables.generated.json` 为准。
- 所有 utility 仍支持条件和 important 管线;分组迁移不改变 public class token、输出 CSS 或 merge 语义。
- 颜色值共用调色板 / 原始 CSS color / `$var` / `$var|fallback` / `/NN` 透明度语法,由各颜色属性自己的前缀承载。
- `bases/reset` 承载 cascade-wide `all:*`;不再有独立 `all` group/page。

Group order:

- [bases](#bases)
- [spacing](#spacing)
- [sizing](#sizing)
- [layouts](#layouts)
- [anchors](#anchors)
- [flexbox](#flexbox)
- [grids](#grids)
- [alignments](#alignments)
- [gutters](#gutters)
- [containments](#containments)
- [tables](#tables)
- [fragmentation](#fragmentation)
- [publishing](#publishing)
- [shapes](#shapes)
- [exclusions](#exclusions)
- [overflows](#overflows)
- [scrolling](#scrolling)
- [scrollbars](#scrollbars)
- [timelines](#timelines)
- [fonts](#fonts)
- [paragraphs](#paragraphs)
- [textflow](#textflow)
- [characters](#characters)
- [hyphenation](#hyphenation)
- [inlineflow](#inlineflow)
- [decorations](#decorations)
- [writing](#writing)
- [contents](#contents)
- [speech](#speech)
- [backgrounds](#backgrounds)
- [gradients](#gradients)
- [borders](#borders)
- [outlines](#outlines)
- [dividers](#dividers)
- [shadows](#shadows)
- [framing](#framing)
- [rendering](#rendering)
- [svgs](#svgs)
- [filters](#filters)
- [compositing](#compositing)
- [masking](#masking)
- [transforms](#transforms)
- [motions](#motions)
- [transitions](#transitions)
- [animations](#animations)
- [interactivity](#interactivity)
- [adjustments](#adjustments)
- [navigations](#navigations)

---

## bases

### variable

| 名称 | 结果 |
|---|---|
| `$gap:1rem` | `--gap:1rem;` |
| `$brand:#7c3aed` | `--brand:#7c3aed;` |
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
| … | Storybook 展示剩余 93 条生成示例 |

### margin

| 名称 | 结果 |
|---|---|
| `m:1x` | `margin:var(--spacing-1x);` |
| `m:2x` | `margin:var(--spacing-2x);` |
| `m:3x` | `margin:var(--spacing-3x);` |
| `m:4x` | `margin:var(--spacing-4x);` |
| `m:5x` | `margin:var(--spacing-5x);` |
| `m:6x` | `margin:var(--spacing-6x);` |
| … | Storybook 展示剩余 104 条生成示例 |

### space

| 名称 | 结果 |
|---|---|
| `space-x:1x` | `--T-space-x-reverse:0;margin-inline-start: calc(var(--spacing-1x) * var(--T-space-x-reverse));margin-inline-end: calc(var(--spacing-1x) * calc(1 - var(--T-space-x-reverse)));` |
| `space-x:2x` | `--T-space-x-reverse:0;margin-inline-start: calc(var(--spacing-2x) * var(--T-space-x-reverse));margin-inline-end: calc(var(--spacing-2x) * calc(1 - var(--T-space-x-reverse)));` |
| `space-x:3x` | `--T-space-x-reverse:0;margin-inline-start: calc(var(--spacing-3x) * var(--T-space-x-reverse));margin-inline-end: calc(var(--spacing-3x) * calc(1 - var(--T-space-x-reverse)));` |
| `space-x:4x` | `--T-space-x-reverse:0;margin-inline-start: calc(var(--spacing-4x) * var(--T-space-x-reverse));margin-inline-end: calc(var(--spacing-4x) * calc(1 - var(--T-space-x-reverse)));` |
| `space-x:5x` | `--T-space-x-reverse:0;margin-inline-start: calc(var(--spacing-5x) * var(--T-space-x-reverse));margin-inline-end: calc(var(--spacing-5x) * calc(1 - var(--T-space-x-reverse)));` |
| `space-x:6x` | `--T-space-x-reverse:0;margin-inline-start: calc(var(--spacing-6x) * var(--T-space-x-reverse));margin-inline-end: calc(var(--spacing-6x) * calc(1 - var(--T-space-x-reverse)));` |
| … | Storybook 展示剩余 12 条生成示例 |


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
| … | Storybook 展示剩余 25 条生成示例 |

### height

| 名称 | 结果 |
|---|---|
| `h:auto` | `height:auto;` |
| `h:full` | `height:100%;` |
| `h:1c` | `height:var(--container-1c);` |
| `h:2c` | `height:var(--container-2c);` |
| `h:3c` | `height:var(--container-3c);` |
| `h:4c` | `height:var(--container-4c);` |
| … | Storybook 展示剩余 25 条生成示例 |

### min-width

| 名称 | 结果 |
|---|---|
| `min-w:auto` | `min-width:auto;` |
| `min-w:full` | `min-width:100%;` |
| `min-w:1c` | `min-width:var(--container-1c);` |
| `min-w:2c` | `min-width:var(--container-2c);` |
| `min-w:3c` | `min-width:var(--container-3c);` |
| `min-w:4c` | `min-width:var(--container-4c);` |
| … | Storybook 展示剩余 25 条生成示例 |

### max-width

| 名称 | 结果 |
|---|---|
| `max-w:auto` | `max-width:auto;` |
| `max-w:full` | `max-width:100%;` |
| `max-w:1c` | `max-width:var(--container-1c);` |
| `max-w:2c` | `max-width:var(--container-2c);` |
| `max-w:3c` | `max-width:var(--container-3c);` |
| `max-w:4c` | `max-width:var(--container-4c);` |
| … | Storybook 展示剩余 25 条生成示例 |

### min-height

| 名称 | 结果 |
|---|---|
| `min-h:auto` | `min-height:auto;` |
| `min-h:full` | `min-height:100%;` |
| `min-h:1c` | `min-height:var(--container-1c);` |
| `min-h:2c` | `min-height:var(--container-2c);` |
| `min-h:3c` | `min-height:var(--container-3c);` |
| `min-h:4c` | `min-height:var(--container-4c);` |
| … | Storybook 展示剩余 25 条生成示例 |

### max-height

| 名称 | 结果 |
|---|---|
| `max-h:auto` | `max-height:auto;` |
| `max-h:full` | `max-height:100%;` |
| `max-h:1c` | `max-height:var(--container-1c);` |
| `max-h:2c` | `max-height:var(--container-2c);` |
| `max-h:3c` | `max-height:var(--container-3c);` |
| `max-h:4c` | `max-height:var(--container-4c);` |
| … | Storybook 展示剩余 25 条生成示例 |

### inline-size

| 名称 | 结果 |
|---|---|
| `inline-size:auto` | `inline-size:auto;` |
| `inline-size:full` | `inline-size:100%;` |
| `inline-size:1c` | `inline-size:var(--container-1c);` |
| `inline-size:2c` | `inline-size:var(--container-2c);` |
| `inline-size:3c` | `inline-size:var(--container-3c);` |
| `inline-size:4c` | `inline-size:var(--container-4c);` |
| … | Storybook 展示剩余 25 条生成示例 |

### block-size

| 名称 | 结果 |
|---|---|
| `block-size:auto` | `block-size:auto;` |
| `block-size:full` | `block-size:100%;` |
| `block-size:1c` | `block-size:var(--container-1c);` |
| `block-size:2c` | `block-size:var(--container-2c);` |
| `block-size:3c` | `block-size:var(--container-3c);` |
| `block-size:4c` | `block-size:var(--container-4c);` |
| … | Storybook 展示剩余 25 条生成示例 |

### min-inline-size

| 名称 | 结果 |
|---|---|
| `min-inline-size:auto` | `min-inline-size:auto;` |
| `min-inline-size:full` | `min-inline-size:100%;` |
| `min-inline-size:1c` | `min-inline-size:var(--container-1c);` |
| `min-inline-size:2c` | `min-inline-size:var(--container-2c);` |
| `min-inline-size:3c` | `min-inline-size:var(--container-3c);` |
| `min-inline-size:4c` | `min-inline-size:var(--container-4c);` |
| … | Storybook 展示剩余 25 条生成示例 |

### max-inline-size

| 名称 | 结果 |
|---|---|
| `max-inline-size:auto` | `max-inline-size:auto;` |
| `max-inline-size:full` | `max-inline-size:100%;` |
| `max-inline-size:1c` | `max-inline-size:var(--container-1c);` |
| `max-inline-size:2c` | `max-inline-size:var(--container-2c);` |
| `max-inline-size:3c` | `max-inline-size:var(--container-3c);` |
| `max-inline-size:4c` | `max-inline-size:var(--container-4c);` |
| … | Storybook 展示剩余 25 条生成示例 |

### min-block-size

| 名称 | 结果 |
|---|---|
| `min-block-size:auto` | `min-block-size:auto;` |
| `min-block-size:full` | `min-block-size:100%;` |
| `min-block-size:1c` | `min-block-size:var(--container-1c);` |
| `min-block-size:2c` | `min-block-size:var(--container-2c);` |
| `min-block-size:3c` | `min-block-size:var(--container-3c);` |
| `min-block-size:4c` | `min-block-size:var(--container-4c);` |
| … | Storybook 展示剩余 25 条生成示例 |

### max-block-size

| 名称 | 结果 |
|---|---|
| `max-block-size:auto` | `max-block-size:auto;` |
| `max-block-size:full` | `max-block-size:100%;` |
| `max-block-size:1c` | `max-block-size:var(--container-1c);` |
| `max-block-size:2c` | `max-block-size:var(--container-2c);` |
| `max-block-size:3c` | `max-block-size:var(--container-3c);` |
| `max-block-size:4c` | `max-block-size:var(--container-4c);` |
| … | Storybook 展示剩余 25 条生成示例 |

### square

| 名称 | 结果 |
|---|---|
| `square:auto` | `width:auto;height:auto;` |
| `square:full` | `width:100%;height:100%;` |
| `square:1c` | `width:var(--container-1c);height:var(--container-1c);` |
| `square:2c` | `width:var(--container-2c);height:var(--container-2c);` |
| `square:3c` | `width:var(--container-3c);height:var(--container-3c);` |
| `square:4c` | `width:var(--container-4c);height:var(--container-4c);` |
| … | Storybook 展示剩余 25 条生成示例 |

### min-square

| 名称 | 结果 |
|---|---|
| `min-square:auto` | `min-width:auto;min-height:auto;` |
| `min-square:full` | `min-width:100%;min-height:100%;` |
| `min-square:1c` | `min-width:var(--container-1c);min-height:var(--container-1c);` |
| `min-square:2c` | `min-width:var(--container-2c);min-height:var(--container-2c);` |
| `min-square:3c` | `min-width:var(--container-3c);min-height:var(--container-3c);` |
| `min-square:4c` | `min-width:var(--container-4c);min-height:var(--container-4c);` |
| … | Storybook 展示剩余 25 条生成示例 |

### max-square

| 名称 | 结果 |
|---|---|
| `max-square:auto` | `max-width:auto;max-height:auto;` |
| `max-square:full` | `max-width:100%;max-height:100%;` |
| `max-square:1c` | `max-width:var(--container-1c);max-height:var(--container-1c);` |
| `max-square:2c` | `max-width:var(--container-2c);max-height:var(--container-2c);` |
| `max-square:3c` | `max-width:var(--container-3c);max-height:var(--container-3c);` |
| `max-square:4c` | `max-width:var(--container-4c);max-height:var(--container-4c);` |
| … | Storybook 展示剩余 25 条生成示例 |

### min-intrinsic-sizing

| 名称 | 结果 |
|---|---|
| `min-intrinsic-sizing:legacy` | `min-intrinsic-sizing:legacy;` |
| `min-intrinsic-sizing:zero-if-scroll` | `min-intrinsic-sizing:zero-if-scroll;` |
| `min-intrinsic-sizing:zero-if-extrinsic` | `min-intrinsic-sizing:zero-if-extrinsic;` |
| `min-intrinsic-sizing:inherit` | `min-intrinsic-sizing:inherit;` |
| `min-intrinsic-sizing:initial` | `min-intrinsic-sizing:initial;` |
| `min-intrinsic-sizing:revert` | `min-intrinsic-sizing:revert;` |
| … | Storybook 展示剩余 3 条生成示例 |

### interpolate-size

| 名称 | 结果 |
|---|---|
| `interpolate-size:numeric-only` | `interpolate-size:numeric-only;` |
| `interpolate-size:allow-keywords` | `interpolate-size:allow-keywords;` |
| `interpolate-size:inherit` | `interpolate-size:inherit;` |
| `interpolate-size:initial` | `interpolate-size:initial;` |
| `interpolate-size:revert` | `interpolate-size:revert;` |
| `interpolate-size:revert-layer` | `interpolate-size:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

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
| … | Storybook 展示剩余 49 条生成示例 |

### visibility

| 名称 | 结果 |
|---|---|
| `vis:visible` | `visibility:visible;` |
| `vis:hidden` | `visibility:hidden;` |
| `vis:collapse` | `visibility:collapse;` |
| `vis:inherit` | `visibility:inherit;` |
| `vis:initial` | `visibility:initial;` |
| `vis:revert` | `visibility:revert;` |
| … | Storybook 展示剩余 5 条生成示例 |

### position

| 名称 | 结果 |
|---|---|
| `position:static` | `position:static;` |
| `position:fixed` | `position:fixed;` |
| `position:absolute` | `position:absolute;` |
| `position:relative` | `position:relative;` |
| `position:sticky` | `position:sticky;` |
| `position:inherit` | `position:inherit;` |
| … | Storybook 展示剩余 9 条生成示例 |

### box-sizing

| 名称 | 结果 |
|---|---|
| `box-sizing:border` | `box-sizing:border-box;` |
| `box-sizing:content` | `box-sizing:content-box;` |
| `box-sizing:border-box` | `box-sizing:border-box;` |
| `box-sizing:content-box` | `box-sizing:content-box;` |
| `box-sizing:inherit` | `box-sizing:inherit;` |
| `box-sizing:initial` | `box-sizing:initial;` |
| … | Storybook 展示剩余 5 条生成示例 |

### float

| 名称 | 结果 |
|---|---|
| `float:left` | `float:left;` |
| `float:right` | `float:right;` |
| `float:start` | `float:inline-start;` |
| `float:end` | `float:inline-end;` |
| `float:inline-start` | `float:inline-start;` |
| `float:inline-end` | `float:inline-end;` |
| … | Storybook 展示剩余 6 条生成示例 |

### clear

| 名称 | 结果 |
|---|---|
| `clear:left` | `clear:left;` |
| `clear:right` | `clear:right;` |
| `clear:both` | `clear:both;` |
| `clear:start` | `clear:inline-start;` |
| `clear:end` | `clear:inline-end;` |
| `clear:inline-start` | `clear:inline-start;` |
| … | Storybook 展示剩余 7 条生成示例 |

### inset

| 名称 | 结果 |
|---|---|
| `inset:auto` | `inset:auto;` |
| `inset:full` | `inset:100%;` |
| `inset:0` | `inset:0;` |
| `inset:1x` | `inset:var(--spacing-1x);` |
| `inset:2x` | `inset:var(--spacing-2x);` |
| `inset:3x` | `inset:var(--spacing-3x);` |
| … | Storybook 展示剩余 267 条生成示例 |

### z-index

| 名称 | 结果 |
|---|---|
| `z:auto` | `z-index:auto;` |
| `z:1` | `z-index:1;` |
| `z:10` | `z-index:10;` |
| `z:100` | `z-index:100;` |
| `z:-1` | `z-index:-1;` |

### overlay

| 名称 | 结果 |
|---|---|
| `overlay:auto` | `overlay:auto;` |
| `overlay:none` | `overlay:none;` |
| `overlay:inherit` | `overlay:inherit;` |
| `overlay:initial` | `overlay:initial;` |
| `overlay:revert` | `overlay:revert;` |
| `overlay:revert-layer` | `overlay:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |


## anchors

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
| … | Storybook 展示剩余 7 条生成示例 |

### position-visibility

| 名称 | 结果 |
|---|---|
| `position-vis:always` | `position-visibility:always;` |
| `position-vis:anchors-valid` | `position-visibility:anchors-valid;` |
| `position-vis:anchors-visible` | `position-visibility:anchors-visible;` |
| `position-vis:no-overflow` | `position-visibility:no-overflow;` |
| `position-vis:inherit` | `position-visibility:inherit;` |
| `position-vis:initial` | `position-visibility:initial;` |
| … | Storybook 展示剩余 4 条生成示例 |

### position-try-fallbacks

| 名称 | 结果 |
|---|---|
| `position-try-fallbacks:none` | `position-try-fallbacks:none;` |
| `position-try-fallbacks:flip-block` | `position-try-fallbacks:flip-block;` |
| `position-try-fallbacks:flip-inline` | `position-try-fallbacks:flip-inline;` |
| `position-try-fallbacks:flip-start` | `position-try-fallbacks:flip-start;` |
| `position-try-fallbacks:top` | `position-try-fallbacks:top;` |
| `position-try-fallbacks:inline-end` | `position-try-fallbacks:inline-end;` |
| … | Storybook 展示剩余 2 条生成示例 |

### position-try-order

| 名称 | 结果 |
|---|---|
| `position-try-order:normal` | `position-try-order:normal;` |
| `position-try-order:most-width` | `position-try-order:most-width;` |
| `position-try-order:most-height` | `position-try-order:most-height;` |
| `position-try-order:most-block-size` | `position-try-order:most-block-size;` |
| `position-try-order:most-inline-size` | `position-try-order:most-inline-size;` |
| `position-try-order:inherit` | `position-try-order:inherit;` |
| … | Storybook 展示剩余 4 条生成示例 |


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
| `flex-row` | `flex-direction:row;` |
| `flex-row-reverse` | `flex-direction:row-reverse;` |
| … | Storybook 展示剩余 2 条生成示例 |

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
| … | Storybook 展示剩余 11 条生成示例 |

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
| … | Storybook 展示剩余 6 条生成示例 |

### grid-rows

| 名称 | 结果 |
|---|---|
| `grid-rows:none` | `grid-template-rows:none;` |
| `grid-rows:subgrid` | `grid-template-rows:subgrid;` |
| `grid-rows:stretch` | `grid-template-rows:minmax(0, 1fr);` |
| `grid-rows:1` | `grid-template-rows:repeat(1,minmax(0,1fr));` |
| `grid-rows:2` | `grid-template-rows:repeat(2,minmax(0,1fr));` |
| `grid-rows:3` | `grid-template-rows:repeat(3,minmax(0,1fr));` |
| … | Storybook 展示剩余 6 条生成示例 |

### grid-auto-flow

| 名称 | 结果 |
|---|---|
| `grid-auto-flow:row` | `grid-auto-flow:row;` |
| `grid-auto-flow:column` | `grid-auto-flow:column;` |
| `grid-auto-flow:dense` | `grid-auto-flow:dense;` |
| `grid-auto-flow:row-dense` | `grid-auto-flow:row dense;` |
| `grid-auto-flow:column-dense` | `grid-auto-flow:column dense;` |
| `grid-auto-flow:inherit` | `grid-auto-flow:inherit;` |
| … | Storybook 展示剩余 4 条生成示例 |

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

### grid-template-areas

| 名称 | 结果 |
|---|---|
| `grid-template-areas:none` | `grid-template-areas:none;` |
| `grid-template-areas:$layout` | `grid-template-areas:var(--layout);` |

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
| … | Storybook 展示剩余 4 条生成示例 |

### item-track

| 名称 | 结果 |
|---|---|
| `item-track:auto` | `item-track:auto;` |
| `item-track:row` | `item-track:row;` |
| `item-track:column` | `item-track:column;` |
| `item-track:row-reverse` | `item-track:row-reverse;` |
| `item-track:column-reverse` | `item-track:column-reverse;` |
| `item-track:inherit` | `item-track:inherit;` |
| … | Storybook 展示剩余 4 条生成示例 |

### item-wrap

| 名称 | 结果 |
|---|---|
| `item-wrap:auto` | `item-wrap:auto;` |
| `item-wrap:nowrap` | `item-wrap:nowrap;` |
| `item-wrap:wrap` | `item-wrap:wrap;` |
| `item-wrap:normal` | `item-wrap:normal;` |
| `item-wrap:reverse` | `item-wrap:reverse;` |
| `item-wrap:wrap-reverse` | `item-wrap:wrap-reverse;` |
| … | Storybook 展示剩余 6 条生成示例 |

### item-cross

| 名称 | 结果 |
|---|---|
| `item-cross:auto` | `item-cross:auto;` |
| `item-cross:nowrap` | `item-cross:nowrap;` |
| `item-cross:wrap` | `item-cross:wrap;` |
| `item-cross:normal` | `item-cross:normal;` |
| `item-cross:reverse` | `item-cross:reverse;` |
| `item-cross:wrap-reverse` | `item-cross:wrap-reverse;` |
| … | Storybook 展示剩余 6 条生成示例 |

### item-pack

| 名称 | 结果 |
|---|---|
| `item-pack:normal` | `item-pack:normal;` |
| `item-pack:dense` | `item-pack:dense;` |
| `item-pack:balance` | `item-pack:balance;` |
| `item-pack:dense-balance` | `item-pack:dense balance;` |
| `item-pack:inherit` | `item-pack:inherit;` |
| `item-pack:initial` | `item-pack:initial;` |
| … | Storybook 展示剩余 4 条生成示例 |

### flow-tolerance

| 名称 | 结果 |
|---|---|
| `flow-tolerance:normal` | `flow-tolerance:normal;` |
| `flow-tolerance:infinite` | `flow-tolerance:infinite;` |
| `flow-tolerance:2` | `flow-tolerance:0.5rem;` |
| `flow-tolerance:[12%]` | `flow-tolerance:12%;` |
| `flow-tolerance:$slack` | `flow-tolerance:var(--slack);` |
| `flow-tolerance:inherit` | `flow-tolerance:inherit;` |
| … | Storybook 展示剩余 4 条生成示例 |


## alignments

### justify-content

| 名称 | 结果 |
|---|---|
| `justify-content:center` | `justify-content:center;` |
| `justify-content:center-safe` | `justify-content:safe center;` |
| `justify-content:start` | `justify-content:flex-start;` |
| `justify-content:end` | `justify-content:flex-end;` |
| `justify-content:end-safe` | `justify-content:safe flex-end;` |
| `justify-content:normal` | `justify-content:normal;` |
| … | Storybook 展示剩余 9 条生成示例 |

### justify-items

| 名称 | 结果 |
|---|---|
| `justify-items:center` | `justify-items:center;` |
| `justify-items:center-safe` | `justify-items:safe center;` |
| `justify-items:start` | `justify-items:start;` |
| `justify-items:end` | `justify-items:end;` |
| `justify-items:end-safe` | `justify-items:safe end;` |
| `justify-items:normal` | `justify-items:normal;` |
| … | Storybook 展示剩余 6 条生成示例 |

### justify-self

| 名称 | 结果 |
|---|---|
| `justify-self:auto` | `justify-self:auto;` |
| `justify-self:center` | `justify-self:center;` |
| `justify-self:center-safe` | `justify-self:safe center;` |
| `justify-self:start` | `justify-self:start;` |
| `justify-self:end` | `justify-self:end;` |
| `justify-self:end-safe` | `justify-self:safe end;` |
| … | Storybook 展示剩余 6 条生成示例 |

### align-content

| 名称 | 结果 |
|---|---|
| `align-content:center` | `align-content:center;` |
| `align-content:start` | `align-content:flex-start;` |
| `align-content:end` | `align-content:flex-end;` |
| `align-content:normal` | `align-content:normal;` |
| `align-content:between` | `align-content:space-between;` |
| `align-content:around` | `align-content:space-around;` |
| … | Storybook 展示剩余 8 条生成示例 |

### align-items

| 名称 | 结果 |
|---|---|
| `align-items:center` | `align-items:center;` |
| `align-items:center-safe` | `align-items:safe center;` |
| `align-items:start` | `align-items:flex-start;` |
| `align-items:end` | `align-items:flex-end;` |
| `align-items:end-safe` | `align-items:safe flex-end;` |
| `align-items:baseline` | `align-items:baseline;` |
| … | Storybook 展示剩余 7 条生成示例 |

### align-self

| 名称 | 结果 |
|---|---|
| `align-self:auto` | `align-self:auto;` |
| `align-self:center` | `align-self:center;` |
| `align-self:center-safe` | `align-self:safe center;` |
| `align-self:start` | `align-self:flex-start;` |
| `align-self:end` | `align-self:flex-end;` |
| `align-self:end-safe` | `align-self:safe flex-end;` |
| … | Storybook 展示剩余 8 条生成示例 |

### place-content

| 名称 | 结果 |
|---|---|
| `place-content:center` | `place-content:center;` |
| `place-content:center-safe` | `place-content:safe center;` |
| `place-content:start` | `place-content:start;` |
| `place-content:end` | `place-content:end;` |
| `place-content:end-safe` | `place-content:safe end;` |
| `place-content:between` | `place-content:space-between;` |
| … | Storybook 展示剩余 8 条生成示例 |

### place-items

| 名称 | 结果 |
|---|---|
| `place-items:center` | `place-items:center;` |
| `place-items:center-safe` | `place-items:safe center;` |
| `place-items:start` | `place-items:start;` |
| `place-items:end` | `place-items:end;` |
| `place-items:end-safe` | `place-items:safe end;` |
| `place-items:baseline` | `place-items:baseline;` |
| … | Storybook 展示剩余 6 条生成示例 |

### place-self

| 名称 | 结果 |
|---|---|
| `place-self:auto` | `place-self:auto;` |
| `place-self:center` | `place-self:center;` |
| `place-self:center-safe` | `place-self:safe center;` |
| `place-self:start` | `place-self:start;` |
| `place-self:end` | `place-self:end;` |
| `place-self:end-safe` | `place-self:safe end;` |
| … | Storybook 展示剩余 6 条生成示例 |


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
| … | Storybook 展示剩余 27 条生成示例 |

### column-rule-break

| 名称 | 结果 |
|---|---|
| `column-rule-break:normal` | `column-rule-break:normal;` |
| `column-rule-break:none` | `column-rule-break:none;` |
| `column-rule-break:intersection` | `column-rule-break:intersection;` |
| `column-rule-break:inherit` | `column-rule-break:inherit;` |
| `column-rule-break:initial` | `column-rule-break:initial;` |
| `column-rule-break:revert` | `column-rule-break:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### column-rule-color

| 名称 | 结果 |
|---|---|
| `column-rule-color:gray-100` | `column-rule-color:var(--color-gray-100);` |
| `column-rule-color:gray-150` | `column-rule-color:var(--color-gray-150);` |
| `column-rule-color:gray-200` | `column-rule-color:var(--color-gray-200);` |
| `column-rule-color:gray-300` | `column-rule-color:var(--color-gray-300);` |
| `column-rule-color:gray-400` | `column-rule-color:var(--color-gray-400);` |
| `column-rule-color:gray-500` | `column-rule-color:var(--color-gray-500);` |
| … | Storybook 展示剩余 373 条生成示例 |

### column-rule-style

| 名称 | 结果 |
|---|---|
| `column-rule-style:solid` | `column-rule-style:solid;` |
| `column-rule-style:dashed` | `column-rule-style:dashed;` |
| `column-rule-style:dotted` | `column-rule-style:dotted;` |
| `column-rule-style:double` | `column-rule-style:double;` |
| `column-rule-style:groove` | `column-rule-style:groove;` |
| `column-rule-style:ridge` | `column-rule-style:ridge;` |
| … | Storybook 展示剩余 12 条生成示例 |

### column-rule-width

| 名称 | 结果 |
|---|---|
| `column-rule-width:thin` | `column-rule-width:thin;` |
| `column-rule-width:medium` | `column-rule-width:medium;` |
| `column-rule-width:thick` | `column-rule-width:thick;` |
| `column-rule-width:inherit` | `column-rule-width:inherit;` |
| `column-rule-width:initial` | `column-rule-width:initial;` |
| `column-rule-width:revert` | `column-rule-width:revert;` |
| … | Storybook 展示剩余 7 条生成示例 |

### column-rule-inset-cap-start

| 名称 | 结果 |
|---|---|
| `column-rule-inset-cap-start:0` | `column-rule-inset-cap-start:0;` |
| `column-rule-inset-cap-start:1` | `column-rule-inset-cap-start:calc(var(--spacing) * 1);` |
| `column-rule-inset-cap-start:1x` | `column-rule-inset-cap-start:var(--spacing-1x);` |
| `column-rule-inset-cap-start:2` | `column-rule-inset-cap-start:calc(var(--spacing) * 2);` |
| `column-rule-inset-cap-start:[10%]` | `column-rule-inset-cap-start:10%;` |
| `column-rule-inset-cap-start:[-5px]` | `column-rule-inset-cap-start:-5px;` |
| … | Storybook 展示剩余 7 条生成示例 |

### column-rule-inset-cap-end

| 名称 | 结果 |
|---|---|
| `column-rule-inset-cap-end:0` | `column-rule-inset-cap-end:0;` |
| `column-rule-inset-cap-end:1` | `column-rule-inset-cap-end:calc(var(--spacing) * 1);` |
| `column-rule-inset-cap-end:1x` | `column-rule-inset-cap-end:var(--spacing-1x);` |
| `column-rule-inset-cap-end:2` | `column-rule-inset-cap-end:calc(var(--spacing) * 2);` |
| `column-rule-inset-cap-end:[10%]` | `column-rule-inset-cap-end:10%;` |
| `column-rule-inset-cap-end:[-5px]` | `column-rule-inset-cap-end:-5px;` |
| … | Storybook 展示剩余 7 条生成示例 |

### column-rule-inset-junction-start

| 名称 | 结果 |
|---|---|
| `column-rule-inset-junction-start:0` | `column-rule-inset-junction-start:0;` |
| `column-rule-inset-junction-start:1` | `column-rule-inset-junction-start:calc(var(--spacing) * 1);` |
| `column-rule-inset-junction-start:1x` | `column-rule-inset-junction-start:var(--spacing-1x);` |
| `column-rule-inset-junction-start:2` | `column-rule-inset-junction-start:calc(var(--spacing) * 2);` |
| `column-rule-inset-junction-start:[10%]` | `column-rule-inset-junction-start:10%;` |
| `column-rule-inset-junction-start:[-5px]` | `column-rule-inset-junction-start:-5px;` |
| … | Storybook 展示剩余 7 条生成示例 |

### column-rule-inset-junction-end

| 名称 | 结果 |
|---|---|
| `column-rule-inset-junction-end:0` | `column-rule-inset-junction-end:0;` |
| `column-rule-inset-junction-end:1` | `column-rule-inset-junction-end:calc(var(--spacing) * 1);` |
| `column-rule-inset-junction-end:1x` | `column-rule-inset-junction-end:var(--spacing-1x);` |
| `column-rule-inset-junction-end:2` | `column-rule-inset-junction-end:calc(var(--spacing) * 2);` |
| `column-rule-inset-junction-end:[10%]` | `column-rule-inset-junction-end:10%;` |
| `column-rule-inset-junction-end:[-5px]` | `column-rule-inset-junction-end:-5px;` |
| … | Storybook 展示剩余 7 条生成示例 |

### column-rule-visibility-items

| 名称 | 结果 |
|---|---|
| `column-rule-visibility-items:all` | `column-rule-visibility-items:all;` |
| `column-rule-visibility-items:around` | `column-rule-visibility-items:around;` |
| `column-rule-visibility-items:between` | `column-rule-visibility-items:between;` |
| `column-rule-visibility-items:normal` | `column-rule-visibility-items:normal;` |
| `column-rule-visibility-items:inherit` | `column-rule-visibility-items:inherit;` |
| `column-rule-visibility-items:initial` | `column-rule-visibility-items:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

### row-rule-break

| 名称 | 结果 |
|---|---|
| `row-rule-break:normal` | `row-rule-break:normal;` |
| `row-rule-break:none` | `row-rule-break:none;` |
| `row-rule-break:intersection` | `row-rule-break:intersection;` |
| `row-rule-break:inherit` | `row-rule-break:inherit;` |
| `row-rule-break:initial` | `row-rule-break:initial;` |
| `row-rule-break:revert` | `row-rule-break:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### row-rule-color

| 名称 | 结果 |
|---|---|
| `row-rule-color:gray-100` | `row-rule-color:var(--color-gray-100);` |
| `row-rule-color:gray-150` | `row-rule-color:var(--color-gray-150);` |
| `row-rule-color:gray-200` | `row-rule-color:var(--color-gray-200);` |
| `row-rule-color:gray-300` | `row-rule-color:var(--color-gray-300);` |
| `row-rule-color:gray-400` | `row-rule-color:var(--color-gray-400);` |
| `row-rule-color:gray-500` | `row-rule-color:var(--color-gray-500);` |
| … | Storybook 展示剩余 373 条生成示例 |

### row-rule-style

| 名称 | 结果 |
|---|---|
| `row-rule-style:solid` | `row-rule-style:solid;` |
| `row-rule-style:dashed` | `row-rule-style:dashed;` |
| `row-rule-style:dotted` | `row-rule-style:dotted;` |
| `row-rule-style:double` | `row-rule-style:double;` |
| `row-rule-style:groove` | `row-rule-style:groove;` |
| `row-rule-style:ridge` | `row-rule-style:ridge;` |
| … | Storybook 展示剩余 12 条生成示例 |

### row-rule-width

| 名称 | 结果 |
|---|---|
| `row-rule-width:thin` | `row-rule-width:thin;` |
| `row-rule-width:medium` | `row-rule-width:medium;` |
| `row-rule-width:thick` | `row-rule-width:thick;` |
| `row-rule-width:inherit` | `row-rule-width:inherit;` |
| `row-rule-width:initial` | `row-rule-width:initial;` |
| `row-rule-width:revert` | `row-rule-width:revert;` |
| … | Storybook 展示剩余 7 条生成示例 |

### row-rule-inset-cap-start

| 名称 | 结果 |
|---|---|
| `row-rule-inset-cap-start:0` | `row-rule-inset-cap-start:0;` |
| `row-rule-inset-cap-start:1` | `row-rule-inset-cap-start:calc(var(--spacing) * 1);` |
| `row-rule-inset-cap-start:1x` | `row-rule-inset-cap-start:var(--spacing-1x);` |
| `row-rule-inset-cap-start:2` | `row-rule-inset-cap-start:calc(var(--spacing) * 2);` |
| `row-rule-inset-cap-start:[10%]` | `row-rule-inset-cap-start:10%;` |
| `row-rule-inset-cap-start:[-5px]` | `row-rule-inset-cap-start:-5px;` |
| … | Storybook 展示剩余 7 条生成示例 |

### row-rule-inset-cap-end

| 名称 | 结果 |
|---|---|
| `row-rule-inset-cap-end:0` | `row-rule-inset-cap-end:0;` |
| `row-rule-inset-cap-end:1` | `row-rule-inset-cap-end:calc(var(--spacing) * 1);` |
| `row-rule-inset-cap-end:1x` | `row-rule-inset-cap-end:var(--spacing-1x);` |
| `row-rule-inset-cap-end:2` | `row-rule-inset-cap-end:calc(var(--spacing) * 2);` |
| `row-rule-inset-cap-end:[10%]` | `row-rule-inset-cap-end:10%;` |
| `row-rule-inset-cap-end:[-5px]` | `row-rule-inset-cap-end:-5px;` |
| … | Storybook 展示剩余 7 条生成示例 |

### row-rule-inset-junction-start

| 名称 | 结果 |
|---|---|
| `row-rule-inset-junction-start:0` | `row-rule-inset-junction-start:0;` |
| `row-rule-inset-junction-start:1` | `row-rule-inset-junction-start:calc(var(--spacing) * 1);` |
| `row-rule-inset-junction-start:1x` | `row-rule-inset-junction-start:var(--spacing-1x);` |
| `row-rule-inset-junction-start:2` | `row-rule-inset-junction-start:calc(var(--spacing) * 2);` |
| `row-rule-inset-junction-start:[10%]` | `row-rule-inset-junction-start:10%;` |
| `row-rule-inset-junction-start:[-5px]` | `row-rule-inset-junction-start:-5px;` |
| … | Storybook 展示剩余 7 条生成示例 |

### row-rule-inset-junction-end

| 名称 | 结果 |
|---|---|
| `row-rule-inset-junction-end:0` | `row-rule-inset-junction-end:0;` |
| `row-rule-inset-junction-end:1` | `row-rule-inset-junction-end:calc(var(--spacing) * 1);` |
| `row-rule-inset-junction-end:1x` | `row-rule-inset-junction-end:var(--spacing-1x);` |
| `row-rule-inset-junction-end:2` | `row-rule-inset-junction-end:calc(var(--spacing) * 2);` |
| `row-rule-inset-junction-end:[10%]` | `row-rule-inset-junction-end:10%;` |
| `row-rule-inset-junction-end:[-5px]` | `row-rule-inset-junction-end:-5px;` |
| … | Storybook 展示剩余 7 条生成示例 |

### row-rule-visibility-items

| 名称 | 结果 |
|---|---|
| `row-rule-visibility-items:all` | `row-rule-visibility-items:all;` |
| `row-rule-visibility-items:around` | `row-rule-visibility-items:around;` |
| `row-rule-visibility-items:between` | `row-rule-visibility-items:between;` |
| `row-rule-visibility-items:normal` | `row-rule-visibility-items:normal;` |
| `row-rule-visibility-items:inherit` | `row-rule-visibility-items:inherit;` |
| `row-rule-visibility-items:initial` | `row-rule-visibility-items:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

### rule-overlap

| 名称 | 结果 |
|---|---|
| `rule-overlap:row-over-column` | `rule-overlap:row-over-column;` |
| `rule-overlap:column-over-row` | `rule-overlap:column-over-row;` |
| `rule-overlap:inherit` | `rule-overlap:inherit;` |
| `rule-overlap:initial` | `rule-overlap:initial;` |
| `rule-overlap:revert` | `rule-overlap:revert;` |
| `rule-overlap:revert-layer` | `rule-overlap:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |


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
| … | Storybook 展示剩余 7 条生成示例 |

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
| … | Storybook 展示剩余 2 条生成示例 |

### container-name

| 名称 | 结果 |
|---|---|
| `container-name:none` | `container-name:none;` |
| `container-name:sidebar` | `container-name:sidebar;` |
| `container-name:main` | `container-name:main;` |
| `container-name:card` | `container-name:card;` |

### contain-intrinsic-size

| 名称 | 结果 |
|---|---|
| `contain-intrinsic-size:none` | `contain-intrinsic-size:none;` |
| `contain-intrinsic-size:300px` | `contain-intrinsic-size:300px;` |
| `contain-intrinsic-size:300` | `contain-intrinsic-size:300px;` |
| `contain-intrinsic-size:[auto_300px]` | `contain-intrinsic-size:auto 300px;` |

### contain-intrinsic-width

| 名称 | 结果 |
|---|---|
| `contain-intrinsic-width:none` | `contain-intrinsic-width:none;` |
| `contain-intrinsic-width:300px` | `contain-intrinsic-width:300px;` |
| `contain-intrinsic-width:300` | `contain-intrinsic-width:300px;` |
| `contain-intrinsic-width:[auto_300px]` | `contain-intrinsic-width:auto 300px;` |

### contain-intrinsic-height

| 名称 | 结果 |
|---|---|
| `contain-intrinsic-height:none` | `contain-intrinsic-height:none;` |
| `contain-intrinsic-height:200px` | `contain-intrinsic-height:200px;` |
| `contain-intrinsic-height:200` | `contain-intrinsic-height:200px;` |
| `contain-intrinsic-height:[auto_200px]` | `contain-intrinsic-height:auto 200px;` |

### contain-intrinsic-block-size

| 名称 | 结果 |
|---|---|
| `contain-intrinsic-block-size:none` | `contain-intrinsic-block-size:none;` |
| `contain-intrinsic-block-size:100px` | `contain-intrinsic-block-size:100px;` |
| `contain-intrinsic-block-size:100` | `contain-intrinsic-block-size:100px;` |
| `contain-intrinsic-block-size:[auto_100px]` | `contain-intrinsic-block-size:auto 100px;` |

### contain-intrinsic-inline-size

| 名称 | 结果 |
|---|---|
| `contain-intrinsic-inline-size:none` | `contain-intrinsic-inline-size:none;` |
| `contain-intrinsic-inline-size:50px` | `contain-intrinsic-inline-size:50px;` |
| `contain-intrinsic-inline-size:50` | `contain-intrinsic-inline-size:50px;` |
| `contain-intrinsic-inline-size:[auto_50px]` | `contain-intrinsic-inline-size:auto 50px;` |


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
| … | Storybook 展示剩余 1 条生成示例 |

### border-collapse

| 名称 | 结果 |
|---|---|
| `border-collapse:collapse` | `border-collapse:collapse;` |
| `border-collapse:separate` | `border-collapse:separate;` |
| `border-collapse:inherit` | `border-collapse:inherit;` |
| `border-collapse:initial` | `border-collapse:initial;` |
| `border-collapse:revert` | `border-collapse:revert;` |
| `border-collapse:revert-layer` | `border-collapse:revert-layer;` |
| … | Storybook 展示剩余 3 条生成示例 |

### border-spacing

| 名称 | 结果 |
|---|---|
| `border-spacing:1x` | `--T-bsp-x:var(--spacing-1x);--T-bsp-y:var(--spacing-1x);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);` |
| `border-spacing:2x` | `--T-bsp-x:var(--spacing-2x);--T-bsp-y:var(--spacing-2x);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);` |
| `border-spacing:3x` | `--T-bsp-x:var(--spacing-3x);--T-bsp-y:var(--spacing-3x);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);` |
| `border-spacing:4x` | `--T-bsp-x:var(--spacing-4x);--T-bsp-y:var(--spacing-4x);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);` |
| `border-spacing:5x` | `--T-bsp-x:var(--spacing-5x);--T-bsp-y:var(--spacing-5x);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);` |
| `border-spacing:6x` | `--T-bsp-x:var(--spacing-6x);--T-bsp-y:var(--spacing-6x);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);` |
| … | Storybook 展示剩余 21 条生成示例 |

### caption-side

| 名称 | 结果 |
|---|---|
| `caption-side:top` | `caption-side:top;` |
| `caption-side:bottom` | `caption-side:bottom;` |
| `caption-side:inline-start` | `caption-side:inline-start;` |
| `caption-side:inline-end` | `caption-side:inline-end;` |
| `caption-side:inherit` | `caption-side:inherit;` |
| `caption-side:initial` | `caption-side:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

### empty-cells

| 名称 | 结果 |
|---|---|
| `cells-empty:show` | `empty-cells:show;` |
| `cells-empty:hide` | `empty-cells:hide;` |
| `cells-empty:inherit` | `empty-cells:inherit;` |
| `cells-empty:initial` | `empty-cells:initial;` |
| `cells-empty:revert` | `empty-cells:revert;` |
| `cells-empty:revert-layer` | `empty-cells:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |


## fragmentation

### columns

| 名称 | 结果 |
|---|---|
| `columns:auto` | `columns:auto;` |
| `columns:1` | `columns:1;` |
| `columns:2` | `columns:2;` |
| `columns:3` | `columns:3;` |
| `columns:4` | `columns:4;` |
| `columns:5` | `columns:5;` |
| … | Storybook 展示剩余 13 条生成示例 |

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
| … | Storybook 展示剩余 2 条生成示例 |

### column-span

| 名称 | 结果 |
|---|---|
| `column-span:none` | `column-span:none;` |
| `column-span:all` | `column-span:all;` |
| `column-span:inherit` | `column-span:inherit;` |
| `column-span:initial` | `column-span:initial;` |
| `column-span:revert` | `column-span:revert;` |
| `column-span:revert-layer` | `column-span:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### break-before

| 名称 | 结果 |
|---|---|
| `break-before:auto` | `break-before:auto;` |
| `break-before:avoid` | `break-before:avoid;` |
| `break-before:always` | `break-before:always;` |
| `break-before:all` | `break-before:all;` |
| `break-before:avoid-page` | `break-before:avoid-page;` |
| `break-before:page` | `break-before:page;` |
| … | Storybook 展示剩余 13 条生成示例 |

### break-after

| 名称 | 结果 |
|---|---|
| `break-after:auto` | `break-after:auto;` |
| `break-after:avoid` | `break-after:avoid;` |
| `break-after:always` | `break-after:always;` |
| `break-after:all` | `break-after:all;` |
| `break-after:avoid-page` | `break-after:avoid-page;` |
| `break-after:page` | `break-after:page;` |
| … | Storybook 展示剩余 13 条生成示例 |

### break-inside

| 名称 | 结果 |
|---|---|
| `break-inside:auto` | `break-inside:auto;` |
| `break-inside:avoid` | `break-inside:avoid;` |
| `break-inside:avoid-page` | `break-inside:avoid-page;` |
| `break-inside:avoid-column` | `break-inside:avoid-column;` |
| `break-inside:avoid-region` | `break-inside:avoid-region;` |
| `break-inside:inherit` | `break-inside:inherit;` |
| … | Storybook 展示剩余 4 条生成示例 |

### box-decoration-break

| 名称 | 结果 |
|---|---|
| `box-decoration:slice` | `box-decoration-break:slice;` |
| `box-decoration:clone` | `box-decoration-break:clone;` |
| `box-decoration:inherit` | `box-decoration-break:inherit;` |
| `box-decoration:initial` | `box-decoration-break:initial;` |
| `box-decoration:revert` | `box-decoration-break:revert;` |
| `box-decoration:revert-layer` | `box-decoration-break:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### margin-trim

| 名称 | 结果 |
|---|---|
| `margin-trim:none` | `margin-trim:none;` |
| `margin-trim:block` | `margin-trim:block;` |
| `margin-trim:inline` | `margin-trim:inline;` |
| `margin-trim:block-start` | `margin-trim:block-start;` |
| `margin-trim:inline-start` | `margin-trim:inline-start;` |
| `margin-trim:block-end` | `margin-trim:block-end;` |
| … | Storybook 展示剩余 7 条生成示例 |


## publishing

### page

| 名称 | 结果 |
|---|---|
| `page:auto` | `page:auto;` |
| `page:inherit` | `page:inherit;` |
| `page:initial` | `page:initial;` |
| `page:revert` | `page:revert;` |
| `page:revert-layer` | `page:revert-layer;` |
| `page:unset` | `page:unset;` |
| … | Storybook 展示剩余 4 条生成示例 |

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


## shapes

### shape-outside

| 名称 | 结果 |
|---|---|
| `shape-outside:none` | `shape-outside:none;` |
| `shape-outside:margin-box` | `shape-outside:margin-box;` |
| `shape-outside:border-box` | `shape-outside:border-box;` |
| `shape-outside:padding-box` | `shape-outside:padding-box;` |
| `shape-outside:content-box` | `shape-outside:content-box;` |
| `shape-outside:inherit` | `shape-outside:inherit;` |
| … | Storybook 展示剩余 6 条生成示例 |

### shape-inside

| 名称 | 结果 |
|---|---|
| `shape-inside:auto` | `shape-inside:auto;` |
| `shape-inside:outside-shape` | `shape-inside:outside-shape;` |
| `shape-inside:display` | `shape-inside:display;` |
| `shape-inside:margin-box` | `shape-inside:margin-box;` |
| `shape-inside:border-box` | `shape-inside:border-box;` |
| `shape-inside:padding-box` | `shape-inside:padding-box;` |
| … | Storybook 展示剩余 10 条生成示例 |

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


## exclusions

### border-boundary

| 名称 | 结果 |
|---|---|
| `border-boundary:none` | `border-boundary:none;` |
| `border-boundary:parent` | `border-boundary:parent;` |
| `border-boundary:display` | `border-boundary:display;` |
| `border-boundary:inherit` | `border-boundary:inherit;` |
| `border-boundary:initial` | `border-boundary:initial;` |
| `border-boundary:revert` | `border-boundary:revert;` |
| … | Storybook 展示剩余 3 条生成示例 |

### wrap-flow

| 名称 | 结果 |
|---|---|
| `wrap-flow:auto` | `wrap-flow:auto;` |
| `wrap-flow:both` | `wrap-flow:both;` |
| `wrap-flow:start` | `wrap-flow:start;` |
| `wrap-flow:end` | `wrap-flow:end;` |
| `wrap-flow:minimum` | `wrap-flow:minimum;` |
| `wrap-flow:maximum` | `wrap-flow:maximum;` |
| … | Storybook 展示剩余 8 条生成示例 |

### wrap-through

| 名称 | 结果 |
|---|---|
| `wrap-through:wrap` | `wrap-through:wrap;` |
| `wrap-through:none` | `wrap-through:none;` |
| `wrap-through:inherit` | `wrap-through:inherit;` |
| `wrap-through:initial` | `wrap-through:initial;` |
| `wrap-through:revert` | `wrap-through:revert;` |
| `wrap-through:revert-layer` | `wrap-through:revert-layer;` |
| … | Storybook 展示剩余 2 条生成示例 |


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
| … | Storybook 展示剩余 49 条生成示例 |

### overflow-anchor

| 名称 | 结果 |
|---|---|
| `overflow-anchor:auto` | `overflow-anchor:auto;` |
| `overflow-anchor:none` | `overflow-anchor:none;` |

### overflow-clip-margin

| 名称 | 结果 |
|---|---|
| `overflow-clip-margin:0` | `overflow-clip-margin:0px;` |
| `overflow-clip-margin:2` | `overflow-clip-margin:2px;` |
| `overflow-clip-margin:4` | `overflow-clip-margin:4px;` |
| `overflow-clip-margin:content-box` | `overflow-clip-margin:content-box;` |
| `overflow-clip-margin:[1rem]` | `overflow-clip-margin:1rem;` |
| `overflow-clip-margin:[content-box_2px]` | `overflow-clip-margin:content-box 2px;` |
| … | Storybook 展示剩余 60 条生成示例 |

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
| … | Storybook 展示剩余 4 条生成示例 |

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
| … | Storybook 展示剩余 2 条生成示例 |


## scrolling

### overscroll-behavior

| 名称 | 结果 |
|---|---|
| `overscroll-behavior:auto` | `overscroll-behavior:auto;` |
| `overscroll-behavior:contain` | `overscroll-behavior:contain;` |
| `overscroll-behavior:none` | `overscroll-behavior:none;` |
| `overscroll-behavior:inherit` | `overscroll-behavior:inherit;` |
| `overscroll-behavior:initial` | `overscroll-behavior:initial;` |
| `overscroll-behavior:revert` | `overscroll-behavior:revert;` |
| … | Storybook 展示剩余 34 条生成示例 |

### scroll-behavior

| 名称 | 结果 |
|---|---|
| `scroll-behavior:auto` | `scroll-behavior:auto;` |
| `scroll-behavior:smooth` | `scroll-behavior:smooth;` |
| `scroll-behavior:inherit` | `scroll-behavior:inherit;` |
| `scroll-behavior:initial` | `scroll-behavior:initial;` |
| `scroll-behavior:revert` | `scroll-behavior:revert;` |
| `scroll-behavior:revert-layer` | `scroll-behavior:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### scroll-margin

| 名称 | 结果 |
|---|---|
| `scroll-m:1x` | `scroll-margin:var(--spacing-1x);` |
| `scroll-m:2x` | `scroll-margin:var(--spacing-2x);` |
| `scroll-m:3x` | `scroll-margin:var(--spacing-3x);` |
| `scroll-m:4x` | `scroll-margin:var(--spacing-4x);` |
| `scroll-m:5x` | `scroll-margin:var(--spacing-5x);` |
| `scroll-m:6x` | `scroll-margin:var(--spacing-6x);` |
| … | Storybook 展示剩余 93 条生成示例 |

### scroll-padding

| 名称 | 结果 |
|---|---|
| `scroll-p:1x` | `scroll-padding:var(--spacing-1x);` |
| `scroll-p:2x` | `scroll-padding:var(--spacing-2x);` |
| `scroll-p:3x` | `scroll-padding:var(--spacing-3x);` |
| `scroll-p:4x` | `scroll-padding:var(--spacing-4x);` |
| `scroll-p:5x` | `scroll-padding:var(--spacing-5x);` |
| `scroll-p:6x` | `scroll-padding:var(--spacing-6x);` |
| … | Storybook 展示剩余 93 条生成示例 |

### scroll-snap-type

| 名称 | 结果 |
|---|---|
| `snap-type:none` | `scroll-snap-type:none;` |
| `snap-type:x` | `scroll-snap-type:x;` |
| `snap-type:y` | `scroll-snap-type:y;` |
| `snap-type:both` | `scroll-snap-type:both;` |
| `snap-type:block` | `scroll-snap-type:block;` |
| `snap-type:inline` | `scroll-snap-type:inline;` |
| … | Storybook 展示剩余 15 条生成示例 |

### scroll-snap-align

| 名称 | 结果 |
|---|---|
| `snap-align:none` | `scroll-snap-align:none;` |
| `snap-align:start` | `scroll-snap-align:start;` |
| `snap-align:end` | `scroll-snap-align:end;` |
| `snap-align:center` | `scroll-snap-align:center;` |
| `snap-align:inherit` | `scroll-snap-align:inherit;` |
| `snap-align:initial` | `scroll-snap-align:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

### scroll-snap-stop

| 名称 | 结果 |
|---|---|
| `snap-stop:normal` | `scroll-snap-stop:normal;` |
| `snap-stop:always` | `scroll-snap-stop:always;` |
| `snap-stop:inherit` | `scroll-snap-stop:inherit;` |
| `snap-stop:initial` | `scroll-snap-stop:initial;` |
| `snap-stop:revert` | `scroll-snap-stop:revert;` |
| `snap-stop:revert-layer` | `scroll-snap-stop:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### scroll-marker-group

| 名称 | 结果 |
|---|---|
| `scroll-marker-group:none` | `scroll-marker-group:none;` |
| `scroll-marker-group:before` | `scroll-marker-group:before;` |
| `scroll-marker-group:after` | `scroll-marker-group:after;` |
| `scroll-marker-group:links` | `scroll-marker-group:links;` |
| `scroll-marker-group:tabs` | `scroll-marker-group:tabs;` |
| `scroll-marker-group:inherit` | `scroll-marker-group:inherit;` |
| … | Storybook 展示剩余 5 条生成示例 |

### scroll-target-group

| 名称 | 结果 |
|---|---|
| `scroll-target-group:auto` | `scroll-target-group:auto;` |
| `scroll-target-group:none` | `scroll-target-group:none;` |
| `scroll-target-group:inherit` | `scroll-target-group:inherit;` |
| `scroll-target-group:initial` | `scroll-target-group:initial;` |
| `scroll-target-group:revert` | `scroll-target-group:revert;` |
| `scroll-target-group:revert-layer` | `scroll-target-group:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### scroll-start-target

| 名称 | 结果 |
|---|---|
| `scroll-start-target:none` | `scroll-start-target:none;` |
| `scroll-start-target:auto` | `scroll-start-target:auto;` |
| `scroll-start-target:inherit` | `scroll-start-target:inherit;` |
| `scroll-start-target:initial` | `scroll-start-target:initial;` |
| `scroll-start-target:revert` | `scroll-start-target:revert;` |
| `scroll-start-target:revert-layer` | `scroll-start-target:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### scroll-initial-target

| 名称 | 结果 |
|---|---|
| `scroll-initial-target:none` | `scroll-initial-target:none;` |
| `scroll-initial-target:nearest` | `scroll-initial-target:nearest;` |
| `scroll-initial-target:inherit` | `scroll-initial-target:inherit;` |
| `scroll-initial-target:initial` | `scroll-initial-target:initial;` |
| `scroll-initial-target:revert` | `scroll-initial-target:revert;` |
| `scroll-initial-target:revert-layer` | `scroll-initial-target:revert-layer;` |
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
| `scrollbar-color:gray-100` | `scrollbar-color:var(--color-gray-100);` |
| `scrollbar-color:gray-150` | `scrollbar-color:var(--color-gray-150);` |
| `scrollbar-color:gray-200` | `scrollbar-color:var(--color-gray-200);` |
| `scrollbar-color:gray-300` | `scrollbar-color:var(--color-gray-300);` |
| `scrollbar-color:gray-400` | `scrollbar-color:var(--color-gray-400);` |
| `scrollbar-color:gray-500` | `scrollbar-color:var(--color-gray-500);` |
| … | Storybook 展示剩余 370 条生成示例 |

### scrollbar-thumb

| 名称 | 结果 |
|---|---|
| `scrollbar-thumb:gray-100` | `--T-scrollbar-thumb:var(--color-gray-100);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-thumb:gray-150` | `--T-scrollbar-thumb:var(--color-gray-150);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-thumb:gray-200` | `--T-scrollbar-thumb:var(--color-gray-200);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-thumb:gray-300` | `--T-scrollbar-thumb:var(--color-gray-300);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-thumb:gray-400` | `--T-scrollbar-thumb:var(--color-gray-400);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-thumb:gray-500` | `--T-scrollbar-thumb:var(--color-gray-500);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| … | Storybook 展示剩余 370 条生成示例 |

### scrollbar-track

| 名称 | 结果 |
|---|---|
| `scrollbar-track:gray-100` | `--T-scrollbar-track:var(--color-gray-100);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-track:gray-150` | `--T-scrollbar-track:var(--color-gray-150);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-track:gray-200` | `--T-scrollbar-track:var(--color-gray-200);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-track:gray-300` | `--T-scrollbar-track:var(--color-gray-300);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-track:gray-400` | `--T-scrollbar-track:var(--color-gray-400);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| `scrollbar-track:gray-500` | `--T-scrollbar-track:var(--color-gray-500);scrollbar-color:var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);` |
| … | Storybook 展示剩余 370 条生成示例 |

### scrollbar-gutter

| 名称 | 结果 |
|---|---|
| `scrollbar-gutter:auto` | `scrollbar-gutter:auto;` |
| `scrollbar-gutter:stable` | `scrollbar-gutter:stable;` |
| `scrollbar-gutter:both-edges` | `scrollbar-gutter:stable both-edges;` |


## timelines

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
| … | Storybook 展示剩余 3 条生成示例 |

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
| … | Storybook 展示剩余 3 条生成示例 |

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
| … | Storybook 展示剩余 4 条生成示例 |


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
| … | Storybook 展示剩余 10 条生成示例 |

### font-size

| 名称 | 结果 |
|---|---|
| `font-size:1x` | `font-size:var(--font-size-1x);` |
| `font-size:2x` | `font-size:var(--font-size-2x);` |
| `font-size:3x` | `font-size:var(--font-size-3x);` |
| `font-size:4x` | `font-size:var(--font-size-4x);` |
| `font-size:5x` | `font-size:var(--font-size-5x);` |
| `font-size:6x` | `font-size:var(--font-size-6x);` |
| … | Storybook 展示剩余 13 条生成示例 |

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
| … | Storybook 展示剩余 7 条生成示例 |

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
| … | Storybook 展示剩余 8 条生成示例 |

### font-width

| 名称 | 结果 |
|---|---|
| `font-width:normal` | `font-width:normal;` |
| `font-width:ultra-condensed` | `font-width:ultra-condensed;` |
| `font-width:extra-condensed` | `font-width:extra-condensed;` |
| `font-width:condensed` | `font-width:condensed;` |
| `font-width:semi-condensed` | `font-width:semi-condensed;` |
| `font-width:semi-expanded` | `font-width:semi-expanded;` |
| … | Storybook 展示剩余 9 条生成示例 |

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
| … | Storybook 展示剩余 2 条生成示例 |

### font-optical-sizing

| 名称 | 结果 |
|---|---|
| `font-optical-sizing:auto` | `font-optical-sizing:auto;` |
| `font-optical-sizing:none` | `font-optical-sizing:none;` |
| `font-optical-sizing:inherit` | `font-optical-sizing:inherit;` |
| `font-optical-sizing:initial` | `font-optical-sizing:initial;` |
| `font-optical-sizing:revert` | `font-optical-sizing:revert;` |
| `font-optical-sizing:revert-layer` | `font-optical-sizing:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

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
| … | Storybook 展示剩余 8 条生成示例 |

### font-variant-caps

| 名称 | 结果 |
|---|---|
| `font-variant-caps:normal` | `font-variant-caps:normal;` |
| `font-variant-caps:small-caps` | `font-variant-caps:small-caps;` |
| `font-variant-caps:all-small-caps` | `font-variant-caps:all-small-caps;` |
| `font-variant-caps:petite-caps` | `font-variant-caps:petite-caps;` |
| `font-variant-caps:all-petite-caps` | `font-variant-caps:all-petite-caps;` |
| `font-variant-caps:unicase` | `font-variant-caps:unicase;` |
| … | Storybook 展示剩余 6 条生成示例 |

### font-variant-ligatures

| 名称 | 结果 |
|---|---|
| `font-variant-ligatures:normal` | `font-variant-ligatures:normal;` |
| `font-variant-ligatures:none` | `font-variant-ligatures:none;` |
| `font-variant-ligatures:common-ligatures` | `font-variant-ligatures:common-ligatures;` |
| `font-variant-ligatures:no-common-ligatures` | `font-variant-ligatures:no-common-ligatures;` |
| `font-variant-ligatures:discretionary-ligatures` | `font-variant-ligatures:discretionary-ligatures;` |
| `font-variant-ligatures:no-discretionary-ligatures` | `font-variant-ligatures:no-discretionary-ligatures;` |
| … | Storybook 展示剩余 9 条生成示例 |

### font-variant-east-asian

| 名称 | 结果 |
|---|---|
| `font-variant-east-asian:normal` | `font-variant-east-asian:normal;` |
| `font-variant-east-asian:jis78` | `font-variant-east-asian:jis78;` |
| `font-variant-east-asian:jis83` | `font-variant-east-asian:jis83;` |
| `font-variant-east-asian:jis90` | `font-variant-east-asian:jis90;` |
| `font-variant-east-asian:jis04` | `font-variant-east-asian:jis04;` |
| `font-variant-east-asian:simplified` | `font-variant-east-asian:simplified;` |
| … | Storybook 展示剩余 9 条生成示例 |

### font-variant-alternates

| 名称 | 结果 |
|---|---|
| `font-variant-alternates:normal` | `font-variant-alternates:normal;` |
| `font-variant-alternates:historical-forms` | `font-variant-alternates:historical-forms;` |
| `font-variant-alternates:inherit` | `font-variant-alternates:inherit;` |
| `font-variant-alternates:initial` | `font-variant-alternates:initial;` |
| `font-variant-alternates:revert` | `font-variant-alternates:revert;` |
| `font-variant-alternates:revert-layer` | `font-variant-alternates:revert-layer;` |
| … | Storybook 展示剩余 2 条生成示例 |

### font-variant-position

| 名称 | 结果 |
|---|---|
| `font-variant-position:normal` | `font-variant-position:normal;` |
| `font-variant-position:sub` | `font-variant-position:sub;` |
| `font-variant-position:super` | `font-variant-position:super;` |
| `font-variant-position:inherit` | `font-variant-position:inherit;` |
| `font-variant-position:initial` | `font-variant-position:initial;` |
| `font-variant-position:revert` | `font-variant-position:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### font-variant-emoji

| 名称 | 结果 |
|---|---|
| `font-variant-emoji:normal` | `font-variant-emoji:normal;` |
| `font-variant-emoji:text` | `font-variant-emoji:text;` |
| `font-variant-emoji:emoji` | `font-variant-emoji:emoji;` |
| `font-variant-emoji:unicode` | `font-variant-emoji:unicode;` |
| `font-variant-emoji:inherit` | `font-variant-emoji:inherit;` |
| `font-variant-emoji:initial` | `font-variant-emoji:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

### font-synthesis

| 名称 | 结果 |
|---|---|
| `font-synthesis:weight` | `font-synthesis:weight;` |
| `font-synthesis:style` | `font-synthesis:style;` |
| `font-synthesis:small-caps` | `font-synthesis:small-caps;` |
| `font-synthesis:position` | `font-synthesis:position;` |
| `font-synthesis:none` | `font-synthesis:none;` |
| `font-synthesis:inherit` | `font-synthesis:inherit;` |
| … | Storybook 展示剩余 4 条生成示例 |

### font-synthesis-weight

| 名称 | 结果 |
|---|---|
| `font-synthesis-weight:auto` | `font-synthesis-weight:auto;` |
| `font-synthesis-weight:none` | `font-synthesis-weight:none;` |
| `font-synthesis-weight:inherit` | `font-synthesis-weight:inherit;` |
| `font-synthesis-weight:initial` | `font-synthesis-weight:initial;` |
| `font-synthesis-weight:revert` | `font-synthesis-weight:revert;` |
| `font-synthesis-weight:revert-layer` | `font-synthesis-weight:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### font-synthesis-style

| 名称 | 结果 |
|---|---|
| `font-synthesis-style:auto` | `font-synthesis-style:auto;` |
| `font-synthesis-style:none` | `font-synthesis-style:none;` |
| `font-synthesis-style:oblique-only` | `font-synthesis-style:oblique-only;` |
| `font-synthesis-style:inherit` | `font-synthesis-style:inherit;` |
| `font-synthesis-style:initial` | `font-synthesis-style:initial;` |
| `font-synthesis-style:revert` | `font-synthesis-style:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### font-synthesis-small-caps

| 名称 | 结果 |
|---|---|
| `font-synthesis-small-caps:auto` | `font-synthesis-small-caps:auto;` |
| `font-synthesis-small-caps:none` | `font-synthesis-small-caps:none;` |
| `font-synthesis-small-caps:inherit` | `font-synthesis-small-caps:inherit;` |
| `font-synthesis-small-caps:initial` | `font-synthesis-small-caps:initial;` |
| `font-synthesis-small-caps:revert` | `font-synthesis-small-caps:revert;` |
| `font-synthesis-small-caps:revert-layer` | `font-synthesis-small-caps:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### font-synthesis-position

| 名称 | 结果 |
|---|---|
| `font-synthesis-position:auto` | `font-synthesis-position:auto;` |
| `font-synthesis-position:none` | `font-synthesis-position:none;` |
| `font-synthesis-position:inherit` | `font-synthesis-position:inherit;` |
| `font-synthesis-position:initial` | `font-synthesis-position:initial;` |
| `font-synthesis-position:revert` | `font-synthesis-position:revert;` |
| `font-synthesis-position:revert-layer` | `font-synthesis-position:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### font-language-override

| 名称 | 结果 |
|---|---|
| `font-language-override:normal` | `font-language-override:normal;` |
| `font-language-override:["SRB"]` | `font-language-override:"SRB";` |
| `font-language-override:$lang` | `font-language-override:var(--lang);` |
| `font-language-override:inherit` | `font-language-override:inherit;` |
| `font-language-override:initial` | `font-language-override:initial;` |
| `font-language-override:revert` | `font-language-override:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### font-palette

| 名称 | 结果 |
|---|---|
| `font-palette:normal` | `font-palette:normal;` |
| `font-palette:light` | `font-palette:light;` |
| `font-palette:dark` | `font-palette:dark;` |
| `font-palette:inherit` | `font-palette:inherit;` |
| `font-palette:initial` | `font-palette:initial;` |
| `font-palette:revert` | `font-palette:revert;` |
| … | Storybook 展示剩余 5 条生成示例 |


## paragraphs

### text-align

| 名称 | 结果 |
|---|---|
| `text-align:left` | `text-align:left;` |
| `text-align:center` | `text-align:center;` |
| `text-align:right` | `text-align:right;` |
| `text-align:justify` | `text-align:justify;` |
| `text-align:start` | `text-align:start;` |
| `text-align:end` | `text-align:end;` |
| … | Storybook 展示剩余 2 条生成示例 |

### text-align-last

| 名称 | 结果 |
|---|---|
| `text-align-last:auto` | `text-align-last:auto;` |
| `text-align-last:start` | `text-align-last:start;` |
| `text-align-last:end` | `text-align-last:end;` |
| `text-align-last:left` | `text-align-last:left;` |
| `text-align-last:right` | `text-align-last:right;` |
| `text-align-last:center` | `text-align-last:center;` |
| … | Storybook 展示剩余 6 条生成示例 |

### text-align-all

| 名称 | 结果 |
|---|---|
| `text-align-all:start` | `text-align-all:start;` |
| `text-align-all:end` | `text-align-all:end;` |
| `text-align-all:left` | `text-align-all:left;` |
| `text-align-all:right` | `text-align-all:right;` |
| `text-align-all:center` | `text-align-all:center;` |
| `text-align-all:justify` | `text-align-all:justify;` |
| … | Storybook 展示剩余 6 条生成示例 |

### text-group-align

| 名称 | 结果 |
|---|---|
| `text-group-align:none` | `text-group-align:none;` |
| `text-group-align:start` | `text-group-align:start;` |
| `text-group-align:end` | `text-group-align:end;` |
| `text-group-align:left` | `text-group-align:left;` |
| `text-group-align:right` | `text-group-align:right;` |
| `text-group-align:center` | `text-group-align:center;` |
| … | Storybook 展示剩余 5 条生成示例 |

### text-justify

| 名称 | 结果 |
|---|---|
| `text-justify:auto` | `text-justify:auto;` |
| `text-justify:none` | `text-justify:none;` |
| `text-justify:inter-word` | `text-justify:inter-word;` |
| `text-justify:inter-character` | `text-justify:inter-character;` |
| `text-justify:inherit` | `text-justify:inherit;` |
| `text-justify:initial` | `text-justify:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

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
| … | Storybook 展示剩余 4 条生成示例 |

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
| … | Storybook 展示剩余 5 条生成示例 |

### initial-letter-wrap

| 名称 | 结果 |
|---|---|
| `initial-letter-wrap:none` | `initial-letter-wrap:none;` |
| `initial-letter-wrap:first` | `initial-letter-wrap:first;` |
| `initial-letter-wrap:all` | `initial-letter-wrap:all;` |
| `initial-letter-wrap:grid` | `initial-letter-wrap:grid;` |
| `initial-letter-wrap:inherit` | `initial-letter-wrap:inherit;` |
| `initial-letter-wrap:initial` | `initial-letter-wrap:initial;` |
| … | Storybook 展示剩余 5 条生成示例 |


## textflow

### text-box-trim

| 名称 | 结果 |
|---|---|
| `text-box-trim:none` | `text-box-trim:none;` |
| `text-box-trim:trim-start` | `text-box-trim:trim-start;` |
| `text-box-trim:trim-end` | `text-box-trim:trim-end;` |
| `text-box-trim:trim-both` | `text-box-trim:trim-both;` |
| `text-box-trim:inherit` | `text-box-trim:inherit;` |
| `text-box-trim:initial` | `text-box-trim:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

### text-box-edge

| 名称 | 结果 |
|---|---|
| `text-box-edge:auto` | `text-box-edge:auto;` |
| `text-box-edge:text` | `text-box-edge:text;` |
| `text-box-edge:ideographic` | `text-box-edge:ideographic;` |
| `text-box-edge:ideographic-ink` | `text-box-edge:ideographic-ink;` |
| `text-box-edge:inherit` | `text-box-edge:inherit;` |
| `text-box-edge:initial` | `text-box-edge:initial;` |
| … | Storybook 展示剩余 4 条生成示例 |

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
| … | Storybook 展示剩余 1 条生成示例 |

### text-wrap-style

| 名称 | 结果 |
|---|---|
| `text-wrap-style:auto` | `text-wrap-style:auto;` |
| `text-wrap-style:balance` | `text-wrap-style:balance;` |
| `text-wrap-style:stable` | `text-wrap-style:stable;` |
| `text-wrap-style:pretty` | `text-wrap-style:pretty;` |
| `text-wrap-style:inherit` | `text-wrap-style:inherit;` |
| `text-wrap-style:initial` | `text-wrap-style:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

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
| … | Storybook 展示剩余 5 条生成示例 |

### white-space-trim

| 名称 | 结果 |
|---|---|
| `white-space-trim:none` | `white-space-trim:none;` |
| `white-space-trim:discard-before` | `white-space-trim:discard-before;` |
| `white-space-trim:discard-after` | `white-space-trim:discard-after;` |
| `white-space-trim:discard-inner` | `white-space-trim:discard-inner;` |
| `white-space-trim:inherit` | `white-space-trim:inherit;` |
| `white-space-trim:initial` | `white-space-trim:initial;` |
| … | Storybook 展示剩余 4 条生成示例 |

### wrap-before

| 名称 | 结果 |
|---|---|
| `wrap-before:auto` | `wrap-before:auto;` |
| `wrap-before:avoid` | `wrap-before:avoid;` |
| `wrap-before:avoid-line` | `wrap-before:avoid-line;` |
| `wrap-before:avoid-flex` | `wrap-before:avoid-flex;` |
| `wrap-before:line` | `wrap-before:line;` |
| `wrap-before:flex` | `wrap-before:flex;` |
| … | Storybook 展示剩余 6 条生成示例 |

### wrap-after

| 名称 | 结果 |
|---|---|
| `wrap-after:auto` | `wrap-after:auto;` |
| `wrap-after:avoid` | `wrap-after:avoid;` |
| `wrap-after:avoid-line` | `wrap-after:avoid-line;` |
| `wrap-after:avoid-flex` | `wrap-after:avoid-flex;` |
| `wrap-after:line` | `wrap-after:line;` |
| `wrap-after:flex` | `wrap-after:flex;` |
| … | Storybook 展示剩余 6 条生成示例 |

### wrap-inside

| 名称 | 结果 |
|---|---|
| `wrap-inside:auto` | `wrap-inside:auto;` |
| `wrap-inside:avoid` | `wrap-inside:avoid;` |
| `wrap-inside:inherit` | `wrap-inside:inherit;` |
| `wrap-inside:initial` | `wrap-inside:initial;` |
| `wrap-inside:revert` | `wrap-inside:revert;` |
| `wrap-inside:revert-layer` | `wrap-inside:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### line-break

| 名称 | 结果 |
|---|---|
| `line-break:auto` | `line-break:auto;` |
| `line-break:loose` | `line-break:loose;` |
| `line-break:normal` | `line-break:normal;` |
| `line-break:strict` | `line-break:strict;` |
| `line-break:anywhere` | `line-break:anywhere;` |
| `line-break:inherit` | `line-break:inherit;` |
| … | Storybook 展示剩余 4 条生成示例 |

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
| … | Storybook 展示剩余 1 条生成示例 |


## characters

### text-color

| 名称 | 结果 |
|---|---|
| `text-color:gray-100` | `color:var(--color-gray-100);` |
| `text-color:gray-150` | `color:var(--color-gray-150);` |
| `text-color:gray-200` | `color:var(--color-gray-200);` |
| `text-color:gray-300` | `color:var(--color-gray-300);` |
| `text-color:gray-400` | `color:var(--color-gray-400);` |
| `text-color:gray-500` | `color:var(--color-gray-500);` |
| … | Storybook 展示剩余 370 条生成示例 |

### text-transform

| 名称 | 结果 |
|---|---|
| `text-transform:none` | `text-transform:none;` |
| `text-transform:uppercase` | `text-transform:uppercase;` |
| `text-transform:lowercase` | `text-transform:lowercase;` |
| `text-transform:capitalize` | `text-transform:capitalize;` |
| `text-transform:normalcase` | `text-transform:none;` |
| `text-transform:full-width` | `text-transform:full-width;` |
| … | Storybook 展示剩余 1 条生成示例 |

### text-autospace

| 名称 | 结果 |
|---|---|
| `text-autospace:normal` | `text-autospace:normal;` |
| `text-autospace:auto` | `text-autospace:auto;` |
| `text-autospace:no-autospace` | `text-autospace:no-autospace;` |
| `text-autospace:ideograph-alpha` | `text-autospace:ideograph-alpha;` |
| `text-autospace:ideograph-numeric` | `text-autospace:ideograph-numeric;` |
| `text-autospace:punctuation` | `text-autospace:punctuation;` |
| … | Storybook 展示剩余 8 条生成示例 |

### text-spacing

| 名称 | 结果 |
|---|---|
| `text-spacing:none` | `text-spacing:none;` |
| `text-spacing:auto` | `text-spacing:auto;` |
| `text-spacing:normal` | `text-spacing:normal;` |
| `text-spacing:space-all` | `text-spacing:space-all;` |
| `text-spacing:space-first` | `text-spacing:space-first;` |
| `text-spacing:trim-start` | `text-spacing:trim-start;` |
| … | Storybook 展示剩余 14 条生成示例 |

### text-spacing-trim

| 名称 | 结果 |
|---|---|
| `text-spacing-trim:space-all` | `text-spacing-trim:space-all;` |
| `text-spacing-trim:normal` | `text-spacing-trim:normal;` |
| `text-spacing-trim:space-first` | `text-spacing-trim:space-first;` |
| `text-spacing-trim:trim-start` | `text-spacing-trim:trim-start;` |
| `text-spacing-trim:trim-both` | `text-spacing-trim:trim-both;` |
| `text-spacing-trim:trim-all` | `text-spacing-trim:trim-all;` |
| … | Storybook 展示剩余 6 条生成示例 |

### letter-spacing

| 名称 | 结果 |
|---|---|
| `letter-spacing:1x` | `letter-spacing:var(--letter-spacing-1x);` |
| `letter-spacing:2x` | `letter-spacing:var(--letter-spacing-2x);` |
| `letter-spacing:3x` | `letter-spacing:var(--letter-spacing-3x);` |
| `letter-spacing:4x` | `letter-spacing:var(--letter-spacing-4x);` |
| `letter-spacing:5x` | `letter-spacing:var(--letter-spacing-5x);` |
| `letter-spacing:6x` | `letter-spacing:var(--letter-spacing-6x);` |
| … | Storybook 展示剩余 4 条生成示例 |

### word-spacing

| 名称 | 结果 |
|---|---|
| `word-spacing:1x` | `word-spacing:var(--word-spacing-1x);` |
| `word-spacing:2x` | `word-spacing:var(--word-spacing-2x);` |
| `word-spacing:3x` | `word-spacing:var(--word-spacing-3x);` |
| `word-spacing:4x` | `word-spacing:var(--word-spacing-4x);` |
| `word-spacing:5x` | `word-spacing:var(--word-spacing-5x);` |
| `word-spacing:6x` | `word-spacing:var(--word-spacing-6x);` |
| … | Storybook 展示剩余 3 条生成示例 |

### word-space-transform

| 名称 | 结果 |
|---|---|
| `word-space-transform:none` | `word-space-transform:none;` |
| `word-space-transform:space` | `word-space-transform:space;` |
| `word-space-transform:ideographic-space` | `word-space-transform:ideographic-space;` |
| `word-space-transform:auto-phrase` | `word-space-transform:auto-phrase;` |
| `word-space-transform:inherit` | `word-space-transform:inherit;` |
| `word-space-transform:initial` | `word-space-transform:initial;` |
| … | Storybook 展示剩余 4 条生成示例 |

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
| … | Storybook 展示剩余 5 条生成示例 |


## hyphenation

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
| … | Storybook 展示剩余 4 条生成示例 |


## inlineflow

### vertical-align

| 名称 | 结果 |
|---|---|
| `vertical-align:baseline` | `vertical-align:baseline;` |
| `vertical-align:sub` | `vertical-align:sub;` |
| `vertical-align:super` | `vertical-align:super;` |
| `vertical-align:text-top` | `vertical-align:text-top;` |
| `vertical-align:text-bottom` | `vertical-align:text-bottom;` |
| `vertical-align:middle` | `vertical-align:middle;` |
| … | Storybook 展示剩余 2 条生成示例 |

### line-grid

| 名称 | 结果 |
|---|---|
| `line-grid:match-parent` | `line-grid:match-parent;` |
| `line-grid:create` | `line-grid:create;` |
| `line-grid:inherit` | `line-grid:inherit;` |
| `line-grid:initial` | `line-grid:initial;` |
| `line-grid:revert` | `line-grid:revert;` |
| `line-grid:revert-layer` | `line-grid:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### line-snap

| 名称 | 结果 |
|---|---|
| `line-snap:none` | `line-snap:none;` |
| `line-snap:baseline` | `line-snap:baseline;` |
| `line-snap:contain` | `line-snap:contain;` |
| `line-snap:inherit` | `line-snap:inherit;` |
| `line-snap:initial` | `line-snap:initial;` |
| `line-snap:revert` | `line-snap:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### line-fit-edge

| 名称 | 结果 |
|---|---|
| `line-fit-edge:leading` | `line-fit-edge:leading;` |
| `line-fit-edge:text` | `line-fit-edge:text;` |
| `line-fit-edge:ideographic` | `line-fit-edge:ideographic;` |
| `line-fit-edge:ideographic-ink` | `line-fit-edge:ideographic-ink;` |
| `line-fit-edge:inherit` | `line-fit-edge:inherit;` |
| `line-fit-edge:initial` | `line-fit-edge:initial;` |
| … | Storybook 展示剩余 4 条生成示例 |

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
| … | Storybook 展示剩余 4 条生成示例 |

### box-snap

| 名称 | 结果 |
|---|---|
| `box-snap:none` | `box-snap:none;` |
| `box-snap:block-start` | `box-snap:block-start;` |
| `box-snap:block-end` | `box-snap:block-end;` |
| `box-snap:center` | `box-snap:center;` |
| `box-snap:first-baseline` | `box-snap:first-baseline;` |
| `box-snap:last-baseline` | `box-snap:last-baseline;` |
| … | Storybook 展示剩余 5 条生成示例 |

### baseline-source

| 名称 | 结果 |
|---|---|
| `baseline-source:auto` | `baseline-source:auto;` |
| `baseline-source:first` | `baseline-source:first;` |
| `baseline-source:last` | `baseline-source:last;` |
| `baseline-source:inherit` | `baseline-source:inherit;` |
| `baseline-source:initial` | `baseline-source:initial;` |
| `baseline-source:revert` | `baseline-source:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### baseline-shift

| 名称 | 结果 |
|---|---|
| `baseline-shift:sub` | `baseline-shift:sub;` |
| `baseline-shift:super` | `baseline-shift:super;` |
| `baseline-shift:top` | `baseline-shift:top;` |
| `baseline-shift:center` | `baseline-shift:center;` |
| `baseline-shift:bottom` | `baseline-shift:bottom;` |
| `baseline-shift:inherit` | `baseline-shift:inherit;` |
| … | Storybook 展示剩余 7 条生成示例 |

### dominant-baseline

| 名称 | 结果 |
|---|---|
| `dominant-baseline:auto` | `dominant-baseline:auto;` |
| `dominant-baseline:text-bottom` | `dominant-baseline:text-bottom;` |
| `dominant-baseline:alphabetic` | `dominant-baseline:alphabetic;` |
| `dominant-baseline:ideographic` | `dominant-baseline:ideographic;` |
| `dominant-baseline:middle` | `dominant-baseline:middle;` |
| `dominant-baseline:central` | `dominant-baseline:central;` |
| … | Storybook 展示剩余 8 条生成示例 |

### alignment-baseline

| 名称 | 结果 |
|---|---|
| `alignment-baseline:baseline` | `alignment-baseline:baseline;` |
| `alignment-baseline:text-bottom` | `alignment-baseline:text-bottom;` |
| `alignment-baseline:alphabetic` | `alignment-baseline:alphabetic;` |
| `alignment-baseline:ideographic` | `alignment-baseline:ideographic;` |
| `alignment-baseline:middle` | `alignment-baseline:middle;` |
| `alignment-baseline:central` | `alignment-baseline:central;` |
| … | Storybook 展示剩余 8 条生成示例 |

### block-step

| 名称 | 结果 |
|---|---|
| `block-step:none` | `block-step:none;` |
| `block-step:margin-box` | `block-step:margin-box;` |
| `block-step:padding-box` | `block-step:padding-box;` |
| `block-step:content-box` | `block-step:content-box;` |
| `block-step:auto` | `block-step:auto;` |
| `block-step:center` | `block-step:center;` |
| … | Storybook 展示剩余 14 条生成示例 |

### block-step-size

| 名称 | 结果 |
|---|---|
| `block-step-size:none` | `block-step-size:none;` |
| `block-step-size:inherit` | `block-step-size:inherit;` |
| `block-step-size:initial` | `block-step-size:initial;` |
| `block-step-size:revert` | `block-step-size:revert;` |
| `block-step-size:revert-layer` | `block-step-size:revert-layer;` |
| `block-step-size:unset` | `block-step-size:unset;` |
| … | Storybook 展示剩余 5 条生成示例 |

### block-step-insert

| 名称 | 结果 |
|---|---|
| `block-step-insert:margin-box` | `block-step-insert:margin-box;` |
| `block-step-insert:padding-box` | `block-step-insert:padding-box;` |
| `block-step-insert:content-box` | `block-step-insert:content-box;` |
| `block-step-insert:inherit` | `block-step-insert:inherit;` |
| `block-step-insert:initial` | `block-step-insert:initial;` |
| `block-step-insert:revert` | `block-step-insert:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### block-step-align

| 名称 | 结果 |
|---|---|
| `block-step-align:auto` | `block-step-align:auto;` |
| `block-step-align:center` | `block-step-align:center;` |
| `block-step-align:start` | `block-step-align:start;` |
| `block-step-align:end` | `block-step-align:end;` |
| `block-step-align:inherit` | `block-step-align:inherit;` |
| `block-step-align:initial` | `block-step-align:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

### block-step-round

| 名称 | 结果 |
|---|---|
| `block-step-round:up` | `block-step-round:up;` |
| `block-step-round:down` | `block-step-round:down;` |
| `block-step-round:nearest` | `block-step-round:nearest;` |
| `block-step-round:inherit` | `block-step-round:inherit;` |
| `block-step-round:initial` | `block-step-round:initial;` |
| `block-step-round:revert` | `block-step-round:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### inline-sizing

| 名称 | 结果 |
|---|---|
| `inline-sizing:normal` | `inline-sizing:normal;` |
| `inline-sizing:stretch` | `inline-sizing:stretch;` |
| `inline-sizing:inherit` | `inline-sizing:inherit;` |
| `inline-sizing:initial` | `inline-sizing:initial;` |
| `inline-sizing:revert` | `inline-sizing:revert;` |
| `inline-sizing:revert-layer` | `inline-sizing:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |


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
| … | Storybook 展示剩余 4 条生成示例 |

### text-decoration-color

| 名称 | 结果 |
|---|---|
| `decoration-color:gray-100` | `text-decoration-color:var(--color-gray-100);` |
| `decoration-color:gray-150` | `text-decoration-color:var(--color-gray-150);` |
| `decoration-color:gray-200` | `text-decoration-color:var(--color-gray-200);` |
| `decoration-color:gray-300` | `text-decoration-color:var(--color-gray-300);` |
| `decoration-color:gray-400` | `text-decoration-color:var(--color-gray-400);` |
| `decoration-color:gray-500` | `text-decoration-color:var(--color-gray-500);` |
| … | Storybook 展示剩余 370 条生成示例 |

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
| … | Storybook 展示剩余 1 条生成示例 |

### text-decoration-skip-ink

| 名称 | 结果 |
|---|---|
| `text-decoration-skip-ink:auto` | `text-decoration-skip-ink:auto;` |
| `text-decoration-skip-ink:none` | `text-decoration-skip-ink:none;` |
| `text-decoration-skip-ink:all` | `text-decoration-skip-ink:all;` |
| `text-decoration-skip-ink:inherit` | `text-decoration-skip-ink:inherit;` |
| `text-decoration-skip-ink:initial` | `text-decoration-skip-ink:initial;` |
| `text-decoration-skip-ink:revert` | `text-decoration-skip-ink:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### text-decoration-skip-box

| 名称 | 结果 |
|---|---|
| `text-decoration-skip-box:none` | `text-decoration-skip-box:none;` |
| `text-decoration-skip-box:all` | `text-decoration-skip-box:all;` |
| `text-decoration-skip-box:inherit` | `text-decoration-skip-box:inherit;` |
| `text-decoration-skip-box:initial` | `text-decoration-skip-box:initial;` |
| `text-decoration-skip-box:revert` | `text-decoration-skip-box:revert;` |
| `text-decoration-skip-box:revert-layer` | `text-decoration-skip-box:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### text-decoration-skip-inset

| 名称 | 结果 |
|---|---|
| `text-decoration-skip-inset:none` | `text-decoration-skip-inset:none;` |
| `text-decoration-skip-inset:auto` | `text-decoration-skip-inset:auto;` |
| `text-decoration-skip-inset:inherit` | `text-decoration-skip-inset:inherit;` |
| `text-decoration-skip-inset:initial` | `text-decoration-skip-inset:initial;` |
| `text-decoration-skip-inset:revert` | `text-decoration-skip-inset:revert;` |
| `text-decoration-skip-inset:revert-layer` | `text-decoration-skip-inset:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### text-decoration-skip-self

| 名称 | 结果 |
|---|---|
| `text-decoration-skip-self:auto` | `text-decoration-skip-self:auto;` |
| `text-decoration-skip-self:skip-all` | `text-decoration-skip-self:skip-all;` |
| `text-decoration-skip-self:skip-underline` | `text-decoration-skip-self:skip-underline;` |
| `text-decoration-skip-self:skip-overline` | `text-decoration-skip-self:skip-overline;` |
| `text-decoration-skip-self:skip-line-through` | `text-decoration-skip-self:skip-line-through;` |
| `text-decoration-skip-self:no-skip` | `text-decoration-skip-self:no-skip;` |
| … | Storybook 展示剩余 6 条生成示例 |

### text-decoration-skip-spaces

| 名称 | 结果 |
|---|---|
| `text-decoration-skip-spaces:none` | `text-decoration-skip-spaces:none;` |
| `text-decoration-skip-spaces:all` | `text-decoration-skip-spaces:all;` |
| `text-decoration-skip-spaces:start` | `text-decoration-skip-spaces:start;` |
| `text-decoration-skip-spaces:end` | `text-decoration-skip-spaces:end;` |
| `text-decoration-skip-spaces:inherit` | `text-decoration-skip-spaces:inherit;` |
| `text-decoration-skip-spaces:initial` | `text-decoration-skip-spaces:initial;` |
| … | Storybook 展示剩余 4 条生成示例 |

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
| … | Storybook 展示剩余 4 条生成示例 |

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
| … | Storybook 展示剩余 7 条生成示例 |

### text-emphasis-color

| 名称 | 结果 |
|---|---|
| `emphasis-color:gray-100` | `text-emphasis-color:var(--color-gray-100);` |
| `emphasis-color:gray-150` | `text-emphasis-color:var(--color-gray-150);` |
| `emphasis-color:gray-200` | `text-emphasis-color:var(--color-gray-200);` |
| `emphasis-color:gray-300` | `text-emphasis-color:var(--color-gray-300);` |
| `emphasis-color:gray-400` | `text-emphasis-color:var(--color-gray-400);` |
| `emphasis-color:gray-500` | `text-emphasis-color:var(--color-gray-500);` |
| … | Storybook 展示剩余 370 条生成示例 |

### text-emphasis-position

| 名称 | 结果 |
|---|---|
| `emphasis-position:over` | `text-emphasis-position:over;` |
| `emphasis-position:under` | `text-emphasis-position:under;` |
| `emphasis-position:inherit` | `text-emphasis-position:inherit;` |
| `emphasis-position:initial` | `text-emphasis-position:initial;` |
| `emphasis-position:revert` | `text-emphasis-position:revert;` |
| `emphasis-position:revert-layer` | `text-emphasis-position:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### text-emphasis-skip

| 名称 | 结果 |
|---|---|
| `text-emphasis-skip:spaces` | `text-emphasis-skip:spaces;` |
| `text-emphasis-skip:punctuation` | `text-emphasis-skip:punctuation;` |
| `text-emphasis-skip:symbols` | `text-emphasis-skip:symbols;` |
| `text-emphasis-skip:narrow` | `text-emphasis-skip:narrow;` |
| `text-emphasis-skip:inherit` | `text-emphasis-skip:inherit;` |
| `text-emphasis-skip:initial` | `text-emphasis-skip:initial;` |
| … | Storybook 展示剩余 4 条生成示例 |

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
| … | Storybook 展示剩余 5 条生成示例 |

### text-stroke-color

| 名称 | 结果 |
|---|---|
| `text-stroke-color:gray-100` | `-webkit-text-stroke-color:var(--color-gray-100);` |
| `text-stroke-color:gray-150` | `-webkit-text-stroke-color:var(--color-gray-150);` |
| `text-stroke-color:gray-200` | `-webkit-text-stroke-color:var(--color-gray-200);` |
| `text-stroke-color:gray-300` | `-webkit-text-stroke-color:var(--color-gray-300);` |
| `text-stroke-color:gray-400` | `-webkit-text-stroke-color:var(--color-gray-400);` |
| `text-stroke-color:gray-500` | `-webkit-text-stroke-color:var(--color-gray-500);` |
| … | Storybook 展示剩余 370 条生成示例 |


## writing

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
| … | Storybook 展示剩余 1 条生成示例 |

### unicode-bidi

| 名称 | 结果 |
|---|---|
| `unicode-bidi:normal` | `unicode-bidi:normal;` |
| `unicode-bidi:embed` | `unicode-bidi:embed;` |
| `unicode-bidi:isolate` | `unicode-bidi:isolate;` |
| `unicode-bidi:bidi-override` | `unicode-bidi:bidi-override;` |
| `unicode-bidi:isolate-override` | `unicode-bidi:isolate-override;` |
| `unicode-bidi:plaintext` | `unicode-bidi:plaintext;` |
| … | Storybook 展示剩余 5 条生成示例 |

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
| … | Storybook 展示剩余 4 条生成示例 |

### ruby-align

| 名称 | 结果 |
|---|---|
| `ruby-align:start` | `ruby-align:start;` |
| `ruby-align:center` | `ruby-align:center;` |
| `ruby-align:space-between` | `ruby-align:space-between;` |
| `ruby-align:space-around` | `ruby-align:space-around;` |
| `ruby-align:inherit` | `ruby-align:inherit;` |
| `ruby-align:initial` | `ruby-align:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

### ruby-merge

| 名称 | 结果 |
|---|---|
| `ruby-merge:separate` | `ruby-merge:separate;` |
| `ruby-merge:merge` | `ruby-merge:merge;` |
| `ruby-merge:auto` | `ruby-merge:auto;` |
| `ruby-merge:inherit` | `ruby-merge:inherit;` |
| `ruby-merge:initial` | `ruby-merge:initial;` |
| `ruby-merge:revert` | `ruby-merge:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### ruby-overhang

| 名称 | 结果 |
|---|---|
| `ruby-overhang:auto` | `ruby-overhang:auto;` |
| `ruby-overhang:none` | `ruby-overhang:none;` |
| `ruby-overhang:inherit` | `ruby-overhang:inherit;` |
| `ruby-overhang:initial` | `ruby-overhang:initial;` |
| `ruby-overhang:revert` | `ruby-overhang:revert;` |
| `ruby-overhang:revert-layer` | `ruby-overhang:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |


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
| … | Storybook 展示剩余 11 条生成示例 |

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
| … | Storybook 展示剩余 1 条生成示例 |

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
| … | Storybook 展示剩余 2 条生成示例 |

### speak-as

| 名称 | 结果 |
|---|---|
| `speak-as:normal` | `speak-as:normal;` |
| `speak-as:spell-out` | `speak-as:spell-out;` |
| `speak-as:digits` | `speak-as:digits;` |
| `speak-as:literal-punctuation` | `speak-as:literal-punctuation;` |
| `speak-as:no-punctuation` | `speak-as:no-punctuation;` |
| `speak-as:inherit` | `speak-as:inherit;` |
| … | Storybook 展示剩余 6 条生成示例 |

### voice-family

| 名称 | 结果 |
|---|---|
| `voice-family:preserve` | `voice-family:preserve;` |
| `voice-family:male` | `voice-family:male;` |
| `voice-family:female` | `voice-family:female;` |
| `voice-family:neutral` | `voice-family:neutral;` |
| `voice-family:inherit` | `voice-family:inherit;` |
| `voice-family:initial` | `voice-family:initial;` |
| … | Storybook 展示剩余 5 条生成示例 |

### voice-rate

| 名称 | 结果 |
|---|---|
| `voice-rate:normal` | `voice-rate:normal;` |
| `voice-rate:x-slow` | `voice-rate:x-slow;` |
| `voice-rate:slow` | `voice-rate:slow;` |
| `voice-rate:medium` | `voice-rate:medium;` |
| `voice-rate:fast` | `voice-rate:fast;` |
| `voice-rate:x-fast` | `voice-rate:x-fast;` |
| … | Storybook 展示剩余 8 条生成示例 |

### voice-pitch

| 名称 | 结果 |
|---|---|
| `voice-pitch:x-low` | `voice-pitch:x-low;` |
| `voice-pitch:low` | `voice-pitch:low;` |
| `voice-pitch:medium` | `voice-pitch:medium;` |
| `voice-pitch:high` | `voice-pitch:high;` |
| `voice-pitch:x-high` | `voice-pitch:x-high;` |
| `voice-pitch:inherit` | `voice-pitch:inherit;` |
| … | Storybook 展示剩余 7 条生成示例 |

### voice-range

| 名称 | 结果 |
|---|---|
| `voice-range:x-low` | `voice-range:x-low;` |
| `voice-range:low` | `voice-range:low;` |
| `voice-range:medium` | `voice-range:medium;` |
| `voice-range:high` | `voice-range:high;` |
| `voice-range:x-high` | `voice-range:x-high;` |
| `voice-range:inherit` | `voice-range:inherit;` |
| … | Storybook 展示剩余 7 条生成示例 |

### voice-volume

| 名称 | 结果 |
|---|---|
| `voice-volume:silent` | `voice-volume:silent;` |
| `voice-volume:x-soft` | `voice-volume:x-soft;` |
| `voice-volume:soft` | `voice-volume:soft;` |
| `voice-volume:medium` | `voice-volume:medium;` |
| `voice-volume:loud` | `voice-volume:loud;` |
| `voice-volume:x-loud` | `voice-volume:x-loud;` |
| … | Storybook 展示剩余 8 条生成示例 |

### voice-stress

| 名称 | 结果 |
|---|---|
| `voice-stress:normal` | `voice-stress:normal;` |
| `voice-stress:strong` | `voice-stress:strong;` |
| `voice-stress:moderate` | `voice-stress:moderate;` |
| `voice-stress:none` | `voice-stress:none;` |
| `voice-stress:reduced` | `voice-stress:reduced;` |
| `voice-stress:inherit` | `voice-stress:inherit;` |
| … | Storybook 展示剩余 4 条生成示例 |

### voice-balance

| 名称 | 结果 |
|---|---|
| `voice-balance:left` | `voice-balance:left;` |
| `voice-balance:center` | `voice-balance:center;` |
| `voice-balance:right` | `voice-balance:right;` |
| `voice-balance:leftwards` | `voice-balance:leftwards;` |
| `voice-balance:rightwards` | `voice-balance:rightwards;` |
| `voice-balance:inherit` | `voice-balance:inherit;` |
| … | Storybook 展示剩余 7 条生成示例 |

### voice-duration

| 名称 | 结果 |
|---|---|
| `voice-duration:auto` | `voice-duration:auto;` |
| `voice-duration:inherit` | `voice-duration:inherit;` |
| `voice-duration:initial` | `voice-duration:initial;` |
| `voice-duration:revert` | `voice-duration:revert;` |
| `voice-duration:revert-layer` | `voice-duration:revert-layer;` |
| `voice-duration:unset` | `voice-duration:unset;` |
| … | Storybook 展示剩余 2 条生成示例 |

### pause

| 名称 | 结果 |
|---|---|
| `pause:none` | `pause:none;` |
| `pause:x-weak` | `pause:x-weak;` |
| `pause:weak` | `pause:weak;` |
| `pause:medium` | `pause:medium;` |
| `pause:strong` | `pause:strong;` |
| `pause:x-strong` | `pause:x-strong;` |
| … | Storybook 展示剩余 7 条生成示例 |

### pause-before

| 名称 | 结果 |
|---|---|
| `pause-before:none` | `pause-before:none;` |
| `pause-before:x-weak` | `pause-before:x-weak;` |
| `pause-before:weak` | `pause-before:weak;` |
| `pause-before:medium` | `pause-before:medium;` |
| `pause-before:strong` | `pause-before:strong;` |
| `pause-before:x-strong` | `pause-before:x-strong;` |
| … | Storybook 展示剩余 7 条生成示例 |

### pause-after

| 名称 | 结果 |
|---|---|
| `pause-after:none` | `pause-after:none;` |
| `pause-after:x-weak` | `pause-after:x-weak;` |
| `pause-after:weak` | `pause-after:weak;` |
| `pause-after:medium` | `pause-after:medium;` |
| `pause-after:strong` | `pause-after:strong;` |
| `pause-after:x-strong` | `pause-after:x-strong;` |
| … | Storybook 展示剩余 7 条生成示例 |

### rest

| 名称 | 结果 |
|---|---|
| `rest:none` | `rest:none;` |
| `rest:x-weak` | `rest:x-weak;` |
| `rest:weak` | `rest:weak;` |
| `rest:medium` | `rest:medium;` |
| `rest:strong` | `rest:strong;` |
| `rest:x-strong` | `rest:x-strong;` |
| … | Storybook 展示剩余 7 条生成示例 |

### rest-before

| 名称 | 结果 |
|---|---|
| `rest-before:none` | `rest-before:none;` |
| `rest-before:x-weak` | `rest-before:x-weak;` |
| `rest-before:weak` | `rest-before:weak;` |
| `rest-before:medium` | `rest-before:medium;` |
| `rest-before:strong` | `rest-before:strong;` |
| `rest-before:x-strong` | `rest-before:x-strong;` |
| … | Storybook 展示剩余 7 条生成示例 |

### rest-after

| 名称 | 结果 |
|---|---|
| `rest-after:none` | `rest-after:none;` |
| `rest-after:x-weak` | `rest-after:x-weak;` |
| `rest-after:weak` | `rest-after:weak;` |
| `rest-after:medium` | `rest-after:medium;` |
| `rest-after:strong` | `rest-after:strong;` |
| `rest-after:x-strong` | `rest-after:x-strong;` |
| … | Storybook 展示剩余 7 条生成示例 |

### cue

| 名称 | 结果 |
|---|---|
| `cue:none` | `cue:none;` |
| `cue:inherit` | `cue:inherit;` |
| `cue:initial` | `cue:initial;` |
| `cue:revert` | `cue:revert;` |
| `cue:revert-layer` | `cue:revert-layer;` |
| `cue:unset` | `cue:unset;` |
| … | Storybook 展示剩余 2 条生成示例 |

### cue-before

| 名称 | 结果 |
|---|---|
| `cue-before:none` | `cue-before:none;` |
| `cue-before:inherit` | `cue-before:inherit;` |
| `cue-before:initial` | `cue-before:initial;` |
| `cue-before:revert` | `cue-before:revert;` |
| `cue-before:revert-layer` | `cue-before:revert-layer;` |
| `cue-before:unset` | `cue-before:unset;` |
| … | Storybook 展示剩余 2 条生成示例 |

### cue-after

| 名称 | 结果 |
|---|---|
| `cue-after:none` | `cue-after:none;` |
| `cue-after:inherit` | `cue-after:inherit;` |
| `cue-after:initial` | `cue-after:initial;` |
| `cue-after:revert` | `cue-after:revert;` |
| `cue-after:revert-layer` | `cue-after:revert-layer;` |
| `cue-after:unset` | `cue-after:unset;` |
| … | Storybook 展示剩余 2 条生成示例 |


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
| … | Storybook 展示剩余 370 条生成示例 |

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
| … | Storybook 展示剩余 8 条生成示例 |

### background-position-x

| 名称 | 结果 |
|---|---|
| `bg-position-x:left` | `background-position-x:left;` |
| `bg-position-x:center` | `background-position-x:center;` |
| `bg-position-x:right` | `background-position-x:right;` |
| `bg-position-x:inherit` | `background-position-x:inherit;` |
| `bg-position-x:initial` | `background-position-x:initial;` |
| `bg-position-x:revert` | `background-position-x:revert;` |
| … | Storybook 展示剩余 3 条生成示例 |

### background-position-y

| 名称 | 结果 |
|---|---|
| `bg-position-y:top` | `background-position-y:top;` |
| `bg-position-y:center` | `background-position-y:center;` |
| `bg-position-y:bottom` | `background-position-y:bottom;` |
| `bg-position-y:inherit` | `background-position-y:inherit;` |
| `bg-position-y:initial` | `background-position-y:initial;` |
| `bg-position-y:revert` | `background-position-y:revert;` |
| … | Storybook 展示剩余 3 条生成示例 |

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
| … | Storybook 展示剩余 4 条生成示例 |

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
| … | Storybook 展示剩余 1 条生成示例 |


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
| … | Storybook 展示剩余 8 条生成示例 |

### bg-radial

| 名称 | 结果 |
|---|---|
| `bg-radial` | `background-image:radial-gradient(var(--T-bg-gradient-stops));` |
| `bg-radial:circle` | `--T-bg-gradient-shape:circle;background-image:radial-gradient(var(--T-bg-gradient-stops));` |
| `bg-radial:ellipse` | `--T-bg-gradient-shape:ellipse;background-image:radial-gradient(var(--T-bg-gradient-stops));` |
| `bg-radial:closest-side` | `--T-bg-gradient-size:closest-side;background-image:radial-gradient(var(--T-bg-gradient-stops));` |
| `bg-radial:closest-corner` | `--T-bg-gradient-size:closest-corner;background-image:radial-gradient(var(--T-bg-gradient-stops));` |
| `bg-radial:farthest-side` | `--T-bg-gradient-size:farthest-side;background-image:radial-gradient(var(--T-bg-gradient-stops));` |
| … | Storybook 展示剩余 10 条生成示例 |

### bg-conic

| 名称 | 结果 |
|---|---|
| `bg-conic` | `background-image:conic-gradient(var(--T-bg-gradient-stops));` |
| `bg-conic:45` | `--T-bg-gradient-position:from 45deg;background-image:conic-gradient(var(--T-bg-gradient-stops));` |
| `bg-conic:90` | `--T-bg-gradient-position:from 90deg;background-image:conic-gradient(var(--T-bg-gradient-stops));` |
| `bg-conic:135` | `--T-bg-gradient-position:from 135deg;background-image:conic-gradient(var(--T-bg-gradient-stops));` |
| `bg-conic:180` | `--T-bg-gradient-position:from 180deg;background-image:conic-gradient(var(--T-bg-gradient-stops));` |
| `bg-conic:[0.5turn]` | `--T-bg-gradient-position:0.5turn;background-image:conic-gradient(var(--T-bg-gradient-stops));` |
| … | Storybook 展示剩余 9 条生成示例 |

### bg-from

| 名称 | 结果 |
|---|---|
| `bg-from:gray-100` | `--T-bg-gradient-from:var(--color-gray-100);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops, var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position));` |
| `bg-from:gray-150` | `--T-bg-gradient-from:var(--color-gray-150);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops, var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position));` |
| `bg-from:gray-200` | `--T-bg-gradient-from:var(--color-gray-200);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops, var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position));` |
| `bg-from:gray-300` | `--T-bg-gradient-from:var(--color-gray-300);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops, var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position));` |
| `bg-from:gray-400` | `--T-bg-gradient-from:var(--color-gray-400);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops, var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position));` |
| `bg-from:gray-500` | `--T-bg-gradient-from:var(--color-gray-500);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops, var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position));` |
| … | Storybook 展示剩余 373 条生成示例 |

### bg-via

| 名称 | 结果 |
|---|---|
| `bg-via:gray-100` | `--T-bg-gradient-via:var(--color-gray-100);--T-bg-gradient-via-stops:var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-via) var(--T-bg-gradient-via-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops);` |
| `bg-via:gray-150` | `--T-bg-gradient-via:var(--color-gray-150);--T-bg-gradient-via-stops:var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-via) var(--T-bg-gradient-via-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops);` |
| `bg-via:gray-200` | `--T-bg-gradient-via:var(--color-gray-200);--T-bg-gradient-via-stops:var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-via) var(--T-bg-gradient-via-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops);` |
| `bg-via:gray-300` | `--T-bg-gradient-via:var(--color-gray-300);--T-bg-gradient-via-stops:var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-via) var(--T-bg-gradient-via-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops);` |
| `bg-via:gray-400` | `--T-bg-gradient-via:var(--color-gray-400);--T-bg-gradient-via-stops:var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-via) var(--T-bg-gradient-via-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops);` |
| `bg-via:gray-500` | `--T-bg-gradient-via:var(--color-gray-500);--T-bg-gradient-via-stops:var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-via) var(--T-bg-gradient-via-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops);` |
| … | Storybook 展示剩余 373 条生成示例 |

### bg-to

| 名称 | 结果 |
|---|---|
| `bg-to:gray-100` | `--T-bg-gradient-to:var(--color-gray-100);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops, var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position));` |
| `bg-to:gray-150` | `--T-bg-gradient-to:var(--color-gray-150);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops, var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position));` |
| `bg-to:gray-200` | `--T-bg-gradient-to:var(--color-gray-200);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops, var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position));` |
| `bg-to:gray-300` | `--T-bg-gradient-to:var(--color-gray-300);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops, var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position));` |
| `bg-to:gray-400` | `--T-bg-gradient-to:var(--color-gray-400);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops, var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position));` |
| `bg-to:gray-500` | `--T-bg-gradient-to:var(--color-gray-500);--T-bg-gradient-stops:var(--T-bg-gradient-via-stops, var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab), var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position));` |
| … | Storybook 展示剩余 373 条生成示例 |

### border-linear

| 名称 | 结果 |
|---|---|
| `border-linear` | `border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-linear:45` | `--T-border-gradient-position:45deg;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-linear:90` | `--T-border-gradient-position:90deg;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-linear:135` | `--T-border-gradient-position:135deg;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-linear:180` | `--T-border-gradient-position:180deg;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-linear:[0.5turn]` | `--T-border-gradient-position:0.5turn;border-image-source:linear-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| … | Storybook 展示剩余 8 条生成示例 |

### border-radial

| 名称 | 结果 |
|---|---|
| `border-radial` | `border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-radial:circle` | `--T-border-gradient-shape:circle;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-radial:ellipse` | `--T-border-gradient-shape:ellipse;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-radial:closest-side` | `--T-border-gradient-size:closest-side;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-radial:closest-corner` | `--T-border-gradient-size:closest-corner;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-radial:farthest-side` | `--T-border-gradient-size:farthest-side;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| … | Storybook 展示剩余 10 条生成示例 |

### border-conic

| 名称 | 结果 |
|---|---|
| `border-conic` | `border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-conic:45` | `--T-border-gradient-position:from 45deg;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-conic:90` | `--T-border-gradient-position:from 90deg;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-conic:135` | `--T-border-gradient-position:from 135deg;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-conic:180` | `--T-border-gradient-position:from 180deg;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| `border-conic:[0.5turn]` | `--T-border-gradient-position:0.5turn;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;` |
| … | Storybook 展示剩余 9 条生成示例 |

### border-from

| 名称 | 结果 |
|---|---|
| `border-from:gray-100` | `--T-border-gradient-from:var(--color-gray-100);--T-border-gradient-stops:var(--T-border-gradient-via-stops, var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position));` |
| `border-from:gray-150` | `--T-border-gradient-from:var(--color-gray-150);--T-border-gradient-stops:var(--T-border-gradient-via-stops, var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position));` |
| `border-from:gray-200` | `--T-border-gradient-from:var(--color-gray-200);--T-border-gradient-stops:var(--T-border-gradient-via-stops, var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position));` |
| `border-from:gray-300` | `--T-border-gradient-from:var(--color-gray-300);--T-border-gradient-stops:var(--T-border-gradient-via-stops, var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position));` |
| `border-from:gray-400` | `--T-border-gradient-from:var(--color-gray-400);--T-border-gradient-stops:var(--T-border-gradient-via-stops, var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position));` |
| `border-from:gray-500` | `--T-border-gradient-from:var(--color-gray-500);--T-border-gradient-stops:var(--T-border-gradient-via-stops, var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position));` |
| … | Storybook 展示剩余 373 条生成示例 |

### border-via

| 名称 | 结果 |
|---|---|
| `border-via:gray-100` | `--T-border-gradient-via:var(--color-gray-100);--T-border-gradient-via-stops:var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-via) var(--T-border-gradient-via-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position);--T-border-gradient-stops:var(--T-border-gradient-via-stops);` |
| `border-via:gray-150` | `--T-border-gradient-via:var(--color-gray-150);--T-border-gradient-via-stops:var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-via) var(--T-border-gradient-via-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position);--T-border-gradient-stops:var(--T-border-gradient-via-stops);` |
| `border-via:gray-200` | `--T-border-gradient-via:var(--color-gray-200);--T-border-gradient-via-stops:var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-via) var(--T-border-gradient-via-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position);--T-border-gradient-stops:var(--T-border-gradient-via-stops);` |
| `border-via:gray-300` | `--T-border-gradient-via:var(--color-gray-300);--T-border-gradient-via-stops:var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-via) var(--T-border-gradient-via-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position);--T-border-gradient-stops:var(--T-border-gradient-via-stops);` |
| `border-via:gray-400` | `--T-border-gradient-via:var(--color-gray-400);--T-border-gradient-via-stops:var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-via) var(--T-border-gradient-via-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position);--T-border-gradient-stops:var(--T-border-gradient-via-stops);` |
| `border-via:gray-500` | `--T-border-gradient-via:var(--color-gray-500);--T-border-gradient-via-stops:var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-via) var(--T-border-gradient-via-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position);--T-border-gradient-stops:var(--T-border-gradient-via-stops);` |
| … | Storybook 展示剩余 373 条生成示例 |

### border-to

| 名称 | 结果 |
|---|---|
| `border-to:gray-100` | `--T-border-gradient-to:var(--color-gray-100);--T-border-gradient-stops:var(--T-border-gradient-via-stops, var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position));` |
| `border-to:gray-150` | `--T-border-gradient-to:var(--color-gray-150);--T-border-gradient-stops:var(--T-border-gradient-via-stops, var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position));` |
| `border-to:gray-200` | `--T-border-gradient-to:var(--color-gray-200);--T-border-gradient-stops:var(--T-border-gradient-via-stops, var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position));` |
| `border-to:gray-300` | `--T-border-gradient-to:var(--color-gray-300);--T-border-gradient-stops:var(--T-border-gradient-via-stops, var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position));` |
| `border-to:gray-400` | `--T-border-gradient-to:var(--color-gray-400);--T-border-gradient-stops:var(--T-border-gradient-via-stops, var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position));` |
| `border-to:gray-500` | `--T-border-gradient-to:var(--color-gray-500);--T-border-gradient-stops:var(--T-border-gradient-via-stops, var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab), var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position));` |
| … | Storybook 展示剩余 373 条生成示例 |


## borders

### border

| 名称 | 结果 |
|---|---|
| `border` | `border-width:1px;border-style:var(--T-border-style, solid);` |
| `border-x` | `border-inline-width:1px;border-inline-style:var(--T-border-style, solid);` |
| `border-y` | `border-block-width:1px;border-block-style:var(--T-border-style, solid);` |
| `border-t` | `border-top-width:1px;border-top-style:var(--T-border-style, solid);` |
| `border-r` | `border-right-width:1px;border-right-style:var(--T-border-style, solid);` |
| `border-b` | `border-bottom-width:1px;border-bottom-style:var(--T-border-style, solid);` |
| … | Storybook 展示剩余 5 条生成示例 |

### border-width

| 名称 | 结果 |
|---|---|
| `border-width:px` | `border-width:1px;border-style:var(--T-border-style, solid);` |
| `border-width:0` | `border-width:0px;border-style:var(--T-border-style, solid);` |
| `border-width:1` | `border-width:1px;border-style:var(--T-border-style, solid);` |
| `border-width:2` | `border-width:2px;border-style:var(--T-border-style, solid);` |
| `border-width:3` | `border-width:3px;border-style:var(--T-border-style, solid);` |
| `border-width:4` | `border-width:4px;border-style:var(--T-border-style, solid);` |
| … | Storybook 展示剩余 115 条生成示例 |

### border-style

| 名称 | 结果 |
|---|---|
| `border-style:solid` | `--T-border-style:solid;border-style:solid;` |
| `border-style:dashed` | `--T-border-style:dashed;border-style:dashed;` |
| `border-style:dotted` | `--T-border-style:dotted;border-style:dotted;` |
| `border-style:double` | `--T-border-style:double;border-style:double;` |
| `border-style:groove` | `--T-border-style:groove;border-style:groove;` |
| `border-style:ridge` | `--T-border-style:ridge;border-style:ridge;` |
| … | Storybook 展示剩余 159 条生成示例 |

### border-color

| 名称 | 结果 |
|---|---|
| `border-color:gray-100` | `border-color:var(--color-gray-100);` |
| `border-color:gray-150` | `border-color:var(--color-gray-150);` |
| `border-color:gray-200` | `border-color:var(--color-gray-200);` |
| `border-color:gray-300` | `border-color:var(--color-gray-300);` |
| `border-color:gray-400` | `border-color:var(--color-gray-400);` |
| `border-color:gray-500` | `border-color:var(--color-gray-500);` |
| … | Storybook 展示剩余 4130 条生成示例 |

### border-shape

| 名称 | 结果 |
|---|---|
| `border-shape:none` | `border-shape:none;` |
| `border-shape:inherit` | `border-shape:inherit;` |
| `border-shape:initial` | `border-shape:initial;` |
| `border-shape:revert` | `border-shape:revert;` |
| `border-shape:revert-layer` | `border-shape:revert-layer;` |
| `border-shape:unset` | `border-shape:unset;` |
| … | Storybook 展示剩余 3 条生成示例 |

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
| … | Storybook 展示剩余 3 条生成示例 |

### border-radius

| 名称 | 结果 |
|---|---|
| `rounded:none` | `border-radius:0px;` |
| `rounded:full` | `border-radius:calc(infinity * 1px);` |
| `rounded:1x` | `border-radius:var(--radius-1x);` |
| `rounded:2x` | `border-radius:var(--radius-2x);` |
| `rounded:3x` | `border-radius:var(--radius-3x);` |
| `rounded:4x` | `border-radius:var(--radius-4x);` |
| … | Storybook 展示剩余 226 条生成示例 |

### corner

| 名称 | 结果 |
|---|---|
| `corner:none` | `corner:0px;` |
| `corner:full` | `corner:calc(infinity * 1px);` |
| `corner:1x` | `corner:var(--radius-1x);` |
| `corner:2x` | `corner:var(--radius-2x);` |
| `corner:3x` | `corner:var(--radius-3x);` |
| `corner:4x` | `corner:var(--radius-4x);` |
| … | Storybook 展示剩余 385 条生成示例 |

### corner-shape

| 名称 | 结果 |
|---|---|
| `corner-shape:round` | `corner-shape:round;` |
| `corner-shape:scoop` | `corner-shape:scoop;` |
| `corner-shape:bevel` | `corner-shape:bevel;` |
| `corner-shape:notch` | `corner-shape:notch;` |
| `corner-shape:square` | `corner-shape:square;` |
| `corner-shape:squircle` | `corner-shape:squircle;` |
| … | Storybook 展示剩余 232 条生成示例 |


## outlines

### outline

| 名称 | 结果 |
|---|---|
| `outline` | `outline-width:1px;outline-style:var(--T-outline-style, solid);` |

### outline-width

| 名称 | 结果 |
|---|---|
| `outline-width:px` | `outline-width:1px;outline-style:var(--T-outline-style, solid);` |
| `outline-width:0` | `outline-width:0px;outline-style:var(--T-outline-style, solid);` |
| `outline-width:1` | `outline-width:1px;outline-style:var(--T-outline-style, solid);` |
| `outline-width:2` | `outline-width:2px;outline-style:var(--T-outline-style, solid);` |
| `outline-width:3` | `outline-width:3px;outline-style:var(--T-outline-style, solid);` |
| `outline-width:4` | `outline-width:4px;outline-style:var(--T-outline-style, solid);` |
| … | Storybook 展示剩余 5 条生成示例 |

### outline-style

| 名称 | 结果 |
|---|---|
| `outline-style:auto` | `--T-outline-style:auto;outline-style:auto;` |
| `outline-style:none` | `--T-outline-style:none;outline-style:none;` |
| `outline-style:dotted` | `--T-outline-style:dotted;outline-style:dotted;` |
| `outline-style:dashed` | `--T-outline-style:dashed;outline-style:dashed;` |
| `outline-style:solid` | `--T-outline-style:solid;outline-style:solid;` |
| `outline-style:double` | `--T-outline-style:double;outline-style:double;` |
| … | Storybook 展示剩余 9 条生成示例 |

### outline-color

| 名称 | 结果 |
|---|---|
| `outline-color:gray-100` | `outline-color:var(--color-gray-100);` |
| `outline-color:gray-150` | `outline-color:var(--color-gray-150);` |
| `outline-color:gray-200` | `outline-color:var(--color-gray-200);` |
| `outline-color:gray-300` | `outline-color:var(--color-gray-300);` |
| `outline-color:gray-400` | `outline-color:var(--color-gray-400);` |
| `outline-color:gray-500` | `outline-color:var(--color-gray-500);` |
| … | Storybook 展示剩余 370 条生成示例 |

### outline-offset

| 名称 | 结果 |
|---|---|
| `outline-offset:px` | `outline-offset:1px;` |
| `outline-offset:0` | `outline-offset:0px;` |
| `outline-offset:1` | `outline-offset:1px;` |
| `outline-offset:2` | `outline-offset:2px;` |
| `outline-offset:3` | `outline-offset:3px;` |
| `outline-offset:4` | `outline-offset:4px;` |
| … | Storybook 展示剩余 5 条生成示例 |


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
| … | Storybook 展示剩余 16 条生成示例 |

### divide-style

| 名称 | 结果 |
|---|---|
| `divide-style:solid` | `border-style:solid;` |
| `divide-style:dashed` | `border-style:dashed;` |
| `divide-style:dotted` | `border-style:dotted;` |
| `divide-style:double` | `border-style:double;` |
| `divide-style:groove` | `border-style:groove;` |
| `divide-style:ridge` | `border-style:ridge;` |
| … | Storybook 展示剩余 9 条生成示例 |

### divide-color

| 名称 | 结果 |
|---|---|
| `divide-color:gray-100` | `border-color:var(--color-gray-100);` |
| `divide-color:gray-150` | `border-color:var(--color-gray-150);` |
| `divide-color:gray-200` | `border-color:var(--color-gray-200);` |
| `divide-color:gray-300` | `border-color:var(--color-gray-300);` |
| `divide-color:gray-400` | `border-color:var(--color-gray-400);` |
| `divide-color:gray-500` | `border-color:var(--color-gray-500);` |
| … | Storybook 展示剩余 370 条生成示例 |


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
| … | Storybook 展示剩余 370 条生成示例 |

### box-shadow

| 名称 | 结果 |
|---|---|
| `box-shadow:none` | `--T-shadow:var(--shadow-none);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `box-shadow:1x` | `--T-shadow:var(--shadow-1x);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `box-shadow:2x` | `--T-shadow:var(--shadow-2x);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `box-shadow:3x` | `--T-shadow:var(--shadow-3x);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `box-shadow:4x` | `--T-shadow:var(--shadow-4x);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| `box-shadow:5x` | `--T-shadow:var(--shadow-5x);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);` |
| … | Storybook 展示剩余 1 条生成示例 |

### box-shadow-color

| 名称 | 结果 |
|---|---|
| `box-shadow-color:gray-100` | `box-shadow-color:var(--color-gray-100);` |
| `box-shadow-color:gray-150` | `box-shadow-color:var(--color-gray-150);` |
| `box-shadow-color:gray-200` | `box-shadow-color:var(--color-gray-200);` |
| `box-shadow-color:gray-300` | `box-shadow-color:var(--color-gray-300);` |
| `box-shadow-color:gray-400` | `box-shadow-color:var(--color-gray-400);` |
| `box-shadow-color:gray-500` | `box-shadow-color:var(--color-gray-500);` |
| … | Storybook 展示剩余 372 条生成示例 |

### box-shadow-offset

| 名称 | 结果 |
|---|---|
| `box-shadow-offset:none` | `box-shadow-offset:none;` |
| `box-shadow-offset:0` | `box-shadow-offset:0px;` |
| `box-shadow-offset:1` | `box-shadow-offset:1px;` |
| `box-shadow-offset:2` | `box-shadow-offset:2px;` |
| `box-shadow-offset:-1` | `box-shadow-offset:-1px;` |
| `box-shadow-offset:[2px_4px]` | `box-shadow-offset:2px 4px;` |
| … | Storybook 展示剩余 7 条生成示例 |

### box-shadow-blur

| 名称 | 结果 |
|---|---|
| `box-shadow-blur:0` | `box-shadow-blur:0px;` |
| `box-shadow-blur:1` | `box-shadow-blur:1px;` |
| `box-shadow-blur:2` | `box-shadow-blur:2px;` |
| `box-shadow-blur:4` | `box-shadow-blur:4px;` |
| `box-shadow-blur:[4px,_8px]` | `box-shadow-blur:4px, 8px;` |
| `box-shadow-blur:$shadowBlur` | `box-shadow-blur:var(--shadowBlur);` |
| … | Storybook 展示剩余 5 条生成示例 |

### box-shadow-spread

| 名称 | 结果 |
|---|---|
| `box-shadow-spread:0` | `box-shadow-spread:0px;` |
| `box-shadow-spread:1` | `box-shadow-spread:1px;` |
| `box-shadow-spread:2` | `box-shadow-spread:2px;` |
| `box-shadow-spread:-1` | `box-shadow-spread:-1px;` |
| `box-shadow-spread:[2px,_-1px]` | `box-shadow-spread:2px, -1px;` |
| `box-shadow-spread:$shadowSpread` | `box-shadow-spread:var(--shadowSpread);` |
| … | Storybook 展示剩余 5 条生成示例 |

### box-shadow-position

| 名称 | 结果 |
|---|---|
| `box-shadow-position:outset` | `box-shadow-position:outset;` |
| `box-shadow-position:inset` | `box-shadow-position:inset;` |
| `box-shadow-position:inherit` | `box-shadow-position:inherit;` |
| `box-shadow-position:initial` | `box-shadow-position:initial;` |
| `box-shadow-position:revert` | `box-shadow-position:revert;` |
| `box-shadow-position:revert-layer` | `box-shadow-position:revert-layer;` |
| … | Storybook 展示剩余 3 条生成示例 |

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
| … | Storybook 展示剩余 370 条生成示例 |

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
| … | Storybook 展示剩余 5 条生成示例 |

### ring-color

| 名称 | 结果 |
|---|---|
| `ring-color:gray-100` | `--T-ring-color:var(--color-gray-100);` |
| `ring-color:gray-150` | `--T-ring-color:var(--color-gray-150);` |
| `ring-color:gray-200` | `--T-ring-color:var(--color-gray-200);` |
| `ring-color:gray-300` | `--T-ring-color:var(--color-gray-300);` |
| `ring-color:gray-400` | `--T-ring-color:var(--color-gray-400);` |
| `ring-color:gray-500` | `--T-ring-color:var(--color-gray-500);` |
| … | Storybook 展示剩余 370 条生成示例 |

### ring-offset

| 名称 | 结果 |
|---|---|
| `ring-offset:px` | `--T-ring-offset-width:1px;` |
| `ring-offset:0` | `--T-ring-offset-width:0px;` |
| `ring-offset:1` | `--T-ring-offset-width:1px;` |
| `ring-offset:2` | `--T-ring-offset-width:2px;` |
| `ring-offset:3` | `--T-ring-offset-width:3px;` |
| `ring-offset:4` | `--T-ring-offset-width:4px;` |
| … | Storybook 展示剩余 5 条生成示例 |

### ring-offset-color

| 名称 | 结果 |
|---|---|
| `ring-offset-color:gray-100` | `--T-ring-offset-color:var(--color-gray-100);` |
| `ring-offset-color:gray-150` | `--T-ring-offset-color:var(--color-gray-150);` |
| `ring-offset-color:gray-200` | `--T-ring-offset-color:var(--color-gray-200);` |
| `ring-offset-color:gray-300` | `--T-ring-offset-color:var(--color-gray-300);` |
| `ring-offset-color:gray-400` | `--T-ring-offset-color:var(--color-gray-400);` |
| `ring-offset-color:gray-500` | `--T-ring-offset-color:var(--color-gray-500);` |
| … | Storybook 展示剩余 370 条生成示例 |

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
| … | Storybook 展示剩余 5 条生成示例 |

### inset-ring-color

| 名称 | 结果 |
|---|---|
| `inset-ring-color:gray-100` | `--T-inset-ring-color:var(--color-gray-100);` |
| `inset-ring-color:gray-150` | `--T-inset-ring-color:var(--color-gray-150);` |
| `inset-ring-color:gray-200` | `--T-inset-ring-color:var(--color-gray-200);` |
| `inset-ring-color:gray-300` | `--T-inset-ring-color:var(--color-gray-300);` |
| `inset-ring-color:gray-400` | `--T-inset-ring-color:var(--color-gray-400);` |
| `inset-ring-color:gray-500` | `--T-inset-ring-color:var(--color-gray-500);` |
| … | Storybook 展示剩余 370 条生成示例 |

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
| … | Storybook 展示剩余 370 条生成示例 |


## framing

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
| … | Storybook 展示剩余 3 条生成示例 |

### image-orientation

| 名称 | 结果 |
|---|---|
| `image-orientation:from-image` | `image-orientation:from-image;` |
| `image-orientation:none` | `image-orientation:none;` |
| `image-orientation:inherit` | `image-orientation:inherit;` |
| `image-orientation:initial` | `image-orientation:initial;` |
| `image-orientation:revert` | `image-orientation:revert;` |
| `image-orientation:revert-layer` | `image-orientation:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |


## rendering

### will-change

| 名称 | 结果 |
|---|---|
| `will-change:auto` | `will-change:auto;` |
| `will-change:scroll` | `will-change:scroll-position;` |
| `will-change:contents` | `will-change:contents;` |
| `will-change:transform` | `will-change:transform;` |
| `will-change:inherit` | `will-change:inherit;` |
| `will-change:initial` | `will-change:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

### dynamic-range-limit

| 名称 | 结果 |
|---|---|
| `dynamic-range-limit:standard` | `dynamic-range-limit:standard;` |
| `dynamic-range-limit:no-limit` | `dynamic-range-limit:no-limit;` |
| `dynamic-range-limit:constrained` | `dynamic-range-limit:constrained;` |
| `dynamic-range-limit:inherit` | `dynamic-range-limit:inherit;` |
| `dynamic-range-limit:initial` | `dynamic-range-limit:initial;` |
| `dynamic-range-limit:revert` | `dynamic-range-limit:revert;` |
| … | Storybook 展示剩余 3 条生成示例 |

### text-rendering

| 名称 | 结果 |
|---|---|
| `text-rendering:auto` | `text-rendering:auto;` |
| `text-rendering:optimizeSpeed` | `text-rendering:optimizeSpeed;` |
| `text-rendering:speed` | `text-rendering:optimizeSpeed;` |
| `text-rendering:optimizeLegibility` | `text-rendering:optimizeLegibility;` |
| `text-rendering:legibility` | `text-rendering:optimizeLegibility;` |
| `text-rendering:geometricPrecision` | `text-rendering:geometricPrecision;` |
| … | Storybook 展示剩余 6 条生成示例 |

### image-rendering

| 名称 | 结果 |
|---|---|
| `image-rendering:auto` | `image-rendering:auto;` |
| `image-rendering:edge` | `image-rendering:crisp-edges;` |
| `image-rendering:crisp-edges` | `image-rendering:crisp-edges;` |
| `image-rendering:pixelated` | `image-rendering:pixelated;` |
| `image-rendering:smooth` | `image-rendering:smooth;` |
| `image-rendering:high-quality` | `image-rendering:high-quality;` |
| … | Storybook 展示剩余 5 条生成示例 |

### image-resolution

| 名称 | 结果 |
|---|---|
| `image-resolution:from-image` | `image-resolution:from-image;` |
| `image-resolution:1dppx` | `image-resolution:1dppx;` |
| `image-resolution:2dppx` | `image-resolution:2dppx;` |
| `image-resolution:96dpi` | `image-resolution:96dpi;` |
| `image-resolution:300dpi` | `image-resolution:300dpi;` |
| `image-resolution:inherit` | `image-resolution:inherit;` |
| … | Storybook 展示剩余 4 条生成示例 |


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
| … | Storybook 展示剩余 370 条生成示例 |

### fill-opacity

| 名称 | 结果 |
|---|---|
| `fill-opacity:0` | `fill-opacity:0%;` |
| `fill-opacity:5` | `fill-opacity:5%;` |
| `fill-opacity:10` | `fill-opacity:10%;` |
| `fill-opacity:20` | `fill-opacity:20%;` |
| `fill-opacity:25` | `fill-opacity:25%;` |
| `fill-opacity:30` | `fill-opacity:30%;` |
| … | Storybook 展示剩余 9 条生成示例 |

### fill-rule

| 名称 | 结果 |
|---|---|
| `fill-rule:nonzero` | `fill-rule:nonzero;` |
| `fill-rule:evenodd` | `fill-rule:evenodd;` |
| `fill-rule:inherit` | `fill-rule:inherit;` |
| `fill-rule:initial` | `fill-rule:initial;` |
| `fill-rule:revert` | `fill-rule:revert;` |
| `fill-rule:revert-layer` | `fill-rule:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### stroke-color

| 名称 | 结果 |
|---|---|
| `stroke-color:gray-100` | `stroke:var(--color-gray-100);` |
| `stroke-color:gray-150` | `stroke:var(--color-gray-150);` |
| `stroke-color:gray-200` | `stroke:var(--color-gray-200);` |
| `stroke-color:gray-300` | `stroke:var(--color-gray-300);` |
| `stroke-color:gray-400` | `stroke:var(--color-gray-400);` |
| `stroke-color:gray-500` | `stroke:var(--color-gray-500);` |
| … | Storybook 展示剩余 370 条生成示例 |

### stroke-width

| 名称 | 结果 |
|---|---|
| `stroke-width:1` | `stroke-width:1;` |
| `stroke-width:2` | `stroke-width:2;` |
| `stroke-width:3` | `stroke-width:3;` |
| `stroke-width:4` | `stroke-width:4;` |
| `stroke-width:5` | `stroke-width:5;` |
| `stroke-width:6` | `stroke-width:6;` |
| … | Storybook 展示剩余 3 条生成示例 |

### stroke-opacity

| 名称 | 结果 |
|---|---|
| `stroke-opacity:0` | `stroke-opacity:0%;` |
| `stroke-opacity:5` | `stroke-opacity:5%;` |
| `stroke-opacity:10` | `stroke-opacity:10%;` |
| `stroke-opacity:20` | `stroke-opacity:20%;` |
| `stroke-opacity:25` | `stroke-opacity:25%;` |
| `stroke-opacity:30` | `stroke-opacity:30%;` |
| … | Storybook 展示剩余 9 条生成示例 |

### stroke-dasharray

| 名称 | 结果 |
|---|---|
| `stroke-dasharray:1` | `stroke-dasharray:1;` |
| `stroke-dasharray:2` | `stroke-dasharray:2;` |
| `stroke-dasharray:3` | `stroke-dasharray:3;` |
| `stroke-dasharray:4` | `stroke-dasharray:4;` |
| `stroke-dasharray:5` | `stroke-dasharray:5;` |
| `stroke-dasharray:6` | `stroke-dasharray:6;` |
| … | Storybook 展示剩余 3 条生成示例 |

### stroke-dashoffset

| 名称 | 结果 |
|---|---|
| `stroke-dashoffset:1` | `stroke-dashoffset:1px;` |
| `stroke-dashoffset:2` | `stroke-dashoffset:2px;` |
| `stroke-dashoffset:3` | `stroke-dashoffset:3px;` |
| `stroke-dashoffset:4` | `stroke-dashoffset:4px;` |
| `stroke-dashoffset:5` | `stroke-dashoffset:5px;` |
| `stroke-dashoffset:6` | `stroke-dashoffset:6px;` |
| … | Storybook 展示剩余 3 条生成示例 |

### stroke-linecap

| 名称 | 结果 |
|---|---|
| `stroke-linecap:butt` | `stroke-linecap:butt;` |
| `stroke-linecap:round` | `stroke-linecap:round;` |
| `stroke-linecap:square` | `stroke-linecap:square;` |
| `stroke-linecap:inherit` | `stroke-linecap:inherit;` |
| `stroke-linecap:initial` | `stroke-linecap:initial;` |
| `stroke-linecap:revert` | `stroke-linecap:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### stroke-linejoin

| 名称 | 结果 |
|---|---|
| `stroke-linejoin:miter` | `stroke-linejoin:miter;` |
| `stroke-linejoin:round` | `stroke-linejoin:round;` |
| `stroke-linejoin:bevel` | `stroke-linejoin:bevel;` |
| `stroke-linejoin:arcs` | `stroke-linejoin:arcs;` |
| `stroke-linejoin:miter-clip` | `stroke-linejoin:miter-clip;` |
| `stroke-linejoin:inherit` | `stroke-linejoin:inherit;` |
| … | Storybook 展示剩余 4 条生成示例 |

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
| … | Storybook 展示剩余 1 条生成示例 |

### paint-order

| 名称 | 结果 |
|---|---|
| `paint-order:normal` | `paint-order:normal;` |
| `paint-order:fill` | `paint-order:fill;` |
| `paint-order:stroke` | `paint-order:stroke;` |
| `paint-order:markers` | `paint-order:markers;` |
| `paint-order:inherit` | `paint-order:inherit;` |
| `paint-order:initial` | `paint-order:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

### marker-start

| 名称 | 结果 |
|---|---|
| `svg-marker-start:none` | `marker-start:none;` |
| `svg-marker-start:inherit` | `marker-start:inherit;` |
| `svg-marker-start:initial` | `marker-start:initial;` |
| `svg-marker-start:revert` | `marker-start:revert;` |
| `svg-marker-start:revert-layer` | `marker-start:revert-layer;` |
| `svg-marker-start:unset` | `marker-start:unset;` |
| … | Storybook 展示剩余 2 条生成示例 |

### marker-mid

| 名称 | 结果 |
|---|---|
| `svg-marker-mid:none` | `marker-mid:none;` |
| `svg-marker-mid:inherit` | `marker-mid:inherit;` |
| `svg-marker-mid:initial` | `marker-mid:initial;` |
| `svg-marker-mid:revert` | `marker-mid:revert;` |
| `svg-marker-mid:revert-layer` | `marker-mid:revert-layer;` |
| `svg-marker-mid:unset` | `marker-mid:unset;` |
| … | Storybook 展示剩余 2 条生成示例 |

### marker-end

| 名称 | 结果 |
|---|---|
| `svg-marker-end:none` | `marker-end:none;` |
| `svg-marker-end:inherit` | `marker-end:inherit;` |
| `svg-marker-end:initial` | `marker-end:initial;` |
| `svg-marker-end:revert` | `marker-end:revert;` |
| `svg-marker-end:revert-layer` | `marker-end:revert-layer;` |
| `svg-marker-end:unset` | `marker-end:unset;` |
| … | Storybook 展示剩余 2 条生成示例 |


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
| … | Storybook 展示剩余 1 条生成示例 |

### brightness

| 名称 | 结果 |
|---|---|
| `brightness:0` | `--T-brightness:brightness(0%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `brightness:5` | `--T-brightness:brightness(5%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `brightness:10` | `--T-brightness:brightness(10%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `brightness:20` | `--T-brightness:brightness(20%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `brightness:25` | `--T-brightness:brightness(25%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `brightness:30` | `--T-brightness:brightness(30%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| … | Storybook 展示剩余 9 条生成示例 |

### contrast

| 名称 | 结果 |
|---|---|
| `contrast:0` | `--T-contrast:contrast(0%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `contrast:5` | `--T-contrast:contrast(5%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `contrast:10` | `--T-contrast:contrast(10%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `contrast:20` | `--T-contrast:contrast(20%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `contrast:25` | `--T-contrast:contrast(25%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `contrast:30` | `--T-contrast:contrast(30%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| … | Storybook 展示剩余 9 条生成示例 |

### grayscale

| 名称 | 结果 |
|---|---|
| `grayscale:0` | `--T-grayscale:grayscale(0%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `grayscale:5` | `--T-grayscale:grayscale(5%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `grayscale:10` | `--T-grayscale:grayscale(10%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `grayscale:20` | `--T-grayscale:grayscale(20%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `grayscale:25` | `--T-grayscale:grayscale(25%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `grayscale:30` | `--T-grayscale:grayscale(30%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| … | Storybook 展示剩余 9 条生成示例 |

### invert

| 名称 | 结果 |
|---|---|
| `invert:0` | `--T-invert:invert(0%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `invert:5` | `--T-invert:invert(5%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `invert:10` | `--T-invert:invert(10%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `invert:20` | `--T-invert:invert(20%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `invert:25` | `--T-invert:invert(25%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `invert:30` | `--T-invert:invert(30%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| … | Storybook 展示剩余 9 条生成示例 |

### saturate

| 名称 | 结果 |
|---|---|
| `saturate:0` | `--T-saturate:saturate(0%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `saturate:5` | `--T-saturate:saturate(5%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `saturate:10` | `--T-saturate:saturate(10%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `saturate:20` | `--T-saturate:saturate(20%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `saturate:25` | `--T-saturate:saturate(25%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `saturate:30` | `--T-saturate:saturate(30%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| … | Storybook 展示剩余 9 条生成示例 |

### sepia

| 名称 | 结果 |
|---|---|
| `sepia:0` | `--T-sepia:sepia(0%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `sepia:5` | `--T-sepia:sepia(5%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `sepia:10` | `--T-sepia:sepia(10%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `sepia:20` | `--T-sepia:sepia(20%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `sepia:25` | `--T-sepia:sepia(25%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| `sepia:30` | `--T-sepia:sepia(30%);filter:var(--T-blur,) var(--T-brightness,) var(--T-contrast,) var(--T-grayscale,) var(--T-hue-rotate,) var(--T-invert,) var(--T-saturate,) var(--T-sepia,) var(--T-drop-shadow,);` |
| … | Storybook 展示剩余 9 条生成示例 |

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
| … | Storybook 展示剩余 1 条生成示例 |

### backdrop-blur

| 名称 | 结果 |
|---|---|
| `backdrop-blur:none` | `--T-backdrop-blur:blur(0);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-blur:1x` | `--T-backdrop-blur:blur(var(--blur-1x));-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-blur:2x` | `--T-backdrop-blur:blur(var(--blur-2x));-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-blur:3x` | `--T-backdrop-blur:blur(var(--blur-3x));-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-blur:4x` | `--T-backdrop-blur:blur(var(--blur-4x));-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-blur:5x` | `--T-backdrop-blur:blur(var(--blur-5x));-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| … | Storybook 展示剩余 1 条生成示例 |

### backdrop-brightness

| 名称 | 结果 |
|---|---|
| `backdrop-brightness:0` | `--T-backdrop-brightness:brightness(0%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-brightness:5` | `--T-backdrop-brightness:brightness(5%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-brightness:10` | `--T-backdrop-brightness:brightness(10%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-brightness:20` | `--T-backdrop-brightness:brightness(20%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-brightness:25` | `--T-backdrop-brightness:brightness(25%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-brightness:30` | `--T-backdrop-brightness:brightness(30%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| … | Storybook 展示剩余 9 条生成示例 |

### backdrop-contrast

| 名称 | 结果 |
|---|---|
| `backdrop-contrast:0` | `--T-backdrop-contrast:contrast(0%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-contrast:5` | `--T-backdrop-contrast:contrast(5%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-contrast:10` | `--T-backdrop-contrast:contrast(10%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-contrast:20` | `--T-backdrop-contrast:contrast(20%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-contrast:25` | `--T-backdrop-contrast:contrast(25%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-contrast:30` | `--T-backdrop-contrast:contrast(30%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| … | Storybook 展示剩余 9 条生成示例 |

### backdrop-grayscale

| 名称 | 结果 |
|---|---|
| `backdrop-grayscale:0` | `--T-backdrop-grayscale:grayscale(0%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-grayscale:5` | `--T-backdrop-grayscale:grayscale(5%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-grayscale:10` | `--T-backdrop-grayscale:grayscale(10%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-grayscale:20` | `--T-backdrop-grayscale:grayscale(20%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-grayscale:25` | `--T-backdrop-grayscale:grayscale(25%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-grayscale:30` | `--T-backdrop-grayscale:grayscale(30%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| … | Storybook 展示剩余 9 条生成示例 |

### backdrop-invert

| 名称 | 结果 |
|---|---|
| `backdrop-invert:0` | `--T-backdrop-invert:invert(0%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-invert:5` | `--T-backdrop-invert:invert(5%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-invert:10` | `--T-backdrop-invert:invert(10%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-invert:20` | `--T-backdrop-invert:invert(20%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-invert:25` | `--T-backdrop-invert:invert(25%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-invert:30` | `--T-backdrop-invert:invert(30%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| … | Storybook 展示剩余 9 条生成示例 |

### backdrop-saturate

| 名称 | 结果 |
|---|---|
| `backdrop-saturate:0` | `--T-backdrop-saturate:saturate(0%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-saturate:5` | `--T-backdrop-saturate:saturate(5%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-saturate:10` | `--T-backdrop-saturate:saturate(10%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-saturate:20` | `--T-backdrop-saturate:saturate(20%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-saturate:25` | `--T-backdrop-saturate:saturate(25%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-saturate:30` | `--T-backdrop-saturate:saturate(30%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| … | Storybook 展示剩余 9 条生成示例 |

### backdrop-sepia

| 名称 | 结果 |
|---|---|
| `backdrop-sepia:0` | `--T-backdrop-sepia:sepia(0%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-sepia:5` | `--T-backdrop-sepia:sepia(5%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-sepia:10` | `--T-backdrop-sepia:sepia(10%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-sepia:20` | `--T-backdrop-sepia:sepia(20%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-sepia:25` | `--T-backdrop-sepia:sepia(25%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| `backdrop-sepia:30` | `--T-backdrop-sepia:sepia(30%);-webkit-backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);backdrop-filter:var(--T-backdrop-blur,) var(--T-backdrop-brightness,) var(--T-backdrop-contrast,) var(--T-backdrop-grayscale,) var(--T-backdrop-hue-rotate,) var(--T-backdrop-invert,) var(--T-backdrop-opacity,) var(--T-backdrop-saturate,) var(--T-backdrop-sepia,);` |
| … | Storybook 展示剩余 9 条生成示例 |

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
| … | Storybook 展示剩余 1 条生成示例 |

### color-interpolation-filters

| 名称 | 结果 |
|---|---|
| `color-interpolation-filters:auto` | `color-interpolation-filters:auto;` |
| `color-interpolation-filters:sRGB` | `color-interpolation-filters:sRGB;` |
| `color-interpolation-filters:linearRGB` | `color-interpolation-filters:linearRGB;` |
| `color-interpolation-filters:inherit` | `color-interpolation-filters:inherit;` |
| `color-interpolation-filters:initial` | `color-interpolation-filters:initial;` |
| `color-interpolation-filters:revert` | `color-interpolation-filters:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### flood-color

| 名称 | 结果 |
|---|---|
| `flood-color:gray-100` | `flood-color:var(--color-gray-100);` |
| `flood-color:gray-150` | `flood-color:var(--color-gray-150);` |
| `flood-color:gray-200` | `flood-color:var(--color-gray-200);` |
| `flood-color:gray-300` | `flood-color:var(--color-gray-300);` |
| `flood-color:gray-400` | `flood-color:var(--color-gray-400);` |
| `flood-color:gray-500` | `flood-color:var(--color-gray-500);` |
| … | Storybook 展示剩余 370 条生成示例 |

### flood-opacity

| 名称 | 结果 |
|---|---|
| `flood-opacity:0` | `flood-opacity:0%;` |
| `flood-opacity:5` | `flood-opacity:5%;` |
| `flood-opacity:10` | `flood-opacity:10%;` |
| `flood-opacity:20` | `flood-opacity:20%;` |
| `flood-opacity:25` | `flood-opacity:25%;` |
| `flood-opacity:30` | `flood-opacity:30%;` |
| … | Storybook 展示剩余 9 条生成示例 |

### lighting-color

| 名称 | 结果 |
|---|---|
| `lighting-color:gray-100` | `lighting-color:var(--color-gray-100);` |
| `lighting-color:gray-150` | `lighting-color:var(--color-gray-150);` |
| `lighting-color:gray-200` | `lighting-color:var(--color-gray-200);` |
| `lighting-color:gray-300` | `lighting-color:var(--color-gray-300);` |
| `lighting-color:gray-400` | `lighting-color:var(--color-gray-400);` |
| `lighting-color:gray-500` | `lighting-color:var(--color-gray-500);` |
| … | Storybook 展示剩余 370 条生成示例 |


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
| … | Storybook 展示剩余 9 条生成示例 |

### mix-blend-mode

| 名称 | 结果 |
|---|---|
| `mix-blend-mode:normal` | `mix-blend-mode:normal;` |
| `mix-blend-mode:multiply` | `mix-blend-mode:multiply;` |
| `mix-blend-mode:screen` | `mix-blend-mode:screen;` |
| `mix-blend-mode:overlay` | `mix-blend-mode:overlay;` |
| `mix-blend-mode:darken` | `mix-blend-mode:darken;` |
| `mix-blend-mode:lighten` | `mix-blend-mode:lighten;` |
| … | Storybook 展示剩余 12 条生成示例 |

### background-blend-mode

| 名称 | 结果 |
|---|---|
| `bg-blend-mode:normal` | `background-blend-mode:normal;` |
| `bg-blend-mode:multiply` | `background-blend-mode:multiply;` |
| `bg-blend-mode:screen` | `background-blend-mode:screen;` |
| `bg-blend-mode:overlay` | `background-blend-mode:overlay;` |
| `bg-blend-mode:darken` | `background-blend-mode:darken;` |
| `bg-blend-mode:lighten` | `background-blend-mode:lighten;` |
| … | Storybook 展示剩余 10 条生成示例 |

### isolation

| 名称 | 结果 |
|---|---|
| `isolation:auto` | `isolation:auto;` |
| `isolation:isolate` | `isolation:isolate;` |
| `isolation:inherit` | `isolation:inherit;` |
| `isolation:initial` | `isolation:initial;` |
| `isolation:revert` | `isolation:revert;` |
| `isolation:revert-layer` | `isolation:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |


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
| … | Storybook 展示剩余 8 条生成示例 |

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
| … | Storybook 展示剩余 6 条生成示例 |

### mask-clip

| 名称 | 结果 |
|---|---|
| `mask-clip:border-box` | `mask-clip:border-box;` |
| `mask-clip:padding-box` | `mask-clip:padding-box;` |
| `mask-clip:content-box` | `mask-clip:content-box;` |
| `mask-clip:fill-box` | `mask-clip:fill-box;` |
| `mask-clip:stroke-box` | `mask-clip:stroke-box;` |
| `mask-clip:view-box` | `mask-clip:view-box;` |
| … | Storybook 展示剩余 8 条生成示例 |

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
| … | Storybook 展示剩余 3 条生成示例 |

### mask-border-mode

| 名称 | 结果 |
|---|---|
| `mask-border-mode:luminance` | `mask-border-mode:luminance;` |
| `mask-border-mode:alpha` | `mask-border-mode:alpha;` |
| `mask-border-mode:inherit` | `mask-border-mode:inherit;` |
| `mask-border-mode:initial` | `mask-border-mode:initial;` |
| `mask-border-mode:revert` | `mask-border-mode:revert;` |
| `mask-border-mode:revert-layer` | `mask-border-mode:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### mask-linear

| 名称 | 结果 |
|---|---|
| `mask-linear` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:linear-gradient(var(--T-mask-linear-stops, var(--T-mask-linear-position)));--T-mask-linear-position:;` |
| `mask-linear:0` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:linear-gradient(var(--T-mask-linear-stops, var(--T-mask-linear-position)));--T-mask-linear-position:calc(1deg * 0);` |
| `mask-linear:45` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:linear-gradient(var(--T-mask-linear-stops, var(--T-mask-linear-position)));--T-mask-linear-position:calc(1deg * 45);` |
| `mask-linear:90` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:linear-gradient(var(--T-mask-linear-stops, var(--T-mask-linear-position)));--T-mask-linear-position:calc(1deg * 90);` |
| `mask-linear:180` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:linear-gradient(var(--T-mask-linear-stops, var(--T-mask-linear-position)));--T-mask-linear-position:calc(1deg * 180);` |
| `mask-linear:[0.5turn]` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:linear-gradient(var(--T-mask-linear-stops, var(--T-mask-linear-position)));--T-mask-linear-position:0.5turn;` |
| … | Storybook 展示剩余 12 条生成示例 |

### mask-radial

| 名称 | 结果 |
|---|---|
| `mask-radial` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-radial:radial-gradient(var(--T-mask-radial-stops, var(--T-mask-radial-size)));--T-mask-radial-size:;` |
| `mask-radial:circle` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-radial:radial-gradient(var(--T-mask-radial-stops, var(--T-mask-radial-size)));--T-mask-radial-shape:circle;` |
| `mask-radial:ellipse` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-radial:radial-gradient(var(--T-mask-radial-stops, var(--T-mask-radial-size)));--T-mask-radial-shape:ellipse;` |
| `mask-radial:closest-side` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-radial:radial-gradient(var(--T-mask-radial-stops, var(--T-mask-radial-size)));--T-mask-radial-size:closest-side;` |
| `mask-radial:farthest-corner` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-radial:radial-gradient(var(--T-mask-radial-stops, var(--T-mask-radial-size)));--T-mask-radial-size:farthest-corner;` |
| `mask-radial-at:top` | `--T-mask-radial-position:top;` |
| … | Storybook 展示剩余 20 条生成示例 |

### mask-conic

| 名称 | 结果 |
|---|---|
| `mask-conic` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-conic:conic-gradient(var(--T-mask-conic-stops, var(--T-mask-conic-position)));--T-mask-conic-position:;` |
| `mask-conic:0` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-conic:conic-gradient(var(--T-mask-conic-stops, var(--T-mask-conic-position)));--T-mask-conic-position:calc(1deg * 0);` |
| `mask-conic:45` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-conic:conic-gradient(var(--T-mask-conic-stops, var(--T-mask-conic-position)));--T-mask-conic-position:calc(1deg * 45);` |
| `mask-conic:90` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-conic:conic-gradient(var(--T-mask-conic-stops, var(--T-mask-conic-position)));--T-mask-conic-position:calc(1deg * 90);` |
| `mask-conic:180` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-conic:conic-gradient(var(--T-mask-conic-stops, var(--T-mask-conic-position)));--T-mask-conic-position:calc(1deg * 180);` |
| `mask-conic-at:top` | `--T-mask-conic-at:top;` |
| … | Storybook 展示剩余 20 条生成示例 |

### mask-edges

| 名称 | 结果 |
|---|---|
| `mask-t-from:black` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-top:linear-gradient(to top, var(--T-mask-top-from-color) var(--T-mask-top-from-position), var(--T-mask-top-to-color) var(--T-mask-top-to-position));--T-mask-top-from-color:black;` |
| `mask-t-from:transparent` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-top:linear-gradient(to top, var(--T-mask-top-from-color) var(--T-mask-top-from-position), var(--T-mask-top-to-color) var(--T-mask-top-to-position));--T-mask-top-from-color:transparent;` |
| `mask-t-to:black` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-top:linear-gradient(to top, var(--T-mask-top-from-color) var(--T-mask-top-from-position), var(--T-mask-top-to-color) var(--T-mask-top-to-position));--T-mask-top-to-color:black;` |
| `mask-t-to:transparent` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-top:linear-gradient(to top, var(--T-mask-top-from-color) var(--T-mask-top-from-position), var(--T-mask-top-to-color) var(--T-mask-top-to-position));--T-mask-top-to-color:transparent;` |
| `mask-b-from:black` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-bottom:linear-gradient(to bottom, var(--T-mask-bottom-from-color) var(--T-mask-bottom-from-position), var(--T-mask-bottom-to-color) var(--T-mask-bottom-to-position));--T-mask-bottom-from-color:black;` |
| `mask-b-from:transparent` | `mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-bottom:linear-gradient(to bottom, var(--T-mask-bottom-from-color) var(--T-mask-bottom-from-position), var(--T-mask-bottom-to-color) var(--T-mask-bottom-to-position));--T-mask-bottom-from-color:transparent;` |
| … | Storybook 展示剩余 18 条生成示例 |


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
| … | Storybook 展示剩余 8 条生成示例 |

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
| … | Storybook 展示剩余 6 条生成示例 |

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
| … | Storybook 展示剩余 8 条生成示例 |

### backface-visibility

| 名称 | 结果 |
|---|---|
| `backface-vis:visible` | `backface-visibility:visible;` |
| `backface-vis:hidden` | `backface-visibility:hidden;` |
| `backface-vis:inherit` | `backface-visibility:inherit;` |
| `backface-vis:initial` | `backface-visibility:initial;` |
| `backface-vis:revert` | `backface-visibility:revert;` |
| `backface-vis:revert-layer` | `backface-visibility:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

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
| … | Storybook 展示剩余 5 条生成示例 |

### transition-duration

| 名称 | 结果 |
|---|---|
| `transition-duration:75` | `transition-duration:75ms;` |
| `transition-duration:100` | `transition-duration:100ms;` |
| `transition-duration:150` | `transition-duration:150ms;` |
| `transition-duration:200` | `transition-duration:200ms;` |
| `transition-duration:300` | `transition-duration:300ms;` |
| `transition-duration:500` | `transition-duration:500ms;` |
| … | Storybook 展示剩余 2 条生成示例 |

### transition-timing-function

| 名称 | 结果 |
|---|---|
| `transition-timing:linear` | `transition-timing-function:linear;` |
| `transition-timing:ease` | `transition-timing-function:ease;` |
| `transition-timing:ease-in` | `transition-timing-function:var(--timing-ease-in);` |
| `transition-timing:ease-out` | `transition-timing-function:var(--timing-ease-out);` |
| `transition-timing:ease-in-out` | `transition-timing-function:var(--timing-ease-in-out);` |
| `transition-timing:step-start` | `transition-timing-function:step-start;` |
| … | Storybook 展示剩余 1 条生成示例 |

### transition-delay

| 名称 | 结果 |
|---|---|
| `transition-delay:75` | `transition-delay:75ms;` |
| `transition-delay:100` | `transition-delay:100ms;` |
| `transition-delay:150` | `transition-delay:150ms;` |
| `transition-delay:200` | `transition-delay:200ms;` |
| `transition-delay:300` | `transition-delay:300ms;` |
| `transition-delay:500` | `transition-delay:500ms;` |
| … | Storybook 展示剩余 2 条生成示例 |

### transition-behavior

| 名称 | 结果 |
|---|---|
| `transition-behavior:normal` | `transition-behavior:normal;` |
| `transition-behavior:discrete` | `transition-behavior:allow-discrete;` |
| `transition-behavior:inherit` | `transition-behavior:inherit;` |
| `transition-behavior:initial` | `transition-behavior:initial;` |
| `transition-behavior:revert` | `transition-behavior:revert;` |
| `transition-behavior:revert-layer` | `transition-behavior:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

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
| … | Storybook 展示剩余 3 条生成示例 |

### view-transition-scope

| 名称 | 结果 |
|---|---|
| `view-transition-scope:none` | `view-transition-scope:none;` |
| `view-transition-scope:all` | `view-transition-scope:all;` |
| `view-transition-scope:inherit` | `view-transition-scope:inherit;` |
| `view-transition-scope:initial` | `view-transition-scope:initial;` |
| `view-transition-scope:revert` | `view-transition-scope:revert;` |
| `view-transition-scope:revert-layer` | `view-transition-scope:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |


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
| … | Storybook 展示剩余 98 条生成示例 |

### keyframes

| 名称 | 结果 |
|---|---|
| `keyframes:pulse` | `opacity:.5}` |
| `keyframes:bounce` | `transform:translateY(0);animation-timing-function:cubic-bezier(0,0,0.2,1)}` |
| `keyframes:spin` | `transform:rotate(360deg)}` |
| `keyframes:ping` | `transform:scale(2);opacity:0}` |
| `keyframes:bounce-alt` | `transform:translate3d(0,-4px,0)}` |
| `keyframes:flash` | `opacity:0}` |
| … | Storybook 展示剩余 97 条生成示例 |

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
| … | Storybook 展示剩余 1 条生成示例 |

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
| … | Storybook 展示剩余 2 条生成示例 |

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


## interactivity

### cursor

| 名称 | 结果 |
|---|---|
| `cursor:auto` | `cursor:auto;` |
| `cursor:default` | `cursor:default;` |
| `cursor:none` | `cursor:none;` |
| `cursor:context-menu` | `cursor:context-menu;` |
| `cursor:help` | `cursor:help;` |
| `cursor:pointer` | `cursor:pointer;` |
| … | Storybook 展示剩余 35 条生成示例 |

### pointer-events

| 名称 | 结果 |
|---|---|
| `pointer-events:auto` | `pointer-events:auto;` |
| `pointer-events:none` | `pointer-events:none;` |
| `pointer-events:visiblePainted` | `pointer-events:visiblePainted;` |
| `pointer-events:visibleFill` | `pointer-events:visibleFill;` |
| `pointer-events:visibleStroke` | `pointer-events:visibleStroke;` |
| `pointer-events:visible` | `pointer-events:visible;` |
| … | Storybook 展示剩余 10 条生成示例 |

### user-select

| 名称 | 结果 |
|---|---|
| `user-select:auto` | `user-select:auto;` |
| `user-select:text` | `user-select:text;` |
| `user-select:none` | `user-select:none;` |
| `user-select:contain` | `user-select:contain;` |
| `user-select:all` | `user-select:all;` |
| `user-select:inherit` | `user-select:inherit;` |
| … | Storybook 展示剩余 4 条生成示例 |

### user-drag

| 名称 | 结果 |
|---|---|
| `user-drag:auto` | `user-drag:auto;` |
| `user-drag:element` | `user-drag:element;` |
| `user-drag:none` | `user-drag:none;` |
| `user-drag:inherit` | `user-drag:inherit;` |
| `user-drag:initial` | `user-drag:initial;` |
| `user-drag:revert` | `user-drag:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### touch-action

| 名称 | 结果 |
|---|---|
| `touch-action:auto` | `touch-action:auto;` |
| `touch-action:none` | `touch-action:none;` |
| `touch-action:pan-x` | `touch-action:pan-x;` |
| `touch-action:pan-y` | `touch-action:pan-y;` |
| `touch-action:pan-left` | `touch-action:pan-left;` |
| `touch-action:pan-right` | `touch-action:pan-right;` |
| … | Storybook 展示剩余 9 条生成示例 |

### resize

| 名称 | 结果 |
|---|---|
| `resize:none` | `resize:none;` |
| `resize:both` | `resize:both;` |
| `resize:horizontal` | `resize:horizontal;` |
| `resize:vertical` | `resize:vertical;` |
| `resize:block` | `resize:block;` |
| `resize:inline` | `resize:inline;` |
| … | Storybook 展示剩余 7 条生成示例 |

### interactivity

| 名称 | 结果 |
|---|---|
| `interactivity:auto` | `interactivity:auto;` |
| `interactivity:inert` | `interactivity:inert;` |
| `interactivity:inherit` | `interactivity:inherit;` |
| `interactivity:initial` | `interactivity:initial;` |
| `interactivity:revert` | `interactivity:revert;` |
| `interactivity:revert-layer` | `interactivity:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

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
| … | Storybook 展示剩余 1 条生成示例 |


## adjustments

### appearance

| 名称 | 结果 |
|---|---|
| `appearance:none` | `appearance:none;` |
| `appearance:auto` | `appearance:auto;` |
| `appearance:base` | `appearance:base;` |
| `appearance:base-select` | `appearance:base-select;` |
| `appearance:textfield` | `appearance:textfield;` |
| `appearance:menulist-button` | `appearance:menulist-button;` |
| … | Storybook 展示剩余 17 条生成示例 |

### field-sizing

| 名称 | 结果 |
|---|---|
| `field-sizing:fixed` | `field-sizing:fixed;` |
| `field-sizing:content` | `field-sizing:content;` |
| `field-sizing:inherit` | `field-sizing:inherit;` |
| `field-sizing:initial` | `field-sizing:initial;` |
| `field-sizing:revert` | `field-sizing:revert;` |
| `field-sizing:revert-layer` | `field-sizing:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### accent-color

| 名称 | 结果 |
|---|---|
| `accent-color:gray-100` | `accent-color:var(--color-gray-100);` |
| `accent-color:gray-150` | `accent-color:var(--color-gray-150);` |
| `accent-color:gray-200` | `accent-color:var(--color-gray-200);` |
| `accent-color:gray-300` | `accent-color:var(--color-gray-300);` |
| `accent-color:gray-400` | `accent-color:var(--color-gray-400);` |
| `accent-color:gray-500` | `accent-color:var(--color-gray-500);` |
| … | Storybook 展示剩余 370 条生成示例 |

### caret-color

| 名称 | 结果 |
|---|---|
| `caret-color:gray-100` | `caret-color:var(--color-gray-100);` |
| `caret-color:gray-150` | `caret-color:var(--color-gray-150);` |
| `caret-color:gray-200` | `caret-color:var(--color-gray-200);` |
| `caret-color:gray-300` | `caret-color:var(--color-gray-300);` |
| `caret-color:gray-400` | `caret-color:var(--color-gray-400);` |
| `caret-color:gray-500` | `caret-color:var(--color-gray-500);` |
| … | Storybook 展示剩余 370 条生成示例 |

### caret-shape

| 名称 | 结果 |
|---|---|
| `caret-shape:auto` | `caret-shape:auto;` |
| `caret-shape:bar` | `caret-shape:bar;` |
| `caret-shape:block` | `caret-shape:block;` |
| `caret-shape:underscore` | `caret-shape:underscore;` |
| `caret-shape:inherit` | `caret-shape:inherit;` |
| `caret-shape:initial` | `caret-shape:initial;` |
| … | Storybook 展示剩余 3 条生成示例 |

### caret-animation

| 名称 | 结果 |
|---|---|
| `caret-animation:auto` | `caret-animation:auto;` |
| `caret-animation:manual` | `caret-animation:manual;` |
| `caret-animation:inherit` | `caret-animation:inherit;` |
| `caret-animation:initial` | `caret-animation:initial;` |
| `caret-animation:revert` | `caret-animation:revert;` |
| `caret-animation:revert-layer` | `caret-animation:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |

### color-scheme

| 名称 | 结果 |
|---|---|
| `color-scheme:normal` | `color-scheme:normal;` |
| `color-scheme:dark` | `color-scheme:dark;` |
| `color-scheme:light` | `color-scheme:light;` |
| `color-scheme:light-dark` | `color-scheme:light dark;` |
| `color-scheme:dark-light` | `color-scheme:dark light;` |
| `color-scheme:only-dark` | `color-scheme:only dark;` |
| … | Storybook 展示剩余 6 条生成示例 |

### forced-color-adjust

| 名称 | 结果 |
|---|---|
| `forced-color-adjust:auto` | `forced-color-adjust:auto;` |
| `forced-color-adjust:none` | `forced-color-adjust:none;` |
| `forced-color-adjust:preserve-parent-color` | `forced-color-adjust:preserve-parent-color;` |
| `forced-color-adjust:inherit` | `forced-color-adjust:inherit;` |
| `forced-color-adjust:initial` | `forced-color-adjust:initial;` |
| `forced-color-adjust:revert` | `forced-color-adjust:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### print-color-adjust

| 名称 | 结果 |
|---|---|
| `print-color-adjust:economy` | `print-color-adjust:economy;` |
| `print-color-adjust:exact` | `print-color-adjust:exact;` |
| `print-color-adjust:inherit` | `print-color-adjust:inherit;` |
| `print-color-adjust:initial` | `print-color-adjust:initial;` |
| `print-color-adjust:revert` | `print-color-adjust:revert;` |
| `print-color-adjust:revert-layer` | `print-color-adjust:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |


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
| … | Storybook 展示剩余 6 条生成示例 |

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
| … | Storybook 展示剩余 1 条生成示例 |

### spatial-navigation-action

| 名称 | 结果 |
|---|---|
| `spatial-navigation-action:auto` | `spatial-navigation-action:auto;` |
| `spatial-navigation-action:focus` | `spatial-navigation-action:focus;` |
| `spatial-navigation-action:scroll` | `spatial-navigation-action:scroll;` |
| `spatial-navigation-action:inherit` | `spatial-navigation-action:inherit;` |
| `spatial-navigation-action:initial` | `spatial-navigation-action:initial;` |
| `spatial-navigation-action:revert` | `spatial-navigation-action:revert;` |
| … | Storybook 展示剩余 2 条生成示例 |

### spatial-navigation-function

| 名称 | 结果 |
|---|---|
| `spatial-navigation-function:normal` | `spatial-navigation-function:normal;` |
| `spatial-navigation-function:grid` | `spatial-navigation-function:grid;` |
| `spatial-navigation-function:inherit` | `spatial-navigation-function:inherit;` |
| `spatial-navigation-function:initial` | `spatial-navigation-function:initial;` |
| `spatial-navigation-function:revert` | `spatial-navigation-function:revert;` |
| `spatial-navigation-function:revert-layer` | `spatial-navigation-function:revert-layer;` |
| … | Storybook 展示剩余 1 条生成示例 |
