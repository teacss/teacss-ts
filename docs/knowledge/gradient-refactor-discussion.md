# Gradient Refactor Discussion

状态:discussion draft / not finalized / not implementation spec

日期:2026-07-09

范围:这份文档记录 TeaCSS gradients 体系重构的讨论稿。它不是 spec,不要求立即改代码、测试、Storybook、skills 或 generated vocabulary。等方向最终定稿后,再从这里拆分成 `docs/specs/` 中可验证、可实现的行为合同。

## 1. 目标

Gradients 当前覆盖 background、border、mask 和 mask-border 等多个使用场景,但规则、CSS 变量、Storybook 页面和 token reference 分散在不同 family 里。重构讨论的目标是先统一 mental model,再决定是否调整 public token。

本轮讨论只针对四个 CSS 属性的 gradient image/source 生成:`background-image`、`border-image-source`、`mask-image`、`mask-border-source`。其他 CSS 属性不进入这份讨论稿。

讨论时优先级保持 TeaCSS 的核心原则:

- LLM 和人都能从 token 稳定预测输出。
- 只保留一种 canonical 写法;不为了兼容保留多套 alias。
- CSS value side 默认保持 CSS 原生 grammar;TeaCSS 只在 family 自己定义的 property-side 段使用自己的命名规则。
- Storybook 的页面、侧边栏、Token reference 分组标题和 core examples 必须能直接解释 emitted CSS。
- 目前只讨论方向,不讨论兼容策略;定稿实现后需要删掉多余测试案例或文件。

## 2. 当前实现面

当前 gradients 规则主要在:

- `packages-presets/preset-standard/src/rules/gradients.ts`
- `packages-presets/preset-standard/src/rules/gradients.test.ts`
- `packages-presets/preset-standard/src/rules/masking.ts`
- `packages-presets/preset-standard/src/rules/masking.test.ts`
- `packages-presets/preset-standard/src/merge-plugin.ts`
- `stories/backgrounds/BackgroundGradientsDemo.tsx`
- `stories/borders/BorderGradientsDemo.tsx`
- `stories/masking/MaskGradientsDemo.tsx`
- `docs/knowledge/vocabulary.md`
- `stories/_vocab/categories.ts`

相关 helper 包括:

- `resolveGradientAngle`
- `resolveGradientDirective`
- `resolveGradientInterpolation`
- `resolveStopColor`

当前 background gradient family:

```txt
bg-linear
bg-linear:<angle-or-interpolation>
bg-linear-to:<css-side-or-corner>
bg-radial
bg-radial:<shape-or-size-or-interpolation>
bg-radial-at:<css-position>
bg-conic
bg-conic:<angle-or-interpolation>
bg-conic-at:<css-position>
bg-from:<color-or-position>
bg-via:<color-or-position>
bg-to:<color-or-position>
bg-from-position:<length-percentage>
bg-via-position:<length-percentage>
bg-to-position:<length-percentage>
```

当前 border gradient family 与 background 大体平行,输出 `border-image-source`:

```txt
border-linear
border-linear:<angle-or-interpolation>
border-linear-to:<css-side-or-corner>
border-radial
border-radial:<shape-or-size-or-interpolation>
border-radial-at:<css-position>
border-conic
border-conic:<angle-or-interpolation>
border-conic-at:<css-position>
border-from:<color-or-position>
border-via:<color-or-position>
border-to:<color-or-position>
border-from-position:<length-percentage>
border-via-position:<length-percentage>
border-to-position:<length-percentage>
```

Mask gradients 相关但不完全相同。它们有 alpha-oriented stop behavior,输出到 `mask-image`:

```txt
mask-linear
mask-radial
mask-conic
mask-linear-from:
mask-linear-via:
mask-linear-to:
mask-radial-from:
mask-radial-via:
mask-radial-to:
mask-conic-from:
mask-conic-via:
mask-conic-to:
```

当前 `mask-border-source` 可以接受 arbitrary image,但还没有专用 gradient assembly:

```txt
mask-border-source:
```

## 3. 已有约束

来自 axis alias 讨论稿的约束需要延续到 gradient 重构:

- `to:` / `at:` 值保持 CSS value side,不改成 TeaCSS 方向码。例如 `g-to:right`、`g-at:top-right`、`g-at:50%_75%` 都使用 CSS 原生方向词。
- 如果新增或重命名 property-side axis family,才使用 TeaCSS 方向码;不要机械替换 CSS value 或 CSS property term。

## 4. 当前提案快照

### 4.1 Mental Model

Gradient 重构倾向改为 TeaCSS 声明式语法:

1. 用真实 property family 定义 gradient image type。
2. 用共享 `g-*` component token 定义 geometry、position、shape、size、interpolation 和 stops。
3. 默认 `g-*` 是全局 component,同时服务所有 active gradient surfaces。
4. 用户可以通过 surface-scoped token 覆盖某个 surface 的 component。

当前讨论确认 active gradient surfaces 为 `background`、`border`、`mask`、`mask-border` 四类,分别通过 `bg-image:*`、`border-image:*`、`mask-image:*`、`mask-border-image:*` 激活。

### 4.2 Surface Type Tokens

Background type token:

```txt
bg-image:linear
bg-image:radial
bg-image:conic
bg-image:repeating-linear
bg-image:repeating-radial
bg-image:repeating-conic
```

`bg-image:*` 输出 `background-image:*-gradient(...)` 或 `repeating-*-gradient(...)`。

Border type token:

```txt
border-image:linear
border-image:radial
border-image:conic
border-image:repeating-linear
border-image:repeating-radial
border-image:repeating-conic
```

`border-image:*` 输出 `border-image-source:*-gradient(...)` 或 `repeating-*-gradient(...)`。

Mask type token 进入同一声明式模型,覆盖 `mask-image` 的 gradient image 生成:

```txt
mask-image:linear
mask-image:radial
mask-image:conic
mask-image:repeating-linear
mask-image:repeating-radial
mask-image:repeating-conic
```

`mask-image:*` 输出 `mask-image:*-gradient(...)` 或 `repeating-*-gradient(...)`。这个决定只覆盖 `mask-image` 的渐变生成。

Mask-border type token 进入同一声明式模型,覆盖 `mask-border-source` 的 gradient image 生成。当前讨论稿使用 `mask-border-image` 作为 token family:

```txt
mask-border-image:linear
mask-border-image:radial
mask-border-image:conic
mask-border-image:repeating-linear
mask-border-image:repeating-radial
mask-border-image:repeating-conic
```

`mask-border-image:*` 输出 `mask-border-source:*-gradient(...)` 或 `repeating-*-gradient(...)`。这个决定只覆盖 `mask-border-source` 的渐变生成。

### 4.3 Shared `g-*` Components

Source grammar notes:

- [CSS Images 4 gradients](https://drafts.csswg.org/css-images-4/#gradients) allow the same `<color-interpolation-method>` component on linear, radial and conic gradients. Radial gradients additionally accept `<radial-shape> || <radial-size>` plus `at <position>`.
- [CSS Color 4 color interpolation](https://www.w3.org/TR/css-color-4/#interpolation-space) defines `<color-interpolation-method>` as `in <rectangular-color-space>` or `in <polar-color-space> <hue-interpolation-method>?`.

Direction / position:

```txt
g-angle:* = linear gradient angle / conic start angle
g-to:right = linear gradient direction
g-at:<css-position> = radial / conic center position
```

`g-at:*` 支持 CSS position value side 的完整值,例如 `center`、`right`、`top-right`、`50%_75%`。这些值保持 CSS 原生方向词,不替换成 TeaCSS 方向码。带空格的位置值继续使用 TeaCSS value escaping,例如 `50%_75%` 表示 `50% 75%`。

`g-to:*` 只参与 linear / repeating-linear gradient direction。`g-angle:*` 在 linear / repeating-linear gradient 中表示 angle direction,在 conic / repeating-conic gradient 中表示 start angle。因此二者只在组装同一个 linear gradient direction 时冲突;如果它们在同一个 linear gradient scope 中同时出现,最后出现的 token 赢。`g-to:*` 不参与 radial / conic gradient assembly,也不覆盖 conic 的 `g-angle:*` start angle。

Radial shape / size:

```txt
g-shape:circle = radial circle ending shape
g-shape:ellipse = radial ellipse ending shape

g-size:closest-side = radial closest-side extent
g-size:farthest-side = radial farthest-side extent
g-size:closest-corner = radial closest-corner extent
g-size:farthest-corner = radial farthest-corner extent
g-size:<length-percentage> = one explicit radial size
g-size:[<length-percentage>_<length-percentage>] = two explicit radial sizes
g-size:[<radial-extent>_<radial-extent>] = two radial extent keywords
```

`g-shape:*` and `g-size:*` are radial-only geometry components. They are consumed by `radial` / `repeating-radial` surfaces and ignored by linear / conic assembly. If no radial surface is active, these tokens should not create gradient image output by themselves.

`g-shape:*` covers the full CSS `<radial-shape>` value set: `circle` and `ellipse`.

`g-size:*` covers the CSS Images 4 `<radial-size>` value set:

- one or two `<radial-extent>` keywords: `closest-side`、`farthest-side`、`closest-corner`、`farthest-corner`;
- one or two non-negative `<length-percentage>` values, including `0`, lengths such as `40px`, percentages such as `50%`, and bracketed compound values such as `[40px_60%]`.

When assembling a radial gradient, TeaCSS should emit one canonical CSS order before stops. The proposed order is `in space/hue shape size at position`, matching CSS Images examples while still keeping component output predictable. If `g-shape:*` is absent, CSS radial shape defaults apply. In CSS Images 4, a single explicit size can produce a circle, while two-component sizes are invalid with `circle` and otherwise describe the horizontal and vertical ellipse radii.

Interpolation:

```txt
g-space:srgb = rectangular srgb interpolation space
g-space:srgb-linear = rectangular srgb-linear interpolation space
g-space:display-p3 = rectangular display-p3 interpolation space
g-space:display-p3-linear = rectangular display-p3-linear interpolation space
g-space:a98-rgb = rectangular a98-rgb interpolation space
g-space:prophoto-rgb = rectangular prophoto-rgb interpolation space
g-space:rec2020 = rectangular rec2020 interpolation space
g-space:lab = rectangular lab interpolation space
g-space:oklab = oklab interpolation space
g-space:xyz = rectangular xyz interpolation space
g-space:xyz-d50 = rectangular xyz-d50 interpolation space
g-space:xyz-d65 = rectangular xyz-d65 interpolation space

g-space:hsl = hsl interpolation space
g-space:hwb = hwb interpolation space
g-space:lch = lch interpolation space
g-space:oklch = oklch interpolation space

g-hue:shorter = shorter hue interpolation
g-hue:longer = longer hue interpolation
g-hue:increasing = increasing hue interpolation
g-hue:decreasing = decreasing hue interpolation
```

`g-space:*` covers the full CSS Color 4 `<color-space>` set used by `<color-interpolation-method>`.

Rectangular spaces are `srgb`、`srgb-linear`、`display-p3`、`display-p3-linear`、`a98-rgb`、`prophoto-rgb`、`rec2020`、`lab`、`oklab`、`xyz`、`xyz-d50`、`xyz-d65`.

Polar spaces are `hsl`、`hwb`、`lch`、`oklch`.

`g-hue:*` covers the full CSS Color 4 `<hue-interpolation-method>` keyword set: `shorter`、`longer`、`increasing`、`decreasing`. CSS emits the trailing `hue` keyword, so `g-hue:longer` contributes `longer hue`.

`g-hue:*` only forms valid CSS with a polar color space. If a matching scoped `g-space:*` is polar, the output is `in <polar-space> <hue-method> hue`. If `g-hue:*` appears without `g-space:*`, the current proposal uses `oklch` as the implicit polar space, matching the existing TeaCSS shorthand behavior such as old `bg-linear:longer` -> `in oklch longer hue`. If the effective `g-space:*` is rectangular, the combination is invalid and should not emit a malformed color interpolation method.

If neither `g-space:*` nor `g-hue:*` is present, no explicit interpolation component is required; CSS Images 4 defaults gradient interpolation to Oklab. An implementation may still choose to emit `in oklab` explicitly for predictable generated CSS, but that should be a spec-level output decision rather than a separate user-facing token.

Stops:

```txt
g0-color:* = gradient stop color at index 0
g1-color:* = gradient stop color at index 1
g2-color:* = gradient stop color at index 2
gN-color:* = gradient stop color at any numeric index

g0-at:* = gradient stop position at index 0
g1-at:* = gradient stop position at index 1
g2-at:* = gradient stop position at index 2
gN-at:* = gradient stop position at any numeric index

g-stops:[<stop-list>] = compact gradient stop list
```

Stop 数量不固定。用户可以定义任意数量的 indexed stops,gradient assembly 按 numeric index 排序。默认 stop position 根据排序后的 stop 列表生成:第一个 stop 默认 `0%`,最后一个 stop 默认 `100%`,中间 stop 在两者之间平均分布。用户提供的 `gN-at:*` 会覆盖该 index stop 的默认位置。

`g-stops:[...]` 提供简单 stop-list 写法。整体 stop list 必须用 bracket arbitrary value 包住,这样逗号分隔的多个 stop items 会作为一个 TeaCSS token 处理。每个 item 内继续使用 TeaCSS value escaping 表达 CSS 空格。例如:

```txt
g-stops:[red-500_0deg_90deg,yellow-400_90deg_180deg,green-500_180deg_360deg]
```

这表示三个 gradient stops,每个 stop 都包含颜色和两个位置。

### 4.4 Scope And Priority

Scope token:

```txt
g-* = global gradient component, shared by every active gradient surface
g-*/background = background gradient component override
g-*/border = border gradient component override
g-*/mask = mask gradient component override
g-*/mask-border = mask-border gradient component override
```

Global `g-*` tokens serve all gradients at the same time. When multiple gradient surfaces are active, `bg-image:*`, `border-image:*`, `mask-image:*`, and `mask-border-image:*` should all read from the shared `g-*` component set by default.

Surface-scoped tokens have higher priority than global `g-*` only for their own surface. For example, `g0-color/border:*` overrides `g0-color:*` when assembling the border gradient, while background、mask 和 mask-border gradient assembly continues using `g0-color:*` unless those surfaces define their own scoped override.

Within the same target component and same scope, last token wins. Direction conflicts are type-aware: `g-angle:*` and `g-to:*` only compete when both define the same linear gradient direction. In conic gradients, `g-angle:*` remains the start angle and `g-to:*` is not consumed.

## 5. Example Targets

Basic linear background:

```txt
bg-image:linear g-to:right g0-color:teal-500 g1-color:pink-500
```

Linear background with interpolation:

```txt
bg-image:linear g-angle:45 g-space:oklch g-hue:shorter g0-color:cyan-500 g1-color:pink-500
```

Radial background:

```txt
bg-image:radial g-shape:circle g-size:closest-side g-at:center g0-color:white g1-color:transparent
bg-image:radial g-shape:circle g-at:top-right g0-color:white g1-color:transparent
```

Conic background:

```txt
bg-image:conic g-angle:90 g-at:50%_75% g-space:hsl g-hue:longer g0-color:cyan-500 g1-color:pink-500
```

Border gradient:

```txt
border-image:linear g-to:right g0-color:teal-500 g1-color:pink-500
border-image:repeating-conic g-angle:45 g-at:center g-space:oklch g0-color:cyan-500 g1-color:pink-500
```

Mask gradient:

```txt
mask-image:linear g-to:bottom g0-color:black g1-color:transparent
mask-image:radial g-shape:circle g-at:center g0-color:black g1-color:transparent
```

Mask-border gradient:

```txt
mask-border-image:linear g-to:right g0-color:black g1-color:transparent
mask-border-image:repeating-conic g-angle:45 g-at:center g0-color:black g1-color:transparent
```

Shared global gradient components with border overrides:

```txt
bg-image:linear border-image:linear g-to:right g0-color:teal-500 g1-color:pink-500 g0-color/border:amber-400 g1-color/border:ruby-500
```

Shared global gradient components with mask-border overrides:

```txt
bg-image:linear mask-border-image:linear g-to:right g0-color:teal-500 g1-color:pink-500 g0-color/mask-border:black g1-color/mask-border:transparent
```

Indexed stops:

```txt
bg-image:linear g0-color:teal-500 g0-at:10% g1-color:cyan-500 g1-at:50% g2-color:pink-500 g2-at:90%
bg-image:linear g0-color:teal-500 g1-color:cyan-500 g2-color:sky-500 g3-color:violet-500 g4-color:pink-500
```

Compact stops:

```txt
bg-image:conic g-stops:[red-500_0deg_90deg,yellow-400_90deg_180deg,green-500_180deg_360deg]
```

## 6. Implementation Notes For Later Specs

这些不是当前要实现的任务,只是后续切 specs 时需要覆盖的面:

- Public vocabulary 需要明确新增 token、删除 token、保留 token。
- CSS generation 需要决定 global component + surface override 是通过 CSS variables 实现,还是通过 resolver assembly 生成最终 property。
- Storybook 的页面、侧边栏、文件名和 Token reference 分组标题要对应 emitted CSS property 或明确 family 名。
- Core examples 只展示 canonical token,不展示已删除 alias。
- Background、border、mask、mask-border gradient 页面之间的解释要一致,但不能掩盖各自 CSS 行为差异。
- Tests 需要覆盖 exact CSS output、removed spelling negative cases、merge conflict / overlap、generated vocabulary、Storybook demo class checks。
- 实现完成后删除多余测试案例或文件,尤其是旧 alias、重复矩阵和不再服务目标行为的迁移脚手架。
- 完成 public behavior 更新后,再根据最新规则优化 `conflicts.ts` / merge plugin;预计可以简化。

## 7. Open Questions

### 7.1 Surface Coverage

已确认: gradient surfaces 为 `background-image`、`border-image-source`、`mask-image`、`mask-border-source` 四个 CSS 属性。`g-*/background`、`g-*/border`、`g-*/mask`、`g-*/mask-border` 只覆盖这四个属性的 gradient assembly,不覆盖其他 CSS 属性。

1. Raw arbitrary image functions 是否只交给 property arbitrary value?
   - 例如 `bg-image:[linear-gradient(...)]`、`border-image-source:[linear-gradient(...)]`、`mask-image:[radial-gradient(...)]`、`mask-border-source:[linear-gradient(...)]` 是否继续作为普通 arbitrary property value,不进入 gradient component assembly?

### 7.2 Scope Syntax And Priority

2. Scope suffix 是否最终固定为 `g-component/surface:*`?
   - 示例:`g0-color/border:*`、`g-to/background:*`、`g-space/mask:*`、`g0-color/mask-border:*`。
   - 需要确认是否所有 `g-*` component 都支持 `/background`、`/border`、`/mask`、`/mask-border`。

3. Scope 名称是否只使用完整词 `background` / `border` / `mask` / `mask-border`,不提供 `bg`、`mb` 等缩写?

4. Scoped override 是否按 component fallback?
   - 例:`g0-color:* g1-color:* g0-color/border:*` 是否表示 border 只覆盖 stop 0,color stop 1 仍回落到 global?

5. 同一 scope 同一 component 多次出现时是否统一 last token wins?
   - 目前 linear gradient direction 中的 `g-angle:*` 和 `g-to:*` 已按最后出现的 token 赢。
   - `g-to:*` 不参与 conic assembly,所以不会覆盖 conic `g-angle:*` start angle。
   - 建议 spec 统一到所有 `g-*` components。

### 7.3 Stop Model

6. `g-stops:[...]` 与 indexed `gN-color:*` / `gN-at:*` 在同一 scope 中混用时怎么处理?
   - 方案 A:最后出现的 stop model 赢。
   - 方案 B:禁止混用,避免 mental model 复杂。

7. `g-stops/surface:[...]` 是否需要支持?
   - 例如 `g-stops/border:[red-500_0%,blue-500_100%]`。

8. Partial explicit stop positions 如何影响其他默认位置?
    - 当前记录是:未设置位置的 stop 按 sorted stop list 平均分布。
    - 需要确认如果中间某些 stop 显式设置位置,其他未设置 stop 是否仍按全列表平均位置,还是按显式 anchor 分段平均。

9. 是否允许孤立 `gN-at:*`?
    - 方案 A:没有对应 `gN-color:*` 时忽略。
    - 方案 B:不匹配,不生成。
    - 方案 C:允许,但只有搭配 global/scoped color fallback 才生效。

10. `g-stops:[...]` item 是否允许一个颜色后跟一个或两个位置?
    - 例如 `red-500_20%` 和 `red-500_0deg_90deg` 都允许吗?

11. `g-stops:[...]` 如何处理复杂颜色或函数值中的逗号?
    - 虽然整体 stop list 已经使用 bracket arbitrary value,内部颜色函数逗号仍需要明确解析/escaping 规则。

### 7.4 Value Grammar

12. `g-angle:*` 的 number 是否默认 `deg`?
    - 例:`g-angle:45` 是否等于 `45deg`。
    - 是否同时允许 `45deg`、`0.25turn`、`1rad`、`100grad`?

13. `g-to:*` 是否支持全部 CSS linear-gradient side-or-corner values?
    - 例:`right`、`bottom`、`bottom-right`。
    - 不提供 `r`、`br` 这类 TeaCSS direction code。

14. `g-at:*` 的 unbracketed forms 到什么程度?
    - 已确认方向:`center`、`right`、`top-right`、`50%_75%`。
    - 需要确认 `left_2rem_top_25%` 这类复杂 CSS position 是否也允许 unbracketed,还是必须 bracket。

15. `g-size:*` compound values 是否只支持 bracket arbitrary?
    - 值域已经覆盖 CSS Images 4 `<radial-size>`。
    - 需要确认是否只允许 `g-size:[40px_60%]`、`g-size:[closest-side_farthest-side]`,还是也允许 unbracketed `g-size:40px_60%`。

16. `g-shape:*` / `g-size:*` 无效 radial 组合如何处理?
    - 例如 `g-shape:circle g-size:[40px_60%]` 在 CSS 中无效。
    - 方案 A:不匹配 / 不生成该 radial gradient。
    - 方案 B:让浏览器处理无效 CSS。
    - 建议倾向方案 A,保持 TeaCSS 输出可预测。

17. `g-hue:*` 与 rectangular color space 同时出现时如何处理?
    - 例如 `g-space:srgb g-hue:longer`。
    - 方案 A:不匹配 / 不生成。
    - 方案 B:忽略 `g-hue:*`,只输出 `in srgb`。
    - 建议倾向方案 A,避免用户以为 hue strategy 已生效。

18. 是否所有 CSS Color 4 color spaces 都进入第一版实现?
    - 讨论稿现在按完整 CSS Color 4 值域记录,包括 `display-p3-linear`。
    - 当前旧 helper 已覆盖大多数值,但实现时需要确认 helper 常量与这份完整列表一致。

### 7.5 Existing Token Removal

19. 是否完全删除旧 `bg-linear` / `border-linear` / `mask-linear` type-in-prefix family?

20. 是否完全删除旧 `from/via/to` stop model?
    - 例如 `bg-from:*`、`bg-via:*`、`bg-to:*`、`border-from:*`。

21. 旧 interpolation modifier 是否完全删除?
    - 例如 `bg-linear:oklch`、`bg-linear:45/oklch`、`bg-conic:hsl-longer`。
    - 新方向倾向统一为 `g-space:*` + `g-hue:*`。

### 7.6 Source Property Merge Behavior

22. `border-image:*` 与普通 `border-image-source:*` 的 conflict group 如何划分?

23. `mask-border-image:*` 与普通 `mask-border-source:*` 的 conflict group 如何划分?

24. `bg-image:*` gradient type 与普通 `bg-image:[...]` non-gradient image value 如何 merge?

25. `mask-image:*` gradient type 与普通 `mask-image:[...]` non-gradient image value 如何 merge?

### 7.7 Activation And Multi-Layer

26. 单独写 `g-*` 而没有 active surface type token 时是否输出任何 CSS?
    - 建议:不输出 gradient image,避免 orphan variables 成为 public behavior。

27. 同一 surface 是否支持多个 gradient layers?
    - 当前讨论更像 single gradient assembly。
    - 如果未来支持多层,需要新的 layer index 或 list grammar,不建议混入第一版。

## 8. 后续切 Spec 建议

定稿后可以拆成以下 specs:

1. Gradient vocabulary model
   - 明确保留 / 删除 / 新增的 public tokens。
   - 明确 angle、position、shape、size、interpolation、stop color、stop position 和 compact stops 的 token grammar。

2. Background gradients
   - 覆盖 `background-image` 输出、CSS variables 或 resolver assembly、merge、Storybook 和 token reference。

3. Border gradients
   - 覆盖 `border-image-source` 输出、source property merge、Storybook 和 token reference。

4. Mask gradients
   - 覆盖 `mask-image` 输出、source property merge、Storybook 和 token reference。

5. Mask-border gradients
   - 覆盖 `mask-border-source` 输出、source property merge、Storybook 和 token reference。

6. Gradient shared helpers and cleanup
   - 在 public behavior 已定稿后,再整理 shared helpers、重复测试和 `conflicts.ts` / merge plugin 相关代码。
