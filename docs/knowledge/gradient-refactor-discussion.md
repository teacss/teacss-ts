# 渐变体系现状

状态：当前实现

日期：2026-07-10

关联：

- [渐变装配规范](../specs/v00.01-gradient-assembly.md)
- [渐变表面组件规范](../specs/v00.02-gradient-surface-components.md)
- [单层 mask gradient 规范](../specs/v00.03-mask-gradient-single-layer.md)
- [Mask 多层渐变讨论](mask-gradient-refactor-discussion.md)

本文是 generated gradient 的唯一当前状态总览，覆盖 background、border 与单层 mask。未来的 mask 多层方案只在独立讨论文档中记录。

## 1. 表面与类型

| 表面 | 类型入口 | 最终属性 | 支持类型 | Generated layers |
|---|---|---|---|---|
| Background | `bg-g:<type>` | `background-image` | linear、radial、conic 与三种 repeating 类型 | 1 |
| Border | `border-g:<type>` | `border-image-source` | linear、radial、conic 与三种 repeating 类型 | 1 |
| Mask | `mask-g:<type>` | `mask-image` | linear、radial、conic | 1 |

Background 与 border 支持：

```txt
linear
radial
conic
repeating-linear
repeating-radial
repeating-conic
```

Mask 只支持：

```txt
linear
radial
conic
```

装配路径：

```txt
类型 token 选择 gradient function
-> 组件与 stop token 写入共享或表面覆盖状态
-> 表面按 override -> shared -> default 读取
-> 生成该表面的最终 image
```

只有类型 token 生成最终 image。单独使用组件或 stop token 只写状态，不产生可见渐变。

## 2. 公开语法

| 用途 | 全局共享 | Background | Border | Mask |
|---|---|---|---|---|
| 选择类型 | — | `bg-g:<type>` | `border-g:<type>` | `mask-g:<type>` |
| 设置组件 | `g-<component>:<value>` | `bg-g-<component>:<value>` | `border-g-<component>:<value>` | `mask-g-<component>:<value>` |
| 设置 stop 字段 | `g-<index>-<field>:<value>` | `bg-g-<index>-<field>:<value>` | `border-g-<index>-<field>:<value>` | `mask-g-<index>-<field>:<value>` |
| 禁用 stop | `g-<index>:none` | `bg-g-<index>:none` | `border-g-<index>:none` | `mask-g-<index>:none` |

`g-*` 是三个表面共用的状态。`bg-g-*`、`border-g-*` 与 `mask-g-*` 是互不影响的表面覆盖层。

例如：

```txt
bg-g:linear border-g:linear mask-g:linear
g-to:right
g-0-color:white
g-9-color:transparent
```

三个表面读取同一组共享组件和 stops。加入 `mask-g-to:left` 后，只有 mask 改为向左；background 与 border 仍读取共享的 `right`。

## 3. 组件

当前组件：

| 组件 | 适用类型 | 作用 |
|---|---|---|
| `g-to:<side-or-corner-or-angle>` | linear / repeating-linear | 线性方向或带单位角度 |
| `g-from:<angle>` | conic / repeating-conic | 锥形渐变起始角度 |
| `g-at:<position>` | radial / conic 及对应 repeating 类型 | 中心位置 |
| `g-shape:<shape-or-size>` | radial / repeating-radial | 径向形状或尺寸 |
| `g-in:<color-space>` | 全部类型 | 色彩插值空间 |

每个组件都有共享形式和三个表面覆盖形式，例如：

```txt
g-at:center
bg-g-at:top
border-g-at:left
mask-g-at:right
```

`g-to:*` 同时接受 `right`、`top-left` 等方向和 `45deg`、`0.5turn` 等角度。Indexed stop 的 `*-angle:*` 表达 conic stop 位置，不是 linear direction。

`g-shape:*` 只保存 radial shape/size fragment，不包含 `at`、position 或 `in`。中心位置由 `g-at:*` 表达，插值方式由 `g-in:*` 表达。

`g-in:*` 支持矩形与极坐标 CSS color spaces；极坐标形式可以附带 hue method，例如 `g-in:oklch-longer`。未设置时默认使用 `in oklab`。

CSS variable 的值保存完整 CSS grammar fragment：

| 组件 | 示例 | Variable 内容 |
|---|---|---|
| `to` | `g-to:$direction\|[to_right]` | `to right` 或 `45deg` |
| `from` | `g-from:$from\|[from_45deg]` | `from 45deg` |
| `at` | `g-at:$at\|[at_center]` | `at center` |
| `shape` | `g-shape:$shape\|[circle_closest-side]` | `circle closest-side` |
| `in` | `g-in:$in\|[in_oklab]` | `in oklab` |

多词 fallback 使用 bracket arbitrary syntax，并以 `_` 表示空格。不完整或跨组件的显式 fragment 不匹配。

## 4. Indexed stops

Stop index 固定为 `0` 至 `9`：

```txt
g-<index>-color:<color>
g-<index>-position:<length-percentage>
g-<index>-angle:<angle-percentage>
g-<index>:none
```

三个表面覆盖层使用相同结构，例如：

```txt
bg-g-5-position:50%
border-g-5-angle:180deg
mask-g-5-color:black
mask-g-5:none
```

字段语义：

- `color` 设置颜色，并激活 linear/radial 的 `position` fragment 与 conic 的 `angle` fragment。
- `position` 接受长度、百分比或 CSS variable，只激活 linear/radial stop state。
- `angle` 接受角度、百分比或 CSS variable，只激活 conic stop state。
- Percentage 与 CSS variable 保留在明确命名的字段中，不做跨字段推断。
- 同一 index 与 scope 的 `position` 和 `angle` 可以共存。

默认与启用规则：

- Index `0` 与 `9` 默认启用；默认位置分别为 `0%` 与 `100%`。
- Index `1` 至 `8` 在写入任一有效字段后启用。
- 中间位置默认映射为 `1 -> 10%` 至 `8 -> 80%`；index `9` 固定是 `100%`。
- 所有表面的默认 stop color 都是 `transparent`。可见的 mask 应显式设置 opaque 与 transparent colors。
- 任意 index 都可以用对应 scope 的 `*:none` 禁用。
- 禁用后若少于两个 active stops，系统不自动补 stop，最终 gradient 可能无效。

同一共享 index 可以同时服务不同类型：

```txt
bg-g:linear
border-g:conic
mask-g:radial
g-5-position:20px
g-5-angle:180deg
```

Background 与 mask 的 index 5 使用 `20px`，border 的 index 5 使用 `180deg`。

## 5. 覆盖与合并

每个表面都按以下固定顺序读取：

```txt
当前表面覆盖层
-> 全局共享层
-> 默认值或省略片段
```

该优先级不依赖 token 顺序。共享层与三个表面覆盖层互不删除。

合并规则：

- 同一 scope、condition 和 component 使用 later-token-wins。
- 同一 scope、index 和 field 使用 later-token-wins。
- 同一 index 的 `color`、`position` 与 `angle` 是独立 field，可以共存。
- `none` 与同一 scope、index 的全部字段冲突，使用 later-token-wins。
- 三个表面的 type 与覆盖状态彼此独立。
- 同一表面出现多个 generated type 时，后一个同条件、同优先级 type 获胜。

代表性结果：

| Tokens | Background | Border | Mask |
|---|---|---|---|
| `g-5:none mask-g-5-color:black` | index 5 禁用 | index 5 禁用 | index 5 启用，black |
| `g-5-color:red-500 mask-g-5:none` | index 5 启用，red | index 5 启用，red | index 5 禁用 |
| `g-5-color:red-500 mask-g-5-color:black` | index 5 启用，red | index 5 启用，red | index 5 启用，black |

## 6. Source ownership

- `bg-g:*`、`border-g:*` 与 `mask-g:*` 分别拥有自己的 generated image source。
- Raw `bg-image:*`、`border-image:*` / `border-image-source:*`、`mask-image:*` 与对应 generated source 使用 later-token-wins。
- Border type token 额外提供 primitive `border-image-slice:1`；显式 slice utility 可以覆盖它。
- 新的单层 `mask-g:*` 与既有 `mask-linear` / `mask-radial` / `mask-conic` generated source 互斥，按 token 顺序选择一个 source family，不拼接两套状态。
- `mask-composite:*` 是独立属性，与单层 `mask-g:*` 共存；单层入口不会自动写 `mask-composite`。

## 7. 内部状态

- 共享状态使用 `--T-g-*`。
- 表面覆盖状态使用 `--T-g-bg-*`、`--T-g-border-*` 与 `--T-g-mask-*`。
- Stop position 内部区分 `position` 与 `angle` 两个 domain。
- 组件与 stop 状态通过 `@property` 注册为 `inherits:false`，不设置依赖主题的 `initial-value`。

代表性组件映射：

| 组件 | Shared | Background | Border | Mask |
|---|---|---|---|---|
| `to` | `--T-g-linear` | `--T-g-bg-linear` | `--T-g-border-linear` | `--T-g-mask-linear` |
| `from` | `--T-g-conic` | `--T-g-bg-conic` | `--T-g-border-conic` | `--T-g-mask-conic` |
| `at` | `--T-g-at` | `--T-g-bg-at` | `--T-g-border-at` | `--T-g-mask-at` |
| `shape` | `--T-g-shape` | `--T-g-bg-shape` | `--T-g-border-shape` | `--T-g-mask-shape` |
| `in` | `--T-g-in` | `--T-g-bg-in` | `--T-g-border-in` | `--T-g-mask-in` |

Public `position` / `angle` 分别映射到独立 value 与 activation state；public syntax 不提供 `g-<index>-at:*`。

## 8. Storybook

`standard/gradients` 使用四个 Story：

- `common-gradient`：共享 `g-*` 组件与 indexed stops，并展示 background、border、mask 复用同一状态。
- `background-gradient`：`bg-g:*` 类型与 `bg-g-*` 覆盖层。
- `border-gradient`：`border-g:*` 类型与 `border-g-*` 覆盖层。
- `mask-gradient`：单层 `mask-g:*` 类型与 `mask-g-*` 覆盖层，排在 border-gradient 后。

共享 token 的完整 Token reference 只出现在 `common-gradient`；表面页只列对应 type 与 override tokens。

## 9. 既有 mask engine

既有 `mask-linear`、`mask-radial`、`mask-conic` 与 physical edge fades 保持不变。它们可以在一个 generated mask bundle 中组合多个 slots，并继续管理原有 `mask-composite:intersect` 语义。

这套既有能力不是 `mask-g:*` 单层 assembly 的别名。两套 source family 混用时只保留后写的 source，不会自动合并。普通 `mask-position`、`mask-size`、`mask-repeat`、`mask-origin`、`mask-clip`、`mask-mode` 与 `mask-type` utilities 也保持独立。

## 10. 明确边界

- 每个 background、border 或 `mask-g:*` 表面只装配一层 generated gradient。
- `mask-g:*` 不支持 repeating types。
- Stop index 固定为 `0` 至 `9`，不直接表达 transition hint 或单 stop 的 two-position grammar。
- 与当前 type 无关的组件会保留在状态中，但不会进入该 surface 的最终 gradient。
- 不提供旧语法兼容 alias。

以下形式不受支持：

```txt
mask-gradient:linear
mask-g:repeating-linear
mask-g-linear
mask-g-radial
mask-g-conic
g-angle:45deg
g-space:oklab
g-5-at:50%
g-5-offset:50%
g-to/bg:right
g-5/border:none
g-to:$direction|right
g-shape:[circle_at_center]
```

`mask-g-linear` / `mask-g-radial` / `mask-g-conic` 是未来多层方向的候选入口，不属于当前 public vocabulary。
