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

- `to:` / `at:` 值保持 CSS value side,不改成 TeaCSS 方向码。例如 `g-to:right`、`g-at:top-right`、`g-at:[50%_75%]` 都使用 CSS 原生方向词。复杂 / 多段 value 必须使用 bracket arbitrary value。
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

`bg-image:*` 输出 `background-image:*-gradient(...)` 或 `repeating-*-gradient(...)`。即使没有显式 `g-*` stops,active surface type token 也应该输出一个有效的默认 `background-image`,例如 `bg-image:linear` 可以输出使用默认 stop list 的 `linear-gradient(...)`。

Border type token:

```txt
border-image:linear
border-image:radial
border-image:conic
border-image:repeating-linear
border-image:repeating-radial
border-image:repeating-conic
```

`border-image:*` 输出 `border-image-source:*-gradient(...)` 或 `repeating-*-gradient(...)`,并同时输出 `border-image-slice:1`。没有显式 stops 时,同样使用 surface 默认 stop list 生成有效 gradient image。

Mask type token 进入同一声明式模型,覆盖 `mask-image` 的 gradient image 生成:

```txt
mask-image:linear
mask-image:radial
mask-image:conic
mask-image:repeating-linear
mask-image:repeating-radial
mask-image:repeating-conic
```

`mask-image:*` 输出 `mask-image:*-gradient(...)` 或 `repeating-*-gradient(...)`。没有显式 stops 时,同样使用 surface 默认 stop list 生成有效 gradient image。这个决定只覆盖 `mask-image` 的渐变生成。

Mask-border type token 进入同一声明式模型,覆盖 `mask-border-source` 的 gradient image 生成。当前讨论稿使用 `mask-border-image` 作为 token family:

```txt
mask-border-image:linear
mask-border-image:radial
mask-border-image:conic
mask-border-image:repeating-linear
mask-border-image:repeating-radial
mask-border-image:repeating-conic
```

`mask-border-image:*` 输出 `mask-border-source:*-gradient(...)` 或 `repeating-*-gradient(...)`。没有显式 stops 时,同样使用 surface 默认 stop list 生成有效 gradient image。这个决定只覆盖 `mask-border-source` 的渐变生成。

Raw arbitrary image functions continue to be ordinary arbitrary property values. For example, `bg-image:[linear-gradient(...)]`、`border-image-source:[linear-gradient(...)]`、`mask-image:[radial-gradient(...)]` 和 `mask-border-source:[linear-gradient(...)]` 不进入 `g-*` component assembly,也不读取 `g-*` component tokens。

### 4.3 Shared `g-*` Components

Source grammar notes:

- [CSS Images 4 gradients](https://drafts.csswg.org/css-images-4/#gradients) allow the same `<color-interpolation-method>` component on linear, radial and conic gradients. Radial gradients additionally accept `<radial-shape> || <radial-size>` plus `at <position>`.
- [CSS Images 4 color stop lists](https://drafts.csswg.org/css-images-4/#color-stop-syntax) define color stops, optional transition hints, one-position stops and two-position stops. Linear / radial gradients use length-percentage stop positions; conic gradients use angle-percentage stop positions. TeaCSS can still choose a narrower canonical token model for predictability.
- [CSS Color 4 color interpolation](https://www.w3.org/TR/css-color-4/#interpolation-space) defines `<color-interpolation-method>` as `in <rectangular-color-space>` or `in <polar-color-space> <hue-interpolation-method>?`.

Direction / position:

```txt
g-angle:* = linear gradient angle / conic start angle
g-to:right = linear gradient direction
g-at:<css-position> = radial / conic center position
```

`g-at:*` 支持 CSS position value side 的完整值。简单 keyword / side-or-corner 值可以 unbracketed,例如 `center`、`right`、`top-right`。复杂 / 多段位置值必须使用 bracket arbitrary value,例如 `g-at:[50%_75%]` 表示 `at 50% 75%`, `g-at:[left_2rem_top_25%]` 表示 `at left 2rem top 25%`。这些值保持 CSS 原生方向词,不替换成 TeaCSS 方向码。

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

`g-shape:*` and `g-size:*` are radial-only geometry components. They are consumed by `radial` / `repeating-radial` surfaces and ignored by linear / conic assembly. They still emit component CSS when written alone, but without an active radial surface they do not create `background-image`、`border-image-source`、`mask-image` or `mask-border-source` output by themselves.

`g-shape:*` covers the full CSS `<radial-shape>` value set: `circle` and `ellipse`.

`g-size:*` covers the CSS Images 4 `<radial-size>` value set:

- one or two `<radial-extent>` keywords: `closest-side`、`farthest-side`、`closest-corner`、`farthest-corner`;
- one non-negative `<length-percentage>` value, including `0`, lengths such as `40px`, and percentages such as `50%`;
- bracketed compound values such as `[40px_60%]` or `[closest-side_farthest-side]` for any two-part radial size.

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
g-0-stop:<color>_<position> = gradient stop at index 0
g-1-stop:<color>_<position> = gradient stop at index 1
g-2-stop:<color>_<position> = gradient stop at index 2
g-<index>-stop:<color>_<position> = gradient stop at index 0 through 9

g-stops:[<stop-list>] = compact gradient stop list
g-stops/background:[<stop-list>] = compact background gradient stop list override
g-stops/border:[<stop-list>] = compact border gradient stop list override
g-stops/mask:[<stop-list>] = compact mask gradient stop list override
g-stops/mask-border:[<stop-list>] = compact mask-border gradient stop list override
```

TeaCSS stop model 有两种 authoring form:indexed stops 和 compact `g-stops:[...]`。两者都描述同一个 CSS color stop list,但不应该在同一个 selected scope 内混用。Indexed stops 适合可组合、可覆盖的 token;`g-stops:[...]` 适合一次性写完整 stop list,尤其是 conic 分段和 stripe。

TeaCSS gradients intentionally require every author-specified stop to have an explicit color and an explicit position. CSS can distribute omitted stop positions, but this proposal avoids that implicit behavior so tokens remain predictable and resolver logic stays simple. If an active surface type token has no explicit stop source, TeaCSS uses the surface default stop list instead of treating the gradient as incomplete.

Stop source resolution is scope-first. A complete surface-scoped stop source replaces the global stop source for that surface, even when the authoring form changes. For example, global `g-stops:[...]` can feed background while `g-0-stop/border:*` and `g-1-stop/border:*` replace that global compact source for border. This is not considered compact / indexed mixing because the scoped indexed source wins before same-scope form validation runs.

Indexed stop rules:

- `g-<index>-stop:<color>_<position>` 是唯一的 indexed stop 写法。它同时设置 stop color 和 stop position,其中 `_` 表示 CSS stop item 里的空格。
- Indexed stop 最多 10 个,只支持 index `0` 到 `9`,也就是 `g-0-stop:*`、`g-1-stop:*` ... `g-9-stop:*`。`g-10-stop:*` 不进入 canonical vocabulary。
- Indexed stop 按 numeric index 升序组装,不是按 position 排序。`g-0`、`g-2`、`g-9` 可以共存;缺失的 index 不会创建空 stop。
- A stop is complete only when a `g-<index>-stop:*` token exists after scope fallback. TeaCSS does not provide separate `g-<index>-color:*` or `g-<index>-at:*` component tokens.
- `g-<index>-stop:*` represents one color plus one stop position, not a CSS two-position color stop. Need a hard edge or same-color range? Use two adjacent stops with the same color.
- Stop position must include an explicit unit. Use `0%`、`20%`、`40px`、`2rem`、`90deg`、`0.25turn`, etc.; bare `20` or bare `0` is not a valid canonical stop position.
- Stop position is gradient-type-aware. Linear / radial surfaces accept explicit-unit `<length-percentage>` positions;conic surfaces accept explicit-unit `<angle-percentage>` positions. Percentages can be reused across linear / radial / conic;angle positions should only be used for conic surfaces or scoped to conic surfaces, avoiding invalid linear / radial output.
- Indexed stops need at least two complete stops before they replace the surface default stop list.

Compact `g-stops:[...]` rules:

- `g-stops:[...]` 是完整 stop list source。它不和同一 selected scope 内的 indexed `g-<index>-stop:*` 混用,也不做 item-level merge;同一 selected scope 内同时出现 compact 和 indexed stops 时应视为无效组合。
- Scoped indexed stops can replace a global compact stop source for their surface. Example:`g-stops:[red-500_0%,blue-500_100%] g-0-stop/border:black_0% g-1-stop/border:transparent_100%` is valid; background uses the global compact list, and border uses the scoped indexed list.
- 整体 stop list 必须用 bracket arbitrary value 包住,这样逗号分隔的多个 stop items 会作为一个 TeaCSS token 处理。
- List 按作者写入顺序组装,不做 numeric sorting。
- Parser 需要先读取整个 bracket value,再只按 top-level comma 分割 stop items。分割时必须跟踪 parentheses / nested brackets;函数或 nested arbitrary color 内部的 comma 不切断 item。
- 每个 item 再按 top-level underscore 分成 color 和 position。函数参数或 nested bracket 内部的 underscore 只是 TeaCSS value escaping,不分割字段。
- 每个 color stop item 使用 TeaCSS value escaping 表达 CSS 空格,只支持 `<color>_<position>` 形态。一个 color 后面不允许跟多个 positions,也不允许省略 position。
- CSS two-position color stop 不作为 `g-stops:[...]` 的 canonical 形态。需要同色区间时,重复写两个同色 stops,例如 `red-500_0deg,red-500_90deg`。
- CSS transition hints 不作为第一版 canonical `g-stops` item。需要完整 CSS stop-list grammar 时,使用普通 arbitrary image value,例如 `bg-image:[linear-gradient(...)]`。
- Palette color、global color keyword 和 arbitrary CSS color 的解析应该复用现有 gradient stop color resolver。复杂 CSS color 如果包含空格,继续使用 TeaCSS underscore escaping;如果包含 comma,必须位于函数或 nested bracket 中,并依赖上面的 depth-aware parsing,不能用简单字符串 split。
- Position grammar 同 indexed stops 一样 type-aware and explicit-unit. Linear / radial compact stops use explicit-unit length-percentage positions;conic compact stops use explicit-unit angle-percentage positions. Percentages can be reused;angle positions are best scoped to conic surfaces.
- A compact stop list needs at least two complete stop items before it replaces the surface default stop list.

Examples:

```txt
g-0-stop:teal-500_0%
g-1-stop:cyan-500_50%
g-2-stop:pink-500_100%
g-0-stop:red-500/20_20%
g-1-stop:blue-500_100%
g-stops:[teal-500_0%,cyan-500_50%,pink-500_100%]
g-stops:[[rgba(255,0,0,.6)]_0%,blue-500_100%]
g-stops:[red-500_0deg,red-500_90deg,yellow-400_90deg,yellow-400_180deg,green-500_180deg,green-500_360deg]
```

最后一个例子用重复同色 stops 表达 conic 硬边分段,避免一个 item 承担多个 positions。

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

Standalone `g-*` tokens still emit CSS, because TeaCSS utilities generate according to their literal token meaning. A standalone component token should output only gradient component declarations, such as implementation-owned custom properties or equivalent internal declarations. It must not emit a concrete gradient image/source property unless an active surface type token is also present. In other words, `g-to:right` can output the direction component CSS, while `bg-image:linear` is the token that turns the effective components into `background-image:linear-gradient(...)`.

Active surface type tokens emit a concrete generated image/source property even without explicit stops. In that case, the assembled gradient uses a surface default stop list, so `bg-image:linear` remains a valid `background-image` utility while explicit `g-<index>-stop:*` or `g-stops:[...]` tokens provide the authored color stops. For `bg-image:*`, the confirmed default stop list is `transparent 0%, transparent 100%`.

Each active surface supports one assembled gradient layer. TeaCSS does not provide multiple generated gradient layers for the same surface in this model, and repeated type tokens for the same surface should resolve through normal conflict behavior instead of producing a comma-separated image list.

All `g-*` components support `/background`、`/border`、`/mask` and `/mask-border` scope suffixes. Scope names use only these full names; no `bg`、`bd`、`mb` or other short aliases.

Surface-scoped tokens have higher priority than global `g-*` only for their own surface. Scoped override is component-level fallback:for example, `g-0-stop/border:*` overrides `g-0-stop:*` when assembling the border gradient, while `g-1-stop:*` can still fall back from global if `g-1-stop/border:*` is absent. Background、mask 和 mask-border gradient assembly continues using global components unless those surfaces define their own scoped override.

Stop source fallback follows the same surface priority but at the source level. A complete scoped indexed source replaces a global compact source for that surface; it does not merge item-by-item with the global compact list.

Within the same target component and same scope, last token wins. Direction conflicts are type-aware: `g-angle:*` and `g-to:*` only compete when both define the same linear gradient direction. In conic gradients, `g-angle:*` remains the start angle and `g-to:*` is not consumed.

## 5. Example Targets

Basic linear background:

```txt
bg-image:linear g-to:right g-0-stop:teal-500_0% g-1-stop:pink-500_100%
```

Linear background with interpolation:

```txt
bg-image:linear g-angle:45 g-space:oklch g-hue:shorter g-0-stop:cyan-500_0% g-1-stop:pink-500_100%
```

Radial background:

```txt
bg-image:radial g-shape:circle g-size:closest-side g-at:center g-0-stop:white_0% g-1-stop:transparent_100%
bg-image:radial g-shape:circle g-at:top-right g-0-stop:white_0% g-1-stop:transparent_100%
```

Conic background:

```txt
bg-image:conic g-angle:90 g-at:[50%_75%] g-space:hsl g-hue:longer g-0-stop:cyan-500_0deg g-1-stop:pink-500_360deg
```

Border gradient:

```txt
border-image:linear g-to:right g-0-stop:teal-500_0% g-1-stop:pink-500_100%
border-image:repeating-conic g-angle:45 g-at:center g-space:oklch g-0-stop:cyan-500_0deg g-1-stop:pink-500_360deg
```

Mask gradient:

```txt
mask-image:linear g-to:bottom g-0-stop:black_0% g-1-stop:transparent_100%
mask-image:radial g-shape:circle g-at:center g-0-stop:black_0% g-1-stop:transparent_100%
```

Mask-border gradient:

```txt
mask-border-image:linear g-to:right g-0-stop:black_0% g-1-stop:transparent_100%
mask-border-image:repeating-conic g-angle:45 g-at:center g-0-stop:black_0deg g-1-stop:transparent_360deg
```

Shared global gradient components with border overrides:

```txt
bg-image:linear border-image:linear g-to:right g-0-stop:teal-500_0% g-1-stop:pink-500_100% g-0-stop/border:amber-400_0% g-1-stop/border:ruby-500_100%
```

Shared global gradient components with mask-border overrides:

```txt
bg-image:linear mask-border-image:linear g-to:right g-0-stop:teal-500_0% g-1-stop:pink-500_100% g-0-stop/mask-border:black_0% g-1-stop/mask-border:transparent_100%
```

Indexed stops:

```txt
bg-image:linear g-0-stop:teal-500_10% g-1-stop:cyan-500_50% g-2-stop:pink-500_90%
```

Compact stops:

```txt
bg-image:conic g-stops:[red-500_0deg,red-500_90deg,yellow-400_90deg,yellow-400_180deg,green-500_180deg,green-500_360deg]
border-image:linear g-stops/border:[teal-500_0%,pink-500_100%]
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

## 7. Confirmed Decisions And Open Questions

### 7.1 Surface Coverage

已确认: gradient surfaces 为 `background-image`、`border-image-source`、`mask-image`、`mask-border-source` 四个 CSS 属性。`g-*/background`、`g-*/border`、`g-*/mask`、`g-*/mask-border` 只覆盖这四个属性的 gradient assembly,不覆盖其他 CSS 属性。

已确认: raw arbitrary image functions 继续作为普通 arbitrary property value,不进入 gradient component assembly。例如 `bg-image:[linear-gradient(...)]`、`border-image-source:[linear-gradient(...)]`、`mask-image:[radial-gradient(...)]`、`mask-border-source:[linear-gradient(...)]` 不读取 `g-*` component。

已确认:active surface type token 在没有显式 stops 时也输出具体 gradient image/source 属性。显式 indexed stops 或 `g-stops:[...]` 合法存在时替换 surface 默认 stop list。`bg-image:*` 的默认 stop list 确认为 `transparent 0%, transparent 100%`。

已确认:`border-image:*` gradient type token 同时输出 `border-image-source:*-gradient(...)` 和 `border-image-slice:1`。

已确认:同一 surface 不支持多个 generated gradient layers。每个 surface 的声明式 assembly 只生成一个 gradient image;同一 surface 上重复出现多个 type token 时,按普通 conflict / merge 行为收敛为一个结果,不生成逗号分隔的多层 image list。

### 7.2 Scope Syntax And Priority

已确认:

- Scope suffix 固定为 `g-component/surface:*`,例如 `g-0-stop/border:*`、`g-to/background:*`、`g-space/mask:*`、`g-0-stop/mask-border:*`。
- 所有 `g-*` components 都支持 `/background`、`/border`、`/mask`、`/mask-border`。
- Scope 名称只使用完整词 `background` / `border` / `mask` / `mask-border`,不提供 `bg`、`mb` 等缩写。
- 单独写 `g-*` 而没有 active surface type token 时仍然输出 component CSS,但不输出具体 gradient image/source 属性。Active surface type token 负责把 effective components 组装成 `background-image`、`border-image-source`、`mask-image` 或 `mask-border-source`。
- Scoped override 按 component fallback。例:`g-0-stop:* g-1-stop:* g-0-stop/border:*` 表示 border 只覆盖整颗 stop 0,stop 1 仍回落到 global。
- Stop source 按 scope-first 选择。完整 scoped indexed stops 会替换 global compact `g-stops:[...]`,不做 item-level merge,也不算同 scope 混用。
- 同一 scope 同一 component 多次出现时统一 last token wins。Direction conflicts 继续保持 type-aware:`g-angle:*` 和 `g-to:*` 只在 linear gradient direction 中竞争;`g-to:*` 不参与 conic assembly。

### 7.3 Stop Model

已确认:

- `g-stops:[...]` 与 indexed `g-<index>-stop:*` 禁止在同一个 selected scope 内混用。
- 完整 scoped indexed stops 替换 global compact stops。例如 global `g-stops:[...]` 与 `g-0-stop/border:* g-1-stop/border:*` 可以共存;border surface 使用 scoped indexed stops。
- `g-stops/surface:[...]` 需要支持,例如 `g-stops/border:[red-500_0%,blue-500_100%]`。
- 每个作者声明的有效 stop 必须同时有 color 和显式带单位 position;不提供单个 stop 的默认位置。没有显式 stop source 时,active surface 使用 surface 默认 stop list。
- `g-<index>-stop:*` 是唯一 indexed stop token,只支持 index `0` 到 `9`,不提供 `g-<index>-color:*` 或 `g-<index>-at:*`。
- `g-stops:[...]` item 不允许一个颜色后跟多个 positions,只允许 `<color>_<position>`。
- Stop position 必须显式带单位;不接受裸 `20` 或裸 `0`。
- 整体 stop list 使用 bracket arbitrary value;内部颜色函数逗号通过 nested function / bracket aware parsing 保留,不能用简单 comma split。

### 7.4 Value Grammar

1. `g-angle:*` 的 number 是否默认 `deg`?
    - 例:`g-angle:45` 是否等于 `45deg`。
    - 是否同时允许 `45deg`、`0.25turn`、`1rad`、`100grad`?

2. `g-to:*` 是否支持全部 CSS linear-gradient side-or-corner values?
    - 例:`right`、`bottom`、`bottom-right`。
    - 不提供 `r`、`br` 这类 TeaCSS direction code。

已确认:

- 复杂 / 多段 value 必须使用 bracket arbitrary value。
- `g-at:*` 的简单 keyword / side-or-corner 值可以 unbracketed,例如 `center`、`right`、`top-right`。
- `g-at:*` 的多段 CSS position 必须 bracket,例如 `g-at:[50%_75%]`、`g-at:[left_2rem_top_25%]`。
- `g-size:*` 的 compound values 只支持 bracket arbitrary,例如 `g-size:[40px_60%]`、`g-size:[closest-side_farthest-side]`;不提供 unbracketed `g-size:40px_60%`。

3. `g-shape:*` / `g-size:*` 无效 radial 组合如何处理?
    - 例如 `g-shape:circle g-size:[40px_60%]` 在 CSS 中无效。
    - 方案 A:不匹配 / 不生成该 radial gradient。
    - 方案 B:让浏览器处理无效 CSS。
    - 建议倾向方案 A,保持 TeaCSS 输出可预测。

4. `g-hue:*` 与 rectangular color space 同时出现时如何处理?
    - 例如 `g-space:srgb g-hue:longer`。
    - 方案 A:不匹配 / 不生成。
    - 方案 B:忽略 `g-hue:*`,只输出 `in srgb`。
    - 建议倾向方案 A,避免用户以为 hue strategy 已生效。

5. 是否所有 CSS Color 4 color spaces 都进入第一版实现?
    - 讨论稿现在按完整 CSS Color 4 值域记录,包括 `display-p3-linear`。
    - 当前旧 helper 已覆盖大多数值,但实现时需要确认 helper 常量与这份完整列表一致。

6. 非 background surface 的默认 stop list 如何设定?
    - `bg-image:*` 已确认使用 `transparent 0%, transparent 100%`。
    - `border-image:*`、`mask-image:*`、`mask-border-image:*` 需要分别确认默认 stops,尤其 mask 默认值要避免产生意外隐藏效果。

### 7.5 Existing Token Removal

已确认:旧 gradient tokens 全部删除,不保留兼容 alias,不进入 generated vocabulary、Storybook core examples 或 Token reference。

删除范围包括:

- 旧 type-in-prefix family,例如 `bg-linear`、`bg-radial`、`bg-conic`、`border-linear`、`border-radial`、`border-conic`、`mask-linear`、`mask-radial`、`mask-conic`。
- 旧 `from/via/to` stop model,例如 `bg-from:*`、`bg-via:*`、`bg-to:*`、`border-from:*`、`border-via:*`、`border-to:*`、`mask-linear-from:*` 等。
- 旧 interpolation modifier,例如 `bg-linear:oklch`、`bg-linear:45/oklch`、`bg-conic:hsl-longer`。

### 7.6 Source Property Merge Behavior

已确认:gradient type token 与普通 source / image property token 冲突时,后出现的 token 赢。

需要覆盖的冲突包括:

- `bg-image:linear` 与 `bg-image:[url(...)]`。
- `border-image:linear` 与 `border-image-source:[...]`。
- `mask-image:linear` 与 `mask-image:[...]`。
- `mask-border-image:linear` 与 `mask-border-source:[...]`。

这些冲突只保留后出现的一侧作为 active image/source owner。`border-image:*` 的 `border-image-slice:1` 属于 `border-image:*` generated bundle;只有 `border-image:*` 在冲突中获胜时才随它输出。

### 7.7 Activation And Multi-Layer

已确认:

- 单独写 `g-*` 而没有 active surface type token 时仍然输出 component CSS,但不输出具体 gradient image/source 属性。
- Active surface type token 没有显式 stops 时仍然输出具体 gradient image/source 属性,使用 surface 默认 stop list。
- 同一 surface 不支持多个 generated gradient layers;如果未来支持多层,需要新的 layer index 或 list grammar,不混入第一版。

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
