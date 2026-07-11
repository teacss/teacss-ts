# Generated mask gradient 多层设计

> 状态：推荐方案，尚未实施。本文定义 `gradients` family 的目标设计；当前运行时仍使用单层 `mask-g:<type>`。实施前必须把本文转成可验收 spec，并同步 runtime、merge、autocomplete、Storybook、generated vocabulary、文档和 published skill。

## 结论

Generated mask gradient 改为三个可组合的固定 layer activator：

```txt
mask-g-linear
mask-g-radial
mask-g-conic
```

它们可以单独使用，也可以同时出现。多个 activator 不再互相覆盖，而是固定生成：

```css
mask-image:
  var(--T-g-mask-linear-layer, linear-gradient(#fff, #fff)),
  var(--T-g-mask-radial-layer, linear-gradient(#fff, #fff)),
  var(--T-g-mask-conic-layer, linear-gradient(#fff, #fff));
mask-composite: intersect;
```

固定顺序是 `linear → radial → conic`。未激活 layer 使用不改变 alpha 交集的全白 neutral mask。第一版不支持同类型重复、token 顺序改变 layer 顺序或逐边界 composite。

三个 activator 只负责选择 layer。Gradient components 和 stops 继续使用显式字段，并增加 family override，使每个 layer 能独立配置：

```txt
mask-g-linear-to:right
mask-g-linear-in:oklab
mask-g-linear-1-color:black
mask-g-linear-9-color:transparent

mask-g-radial-shape:circle
mask-g-radial-at:center
mask-g-radial-in:oklab
mask-g-radial-1-color:black
mask-g-radial-9-color:transparent

mask-g-conic-from:45deg
mask-g-conic-at:center
mask-g-conic-in:oklab
mask-g-conic-1-color:black
mask-g-conic-9-color:transparent
```

这不是 `mask-linear`、`mask-radial`、`mask-conic` typed engine 的重命名。Generated family 保持通用 `g-*` 的 `1…9` stops、surface fallback 和 component vocabulary；typed family 继续保持 `1/5/9` stops 与 `mask-*:[…]` 完整单槽参数。

## 要解决的问题

当前 generated mask gradient 使用：

```txt
mask-g:linear
mask-g:radial
mask-g:conic
```

三者都直接拥有完整 `mask-image`，因此同一 scope 内只能最后一个生效。虽然 `mask-g-*` components 和 stops 可以覆盖共享 `g-*` state，但它们只能配置最终胜出的一个 gradient。

只把三个 type selector 改成可共存还不够。如果 linear、radial、conic 同时读取同一套 mask-scoped stops，那么三个 layer 只能共享颜色、位置和 interpolation，无法表达常见组合：

- linear 从左向右衰减，同时 radial 只显示中心区域；
- radial 使用黑色到透明，conic 使用透明到黑色再到透明；
- linear 与 radial 在相同 index 使用不同位置；
- radial 与 conic 使用不同 center 或 interpolation。

真正的多层能力必须同时满足：

1. source activator 可加法组合；
2. 每个 family 有独立 state；
3. shared state 仍可复用，避免每层重复编写相同 stops；
4. layer 顺序和 composite 结果稳定，不依赖 class 字符串顺序；
5. 与 typed mask、edge mask 和任意 `mask-image` 的 source ownership 可以明确合并。

## 公共语法

### Activator

```txt
mask-g-linear
mask-g-radial
mask-g-conic
```

Activator 是唯一建立 generated mask source 的 token。Component 或 stop token 只写 state，不应单独生成 `mask-image`：

```txt
mask-g-linear-to:right       # 只配置，不激活
mask-g-linear                # 激活 linear layer
```

显式激活能避免仅为了预设变量而意外创建 mask，也与现有 `bg-g:<type>` / `border-g:<type>` 的“先选 type，再读 state”模型一致。

### Family components

每个名称只接受对该 gradient grammar 有意义的 component：

| Family | Setup components | Stop location field |
| --- | --- | --- |
| linear | `mask-g-linear-to:`、`mask-g-linear-in:` | `position` |
| radial | `mask-g-radial-shape:`、`mask-g-radial-at:`、`mask-g-radial-in:` | `position` |
| conic | `mask-g-conic-from:`、`mask-g-conic-at:`、`mask-g-conic-in:` | `angle` |

完整矩阵：

```txt
mask-g-linear-to:<direction|angle|arbitrary|$var>
mask-g-linear-in:<color-space|color-space-and-hue-method|$var>
mask-g-linear-<1…9>-color:<color>
mask-g-linear-<1…9>-position:<length-percentage>
mask-g-linear-<1…9>:none

mask-g-radial-shape:<shape-size-fragment|$var>
mask-g-radial-at:<position|$var>
mask-g-radial-in:<color-space|color-space-and-hue-method|$var>
mask-g-radial-<1…9>-color:<color>
mask-g-radial-<1…9>-position:<length-percentage>
mask-g-radial-<1…9>:none

mask-g-conic-from:<angle|$var>
mask-g-conic-at:<position|$var>
mask-g-conic-in:<color-space|color-space-and-hue-method|$var>
mask-g-conic-<1…9>-color:<color>
mask-g-conic-<1…9>-angle:<angle-percentage>
mask-g-conic-<1…9>:none
```

不接受 cross-domain token，例如：

```txt
mask-g-linear-shape:circle
mask-g-radial-from:45deg
mask-g-conic-5-position:50%
```

Family prefix 在部分 component 上看似冗长，例如只有 linear 会读取 `to`。仍保留完整 family prefix，因为它让 token 的 state owner、merge identity、autocomplete group 和 CSS custom property 都可以仅从名称确定，不需要记忆哪些 component 恰好不会被其他 layer 消费。

### Shared 与 surface state

现有公共 component 和 mask surface override 保留：

```txt
g-to:                 mask-g-to:
g-from:               mask-g-from:
g-shape:              mask-g-shape:
g-at:                 mask-g-at:
g-in:                 mask-g-in:
g-<1…9>-*:            mask-g-<1…9>-*:
```

它们不激活 layer。它们为 family override 提供 fallback，从而支持从“一次配置三层”逐步细化到“某层独立配置”。

每个最终字段使用固定优先级：

```txt
family override → mask surface override → shared g state → CSS default
```

例如 linear stop 1 color 的读取链是：

```css
var(
  --T-g-mask-linear-1-color,
  var(--T-g-mask-1-color, var(--T-g-1-color, transparent))
)
```

这个 scope 优先级与 token 书写顺序无关。相同 scope、相同 family、相同 field、相同 condition 内才使用 TeaCSS 通用的 important / later-wins 规则。

## Stop 合同

Generated family 继续使用 `1…9`，不收缩为 typed mask 的 `1/5/9`：

| Index | 默认位置 | 激活方式 |
| --- | --- | --- |
| `1` | `0%` | 默认 endpoint |
| `2` | `20%` | 任一该 index field 被设置 |
| `3` | `30%` | 任一该 index field 被设置 |
| `4` | `40%` | 任一该 index field 被设置 |
| `5` | `50%` | 任一该 index field 被设置 |
| `6` | `60%` | 任一该 index field 被设置 |
| `7` | `70%` | 任一该 index field 被设置 |
| `8` | `80%` | 任一该 index field 被设置 |
| `9` | `100%` | 默认 endpoint |

Linear/radial 使用 `position`；conic 使用 `angle`。`none` 只关闭目标 family 的目标 index。Family stop field 不得意外激活其他 family 的同 index。

Endpoint color 保持 generated gradient 的现有默认值 `transparent`。因此 activator 可以建立语法有效的 layer，但可见 mask 应显式提供 opaque/transparent colors。未激活 layer 的 neutral white mask 与已激活 layer 的 transparent stop default 是两个不同概念，不能共用一个默认变量。

## Composition 合同

### 固定顺序

无论 token 的书写顺序如何：

```txt
mask-g-conic mask-g-linear mask-g-radial
mask-g-linear mask-g-radial mask-g-conic
```

都生成：

```txt
linear → radial → conic
```

固定顺序比 class-order layer insertion 更适合 atomic CSS：生成结果可缓存、merge identity 稳定，作者和 LLM 不需要推断 CSS rule emission order。

### Composite

任一 generated activator 建立：

```css
mask-composite: intersect;
```

这与三个 neutral white slots 共同保证单层和多层使用同一 assembly。显式 `mask-composite:*` 仍可按现有 CSS property 规则覆盖整组 composite list，但第一版不增加 family 级或相邻 layer 级 composite token。

逐边界 composite 必须与可变 layer 顺序一起设计；只先增加一个 `mask-g-linear-composite:` 会让 token 指向哪个相邻边界变得不稳定，因此不进入本方案。

### 激活与 merge identity

三个 activator 的 merge identity 是：

```txt
generated-mask-source × gradient-family × condition-scope
```

结果：

- 不同 family activator 共存；
- 相同 family activator 去重；
- 不同 condition scope 共存；
- important 只影响对应 activator，不应删除其他 family；
- component identity 是 `family × component-or-stop-field × condition-scope`。

代表性 merge：

```txt
mask-g-linear mask-g-radial
→ 两者保留

mask-g-linear mask-g-linear
→ 一个 mask-g-linear

mask-g-linear-1-color:black mask-g-linear-1-color:transparent
→ 保留后者

mask-g-1-color:black mask-g-linear-1-color:transparent
→ 两者保留；family override 在生成值中优先
```

## Source ownership

Generated multi-layer source 与以下 source owner 互斥：

- `mask-image:*`；
- typed `mask-linear` / `mask-radial` / `mask-conic`；
- `mask-*:[…]` typed complete slot；
- directional edge mask `mask-t/r/b/l/x/y-*`。

同一 condition scope 内，两个完整 source family 按 important / later-wins 选择一个。绝不能把 generated slots 与 typed slots 的内部 custom properties 拼接成一个偶然可工作的混合结果。

因此：

```txt
mask-g-linear mask-g-radial mask-conic
```

不是三层 generated + typed conic，而是 generated source 与 typed source 竞争。需要三层 generated 时全部使用 `mask-g-*` family；需要 typed 完整单槽参数时全部使用 typed family。

这条边界保留两套系统的清晰职责：

| Generated `mask-g-*` | Typed `mask-*` |
| --- | --- |
| 与 `g-*` / surface state 复用 | mask 专用 state |
| 每个 family 支持 `1…9` | 每个 family 固定 `1/5/9` |
| 适合结构化生成与主题覆盖 | 适合紧凑 typed mask 与完整 bracket 单槽 |
| 无 complete-slot bracket | `mask-*:[…]` 是 complete-slot escape hatch |

## 完整示例

### 两层：linear × radial

```html
<div class="
  mask-g-linear
  mask-g-linear-to:right
  mask-g-linear-1-color:black
  mask-g-linear-9-color:transparent

  mask-g-radial
  mask-g-radial-shape:circle
  mask-g-radial-at:center
  mask-g-radial-1-color:black
  mask-g-radial-7-color:transparent
  mask-g-radial-7-position:70%
  mask-g-radial-9:none
"></div>
```

### 三层使用共享 endpoints，再覆盖 conic

```html
<div class="
  mask-g-linear mask-g-radial mask-g-conic
  mask-g-1-color:black
  mask-g-9-color:transparent

  mask-g-linear-to:bottom
  mask-g-radial-shape:circle
  mask-g-radial-at:center

  mask-g-conic-from:45deg
  mask-g-conic-at:center
  mask-g-conic-1-color:transparent
  mask-g-conic-5-color:black
  mask-g-conic-5-angle:50%
  mask-g-conic-9-color:transparent
"></div>
```

### Global → surface → family fallback

```html
<div class="
  mask-g-linear mask-g-radial
  g-1-color:gray-900
  g-9-color:transparent
  mask-g-1-color:black
  mask-g-radial-1-color:white
"></div>
```

最终 linear stop 1 使用 `black`；radial stop 1 使用 `white`；其他没有 family override 的 mask fields 读取 mask override，再读取 global state。

## 迁移

当前 type selector 迁移为 additive activator：

```txt
mask-g:linear  → mask-g-linear
mask-g:radial  → mask-g-radial
mask-g:conic   → mask-g-conic
```

不永久保留两套公开拼写。`mask-g:<type>` 表达“给一个 property 选择一个 value”，而 `mask-g-<family>` 表达“激活一个可组合 layer”；两者具有不同 merge 语义，长期并存会让同一个概念拥有两种 source ownership。

实施 spec 必须在以下迁移方式中明确选择一种：

1. 直接 breaking contraction：删除旧 selector，同时迁移仓库内所有使用面；
2. 单版本隐藏 alias：旧 selector 仅映射单个新 activator、不进入 autocomplete 或新文档，并在下一次 contraction 删除。

推荐直接 contraction。项目当前公共文档已经强调可预测的单一词汇，三个旧 token 的机械迁移无歧义；临时 alias 反而需要定义多个旧 selector 同时出现时是旧 last-wins 还是新 additive，增加不可见的兼容分支。

已有 `mask-g-to:*`、`mask-g-from:*`、`mask-g-shape:*`、`mask-g-at:*`、`mask-g-in:*` 和 `mask-g-<index>-*` 继续作为 mask surface fallback，不删除。需要 layer 独立值时新增 family override。

## 不采用的方案

### 只让三个 activator 共存，共用一套 mask state

拒绝。它不能让三层独立设置颜色、stop、center 和 interpolation，只是把同一套参数包装进三个函数。

### 复用 typed mask 的内部 slots

拒绝。Generated family 有 `1…9`、shared/surface fallback、stop `none` 和通用 interpolation；typed family 是 `1/5/9` 与完整 bracket slot。共享内部 state 会让两个公共合同互相泄漏。

### 按 class 顺序追加 layer

拒绝。Atomic rule emission order、merge 和 condition 会让最终顺序难以只从 class 字符串预测，也无法用固定 custom-property slots稳定组合。

### 第一版支持任意数量或同类型重复

拒绝。`mask-g-linear-2` 一类 layer index 会把 layer index 与 stop index 同时引入名称，显著提高误用和 merge 复杂度。先覆盖一层 linear、一层 radial、一层 conic 的主要需求。

### 第一版支持逐层 composite

拒绝。CSS `mask-composite` 运算符与 layer 边界相关，不只是某个 gradient family 的固有字段。没有任意顺序模型时增加 family composite 名称会形成错误抽象。

## 实施边界

后续 spec 应至少覆盖：

- 三 activator 的 CSS、固定 slots、neutral layer 与 `intersect`；
- activator additive merge、同 family 去重、condition 和 important；
- family → mask → global → default 的每个 component 与 stop fallback；
- family stop `1…9`、默认位置、`none` 和 cross-domain negative tests；
- generated source 与 typed/edge/arbitrary source 的双向 merge；
- 删除 `mask-g:<type>` 后的零残留审计；
- autocomplete、Storybook token reference、generated vocabulary 和 published skill；
- 真实浏览器检查单层、两层和三层 computed `mask-image`；
- 不修改 sizing 或 spacing rules。

本方案不授权当前回合实施 runtime，也不改变已经人工确认的 sizing/spacing 行为。
