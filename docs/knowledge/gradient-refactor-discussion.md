# Gradient Refactor Direction

状态:historical discussion / superseded by `docs/specs/v00.01-gradient-assembly.md`

日期:2026-07-09

> 2026-07-10 更新：本文关于 mask-border gradient 与 mask-border longhands 的内容已被 [Mask Border Not Provided](../memory/mask-border-not-provided.md) 决策取代，不再描述当前实现。当前 shared gradient assembly 只覆盖 background 与 border。

> 2026-07-10 stop 语法更新：本文记录的 `g-<index>:<color>_<position>` 已被 [Gradient stop explicit-field syntax](gradient-stop-explicit-fields.md) 取代。当前实现保留 `g-<index>-color:*`、`g-<index>-at:*` 与 `g-<index>:none`（适用于全部索引），不提供紧凑索引 `g<index>-*`；以当前 spec 为准。

范围:本文整理 TeaCSS gradients 的目标语法和行为边界。它不是实现 spec,不要求立即改代码、测试、Storybook、skills 或 generated vocabulary。定稿后再拆成 `docs/specs/` 中可验证、可实现的 specs。

## 1. Scope

Shared gradient assembly 只覆盖三个 CSS image/source 属性:

| Surface | Type token | Component scope | Generated CSS |
|---|---|---|---|
| background | `bg-gradient:*` | `bg` | `background-image:*-gradient(...)` |
| border | `border-gradient:*` | `border` | `border-image-source:*-gradient(...)`; primitive default `border-image-slice:1` |
| mask-border | `mask-border-gradient:*` | `mask-border` | `mask-border-source:*-gradient(...)`; primitive default `mask-border-slice:1` |

`mask-image` 不进入这套 shared assembly。`mask-gradient:*`、mask layers、physical edge masks、`mask-composite` 和 raw `mask-image:*` 冲突规则后续作为独立 mask compositor 专题处理。

目标:

- 用 surface-specific type token 激活一个 generated gradient surface。
- 用共享 `g-*` component token 描述 direction、position、radial geometry、interpolation 和 stops。
- background、border、mask-border 共用同一套 assembly model。
- 每个 active surface 只生成一个 main gradient layer。
- CSS value side 保持 CSS 原生 grammar。
- 只保留一种 canonical 写法,不保留兼容 alias。

## 2. Type Tokens

支持的 gradient type:

```txt
linear
radial
conic
repeating-linear
repeating-radial
repeating-conic
```

Canonical type tokens:

```txt
bg-gradient:<type>
border-gradient:<type>
mask-border-gradient:<type>
```

例如:

```txt
bg-gradient:linear
border-gradient:conic
mask-border-gradient:repeating-radial
```

不同 surface 的 type token 不冲突:

```txt
bg-gradient:linear border-gradient:conic mask-border-gradient:radial
```

同一 surface 重复 type token 时,后出现的 token 赢,且不生成多层 gradient。

Ordinary image/source property tokens 仍是普通 property value utility,不进入 `g-*` assembly:

```txt
bg-image:[linear-gradient(...)]
border-image:[linear-gradient(red,blue)_1]
border-image-source:[linear-gradient(...)]
mask-image:[radial-gradient(...)]
mask-border-source:[linear-gradient(...)]
```

## 3. Shared Components

`g-*` tokens 是 same-element component state。它们可以是 global,也可以按 surface scope 覆盖。

支持的 scope name:

```txt
bg
border
mask-border
```

不提供 `background`、`mask`、`mb` 等额外 scope alias。

Scope syntax:

```txt
g-<component>:<value>
g-<component>/<scope>:<value>
```

Examples:

```txt
g-to:right
g-to/border:right
g-shape/bg:[circle_closest-side]
g-space/mask-border:oklch
g-0/border:red-500_0deg
```

Effective lookup for each active surface:

```txt
same-element scoped component -> same-element global component -> surface default / omitted CSS part
```

Rules:

- Scoped component does not conflict with global component; scoped value wins during assembly for that surface.
- Same scope, same component, later token wins.
- Standalone `g-*` tokens output implementation-owned component state only. They do not activate a visible gradient and do not output `background-image`, `border-image-source` or `mask-border-source`.
- `g-*` internal state records authored component values only. Surface defaults are applied by the gradient assembly fallback chain, not by `@property initial-value`.
- Component state must not inherit to descendants. Use non-inheriting implementation-owned CSS custom properties, such as `@property` with `inherits:false`, or an equivalent resolver.

## 4. Direction And Position

Components:

| Token | Applies to | Output role |
|---|---|---|
| `g-to:<side-or-corner>` | linear / repeating-linear | `to <side-or-corner>` |
| `g-angle:<angle>` | linear / repeating-linear | angle direction |
| `g-from:<angle>` | conic / repeating-conic | `from <angle>` |
| `g-at:<position>` | radial / repeating-radial / conic / repeating-conic | `at <position>` |

Rules:

- `g-to:*` and `g-angle:*` compete only for linear direction. Same scope later wins.
- `g-from:*` does not conflict with `g-to:*` or `g-angle:*` because it only applies to conic gradients.
- `g-at:*` does not conflict with direction or start angle.
- Angle values must include units, such as `45deg`, `0.25turn`, `1rad` or `100grad`.
- Bare numeric angles such as `g-angle:45` and `g-from:90` are not canonical.

Canonical `g-to:*` values:

```txt
top
right
bottom
left
top-left
top-right
bottom-left
bottom-right
```

不提供 `right-top` 这类反向 corner spelling,也不使用 TeaCSS direction code。

`g-at:*` uses CSS position values:

```txt
g-at:center
g-at:right
g-at:top-right
g-at:[50%_75%]
g-at:[left_2rem_top_25%]
```

多段 position 必须使用 bracket arbitrary value。

## 5. Radial Geometry

Radial shape and size 共用 `g-shape:*`:

```txt
g-shape:circle
g-shape:ellipse
g-shape:closest-side
g-shape:farthest-side
g-shape:closest-corner
g-shape:farthest-corner
g-shape:<length>
g-shape:[<radial-geometry>]
```

Examples:

```txt
g-shape:[40px_60%]
g-shape:[circle_closest-side]
g-shape:[ellipse_40px_60%]
```

Rules:

- `g-shape:*` only applies to radial / repeating-radial gradients.
- Linear and conic gradients ignore `g-shape:*`.
- There is no `g-size:*`.
- A single explicit size is circle size.
- Two explicit sizes are ellipse radii.
- A single bare percentage is not canonical.
- Bare numeric sizes are not canonical; use `g-shape:0px`, not `g-shape:0`.
- Because geometry uses one namespace, same-scope `g-shape:*` is ordinary last-token-wins. No cross-component pruning is needed.

## 6. Interpolation

Interpolation uses only `g-space:*`.

Rectangular spaces:

```txt
g-space:srgb
g-space:srgb-linear
g-space:display-p3
g-space:display-p3-linear
g-space:a98-rgb
g-space:prophoto-rgb
g-space:rec2020
g-space:lab
g-space:oklab
g-space:xyz
g-space:xyz-d50
g-space:xyz-d65
```

Polar spaces and hue methods:

```txt
g-space:hsl
g-space:hwb
g-space:lch
g-space:oklch

g-space:hsl-shorter
g-space:hsl-longer
g-space:hsl-increasing
g-space:hsl-decreasing
g-space:hwb-shorter
g-space:hwb-longer
g-space:hwb-increasing
g-space:hwb-decreasing
g-space:lch-shorter
g-space:lch-longer
g-space:lch-increasing
g-space:lch-decreasing
g-space:oklch-shorter
g-space:oklch-longer
g-space:oklch-increasing
g-space:oklch-decreasing
```

Rules:

- There is no `g-hue:*`.
- Hue interpolation is folded into `g-space:<polar-space>-<hue-method>`.
- If `g-space:*` is absent, generated gradients explicitly use `in oklab`.

## 7. Stops

Stops use indexed `g-<index>` components. Supported indexes are `0` through `9`.

The index is always a separate dash segment:

```txt
g-0
g-1
...
g-9
```

No compact `g0`, `g1`, ... `g9` aliases.

Stop fields:

| Token | Meaning |
|---|---|
| `g-<index>:<color>_<position>` | sets color and position |
| `g-<index>-color:<color>` | sets color only |
| `g-<index>-at:<position>` | sets position only |
| `g-<middle-index>:none` | disables an active middle stop |

Examples:

```txt
g-0:red-500_0%
g-0-color:red-500
g-0-at:0%

g-9:blue-500_100%
g-9-color:blue-500
g-9-at:100%
```

Scoped forms:

```txt
g-0/border:red-500_0deg
g-0-color/border:red-500
g-0-at/border:0deg
```

Default fields:

| Surface | Default color | Default positions |
|---|---|---|
| background | `transparent` | `0%`, `10%`, ... `80%`, `100%` |
| border | `transparent` | `0%`, `10%`, ... `80%`, `100%` |
| mask-border | `var(--color-border, #D9D9D9)` | `0%`, `10%`, ... `80%`, `100%` |

Active stop rules:

- Index `0` and index `9` are active by default.
- Indexes `1` through `8` become active only when the selected surface has a valid authored scoped or global field for that index.
- `g-1:none` through `g-8:none` explicitly deactivate a middle stop for that scope.
- `g-0:none` and `g-9:none` are not provided.
- Inactive indexes keep default fields for fallback but do not emit stops.
- Effective active stops are sorted by numeric index before assembly.

Field rules:

- For each field, lookup is scoped field -> global field -> default field.
- `g-<index>:*` supplies both `color` and `at`.
- `g-<index>-color:*` supplies only color.
- `g-<index>-at:*` supplies only position.
- `g-<middle-index>:none` supplies a deactivation marker, not a color.
- `at` is the canonical stop position field name. There is no `position` alias.
- Because every index has defaults, a single token such as `g-0-color:red-500`, `g-5-color:yellow-400` or `g-9-at:95%` is legal.

Position validation:

- Validation happens per active surface during assembly.
- Linear / repeating-linear and radial / repeating-radial accept length-percentage stop positions.
- Conic / repeating-conic accepts angle-percentage stop positions.
- Percentages can be used by all gradient types.
- Bare numeric positions such as `0` or `20` are not canonical.
- If an authored field is invalid for one surface type, that field falls back for that surface only. Other fields and other surfaces are unaffected.

Compact stop grammar:

- `g-<index>:*` uses `<color>_<position>`.
- The delimiter is a top-level underscore; underscores inside brackets or nested functions do not split the value.
- Complex colors should use bracket arbitrary value when needed.
- One color followed by multiple positions is not canonical.
- CSS two-position color stops are represented by repeating the same color in adjacent indexes.
- CSS transition hints are not part of the canonical form.

Omitted stop forms:

```txt
g-stops:[...]
g-stops/bg:[...]
g-linear-stops:[...]
g-radial-stops:[...]
g-conic-stops:[...]
g-stops/linear:[...]
g-stops/radial:[...]
g-stops/conic:[...]
g-0-stop:*
g-0-position:*
g-0:none
g-9:none
g0:*
g-0-color:*
g-0-at:*
g-10:*
```

## 8. Surface Details

### Background

`bg-gradient:*` activates generated `background-image`.

`bg-gradient:*` does not occupy the ordinary `bg-image:*` value family. `bg-image:*` remains the ordinary `background-image` escape hatch.

### Border

`border-gradient:*` activates generated `border-image-source` and emits primitive `border-image-slice:1`.

`border-gradient:*` does not occupy `border-image:*` or `border-image-source:*`.

`border-gradient:*` does not conflict with explicit border image longhand utilities such as:

```txt
border-image-slice:*
border-image-width:*
border-image-outset:*
border-repeat:*
```

`border-repeat:*` is the TeaCSS family that emits `border-image-repeat`.

Explicit `border-image-slice:*` can override the primitive default by cascade layer.

### Mask Border

`mask-border-gradient:*` activates generated `mask-border-source` and emits primitive `mask-border-slice:1`.

`mask-border-gradient:*` does not occupy `mask-border-source:*`.

TeaCSS does not provide a `mask-border:*` shorthand family. Use `mask-border-source:*` and explicit mask-border longhands instead.

`mask-border-gradient:*` does not conflict with explicit mask-border longhands such as:

```txt
mask-border-slice:*
mask-border-width:*
mask-border-outset:*
mask-border-repeat:*
mask-border-mode:*
```

Explicit `mask-border-slice:*` can override the primitive default by cascade layer.

Mask-border uses the same assembly model as border-image, but it is not fully identical:

- It targets `mask-border-source`.
- Its primitive slice property is `mask-border-slice`.
- Its default stop color is `var(--color-border, #D9D9D9)`, so a bare `mask-border-gradient:*` follows the theme border color.
- Its Storybook page belongs in the `gradients` group, not the `masking` group, because `mask-border-gradient:*` is part of shared gradient assembly.

## 9. Merge And Conflict Rules

Type token conflicts are same-surface conflicts:

```txt
bg-gradient:linear bg-gradient:conic
```

The later background type wins.

Different surfaces do not conflict:

```txt
bg-gradient:linear border-gradient:conic
```

Source-owner conflict pairs:

```txt
bg-gradient:*            vs bg-image:*
border-gradient:*        vs border-image-source:*
border-gradient:*        vs border-image:*
mask-border-gradient:*   vs mask-border-source:*
```

The later class token source owner wins.

`border-image:*` is an indivisible shorthand owner in this conflict. If it loses to `border-gradient:*`, the whole `border-image:*` token is removed. It is not partially merged into slice / width / outset / repeat.

Component conflict rules:

- Global and scoped versions do not directly conflict; scoped wins during per-surface assembly.
- Same scope and same component: later token wins.
- Same scope, same stop index and same stop field: later token wins.
- Same scope and same middle stop index: a later `g-<index>:none` deactivates that stop; a later authored stop field reactivates it.
- `g-to:*` and `g-angle:*` compete only for linear / repeating-linear direction.
- `g-from:*` participates only in conic / repeating-conic start angle.
- `g-at:*` participates only in radial / conic position.
- Stop validity is checked per active surface type during assembly, not in merge conflict logic.

## 10. Examples

Linear background:

```txt
bg-gradient:linear g-to:right g-0:teal-500_0% g-9:pink-500_100%
```

Radial background:

```txt
bg-gradient:radial g-shape:[circle_closest-side] g-at:center g-0:white_0% g-9:transparent_100%
```

Conic background:

```txt
bg-gradient:conic g-from:90deg g-at:[50%_75%] g-space:hsl-longer g-0:cyan-500_0deg g-9:pink-500_360deg
```

Border gradient:

```txt
border-gradient:linear g-to:right g-0:teal-500_0% g-9:pink-500_100%
border-gradient:repeating-conic g-from:45deg g-at:center g-space:oklch g-0:cyan-500_0deg g-9:pink-500_360deg
```

Mask-border gradient:

```txt
mask-border-gradient:linear g-to:right g-0:black_0% g-9:transparent_100%
mask-border-gradient:repeating-conic g-from:45deg g-at:center g-0:black_0deg g-9:transparent_360deg
```

Shared global stops with border override:

```txt
bg-gradient:linear border-gradient:linear g-to:right g-0:teal-500_0% g-9:pink-500_100% g-0/border:amber-400_0% g-9/border:ruby-500_100%
```

Deactivate a middle stop:

```txt
bg-gradient:linear g-0:red-500_0% g-5:orange-400_50% g-9:yellow-400_100% g-5:none
```

Different surface stop units:

```txt
bg-gradient:linear border-gradient:conic g-0/bg:teal-500_0% g-9/bg:pink-500_100% g-0/border:red-500_0deg g-9/border:blue-500_360deg
```

Per-surface fallback:

```txt
bg-gradient:linear border-gradient:conic g-0:red-500_0deg g-9:blue-500_360deg
```

The angle positions are valid for the border conic gradient. For the background linear gradient, only the invalid position fields fall back to defaults; the color fields can still apply.

## 11. Implementation Spec Scope

When this direction is split into specs, cover:

- Public vocabulary additions, removals and negative cases.
- Removal of old type-in-prefix tokens such as `bg-linear`, `bg-radial`, `bg-conic` and `border-linear`.
- Removal of old `from/via/to` stop model such as `bg-from:*`, `bg-via:*`, `bg-to:*` and `border-from:*`.
- Removal of old interpolation modifier forms such as `bg-linear:oklch` and `bg-conic:hsl-longer`.
- Negative vocabulary coverage for omitted forms such as `mask-gradient:*`, `g-stops:*`, `g-stops/conic:*`, `g0:*`, `g-10:*` and `mask-border:*`.
- Exact CSS output for every supported surface type.
- Source-owner merge behavior.
- Shared `g-*` surface scope syntax, standalone component output and non-inheritance.
- Direction, position, radial geometry and interpolation grammar.
- Indexed `g-<index>` stop parsing, active stop activation, field-level scoped/global/default fallback and per-surface invalid-field fallback.
- Generated vocabulary and Token reference.
- Storybook sidebar items, story ids, filenames, property headers and core examples using canonical `*-gradient` display names and `*-gradient:*` tokens. `mask-border-gradient` belongs in the `gradients` group.
- Deleting redundant tests or files after implementation.
- Simplifying `conflicts.ts` / merge plugin after public behavior is updated.

## 12. Review Notes

Current review found no remaining syntax-level conflict that blocks this direction, but implementation specs should be careful about these points:

- Per-surface assembly cannot be solved by simple token deletion alone. A global component may be valid for one active surface and invalid for another, so validity fallback must happen per surface.
- Scoped components must override global components during assembly without deleting the global token, because the global token may still feed another surface.
- Surface defaults should live in the assembly fallback chain. Do not encode theme-dependent defaults, such as `var(--color-border, #D9D9D9)`, as `@property initial-value`.
- `g-<index>:<color>_<position>` parsing must be bracket/function aware. This is the highest-risk parser detail.
- Existing color opacity suffixes such as `red-500/40` must be tested inside stop values, for example `g-0:red-500/40_0%` and `g-0/border:red-500/40_0deg`. The parser must distinguish value-side opacity slash from component scope slash.
- Primitive defaults for `border-image-slice:1` and `mask-border-slice:1` should remain layer-based defaults. Explicit slice utilities should win by cascade, not by special conflict logic.
- `border-image:*` shorthand conflict behavior must stay indivisible. Do not partially merge its source with generated gradient source.
- Standalone `g-*` output should be internal, non-inheriting, and invisible without an active surface type.
- `mask-border-gradient:*` shares the border assembly model, but its default stop color is intentionally `var(--color-border, #D9D9D9)`, not `black` or `transparent`.
