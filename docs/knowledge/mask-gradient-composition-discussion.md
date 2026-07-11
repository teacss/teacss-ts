# Mask 渐变可组合讨论

> 状态：讨论中；stop canonical syntax 已按 [`v00.56-mask-stop-explicit-fields.md`](../specs/v00.56-mask-stop-explicit-fields.md) 完成 expand/migrate，value-bearing typed setup shorthand 已批准移除，旧 stop alias 的 contract 尚待单独批准；多层 composition 仍未定稿。

## 讨论范围

本文讨论两组互相关联的问题：

1. `mask-linear`、`mask-radial`、`mask-conic` 如何组成多层 `mask-image`。
2. 占用 linear 插槽的 edge mask 如何把方向、stop、颜色和位置表达清楚。
3. `mask-linear`、`mask-radial`、`mask-conic` 的 `from / via / to` stop 如何采用与 edge mask 相同的“索引 + 显式字段”结构。

本文是知识库中的讨论记录，不是实施合同。下文保留 stop 命名的选择上下文；当前实现合同以对应 spec 和测试为准。

Stop 公共语法的可执行目标、兼容阶段、迁移映射和验收条件以 [`v00.56-mask-stop-explicit-fields.md`](../specs/v00.56-mask-stop-explicit-fields.md) 为准；本文继续保留选择理由与未决的多层 composition 讨论。

## 当前状态

这三个 token 已经可以跨类型组合：

```html
<div class="mask-linear mask-radial mask-radial-at:center mask-conic mask-conic-at:center"></div>
```

当前引擎固定生成三个插槽，顺序为 `linear → radial → conic`，并统一使用 `mask-composite:intersect`。未启用的插槽由不改变结果的全白遮罩占位。

当前能力边界：

- 每种类型只有一个插槽，因此同一种类型不能重复叠加。
- 三种类型的先后顺序固定，token 的书写顺序不能改变遮罩层顺序。
- 所有层统一采用 `intersect`，不能独立描述相邻层之间的 composite 运算。
- `mask-t-*`、`mask-r-*` 等边缘遮罩会占用 linear 插槽，因此会与 `mask-linear` 共享状态。
- `mask-g:*` 是另一套单层生成器。同一表面只能选择一种类型；它与本引擎混用时由后出现的来源生效。

因此，“让三种 mask 渐变可组合”不能只理解为跨类型共存，因为这一点已经支持。需要继续确认的是：是否要支持同类型重复、任意顺序和独立 composite。

### Typed gradient 激活合同

三个 typed gradient 的 setup token 只保留 bare activator：`mask-linear`、`mask-radial` 和 `mask-conic`。`mask-radial-at:<position>`、`mask-conic-at:<position>` 与各类型的 indexed stop fields 继续保留。

`mask-linear:<angle>`、`mask-radial:<shape|size>` 和 `mask-conic:<angle>` 已移除，因为 value-bearing setup token 没有在名称中说明它设置的是 direction、shape、size 还是 start angle。此次移除不引入替代 token；后续若需要重新开放这些字段，必须先设计带显式 field 的独立公共合同。

## Edge mask 当前命名问题

当前 edge mask 使用以下形式：

```txt
mask-<direction>-<from|to>:<color-or-position>
```

其中 `direction` 只提供 physical 方向和 physical pair：

```txt
t r b l x y
```

`from` / `to` 各自同时承载两个不同字段：

```html
<div class="mask-t-from:black mask-t-from:20% mask-t-to:transparent mask-t-to:80%"></div>
```

当前解析器根据值的形状判断它是颜色还是位置。百分比和 spacing 数字直接进入 position；其他值先进入共享颜色解析器，只有颜色解析失败后才尝试 position。由于颜色解析器接受 `$var`、任意值和 raw passthrough，这些形式在当前行为中优先归入 color，而不是一个真正中立的 color/position 二选一。这样能够用同一前缀组合两个字段，但存在以下问题：

- token 名本身不能说明它设置的是 color 还是 position。
- `$var`、任意值和未来扩展值依赖 color-first 解析优先级，阅读代码时无法只看 token 判断字段归属。
- 当前命名无法明确表达“这个 `$var` / 任意值就是 position”；新增显式 position field 可能同时构成能力扩展，不能只按重命名处理。
- 同一个 `from` / `to` 前缀实际拥有两条独立 merge 维度，公共名称没有暴露这个事实。
- 自动补全、诊断、Storybook 分组和 LLM 生成都必须解释“同一个前缀接受两类互不相同的值”。
- `from` / `to` 是渐变行进方向，不是 TeaCSS 的 logical start/end 方向码；在 edge family 中混合方向词和 stop 词会增加阅读成本。

这个问题与多层 composition 属于同一主题，因为 edge mask 会生成 directional linear gradients，并占用 `--T-mask-linear` 插槽。命名优化可以让 edge stop 字段更明确，但不会单独解决 edge mask 与普通 `mask-linear` 的插槽竞争。

## 已确认方向：0 / 1 stop + 显式字段

Edge stop 已确认保持 `0 / 1`，目标 token 结构为：

```txt
mask-<direction>-<stop>-<field>:<value>
```

四个结构段各自只表达一个维度：

| 结构段 | 候选值 | 含义 |
| --- | --- | --- |
| `direction` | `t` / `r` / `b` / `l` | 一条 physical edge gradient |
| `direction` | `x` / `y` | 同时设置一对 physical edge gradients |
| `stop` | `0` | 当前的 `from` stop，即 gradient list 中的第一个 stop |
| `stop` | `1` | 当前的 `to` stop，即 gradient list 中的第二个 stop |
| `field` | `color` | stop 的颜色 / alpha |
| `field` | `position` | stop 的 `<length-percentage>` 位置 |

候选完整矩阵：

| 范围 | stop 0 color | stop 0 position | stop 1 color | stop 1 position |
| --- | --- | --- | --- | --- |
| top | `mask-t-0-color:` | `mask-t-0-position:` | `mask-t-1-color:` | `mask-t-1-position:` |
| right | `mask-r-0-color:` | `mask-r-0-position:` | `mask-r-1-color:` | `mask-r-1-position:` |
| bottom | `mask-b-0-color:` | `mask-b-0-position:` | `mask-b-1-color:` | `mask-b-1-position:` |
| left | `mask-l-0-color:` | `mask-l-0-position:` | `mask-l-1-color:` | `mask-l-1-position:` |
| physical x pair | `mask-x-0-color:` | `mask-x-0-position:` | `mask-x-1-color:` | `mask-x-1-position:` |
| physical y pair | `mask-y-0-color:` | `mask-y-0-position:` | `mask-y-1-color:` | `mask-y-1-position:` |

现有形式与目标结构的对应关系：

| 当前 token | 目标 token | 字段 |
| --- | --- | --- |
| `mask-t-from:black` | `mask-t-0-color:black` | top gradient stop 0 color |
| `mask-t-from:20%` | `mask-t-0-position:20%` | top gradient stop 0 position |
| `mask-t-to:transparent` | `mask-t-1-color:transparent` | top gradient stop 1 color |
| `mask-t-to:80%` | `mask-t-1-position:80%` | top gradient stop 1 position |
| `mask-x-from:$fade` | `mask-x-0-color:$fade` | 按当前 color-first 解析行为保留输出；若作者需要 position，必须显式改用候选 `mask-x-0-position:$fade` |

完整的 top edge fade 候选写法：

```html
<div
  class="mask-t-0-color:black mask-t-0-position:20% mask-t-1-color:transparent mask-t-1-position:80%"
></div>
```

使用默认位置时可以只写颜色：

```html
<div class="mask-t-0-color:black mask-t-1-color:transparent"></div>
```

这组名称的目标不是让 token 最短，而是让每个 token 在没有解析值的情况下仍能唯一确定写入的状态槽。

### 0 / 1 的精确定义

`0` / `1` 是 edge family 内固定的两个 stop slot，不是物理方向码，也不是百分比：

- `0` 必须严格等价于当前 `from`。
- `1` 必须严格等价于当前 `to`。
- 第一阶段不因为使用数字就自动提供 `2`、`3` 或 `via`。
- `mask-t` / `mask-r` / `mask-b` / `mask-l` 中，stop 1 位于 token 所命名的目标 edge；stop 0 位于 gradient 的起点。
- `mask-x` 同时展开为 left 和 right gradients；`mask-y` 同时展开为 top 和 bottom gradients。同一个 stop/field 值写入这一对 gradient 的对应状态槽。

按当前行为，默认值是：

| stop | 默认 color | 默认 position |
| --- | --- | --- |
| `0` / 当前 `from` | `black` | `0%` |
| `1` / 当前 `to` | `transparent` | `100%` |

实施已确认方向时，推荐保持这些默认值不变，把“命名迁移”和“视觉默认值调整”分成两个决定。否则同一次公共语法迁移还会暗中改变未完整填写四个字段的输出。

### Color 与 position 的值域

显式 field 应取消 color / position 的值类型推断：

```txt
mask-t-0-color:<color>
mask-t-0-position:<length-percentage>
```

建议未来 spec 分别列出两个值域，并区分“保留现有能力”与“因显式字段而新增的能力”：

- `color` 复用当前 mask stop 的颜色解析能力，包括 TeaCSS palette、CSS color、透明度修饰、`$var` / fallback 和任意颜色。
- `position` 至少保留当前稳定的百分比和 spacing 数字能力。
- 如果 `position` 进一步接受完整 `<length-percentage>`、`$var` 和任意值，这是显式 position field 可能带来的能力扩展，必须在 spec 中单独批准并测试，不能伪装成纯重命名。
- 一个 color token 只写 color 状态；一个 position token 只写 position 状态。
- `mask-t-0-color:$fade` 不再需要猜测 `$fade` 的运行时类型。
- 无法进入目标字段值域的 token 应当不匹配或产生明确诊断，不能再静默回退到另一个字段。

这只是候选边界。精确允许哪些 raw CSS 值、global keyword 和 fallback 组合，需要在实现前的 spec 中逐项固定，不能由本文直接扩展现有公共语法。

### 激活与生成边界

候选字段 token 应继续沿用当前 edge mask 的激活方式：任意一个合法 edge field token 都会建立 edge gradient assembly，并让其余未填写字段使用默认值。本文不提议新增 `mask-edges:` 或 bare `mask-t` token。

命名改变后，底层仍然是四个 physical edge gradient 插槽：

```txt
top right bottom left
```

`x` / `y` 是批量写入这四个插槽的 pair shorthand，不是额外的第五、第六个 gradient。这个边界必须继续体现在 merge 规则中。

### Merge、条件与 important

未来 spec 应把 merge identity 明确拆成：

```txt
physical edge set × stop × field × condition scope
```

由此得到以下预期：

- `mask-t-0-color:*` 与 `mask-t-0-position:*` 不冲突，因为 field 不同。
- 同一方向、同一 stop、同一 field 在相同条件范围内遵循 later-wins。
- `mask-x-*` 覆盖 left + right，`mask-y-*` 覆盖 top + bottom；axis token 与 single-edge token 的覆盖关系继续遵循当前 broad/specific merge 语义。
- 颜色覆盖不能误删同一 stop 的位置，位置覆盖也不能误删颜色。
- `@condition` 和 `!` 继续走 TeaCSS 统一管线，不为 edge mask 建立特殊规则。

需要在未来测试中直接固定的代表场景：

```txt
mask-t-0-color:red mask-t-0-color:blue
mask-t-0-color:red mask-t-0-position:20%
mask-x-0-color:red mask-l-0-color:blue
mask-l-0-color:red mask-x-0-color:blue
mask-y-1-position:80% mask-t-1-position:60%
mask-t-0-color:black@hover mask-t-1-color:transparent@hover
mask-x-0-color:black! mask-l-0-color:transparent
```

本文暂不把这些例子的最终 merge 字符串写成已批准合同；它们是后续 spec 必须逐项回答的场景。

### 与通用 gradient stop 的关系

TeaCSS 通用 gradient stop 已采用显式字段：

```txt
g-0-color:
g-0-position:
g-0-angle:
```

目标结构与它保持“索引和字段分别占一个 dash-delimited segment”的结构一致，但索引范围不同：

- 通用 gradient 使用 `0` 到 `9`，默认端点是 `0` 和 `9`。
- edge mask 当前只有两个固定 stop，目标结构使用 `0` 和 `1`。

`0` / `1` 的优点是准确表达一个二元 stop pair，也直接对应当前 `from` / `to`。风险是使用者可能从通用 gradient 推断 edge mask 的终点也应是 `9`，或误以为 `2` 以后已经存在。

由于已经确认 `0` / `1`，文档、autocomplete 和诊断都必须明确：这是 edge family 局部的二元 slot，不是通用 10-stop scale。未来即使需要多 stop edge mask，也必须重新讨论，不能因为语法上出现数字就静默开放 `2+`。

## 迁移讨论

把 edge mask 的 `mask-*-from/to:` 替换为 `mask-*-0/1-color/position:`，以及把 typed mask gradient 的 `from/via/to` 替换为索引化字段，都是公共语法变化，不能只改规则正则。需要在实现前选择迁移策略。

### 方案 A：expand → migrate → contract

1. Expand：临时同时识别旧语法与新语法，但 autocomplete、Storybook 和新文档只推荐新语法。
2. Migrate：迁移仓库内 stories、tests、generated vocabulary、README、knowledge、skills 和示例；为可机械判断的旧 token 提供检查或转换工具。
3. Contract：确认仓库与已知使用面不再依赖旧语法后，再单独批准移除 `from/to` alias。

优点是中间状态可发布、可回退。缺点是过渡期存在两套公共拼写，会降低 TeaCSS 的可预测性，所以旧 alias 不应永久保留。

### 方案 B：一次性 breaking migration

在一个明确标记的 breaking change 中同时替换实现、测试和全部文档，不保留 alias。

优点是公共词汇立即回到单一形态。缺点是现有项目中的旧 class 会直接失效，而且纯字符串替换无法可靠处理所有依赖旧解析器和 theme 决定字段的 token。

### 自动迁移的边界

以下值可以较可靠地机械迁移：

```txt
mask-t-from:red-500  -> mask-t-0-color:red-500
mask-t-from:20%      -> mask-t-0-position:20%
mask-l-to:4          -> mask-l-1-position:4
mask-linear-from:black       -> mask-linear-0-color:black
mask-radial-via:50%          -> mask-radial-1-position:50%
mask-conic-to:75%            -> mask-conic-2-angle:75%
```

以下值按当前 color-first 行为会进入 color，因此兼容迁移应先保持这个已实现结果：

```txt
mask-t-from:$fade              -> mask-t-0-color:$fade
mask-x-to:[var(--stop)]        -> mask-x-1-color:[var(--stop)]
mask-y-from:[--custom-value]   -> mask-y-0-color:[--custom-value]
mask-linear-from:$fade         -> mask-linear-0-color:$fade
mask-conic-via:$sweep          -> mask-conic-1-color:$sweep
```

迁移工具不应凭新的命名意图重解释旧 token。它应复用旧规则和项目 theme 来判定实际输出；如果无法加载同一解析上下文，就输出待人工确认项，而不是自行猜测。作者若原本希望 `$var` / 任意值表达 position，应在迁移后显式改成新的 `*-position:` 形式；这属于采用新增能力，不是保持旧输出。

## 命名备选

以下备选保留为选择依据，但不再作为当前 edge stop 的目标命名。

### 备选一：保留 from / to，增加显式字段

```txt
mask-t-from-color:black
mask-t-from-position:20%
mask-t-to-color:transparent
mask-t-to-position:80%
```

优点是与当前词义连续，迁移关系直观，也不会与通用 gradient 的数字范围产生混淆。缺点是名称更长，并继续使用 `from/to` 这组依赖 gradient 行进方向理解的术语。

### 备选二：使用 0 / 9

```txt
mask-t-0-color:black
mask-t-9-color:transparent
```

优点是与通用 gradient 的默认端点一致。缺点是 edge mask 实际没有 1 到 8 的 stop，`9` 会暗示一个并不存在的十槽模型，也不直接表达当前只有两个固定 stop。

### 备选三：继续使用值推断

保留 `mask-t-from:*` / `mask-t-to:*`，只改文档和 Storybook 展示。

优点是不产生迁移成本。缺点是无法从名称区分 color / position，`$var` 和任意值的字段歧义仍然存在，因此没有解决本次讨论的核心问题。

### 备选四：复用全局 g stop

先选择 edge mask，再使用 `g-0-color:*` / `g-9-position:*` 设置 stop。

优点是 stop 词汇表只有一套。缺点是会把 edge mask、background gradient、border gradient 和普通 mask gradient 的状态作用域混在一起，难以定义覆盖与组合关系，不适合作为当前方向。

## 已确认的 edge stop 命名

在尚未批准实施的前提下，已确认使用以下目标结构：

```txt
mask-<t|r|b|l|x|y>-<0|1>-<color|position>:<value>
```

理由：

- 方向、stop 和字段三组信息都显式存在于 token 名中。
- `0` / `1` 与当前二元 `from` / `to` 一一对应。
- color 与 position 可以独立补全、校验、合并和覆盖。
- `$var` 与任意值不再需要通过值形状猜字段。
- `x/y` pair 仍能沿用现有 physical direction contract。

这个已确认决定首先锁定 edge mask。下面按照同一结构原则，为 `mask-linear`、`mask-radial` 和 `mask-conic` 提出 typed mask gradient stop 命名设计；它不会改变通用 `g-0…g-9` 词汇。

## Typed mask gradient stop 命名设计

### 当前问题

`mask-linear`、`mask-radial` 和 `mask-conic` 当前使用 `from / via / to`，并与旧 edge mask 一样让一个前缀同时承载 color 和 stop location：

```txt
mask-linear-from:black
mask-linear-from:20%
mask-radial-via:transparent
mask-radial-via:50%
mask-conic-to:black
mask-conic-to:75%
```

因此它们存在同一组问题：字段需要根据 value 推断、color 与 location 的 merge identity 没有出现在名称中、`$var` 和任意值优先进入 color，而且 autocomplete 必须让同一个前缀接受多个不同值域。

### 设计范围

本节只设计 stop 子项命名。当前 gradient setup 与中心配置合同如下：

```txt
mask-linear
mask-radial
mask-radial-at:center
mask-conic
mask-conic-at:center
```

其中三个 bare token 选择并激活对应类型，两个 `*-at:` token 显式设置 gradient center。历史上的 value-bearing setup shorthand 已按“Typed gradient 激活合同”移除，不属于 stop 迁移的兼容 alias，也没有新别名替代。

目标是把 stop token 统一为：

```txt
mask-<gradient>-<stop>-<field>:<value>
```

其中 `gradient` 是 `linear` / `radial` / `conic`，`stop` 是固定索引，`field` 明确说明 value domain。

### 固定 0 / 1 / 2 stop

Typed mask gradient 当前最多有 `from / via / to` 三个 stop，因此设计使用三个固定 slot：

| stop | 当前名称 | 角色 | 默认 location | 是否始终进入 gradient list |
| --- | --- | --- | --- | --- |
| `0` | `from` | 第一个 endpoint | `0%` | 是 |
| `1` | `via` | 可选 middle stop | `50%` | 仅当任一 stop 1 field 被设置时 |
| `2` | `to` | 最后一个 endpoint | `100%` | 是 |

索引不能根据 `via` 是否存在而动态变化。也就是说：

- `0` 永远是第一个 stop。
- `1` 永远是可选 middle stop。
- `2` 永远是最后一个 stop。
- 没有 stop 1 时，gradient list 使用 `0 → 2`，不能把 stop 2 临时改名为 stop 1。
- 第一阶段不因为使用数字就自动提供 stop `3+`。

这与 edge mask 的 `0 / 1` 不冲突。数字表达的是“该 family 本地 stop list 中的顺序”，不是全局固定的 `from / to` 语义：edge mask 只有两个 slot，所以 `1` 是最后一个；typed mask gradient 有三个固定 slot，所以 `1` 是 middle，`2` 才是最后一个。

### 显式字段

Linear 和 radial color stop 的 location 使用 `position`：

```txt
mask-linear-0-color:
mask-linear-0-position:
mask-radial-0-color:
mask-radial-0-position:
```

Conic color stop 的 location 使用 `angle`：

```txt
mask-conic-0-color:
mask-conic-0-angle:
```

这里的“同样规则”指结构一致：`gradient + stop index + explicit field`，而不是强迫三个 gradient 使用相同 field 名。Conic stop 的 CSS domain 是 `<angle-percentage>`；使用 `angle` 能与已经实现的通用 gradient stop 合同保持一致：

```txt
g-0-position:  # linear / radial
g-0-angle:     # conic
```

不建议为 conic 使用 `mask-conic-0-position:`。`mask-conic-at:` 已经表示 gradient center，而 conic stop location 属于 angle domain；继续复用 `position` 会把 center position 和 color-stop angle 混在一起。当前也不提供 conic start-angle setup token。

### 完整目标矩阵

| Gradient | stop 0 | stop 1 | stop 2 |
| --- | --- | --- | --- |
| linear color | `mask-linear-0-color:` | `mask-linear-1-color:` | `mask-linear-2-color:` |
| linear location | `mask-linear-0-position:` | `mask-linear-1-position:` | `mask-linear-2-position:` |
| radial color | `mask-radial-0-color:` | `mask-radial-1-color:` | `mask-radial-2-color:` |
| radial location | `mask-radial-0-position:` | `mask-radial-1-position:` | `mask-radial-2-position:` |
| conic color | `mask-conic-0-color:` | `mask-conic-1-color:` | `mask-conic-2-color:` |
| conic location | `mask-conic-0-angle:` | `mask-conic-1-angle:` | `mask-conic-2-angle:` |

现有名称到目标名称的映射：

| 当前 token | 目标 token |
| --- | --- |
| `mask-linear-from:black` | `mask-linear-0-color:black` |
| `mask-linear-from:20%` | `mask-linear-0-position:20%` |
| `mask-linear-via:transparent` | `mask-linear-1-color:transparent` |
| `mask-linear-via:50%` | `mask-linear-1-position:50%` |
| `mask-linear-to:black` | `mask-linear-2-color:black` |
| `mask-linear-to:80%` | `mask-linear-2-position:80%` |
| `mask-radial-from:black` | `mask-radial-0-color:black` |
| `mask-radial-via:50%` | `mask-radial-1-position:50%` |
| `mask-radial-to:transparent` | `mask-radial-2-color:transparent` |
| `mask-conic-from:black` | `mask-conic-0-color:black` |
| `mask-conic-via:60%` | `mask-conic-1-angle:60%` |
| `mask-conic-to:transparent` | `mask-conic-2-color:transparent` |
| `mask-conic-to:75%` | `mask-conic-2-angle:75%` |

### 完整示例

Two-stop linear mask 使用 stop `0` 和 `2`：

```html
<div
  class="mask-linear mask-linear-0-color:black mask-linear-0-position:20% mask-linear-2-color:transparent mask-linear-2-position:80%"
></div>
```

Three-stop radial mask 显式启用 stop `1`：

```html
<div
  class="mask-radial mask-radial-at:center mask-radial-0-color:black mask-radial-1-color:transparent mask-radial-1-position:50% mask-radial-2-color:black"
></div>
```

Conic mask 使用 angle field 表达 color-stop location：

```html
<div
  class="mask-conic mask-conic-at:center mask-conic-0-color:black mask-conic-0-angle:0% mask-conic-1-color:transparent mask-conic-1-angle:50% mask-conic-2-color:black mask-conic-2-angle:100%"
></div>
```

### 默认值与 middle stop 激活

为避免命名迁移暗中改变视觉输出，目标结构应以当前默认值为基线：

| stop | 默认 color | linear / radial location | conic location |
| --- | --- | --- | --- |
| `0` | `black` | `0%` | `0%` |
| `1` | `transparent` | `50%` | `50%` |
| `2` | `transparent` | `100%` | `100%` |

Stop 1 继续是显式激活的 middle stop：

- 未出现任何 `mask-<gradient>-1-*` token 时，stop 1 不进入 gradient list。
- 出现 stop 1 color 或 location 中任意一个字段时，stop 1 进入 gradient list，缺少的另一个字段使用默认值。
- Stop 0 和 stop 2 是固定 endpoints；只设置其中一个字段时，其余 endpoint 字段仍使用默认值。
- 本设计不新增 `mask-<gradient>-<stop>:none`，也不自动允许 stop `3+`。

### 值域

目标 field 的建议值域：

| Field | 建议 domain | 说明 |
| --- | --- | --- |
| `color` | TeaCSS color grammar | palette、CSS color、透明度修饰、`$var` / fallback、任意颜色 |
| `position` | `<length-percentage>` | linear / radial stop location；当前数字和百分比能力必须保留，扩展值需要在 spec 中确认 |
| `angle` | `<angle-percentage>` | conic stop location；百分比与显式 angle 必须分别验证 |

显式字段取消 color-first 推断。`mask-conic-1-angle:$sweep` 明确表示 angle variable，而 `mask-conic-1-color:$sweep` 明确表示 color variable。

### Merge、条件与 important

Typed mask gradient stop 的 merge identity 应是：

```txt
gradient type × stop × field × condition scope
```

由此得到：

- 同一 gradient / stop / field 在相同条件范围内 later-wins。
- 同一个 stop 的 color 与 position/angle 不冲突。
- Stop 0、1、2 互不误删。
- Linear、radial、conic stop 状态互不覆盖，并继续占用各自固定 gradient slot。
- `@condition` 和 `!` 继续使用 TeaCSS 统一管线。
- Edge mask 与 `mask-linear` 仍在更高层竞争 linear slot；stop 重命名本身不解决这个 composition 冲突。

未来 spec 至少需要直接固定：

```txt
mask-linear-0-color:red mask-linear-0-color:blue
mask-linear-0-color:black mask-linear-0-position:20%
mask-radial-1-color:black mask-radial-1-position:50%
mask-conic-1-color:black mask-conic-1-angle:180deg
mask-linear-0-color:black@hover mask-linear-2-color:transparent@hover
mask-conic-0-angle:0deg! mask-conic-0-angle:30deg
```

### 与通用 gradient stop 的关系

三套 stop family 形成相同的结构，但保持各自明确的局部容量：

| Family | 固定 / 可用 stop | 说明 |
| --- | --- | --- |
| edge mask | `0 / 1` | 固定二元 edge fade，不开放 `2+` |
| typed mask gradient | `0 / 1 / 2` | `0` first、`1` optional middle、`2` last，不开放 `3+` |
| 通用 `g-*` gradient | `0…9` | 通用十槽 stop 系统，默认 endpoints 是 `0 / 9` |

一致性来自 token 结构和显式 field，而不是要求所有 family 拥有相同索引上限。每个 family 的索引容量必须由文档、autocomplete 和 matcher 明确限制。

## 需要定义的组合能力

| 能力 | 当前状态 | 需要讨论的问题 |
| --- | --- | --- |
| 跨类型共存 | 已支持 | 是否继续固定为三个语义插槽 |
| 同类型重复 | 不支持 | 一个类型如何拥有多个独立层 |
| 任意层顺序 | 不支持 | 顺序由索引、名称还是固定规则表达 |
| 层间 composite | 固定为 `intersect` | 是否允许每个层间关系独立设置 |

## 可能方向

以下名称只用于说明结构，不是语法提案。

### 方向一：保留三个固定类型插槽

继续维持 linear、radial、conic 各一个插槽，只明确现有组合契约。

优点：规则简单、合并结果稳定、CSS variable 数量固定。缺点：不能重复同类型，也不能自由排序。这适合只要求三种类型同时存在的场景。

### 方向二：使用统一的有序层插槽

每个层索引先选择类型，再设置该层的方向、形状、位置和 stops。层索引直接决定 `mask-image` 顺序。

优点：同类型可以重复，三种类型可以任意交错，顺序清楚。缺点：必须区分“层索引”和现有的“stop index”，否则两组数字会增加理解成本；固定最大层数也需要单独决定。

### 方向三：为每种类型增加索引

linear、radial、conic 分别拥有多个编号插槽。

优点：类型归属直观，现有组件词可以按类型延伸。缺点：不同类型之间仍缺少统一的排序模型；如果继续按类型分组输出，就不能表达 `linear → conic → linear`。

### 方向四：使用具名层

每个层由稳定名称标识，类型和组件都写入该名称对应的状态。

优点：层的含义比数字更清楚，后续修改某一层较稳定。缺点：任意名称会削弱自动补全、静态规则匹配和合并可预测性，也会提高 LLM 生成正确 token 的难度。

### 方向五：保留现有引擎，复杂场景使用完整值

常用场景继续使用三个固定插槽；需要重复类型或任意顺序时，直接设置完整 `mask-image` 值。

优点：不增加新的组件语法。缺点：复杂层不能继续复用 TeaCSS 的渐变组件 token，也无法逐层覆盖。

## 关键冲突

### 层索引与 stop index

当前渐变体系已经使用 stop index。若新增数字层索引，必须让两个维度在语法和 CSS variable 中都能一眼区分。例如，“第 2 层的第 5 个 stop”不能产生含义不明的连续编号。

### 层顺序与 token 合并

CSS 遮罩层的顺序会影响结果。若顺序依赖 class 的书写顺序，排序、合并或条件变体都可能改变输出；若顺序依赖固定索引，则需要定义空插槽、删除层和索引上限。

### `mask-composite` 的归属

多层 `mask-image` 与 `mask-composite` 是两组对齐的列表。需要明确 composite 是整组默认值、属于某一层，还是属于两个相邻层之间的关系；同时还要定义层被关闭后 composite 如何重新对齐。

### 边缘遮罩

边缘遮罩当前使用 linear 插槽。新模型必须选择：边缘遮罩继续占用普通 linear 层、成为独立层，或与可组合渐变引擎互斥。否则 `mask-linear` 和 `mask-t-0-color:*` 等 edge token 的覆盖关系仍不清晰。

### 与 `mask-g:*` 的关系

需要先决定可组合能力是扩展 `mask-linear` / `mask-radial` / `mask-conic`，还是归入独立的多层体系。若两套引擎都能生成多层 `mask-image`，必须避免同一表面出现两个相互竞争的层列表来源。

### 默认层与关闭语义

当前未启用类型使用全白遮罩占位。可变层数模型需要决定空层是继续生成中性遮罩、完全不进入列表，还是通过显式 token 关闭；这会同时影响层顺序和 composite 对齐。

## 评估标准

后续方案至少应满足：

- 同一个 token 集合始终生成确定的层顺序。
- 同类型重复与跨类型组合没有两套互相矛盾的规则。
- layer index 与 stop index 清晰分离。
- 单层、三类型固定组合和复杂多层场景的心智模型一致。
- 合并、条件变体和 `!` 不会暗中改变其他层。
- 与边缘遮罩、`mask-g:*`、`mask-image:*` 的覆盖边界可被直接说明和测试。
- Edge stop token 不读取 value 就能确定 color / position 字段。
- `0` / `1` 与 current `from` / `to`、默认值和 gradient 行进方向有唯一映射。
- `x/y` pair 与 single-edge token 的 merge 关系按 stop 和 field 独立计算。
- Typed mask gradient 的 `0 / 1 / 2` 不因 middle stop 是否存在而动态改义。
- Linear / radial 使用 position field，conic 使用 angle field，并与通用 gradient stop domain 对齐。
- Edge、typed mask gradient 和通用 gradient 的局部索引容量不同，但 token 结构保持一致。
- 迁移方案能复用旧解析上下文，或明确报告无法复现上下文的 token，不静默猜测。

## 当前待确认

### Edge stop 命名

已确认：edge family 使用 `0 / 1` 两个固定 stop，并接受它与通用 gradient `0 / 9` 默认端点的局部差异；`from / to`、`first / last` 和 `0 / 9` 不作为目标命名。

已按迁移 spec 确认并实施 expand/migrate：canonical position 接受明确的 `<length-percentage>`、`$var` 和任意值；旧 spelling 仅作为隐藏 alias 保留。Alias contract 仍待单独批准。

### Typed mask gradient stop 命名

已实施：

- Gradient setup 只保留 bare `mask-linear` / `mask-radial` / `mask-conic`；`mask-radial-at:`、`mask-conic-at:` 和 indexed stop fields 保留。
- Value-bearing setup shorthand 已移除，且没有引入替代 token。
- `mask-linear` / `mask-radial` 使用固定 `0 / 1 / 2` 和 `color / position` 字段。
- `mask-conic` 使用固定 `0 / 1 / 2` 和 `color / angle` 字段。
- `0` 对应 `from`，`1` 对应可选 `via`，`2` 对应 `to`。
- 不根据 `via` 是否存在动态改写 stop index，也不开放 `3+`。

这些命名、middle activation 和 field domain 已由迁移 spec 与直接测试锁定。仍待决定的只有旧 alias contract；它不改变 canonical syntax。

### 多层 composition

1. 主要目标只是保留三种类型同时存在，还是必须支持两个及以上相同类型？
2. 是否必须表达任意顺序，例如 `linear → conic → linear`？
3. 所有层共用 `intersect` 是否足够，还是每个层间关系都需要独立 composite？
4. 可组合能力应扩展现有 `mask-linear` / `mask-radial` / `mask-conic`，还是建立独立的有序层体系？
5. 边缘遮罩应当作为普通 linear 层参与排序，还是继续保持独立且与渐变层互斥？

在这些 composition 问题确认前，不调整 layer 模型、顺序或 composite；stop canonical syntax 的实现不授权扩大 composition 范围。
