# Gradient Refactor Discussion

状态:discussion draft / not finalized / not implementation spec

日期:2026-07-09

范围:这份文档记录 TeaCSS gradients 体系重构的讨论稿。它不是 spec,不要求立即改代码、测试、Storybook、skills 或 generated vocabulary。等方向最终定稿后,再从这里拆分成 `docs/specs/` 中可验证、可实现的行为合同。

## 目标

Gradients 当前已经覆盖 background、border 和 mask 等多个使用场景,但规则、CSS 变量、Storybook 页面和 token reference 分散在不同 family 里。重构讨论的目标是先统一 mental model,再决定是否调整 public token。

讨论时优先级保持 TeaCSS 的核心原则:

- LLM 和人都能从 token 稳定预测输出。
- 只保留一种 canonical 写法;不为了兼容保留多套 alias。
- CSS value side 默认保持 CSS 原生 grammar;TeaCSS 只在 family 自己定义的 property-side 段使用自己的命名规则。
- Storybook 的页面、侧边栏、Token reference 分组标题和 core examples 必须能直接解释 emitted CSS。

## 当前实现面

当前 gradients 规则主要在:

- `packages-presets/preset-standard/src/rules/gradients.ts`
- `packages-presets/preset-standard/src/rules/gradients.test.ts`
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

当前 border gradient family 与 background 大体平行,但输出 `border-image-source` 并默认设置 `border-image-slice:1`:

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

Mask gradients are related but not identical. They have their own alpha-oriented stop behavior, layer composition, and physical edge mask family:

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
mask-x-from:
mask-x-to:
mask-y-from:
mask-y-to:
mask-t-from:
mask-t-to:
mask-r-from:
mask-r-to:
mask-b-from:
mask-b-to:
mask-l-from:
mask-l-to:
```

## 已有约束

来自 axis alias 讨论稿的约束需要延续到 gradient 重构:

- `bg-linear-to:right`、`border-linear-to:bottom-right`、`bg-radial-at:top-left`、`mask-radial-at:top` 这类 `to:` / `at:` 值保持 CSS value side,不改成 `:r`、`:br`、`:t` 等方向码。
- `mask-x/y/t/r/b/l-from/to` 只保留 physical edge / axis,不加 logical edge / axis。
- 如果新增或重命名 property-side axis family,才使用 TeaCSS 方向码;不要机械替换 CSS value 或 CSS property term。

## 当前讨论方向:声明式 Gradient Grammar

Gradient 重构倾向改为 TeaCSS 声明式语法:先用真实 property family 定义 gradient image type,再用 `g-*` 组件 token 定义 geometry、position、shape、size、interpolation 和 stops。

Type token:

```txt
bg-image:linear
bg-image:radial
bg-image:conic
bg-image:repeating-linear
bg-image:repeating-radial
bg-image:repeating-conic

border-image:linear
border-image:radial
border-image:conic
border-image:repeating-linear
border-image:repeating-radial
border-image:repeating-conic
```

`bg-image:*` 输出 `background-image:*-gradient(...)` 或 `repeating-*-gradient(...)`。`border-image:*` 输出 `border-image-source:*-gradient(...)` 或 `repeating-*-gradient(...)`,并继续讨论是否保留当前 `border-image-slice:1` 的默认行为。

Geometry / position / interpolation token:

```txt
g-angle:* = gradient angle / conic start angle
g-to:right = linear gradient direction
g-at:center = radial / conic center position
g-at:right = radial / conic center position
g-at:top-right = radial / conic center position
g-at:50%_75% = radial / conic center position
g-shape:circle = radial circle shape
g-shape:ellipse = radial ellipse shape
g-size:closest-side = radial closest-side size
g-size:closest-corner = radial closest-corner size
g-size:farthest-side = radial farthest-side size
g-size:farthest-corner = radial farthest-corner size
g-space:oklab = oklab interpolation space
g-space:oklch = oklch interpolation space
g-space:srgb = srgb interpolation space
g-space:hsl = hsl interpolation space
g-space:lch = lch interpolation space
g-hue:shorter = shorter hue interpolation
g-hue:longer = longer hue interpolation
g-hue:increasing = increasing hue interpolation
g-hue:decreasing = decreasing hue interpolation
```

`g-at:*` 支持 CSS position value side 的完整值,例如 `center`、`right`、`top-right`、`50%_75%`。这些值保持 CSS 原生方向词,不替换成 TeaCSS 方向码。带空格的位置值继续使用 TeaCSS value escaping,例如 `50%_75%` 表示 `50% 75%`。

`g-angle:*` 和 `g-to:*` 都可以定义 linear gradient direction;如果它们在同一个 scope 中同时出现,最后出现的 token 赢。`g-angle:*` 在 conic gradient 中继续表示 start angle,而 `g-to:*` 只服务 linear gradient direction。

Stop token:

```txt
g0-color:* = gradient stop color at index 0
g1-color:* = gradient stop color at index 1
g2-color:* = gradient stop color at index 2
gN-color:* = gradient stop color at any numeric index

g0-at:* = gradient stop position at index 0
g1-at:* = gradient stop position at index 1
g2-at:* = gradient stop position at index 2
gN-at:* = gradient stop position at any numeric index

g-stops:* = compact gradient stop list
```

Stop 数量不固定。用户可以定义任意数量的 indexed stops,gradient assembly 按 numeric index 排序。默认 stop position 根据排序后的 stop 列表生成:第一个 stop 默认 `0%`,最后一个 stop 默认 `100%`,中间 stop 在两者之间平均分布。用户提供的 `gN-at:*` 会覆盖该 index stop 的默认位置。

`g-stops:*` 提供简单 stop-list 写法。值侧用逗号分隔 stop items,每个 item 内继续使用 TeaCSS value escaping 表达 CSS 空格。例如 `g-stops:red-500_0deg_90deg,yellow-400_90deg_180deg,green-500_180deg_360deg` 表示三个 gradient stops,每个 stop 都包含颜色和两个位置。

Scope / priority token:

```txt
g-* = global gradient component, shared by every active gradient surface
g-*/background = background gradient component override
g-*/border = border gradient component override
g-*/mask = mask gradient component override
```

Global `g-*` tokens serve all gradients at the same time. When multiple gradient surfaces are active, `bg-image:*`, `border-image:*`, and mask gradient image tokens should all read from the shared `g-*` component set by default.

Surface-scoped tokens have higher priority than global `g-*` only for their own surface. For example, `g0-color/border:*` overrides `g0-color:*` when assembling the border gradient, while the background and mask gradients continue using `g0-color:*` unless they define their own scoped override.

示例目标写法:

```txt
bg-image:linear g-to:right g0-color:teal-500 g1-color:pink-500
bg-image:linear g-angle:45 g-space:oklch g-hue:shorter g0-color:cyan-500 g1-color:pink-500
bg-image:radial g-shape:circle g-size:closest-side g-at:center g0-color:white g1-color:transparent
bg-image:radial g-shape:circle g-at:top-right g0-color:white g1-color:transparent
bg-image:conic g-angle:90 g-at:50%_75% g-space:hsl g-hue:longer g0-color:cyan-500 g1-color:pink-500

border-image:linear g-to:right g0-color:teal-500 g1-color:pink-500
bg-image:linear border-image:linear g-to:right g0-color:teal-500 g1-color:pink-500 g0-color/border:amber-400 g1-color/border:ruby-500
border-image:repeating-conic g-angle:45 g-at:center g-space:oklch g0-color:cyan-500 g1-color:pink-500
bg-image:linear g0-color:teal-500 g0-at:10% g1-color:cyan-500 g1-at:50% g2-color:pink-500 g2-at:90%
bg-image:linear g0-color:teal-500 g1-color:cyan-500 g2-color:sky-500 g3-color:violet-500 g4-color:pink-500
bg-image:conic g-stops:red-500_0deg_90deg,yellow-400_90deg_180deg,green-500_180deg_360deg
```

Open detail:scope suffix 的最终 parse 位置需要在 spec 中固定。当前讨论用 `g0-color/border:*`、`g-to/background:*`、`g-space/mask:*` 表达 surface override,但实现 spec 需要确认 slash scope 是否适用于全部 `g-*` component token。

Open detail:`g-stops:*` 与 indexed `gN-color:*` / `gN-at:*` 在同一 scope 中混用时,后续 spec 需要确认是最后出现的 stop model 赢,还是禁止混用。

## 需要讨论的问题

### 1. Family 边界

需要确认 gradients 重构覆盖哪些 surface:

- 只覆盖 background / border gradients。
- 覆盖 background / border / mask gradients。
- 是否需要把 raw image functions 如 `bg-image:[linear-gradient(...)]`、`mask-image:[radial-gradient(...)]` 纳入讨论。

### 2. Canonical Token Model

当前讨论倾向是不继续使用 type-in-prefix:

```txt
bg-linear
border-linear
mask-linear
```

而是使用 property family + shared `g-*` 子模型:

```txt
bg-image:<gradient-type>
border-image:<gradient-type>
g-angle:
g-to:
g-at:
g-shape:
g-size:
g-space:
g-hue:
gN-color:
gN-at:
g-stops:
g-*/background:
g-*/border:
g-*/mask:
```

默认 `g-*` 是全局子模型。`g-*/background`、`g-*/border`、`g-*/mask` 是 surface-scoped override,只覆盖对应 surface 的 gradient assembly。仍待确认:mask gradients 的 type token 是否也切到声明式 property family,以及 alpha / layer composition 是否需要额外 mask-only token。

### 3. Geometry 与 Stop 是否拆分更清楚

当前 `bg-linear:45`、`bg-linear:oklch` 和 `bg-linear:45/oklch` 把 angle / interpolation 放在同一 family value 中。新方向倾向拆成独立声明:

- `g-angle:*` 定义 angle / conic start angle。
- `g-to:*` 定义 linear direction。
- `g-at:*` 定义 radial / conic center position。
- `g-shape:*` 定义 radial shape,当前讨论值为 `circle`、`ellipse`。
- `g-size:*` 定义 radial size,当前讨论值为 `closest-side`、`closest-corner`、`farthest-side`、`farthest-corner`。
- `g-space:*` 定义 interpolation color space,当前讨论值为 `oklab`、`oklch`、`srgb`、`hsl`、`lch`。
- `g-hue:*` 定义 hue interpolation method,当前讨论值为 `shorter`、`longer`、`increasing`、`decreasing`。
- `g-angle:*` 与 `g-to:*` 在同一 scope 内同时出现时最后一个赢。
- `gN-color:*` 定义任意 numeric index 的 stop color;assembly 按 index 数字排序。
- `gN-at:*` 定义对应 stop position;未显式定义时按 sorted stop list 自动分配 `0%`、`100%` 和中间平均位置。
- `g-stops:*` 定义 compact stop list,用于一次写出多个 color stops。

仍需讨论:

- 旧 interpolation modifier `/oklch`、`/longer` 等是否删除,统一改为 `g-space:*` + `g-hue:*`。
- 是否彻底删除 `from/via/to` stop model,统一改为 indexed stop model。
- 是否禁止没有对应 `gN-color:*` 的孤立 `gN-at:*`,还是让它被忽略。

### 4. CSS 变量模型

当前 background 和 border gradients 各维护一套 `--T-*-gradient-*` 变量。需要讨论:

- 是否改为 global gradient component + surface override 的变量或 resolver 模型。
- 未设置 scoped token 的 surface 应回落到 global `g-*`;已设置 scoped token 的 surface 只覆盖对应 component。
- 是否抽出 shared gradient assembly helper,减少规则重复但不改变 public output。
- 是否需要让 background、border、mask 的 stop assembly 行为更一致。

### 5. Border Gradient 特殊性

Border gradients 当前基于 `border-image-source` + `border-image-slice:1`。需要讨论:

- 这个行为是否仍然是 border gradient 的 canonical output。
- Storybook 是否需要更明确说明 `border-image` 与 `border-radius` 的关系。
- 是否要保留 border gradient 与普通 border color / border image source 的 merge 边界。

### 6. Mask Gradient 特殊性

Mask gradients 的 color stop 语义偏 alpha / visibility,并且 edge mask 只使用 physical directions。需要讨论:

- mask gradient 是否和 background / border 共享 stop grammar。
- mask edge gradient 是否作为独立 family 保持在 mask 章节,不并入通用 gradient model。
- mask 的 multi-layer composition 是否需要单独 spec。

### 7. Storybook 与 Token Reference

如果重构 public token 或输出,实现后需要确保:

- Token reference 分组标题对应 emitted CSS property 名。
- 侧边栏、story 名称和文件名使用对应属性或明确 family 名。
- Core examples 展示 canonical token,不展示已删除 alias。
- Background、border、mask gradient 页面之间的解释一致,但不掩盖各自 CSS 行为差异。

### 8. Tests 与 Cleanup

后续 spec 需要明确:

- 正向 exact CSS 输出测试。
- removed spelling 的负向测试。
- merge conflict / overlap 测试。
- generated vocabulary 检查。
- Storybook demo class 检查。
- 实现完成后删除多余测试案例或文件,尤其是旧 alias、重复矩阵和不再服务目标行为的迁移脚手架。

## 后续切 Spec 建议

定稿后可以拆成以下 specs:

1. Gradient vocabulary model
   - 明确保留 / 删除 / 新增的 public tokens。
   - 明确 angle、position、shape、size、interpolation、stop color、stop position 的 token grammar。

2. Background gradients
   - 覆盖 `background-image` 输出、CSS variables、merge、Storybook 和 token reference。

3. Border gradients
   - 覆盖 `border-image-source`、`border-image-slice`、border conflict、radius caveat、Storybook 和 token reference。

4. Mask gradients
   - 覆盖 `mask-image` composition、alpha stops、edge masks、physical direction boundary、Storybook 和 token reference。

5. Gradient shared helpers and cleanup
   - 在 public behavior 已定稿后,再整理 shared helpers、重复测试和 `conflicts.ts` / merge plugin 相关代码。
