# Axis Alias Discussion

状态:discussion draft / not finalized / not implementation spec

日期:2026-07-10

范围:这份文档记录 TeaCSS 方向缩写体系的重新讨论稿。它不是 spec,不要求立即改代码、测试、Storybook、skills 或 generated vocabulary。等方向最终定稿后,再从这里拆分成 `docs/specs/` 中可验证、可实现的行为合同。

## 目标

TeaCSS 的方向缩写应当让人和 LLM 都能稳定预测输出。当前讨论方向是:

- `x/y` 回到物理 / 坐标轴语义。
- logical axis 使用独立缩写 `a/c`。
- physical edge 和 logical edge 分别使用固定短码。
- property side / family side 可以使用 TeaCSS 方向码。
- value side 保持 CSS 原生关键字,不把 CSS value 里的 `inline` / `block` 改成 `a` / `c`。
- 当 CSS family 本身有稳定的 `row` / `column` 语义时,默认使用完整 `row` / `column`;`gap` / `rule` 也使用 `column` / `row`,不再用 `x/y` 映射 column/row。

## 全局方向码

| Code | Meaning |
| --- | --- |
| `x` | physical x axis |
| `y` | physical y axis |
| `t` | physical top edge |
| `r` | physical right edge |
| `b` | physical bottom edge |
| `l` | physical left edge |
| `a` | logical inline axis; along inline axis |
| `c` | logical block axis; cross logical axis |
| `s` | logical inline-start edge |
| `e` | logical inline-end edge |
| `u` | logical block-start edge |
| `n` | logical block-end edge |

`c` 表示 writing-mode 意义上的 logical block axis,不是 flexbox 的 cross axis。`a/c` 是 logical axis 方向码;如果某个 family 已经采用 logical axis shorthand,就使用 `a/c`,不再保留 parallel `inline` / `block` property-side alias。

## Property Side 与 Value Side

方向码进入 TeaCSS token 的 property side / family side:

```txt
overflow-a:auto
overflow-c:auto
p-a:4
p-c:4
a-size:full
c-size:full
```

CSS 原生 value side 保持原关键字:

```txt
scroll-timeline-axis:inline
scroll-timeline-axis:block
scroll-snap-type:inline-mandatory
scroll-snap-type:block-proximity
```

不把这些 value 改成:

```txt
scroll-timeline-axis:a
scroll-timeline-axis:c
scroll-snap-type:a-mandatory
scroll-snap-type:c-proximity
```

Property side 也不是机械替换所有 `inline` / `block` 字符串。凡是 CSS value side 或 CSS 专有 property term,默认不做方向码替换;只有 TeaCSS family 自己定义的方向段才使用 `x/y/a/c/t/r/b/l/s/e/u/n`。

也就是说,只有当 `inline` / `block` 是某个 TeaCSS family 的方向段时,才替换成 `a` / `c`。如果它是 CSS property 名自身的稳定术语,保留原名:

```txt
overflow-inline: -> overflow-a:
overflow-block: -> overflow-c:
inline-size: -> a-size:
block-size: -> c-size:

inline-sizing: stays inline-sizing:
block-step stays block-step (bare utility)
block-step-size: stays block-step-size:
block-step-insert: stays block-step-insert:
block-step-align: stays block-step-align:
block-step-round: stays block-step-round:
```

`block-step` 的 bare 形式是 shorthand API 决策，不是方向 alias。它输出
`block-step: 1lh`。完整 shorthand 使用 `block-step:[…]` 或
`block-step:$value`；需要单独控制时使用四个 `block-step-*:` longhand。

## Spacing

Padding / margin 使用完整方向码:

```txt
p:4 = padding
m:4 = margin

p-x:4 = padding-left + padding-right
p-y:4 = padding-top + padding-bottom
m-x:4 = margin-left + margin-right
m-y:4 = margin-top + margin-bottom

p-a:4 = padding-inline
p-c:4 = padding-block
m-a:4 = margin-inline
m-c:4 = margin-block

p-t:4 = padding-top
p-r:4 = padding-right
p-b:4 = padding-bottom
p-l:4 = padding-left
m-t:4 = margin-top
m-r:4 = margin-right
m-b:4 = margin-bottom
m-l:4 = margin-left

p-s:4 = padding-inline-start
p-e:4 = padding-inline-end
p-u:4 = padding-block-start
p-n:4 = padding-block-end
m-s:4 = margin-inline-start
m-e:4 = margin-inline-end
m-u:4 = margin-block-start
m-n:4 = margin-block-end
```

Child spacing 是 axis utility,不是 single-edge utility:

```txt
space-x:4 = physical x-axis child spacing
space-y:4 = physical y-axis child spacing
space-a:4 = logical inline-axis child spacing
space-c:4 = logical block-axis child spacing
```

不提供:

```txt
space-s:
space-e:
space-u:
space-n:
```

## Sizing

Physical sizing 继续使用现有 physical shorthand:

```txt
w:4 = width
h:4 = height
min-w:4 = min-width
max-w:4 = max-width
min-h:4 = min-height
max-h:4 = max-height
```

Logical sizing 把旧 `x-size` / `y-size` 改为 `a-size` / `c-size`:

```txt
a-size:4 = inline-size
c-size:4 = block-size
min-a-size:4 = min-inline-size
max-a-size:4 = max-inline-size
min-c-size:4 = min-block-size
max-c-size:4 = max-block-size
```

不新增 `x-size:` / `y-size:` 作为 `width` / `height` alias,因为 physical size 已经有 `w:` / `h:`。

Contain intrinsic size 跟随 sizing 方向:

```txt
contain-intrinsic-w: = contain-intrinsic-width
contain-intrinsic-h: = contain-intrinsic-height
contain-intrinsic-a-size: = contain-intrinsic-inline-size
contain-intrinsic-c-size: = contain-intrinsic-block-size
```

旧 logical axis spelling 迁移为:

```txt
contain-intrinsic-x-size: -> contain-intrinsic-a-size:
contain-intrinsic-y-size: -> contain-intrinsic-c-size:
```

## Inset

Inset 使用 compact `i` family 和完整方向码:

```txt
i:4 = inset

i-x:4 = left + right
i-y:4 = top + bottom
i-a:4 = inset-inline
i-c:4 = inset-block

i-t:4 = top
i-r:4 = right
i-b:4 = bottom
i-l:4 = left

i-s:4 = inset-inline-start
i-e:4 = inset-inline-end
i-u:4 = inset-block-start
i-n:4 = inset-block-end
```

注意 CSS 没有 `inset-left` / `inset-right` / `inset-top` / `inset-bottom` 属性。`i-t:` / `i-r:` / `i-b:` / `i-l:` 输出 positioned physical properties `top` / `right` / `bottom` / `left`。

## Scroll Spacing

Scroll margin / scroll padding 使用完整方向码:

```txt
scroll-m:4 = scroll-margin
scroll-m-x:4 = scroll-margin-left + scroll-margin-right
scroll-m-y:4 = scroll-margin-top + scroll-margin-bottom
scroll-m-a:4 = scroll-margin-inline
scroll-m-c:4 = scroll-margin-block
scroll-m-t:4 = scroll-margin-top
scroll-m-r:4 = scroll-margin-right
scroll-m-b:4 = scroll-margin-bottom
scroll-m-l:4 = scroll-margin-left
scroll-m-s:4 = scroll-margin-inline-start
scroll-m-e:4 = scroll-margin-inline-end
scroll-m-u:4 = scroll-margin-block-start
scroll-m-n:4 = scroll-margin-block-end
```

```txt
scroll-p:4 = scroll-padding
scroll-p-x:4 = scroll-padding-left + scroll-padding-right
scroll-p-y:4 = scroll-padding-top + scroll-padding-bottom
scroll-p-a:4 = scroll-padding-inline
scroll-p-c:4 = scroll-padding-block
scroll-p-t:4 = scroll-padding-top
scroll-p-r:4 = scroll-padding-right
scroll-p-b:4 = scroll-padding-bottom
scroll-p-l:4 = scroll-padding-left
scroll-p-s:4 = scroll-padding-inline-start
scroll-p-e:4 = scroll-padding-inline-end
scroll-p-u:4 = scroll-padding-block-start
scroll-p-n:4 = scroll-padding-block-end
```

## Overflow Clip Margin

`overflow-clip-margin` family 使用完整方向码:

```txt
overflow-m:4 = overflow-clip-margin

overflow-m-x:4 = physical x pair
overflow-m-y:4 = physical y pair
overflow-m-a:4 = logical inline axis
overflow-m-c:4 = logical block axis

overflow-m-t:4 = physical top edge
overflow-m-r:4 = physical right edge
overflow-m-b:4 = physical bottom edge
overflow-m-l:4 = physical left edge
overflow-m-s:4 = logical inline-start edge
overflow-m-e:4 = logical inline-end edge
overflow-m-u:4 = logical block-start edge
overflow-m-n:4 = logical block-end edge
```

后续 spec 需要逐项确认底层 CSS longhand / generated CSS 的准确属性名和当前实现边界。

## Border Line

Border line / width / style / color 使用完整方向码:

```txt
border-x = border-left + border-right
border-y = border-top + border-bottom
border-a = border-inline
border-c = border-block

border-t = border-top
border-r = border-right
border-b = border-bottom
border-l = border-left
border-s = border-inline-start
border-e = border-inline-end
border-u = border-block-start
border-n = border-block-end
```

Facet token 使用 `border-<direction>-<facet>:` 词序:

```txt
border-x-width:
border-y-style:
border-a-color:
border-c-width:
border-t-color:
border-r-style:
border-s-width:
border-e-color:
border-u-style:
border-n-width:
```

不使用 `border-width-s:` / `border-color-n:` 这种 facet-before-direction 词序。

## Radius

Radius 不提供 axis token:

```txt
radius-x:
radius-y:
radius-a:
radius-c:
```

Radius 只提供 all / side / corner:

```txt
radius:4 = border-radius

radius-t:4 = physical top side corners
radius-r:4 = physical right side corners
radius-b:4 = physical bottom side corners
radius-l:4 = physical left side corners

radius-s:4 = logical inline-start side corners
radius-e:4 = logical inline-end side corners
radius-u:4 = logical block-start side corners
radius-n:4 = logical block-end side corners

radius-tl:4 = border-top-left-radius
radius-tr:4 = border-top-right-radius
radius-br:4 = border-bottom-right-radius
radius-bl:4 = border-bottom-left-radius

radius-ss:4 = border-start-start-radius
radius-se:4 = border-start-end-radius
radius-es:4 = border-end-start-radius
radius-ee:4 = border-end-end-radius
```

Reason: radius 的 side shorthand 输出 corner pair,不是自然的 axis property。`radius-x` / `radius-y` / `radius-a` / `radius-c` 容易让人猜错具体 corner 组合。

## Corner And Corner Shape

`corner` / `corner-shape` 完全跟 `radius` 一样:只提供 all / side / corner,不提供 axis token。

不提供:

```txt
corner-x:
corner-y:
corner-a:
corner-c:
corner-x-shape:
corner-y-shape:
corner-a-shape:
corner-c-shape:
```

提供:

```txt
corner:4 = corner
corner-shape:round = corner-shape

corner-t:4 = corner-top
corner-r:4 = corner-right
corner-b:4 = corner-bottom
corner-l:4 = corner-left

corner-s:4 = corner-inline-start
corner-e:4 = corner-inline-end
corner-u:4 = corner-block-start
corner-n:4 = corner-block-end

corner-tl:4 = corner-top-left
corner-tr:4 = corner-top-right
corner-br:4 = corner-bottom-right
corner-bl:4 = corner-bottom-left

corner-ss:4 = corner-start-start
corner-se:4 = corner-start-end
corner-es:4 = corner-end-start
corner-ee:4 = corner-end-end
```

`corner-shape` 使用同一套 direction suffix,词序为 `corner-<direction>-shape:`:

```txt
corner-t-shape:round = corner-top-shape
corner-r-shape:round = corner-right-shape
corner-b-shape:round = corner-bottom-shape
corner-l-shape:round = corner-left-shape

corner-s-shape:round = corner-inline-start-shape
corner-e-shape:round = corner-inline-end-shape
corner-u-shape:round = corner-block-start-shape
corner-n-shape:round = corner-block-end-shape

corner-tl-shape:round = corner-top-left-shape
corner-tr-shape:round = corner-top-right-shape
corner-br-shape:round = corner-bottom-right-shape
corner-bl-shape:round = corner-bottom-left-shape

corner-ss-shape:round = corner-start-start-shape
corner-se-shape:round = corner-start-end-shape
corner-es-shape:round = corner-end-start-shape
corner-ee-shape:round = corner-end-end-shape
```

Reason: `corner` / `corner-shape` 和 `radius` 一样围绕 side / corner 组合建模。`corner-x` / `corner-y` / `corner-a` / `corner-c` 会把 corner pair 误读成 axis property,所以不提供。

## Gap And Rule

Gap / rule 使用完整 `column` / `row` 词,不使用 `x/y` 方向码:

```txt
gap:4 = gap
gap-column:4 = column-gap
gap-row:4 = row-gap
```

Rule 使用 broad + column / row model:

```txt
rule = column-rule + row-rule
rule:... = column-rule + row-rule

rule-column:<value> = column-rule:<value>
rule-row:<value> = row-rule:<value>

rule-column-width:
rule-column-style:
rule-column-color:
rule-column-break:
rule-column-inset:
rule-column-vis:

rule-row-width:
rule-row-style:
rule-row-color:
rule-row-break:
rule-row-inset:
rule-row-vis:
```

`rule-overlap` 当前保持 broad token,不新增 column / row variant,除非后续 spec 明确有对应 CSS longhand 和实现需要。

不提供 x / y spelling:

```txt
gap-x:
gap-y:
rule-x:
rule-y:
```

Reason: `gap` / `rule` 的底层语义是 CSS `column-gap` / `row-gap`、`column-rule` / `row-rule`。使用完整 `column` / `row` 比把 row / column 塞进 `x/y` 更可预测,也和全局 `x/y` = physical axis 的定义保持一致。

Merge 方向待 spec 化,当前讨论倾向是 broad-to-narrow:

```txt
gap:4 gap-column:8
gap-column:8 gap:4
rule:[1px_solid_red] rule-column-color:blue
rule-column-color:blue rule:[1px_solid_red]
```

后续 spec 需要明确 broad token 与 column / row longhand 的覆盖关系。

## Table Border Spacing

Table `border-spacing` 使用 physical `x/y`:

```txt
border-spacing:4 = border-spacing on both axes
border-spacing-x:4 = horizontal / physical x border spacing
border-spacing-y:4 = vertical / physical y border spacing
```

这里不引入 `a/c`,因为 CSS `border-spacing` 的两个值是 horizontal / vertical spacing,不是 logical inline / block longhand。

## Divide

Divide family 使用 physical `x/y` child divider axis:

```txt
divide-x-width:
divide-y-width:
```

如果后续增加 axis-specific divide color / style 等 facet,同样使用 physical `x/y`:

```txt
divide-x-color:
divide-y-color:
divide-x-style:
divide-y-style:
```

## Row / Column Families

CSS 自身已有稳定 `row` / `column` 概念的 family 保持完整单词,不纳入全局方向码:

```txt
grid-columns:
grid-rows:
grid-column:
grid-row:
column-count:
column-width:
gap-column:
gap-row:
rule-column:
rule-row:
```

不改成:

```txt
grid-x:
grid-y:
grid-a:
grid-c:
gap-x:
gap-y:
rule-x:
rule-y:
gap-a:
gap-c:
rule-a:
rule-c:
```

## Transforms

Transforms / coordinate-like properties 保持 `x/y/z` 物理坐标语义:

```txt
translate-x:
translate-y:
translate-z:
scale-x:
scale-y:
scale-z:
rotate-x:
rotate-y:
rotate-z:
```

这些 family 的 `x/y/z` 已符合新的 physical axis 定义。

## Position-Like Values

Position-like values 全部保持 CSS value,不提供 `:t` / `:r` / `:ss` 之类 value-side 方向码缩写。

Background position 只提供完整属性:

```txt
bg-position:<value> = background-position:<value>
```

不提供 `background-position-x`、`background-position-y`、`background-position-inline`、`background-position-block` 对应的 TeaCSS token。

保持 CSS value:

```txt
g-to:right
border-g-to:bottom-right
bg-g-at:top-left
border-g-at:left
bg-g-pivot:top-left
border-g-pivot:left

mask-g-radial-at:top
mask-g-conic-pivot:bottom-right

bg-position:top-left
mask-position:bottom-right
object-position:top-left
transform-origin:top-left
perspective-origin:bottom
offset-anchor:[top_left]
offset-position:[bottom_right]

position-area:top
position-area:start
position-try:flip-block
```

`position-try-order` 和 `position-try-fallbacks` 不提供独立 token;fallback order 与 candidates 统一通过 `position-try:<value>` 设置。

不提供 value-side 方向码:

```txt
g-to:r
border-g-to:br
bg-g-at:tl
bg-g-pivot:tl
mask-g-radial-at:t
bg-position:ss
object-position:t
transform-origin:r
perspective-origin:ss
offset-anchor:t
position-area:s
position-try:flip-c
```

Reason: `bg-position:top-left`、gradient `to:right` / `at:top-left` 等是 CSS value grammar,不改写成方向码。Background position 不建立单轴或逻辑轴 longhand family。

## Navigation Direction Properties

`nav-up` / `nav-right` / `nav-down` / `nav-left` 保持原 CSS physical property term,不改成 TeaCSS 方向码。

保持:

```txt
nav-up:
nav-right:
nav-down:
nav-left:
```

不提供:

```txt
nav-u:
nav-r:
nav-n:
nav-l:
```

Reason: `nav-up/right/down/left` 是 CSS spatial navigation 的 property term,不是 TeaCSS family 自己定义的方向段。尤其 `u/n` 在 TeaCSS 方向码中已经表示 logical block-start / block-end,不能拿来表达 physical up / down。

## Mask Edge Gradients

`mask-x/y/t/r/b/l-<stop>-<field>` 是 TeaCSS 自己定义的 edge mask family,但只保留 physical 方向,不增加 logical 方向。Stop 使用统一数字锚点：`1` 是 first，`9` 是 last。

提供:

```txt
mask-x-1-color:
mask-x-1-position:
mask-x-9-color:
mask-x-9-position:
mask-y-1-color:
mask-y-1-position:
mask-y-9-color:
mask-y-9-position:
mask-t-1-color:
mask-t-1-position:
mask-t-9-color:
mask-t-9-position:
mask-r-1-color:
mask-r-1-position:
mask-r-9-color:
mask-r-9-position:
mask-b-1-color:
mask-b-1-position:
mask-b-9-color:
mask-b-9-position:
mask-l-1-color:
mask-l-1-position:
mask-l-9-color:
mask-l-9-position:
```

不提供:

```txt
mask-a-from:
mask-a-to:
mask-c-from:
mask-c-to:
mask-s-from:
mask-s-to:
mask-e-from:
mask-e-to:
mask-u-from:
mask-u-to:
mask-d-from:
mask-d-to:
```

Reason: edge mask 底层是 physical edge linear gradients,即 `to left` / `to right` / `to top` / `to bottom` 这一类 CSS value-side 方向。这里的 `x/y/t/r/b/l` 表示物理边和物理边对,不是 logical axis family。

## Overflow And Overscroll

Axis-directed overflow family 使用 `x/y/a/c`:

```txt
overflow-x:auto = overflow-x
overflow-y:auto = overflow-y
overflow-a:auto = overflow-inline
overflow-c:auto = overflow-block
```

Overscroll / overscroll-behavior 使用短 family `overscroll`,但输出仍是 CSS property `overscroll-behavior*`:

```txt
overscroll-x:contain = overscroll-behavior-x
overscroll-y:contain = overscroll-behavior-y
overscroll-a:contain = overscroll-behavior-inline
overscroll-c:contain = overscroll-behavior-block
```

不保留完整 `overscroll-behavior-*` 作为 TeaCSS family 前缀:

```txt
overscroll-behavior:
overscroll-behavior-x:
overscroll-behavior-y:
overscroll-behavior-a:
overscroll-behavior-c:
```

## Repeat Value Aliases

`bg-repeat:x/y`、`mask-repeat:x/y` 保留现有 value-side 缩写,不要求改成只能写 CSS 原生 `repeat-x` / `repeat-y`。

保留:

```txt
bg-repeat:x = background-repeat:repeat-x
bg-repeat:y = background-repeat:repeat-y
mask-repeat:x = mask-repeat:repeat-x
mask-repeat:y = mask-repeat:repeat-y
```

CSS 原生值也继续可写:

```txt
bg-repeat:repeat-x
bg-repeat:repeat-y
mask-repeat:repeat-x
mask-repeat:repeat-y
```

Reason: 这是 repeat family 明确保留的现有 value-side convenience,不是把所有 CSS value side 都开放给方向码缩写。其他 value-side 方向缩写仍按 `Value-Heavy Families` 的默认规则处理。

## Value-Heavy Families

Value-heavy family 统一归入 CSS value side:保持 CSS 原生关键字,不做方向码替换。

保持:

```txt
scroll-timeline-axis:inline
view-timeline-axis:block
scroll-snap-type:inline-mandatory
scroll-snap-type:block-proximity
scroll-snap-align:start
scroll-snap-align:end

writing-mode:vertical-rl
direction:rtl
flex-direction:row
flex-direction:column-reverse
grid-auto-flow:column
item-direction:row
resize:horizontal
resize:vertical
resize:block
resize:inline

float:start
clear:end
caption-side:inline-start
ruby-position:over
text-align:start
block-step-align:start
```

不提供 value-side 方向码:

```txt
scroll-timeline-axis:a
view-timeline-axis:c
scroll-snap-type:a-mandatory
scroll-snap-align:s
scroll-snap-align:e
flex-direction:x
grid-auto-flow:y
resize:x
resize:y
float:s
clear:e
caption-side:s
text-align:s
block-step-align:s
```

Reason: 这些 family 的方向词是 CSS value grammar 的一部分,或是 CSS layout / writing-mode / alignment 语义,不是 TeaCSS family 自己定义的方向段。它们按 CSS 原生关键字保留,避免把 CSS value space 和 TeaCSS property-side direction code 混在一起。

## 默认 Alias 策略

默认策略是 single canonical spelling:

- 每个 family 只保留一个 canonical direction spelling。
- 当 property-side 方向段采用 `x/y/a/c/t/r/b/l/s/e/u/n` 时,不保留完整方向词作为并行 alias。
- 例外只在对应 family 小节或后续 spec 明确批准。

## Migration Spec / Tests / Storybook Scope

后续从这份讨论稿切到 `docs/specs/` 时,按目标态迁移,不设计兼容策略。旧 spelling 不保留 deprecation alias,不出现在 generated vocabulary、Storybook core examples 或 token reference 中;需要保留的例外必须在对应 family spec 里明写,例如 `bg-repeat:x/y` 和 `mask-repeat:x/y`。

每个 migration spec 应包含:

- Objective:这个 spec 要让哪些 family 进入新的 canonical direction vocabulary。
- Target vocabulary:列出保留 token、删除 token、value-side 例外。
- Rule changes:列出规则文件、shared helper、merge conflict map、generated vocabulary 输入的改动范围。
- Tests:列出正向 CSS 输出、负向 removed spelling、merge 行为和 generated checks。
- Test cleanup:实现完成后删除多余测试案例,尤其是旧 spelling、重复覆盖和不再服务目标行为的过度矩阵案例。
- Storybook:列出 generated token reference、core examples、手写 demo、侧边栏 / story 名称 / 文件名影响面。
- Acceptance:给出能直接执行的命令和需要人工看 Storybook 的页面。

建议拆成以下 specs:

1. Direction foundation
   - Target: `x/y` 固定为 physical axis / pair,`a/c` 固定为 logical axis,`t/r/b/l` 固定为 physical edge,`s/e/u/n` 固定为 logical edge。
   - Rule scope: shared direction maps、direction conflict maps、spacing-size direction helper、merge conflict helpers。
   - Remove:任何把 `x/y` 当成 inline / block 默认语义的共享 helper。
   - Tests:helper-level 或 representative rule-level tests 证明 `x/y` 默认不再输出 inline / block,支持 logical axis 的 family 通过 `a/c` 输出 inline / block。
   - Test cleanup:实现后删除多余测试案例,只保留能证明新方向码基础语义的代表性覆盖。
   - Storybook:无独立页面;只作为后续 specs 的 shared prerequisite。

2. Layout edge and size families
   - Target:`p/m/i` 使用完整方向码;`space-x/y` 是 physical child spacing,`space-a/c` 是 logical child spacing;physical size 继续 `w/h`,logical size 改为 `a-size/c-size`;`contain-intrinsic-a-size/c-size` 跟随 sizing。
   - Rule scope:`spacing.ts`、`sizing.ts`、`containments.ts` 及其 tests。
   - Remove:`x-size/y-size`、`min-x-size/min-y-size`、`max-x-size/max-y-size`、`contain-intrinsic-x-size/y-size` 作为 logical axis spelling;不新增 `x-size/y-size` 作为 `width/height` alias。
   - Tests:`spacing.test.ts`、`sizing.test.ts`、`containments.test.ts` 覆盖 broad、physical pair、physical edge、logical axis、logical edge、removed spelling 和 broad-to-narrow merge。
   - Test cleanup:实现后删除多余测试案例,避免旧 sizing / spacing spelling 和重复矩阵继续占据最终测试。
   - Storybook:更新 `stories/spacing`、`stories/sizing`、`stories/containments` 的 core examples 和 `stories/_vocab/categories.ts`;Token reference 页按 emitted CSS property 分组,例如 `inline-size`、`block-size`、`contain-intrinsic-inline-size`、`contain-intrinsic-block-size`。

3. Scroll / overflow axis families
   - Target:`scroll` 输出 `scroll-behavior`;`scroll-m`、`scroll-p`、`overflow-m` 使用完整方向码;`overflow-x/y` 是 native physical axis,`overflow-a/c` 输出 `overflow-inline/block`;`overscroll`、`overscroll-x/y/a/c` 输出 `overscroll-behavior*`。
   - Rule scope:`scrolling.ts`、`overflows.ts` 及其 tests。
   - Remove:`overflow-inline/block`、`overscroll-inline/block`、`overscroll-behavior`、`overscroll-behavior-x/y/a/c` 或 `overscroll-behavior-inline/block` 作为并行 property-side alias。
   - Tests:`scrolling.test.ts`、`overflows.test.ts` 覆盖 emitted CSS、merge conflict、`scroll-timeline-axis:inline` / `view-timeline-axis:block` 这类 value-side native form 不变。
   - Test cleanup:实现后删除多余测试案例,不保留旧 overflow / overscroll alias 的迁移脚手架。
   - Storybook:更新 `stories/scrolling`、`stories/overflows` 和 generated vocab;Token reference 分组标题使用 `scroll-margin`、`scroll-padding`、`overflow`、`overflow-clip-margin`、`overscroll-behavior` 等 CSS property 名。

4. Borders, radius, corner
   - Target:border line / width / style / color 使用完整方向码和 `border-<direction>-<facet>:` 词序;`radius`、`corner`、`corner-shape` 只提供 all / side / corner,不提供 axis token。
   - Rule scope:`borders.ts` 及其 tests,如果 corner 规则拆在其他文件则同 spec 覆盖。
   - Remove:`border-width-s` / `border-color-n` 这类 facet-before-direction spelling,以及 `radius-x/y/a/c`、`corner-x/y/a/c`、`corner-x/y/a/c-shape`。
   - Tests:`borders.test.ts` 覆盖 border direction facets、merge、radius side / corner、corner side / corner、corner-shape side / corner 和 removed axis tokens。
   - Test cleanup:实现后删除多余测试案例,保留 canonical border / radius / corner 行为覆盖,移除旧词序和 axis-token 重复覆盖。
   - Storybook:更新 `stories/borders`;Token reference 分组标题使用对应 CSS property,例如 `border-inline`、`border-block`、`border-start-start-radius`、`corner-inline-start-shape`。

5. Gap / rule and row / column families
   - Target:`gap-column/row`、`rule-column:<value>` / `rule-row:<value>` 是 canonical spelling;`rule` broad token 同时覆盖 column 和 row;row / column grid/publishing families 保持完整 CSS term。
   - Rule scope:`gutters.ts`、`grids.ts`、`publishing.ts` 及其 tests。
   - Remove:`gap-x/y`、`rule-x/y`、`gap-a/c`、`rule-a/c` 及所有 `rule-x-*` / `rule-y-*` facet spelling。
   - Tests:`gutters.test.ts` 覆盖 `gap-column/row`、`rule-column:<value>` / `rule-row:<value>`、facet CSS、broad-to-narrow merge、condition / important merge 和 removed spelling;`grids.test.ts` / `publishing.test.ts` 只补 regression tests 证明 row / column CSS terms 不被方向码替换。
   - Test cleanup:实现后删除多余测试案例,让最终 suite 只描述 `column` / `row` canonical spelling 和必要 removed spelling regression。
   - Storybook:更新 `stories/gutters` 和 generated vocab;sidebar 和 story export 合并到父页 `gap`、`rule`、`rule-break`、`rule-color`、`rule-inset`、`rule-style`、`rule-visibility-items`、`rule-width`;Token reference 在父页内按 `gap`、`column-gap`、`row-gap`、`column-rule`、`row-rule` 等 emitted CSS property 分组;core examples 不展示旧 `gap-x/y` 或 `rule-x/y`。

6. Position-like property-side axes and value-side boundaries
   - Target:`bg-position:` 输出 `background-position`;不提供 `background-position-x/y/inline/block` longhand token;其他 position-like values 保持 CSS grammar,不提供 `:t` / `:r` / `:ss` value alias。
   - Rule scope:`backgrounds.ts`、`masking.ts`、`transforms.ts`、`motions.ts`、`layouts.ts` 及其 tests。
   - Remove:`bg-position-x/y/a/c` 及 position-like value-side direction aliases,例如 `g-to:r`、`bg-position:ss`、`object-position:t`、`transform-origin:r`、`position-area:s`、`position-try:flip-c`。
   - Tests:`backgrounds.test.ts` 覆盖 `bg-position:` 并拒绝四个 longhand token;`masking.test.ts`、`transforms.test.ts`、`motions.test.ts`、`layouts.test.ts` 覆盖 CSS native values 保留和 representative value-side aliases rejected。
   - Test cleanup:实现后删除多余测试案例,避免为每个 CSS value grammar 组合保留重复负向矩阵。
   - Storybook:`stories/backgrounds` 只展示 `background-position`;其他 position-like 页面继续使用 `top-left` / `inline-start` 等 CSS 原生值。

7. Value-heavy families and explicit value-side exceptions
   - Target:timeline / snap / writing mode / direction / flex / grid flow / alignment / float / clear / caption / typography / resize 等 value-heavy families 全部保持 CSS 原生 value;`bg-repeat:x/y` 和 `mask-repeat:x/y` 是明确保留的 repeat-family 例外。
   - Rule scope:`scrolling.ts`、`layouts.ts`、`flexbox.ts`、`grids.ts`、`alignments.ts`、`typography.ts`、`tables.ts`、`backgrounds.ts`、`masking.ts`、`adjustments.ts` 及其 tests。
   - Remove:`resize:x/y`、`scroll-snap-align:s/e`、`float:s`、`clear:e`、`caption-side:s`、`text-align:s`、`block-step-align:s` 等 value-side direction code。
   - Tests:targeted rule tests 覆盖 `resize:horizontal/vertical/block/inline`、negative `resize:x/y`、positive `bg-repeat:x/y` / `mask-repeat:x/y`,以及每类 value-heavy family 至少一个 native CSS value regression。
   - Test cleanup:实现后删除多余测试案例,只保留每类 value-heavy family 的代表性 native-value regression 和明确保留 / 删除例外。
   - Storybook:从 `stories/_vocab/categories.ts` 删除 value-side removed spellings,保留 repeat 例外;core examples 不再教学 `resize:x/y`,但保留 `bg-repeat:x/y`、`mask-repeat:x/y`。

Testing scope:

- Rule tests must be explicit and direct: use individual `assertRule`, `assertMerge`, and `assertMatched` assertions rather than generated loops.
- Positive tests must assert exact emitted CSS for every new canonical token class that changes generated output.
- Negative tests must assert removed spellings emit no CSS,not an alias CSS output.
- Merge tests are required whenever broad and narrow tokens overlap,including condition / important cases if that family already covers them.
- After implementation, prune redundant tests so the suite documents the final canonical behavior instead of preserving old migration scaffolding.
- Generated vocabulary must be refreshed and checked with `bun run gen:vocab` and `bun run check:generated`.
- Targeted verification should start with affected rule files,for example `bun test packages-presets/preset-standard/src/rules/spacing.test.ts`, then `bun run test:rules`.
- Final verification remains `bun run verify`.

Storybook scope:

- Update `stories/_vocab/categories.ts` so every added / renamed generated property page uses the emitted CSS property as the `property` key.
- Regenerate `stories/_vocab/tables.generated.json` and `docs/knowledge/vocabulary.md` with `bun run gen:vocab`.
- For every affected Storybook page, Token reference group titles must be corresponding CSS property names, not TeaCSS prefix aliases.
- Sidebar labels, story export names, and file names introduced or renamed by this migration should use the corresponding CSS property names.
- Core examples must use canonical tokens only, and each example must visually demonstrate the emitted CSS behavior it claims to teach.
- Run `bun run scripts/check-demo-classes.mjs`; use `bun run docs:start` for manual Storybook review of changed pages.
