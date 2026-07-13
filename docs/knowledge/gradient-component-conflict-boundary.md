# Generated gradient component conflict 边界

Status: accepted and implemented

## 问题

Generated gradient 原本有两处公开 component 混用：

```txt
g-to:right
g-to:45deg
g-at:center
```

`g-to:*` 同时接受 linear side/corner 与 angle；`g-at:*` 同时配置 radial 与 conic center。前者让同一前缀产生两种不同 grammar fragment，后者让两个 gradient kind 共享一个 position state。

## 决定

只拆分真正存在 grammar 或 state 冲突的 component：

```txt
g-to:right
g-angle:45deg
g-at:center
g-pivot:center
g-shape:circle
g-from:45deg
g-in:oklab
```

完整边界：

| Component | Gradient kind | Value domain | Generated fragment | Internal ownership |
| --- | --- | --- | --- | --- |
| `g-to:*` | linear | side/corner | `to right` | linear direction |
| `g-angle:*` | linear | angle | `45deg` | linear direction |
| `g-shape:*` | radial | shape/size | `circle closest-side` | radial shape |
| `g-at:*` | radial | position | `at center` | radial center |
| `g-from:*` | conic | angle | `from 45deg` | conic start |
| `g-pivot:*` | conic | position | `at center` | conic center |
| `g-in:*` | all kinds | interpolation | `in oklab` | shared interpolation |

`g-shape:*` 与 `g-from:*` 各自只属于一个 gradient kind，本身没有 grammar 或 state 冲突，因此不增加 `radial` / `conic` 名称。`g-in:*` 在三种 gradient 中具有相同 grammar、语义与 ownership，继续共享。

## Merge 行为

`g-to:*` 与 `g-angle:*` 是同一个 linear direction state 的两个显式 value domain：

```txt
g-to:right g-angle:45deg
```

在相同 scope、condition 和 importance 下执行 later-token-wins。surface override 使用相同规则：

```txt
bg-g-to:right bg-g-angle:45deg
border-g-angle:45deg border-g-to:left
mask-g-to:right mask-g-angle:45deg
```

`g-at:*` 与 `g-pivot:*` 属于不同 states，可以同时存在：

```txt
bg-g:radial border-g:conic g-at:left g-pivot:right
```

该例让 background radial 使用 `at left`，同时让 border conic 使用 `at right`。

## Surface override

每个 component 都有 shared form 与 surface-scoped override：

```txt
g-angle:45deg
bg-g-angle:90deg
border-g-angle:0.25turn
mask-g-angle:-45deg

g-pivot:center
bg-g-pivot:top-right
border-g-pivot:left
mask-g-pivot:$pivot|[at_center]
```

shared component 提供默认状态；`bg-`、`border-`、`mask-` form 只覆盖对应 surface。

## Type selector 继续独立

Component 不隐式启用或切换 gradient type：

```txt
bg-g:linear g-angle:45deg
border-g:conic g-from:90deg g-pivot:center
mask-g-radial g-shape:circle g-at:center
```

`bg-g:*`、`border-g:*` 和 `mask-g:*` 负责选择单个 gradient type；`mask-g-linear`、`mask-g-radial`、`mask-g-conic` 分别启用固定 mask stack 的 family。`g-*` components 只配置对应 state。这样不会让一个 component token 意外改变 surface 当前使用的 gradient type。

## 变量边界

变量 fallback 与 component 的完整 grammar fragment 对齐：

```txt
g-to:$to|[to_right]
g-angle:$angle|45deg
g-at:$at|[at_center]
g-pivot:$pivot|[at_center]
g-from:$from|[from_45deg]
g-shape:$shape|[circle_closest-side]
g-in:$in|[in_oklab]
```

无 fallback 的 CSS variable 无法在生成期证明运行时值正确，但 component 名称明确表达变量应提供的 domain。

## Mask selector 与 family activator

Mask 的 colon selector 与 bare family activator 是两套并行语义：

```txt
mask-g:linear  # 单层 selector；相同 mask-g key，later token wins
mask-g-linear  # 固定 stack 的 additive linear family activator
```

两种写法不是 compatibility alias，不能机械互换。不同 bare family activator 可同时存在；colon selector 之间按相同 key 合并；colon selector 与 bare activator 混用时，后面的 source owner 获胜。

旧 linear angle spelling 直接替换：

```txt
g-to:45deg         -> g-angle:45deg
bg-g-to:45deg      -> bg-g-angle:45deg
border-g-to:45deg  -> border-g-angle:45deg
mask-g-to:45deg    -> mask-g-angle:45deg
```

旧 conic center spelling 直接替换：

```txt
g-at:center        -> g-pivot:center
bg-g-at:center     -> bg-g-pivot:center
border-g-at:center -> border-g-pivot:center
mask-g-at:center   -> mask-g-pivot:center
```

只有 conic 用法迁移到 `pivot`；radial 继续使用 `g-at:*`。旧 spelling 不保留 compatibility alias。

## 不受影响的边界

- `g-<index>-angle:*` 继续表示 conic color stop angle，不是 linear direction。
- Bare generated mask activator 使用固定 linear → radial → conic family layers；旧 typed mask families 已删除且不保留 alias。
- `bg-g:*`、`border-g:*` type selector 保持不变；`mask-g:*` 同样提供单层 last-wins selector，bare mask activator 与 family key 对齐。
- Background、border 与 colon mask generated gradient 都是单层 last-wins；bare mask family activator 提供 v00.60 的多层 assembly。
