# Generated gradient type-specific component 讨论

Status: discussion only; not accepted or implemented

## 问题

如何让 generated gradient 的 component 名称同时表达 gradient kind、CSS grammar fragment 和 merge ownership，使模型不需要从上下文猜测一个 component 当前服务 linear、radial 还是 conic？

当前公开语法使用跨 kind 的短名称：

```txt
g-to:right
g-to:45deg
g-at:center
g-shape:circle
g-from:45deg
g-in:oklab
```

其中：

- `g-to:*` 只服务 linear，却同时接受 side/corner 和 angle。
- `g-from:*` 只服务 conic，但名称没有表达 gradient kind。
- `g-shape:*` 只服务 radial，但名称没有表达 gradient kind。
- `g-at:*` 同时服务 radial 与 conic，并写入同一个 shared 或 surface-scoped state。
- `g-in:*` 在 linear、radial、conic 中具有相同 grammar 和语义。

当前已接受且已实现的 linear direction 合同仍由 [`docs/memory/gradient-linear-direction.md`](../memory/gradient-linear-direction.md) 记录。在本讨论形成新决定并完成迁移前，现有 `g-to:*`、`g-from:*`、`g-at:*`、`g-shape:*`、`g-in:*` 仍是唯一公开行为；本文不改变现有语法。

## 目标原则

1. component 名称应直接说明它属于哪个 gradient kind，除非该 component 在所有 kind 中具有完全相同的 grammar、语义和 ownership。
2. 名称中的 CSS keyword 应真实出现在生成 fragment 中；不要让一个名为 `to` 的 component 在 angle 分支中静默省略 `to`。
3. 不同 kind 的状态应能同时存在。类型限定不应只是公开 rename，还应反映到 internal variables 和 merge boundaries。
4. 同一 kind 内互斥的两种输入可以使用两个公开 component，但 merger 必须把它们归入同一 conflict group。
5. indexed stop fields 与 gradient head components 保持不同命名层级，避免把 conic start angle 与 conic stop angle 混为一谈。

## 建议的 component 集合

| Gradient kind | Candidate component | Value domain | Generated fragment |
| --- | --- | --- | --- |
| linear | `g-linear-to:*` | side/corner | `to right` |
| linear | `g-linear-angle:*` | angle | `45deg` |
| radial | `g-radial-shape:*` | radial shape/size | `circle closest-side` |
| radial | `g-radial-at:*` | position | `at center` |
| conic | `g-conic-from:*` | angle | `from 45deg` |
| conic | `g-conic-at:*` | position | `at center` |
| all kinds | `g-in:*` | interpolation color space / hue method | `in oklab` |

完整示例：

```txt
bg-g:linear g-linear-to:right
bg-g:linear g-linear-angle:45deg
bg-g:radial g-radial-shape:circle g-radial-at:center
bg-g:conic g-conic-from:45deg g-conic-at:center
bg-g:linear g-in:oklab
```

## 为什么推荐 `g-conic-from:*`，而不是 `g-conic-angle:*`

`g-conic-angle:45deg` 看起来与 `g-linear-angle:45deg` 对称，但两者的生成 fragment 并不对称：

```txt
g-linear-angle:45deg -> 45deg
g-conic-angle:45deg  -> from 45deg
```

这会重新引入一个隐藏 keyword：模型仍需记住 conic angle 会自动补 `from`。此外，`g-5-angle:*` 已经表示 conic color stop 的 angle；`g-conic-angle:*` 容易被理解成同类 stop field，而不是 gradient 的起始角。

`g-conic-from:*` 更接近 CSS grammar：

```txt
g-conic-from:45deg -> from 45deg
g-5-angle:180deg  -> color stop angle 180deg
```

因此当前建议接受 type qualification，但把候选 `g-conic-angle:*` 收敛为 `g-conic-from:*`。

## Shared component 与 surface override

每个 type-specific component 都应有 shared form 和 surface-scoped override：

```txt
g-linear-to:right
bg-g-linear-to:left
border-g-linear-angle:45deg
mask-g-radial-at:top-right
bg-g-conic-from:90deg
border-g-conic-at:center
```

命名顺序保持：

```txt
<surface>-g-<gradient-kind>-<component>:<value>
```

shared component 提供默认值，surface override 只覆盖对应 surface、gradient kind 和 component。

## Internal state 边界

### Linear direction

`g-linear-to:*` 与 `g-linear-angle:*` 表达两个 value domain，但都拥有同一个 linear direction slot：

```txt
g-linear-to:right g-linear-angle:45deg
```

在相同 scope、condition 和 importance 下必须 later-token-wins，不能同时保留两个 token。internal variable 可以继续是一个 linear direction state；公开 component 的拆分不要求内部拆分。

### Radial 与 conic position

`g-radial-at:*` 与 `g-conic-at:*` 应拥有不同 internal states。否则 type qualification 只是改名，仍无法表达不同 kind 的同时配置：

```txt
bg-g:radial border-g:conic g-radial-at:left g-conic-at:right
```

该例应让 background radial 使用 `at left`，同时让 border conic 使用 `at right`。因此当前共享的 `--T-g-at` 及其 surface variants 若实施此方案，需要演化为 radial-at 与 conic-at 两组状态。

### Radial shape 与 conic start

`g-radial-shape:*` 和 `g-conic-from:*` 各自只属于一个 kind，不互相冲突，也不应与另一 kind 的 component 共用 internal state。

### Interpolation

`g-in:*` 在 linear、radial、conic 中都生成同一种 `in <color-space>` fragment，因此建议继续作为真正的 cross-kind component。需要按 surface 区分时，继续使用 `bg-g-in:*`、`border-g-in:*`、`mask-g-in:*`，没有必要增加 `g-linear-in:*`、`g-radial-in:*`、`g-conic-in:*`。

## 变量边界

变量 fallback 应与 component 的完整 grammar fragment 对齐：

```txt
g-linear-to:$to|[to_right]
g-linear-angle:$angle|45deg
g-radial-shape:$shape|[circle_closest-side]
g-radial-at:$at|[at_center]
g-conic-from:$from|[from_45deg]
g-conic-at:$at|[at_center]
g-in:$in|[in_oklab]
```

无 fallback 的 CSS variable 无法在生成期证明运行时值符合 domain，但 component 名称仍应明确变量需要提供哪一种完整 fragment。

## Breaking migration 边界

若该方向获批，候选替换关系为：

```txt
g-to:right      -> g-linear-to:right
g-to:45deg      -> g-linear-angle:45deg
g-shape:circle  -> g-radial-shape:circle
g-at:center     -> g-radial-at:center 或 g-conic-at:center
g-from:45deg    -> g-conic-from:45deg
g-in:oklab      -> g-in:oklab
```

surface override 同步迁移，例如 `bg-g-at:center` 必须根据使用的 gradient kind 改为 `bg-g-radial-at:center` 或 `bg-g-conic-at:center`。

不建议保留旧 spelling 作为 alias。旧名称与新名称并存会让同一个 state 再次拥有多个公开入口，并削弱本次 type qualification 的可预测性收益。

## 需要验证的假设

- [ ] 证明 type-specific naming 在 token-to-CSS 与 CSS-to-token 任务中比当前短名称更稳定。
- [ ] 证明 merger 能让 `g-linear-to:*` 与 `g-linear-angle:*` 在 shared、surface、condition 和 important 组合下维持 last-wins。
- [ ] 证明 radial-at 与 conic-at 的 internal state 拆分不会破坏 shared fallback 和 surface override。
- [ ] 盘点所有 `g-at:*` 使用点，确保迁移时能依据 active gradient kind 无歧义地选择 radial 或 conic。
- [ ] 检查 generated vocabulary、Storybook 和 published skill 是否能把 type-specific component 分组为清晰的 gradient head sections。
- [ ] 单独审查 typed mask 的 `mask-linear-to:*`、`mask-radial-*`、`mask-conic-*` 是否需要与 generated gradient 使用同一命名原则。

## 本讨论不做

- 不实施 runtime、merge、autocomplete、generated vocabulary、Storybook、skills、editor 或 memory 变更。
- 不改变 `bg-g:*`、`border-g:*`、`mask-g:*` 的 gradient type selectors。
- 不改变 indexed stop fields：`g-<index>-color:*`、`g-<index>-position:*`、`g-<index>-angle:*`、`g-<index>:none`。
- 不讨论 generated gradient 的多层 assembly。
- 不提供兼容 alias 或 deprecation 周期，除非后续决定明确要求。

## 当前建议

建议采用 type-specific component 方向，并将候选集合收敛为：

```txt
g-linear-to:*
g-linear-angle:*
g-radial-shape:*
g-radial-at:*
g-conic-from:*
g-conic-at:*
g-in:*
```

这套边界比单纯拆分 `g-to:*` 更完整：gradient kind、component grammar 和 state ownership 都能从 token 名称推断。唯一不建议采用的是 `g-conic-angle:*`；`g-conic-from:*` 对 CSS 输出和 stop-angle 区分都更明确。

## 待决定问题

1. 是否确认使用 `g-conic-from:*`，而不是 `g-conic-angle:*`？
2. 是否确认 `g-shape:*` 同步迁移为 `g-radial-shape:*`？
3. 是否确认 radial-at 与 conic-at 拆分为独立 internal states，而不是两个名称继续写同一个 `at` state？
4. 是否确认 `g-in:*` 作为唯一 cross-kind head component 保持不变？
5. 是否确认实施时直接 breaking replacement，不保留旧 spelling？
