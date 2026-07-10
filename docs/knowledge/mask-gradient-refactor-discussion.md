# Mask Gradient Refactor Discussion

状态:discussion / not approved

日期:2026-07-10

关联:

- [Gradient assembly spec](../specs/v00.01-gradient-assembly.md)
- [Gradient stop explicit-field syntax](gradient-stop-explicit-fields.md)
- [Gradient refactor historical discussion](gradient-refactor-discussion.md)

本文讨论 `mask-image` generated gradients 与 physical edge fades 的重新规划。它已经确认 `mask-gradient:<type>` + `mask-g-*` naming boundary,但不是实现 spec,尚未批准具体 component set、behavior 或 edge tokens,也不要求立即修改 rules、merge behavior、tests、Storybook、generated vocabulary 或 agent-facing skill。

## 1. Confirmed Discussion Boundary

Mask gradient 不与 background/border gradient 共用 assembly、component state、scope 或 public tokens。

明确边界:

- Mask 有自己的 rule engine 与 merge boundary。
- Mask 不复用 `g-*` 系列。
- 不新增 `g-*/mask:*`、`g-*/mask-gradient:*` 或其他 mask scope。
- Unscoped `g-*` 永远不参与 mask output。
- Generated mask gradient 的 type activator 使用 `mask-gradient:<type>` naming shape。
- Generated mask gradient 的其他 components 与 stops 使用独立的 `mask-g-*` abbreviated family。
- `mask-g-*` 由 mask rule engine 独立解析;它与 `g-*` 不共享 token、state、scope、merge atoms、defaults 或 fallback。
- Gradient assembly 只作为命名与结构设计的参考,不是 mask runtime dependency。
- Mask 可以参考 type token、显式字段、indexed stop 与 source-owner conflict 的清晰度,但 public prefix 必须属于 mask 自己。

因此 accepted gradient assembly 继续只覆盖 background 与 border。未来 mask spec 不应反向扩大 `g-*` 的 surface scope。

## 2. Problem Statement

How might we 为 mask gradients 建立一套独立、可预测、mask-specific 的命名模型,同时借鉴 gradient 重构中已经验证过的显式命名原则,并保留 mask 独有的多层 image、alpha/luminance 与 compositing 能力?

当前 `mask-*` gradient engine 早于 gradient assembly。它能表达常用 mask 效果,但 type、stop、layer ownership 与 merge behavior 混在一套隐式 compositor 中。重新规划的目标不是让 mask 加入 shared gradient assembly,而是避免重复已经发现的命名问题。

目标用户是直接编写 TeaCSS tokens 的开发者和生成 TeaCSS 的 LLM。成功标准:

- 单个 token 的作用可以从 mask-specific 名称预测。
- Color、position、type、geometry 与 composite 等概念不靠 value parser 猜字段。
- Raw `mask-image:*`、generated mask gradient、edge compositor 与 explicit `mask-composite:*` 的 owner/conflict 边界可解释、可测试。
- Mask 特有的 layer/composite 行为保持显式,不会被一个看似普通的 gradient token 隐藏。
- Mask vocabulary 自成体系;理解或修改 mask 不要求追踪 background/border 的 `g-*` state。
- 目标语法只有一种 canonical spelling,不靠永久 compatibility aliases 维持旧模型。

## 3. Current Implementation

当前实现位于 `packages-presets/preset-standard/src/rules/masking.ts` 与 `merge-plugin.ts`,主要分成两组。

### 3.1 Generated mask gradients

当前 type/setup families:

```txt
mask-linear
mask-linear:<angle>
mask-radial
mask-radial:<shape-or-size>
mask-conic
mask-conic:<angle>
```

当前 stops 把 color 与 position 复用在同一个 token prefix:

```txt
mask-linear-from:black
mask-linear-from:20%
mask-linear-via:white
mask-linear-via:50%
mask-linear-to:transparent
mask-linear-to:80%
```

同一个 token 作用于 color 还是 position 由 value parser 判断。每个 gradient 固定为 `from` / optional `via` / `to` 三个位置,不支持 indexed stops、explicit stop fields、stop deactivation 或 repeating gradients。

激活任意一种 generated mask gradient 时,当前 engine 都会占有:

```css
mask-image: var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);
mask-composite: intersect;
```

未使用的 layer 由 opaque white gradient 作为 neutral layer。这个设计让 linear、radial 与 conic masks 可以在同一元素上相交组合,但也意味着一个看似单层的 `mask-linear` token 实际写入三个 image layers 和 composite policy。

### 3.2 Physical edge fades

当前 edge families:

```txt
mask-t-from:*
mask-r-from:*
mask-b-from:*
mask-l-from:*
mask-x-from:*
mask-y-from:*

mask-t-to:*
mask-r-to:*
mask-b-to:*
mask-l-to:*
mask-x-to:*
mask-y-to:*
```

单边生成一个 directional linear layer;`x` / `y` 会生成两个 layers;四个 physical sides 最多共同组成四层 linear masks。它们依赖 `mask-composite:intersect` 才能表达“所有边缘条件同时生效”。

### 3.3 Ordinary mask properties

普通 property families 仍独立存在:

```txt
mask-image:*
mask-position:*
mask-size:*
mask-repeat:*
mask-origin:*
mask-clip:*
mask-mode:*
mask-composite:*
mask-type:*
```

这些 properties 中多数是 list-valued。任何 generated multi-layer design 都必须说明对应 list 的数量、顺序与对齐关系,不能只讨论 `mask-image` 字符串。

## 4. Naming Lessons From Gradient

Gradient assembly 只提供以下命名参考,不提供可复用 token 或 runtime state。

### 4.1 Useful principles

- Type activator 与其他字段分开,避免一个 token 同时承担 type、angle 与 interpolation。
- Color 与 position 使用显式字段,不根据 value 判断字段角色。
- Repeated stops 使用稳定 index,局部修改不需要重写整个 stop list。
- Field names 直接表达输出角色,例如 `color` 与 `at`。
- `none` 作为明确 deactivation marker,不伪装成 color。
- Generated source 与 raw property value 是明确的 source-owner conflict。
- 只有一种 canonical spelling;旧命名不永久保留 aliases。

### 4.2 What mask does not inherit

- 不继承 `g-to:*`、`g-angle:*`、`g-from:*`、`g-at:*`、`g-shape:*` 或 `g-space:*`。
- 不继承 `g-<index>-color:*`、`g-<index>-at:*` 或 `g-<index>:none`。
- 不继承 global/scoped component fallback。
- 不要求与 background/border 使用相同 defaults。
- 不要求一个 mask source 只能有一个 layer。
- 不把 mask validity 或 merge behavior 放进 shared gradient resolver。
- `mask-g-*` 虽然借鉴 `g-*` 的 abbreviated naming pattern,但它是独立的 mask public family,不是 scoped `g-*`。

Mask 若采用相似概念,必须使用 mask-specific prefix 并由 mask rule engine 独立解析。

## 5. Mask-Specific Constraints

### 5.1 Alpha and luminance

CSS gradient image 作为 mask source 时通常按 alpha 解释;opaque black 与 opaque white 在 alpha mode 下都保留像素,transparent 隐藏像素。`mask-mode:luminance` 会改变这一含义。

因此 mask examples 不能只说“black 显示、white 隐藏”或沿用 color-gradient 的视觉语言。默认 stop colors、Storybook explanations 与 token learning 必须明确它们依赖 alpha/luminance mode。

### 5.2 Multiple image layers are semantic

Mask edge fades 的 `x` / `y` / four-side intersection 天然需要多个 layers,layer order 与 composite operators 会影响结果。

Multiple mask layers 不是单纯的 implementation detail。若公共 token 激活多层 output,讨论必须覆盖:

- layer activation 与 stable order;
- `mask-composite` operator count/order;
- `mask-position` / `mask-size` / `mask-repeat` 等 list-valued properties 如何对齐;
- generated layers 与 raw `mask-image:*` 是否能共存;
- later-token-wins 是替换整个 source bundle,还是修改 bundle 内的一个 layer。

### 5.3 Composite ownership

单个 generated gradient layer 不需要 TeaCSS 强制输出 `mask-composite:intersect`。多个 edge layers 若要相交则需要 composite policy。

因此 generated gradient source owner 与 edge compositor bundle 不应自动拥有完全相同的 properties。显式 `mask-composite:*` 与 compositor primitive default 谁赢,必须有清晰边界,不能依赖偶然 emission order。

### 5.4 Raw image escape hatch

`mask-image:[radial-gradient(...)]` 必须继续作为 ordinary property escape hatch。Generated mask gradient 若也写 `mask-image`,两者至少是 source-owner conflicts;除非未来明确设计完整 layer composer,否则不应静默把 raw image 与 generated layer 拼成一个 list。

### 5.5 Physical directions

Mask gradient value positions 应使用 CSS native values。TeaCSS physical direction codes 用于 edge family structure 时可继续是 `t/r/b/l/x/y`。普通 mask gradient direction 与 edge activator 是两个独立命名问题。

## 6. Candidate Naming Directions

Direction A 的 prefix boundary 已确认;示例中的具体 component set 与其他 directions 仍用于比较,尚未成为 behavior contract。

### Direction A: Abbreviated mask-g component prefix

Type activator 保留完整 `mask-gradient:*`;其他 components 与 stops 使用 `mask-g-*`:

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

Advantages:

- 比完整 `mask-gradient-*` component prefix 简短,但仍通过 `mask-g-` 明确归属 mask gradient。
- 不需要 component scope 或跨 gradient/mask fallback。
- 与 `g-*` naming rhythm 相似,但不会让 mask 加入 shared gradient assembly。
- Indexed stop fields 仍保持 color/position explicitness。

Risks:

- `mask-g-from:*` 作为 conic start angle 时可能与旧 stop `from` 心智模型混淆,需要选择更明确字段名。
- Implementers 必须避免因为名称相似而复用 `g-*` resolver、scope 或 merge atoms。
- 若未来支持 multiple generated mask layers,单一 prefix 仍需新的 layer addressing 设计。

这一 naming direction 已确认;具体 component set 与 behavior 仍待 spec 决定。

### Direction B: Full mask-gradient component prefix

所有 components 与 stops 都使用完整 `mask-gradient-*` prefix:

```txt
mask-gradient:linear
mask-gradient-to:bottom
mask-gradient-angle:45deg
mask-gradient-at:center
mask-gradient-shape:circle
mask-gradient-0-color:black
mask-gradient-0-at:0%
mask-gradient-9-color:transparent
```

Advantages:

- 每个 token 的完整 family ownership 最直接。

Risks:

- 比已确认的 `mask-g-*` direction 冗长。
- 重复 `mask-gradient-` 会增加 authored class 与 generated examples 的视觉噪音。

这个方向作为命名对照保留,不再是首选。

### Direction C: Type-qualified mask families

保留 type-in-prefix,但把字段改为显式命名:

```txt
mask-linear:45deg
mask-linear-0-color:black
mask-linear-0-at:0%
mask-linear-9-color:transparent
mask-linear-9-at:100%

mask-radial-shape:circle
mask-radial-at:center
mask-radial-0-color:black
mask-radial-9-color:transparent
```

Advantages:

- 每个字段天然知道适用 type,不需要 inactive component rules。
- 最接近当前 vocabulary,implementation migration 较直接。

Risks:

- 相同 stop vocabulary 会在每个 type 下重复。
- 更换 type 时必须重写 component token prefixes。
- 多种 type 是否继续作为可组合 layers,还是互相冲突,仍不明确。
- Repeating variants 会进一步扩展 type-qualified prefixes。

### Direction D: Full numbered mask layer compositor

把每个 generated mask gradient 和 edge fade 建模为显式 numbered mask layer,每层拥有独立 type、fields、stops 与 composite operator。

Advantages:

- 表达能力最完整,可以组合 linear/radial/conic/edge layers。
- Layer order 与 per-layer composite 可以成为显式语义。

Risks:

- Public syntax 与 merge plugin 复杂度显著增加。
- 用户必须管理 layer indexes,LLM 生成与局部修改更容易破坏 list alignment。
- 当前需求没有证明 TeaCSS 需要一个通用 mask layer language。

这是 10x capability 方向,不适合作为第一版默认选择。

### Direction E: Remove generated mask gradients

只保留 `mask-image:*` arbitrary values 与普通 mask longhands,删除 generated mask gradient 和 edge convenience families。

Advantages:

- Public vocabulary 与 merge behavior 最小。
- 所有复杂 layer behavior 都由原生 CSS 明确表达。

Risks:

- TeaCSS 失去高频、难手写且适合结构化生成的 mask use cases。
- 用户与 LLM 必须在 bracket arbitrary value 内重建完整 gradient grammar。

这个方向是有价值的基线,但不符合建立 predictable mask-specific vocabulary 的目标。

## 7. Initial Recommendation For Discussion

以 Direction A 作为已确认 naming direction,同时把 physical edge fades 放在独立 mask-specific namespace 中:

1. Ordinary generated mask gradient type 使用 `mask-gradient:<type>`。
2. Geometry、direction、interpolation 与 indexed stops 使用 `mask-g-*` abbreviated family。
3. 不提供任何 `g-*` alias、mask scope 或跨 gradient/mask fallback。
4. `mask-image:*` 保持 raw escape hatch,与 generated mask gradient 明确冲突。
5. Ordinary generated mask gradient 是否只生成一个 layer,需要与现有 mixed linear/radial/conic use cases一起确认。
6. Physical edge fades 使用独立 edge compositor family,不占用 `mask-g-*` component prefixes。
7. 第一阶段不引入通用 numbered mask layer DSL。

已确认的是 `mask-gradient:<type>` + `mask-g-*` naming boundary。具体 types、component names、indexed stop range、defaults、layer behavior 与 edge token spelling 仍未批准。

## 8. Decisions Needed Before A Spec

### 8.1 Public naming family

- Type activator 使用 `mask-gradient:<type>`。
- Components 与 stops 使用独立 `mask-g-*` family,不使用完整 `mask-gradient-*` component prefix。
- Conic start angle 应使用 `mask-g-from:*`、`mask-g-start-angle:*` 或其他无歧义名称?
- Stop fields 是否采用 `mask-g-<index>-color:*` / `mask-g-<index>-at:*` / `mask-g-<index>:none` 的完整集合?

### 8.2 Supported types and layers

- 是否支持六种 normal/repeating types?
- 同一元素上的多个 mask gradient types 是互相冲突,还是成为多个 generated layers?
- Bare generated mask gradient 的 default stops 是 `black 0% -> transparent 100%`,还是其他 semantic default?
- Bare radial/conic mask 是否需要不同 defaults?

### 8.3 Mask-specific fields

- Mask 是否需要 direction、start angle、position、radial geometry 与 interpolation 的全部字段?
- Mask interpolation 是否默认 `in oklab`,还是 alpha mask 应使用不同 default?
- Indexed stops 是否支持 `0` through `9` 与 `none`?
- Stop position validation 是否按 active mask gradient type 独立执行?

### 8.4 Source ownership

- Generated mask gradient 与 `mask-image:*` 是否 whole-source later-token-wins?
- Generated gradient 与 edge compositor 是否 whole-bundle conflicts?
- 是否明确禁止 generated gradient 与 raw image 的自动 layer concatenation?

### 8.5 Edge compositor

- Edge family 使用什么独立 prefix,才能与 ordinary `mask-g-*` 清晰分离?
- Edge activation 是 single edge、axis pair、还是可累积 side components?
- Edge stops 使用 indexed explicit fields,还是只需要显式 `from-color` / `from-at` / `to-color` / `to-at`?
- `x` / `y` 是 physical axis aliases 还是两个 side activators 的 shorthand expansion?
- Edge layer order 是否固定为 top/right/bottom/left,以及 order 是否为 public semantics?
- Edge compositor 默认 composite 是否固定为 `intersect`,是否允许 override?

### 8.6 Other mask longhands

- Generated single layer 是否允许普通 `mask-position:*` / `mask-size:*` / `mask-repeat:*` 直接配置?
- Multi-layer bundle 如何与这些 list-valued longhands 对齐?
- 一个 scalar ordinary longhand 是否广播到所有 generated layers,还是必须输出 matching lists?

### 8.7 Migration boundary

- 旧 `mask-linear` / `mask-radial` / `mask-conic` / edge families 是否直接移除,不保留 aliases?
- Existing Storybook pages 是否收敛成 `mask-gradient` 与 `mask-edges`,或使用其他 property/page headings?
- Generated vocabulary 与 published TeaCSS skill 何时同步迁移?

## 9. Assumptions To Validate

- [ ] `mask-g-*` 在保持 mask ownership 可预测的同时比完整 `mask-gradient-*` 更易生成与扫描。用 representative generate/edit prompts 验证。
- [ ] Most users need one generated mask gradient more often than mixed linear/radial/conic layers. Validate against current Storybook examples and repository usage.
- [ ] Physical edge fades are valuable enough to keep as a first-class family. Validate with intended product examples rather than only implementation history.
- [ ] Indexed explicit stop fields improve mask authoring without forcing background/border `g-*` knowledge. Validate with independent mask examples.
- [ ] A single-layer generated mask can safely compose with ordinary mask longhands without hidden list alignment. Verify against CSS Masking behavior in Chromium.
- [ ] Edge intersection can be expressed as a stable generated bundle across supported browsers. Verify layer order and `mask-composite` semantics with focused browser fixtures.
- [ ] No external users require compatibility aliases during the pre-1.0 migration. Confirm before implementation.

## 10. Not Doing In This Discussion

- No shared public tokens or runtime state between mask and gradient assembly.
- No `g-*` mask components, aliases or scopes.
- No full `mask-gradient-*` component family;完整 spelling 只保留给 type activator `mask-gradient:<type>`。
- No change to background/border gradient behavior.
- No change to sizing or spacing rules.
- No resurrection of `mask-border-*`; Chromium support decision remains governed by [Mask Border Not Provided](../memory/mask-border-not-provided.md).
- No implementation or accepted behavior contract.
- No compatibility plan disguised as final syntax.
- No general-purpose arbitrary mask layer DSL unless simpler directions fail validation.
- No automatic mixing of raw `mask-image:*` with generated layers.
- No assumption that black/white have fixed visibility semantics independent of `mask-mode`.

## 11. Suggested Next Step

Naming family 已确认。下一步先确定 section 8.2 的 single-layer versus multi-layer behavior,再确定 `mask-g-*` 的具体 component set、indexed stop range 与 defaults。这些决定会约束 edge compositor 与 merge model,不应反过来用当前 implementation shape 锁定行为。

命名和 layer model 定稿后,再拆成 dedicated mask compositor spec。只有 spec accepted 后,implementation、merge behavior、migration tests、Storybook、generated vocabulary、docs 与 external skill 才一起修改。
