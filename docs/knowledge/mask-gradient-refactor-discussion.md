# Mask Gradient Refactor Discussion

状态:discussion / naming boundary confirmed / behavior not approved

日期:2026-07-10

关联:

- [Gradient assembly spec](../specs/v00.01-gradient-assembly.md)
- [Gradient stop explicit-field syntax](gradient-stop-explicit-fields.md)

本文讨论 generated `mask-image` gradients 与 physical edge fades 的重新规划。当前只确认命名边界,不批准具体 behavior,也不要求修改实现。

## 1. Confirmed Boundary

- Type activator 使用 `mask-gradient:<type>`。
- Direction、geometry、interpolation 与 stops 使用独立的 `mask-g-*` family。
- Mask 不复用 background/border 的 `g-*` tokens、scope、state、merge atoms、defaults 或 fallback。
- 不提供 `g-*/mask:*` 或其他 mask scope;unscoped `g-*` 也不影响 mask。
- Gradient assembly 只提供命名参考:分离 type 与 components、显式字段、indexed stops、明确 source owner。
- Mask 由自己的 rules 与 merge boundary 解析和生成。
- Physical edge fades 是独立 mask compositor 问题,不占用 `mask-g-*` namespace。

## 2. Why Replan

当前 generated mask gradients 使用 type-in-prefix:

```txt
mask-linear
mask-linear:<angle>
mask-radial:<shape-or-size>
mask-conic:<angle>
```

Stop color 与 position 共用同一个 prefix,字段角色由 value parser 判断:

```txt
mask-linear-from:black
mask-linear-from:20%
mask-linear-via:white
mask-linear-via:50%
mask-linear-to:transparent
mask-linear-to:80%
```

每个 gradient 固定为 `from` / optional `via` / `to`。它不支持 indexed stops、explicit stop fields、stop deactivation 或 repeating gradients。

当前任意 generated mask gradient 都会写入三层 image 和 composite policy:

```css
mask-image: var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);
mask-composite: intersect;
```

未使用的 slots 由 opaque white gradients 中和。这允许 linear/radial/conic 相交,但也让一个 `mask-linear` token 隐式拥有三层 source 与 `mask-composite`。

Physical edge tokens 还会生成一到四层 directional masks:

```txt
mask-t-from:*
mask-r-from:*
mask-b-from:*
mask-l-from:*
mask-x-from:*
mask-y-from:*
```

因此重构不能只改 token 拼写;必须先决定 layer 与 composite ownership。

## 3. Target Naming Shape

已确认 prefix shape:

```txt
mask-gradient:linear

mask-g-to:bottom
mask-g-angle:45deg
mask-g-at:center
mask-g-shape:circle
mask-g-space:oklab

mask-g-0-color:black
mask-g-0-at:0%
mask-g-9-color:transparent
mask-g-9-at:100%
mask-g-5:none
```

这些只是 naming examples。具体 type list、component set、stop index range、defaults 与 validation 仍待 spec。

Naming rules:

- `mask-gradient:<type>` 只激活 type。
- `mask-g-*` 只属于 generated mask gradients,不是 scoped `g-*`。
- Color 与 position 使用 `color` / `at` 显式字段,不根据 value 猜测。
- 若采用 indexed stops,停用标记使用 `none`,不伪装成 color。
- 不提供完整 `mask-gradient-*` component aliases。

## 4. Mask-Specific Constraints

### Alpha and luminance

Gradient image 作为 mask source 时通常按 alpha 解释。Opaque black 与 opaque white 在 alpha mode 下都保留像素,transparent 隐藏像素;`mask-mode:luminance` 会改变语义。Defaults、examples 与 Storybook explanations 必须明确 mode 前提。

### Layers and composite

Single generated gradient 不需要隐式 `mask-composite:intersect`;edge intersections 通常需要 multiple layers 与 composite policy。若一个 token 激活多层 output,必须定义 stable layer order、operator order 与整个 bundle 的 owner。

### List-valued longhands

`mask-position`、`mask-size`、`mask-repeat`、`mask-origin`、`mask-clip` 与 `mask-mode` 都可能按 layer 对齐。Multi-layer design 必须定义普通 scalar/list values 如何映射到 generated layers。

### Raw image escape hatch

`mask-image:[radial-gradient(...)]` 继续作为 ordinary property escape hatch。除非未来明确设计 layer composer,generated mask gradients 不自动与 raw `mask-image:*` 拼接。

## 5. Decisions Before A Spec

### Types and layers

- 是否支持 normal/repeating 的 linear、radial、conic 六种 types?
- 同一元素上的多个 type tokens 是互相冲突,还是生成 multiple layers?
- 是否仍需要 mixed linear/radial/conic intersection?

### Components and stops

- Conic start angle 使用 `mask-g-from:*` 还是更明确的名称?
- 是否需要 `to`、`angle`、`at`、`shape` 与 `space` 全部 components?
- Stop indexes 是否为 `0` through `9`,并支持 `mask-g-<index>:none`?
- Default stop colors/positions 是什么?radial/conic 是否不同?
- Interpolation 是否默认 `in oklab`?

### Ownership and merge

- `mask-gradient:*` 与 raw `mask-image:*` 是否 whole-source later-token-wins?
- Generated gradient 与 edge compositor 是否 whole-bundle conflicts?
- Explicit `mask-composite:*` 如何覆盖 compositor primitive default?
- Ordinary mask longhands 如何与 generated layer lists 对齐?

### Edge compositor

- Edge family 使用哪个独立 prefix?
- `t/r/b/l/x/y` 是否保留,其中 `x/y` 是否只是 pair expansion?
- Edge stops 使用 indexed fields,还是只需要 explicit `from-color` / `from-at` / `to-color` / `to-at`?
- Layer order 是否固定,默认 composite 是否为 `intersect`?

### Migration

- 旧 `mask-linear` / `mask-radial` / `mask-conic` / edge families 是否直接移除?
- Storybook 是否收敛成 `mask-gradient` 与 `mask-edges` pages?
- Rules、merge behavior、tests、generated vocabulary、docs 与 external skill 必须在同一 migration 中更新。

## 6. Non-Goals

- 不修改 background/border gradient assembly。
- 不共享或扩展 `g-*`。
- 不修改 sizing 或 spacing rules。
- 不恢复 `mask-border-*`;该边界见 [Mask Border Not Provided](../memory/mask-border-not-provided.md)。
- 不自动混合 raw 与 generated mask layers。
- 第一版不设计 general-purpose numbered mask layer DSL。
- 本讨论不批准实现、defaults、merge behavior 或 edge token spelling。

## 7. Next Step

先决定 single-layer versus multi-layer behavior,再确定 `mask-g-*` 的具体 component set、stops 与 defaults。行为定稿后再拆成 dedicated mask compositor spec,最后同步实现、测试、Storybook、generated vocabulary、docs 与 external skill。
