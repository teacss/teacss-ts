# Mask Gradient Refactor Discussion

状态:discussion / requirements confirmed / layer grammar open

日期:2026-07-10

关联:

- [Gradient assembly spec](../specs/v00.01-gradient-assembly.md)
- [Gradient stop explicit-field syntax](gradient-stop-explicit-fields.md)

本文讨论 generated `mask-image` gradients 与 physical edge fades 的重构。新模型必须完整覆盖当前能力,并增加 indexed stops;multi-layer 是硬性要求,不是可选方向。

## 1. Confirmed Requirements

- Type activator 使用 `mask-gradient:<type>`。
- Components 与 stops 使用独立的 `mask-g-*` family。
- Mask 不复用 background/border 的 `g-*` tokens、scope、state、merge atoms、defaults 或 fallback。
- 不提供 `g-*/mask:*` 或其他 mask scope;unscoped `g-*` 也不影响 mask。
- Gradient assembly 只提供命名参考:分离 type 与 components、显式字段、indexed stops、明确 owner。
- 新模型必须支持 indexed stops,并显式区分 stop color 与 position。
- 新模型必须支持 multiple generated mask layers。
- 当前所有 mask gradient、edge fade、value parsing、CSS semantics 与 merge 能力不得回退。
- Physical edge fades 属于同一 mask compositor 设计,但使用独立于 ordinary `mask-g-*` components 的明确边界。

## 2. Current Capability Baseline

重构验收必须覆盖以下现有行为。

### Generated gradient layers

- 支持 linear、radial 与 conic。
- Linear、radial、conic 可以在同一元素上同时存在,不是 same-surface last-type-wins。
- 当前 output 使用三个稳定 slots;未激活 slots 由 opaque white gradients 中和。
- Generated layers 默认通过 `mask-composite:intersect` 合成。
- Linear/conic 支持 bare、unitless degree、CSS angle、bracket 与 CSS variable forms。
- Radial 支持 circle/ellipse、size keywords、exact size 与 CSS variable forms。
- Radial/conic 支持独立 placement。

### Stops

- Linear、radial、conic 都支持 `from` / `to` 与 optional `via`。
- Color 与 position 可以分别设置并同时保留。
- 支持 palette、named/arbitrary colors、`current`、CSS variables、opacity suffix、percentages 与 spacing-scale positions。
- Defaults 保持当前语义:`from` 0% black、`via` 50% transparent、`to` 100% transparent。
- Via 未激活时保持 two-stop chain;via 激活时保持 three-stop chain。

### Physical edge fades

- 支持 `t/r/b/l/x/y`。
- Single edge 生成一个 directional layer;`x/y` 分别展开成 two-edge pairs。
- Edges 支持 `from` / `to` color 与 position,不支持 `via`。
- 多边组合可形成最多四个 directional layers,并保持当前 stable order 与 intersection semantics。

### Ownership and merge

- Raw `mask-image:*` 继续作为 escape hatch,并与 generated mask source 保持当前 later-token-wins behavior。
- Explicit `mask-composite:*` 与 generated bundle 保持当前 token-order behavior。
- Same component、axis/edge overlap、important 与 condition merge 必须保持当前结果。
- Ordinary `mask-position`、`mask-size`、`mask-repeat`、`mask-origin`、`mask-clip`、`mask-mode` 与 `mask-type` 能力不变。
- Implementation-owned custom property names可以重构,但 observable CSS semantics 不变。

## 3. Target Naming Boundary

已确认 prefix shape:

```txt
mask-gradient:linear
mask-gradient:radial
mask-gradient:conic

mask-g-<component>:<value>
mask-g-<index>-color:<color>
mask-g-<index>-at:<position>
mask-g-<index>:none
```

Rules:

- `mask-gradient:<type>` 激活一个 generated mask layer/type。
- 多个 type activators 必须可以共同生成 layers。
- `mask-g-*` 只属于 mask,不是 scoped `g-*`。
- Indexed stops 使用 explicit `color` / `at` fields;`none` 是 deactivation marker。
- Indexed stops 必须能明确 targeting 对应 layer,不能把不同 layers 的 stop state 意外合并。
- 不提供完整 `mask-gradient-*` component aliases。

## 4. Indexed Stops

Indexed stops 是新能力,但必须是现有 stop 能力的超集。

- 至少能表达当前 two-stop 与 optional three-stop masks。
- `from`、`via`、`to` 的现有 defaults 与 output 必须能无损映射到 indexed model。
- Color 与 position 保持 field-level independence。
- 每个 layer 必须拥有独立 stop state。
- Stop indexes 的范围、默认 active indexes、middle-stop activation 与 `none` override rules 仍待 spec。
- Candidate range 是 `0` through `9`,但本讨论不先锁定。
- Linear/radial 使用 length-percentage positions;conic 是否继续只接受当前 length-percentage behavior,或扩展 angle-percentage,必须明确区分“兼容基线”与“新增能力”。

## 5. Multi-Layer Model

Multi-layer 是目标契约。

最低要求:

- 完整覆盖当前 concurrent linear/radial/conic layers。
- 完整覆盖 edge compositor 的一到四层 directional masks。
- 保持 current layer order、neutral-layer behavior 与 `intersect` semantics,除非新实现以语义等价方式消除 neutral slots。
- Components、indexed stops 与 composite policy 都必须可定位到正确 layer。
- Raw `mask-image:*` 不自动拼接进 generated layer list;保持当前 source-owner conflict。

仍待决定:

- 使用 named layers、numbered layers,还是两者组合。
- 是否在覆盖当前三种 named gradient layers之外,新增 multiple same-type layers。
- Layer targeting 写在 `mask-g-*` prefix、value scope,还是独立 layer activator 上。
- Edge layers 是否进入通用 layer addressing,还是保留 dedicated edge bundle。
- List-valued mask longhands 如何与 generated layers 对齐。

## 6. Key Grammar Decision

下一步必须先确定 layer addressing。它至少要让以下状态互不冲突:

```txt
linear layer stop 0 color
radial layer stop 0 color
conic layer placement
left edge from position
right edge from position
```

可讨论的 naming shapes 包括 type-qualified `mask-g-*` fields、layer suffix/scope,或显式 layer indexes。它们都必须保持 `mask-g-*` 是 mask 独立 family,并让 LLM 从 token name 预测目标 layer。

## 7. Migration And Verification

- 为每个当前 public mask gradient/edge form建立 old-to-new mapping。
- Existing positive rule tests 必须有语义等价的新 token coverage。
- Existing merge tests 必须逐项证明 source ownership、edge overlap、important 与 conditions 不回退。
- 新增 indexed stops 与 multi-layer isolation tests。
- Storybook 必须继续覆盖 linear、radial、conic、mixed layers 与 edge fades,并增加 indexed-stop examples。
- Rules、merge behavior、tests、generated vocabulary、docs、VS Code preview 与 external skill 在同一 migration 中更新。

## 8. Non-Goals

- 不修改 background/border gradient assembly。
- 不共享或扩展 `g-*`。
- 不删除或弱化当前 mask/edge 能力。
- 不修改 sizing 或 spacing rules。
- 不恢复 `mask-border-*`;该边界见 [Mask Border Not Provided](../memory/mask-border-not-provided.md)。
- 不自动混合 raw 与 generated mask sources。

## 9. Next Step

先定 multi-layer addressing grammar,再定 indexed stop range、activation/default rules 与 current `from/via/to` mapping。之后拆成 dedicated mask compositor spec,以 current capability baseline + indexed stops + multi-layer isolation 作为验收标准。
