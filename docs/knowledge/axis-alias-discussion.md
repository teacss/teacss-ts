# x/y 轴向别名与家族局部语义

状态:discussion / partially confirmed

日期:2026-07-04

范围:这是一份词汇设计记录,不是已实现行为、公共语法承诺或迁移计划。除非明确标注"当前实现",否则都应视为 proposal 或 pending decision。

## 核心原则

不把 `x = inline`、`y = block` 定义成 TeaCSS 全局规则。

`x/y` 只能作为 family-local vocabulary 使用。每个 utility 家族必须单独判断 `x/y` 在该家族里是否成立,以及它表示 logical axis、physical axis、Cartesian axis,还是不应该使用。

这条原则避免把已有 `px:`、`mx:` 的先例误扩展成全语言规则,也避免破坏 transform、touch-action、resize 等 CSS 自身已有的 `x/y` 语义。

## Shorthand 原则

此前"不提供 shorthand"的假设作废。TeaCSS 可以为特定属性提供 shorthand,但 shorthand 必须按属性族逐个批准,不能从一个家族自动外推到另一个家族。

可接受 shorthand 的条件:

- 它表达的是一个稳定、常见、可预测的作者意图。
- 它不会隐藏多组互不相关的 CSS 输出。
- 它有清晰的 conflict / override 边界。
- 它能减少心智成本,而不是只追求字符最短。
- 同一行为仍然只选一套 canonical;旧写法是否保留 alias 必须逐项明确决定。

已确认或正在讨论的 shorthand:

| 家族 | shorthand | 状态 |
| --- | --- | --- |
| spacing | `p:`、`px:`、`py:`、`pt:`、`mx:` 等 | 已确认 / 已有实现 |
| sizing | `w:`、`h:`、`square:`、`min-square:` 等 | 已确认 / 已有实现 |
| border line | `border`、`border-x`、`border-t`、`border-x-start` 等 | 工作方案 |
| radius | `radius:`、`radius-t:`、`radius-y-start:`、`radius-ss:` 等 | 已确认未来方向 |

## 家族级判断

| 家族 | `x/y` 语义 | 当前结论 |
| --- | --- | --- |
| spacing | `x` 表示 inline pair,`y` 表示 block pair;`x-start` 等表示 logical edge | 已确认未来方向 |
| sizing | 只在 logical size 名称里用 `x/y`;physical `w/h` 不变 | 已确认未来方向 |
| border | 只用于 border line / paint / width / style / color 等边框线词汇 | 工作方案,部分已确认 |
| radius | 所有 CSS `border-*-radius` 属性都收进 `radius-*`;旧 `rounded-*` 和 direct `border-*-radius:` 不保留兼容写法 | 已确认未来方向 |
| transform | 继续表示 CSS transform 的 Cartesian/physical `x/y/z` | 不变 |
| touch-action / resize | 继续遵循 CSS 自身的 horizontal/vertical 或属性值语义 | 不变 |
| inset / gradient / 其他边角相关家族 | 逐个讨论,不从 spacing/border 自动外推 | 待讨论 |

实现层面上,这属于 `presetStandard` 的词汇设计,不是 core parser 语法变化。

## Spacing 已确认方向

Spacing 保留高频单字母属性前缀。axis pair 直接接在 `p` / `m` 后面,logical edge 使用 `x-start`、`x-end`、`y-start`、`y-end`。Physical side 继续使用当前紧凑写法,例如 `pt:`、`mr:`,不改成 `p-top:` 或 `m-right:`。

### Padding

| CSS 输出属性 | 候选 canonical | 当前实现 |
| --- | --- | --- |
| `padding` | `p:` | `p:` |
| `padding-inline` | `px:` | `px:` |
| `padding-block` | `py:` | `py:` |
| `padding-inline-start` | `px-start:` | `pis:` |
| `padding-inline-end` | `px-end:` | `pie:` |
| `padding-block-start` | `py-start:` | `pbs:` |
| `padding-block-end` | `py-end:` | `pbe:` |
| `padding-top` | `pt:` | `pt:` |
| `padding-right` | `pr:` | `pr:` |
| `padding-bottom` | `pb:` | `pb:` |
| `padding-left` | `pl:` | `pl:` |

### Margin

| CSS 输出属性 | 候选 canonical | 当前实现 |
| --- | --- | --- |
| `margin` | `m:` | `m:` |
| `margin-inline` | `mx:` | `mx:` |
| `margin-block` | `my:` | `my:` |
| `margin-inline-start` | `mx-start:` | `mis:` |
| `margin-inline-end` | `mx-end:` | `mie:` |
| `margin-block-start` | `my-start:` | `mbs:` |
| `margin-block-end` | `my-end:` | `mbe:` |
| `margin-top` | `mt:` | `mt:` |
| `margin-right` | `mr:` | `mr:` |
| `margin-bottom` | `mb:` | `mb:` |
| `margin-left` | `ml:` | `ml:` |

### Child Spacing

`space-x:` / `space-y:` 保持 canonical。它们表达相邻子元素在某个轴上的间距,不是单边 spacing property,因此不需要新增 `space-x-start:` 或 `space-y-end:`。

| CSS 输出意图 | 候选 canonical | 当前实现 |
| --- | --- | --- |
| inline-axis child spacing | `space-x:` | `space-x:` |
| block-axis child spacing | `space-y:` | `space-y:` |
| inline-axis reverse | `space-x:reverse` | `space-x:reverse` |
| block-axis reverse | `space-y:reverse` | `space-y:reverse` |

## Sizing 已确认方向

Sizing 不把 physical width/height 改成 `x/y`。`w:`、`h:`、`min-w:`、`max-h:` 这类 physical size token 保持不变。

Logical size 可以用 `x/y` 替换 `inline/block`,但词序应继续贴近 CSS 属性名。也就是说,`min-inline-size` 的候选 canonical 是 `min-x-size:`,不是 `min-size-x:`。

### Physical Size

| CSS 输出属性 | 候选 canonical | 当前实现 |
| --- | --- | --- |
| `width` | `w:` | `w:` |
| `height` | `h:` | `h:` |
| `min-width` | `min-w:` | `min-w:` |
| `max-width` | `max-w:` | `max-w:` |
| `min-height` | `min-h:` | `min-h:` |
| `max-height` | `max-h:` | `max-h:` |

### Logical Size

| CSS 输出属性 | 候选 canonical | 当前实现 |
| --- | --- | --- |
| `inline-size` | `x-size:` | `inline-size:` |
| `block-size` | `y-size:` | `block-size:` |
| `min-inline-size` | `min-x-size:` | `min-inline-size:` |
| `max-inline-size` | `max-x-size:` | `max-inline-size:` |
| `min-block-size` | `min-y-size:` | `min-block-size:` |
| `max-block-size` | `max-y-size:` | `max-block-size:` |

### Paired Physical Size

| CSS 输出属性 | 候选 canonical | 当前实现 |
| --- | --- | --- |
| `width` + `height` | `square:` | `square:` |
| `min-width` + `min-height` | `min-square:` | `min-square:` |
| `max-width` + `max-height` | `max-square:` | `max-square:` |

`square:` 是 physical pair,不是 logical `inline-size + block-size`。如果未来需要 logical paired size,应另行命名,不要改变 `square:` 的输出。

### Non-Axis Size Properties

| CSS 输出属性 | 候选 canonical | 当前实现 |
| --- | --- | --- |
| `min-intrinsic-sizing` | `min-intrinsic-sizing:` | `min-intrinsic-sizing:` |
| `interpolate-size` | `interpolate-size:` | `interpolate-size:` |

## Border 工作方案

Border 是当前主要痛点,但需要把边框线和圆角拆开处理:

- `border-*` 只处理 border line / paint / width / style / color 等边框线词汇。
- radius 统一归入 `radius-*`,不再保留 `border-` 开头或 `rounded-*` 的 radius canonical。

对于非 radius 的 border 词汇,可以采用 spacing/sizing 已确认的 family-local axis-edge 模型:

- pair axis: `border-x`, `border-y`
- logical edge: `border-x-start`, `border-x-end`, `border-y-start`, `border-y-end`
- physical side:继续保留 `border-t`, `border-r`, `border-b`, `border-l`

因为 `border` 是完整词前缀,这里使用连字符连接轴向片段,不像 spacing 那样写成 `bx` 或 `by`。

### Border Paint / Bare Width

| CSS 输出意图 | 候选 canonical | 当前实现 |
| --- | --- | --- |
| all sides | `border` / `border:` | `border` / `border:` |
| inline pair | `border-x` / `border-x:` | `border-x` / `border-x:` |
| block pair | `border-y` / `border-y:` | `border-y` / `border-y:` |
| inline-start edge | `border-x-start` / `border-x-start:` | `border-is` / `border-is:` |
| inline-end edge | `border-x-end` / `border-x-end:` | `border-ie` / `border-ie:` |
| block-start edge | `border-y-start` / `border-y-start:` | `border-bs` / `border-bs:` |
| block-end edge | `border-y-end` / `border-y-end:` | `border-be` / `border-be:` |
| top edge | `border-t` / `border-t:` | `border-t` / `border-t:` |
| right edge | `border-r` / `border-r:` | `border-r` / `border-r:` |
| bottom edge | `border-b` / `border-b:` | `border-b` / `border-b:` |
| left edge | `border-l` / `border-l:` | `border-l` / `border-l:` |

### Border Width / Style / Color

Width、style、color 采用 `border-<side>-<facet>:` 的顺序。`<side>` 可以是 `x`、`y`、`x-start`、`x-end`、`y-start`、`y-end`、`t`、`r`、`b`、`l`;`<facet>` 是 `width`、`style`、`color`。

推荐:

- `border-x-width:`
- `border-y-color:`
- `border-x-start-style:`
- `border-y-end-width:`
- `border-t-color:`

不推荐 `border-width-x-start:` / `border-color-y-end:`。虽然这种写法能把 facet 提前,但它不贴近 CSS `border-inline-start-width` 的词序,也会和已有 `border-x-width:` 模型分裂。

| CSS 输出属性组 | 候选 canonical | 当前实现 |
| --- | --- | --- |
| `border-width/style/color` | `border-width:` / `border-style:` / `border-color:` | 同左 |
| `border-inline-width/style/color` | `border-x-width:` / `border-x-style:` / `border-x-color:` | 同左 |
| `border-block-width/style/color` | `border-y-width:` / `border-y-style:` / `border-y-color:` | 同左 |
| `border-inline-start-width/style/color` | `border-x-start-width:` / `border-x-start-style:` / `border-x-start-color:` | `border-is-width:` / `border-is-style:` / `border-is-color:` |
| `border-inline-end-width/style/color` | `border-x-end-width:` / `border-x-end-style:` / `border-x-end-color:` | `border-ie-width:` / `border-ie-style:` / `border-ie-color:` |
| `border-block-start-width/style/color` | `border-y-start-width:` / `border-y-start-style:` / `border-y-start-color:` | `border-bs-width:` / `border-bs-style:` / `border-bs-color:` |
| `border-block-end-width/style/color` | `border-y-end-width:` / `border-y-end-style:` / `border-y-end-color:` | `border-be-width:` / `border-be-style:` / `border-be-color:` |
| `border-top/right/bottom/left-width/style/color` | `border-t-*:` / `border-r-*:` / `border-b-*:` / `border-l-*:` | 同左 |

## Radius 工作方案

当前确认方向:把现有 `rounded:*` 家族改成 `radius:*` 家族。CSS 的 `border-radius`、`border-top-radius`、`border-block-start-radius`、`border-start-start-radius` 等属性,在 TeaCSS 词汇层都归到 `radius-*` 下。

旧 `rounded-*` 写法和 direct `border-*-radius:` 写法不保留兼容 alias。因为 TeaCSS 仍处于 pre-1.0 阶段,实现时可以直接迁移 Storybook、vocabulary、skills、测试和示例中的公开写法。

这让词汇边界更清楚:

- `border-*` 表示边框线本身。
- `radius-*` 表示圆角半径。
- `corner-*` / `corner-shape:*` 继续表示 CSS Borders 4 的 corner shape 能力。

Radius 需要区分 all-corner、physical side、physical corner、logical side、logical corner。`radius-*` 承担这些 radius 入口,不为同一组 corner 留下多套一等写法。

### Radius: all corners

| CSS 输出属性 | 候选 canonical | 当前实现 |
| --- | --- | --- |
| `border-radius` | `radius:` | `rounded:` |

### Radius: physical side

| CSS 输出属性 | 候选 canonical | 当前实现 |
| --- | --- | --- |
| `border-top-radius` | `radius-t:` | `rounded-t:` 已存在,当前输出对应 corner longhands;`border-top-radius:` 也已存在 |
| `border-right-radius` | `radius-r:` | `rounded-r:` 已存在,当前输出对应 corner longhands;`border-right-radius:` 也已存在 |
| `border-bottom-radius` | `radius-b:` | `rounded-b:` 已存在,当前输出对应 corner longhands;`border-bottom-radius:` 也已存在 |
| `border-left-radius` | `radius-l:` | `rounded-l:` 已存在,当前输出对应 corner longhands;`border-left-radius:` 也已存在 |

`radius-t:`、`radius-r:`、`radius-b:`、`radius-l:` 是 radius 家族批准的 shorthand。它们需要承载 W3C side-radius shorthand 的能力,包括双值和 slash syntax,例如 `radius-t:[10px_28px]`、`radius-y-start:[10px_28px/16px_32px]`。

### Radius: physical corner

| CSS 输出属性 | 候选 canonical | 当前实现 |
| --- | --- | --- |
| `border-top-left-radius` | `radius-tl:` | `rounded-tl:` |
| `border-top-right-radius` | `radius-tr:` | `rounded-tr:` |
| `border-bottom-left-radius` | `radius-bl:` | `rounded-bl:` |
| `border-bottom-right-radius` | `radius-br:` | `rounded-br:` |

### Radius: logical side

| CSS 输出属性 | 候选 canonical | 当前实现 |
| --- | --- | --- |
| `border-block-start-radius` | `radius-y-start:` | `rounded-bs:` 和 `border-block-start-radius:` |
| `border-block-end-radius` | `radius-y-end:` | `rounded-be:` 和 `border-block-end-radius:` |
| `border-inline-start-radius` | `radius-x-start:` | `rounded-is:` 和 `border-inline-start-radius:` |
| `border-inline-end-radius` | `radius-x-end:` | `rounded-ie:` 和 `border-inline-end-radius:` |

在这个模型里,`x-start` / `x-end` / `y-start` / `y-end` 只在 `radius-*` 家族内部表示 logical side radius。它不是全局规则,也不改变 transform、resize 等家族的 `x/y` 语义。

`rounded-bs:`、`rounded-be:`、`rounded-is:`、`rounded-ie:` 不保留兼容写法。它们表达的是同一组 logical side radii,继续存在会制造两个入口、两套文档和额外冲突规则。

### Radius: logical corner

| CSS 输出属性 | 候选 canonical | 当前实现 |
| --- | --- | --- |
| `border-start-start-radius` | `radius-ss:` | `rounded-bs-is:` |
| `border-start-end-radius` | `radius-se:` | `rounded-bs-ie:` |
| `border-end-start-radius` | `radius-es:` | `rounded-be-is:` |
| `border-end-end-radius` | `radius-ee:` | `rounded-be-ie:` |

`ss`、`se`、`es`、`ee` 直接对应 CSS logical corner 的 start/end 词序,比 `rounded-bs-is:` 更短,也比 `radius-y-start-x-start:` 更适合做 canonical。

### Radius: removed / rejected

| 现有或候选 token | 处理方向 | 原因 |
| --- | --- | --- |
| `rounded:` / `rounded-t:` / `rounded-tl:` 等现有 rounded token | pre-1.0 移除,不保留 alias | 被 `radius:` / `radius-t:` / `radius-tl:` 等取代 |
| `border-top-radius:` / `border-block-start-radius:` 等 direct radius token | pre-1.0 移除,不保留 alias | radius 不再保留 `border-` 开头 canonical |
| `border-y-start-radius:` / `border-x-end-radius:` 等中间形态 | 不新增,不作为 canonical | 会重新把 radius 拉回 `border-*` 家族 |
| `rounded-bs:` / `rounded-be:` / `rounded-is:` / `rounded-ie:` | pre-1.0 移除,不保留 alias | 被 `radius-y-start:` / `radius-y-end:` / `radius-x-start:` / `radius-x-end:` 取代 |
| `rounded-bs-is:` / `rounded-bs-ie:` / `rounded-be-is:` / `rounded-be-ie:` | pre-1.0 移除,不保留 alias | 被 `radius-ss:` / `radius-se:` / `radius-es:` / `radius-ee:` 取代 |
| `rounded-x:` / `rounded-y:` | pre-1.0 移除,不保留 alias | radius 家族不提供无 edge 的 `x/y` side shorthand |
| `radius-x:` / `radius-y:` | 不新增,不作为 canonical | logical side radius 需要显式 edge |

Logical side radius 需要显式 edge,即 `radius-x-start:`、`radius-x-end:`、`radius-y-start:`、`radius-y-end:`。

## 仍待确认的问题

- `radius-t:` 等 side radius 如何承载 W3C side-radius shorthand:普通单值是否直接输出 side shorthand,还是继续输出 corner longhands;多值/slash syntax 必须能表达。
- Inset、scroll、gradient、position 等其他家族是否也需要家族级 axis vocabulary;不能从 spacing/border 自动外推。
- 一旦进入实现阶段,需要同步 rule matcher、normalization、Storybook sidebar/docs、vocabulary 文档、agent skill 文档和相关测试。

## 实现注意

- 实现阶段需要直接移除旧 `rounded-*` 和 direct `border-*-radius:` 公共写法,不提供兼容 alias。
- 当前实现列中的 `rounded-*` 和 direct `border-*-radius:` 只描述现状,不代表迁移后继续支持。

## 设计守则

- 只选一套 canonical。旧写法是否保留必须显式决定;radius 已决定不保留旧写法兼容 alias。
- 保持 token 词序尽量贴近 CSS 属性词序,例如 `border-x-start-width:` 对应 `border-inline-start-width`;radius 例外归入 `radius-*` 词汇边界。
- 经审查的 shorthand 可以保留或新增,例如 `pt:`、`mt:`、`w:`、`h:`、`radius-t:`;但 shorthand 需要逐属性族确认。
- 不让局部 `x/y` 语义污染 transform、touch-action、resize 等已有 CSS 语义。
- 文档中必须区分"当前实现"和"候选 canonical",避免把讨论稿误当成已发布语法。
