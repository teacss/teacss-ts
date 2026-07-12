# Generated gradient 方向与角度组件边界讨论

Status: discussion only; not accepted or implemented

## 问题

如何让 generated gradient 的 linear direction token 更容易从名称预测输出，同时仍然保持同一状态的 merge 行为清晰？

当前 `g-to:*` 同时表示 side/corner direction 和 angle：

```txt
g-to:right  -> --T-g-linear:to right;
g-to:45deg  -> --T-g-linear:45deg;
```

`g-to:right` 的 `to` 与生成的 CSS grammar 一致；`g-to:45deg` 的 `to` 则不会出现在输出里。模型必须先识别 value 的类型，再决定前缀是否按字面生成。这与 TeaCSS 希望从 token 直接预测输出的方向存在张力。

当前已接受且已实现的合同仍由 [`docs/memory/gradient-linear-direction.md`](../memory/gradient-linear-direction.md) 记录。在本讨论形成新决定并完成迁移前，`g-to:*` 继续是唯一公开的 linear-direction component；本文不改变现有行为。

## 当前实现边界

- `g-to:*` 是共享 component；`bg-g-to:*`、`border-g-to:*`、`mask-g-to:*` 是 surface override。
- side/corner value 会补全 `to `，例如 `right` 变成 `to right`。
- angle value 直接写入，例如 `45deg` 仍是 `45deg`。
- side/corner 与 angle 写入同一个 shared 或 surface-scoped internal variable，并在相同 scope 和 condition 下执行 later-token-wins。
- `$direction` 可以在运行时提供完整 fragment，例如 `to right` 或 `45deg`，因此变量形式也同时跨两个 value domain。
- `g-<index>-angle:*` 是 conic stop position，不属于本讨论的 linear direction component。

## 为什么值得重新讨论

### 支持分开

1. **前缀与输出保持一致。** `g-to:right` 对应 `to right`，`g-angle:45deg` 对应 `45deg`，不需要记住“angle 会移除名字里的 `to`”这一例外。
2. **value domain 可直接验证。** `g-to:*` 只接受 side/corner，`g-angle:*` 只接受 angle，autocomplete、文档和错误判断都更明确。
3. **与 stop field 的显式边界一致。** TeaCSS 已经把 `g-5-position:*` 和 `g-5-angle:*` 分开，理由正是不同单位与语义不应依赖值推断。
4. **更符合 LLM-first 取舍。** 多一个明确 component 的成本主要是词汇量；混用同一 component 的成本则会进入生成、解释、验证和迁移判断。

### 反对分开

1. **CSS 只有一个 linear direction grammar slot。** side/corner 与 angle 不是两个可以共存的字段，两个公开名称最终仍写入同一个状态。
2. **merge 需要跨前缀冲突。** `g-to:right g-angle:45deg` 不能保留两个 token；merger 必须知道它们属于同一 conflict group。
3. **变量不能完全静态验证。** `g-to:$direction` 或 `g-angle:$angle` 的运行时值仍可能不符合名称暗示的 domain，只能约束 fallback 和文档合同。
4. **会产生 breaking migration。** 当前 runtime、autocomplete、generated vocabulary、Storybook、skills 和编辑器示例都只公开 `g-to:*`。

## 候选方向

### A. 保持当前统一的 `g-to:*`

side/corner 和 angle 继续共用一个 component。

优点是一个公开名称对应一个 internal state，没有迁移成本；缺点是 `g-to:45deg` 继续保留名称与输出不一致的例外。

### B. 按 value domain 分为 `g-to:*` 与 `g-angle:*`

候选语法：

```txt
g-to:right
g-angle:45deg
bg-g-to:left
bg-g-angle:0.25turn
mask-g-to:top-right
mask-g-angle:-45deg
```

两类 component 仍写入同一个 linear-direction state，但在公开语法上分别拥有 side/corner 和 angle domain。

### C. 改成中性的 `g-direction:*`

候选语法：

```txt
g-direction:right
g-direction:45deg
```

它保留一个 state owner，也避免 `to` 对 angle 的字面误导；但仍把两个 value domain 混在一起，而且需要迁移全部现有 direction token。相较 B，它付出类似的 breaking cost，却没有获得同等程度的显式验证边界。

## 当前建议

建议选择 **B：分为 `g-to:*` 与 `g-angle:*`**。

TeaCSS 的首要目标不是最少的公开名称，而是让模型稳定预测 token、CSS 和冲突关系。side/corner 与 angle 虽然写入同一个 CSS grammar slot，但它们的输入 grammar 和最终 fragment 形状不同。公开 component 负责表达作者意图，internal state 负责表达 cascade ownership；两者不必强制使用同一个名称。

如果该方向获批，目标合同应至少满足：

- `g-to:*` 只接受 side/corner value，并生成完整 `to <side-or-corner>` fragment。
- `g-angle:*` 只接受 angle value，并直接生成 angle fragment。
- `bg-`、`border-`、`mask-` surface override 同步提供两类 component。
- 同一 scope、importance 和 condition 下，`g-to:*` 与 `g-angle:*` 属于同一 merge conflict group，继续 later-token-wins。
- shared component 与各 surface override 仍可并存，保持当前 fallback/override 边界。
- `g-<index>-angle:*` 保持原义，不因 linear direction 的命名变化而改变。
- 当前 `g-to:<angle>` 若迁移，应直接移除而不是保留 alias；否则同一个 angle 将重新拥有两个公开 spelling。
- internal variables（例如 `--T-g-linear` 与 surface-scoped variants）没有必要随公开 component 拆分。

## 变量边界

拆分后，变量形式也应表达预期 domain：

```txt
g-to:$direction|[to_right]
g-angle:$angle|45deg
```

无 fallback 的 CSS variable 无法在生成期证明运行时值正确，但 component 名称仍能告诉作者和模型该变量应提供哪一种 fragment。显式 fallback 应按各自 domain 验证：`g-to:*` 的 fallback 必须是完整 `to ...` fragment，`g-angle:*` 的 fallback 必须是 angle。

## 需要验证的假设

- [ ] 用 token-to-CSS 预测样例比较 `g-to:45deg` 与 `g-angle:45deg`，确认拆分确实减少模型例外，而不只是对人类更顺眼。
- [ ] 证明 merger 可以让两个前缀在 shared、surface override、condition 和 important 组合下维持当前 last-wins 语义。
- [ ] 统计当前仓库与外部示例中的 `g-to:<angle>` 使用量，明确 breaking migration 的实际范围。
- [ ] 确认 variable fallback 的 domain validation 不会重新引入“一个 token 接受两类完整 fragment”的模糊边界。

## 本讨论不做

- 不实施任何 runtime、merge、autocomplete、generated vocabulary、Storybook、skills 或 editor 变更。
- 不重新讨论 `g-from:*`、`g-at:*`、`g-shape:*`、`g-in:*` 或 indexed stop fields。
- 不讨论 generated gradient 的多层 assembly。
- 不自动改变 typed mask 的 `mask-linear-to:*`；它是否应遵循同一拆分原则需要单独确认。
- 不提供兼容 alias 或 deprecation 周期，除非后续决策明确要求。

## 待决定问题

1. 是否接受“两个公开 component 可以拥有同一个 internal state，只要 merge conflict 明确”这一边界？
2. 如果 generated gradient 拆分，`mask-linear-to:<angle>` 是否也应同步改成独立 angle component，避免两套 vocabulary 原则？
3. `$direction` 这类中性变量名是否继续允许，还是文档应推荐 `$to` / `$angle` 这类 domain-specific 名称？
4. 若最终实施，是否直接 breaking replacement，不保留 `g-to:<angle>` alias？
