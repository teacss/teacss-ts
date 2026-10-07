# Standard Preset

Standard supplies atomic utilities, theme/colors, conditions, and preflight.
Find exact accepted values in the [property index](properties/index.md).

## Values

Accepted names, numbers, lengths, fractions, arbitrary CSS, variables, and globals
vary by prefix; see [value syntax](syntax.md#tokens-and-values).

Numeric spacing scales `--spacing`: `p:4` emits `calc(var(--spacing) * 4)`.
Named spacing selects a token: `p:4x` emits `var(--spacing-4x)`.
`p:DEFAULT` reads `var(--spacing)`. Other scales with a configured `DEFAULT`
also use their unsuffixed variable. Use brackets for a fixed literal value.

The default named scales at `--scaling: 1` are:

| Scale | `1x` / `1c` | `2x` / `2c` | `3x` / `3c` | `4x` / `4c` | `5x` / `5c` | `6x` / `6c` | `7x` / `7c` | `8x` / `8c` | `9x` / `9c` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| spacing (rem) | .25 | .5 | .75 | 1 | 1.5 | 2 | 2.5 | 3 | 4 |
| container `1c…9c` (rem) | 16 | 20 | 28 | 42 | 48 | 56 | 64 | 72 | 80 |
| radius (px) | 3 | 4 | 6 | 8 | 12 | 16 | 20 | 24 | 32 |
| font size (rem) | .75 | .875 | 1 | 1.125 | 1.25 | 1.5 | 1.75 | 2.25 | 3.75 |
| font weight | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 |
| line height (rem) | 1 | 1.25 | 1.5 | 1.625 | 1.75 | 1.875 | 2.25 | 2.5 | 3.75 |
| letter spacing (em) | .0025 | 0 | 0 | -.0025 | -.005 | -.00625 | -.0075 | -.01 | -.025 |
| word spacing (em) | -.05 | -.025 | -.0125 | -.00625 | 0 | .00625 | .0125 | .025 | .05 |

Spacing stops being linear after `4x`: `5x` is six base units (`1.5rem` at scaling 1).
The base is `calc(0.25rem * var(--scaling, 1))`. Fixed overrides stay fixed; custom steps can reference that base.
Set the multiplier on html; see [scaling](setup.md#scale-default-spacing). Radius values multiply
`--T-radius-factor` (default `1`). The `1c…9c` scale sizes elements, independently
of [breakpoints](conditions.md#responsive-conditions).

Numeric values are prefix-specific:

| Property family | Example meaning |
| --- | --- |
| spacing / size | `p:4`, `w:4` → `calc(var(--spacing) * 4)` |
| time | `transition-duration:75` → `75ms` |
| angle | `rotate:45` → `45deg` |
| pixel width | `border-width:2` → `2px` |
| percentage-like filter | `brightness:50` → `50%` |

Where supported, CSS-wide keywords are `inherit`, `initial`, `revert`,
`revert-layer`, and `unset`.

## Directions

Default to logical properties for text-flow layout and physical properties for
fixed geometry. Use only suffixes listed in the property's reference.

| Suffix | Fixed axis or edge |
| --- | --- |
| `x`, `y` | physical horizontal, vertical |
| `inline`, `block` | logical inline, block |
| `s` | `inline-start` |
| `e` | `inline-end` |
| `u` | `block-start` |
| `n` | `block-end` |
| `t`, `r`, `b`, `l` | physical top, right, bottom, left |

Logical edges stay fixed across writing modes; never use `is/ie/bs/be`.

```txt
p-s:4 p-e:2 p-u:3 p-n:1
m-s:auto i-e:0 scroll-m-u:4 border-n-width:1
p-x:4 p-inline:4
```

Compact physical aliases such as `pt:` and `mt:` are not Standard utilities.
Logical corners use distinct pairs `ss`, `se`, `es`, `ee` where supported.

## Colors

### Semantic roles and custom palettes

Use role steps in components:

| Role | Purpose | Default palette |
| --- | --- | --- |
| `primary` | Main actions and emphasis | `ink` |
| `neutral` | Surfaces, borders, and ordinary text | `gray` |
| `focused` | Keyboard/operation focus | resolved `neutral` |
| `success` | Successful state | `jade` |
| `warning` | Warning state | `amber` |
| `failure` | Error or destructive state | `red` |
| `general` | Informational state (instead of `info`) | `blue` |

`<role>-<step>/50` adds 50% opacity; no brackets:

```txt
bg-color:primary-200
text-color:neutral-950
border-color:neutral-600/50
```

No background/hover/foreground aliases, component color tokens, literals or physical
palettes in components. Configure palettes in
[setup](setup.md#global-role-palettes-and-color-scheme).
`transparent` and `current` retain their CSS meaning.
`focused` selects a color; use `@focus-visible` or `@focus` to select the state.

### Choosing a step

| Steps | Intended use |
| --- | --- |
| `100`, `150` | application and subtle backgrounds |
| `200`, `300`, `400` | normal, hovered, and selected/active UI backgrounds |
| `500`, `600`, `700` | subtle, normal, and hovered borders |
| `800`, `850` | solid and hovered solid backgrounds |
| `900`, `950` | low- and high-contrast text |

Prefer `200`/`950` for controls. Check contrast in every palette/mode, especially
`800`/`850` and `900`/`100`: white text does not suit every fill.

### Dark mode

Modes change values, not steps (`100` surface, `950` text). Bright solid fills
need dark text; lime uses `text-color:neutral-950 text-color:neutral-100@dark`
with an explicit html `data-css-appearance`.

### Choosing a family

Configure physical palettes centrally:

```txt
neutrals  ink gray mauve slate sage olive sand
accents   tomato red ruby crimson pink plum purple violet iris indigo blue
          cyan teal jade green grass brown bronze gold sky mint lime yellow
          amber orange
```

`ink` has 12 light/dark steps: gray surfaces, near-black/near-white 800/850
emphasis, and 900/950 text; consume it through `primary`. Gray is pure;
mauve/slate/sage/olive/sand lean purple/blue/green/lime/yellow.

`lime-800` matches Yiplex's `#C2D435` in both modes; `850` is hover.

### Customization and accepted values

The engine accepts physical/custom palettes, CSS literals and variables.
Register custom steps and modes centrally:

```css
@custom { --color-brand-500: #0f766e; }
@custom dark { --color-brand-500: #2dd4bf; }
```

`bg-color:brand-500` emits `var(--color-brand-500)`. Role directives require
**all 12 base steps**; partial palettes cannot be selected.

Unknown families/steps, bare roles (`bg-color:primary`), absent aliases
(`bg-color:background`), and non-colors (`bg-color:10px`) emit nothing.
Supply `$name` in application CSS. Fallbacks are literal CSS: `$brand|#0f766e`
works; `$brand|red-500` emits invalid `var(--brand, red-500)`.
Literal colors do not switch with the theme.

## Explicit activators

| Token | Behavior |
| --- | --- |
| `mask-g-linear:on`, `mask-g-radial:on`, `mask-g-conic:on` | activate additive mask-gradient layers; configure each with its `mask-g-*:` components |
| `space-x-reverse:on`, `space-y-reverse:on`, `space-inline-reverse:on`, `space-block-reverse:on` | reverse the edge used by matching sibling `space-*:<size>`; do not create a gap alone |

These activators accept only `on`, with optional `!` and suffix conditions.
Bare names, `off`, `true`, arbitrary values, variables, and globals are unmatched.

Divider widths `divide-x-width:1` / `divide-y-width:1` draw only their own
edge: `x/y` use right/bottom and
`inline/block` use inline-end/block-end. Color/style configure slots without
drawing borders; logical axis slots override common slots. See
[divider forms](properties/divide-width.md).

Paired [logical size](properties/size.md) uses `size:`, `min-size:`, and
`max-size:`. Paired [physical dimensions](properties/dimensions.md) uses
`dimensions:`, `min-dimensions:`, and `max-dimensions:`.

Subject conditions on `space-*` and `divide-*` apply to the container:
`space-x:2@hover` spaces children while the container is hovered.
Mode conditions use the global html scheme for every final styled child.

## Preflight

The low-specificity reset supplies border-box sizing, zero spacing, and zero-width
solid borders.

- Headings inherit size/weight, links inherit color/decoration, and lists lose
  markers. Use Official's `prose` for long-form content. Marker-free lists need
  `role="list"` for Safari/VoiceOver.
- Media is block; images/videos fit. Typography, tables, rules, and control text
  are normalized. Fieldsets can shrink; size their children separately.
- Native appearance, focus, disabled state, and disclosure behavior remain.
  Audio without controls stays hidden.
- `[hidden]` uses `display:none!important`; case-insensitive `until-found` uses
  `display:revert!important`. Remove `hidden` to reveal an element with ordinary
  display styles; explicit `!important` follows the cascade.
  For discoverable content, use `<section hidden="until-found">…</section>` or
  a `div`; support depends on the tag and browser.

Keep brand and motion styles in the application; `reset-*` belongs to Official.

`presetStandard()` options:

- `preflight: true` (default): reset + all theme variables;
- `preflight: "on-demand"`: reset + used variables, including sans/mono;
- `preflight: false`: neither; supply variables and hiding rules.

CSS entries use defaults; for on-demand, replace `standard` with a local
module, e.g. `@presets "./teacss-standard.ts,official";`:

```ts
import { presetStandard } from "teacss/preset-standard";
export default presetStandard({ preflight: "on-demand" });
```

## Translating Tailwind intent

Preserve CSS intent and breakpoint widths; names and scales differ.

| Tailwind habit | TeaCSS form |
| --- | --- |
| `flex`, `grid`, `block`, `inline-block`, `hidden` | `d:flex`, `d:grid`, `d:block`, `d:inline-block`, `d:none` |
| `items-center`, `justify-between` | `align-items:center`, `justify-content:space-between` (full CSS values) |
| `text-sm`, `text-base`, `text-lg` | `font-size:2x`, `font-size:3x`, `font-size:4x` |
| `font-semibold`, `font-bold` | `font-weight:600`, `font-weight:700` (no `semibold` name) |
| `text-center` | `text-align:center` |
| `italic`, `underline` | `font-style:italic`, `decoration-line:underline` |
| `leading-6` | `line-height:1.5rem` |
| `tracking-tight`, `tracking-wide` | `letter-spacing:tight`, `letter-spacing:wide` |
| `rounded-lg`, `rounded-full` | `rd:4x` (8px); `rd:100%` for a circle or `rd:9999px` for a pill (there is no `full` value) |
| `border`, `border-gray-200` | `border-width:1`, `border-color:neutral-500` (choose by purpose; preflight supplies solid style) |
| `border-none`, `outline-none` | `border-width:0`, `outline-style:none` (`border:none` and `outline:none` do not match) |
| `shadow-md`, `shadow-none` | choose `shadow:1x` through `shadow:6x`; `shadow:none` |
| `ring-2 ring-blue-500` | `shadow-outline-width:2 shadow-outline-color:focused-900` |
| `z-10` | `z-index:10` (`z:` is not a prefix) |
| `top-0`, `inset-0` | `i-t:0`, `i:0` (`top:`, `right:`, `bottom:`, `left:` are not prefixes) |
| `invisible` | `vis:hidden` (`visibility:` is not a prefix) |
| `absolute`, `relative`, `sticky` | `pos:absolute`, `pos:relative`, `pos:sticky` (the bare keywords do not match) |
| `gap-x-4`, `gap-y-4` | `gap-column:4`, `gap-row:4` (`gap-x:` does not match) |
| `grid-cols-3` | `grid-columns:3` |
| `col-span-2`, `col-span-full` | `grid-column-span:2`, `grid-column:[1/-1]` |
| `w-min`, `w-max`, `w-fit` | `w:min`, `w:max`, `w:fit` (`w:min-content` does not match) |
| `select-none` | `user-select:none` |
| `sr-only` | define an application accessibility shortcut or explicit visually-hidden CSS |
| `duration-150`, `delay-75` | `transition-duration:150`, `transition-delay:75` (bare numbers mean `ms`) |
| `scale-105` | `scale:105` |
| `bg-gradient-to-r from-red-500 to-blue-500` | `bg-g:linear g-to:right g-1-color:primary-500 g-9-color:general-500` |

See [composition](composition.md) for gradients, shadows, filters, and transforms.

### False friends

These valid tokens can differ from familiar conventions:

- `scale:1.05` means `1.05%`; write `scale:105` for a 1.05 factor.
- `line-height:6` is a multiplier, not spacing. Use `line-height:1.5`,
  `line-height:4x`, or `line-height:1.5rem`.
- `@sm` starts at `768px`; `@md` starts at `1024px`. Use `@min-[768px]` when
  translating an exact viewport threshold.
- Color steps are `100 150 200 300 400 500 600 700 800 850 900 950`;
  `gray-50`, `red-250`, and other steps do not match.
- `w:full`, `rd:full`, and `transition:full` do not match; replace them
  with `w:100%`, `rd:100%`, or
  `transition-property:all transition-timing:ease transition-duration:150`.
- Fractions are containing-block percentages: `m:1/2` and `w:1/2` mean `50%`.
  Length-only properties such as `scroll-m:` reject fractions.

## Constant tables

Import application constants from `@teacss/preset-standard/constants`.
The `teacss` root re-exports them for development tools:

```ts
import { breakpointKeywords, primaryColors } from "@teacss/preset-standard/constants";
```

There is no `teacss/constants` entry.
