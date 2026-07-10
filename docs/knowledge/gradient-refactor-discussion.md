# 渐变体系现状

状态：当前实现；组件命名与 variable 契约已定稿

日期：2026-07-10

关联：

- [渐变装配规范](../specs/v00.01-gradient-assembly.md)
- [渐变表面组件规范](../specs/v00.02-gradient-surface-components.md)
- [Mask gradient 重构讨论](mask-gradient-refactor-discussion.md)

本文是 generated background/border gradient 的唯一当前状态总览。两个 spec 保存已实施合同，memory 保存长期决策；mask gradient 始终在独立文档中讨论。

## 1. 模型与能力边界

当前 generated gradient 体系服务于两个表面：

- `bg-g:*` 生成 `background-image`。
- `border-g:*` 生成 `border-image-source`，并提供 primitive `border-image-slice:1`。

支持六种类型：

```txt
linear
radial
conic
repeating-linear
repeating-radial
repeating-conic
```

每个表面当前只装配一层 generated gradient。Mask gradient 使用独立体系，不读取 background/border 的组件、色标、内部状态或覆盖关系。

当前装配路径：

```txt
类型 token 选择 gradient function
-> 组件与 stop token 写入共享或表面状态
-> 表面按 override -> shared -> default 读取
-> 生成 background-image 或 border-image-source
```

## 2. 公开语法总览

| 用途 | 全局共享 | Background | Border |
|---|---|---|---|
| 选择类型 | — | `bg-g:<type>` | `border-g:<type>` |
| 设置组件 | `g-<component>:<value>` | `bg-g-<component>:<value>` | `border-g-<component>:<value>` |
| 设置 stop 字段 | `g-<index>-<field>:<value>` | `bg-g-<index>-<field>:<value>` | `border-g-<index>-<field>:<value>` |
| 禁用 stop | `g-<index>:none` | `bg-g-<index>:none` | `border-g-<index>:none` |

`bg-g:` / `border-g:` 中 `g` 后面的冒号表示 generated gradient 类型入口；`bg-g-` / `border-g-` 中 `g` 后面的短横线表示表面覆盖层。两者前缀相近，但职责不同。

只有类型 token 生成最终渐变图像。组件与 stop token 只写入三层状态：共享 `g-*`、background `bg-g-*` 和 border `border-g-*`。

当前组件：

| 组件 | 适用类型 | 作用 |
|---|---|---|
| `g-to:<side-or-corner-or-angle>` | linear / repeating-linear | 线性方向或带单位角度 |
| `g-from:<angle>` | conic / repeating-conic | 锥形渐变起始角度 |
| `g-at:<position>` | radial / conic 及 repeating 类型 | 中心位置 |
| `g-shape:<shape-or-size>` | radial / repeating-radial | 径向形状或尺寸 |
| `g-in:<color-space>` | 全部类型 | 色彩插值空间 |

`g-to:*` 是 linear direction 的唯一入口，同时接受 `right`、`top-left` 等方向和 `45deg`、`0.5turn` 等角度。Indexed stop 的 `g-<index>-angle:*` 表达 conic stop 位置，不属于 linear direction 组件。

`g-in:*` 支持以下插值取值：

- 矩形色彩空间：`srgb`、`srgb-linear`、`display-p3`、`display-p3-linear`、`a98-rgb`、`prophoto-rgb`、`rec2020`、`lab`、`oklab`、`xyz`、`xyz-d50`、`xyz-d65`。
- 极坐标色彩空间：`hsl`、`hwb`、`lch`、`oklch`。
- 极坐标 hue method：`shorter`、`longer`、`increasing`、`decreasing`，例如 `g-in:oklch-longer`。
- 未写 `g-in:*` 时显式使用 `in oklab`。

五个组件使用统一的 CSS variable 契约：变量保存完整 CSS grammar fragment，规则不会在变量外补写 `to`、`from`、`at` 或 `in`。

| 组件 | Variable 示例 | Variable 保存的内容 |
|---|---|---|
| `g-to` | `g-to:$direction\|[to_right]` | `to right` 或 `45deg` |
| `g-from` | `g-from:$from\|[from_45deg]` | `from 45deg` |
| `g-at` | `g-at:$at\|[at_center]` | `at center` 或其他完整 position fragment |
| `g-shape` | `g-shape:$shape\|[circle_closest-side]` | radial shape/size fragment，不包含 `at`、position 或 `in` |
| `g-in` | `g-in:$in\|[in_oklab]` | `in oklab` 或包含 hue method 的完整 interpolation fragment |

变量示例：

```txt
g-to:$direction|[to_right]
g-from:$from|[from_45deg]
g-at:$at|[at_center]
g-shape:$shape|[circle_closest-side]
g-in:$in|[in_oklab]
```

多词 fallback 使用 bracket arbitrary syntax，将下划线还原为空格。普通字面量仍使用简写，例如 `g-from:45deg`、`g-at:center` 和 `g-in:oklab`；完整片段契约只约束 CSS variable 的内容。方向与角度继续共用 `g-to:`，不新增独立 `g-angle:`；`g-shape:` 不拆分 shape 与 size。

Token 中显式写出的 fallback 会校验组件片段边界：`g-to` 接受角度或带 `to` 的方向，`g-from` / `g-at` / `g-in` 分别要求 `from` / `at` / `in`，`g-shape` 拒绝属于独立组件的 `at` 与 `in`。CSS variable 的运行时内容无法静态校验，仍必须遵守同一契约。

`g-shape` 的合法内容只覆盖 radial shape 与 size，例如 `circle`、`closest-side`、`circle closest-side`、`40px 60%`。中心位置由 `g-at` 表达，插值方式由 `g-in` 表达。

示例：

```txt
bg-g:linear g-to:right g-0-color:teal-500 g-9-color:pink-500
bg-g:linear g-to:45deg g-in:oklch-longer g-0-color:teal-500 g-9-color:pink-500
border-g:radial border-g-shape:circle border-g-at:center
border-g:conic border-g-from:90deg
```

单独使用组件或 stop token 只写入内部状态，不会生成可见渐变。

## 3. 覆盖模型

每个表面按以下顺序读取组件和色标字段：

```txt
当前表面覆盖层
-> 全局共享层
-> 当前表面默认值或省略的 CSS 片段
```

例如：

```txt
g-to:right
bg-g-to:left
```

background 使用 `left`，border 继续使用共享的 `right`。全局层与两个表面覆盖层拥有独立状态，token 顺序不会改变表面覆盖层优先于全局层的读取关系。

与当前表面类型不相关的组件仍会写入状态，但不会进入该表面的最终 gradient。例如只有 `bg-g:linear` 时，`g-from:*` 对 background 不产生可见效果；该状态仍可能被同一元素上的 `border-g:conic` 读取。

## 4. Indexed stops

支持索引 `0` 至 `9`，字段与 index 使用独立的 dash segment：

```txt
g-<index>-color:<color>
g-<index>-position:<length-percentage>
g-<index>-angle:<angle-percentage>
g-<index>:none
```

表面覆盖使用同一结构：

```txt
bg-g-5-color:amber-400
bg-g-5-position:50%
border-g-5-angle:180deg
border-g-5:none
```

字段语义：

- `color` 设置颜色，并同时激活 linear/radial 的 `position` fragment 与 conic 的 `angle` fragment。
- `position` 接受长度、百分比或 CSS variable，只激活 linear/radial stop state。
- `angle` 接受角度、百分比或 CSS variable，只激活 conic stop state。
- Percentage 与 CSS variable 保持在显式指定的 domain，不进行跨字段推断。
- 同一 index 与 scope 中的 `position` 和 `angle` 可以共存。

默认与启用规则：

- Index `0` 与 `9` 默认启用，默认位置分别为 `0%` 与 `100%`。
- Index `1` 至 `8` 在写入任一有效字段后启用。
- 默认位置映射是 `0 -> 0%`、`1 -> 10%`、…、`8 -> 80%`、`9 -> 100%`；index `9` 固定承担终点，不表示 `90%`。
- 任意 index 都可以用 `g-<index>:none` 禁用；表面形式只影响对应表面。
- 表面字段按相同的 surface -> global -> default 顺序读取。
- 禁用后若某个表面少于两个 active stops，当前实现不会补齐 stop，最终 gradient 会保持无效。

普通两色渐变不需要显式位置：

```txt
bg-g:linear g-0-color:teal-500 g-9-color:pink-500
```

同一共享 index 可以同时服务不同类型的表面：

```txt
bg-g:linear
border-g:conic
g-5-position:20px
g-5-angle:180deg
```

background 的 index 5 使用 `20px`，border 的 index 5 使用 `180deg`。

## 5. 合并与冲突

- 同一 scope、condition 和 component 使用 later-token-wins。
- 同一 scope 中的 `g-to:right` 与 `g-to:45deg` 属于同一个 linear direction 组件。
- 全局层、background 覆盖层与 border 覆盖层互不删除。
- 同一 scope、index 和 field 使用 later-token-wins。
- 同一 index 的 `color`、`position` 与 `angle` 是不同 field，可以共存。
- `none` 与同一 scope 和 index 的全部字段冲突，later-token-wins。
- Background 与 border 的组件和 source state 相互独立。
- 同一表面的 generated gradient type 后写覆盖先写。

代表性结果：

| Tokens | Background | Border |
|---|---|---|
| `g-5:none bg-g-5-color:red-500` | index 5 启用，red | index 5 禁用 |
| `g-5-color:red-500 bg-g-5:none` | index 5 禁用 | index 5 启用，red |
| `g-5-color:red-500 bg-g-5-color:blue-500` | index 5 启用，blue | index 5 启用，red |

## 6. 输出与内部状态

- Generated gradient type token 负责最终 `background-image` 或 `border-image-source` 装配。
- 组件与 stop token 只写实现拥有的 CSS custom properties。
- 内部 owner 顺序保持 `--T-g-*`、`--T-g-bg-*`、`--T-g-border-*`。
- 色彩插值状态分别使用 `--T-g-in`、`--T-g-bg-in` 与 `--T-g-border-in`。
- Stop position 内部状态使用 `position` 与 `angle` 两个 domain。
- 组件状态通过 `@property` 注册为 `inherits:false`，不使用依赖主题的 `initial-value`。
- Surface override -> global -> default fallback chain 在最终装配时生效。
- 普通 `bg-image:*`、`border-image:*` 与 `border-image-source:*` 不参与组件装配，但与 generated source owner 按既有 merge 规则竞争。

组件状态代表性映射：

| 组件 | Shared | Background override | Border override |
|---|---|---|---|
| `to` | `--T-g-linear` | `--T-g-bg-linear` | `--T-g-border-linear` |
| `from` | `--T-g-conic` | `--T-g-bg-conic` | `--T-g-border-conic` |
| `at` | `--T-g-at` | `--T-g-bg-at` | `--T-g-border-at` |
| `shape` | `--T-g-shape` | `--T-g-bg-shape` | `--T-g-border-shape` |
| `in` | `--T-g-in` | `--T-g-bg-in` | `--T-g-border-in` |

Indexed stop 的 public `position` / `angle` 分别写入独立 value state 与 activation fragment；内部仍用 `at-position` / `at-angle` 保存具体位置值，但 public syntax 不提供 `g-<index>-at:*`。

## 7. Storybook 说明边界

`standard/gradients` 使用三个 Story，避免公共 token 在两个表面页面重复出现：

- `common-gradient`：只说明 background 与 border 共用的 `g-*` 组件和 `g-0 ... g-9` indexed stops，并展示同一元素复用共享状态的场景。
- `background-gradient`：只说明 `bg-g:*` 类型和 `bg-g-*` background 覆盖层。
- `border-gradient`：只说明 `border-g:*` 类型和 `border-g-*` border 覆盖层。

表面示例可以组合共享 `g-*` token 来生成实际渐变，但共享 token 的完整 Token reference 只出现在 `common-gradient`。

## 8. 明确边界与不支持的语法

以下能力是当前明确边界：

- 每个 background 或 border 表面只支持一层 generated gradient；多层不在当前方案内。
- Indexed stops 固定为 `0` 至 `9`。
- Mask gradient 不复用本体系的 token、状态或 fallback。
- 不提供旧语法兼容 alias。
- Border gradient 只负责 `border-image-source` 与 primitive `border-image-slice:1`；其他 border-image longhands 继续使用独立 utilities。

以下形式不属于当前 generated background/border gradient 体系：

```txt
g-angle:45deg
g-space:oklab
g-5-at:50%
g-5-offset:50%
g-5:<color>_<position>
g-to/bg:right
g-5/border:none
bg-g-to/linear:right
g-to:$direction|right
g-from:$from|45deg
g-at:$at|center
g-in:$in|oklab
g-shape:[circle_at_center]
g-shape:$shape|[circle_in_oklab]
mask-g-*
```

`mask-g-*` 仅表示独立 mask 方案中的候选命名，不是当前 background/border gradient 的扩展或共享层。

## 9. 待讨论的不完善点

本节只记录当前方案仍需确认的边界，不代表实施授权。

### 9.1 `none` 可以产生无效 gradient

任意 endpoint 都能禁用，但少于两个 active stops 时实现仍输出该 gradient，不自动恢复 endpoint。该行为保持显式和可预测，却容易让局部 override 无声地使整个表面失效。需要决定这是应保留的低层能力，还是需要 tooling 诊断。

### 9.2 Stop 表达能力仍有上限

当前最多十个 stops，不直接表达 CSS transition hint，也没有单个 stop 的 two-position 语法；two-position stop 需要相邻 indexes 重复颜色。该边界足以覆盖常见渐变，但不是 CSS gradient grammar 的完整映射。

### 9.3 不相关组件会静默保留

类型不匹配的组件不会报错，例如 linear surface 会忽略 `g-from:*`。这是 shared state 同时服务不同 surface type 的必要结果，但单表面使用时也可能隐藏误用。更合理的改进方向可能是 editor/inspector 诊断，而不是收紧 rule matching。

### 9.4 Border gradient 仍依赖独立几何配置

`border-g:*` 只装配 source 并提供 slice 默认值，不统一处理 border width、outset、repeat 等外围配置。能力边界清楚，但完整示例与使用提示仍需持续说明这些 utilities 如何组合。
