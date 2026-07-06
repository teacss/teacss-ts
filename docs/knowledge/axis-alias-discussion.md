# x/y 轴向别名与家族局部语义

状态:design record / partially accepted

日期:2026-07-04

范围:这是一份词汇设计知识库,记录 `x/y` 轴向别名的原则、已固化结论、修订中 spec 和仍待拆分讨论的家族。已拆入 spec 的 spacing / sizing 行为以 [`v00.01-spacing-sizing-axis-aliases.md`](../specs/v00.01-spacing-sizing-axis-aliases.md) 为准。

## 核心结论

TeaCSS 不把 `x = inline`、`y = block` 定义成全局规则。

`x/y` 只能作为 family-local vocabulary 使用。每个 utility 家族必须单独判断 `x/y` 在该家族里是否成立,以及它表示 logical axis、physical axis、Cartesian axis,还是不应该使用。

这条原则避免把 `px:`、`mx:` 的先例误扩展成全语言规则,也避免破坏 transform、touch-action、resize 等 CSS 自身已有的 `x/y` 语义。

## Shorthand 原则

此前"不提供 shorthand"的假设作废。TeaCSS 可以为特定属性提供 shorthand,但 shorthand 必须按属性族逐个批准,不能从一个家族自动外推到另一个家族。

可接受 shorthand 的条件:

- 它表达的是一个稳定、常见、可预测的作者意图。
- 它不会隐藏多组互不相关的 CSS 输出。
- 它有清晰的 conflict / override 边界。
- 它能减少心智成本,而不是只追求字符最短。
- 同一行为仍然只选一套 canonical;旧写法是否保留 alias 必须逐项明确决定。

短码采用白名单策略:`t` / `r` / `b` / `l` 可在 physical side 语境中表示 top / right / bottom / left,`s` / `e` 可在已经批准的 logical start / end 语境中表示 start / end。除此之外,凡是 token 需要表达 `inline` 或 `block`,默认保留全写 `inline` / `block`,不缩成 `i` / `b` / `x` / `y` 或组合短码。尤其是 `b` 在 side shorthand 中表示 bottom,不表示 block。

## 家族状态

| 家族 | `x/y` 语义 | 状态 |
| --- | --- | --- |
| spacing | `x` / `y` 只表示 physical horizontal / vertical axis;logical spacing 使用 `padding-inline:` / `margin-block-start:` / `space-inline:` 等全写属性或显式 logical token | v00.01 修订中 |
| sizing | logical size 使用完整 `inline-size` / `block-size`;physical `w/h` 不变;移除 paired size shorthand | 已固化到 spec |
| border line / paint / width / style / color | 可使用 `border-x`、`border-y`、`border-x-start`、`border-y-end` 等家族局部 axis/edge 词汇 | 工作方案 |
| radius | 不再归入 `border-*`;改为 `radius-*`;logical side 使用 `inline-start` / `inline-end` / `block-start` / `block-end`;不提供 `x/y` pair;旧 `rounded-*` 和 direct `border-*-radius:` 不保留兼容写法 | 已拆成 draft spec |
| inset | 不使用 `x/y` 作为 canonical;logical inset 使用 `inset-inline:` / `inset-block-start:` 等全写属性 | v00.03 修订中 |
| transform | 继续表示 CSS transform 的 Cartesian/physical `x/y/z` | 不变 |
| touch-action / resize | 继续遵循 CSS 自身的 horizontal/vertical 或属性值语义 | 不变 |
| scroll / overflow / gradient / 其他边角相关家族 | 逐个讨论,不从 spacing、sizing、border 或 inset 自动外推 | 待讨论 |

实现层面上,这些都是 `presetStandard` 的词汇设计,不是 core parser 语法变化。

## 修订中: Spacing / Sizing

Spacing 和 sizing 的执行合同见 [`v00.01-spacing-sizing-axis-aliases.md`](../specs/v00.01-spacing-sizing-axis-aliases.md)。v00.01 已从原先的 logical `x/y` spacing 合同重开为 Draft。知识库只保留摘要:

- Padding / margin 的 `px:`、`py:`、`mx:`、`my:` 回到 physical pair 语义:`px:` / `mx:` 设置 left + right,`py:` / `my:` 设置 top + bottom。
- Child spacing 的 `space-x:` / `space-y:` 也回到 physical axis 语义:`space-x:` 设置 child left + right margin,`space-y:` 设置 child top + bottom margin;当前 logical child spacing 行为改由 `space-inline:` / `space-block:` 承接。
- Logical spacing 使用全写 CSS logical property token:`padding-inline:`、`padding-block:`、`padding-inline-start:`、`padding-inline-end:`、`padding-block-start:`、`padding-block-end:`;margin 同理使用 `margin-inline:`、`margin-block:`、`margin-inline-start:`、`margin-inline-end:`、`margin-block-start:`、`margin-block-end:`。
- `px-start:`、`px-end:`、`py-start:`、`py-end:`、`mx-start:`、`mx-end:`、`my-start:`、`my-end:` 不作为 canonical,后续实现应移除且不保留 alias。
- `pis:`、`pie:`、`pbs:`、`pbe:`、`mis:`、`mie:`、`mbs:`、`mbe:` 仍不保留兼容 alias。
- Physical spacing side 保持 `pt:`、`pr:`、`pb:`、`pl:`、`mt:`、`mr:`、`mb:`、`ml:`,不改成 `p-top:` 或 `m-right:`。
- `space-x:` / `space-y:` 保持 canonical,但只表示 physical child spacing;logical child spacing 使用 `space-inline:` / `space-block:`。不新增 `space-x-start:` 或 `space-y-end:`。
- Logical size 使用 `inline-size:`、`block-size:`、`min-inline-size:`、`max-inline-size:`、`min-block-size:`、`max-block-size:`;不使用 `x-size:` / `y-size:` 这一组 alias。
- Physical size 保持 `w:`、`h:`、`min-w:`、`max-w:`、`min-h:`、`max-h:`。
- `square:`、`min-square:`、`max-square:` 移除,不提供替代 shorthand;需要同时设置两轴时使用成对的 physical size token。
- `min-intrinsic-sizing:` 和 `interpolate-size:` 不变。

## 修订中: Inset

执行合同见 [`v00.03-inset-spacing-axis-migration.md`](../specs/v00.03-inset-spacing-axis-migration.md)。v00.03 已从原先的 `inset-x:` / `inset-y:` 实施合同重开为 Draft,目标是把 logical inset token 改回 CSS logical property 全写。

Inset 曾经同时包含 physical pair shorthand、physical edges、bare logical inline edges,以及 W3C logical longhand tokens:

- `inset-x:` 输出 `left` + `right`;`inset-y:` 输出 `top` + `bottom`。
- `top:`、`right:`、`bottom:`、`left:` 输出 physical edge。
- `start:`、`end:` 输出 `inset-inline-start` / `inset-inline-end`。
- `inset-inline:`、`inset-block:`、`inset-block-start:`、`inset-block-end:` 直接输出对应 W3C logical property。

最新修订方向保留 spacing ownership,但不再把 padding/margin 的 `x/y` shorthand 扩展到 inset。Inset 的 logical token 直接使用 CSS logical property 名称:

| CSS 输出属性 | 修订 canonical | 当前实现 / 旧 v00.03 |
| --- | --- | --- |
| `inset` | `inset:` | `inset:` |
| `inset-inline` | `inset-inline:` | `inset-x:` |
| `inset-block` | `inset-block:` | `inset-y:` |
| `inset-inline-start` | `inset-inline-start:` | `inset-x-start:`; older `start:` |
| `inset-inline-end` | `inset-inline-end:` | `inset-x-end:`; older `end:` |
| `inset-block-start` | `inset-block-start:` | `inset-y-start:` |
| `inset-block-end` | `inset-block-end:` | `inset-y-end:` |
| physical edges | `top:` / `right:` / `bottom:` / `left:` | 同左 |

这个方向的好处是:

- 让 inset token 与实际 CSS logical property 一致,降低 LLM 推断成本。
- 避免把 `x = inline`、`y = block` 从 padding/margin 扩散到 inset。
- 避免同时教 `start:`、`end:` 和 `inset-x-start:` / `inset-y-end:` 这几套旧写法。
- 保留 physical single-edge tokens,因为 `top:` / `right:` / `bottom:` / `left:` 已经足够清晰。
- 避免新增或保留 physical pair shorthand;需要 physical pair 时显式组合 `left:` + `right:` 或 `top:` + `bottom:`。

需要特别注意:当前实现中的 `inset-x:` / `inset-y:` 已经是 logical pair,但最新 v00.03 修订不再把它们作为 canonical。后续实现应移除这些兼容写法,改用 `inset-inline:` / `inset-block:`。

### Inset 候选移除项

| 现有或候选 token | 处理方向 |
| --- | --- |
| `start:` / `end:` | 移除,用 `inset-inline-start:` / `inset-inline-end:` |
| `inset-x:` / `inset-y:` | 移除,用 `inset-inline:` / `inset-block:` |
| `inset-x-start:` / `inset-x-end:` | 移除,用 `inset-inline-start:` / `inset-inline-end:` |
| `inset-y-start:` / `inset-y-end:` | 移除,用 `inset-block-start:` / `inset-block-end:` |
| physical pair shorthand with `x/y` | 不保留为 canonical;显式使用 physical edges |

## 工作方案: Border Line

Border 的痛点来自 logical side 名称过长,但需要把边框线和圆角拆开处理:

- `border-*` 只处理 border line / paint / width / style / color 等边框线词汇。
- radius 统一归入 `radius-*`,不再保留 `border-` 开头或 `rounded-*` 的 radius canonical。

Border line 可以采用 family-local axis-edge 模型:

| CSS 输出意图 | 候选 canonical | 当前实现 |
| --- | --- | --- |
| all sides | `border` / `border:` | `border` / `border:` |
| inline pair | `border-x` / `border-x:` | `border-x` / `border-x:` |
| block pair | `border-y` / `border-y:` | `border-y` / `border-y:` |
| inline-start edge | `border-x-start` / `border-x-start:` | `border-is` / `border-is:` |
| inline-end edge | `border-x-end` / `border-x-end:` | `border-ie` / `border-ie:` |
| block-start edge | `border-y-start` / `border-y-start:` | `border-bs` / `border-bs:` |
| block-end edge | `border-y-end` / `border-y-end:` | `border-be` / `border-be:` |
| physical edges | `border-t` / `border-r` / `border-b` / `border-l` | 同左 |

Width、style、color 采用 `border-<side>-<facet>:` 的顺序。`<side>` 可以是 `x`、`y`、`x-start`、`x-end`、`y-start`、`y-end`、`t`、`r`、`b`、`l`;`<facet>` 是 `width`、`style`、`color`。

推荐:

- `border-x-width:`
- `border-y-color:`
- `border-x-start-style:`
- `border-y-end-width:`
- `border-t-color:`

不推荐 `border-width-x-start:` / `border-color-y-end:`。虽然这种写法能把 facet 提前,但它不贴近 CSS `border-inline-start-width` 的词序,也会和已有 `border-x-width:` 模型分裂。

## 已确认方向: Radius

执行合同见 [`v00.05-border-radius-family-migration.md`](../specs/v00.05-border-radius-family-migration.md)。本节保留讨论摘要和设计理由。

Radius 未来改成 `radius-*` 家族。CSS 的 `border-radius`、`border-top-radius`、`border-block-start-radius`、`border-start-start-radius` 等属性,在 TeaCSS 词汇层都归到 `radius-*` 下。

旧 `rounded-*` 写法和 direct `border-*-radius:` 写法不保留兼容 alias。因为 TeaCSS 仍处于 pre-1.0 阶段,实现时可以直接迁移 Storybook、vocabulary、skills、测试和示例中的公开写法。

### Radius 摘要

| CSS 输出属性 | 候选 canonical | 当前实现 |
| --- | --- | --- |
| `border-radius` | `radius:` | `rounded:` |
| physical side radius | `radius-t:` / `radius-r:` / `radius-b:` / `radius-l:` | `rounded-t:` / `rounded-r:` / `rounded-b:` / `rounded-l:` and direct `border-*-radius:` |
| physical corner radius | `radius-tl:` / `radius-tr:` / `radius-bl:` / `radius-br:` | `rounded-tl:` / `rounded-tr:` / `rounded-bl:` / `rounded-br:` |
| logical side radius | `radius-inline-start:` / `radius-inline-end:` / `radius-block-start:` / `radius-block-end:` | `rounded-bs:` / `rounded-be:` / `rounded-is:` / `rounded-ie:` and direct logical radius tokens |
| logical corner radius | `radius-ss:` / `radius-se:` / `radius-es:` / `radius-ee:` | `rounded-bs-is:` / `rounded-bs-ie:` / `rounded-be-is:` / `rounded-be-ie:` |

`radius-t:`、`radius-r:`、`radius-b:`、`radius-l:`、`radius-inline-start:`、`radius-inline-end:`、`radius-block-start:`、`radius-block-end:` 是 radius 家族批准的 shorthand。它们需要承载 W3C side-radius shorthand 的能力,包括双值和 slash syntax,例如 `radius-t:[10px_28px]`、`radius-block-start:[10px_28px/16px_32px]`。

Logical side radius 使用完整 logical side 名称,即 `radius-inline-start:`、`radius-inline-end:`、`radius-block-start:`、`radius-block-end:`。不新增 `radius-x:` / `radius-y:` pair,不使用 `radius-x-start:` / `radius-x-end:` / `radius-y-start:` / `radius-y-end:` 作为 canonical,也不使用 `radius-xs:` / `radius-xe:` / `radius-ys:` / `radius-ye:` 或 CSS logical-side 缩写 `radius-is:` / `radius-ie:` / `radius-bs:` / `radius-be:` 作为 canonical。

这个结论沿用短码白名单:`radius-t:` / `radius-r:` / `radius-b:` / `radius-l:` 使用常见 physical side 短码,`radius-ss:` / `radius-se:` / `radius-es:` / `radius-ee:` 使用 start / end 短码;但任何直接写到 inline / block 的 side radius 都保留全写。

### Radius 移除项

| 现有或候选 token | 处理方向 |
| --- | --- |
| `rounded:` / `rounded-t:` / `rounded-tl:` 等现有 rounded token | pre-1.0 移除,不保留 alias |
| `border-top-radius:` / `border-block-start-radius:` 等 direct radius token | pre-1.0 移除,不保留 alias |
| `border-y-start-radius:` / `border-x-end-radius:` 等中间形态 | 不新增,不作为 canonical |
| `radius-x-start:` / `radius-x-end:` / `radius-y-start:` / `radius-y-end:` | 不新增,用 `radius-inline-start:` / `radius-inline-end:` / `radius-block-start:` / `radius-block-end:` |
| `radius-xs:` / `radius-xe:` / `radius-ys:` / `radius-ye:` | 不作为 canonical,用 `radius-inline-start:` / `radius-inline-end:` / `radius-block-start:` / `radius-block-end:` |
| `radius-is:` / `radius-ie:` / `radius-bs:` / `radius-be:` | 不作为 canonical,用 `radius-inline-start:` / `radius-inline-end:` / `radius-block-start:` / `radius-block-end:` |
| `rounded-bs:` / `rounded-be:` / `rounded-is:` / `rounded-ie:` | pre-1.0 移除,不保留 alias |
| `rounded-bs-is:` / `rounded-bs-ie:` / `rounded-be-is:` / `rounded-be-ie:` | pre-1.0 移除,不保留 alias |
| `rounded-x:` / `rounded-y:` | pre-1.0 移除,不保留 alias,不提供 direct replacement |
| `radius-x:` / `radius-y:` | 不新增,不作为 canonical |

## 仍待确认的问题

- Spacing v00.01 修订何时实现:把当前 logical `px:` / `py:` / `mx:` / `my:` 和 `space-x:` / `space-y:` 改回 physical axis,新增全写 logical spacing token 与 `space-inline:` / `space-block:`,并移除 `px-start:` / `mx-start:` 等兼容写法。
- Border line 是否直接进入独立 spec,以及是否和 radius 分开实现。
- Inset v00.03 修订何时实现:把当前 `inset-x:` / `inset-y:` logical pair 改回 `inset-inline:` / `inset-block:` 全写 token,并移除兼容 alias。
- Scroll、overflow、gradient、position 等其他家族是否也需要家族级 axis vocabulary;不能从 spacing、sizing、border 或 inset 自动外推。
- 一旦进入实现阶段,需要同步 rule matcher、normalization、Storybook sidebar/docs、vocabulary 文档、agent skill 文档和相关测试。

## 设计守则

- 只选一套 canonical。旧写法是否保留必须显式决定;spacing、sizing、radius 已决定不保留旧写法兼容 alias。
- 保持 token 词序尽量贴近 CSS 属性词序,例如 `border-x-start-width:` 对应 `border-inline-start-width`;radius 例外归入 `radius-*` 词汇边界。
- 经审查的 shorthand 可以保留或新增,例如 `pt:`、`mt:`、`w:`、`h:`、`radius-t:`;但 shorthand 需要逐属性族确认。
- `t` / `r` / `b` / `l` / `s` / `e` 属于已批准的常用短码;其他涉及 `inline` / `block` 的 token 默认全写,避免 `b` 同时承担 bottom 和 block。
- 不让局部 `x/y` 语义污染 transform、touch-action、resize 等已有 CSS 语义。
- 文档中必须区分"当前实现"、"已固化 spec"和"候选 canonical",避免把讨论稿误当成已发布语法。
