# Mask 多层渐变讨论

状态：讨论中；未授权实施

日期：2026-07-10

关联：

- [渐变体系现状](gradient-refactor-discussion.md)
- [单层 mask gradient 规范](../specs/v00.03-mask-gradient-single-layer.md)

当前已经实现的 `mask-g:*` 单层能力、共享 `g-*`、mask 覆盖层、indexed stops 和 source ownership 统一记录在[渐变体系现状](gradient-refactor-discussion.md)。本文只保留尚未实施的多层方向，避免重复描述当前契约。

## 目标边界

未来方向是在同一个 `mask-image` 中并存多个 generated gradient layers。候选 type 入口是：

```txt
mask-g-linear
mask-g-radial
mask-g-conic
```

这些 token 当前不匹配任何 rule，不属于 public vocabulary。

## 必须保持的能力

- 当前 `mask-g:linear` / `mask-g:radial` / `mask-g:conic` 单层模型继续可用。
- 既有 `mask-linear` / `mask-radial` / `mask-conic` 多 slot engine 与 physical edge fades 不回退。
- 新多层模型需要 indexed stops，且每一层的组件、颜色、position 与 angle 状态互不串联。
- Raw `mask-image:*` 继续是 source escape hatch，不自动拼接 generated layers。
- `mask-position`、`mask-size`、`mask-repeat`、`mask-origin`、`mask-clip`、`mask-mode`、`mask-type` 与显式 `mask-composite:*` 的行为不变。
- 不修改 background、border、sizing 或 spacing rules。

## 尚未确定

- Layer addressing 使用 type-qualified、numbered 还是 named layers。
- 多个同类型 layer 的表达方式。
- Layer-specific components 与 indexed stops 的完整 token grammar。
- Generated layers 的稳定顺序与 `mask-composite` policy。
- Physical edge fades 是否进入通用 layer addressing，或继续由旧 compositor 独立管理。
- List-valued mask longhands 如何与 generated layer 数量对齐。

在这些问题形成独立 spec 并再次确认前，不调整代码。
