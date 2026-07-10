# Mask Gradient Refactor Discussion

状态:discussion / not approved

日期:2026-07-10

关联:

- [Gradient assembly spec](../specs/v00.01-gradient-assembly.md)
- [Gradient stop explicit-field syntax](gradient-stop-explicit-fields.md)
- [Gradient refactor historical discussion](gradient-refactor-discussion.md)

本文讨论 `mask-image` generated gradients 与 physical edge fades 的重新规划。它不是实现 spec,不批准任何候选 token,也不要求立即修改 rules、merge behavior、tests、Storybook、generated vocabulary 或 agent-facing skill。

## 1. Problem Statement

How might we 让用户与 LLM 用已经建立的 gradient assembly 心智模型描述 mask gradients,同时不隐藏 mask 独有的多层 image、alpha/luminance 与 compositing 行为?

当前 `mask-*` gradient engine 早于 shared gradient assembly。它能表达常用 mask 效果,但公共语法、stop 模型、layer ownership 与 merge behavior 已和 `background-gradient` / `border-gradient` 分叉。继续独立演进会增加模型必须记忆的例外;直接照搬 shared gradient assembly 又可能丢失 edge masks 的多层合成能力。

目标用户是直接编写 TeaCSS tokens 的开发者和生成 TeaCSS 的 LLM。成功标准不是 token 数量更少,而是:

- 单个 token 的作用可以从名称预测。
- mask 与 background/border gradient 的相同概念尽量使用同一模型。
- mask 特有的 layer/composite 行为保持显式,不会被一个看似普通的 gradient token 隐藏。
- raw `mask-image:*`、generated mask gradient、edge compositor 与 explicit `mask-composite:*` 的 owner/conflict 边界可解释、可测试。
- 目标语法只有一种 canonical spelling,不靠永久 compatibility aliases 维持旧模型。

## 2. Current Implementation

当前实现位于 `packages-presets/preset-standard/src/rules/masking.ts` 与 `merge-plugin.ts`,主要分成两组。

### 2.1 Generated mask gradients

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

### 2.2 Physical edge fades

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

### 2.3 Ordinary mask properties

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

## 3. What Changed In The Gradient Model

Accepted gradient assembly 已建立以下规则:

- Surface type 与 components 分离:`bg-gradient:<type>` / `border-gradient:<type>` 激活 surface,`g-*` 描述 assembly。
- 支持 `linear`、`radial`、`conic` 与三种 `repeating-*` types。
- Direction、position、radial geometry 与 interpolation 使用 `g-to:*`、`g-angle:*`、`g-from:*`、`g-at:*`、`g-shape:*`、`g-space:*`。
- Stops 使用 `g-<index>-color:*`、`g-<index>-at:*` 与 `g-<index>:none`,indexes 为 `0` through `9`。
- Color 与 position 是显式字段,不根据 value 猜字段。
- Angles 要求 CSS units;stop positions 按 active gradient type 验证。
- 每个 surface 只生成一个 main gradient layer。
- Generated source 与 ordinary image/source family 是明确的 source-owner conflict。
- Global component、surface-scoped component 与 surface default 有固定 fallback 顺序。

这些规则解决了当前 mask engine 的 type-in-prefix、fixed `from/via/to`、ambiguous stop field 与有限 gradient types 问题。但“每个 surface 只有一个 generated layer”不能直接覆盖 physical edge compositor。

## 4. Mask-Specific Constraints

### 4.1 Alpha and luminance

CSS gradient image 作为 mask source 时通常按 alpha 解释;opaque black 与 opaque white 在 alpha mode 下都保留像素,transparent 隐藏像素。`mask-mode:luminance` 会改变这一含义。

因此 mask examples 不能只说“black 显示、white 隐藏”或沿用 color-gradient 的视觉语言。默认 stop colors、Storybook explanations 与 token learning 必须明确它们依赖 alpha/luminance mode。

### 4.2 Multiple image layers are semantic

Background/border 当前只允许一个 generated gradient layer。Mask edge fades 的 `x` / `y` / four-side intersection 天然需要多个 layers,layer order 与 composite operators 会影响结果。

Multiple mask layers 不是单纯的 implementation detail。若公共 token 激活多层 output,讨论必须覆盖:

- layer activation 与 stable order;
- `mask-composite` operator count/order;
- `mask-position` / `mask-size` / `mask-repeat` 等 list-valued properties 如何对齐;
- generated layers 与 raw `mask-image:*` 是否能共存;
- later-token-wins 是替换整个 source bundle,还是修改 bundle 内的一个 layer。

### 4.3 Composite ownership

单个 generated gradient layer 不需要 TeaCSS 强制输出 `mask-composite:intersect`。多个 edge layers 若要相交则需要 composite policy。

因此 generated gradient source owner 与 edge compositor bundle 不应自动拥有完全相同的 properties。显式 `mask-composite:*` 与 compositor primitive default 谁赢,必须像 border gradient 的 primitive slice default 一样有清晰边界,不能依赖偶然 emission order。

### 4.4 Raw image escape hatch

`mask-image:[radial-gradient(...)]` 必须继续作为 ordinary property escape hatch。Generated mask gradient 若也写 `mask-image`,两者至少是 source-owner conflicts;除非未来明确设计完整 layer composer,否则不应静默把 raw image 与 generated layer 拼成一个 list。

### 4.5 Physical directions

Gradient value positions 使用 CSS native values,例如 `g-to:bottom`;TeaCSS physical direction codes 用于 property family structure 时可继续是 `t/r/b/l/x/y`。Edge compositor 是否保留这些 codes,与 ordinary gradient direction 是否使用 `g-to:*`,是两个独立问题。

## 5. Candidate Directions

以下方向用于比较,均未批准。

### Direction A: Exact single-surface reuse

新增一个 generated mask surface,完全复用 gradient components 与 indexed stops。概念示例:

```txt
mask-gradient:linear
g-to/mask:bottom
g-0-color/mask:black
g-0-at/mask:0%
g-9-color/mask:transparent
g-9-at/mask:100%
```

Characteristics:

- 一个 mask surface 只生成一个 gradient layer。
- `mask` 成为新的 component scope。
- `mask-gradient:*` 与 `mask-image:*` 是 source-owner conflict。
- 不在同一 surface 内组合 linear/radial/conic layers。
- Physical edge fades 不属于这个 model。

Advantages:

- 与 accepted gradient assembly 的预测模型最一致。
- 可直接获得 repeating types、indexed stops、explicit fields 与 interpolation。
- 单层 output 不需要隐式 `mask-composite`。

Risks:

- 现有 linear/radial/conic intersection 能力消失或需要另一套 API。
- Global `g-*` 是否应该同时影响 mask 需要谨慎确认;gradient colors 用于 visual paint 与用于 mask alpha 的意图常不同。

### Direction B: Shared single-gradient surface plus separate edge compositor

普通 mask gradient 采用 Direction A。Physical edge fades 作为独立 compositor family,只复用“type/components/explicit fields/owner bundle”这些设计原则,不假装自己是单层 gradient surface。

Characteristics:

- `mask-gradient:<type>` 负责一个 ordinary generated mask gradient。
- Edge activators、edge stop fields、layer order 与 composite policy 在独立专题中定义。
- Ordinary gradient 与 edge compositor 默认互相替换,除非未来 spec 明确设计它们的 layer composition。
- Edge compositor 的 generated `mask-image` + primitive composite policy 被视为一个 source bundle。

Advantages:

- 相同概念使用 shared gradient model,mask 特有复杂度留在明确边界内。
- 可以先完成 single-gradient 设计,再独立验证 edge layering,不必一次解决通用 mask layer DSL。
- 保留 edge convenience 的空间,同时移除当前单个 `mask-linear` 隐式占用三层 image 的意外行为。

Risks:

- 用户仍需理解两套 activator:ordinary mask gradient 与 edge compositor。
- 若 edge component naming 与 `g-*` 差异过大,仍会形成新的记忆负担。

### Direction C: Full numbered mask layer compositor

把每个 generated mask gradient 和 edge fade 都建模为显式 numbered layer,并让每层拥有 type、components、stops 与 composite operator。

Advantages:

- 表达能力最完整,可以组合 linear/radial/conic/raw-like generated layers。
- Layer order、per-layer composite 与 list-valued longhands 有理论上的统一入口。

Risks:

- 公共语法与 merge plugin 复杂度显著增加。
- 用户必须管理 layer indexes,LLM 生成与局部修改更容易破坏 list alignment。
- 当前需求没有证明 TeaCSS 需要一个通用 mask layer language。

这是 10x capability 方向,不适合作为第一版默认选择。

### Direction D: Keep current families, retrofit explicit fields

保留 `mask-linear` / `mask-radial` / `mask-conic` 与多层 intersection engine,只把 stops 改为 explicit color/position fields,并补齐 repeating types 或部分 `g-*` concepts。

Advantages:

- 对当前 implementation architecture 改动较小。
- 保留现有多类型 intersection 与 edge behavior。

Risks:

- Type-in-prefix 与 fixed layer slots 继续偏离 shared gradient assembly。
- “看起来像改名,实际仍是另一套模型”,长期会保留大部分认知成本。
- Repeating type、indexed stops 与 surface scoping 很容易继续产生例外。

### Direction E: Remove generated mask gradients

只保留 `mask-image:*` arbitrary values 与普通 mask longhands,删除 generated mask gradient 和 edge convenience families。

Advantages:

- Public vocabulary 与 merge behavior 最小。
- 所有复杂 layer behavior 都由原生 CSS 明确表达。

Risks:

- TeaCSS 失去高频、难手写且适合结构化生成的 mask use cases。
- 用户与 LLM 必须在 bracket arbitrary value 内重建完整 gradient grammar。

这个方向是有价值的基线,但不符合“让相同 gradient concepts 可预测复用”的目标。

## 6. Initial Recommendation For Discussion

优先继续评估 Direction B:

1. Ordinary generated mask gradient 复用 accepted gradient assembly 的 type/component/indexed-stop 结构。
2. `mask-image:*` 保持 raw escape hatch,与 ordinary generated mask gradient 明确冲突。
3. Ordinary generated mask gradient 只生成一个 layer,不隐式输出 `mask-composite`。
4. Physical edge fades 保留为独立 mask compositor problem。
5. 第一阶段不引入通用 numbered mask layer DSL。

这个 recommendation 只是讨论起点。它刻意不批准 `mask-gradient:*`、`/mask` scope 或任何 edge token spelling。

## 7. Decisions Needed Before A Spec

### 7.1 Surface and scope names

- Generated type token 是否为 `mask-gradient:<type>`?
- Shared component scope 是否为 `mask`?
- Unscoped global `g-*` 是否允许 feeding mask,还是 mask components 必须显式 scoped 以避免 visual color stops 意外影响 alpha masks?

### 7.2 Supported types

- 是否与 shared gradient assembly 一样支持六种 normal/repeating types?
- Bare generated mask gradient 的 default stops 是 `black 0% -> transparent 100%`,还是其他 semantic default?
- Bare radial/conic mask 是否需要不同 defaults?

### 7.3 Component reuse

- 是否原样复用 `g-to`、`g-angle`、`g-from`、`g-at`、`g-shape`、`g-space`?
- Mask interpolation 是否默认 `in oklab`,还是 alpha mask 不应引入这一 default?
- Indexed stops 是否同样支持 `0` through `9` 与 `none`?

### 7.4 Source ownership

- `mask-gradient:*` 与 `mask-image:*` 是否 whole-source later-token-wins?
- Generated gradient 与 edge compositor 是否 whole-bundle conflicts?
- 是否明确禁止 generated gradient 与 raw image 的自动 layer concatenation?

### 7.5 Edge compositor

- Edge activation 的 public shape 是 single edge、axis pair、还是可累积 side components?
- Edge stops 是否使用 indexed explicit fields,还是只需要显式 `from-color` / `from-at` / `to-color` / `to-at`?
- `x` / `y` 是 physical axis aliases 还是两个 side activators 的 shorthand expansion?
- Edge layer order 是否固定为 top/right/bottom/left,以及 order 是否为 public semantics?
- Edge compositor 默认 composite 是否固定为 `intersect`,是否允许 override?

### 7.6 Other mask longhands

- Generated single layer 是否允许普通 `mask-position:*` / `mask-size:*` / `mask-repeat:*` 直接配置?
- Edge multi-layer bundle 如何与这些 list-valued longhands 对齐?
- 一个 scalar ordinary longhand 是否广播到所有 generated layers,还是必须输出 matching lists?

### 7.7 Migration boundary

- 旧 `mask-linear` / `mask-radial` / `mask-conic` / edge families 是否直接移除,不保留 aliases?
- Existing Storybook pages 是否收敛成 `mask-gradient` 与 `mask-edges`,或使用其他 property/page headings?
- Generated vocabulary 与 published TeaCSS skill 何时同步迁移?

## 8. Assumptions To Validate

- [ ] Most users need one generated mask gradient more often than mixed linear/radial/conic layers. Validate against current Storybook examples and repository usage.
- [ ] Physical edge fades are valuable enough to keep as a first-class family. Validate with intended product examples rather than only implementation history.
- [ ] Reusing `g-*` components reduces LLM error rate even when mask defaults differ. Validate with representative generation/edit prompts.
- [ ] A single-layer generated mask can safely compose with ordinary mask longhands without hidden list alignment. Verify against CSS Masking behavior in Chromium.
- [ ] Edge intersection can be expressed as a stable generated bundle across supported browsers. Verify layer order and `mask-composite` semantics with focused browser fixtures.
- [ ] No external users require compatibility aliases during the pre-1.0 migration. Confirm before implementation.

## 9. Not Doing In This Discussion

- No change to sizing or spacing rules.
- No resurrection of `mask-border-*`; Chromium support decision remains governed by [Mask Border Not Provided](../memory/mask-border-not-provided.md).
- No implementation or accepted behavior contract.
- No compatibility plan disguised as final syntax.
- No general-purpose arbitrary mask layer DSL unless simpler directions fail validation.
- No automatic mixing of raw `mask-image:*` with generated layers.
- No assumption that black/white have fixed visibility semantics independent of `mask-mode`.

## 10. Suggested Next Step

Resolve the decisions in sections 7.1 through 7.5 first. If Direction B remains preferred, split the result into a dedicated mask compositor spec with two explicit surfaces:

1. single generated mask gradient;
2. physical edge compositor bundle.

Only after that spec is accepted should implementation, merge behavior, migration tests, Storybook, generated vocabulary, docs and external skill change together.
