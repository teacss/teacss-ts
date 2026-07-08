# x/y 轴向别名与家族局部语义

状态:design record / partially accepted

日期:2026-07-04

范围:这是一份词汇设计知识库,记录 `x/y` 轴向别名的原则、已固化结论、已实现 spec 和仍待拆分讨论的家族。方向短码的集中词典见 [`direction-codes.md`](direction-codes.md)。已拆入 spec 的行为以对应 spec 为准;spacing / sizing 的 source of truth 是 [`v00.01-spacing-sizing-axis-aliases.md`](../specs/v00.01-spacing-sizing-axis-aliases.md)。

## 核心结论

TeaCSS v00 把 `x = inline axis`、`y = block axis` 定义成全局轴向别名规则。完整方向码边界集中记录在 [`direction-codes.md`](direction-codes.md)。

`x/y` 在 TeaCSS vocabulary 中不表示物理 horizontal / vertical 坐标。物理方向必须使用 `t` / `r` / `b` / `l` 或完整 `top` / `right` / `bottom` / `left` 属性名。

当前 pre-1.0 vocabulary 中仍可能有 physical `x/y` 的既有实现;这些是后续迁移项,不是新先例。涉及 spacing / sizing 时仍受 [`docs/memory/sizing-spacing-review-lock.md`](../memory/sizing-spacing-review-lock.md) 约束。

## Shorthand 原则

此前"不提供 shorthand"的假设作废。TeaCSS 可以为特定属性提供 shorthand,但 shorthand 必须按属性族逐个批准,不能从一个家族自动外推到另一个家族。

可接受 shorthand 的条件:

- 它表达的是一个稳定、常见、可预测的作者意图。
- 它不会隐藏多组互不相关的 CSS 输出。
- 它有清晰的 conflict / override 边界。
- 它能减少心智成本,而不是只追求字符最短。
- 同一行为仍然只选一套 canonical;旧写法是否保留 alias 必须逐项明确决定。

短码采用白名单策略。当前集中词典把 `t` / `r` / `b` / `l` 定义为 physical top / right / bottom / left,把 `x` / `y` 定义为 logical inline / block axis,并把 `s` / `e` / `u` / `d` 定义为 logical edge 方向码:inline-start / inline-end / block-start / block-end。没有批准 axis shorthand 的家族继续使用全写 `inline` / `block`。尤其是 `b` 在 side shorthand 中表示 bottom,不表示 block。

## 家族状态

| 家族 | `x/y` 语义 | 状态 |
| --- | --- | --- |
| spacing | `p-x:` / `p-y:` / `m-x:` / `m-y:` / `space-x:` / `space-y:` 表示 logical inline/block;physical pair 不再使用 `x/y`,需要显式 `t/r/b/l` 边 | v00.01 已实现 |
| sizing | 使用 `x-size:` / `y-size:` / `min-x-size:` / `max-y-size:` 等 logical size alias;physical `w/h` 不变;移除 paired size shorthand | v00.01 已实现 |
| border line / paint / width / style / color | 可使用 `border-x`、`border-y`、`border-x-start`、`border-y-end` 等家族局部 axis/edge 词汇 | 工作方案 |
| radius | 不再归入 `border-*`;改为 `radius-*`;logical side 使用 `s` / `e` / `u` / `d`;logical corner 使用 CSS logical corner start/end pair `ss` / `se` / `es` / `ee`;不提供 `x/y` pair;旧 `rounded-*`、direct `border-*-radius:`、`xs/xe/ys/ye` 和 `us/ue/ds/de` 旧 radius 形态不保留兼容写法 | 已实现 v00.05 |
| CSS Borders 4 corner / corner-shape | 不使用 `x/y`;side 使用 `t` / `r` / `b` / `l` 和 `s` / `e` / `u` / `d`;physical corner 使用 `tl` / `tr` / `br` / `bl`;logical corner 使用 `ss` / `se` / `es` / `ee`;完整方向属性名不作为 alias | 已实现 |
| inset | 使用 compact `i` prefix:`i-x:` / `i-y:` 表示 logical inline/block,`i-s:` / `i-e:` / `i-u:` / `i-d:` 表示 logical edges,`i-t:` / `i-r:` / `i-b:` / `i-l:` 表示 physical edges;直接 `top:` / `right:` / `bottom:` / `left:` 不作为 token 保留 | v00.03 已实现 |
| transform | 继续表示 CSS transform 的 Cartesian/physical `x/y/z` | 不变 |
| touch-action / resize | 继续遵循 CSS 自身的 horizontal/vertical 或属性值语义 | 不变 |
| scroll / overflow / gradient / 其他边角相关家族 | 逐个讨论,不从 spacing、sizing、border 或 inset 自动外推 | 待讨论 |

实现层面上,这些都是 `presetStandard` 的词汇设计,不是 core parser 语法变化。

## 已实现: Spacing / Sizing

Spacing 和 sizing 的合同见 [`v00.01-spacing-sizing-axis-aliases.md`](../specs/v00.01-spacing-sizing-axis-aliases.md)。v00.01 已按全局 logical `x/y` 规则实现。当前 review-locked surface 摘要:

- Padding / margin 的 logical pair 语义使用 hyphenated family/axis token:`p-x:` / `m-x:` 设置 inline,`p-y:` / `m-y:` 设置 block。
- Logical spacing edge 使用 hyphenated compact axis-edge token:`p-s:` / `p-e:` / `p-u:` / `p-d:` 和 `m-s:` / `m-e:` / `m-u:` / `m-d:`。
- 不再保留 parallel full logical property tokens,例如 `padding-inline:`、`padding-inline-start:`、`margin-block:`、`margin-block-end:`。
- `px-start:`、`px-end:`、`py-start:`、`py-end:`、`mx-start:`、`mx-end:`、`my-start:`、`my-end:` 移除且不保留 alias。
- `pis:`、`pie:`、`pbs:`、`pbe:`、`mis:`、`mie:`、`mbs:`、`mbe:` 不保留兼容 alias。
- Physical spacing side 使用 hyphenated family/edge token:`p-t:`、`p-r:`、`p-b:`、`p-l:`、`m-t:`、`m-r:`、`m-b:`、`m-l:`;旧的 compact `pt:`、`pr:`、`pb:`、`pl:`、`mt:`、`mr:`、`mb:`、`ml:` 不保留 alias。
- Physical spacing pair 不再有 `x/y` shorthand;需要 left + right 或 top + bottom 时显式组合 physical sides。
- `space-x:` / `space-y:` 改为 logical child spacing;不再保留 `space-inline:` / `space-block:` parallel alias。
- Logical size 使用 `x-size:`、`y-size:`、`min-x-size:`、`max-x-size:`、`min-y-size:`、`max-y-size:`;不再保留 `inline-size:` / `block-size:` parallel alias。
- Physical size 保持 `w:`、`h:`、`min-w:`、`max-w:`、`min-h:`、`max-h:`。
- `square:`、`min-square:`、`max-square:` 移除,不提供替代 shorthand;需要同时设置两轴时使用成对的 physical size token。
- `min-intrinsic-sizing:` 和 `interpolate-size:` 不变。

## 已实现: Inset

合同见 [`v00.03-inset-spacing-axis-migration.md`](../specs/v00.03-inset-spacing-axis-migration.md)。v00.03 已按全局 logical `x/y` 规则实现,并保持 inset 属于 spacing surface;当前公开 token 使用 `i` prefix。

Inset 旧实现曾经同时包含 physical pair shorthand、physical edges、bare logical inline edges,以及 W3C logical longhand tokens:

- 早期 `inset-x:` / `inset-y:` 曾表示 logical pair;中间实现改回 full logical names;当前合同统一成 compact `i` prefix,并把 logical edge 收敛为 `i-s:` / `i-e:` / `i-u:` / `i-d:`。
- `i-t:`、`i-r:`、`i-b:`、`i-l:` 输出 physical edge。
- `start:`、`end:` 输出 `inset-inline-start` / `inset-inline-end`。
- `inset-inline:`、`inset-block:`、`inset-block-start:`、`inset-block-end:` 直接输出对应 W3C logical property。

当前合同保留 spacing ownership,并把 inset 的 TeaCSS 前缀收敛为 `i`,同时纳入全局 logical `x/y` shorthand:

| CSS 输出属性 | canonical | 旧实现 / 旧 v00.03 |
| --- | --- | --- |
| `inset` | `i:` | old `inset:` |
| `inset-inline` | `i-x:` | `inset-inline:` |
| `inset-block` | `i-y:` | `inset-block:` |
| `inset-inline-start` | `i-s:` | `inset-inline-start:`; old `inset-x-start:`; older `start:` |
| `inset-inline-end` | `i-e:` | `inset-inline-end:`; old `inset-x-end:`; older `end:` |
| `inset-block-start` | `i-u:` | `inset-block-start:`; old `inset-y-start:` |
| `inset-block-end` | `i-d:` | `inset-block-end:`; old `inset-y-end:` |
| physical edges | `i-t:` / `i-r:` / `i-b:` / `i-l:` | `top:` / `right:` / `bottom:` / `left:` direct property tokens removed |

这个设计的好处是:

- 让 inset token 使用和 spacing / sizing / radius 一致的 logical axis grammar。
- 避免同时教 `start:`、`end:`、`inset-inline-start:` 和 `inset-x-start:` / `inset-y-end:` 这几套写法。
- 保留 inset family 内的 physical single-edge tokens:`i-t:` / `i-r:` / `i-b:` / `i-l:`。
- 避免新增或保留 physical pair shorthand;需要 physical pair 时显式组合 `i-l:` + `i-r:` 或 `i-t:` + `i-b:`。

当前合同中 `i-x:` / `i-y:` 是 logical pair canonical。`inset-inline:` / `inset-block:` 已移除,不保留兼容 alias。

### Inset 移除项

| 旧 token | 处理结果 |
| --- | --- |
| `inset:` | 移除,用 `i:` |
| `inset-x:` / `inset-y:` | 移除,用 `i-x:` / `i-y:` |
| `inset-s:` / `inset-e:` / `inset-u:` / `inset-d:` | 移除,用 `i-s:` / `i-e:` / `i-u:` / `i-d:` |
| `inset-t:` / `inset-r:` / `inset-b:` / `inset-l:` | 移除,用 `i-t:` / `i-r:` / `i-b:` / `i-l:` |
| `start:` / `end:` | 移除,用 `i-s:` / `i-e:` |
| `inset-inline:` / `inset-block:` | 移除,用 `i-x:` / `i-y:` |
| `inset-xs:` / `inset-xe:` | 移除,用 `i-s:` / `i-e:` |
| `inset-ys:` / `inset-ye:` | 移除,用 `i-u:` / `i-d:` |
| `inset-inline-start:` / `inset-inline-end:` | 移除,用 `i-s:` / `i-e:` |
| `inset-block-start:` / `inset-block-end:` | 移除,用 `i-u:` / `i-d:` |
| `inset-x-start:` / `inset-x-end:` | 移除,用 `i-s:` / `i-e:` |
| `inset-y-start:` / `inset-y-end:` | 移除,用 `i-u:` / `i-d:` |
| physical pair shorthand with `x/y` | 不保留为 canonical;显式使用 physical edges |

## 已确认方向: Border Line

执行合同见 [`v00.07-global-direction-map-migration.md`](../specs/v00.07-global-direction-map-migration.md)。本节保留讨论摘要和设计理由。

Border 的痛点来自 logical side 名称过长,但需要把边框线和圆角拆开处理:

- `border-*` 只处理 border line / paint / width / style / color 等边框线词汇。
- radius 统一归入 `radius-*`,不再保留 `border-` 开头或 `rounded-*` 的 radius canonical。

Border line 采用全局 direction map:

| CSS 输出意图 | Canonical |
| --- | --- |
| all sides | `border` / `border:` |
| inline pair | `border-x` / `border-x:` |
| block pair | `border-y` / `border-y:` |
| inline-start edge | `border-s` / `border-s:` |
| inline-end edge | `border-e` / `border-e:` |
| block-start edge | `border-u` / `border-u:` |
| block-end edge | `border-d` / `border-d:` |
| physical edges | `border-t` / `border-r` / `border-b` / `border-l` |

Width、style、color 采用 `border-<side>-<facet>:` 的顺序。`<side>` 可以是 `x`、`y`、`s`、`e`、`u`、`d`、`t`、`r`、`b`、`l`;`<facet>` 是 `width`、`style`、`color`。

推荐:

- `border-x-width:`
- `border-y-color:`
- `border-s-style:`
- `border-d-width:`
- `border-t-color:`

不推荐 `border-width-s:` / `border-color-d:`。虽然这种写法能把 facet 提前,但它不贴近 CSS `border-inline-start-width` 的词序,也会和已有 `border-x-width:` 模型分裂。

## 已确认方向: Radius

执行合同见 [`v00.05-border-radius-family-migration.md`](../specs/v00.05-border-radius-family-migration.md)。本节保留讨论摘要和设计理由。

Radius 未来改成 `radius-*` 家族。CSS 的 `border-radius`、physical/logical corner longhand 等属性,在 TeaCSS 词汇层都归到 `radius-*` 下。`radius-t:` / `radius-s:` 等 side token 是 TeaCSS 自己的 side-to-corners shorthand,输出两个浏览器已支持的 corner longhand。

旧 `rounded-*` 写法和 direct `border-*-radius:` 写法不保留兼容 alias。因为 TeaCSS 仍处于 pre-1.0 阶段,实现时可以直接迁移 Storybook、vocabulary、skills、测试和示例中的公开写法。

### Radius 摘要

| 输出范围 | 候选 canonical | 当前实现 |
| --- | --- | --- |
| `border-radius` | `radius:` | `rounded:` |
| physical side corner pair | `radius-t:` / `radius-r:` / `radius-b:` / `radius-l:` | `rounded-t:` / `rounded-r:` / `rounded-b:` / `rounded-l:` and direct `border-*-radius:` |
| physical corner radius | `radius-tl:` / `radius-tr:` / `radius-bl:` / `radius-br:` | `rounded-tl:` / `rounded-tr:` / `rounded-bl:` / `rounded-br:` |
| logical side corner pair | `radius-s:` / `radius-e:` / `radius-u:` / `radius-d:` | `rounded-bs:` / `rounded-be:` / `rounded-is:` / `rounded-ie:` and direct logical radius tokens |
| logical corner radius | `radius-ss:` / `radius-se:` / `radius-es:` / `radius-ee:` | `rounded-bs-is:` / `rounded-bs-ie:` / `rounded-be-is:` / `rounded-be-ie:` |

`radius-t:`、`radius-r:`、`radius-b:`、`radius-l:`、`radius-s:`、`radius-e:`、`radius-u:`、`radius-d:` 是 radius 家族批准的 shorthand。它们输出自己拥有的两个 corner longhand,并且会把双值和 slash syntax 拆给对应 corner,例如 `radius-t:[10px_28px]`、`radius-u:[10px_28px/16px_32px]`。

Logical side radius 使用 v00 logical edge shorthand:`radius-s:` / `radius-e:` / `radius-u:` / `radius-d:`。`s/e` 表示 inline-start / inline-end,`u/d` 表示 block-start / block-end。不新增 `radius-x:` / `radius-y:` pair,不使用 `radius-x-start:` / `radius-x-end:` / `radius-y-start:` / `radius-y-end:` 作为 canonical,也不使用 CSS logical-side 缩写 `radius-is:` / `radius-ie:` / `radius-bs:` / `radius-be:` 作为 canonical。

这个结论沿用短码白名单:`radius-t:` / `radius-r:` / `radius-b:` / `radius-l:` 使用常见 physical side 短码,`radius-s:` / `radius-e:` / `radius-u:` / `radius-d:` 使用 logical edge 短码,`radius-ss:` / `radius-se:` / `radius-es:` / `radius-ee:` 使用 CSS logical corner 属性名里的 start/end pair。

### Radius 移除项

| 现有或候选 token | 处理方向 |
| --- | --- |
| `rounded:` / `rounded-t:` / `rounded-tl:` 等现有 rounded token | pre-1.0 移除,不保留 alias |
| `border-top-radius:` / `border-block-start-radius:` 等 direct radius token | pre-1.0 移除,不保留 alias |
| `border-y-start-radius:` / `border-x-end-radius:` 等中间形态 | 不新增,不作为 canonical |
| `radius-xs:` / `radius-xe:` / `radius-ys:` / `radius-ye:` | 移除,用 `radius-s:` / `radius-e:` / `radius-u:` / `radius-d:` |
| `radius-us:` / `radius-ue:` / `radius-ds:` / `radius-de:` | 移除,用 `radius-ss:` / `radius-se:` / `radius-es:` / `radius-ee:` |
| `radius-x-start:` / `radius-x-end:` / `radius-y-start:` / `radius-y-end:` | 不新增,用 `radius-s:` / `radius-e:` / `radius-u:` / `radius-d:` |
| `radius-inline-start:` / `radius-inline-end:` / `radius-block-start:` / `radius-block-end:` | 不作为 canonical,用 `radius-s:` / `radius-e:` / `radius-u:` / `radius-d:` |
| `radius-is:` / `radius-ie:` / `radius-bs:` / `radius-be:` | 不作为 canonical,用 `radius-s:` / `radius-e:` / `radius-u:` / `radius-d:` |
| `rounded-bs:` / `rounded-be:` / `rounded-is:` / `rounded-ie:` | pre-1.0 移除,不保留 alias |
| `rounded-bs-is:` / `rounded-bs-ie:` / `rounded-be-is:` / `rounded-be-ie:` | pre-1.0 移除,不保留 alias |
| `rounded-x:` / `rounded-y:` | pre-1.0 移除,不保留 alias,不提供 direct replacement |
| `radius-x:` / `radius-y:` | 不新增,不作为 canonical |

## 仍待确认的问题

- Border line 是否直接进入独立 spec,以及是否和 radius 分开实现。
- Scroll、overflow、gradient、position 等其他家族是否也需要家族级 axis vocabulary;不能从 spacing、sizing、border、inset 或方向码词典自动外推。
- 其他已实现或候选家族是否采用 `s` / `e` / `u` / `d` logical edge 方向码;已迁移的 spacing、inset、radius 仍按对应 spec 执行。
- 后续进入其他家族实现阶段时,仍需要同步 rule matcher、normalization、Storybook sidebar/docs、vocabulary 文档、agent skill 文档和相关测试。

## 设计守则

- 只选一套 canonical。旧写法是否保留必须显式决定;spacing、sizing、radius 已决定不保留旧写法兼容 alias。
- 保持 token 词序尽量贴近 CSS 属性词序,例如 `border-x-start-width:` 对应 `border-inline-start-width`;radius 例外归入 `radius-*` 词汇边界。
- 经审查的 shorthand 可以保留或新增,例如 `p-t:`、`m-t:`、`w:`、`h:`、`radius-t:`;但 shorthand 需要逐属性族确认。
- 方向码以 [`direction-codes.md`](direction-codes.md) 为集中参考:`t` / `r` / `b` / `l` 表示 physical side,`x` / `y` 表示 logical axis,`s` / `e` / `u` / `d` 表示 logical edge。物理方向必须用 `t/r/b/l` 或完整物理属性名,并避免 `b` 同时承担 bottom 和 block。
- 不让局部 `x/y` 语义污染 transform、touch-action、resize 等已有 CSS 语义。
- 文档中必须区分"当前实现"、"已固化 spec"和"候选 canonical",避免把讨论稿误当成已发布语法。
