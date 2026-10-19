# Standard Preset

Standard supplies utilities, themes, conditions and preflight.
Find values in the [property index](properties/index.md).

## Values

Accepted names, numbers, lengths, fractions, arbitrary CSS, variables, and globals
vary by prefix; see [value syntax](syntax.md#tokens-and-values).

`p:4` emits `calc(var(--spacing) * 4)`; `p:4x` reads `var(--spacing-4x)`.
`p:DEFAULT` reads `var(--spacing)`; other configured `DEFAULT` scales also
read the unsuffixed variable. Brackets hold fixed literals.

The default named scales at the default `--spacing: 0.25rem` are:

| Scale | `1x` / `1c` | `2x` / `2c` | `3x` / `3c` | `4x` / `4c` | `5x` / `5c` | `6x` / `6c` | `7x` / `7c` | `8x` / `8c` | `9x` / `9c` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| spacing (rem) | .25 | .5 | .75 | 1 | 1.5 | 2 | 2.5 | 3 | 4 |
| container `1c…9c` (rem) | 16 | 20 | 28 | 42 | 48 | 56 | 64 | 72 | 80 |
| radius (px) | 3 | 4 | 6 | 8 | 12 | 16 | 24 | 32 | 48 |
| font size (rem) | .75 | .875 | 1 | 1.125 | 1.25 | 1.5 | 1.75 | 2.25 | 3.75 |
| font weight | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 |
| line height (rem) | 1 | 1.25 | 1.5 | 1.625 | 1.75 | 1.875 | 2.25 | 2.5 | 3.75 |
| letter spacing (em) | .0025 | 0 | 0 | -.0025 | -.005 | -.00625 | -.0075 | -.01 | -.025 |
| word spacing (em) | -.05 | -.025 | -.0125 | -.00625 | 0 | .00625 | .0125 | .025 | .05 |

`5x` is six base units. Override `--spacing` on html for distances
([root distances](setup.md#root-distances-and-size)); fixed overrides stay fixed.
Custom steps can reference this base. Radius multiplies `--T-radius-factor`
(default `1`). Container sizes `1c…9c` are independent of [breakpoints](conditions.md#responsive-conditions).

Numeric values are prefix-specific:

| Property family | Example meaning |
| --- | --- |
| spacing / size | `p:4`, `w:4` → `calc(var(--spacing) * 4)` |
| time | `transition-duration:75` → `75ms` |
| angle | `rotate:45` → `45deg` |
| pixel width | `border-width:2` → `2px` |
| percentage-like filter | `brightness:50` → `50%` |

CSS-wide keywords where supported: `inherit`, `initial`, `revert`,
`revert-layer`, and `unset`.

## Fonts

Standard bundles variable Geist Sans and Geist Mono from `geist@1.7.2` under
SIL OFL 1.1. Each has Latin and Latin Extended WOFF2 subsets, `unicode-range`
and `font-display:swap`. Chinese and system fallbacks remain in the stacks;
`classic` retains IBM Plex Serif. Measured local fallback faces use metric
overrides. These reduce metric differences without guaranteeing equal widths.

Generated use of a stack emits its font faces. The default reset uses both
Sans and Mono, including code elements. A context without the reset that uses
only Sans does not emit Mono. Overriding `--font-family-sans` or
`--font-family-mono` changes the chosen font but retains the bundled declarations;
there is no font opt-out. For example:

```css
html {
  --font-family-sans: Arial, sans-serif;
  --font-family-mono: Consolas, monospace;
}
```

Geist Sans supports `tabular-nums`, but has no `slashed-zero` feature. Geist Mono
already has equal-width digits and a slashed zero; neither feature needs a toggle.

## Density

Dense rows, controls and gaps use 4px multiples (excluding 1px lines).
Density is an explicit class: one table can be compact inside a comfortable page.

| Use | Write | Desktop (≥ `sm`) |
| --- | --- | --- |
| Controls, lists | `label-2x` | 14 / 20 |
| Table cells | Official `table` (`font-size:2x line-height:2x`) | 14 / 20 |
| Paragraphs | `prose-2x` | 14 / 22 |
| Labels, captions, table headers | `label-1x` | 12 / 16 |
| Badges, kbd | `label-1x` | 12 / 16 |
| Page / panel title | `heading-5x` / `heading-3x`, `font-weight:6x` | 20 / 28, 16 / 24 |
| Key figure | `heading-6x font-variant-numeric:tabular-nums` | 24 / 30 |

| Spacing | Write | px |
| --- | --- | --- |
| Panel padding / gap between panels | `p:4` / `gap:4` | 16 |
| Page padding | `p:6` | 24 |
| Table cell / holding a 24px control | Official `table` (`p-y:1 p-x:3`, 32+1 floor) / `compact` on the table or cell | 4·12 |
| Toolbar | `p:1 gap:2` around 32px controls | 40 high |
| Field label to control / between fields | `gap:1` / `gap:3` | 4 / 12 |

Numeric `5` is 20px; named `5x` is 24px. Prefer numeric steps here.

| Size | Write | px |
| --- | --- | --- |
| Control: touch / default / compact | `btn`, `input`, `select`, `tab`; `compact` on a container or control | 36 / 32 / 24 |
| Table row | Official `table`: floor 32 + 1px line, text centred | 32 + 1px line |
| Icon: in control / in badge / standalone tool | `w:4` / `w:3` / `w:5` | 16 / 12 / 20 |
| Sidebar / filter rail | `w:1c` / `w:2c` | 256 / 320 |

Radii: controls/tabs/popup rows `rd:2x` (4px); badges/kbd/checkboxes/tree rows
`rd:1x` (3px); cards/panels/popovers `rd:4x` (8px). Change `--T-radius-factor`,
not steps. Dense panels use `d:grid alc:start` to prevent stretched rows.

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

Role steps in components:

| Role | Purpose | Default |
| --- | --- | --- |
| `primary` | Signal: actions, selection | `ink` |
| `neutral` | Structure: surfaces, borders, text | `gray` |
| `focused` | Focus ring | `neutral` |
| `success` | Successful state | `jade` |
| `warning` | Warning state | `amber` |
| `failure` | Error or destructive state | `red` |
| `general` | Informational state | `blue` |

`<role>-<step>/50` adds 50% opacity:

```txt
bg-color:primary-800
border-color:neutral-600/50
```

Components use roles and dictionary aliases; configure palettes in
[setup](setup.md#global-role-palettes-and-color-scheme).
`transparent` and `current` keep their CSS meaning. `focused` is a color;
`@focus-visible` or `@focus` selects the state.

### Choosing a step

Structure uses `neutral`, the signal `primary`, states the four state roles,
and charts dictionary names. Steps follow Radix Colors; placement follows
Blueprint: neutral uses every step, signal roles only fixed forms.

**Neutral: every step builds structure.**

| Steps | Use |
| --- | --- |
| `100` / `150` | panel, table, form, overlay / page, header, toolbar, sunken area |
| `200` / `300` / `400` | control background / hovered / pressed |
| `500` / `600` / `700` | divider / control border / hovered control border |
| `800` / `850` | tertiary text: placeholder, icon, helper figure |
| `900` / `950` | secondary text / body and headings |

**Primary: four forms.**

| Form | Write | Where |
| --- | --- | --- |
| Brand face | `bg-color:primary-800 text-color:primary-000 bg-color:primary-850@hover` | brand graphics; use `btn--primary` for actions |
| Value | `primary-900`; marks on it `neutral-100` | link, icon, tab indicator, checked checkbox/switch/radio fill, progress, meter, key figure |
| Selection | `bg-color:primary-200`, `primary-300` hovered; text `neutral-950`, or `primary-950` on chips | selected row/cell, selected chip, current page, current nav item |
| Focus | `outline-color:focused-900`; `focused-950` on reduced-opacity parts or over artwork | keyboard focus, including the current table row |

**States (`success` `warning` `failure` `general`): three forms.**

| Form | Write | Where |
| --- | --- | --- |
| Value | `<state>-900` | status text, icon, validation border, callout bar, judgement |
| Soft | `bg-color:<state>-200 text-color:<state>-950` | status badge, callout, error line |
| Strong | `bg-color:<state>-900 text-color:neutral-100 bg-color:<state>-950@hover` | destructive button, emphatic badge |

Allowed steps: primary `000 200 300 800 850 900 950`; each state `200 900 950`;
`focused-900` (`950` per the focus row); neutral all. Rules:

- Hover is structure (`neutral-300` rows, `neutral-200`–`400` controls); only
  selection is primary. A selected row deepens from `200` to `300` on hover.
- No tinted panels, no colored borders except `900` lines, no state `800` solids.
- Two faces only: the brand face (`800` + `000`) and the standard face
  (`900` + `neutral-100`) for every other colored surface carrying text or marks.
- Alpha only where the backdrop varies: disabled text `neutral-900/60`, scrim
  `neutral-950/32`.

| Pair | Guarantee in both modes |
| --- | --- |
| `900`, `950` text on `neutral-100`/`150` | ≥ 4.5:1 for every family |
| `neutral-100` on `900` or `950` | ≥ 4.5:1 for every family |
| `950` on `200` | ≥ 4.5:1 for every family |
| `neutral-950`/`900` on `primary-200`/`300` | ≥ 4.5:1 |
| `000` on `800`/`850` (brand face) | ≥ 3:1 only (Radix step 9); gold 3.6:1, lime 7:1, ink 16:1 |
| `900` lines, `neutral-800` icons, `focused-900` | ≥ 3:1 |

`000` is each family's Radix contrast color: white, the light `950` for
sky/mint/lime/yellow/amber in both modes, and ink's mode-flipping `100`. A
family without `000` resolves `<family>-000` to white; declare one with
`@custom { --color-brand-000: #111; }`. Use it only on the brand face.
A library default that must keep text at 4.5:1 for any primary uses the
standard face (`primary-900` + `neutral-100`) instead.

### Surfaces

Choose the product's style on `<html data-css-surface="hairline">` or
`"layered"`; hairline is the default. Pages use
`bg-color:neutral-100 bg-color:neutral-150@surface-layered`. Official
[materials](presets.md#materials) supply the matching panel and overlay fills,
borders and elevation. Controls retain their own colors and radii.

### Dark mode

Modes change values, not steps: one step serves both appearances. Do not invert
steps or add dark color classes; if a pair misses contrast, the palette changes.

### Charts

Charts write dictionary names: `fill-color:office-900`, `stroke-color:retail-900`.
Categories keep a fixed order and use `900`; measurements use one meaning's
`300 → 900` scale; directions use a site-defined pair around `neutral-150`.
A delta alone is not a success/failure judgement. Do not borrow state roles for
category, measurement or direction. Chart libraries read
`var(--color-<meaning>-<step>)`. Define physical targets in the site dictionary.

### Choosing a family

Configure physical palettes centrally:

```txt
neutrals  gray mauve slate sage olive sand
accents   ink tomato red ruby crimson pink plum purple violet iris indigo blue
          cyan teal jade green grass brown bronze gold sky mint lime yellow
          amber orange
```

Gray is pure; mauve/slate/sage/olive/sand lean purple/blue/green/lime/yellow.
`lime` is a brand palette, not Radix lime: `800` is #BAC836.

### Customization and accepted values

The engine accepts physical/custom palettes, CSS literals and variables.
Register custom steps and modes centrally:

```css
@custom { --color-brand-500: #0f766e; }
@custom dark { --color-brand-500: #2dd4bf; }
```

`bg-color:brand-500` emits `var(--color-brand-500)`. Role directives require
**all 12 base steps**; partial palettes cannot be selected.

`@custom office "indigo";` expands 13 step references, including
`var(--color-indigo-000, white)`. All color properties, alpha and conditions
consume `office-<step>`. Later base steps override individual alias values;
mode values overlay base regardless of source position. A target must have
all 12 effective steps and cannot be another alias. Name/target validation and
source diagnostics are shared by builds and the editor; see [dictionary setup](setup.md#color-dictionaries).
Physical palette names belong only in the dictionary; utility markup uses meanings.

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

The reset supplies border-box sizing, zero spacing and zero-width solid borders.

- Headings inherit size/weight, links inherit color/decoration, and lists lose
  markers. Use Official's `article` for long-form content. Marker-free lists need
  `role="list"` for Safari/VoiceOver.
- Media is block; images/videos fit. Typography, tables, rules, and control text
  are normalized. Fieldsets can shrink; size their children separately.
- Native appearance, focus, disabled state, and disclosure behavior remain.
  Audio without controls stays hidden.
- `[hidden]` uses `display:none!important`; case-insensitive `until-found` uses
  `display:revert!important`. Remove `hidden` to restore ordinary display;
  explicit `!important` follows the cascade. For discoverable content, put
  `hidden="until-found"` on a `section` or `div`; support varies by tag and browser.

Keep brand and motion styles in the application; `reset-*` belongs to Official.

`presetStandard()` options:

- `preflight: "on-demand"` (default since 0.6.8): reset + used variables, with sans/mono;
- `preflight: true` (0.6.7 default): also unused theme/`@custom` variables;
- `preflight: false`: neither; supply variables and hiding rules.

CSS entries use defaults. When CSS or inline styles read variables directly, use
a local module like `@presets "./teacss-standard.ts,official";`:

```ts
import { presetStandard } from "teacss/preset-standard";
export default presetStandard({ preflight: true });
```

## Translating Tailwind intent

Preserve CSS intent and breakpoint widths; names and scales differ.

| Tailwind habit | TeaCSS form |
| --- | --- |
| `flex`, `grid`, `block`, `inline-block`, `hidden` | `d:flex`, `d:grid`, `d:block`, `d:inline-block`, `d:none` |
| `items-center`, `justify-between` | `ali:center`, `juc:space-between` (full CSS values) |
| `text-sm`, `text-base`, `text-lg` | `font-size:2x`, `font-size:3x`, `font-size:4x` |
| `font-semibold`, `font-bold` | `font-weight:600`, `font-weight:700` (no `semibold` name) |
| `text-center` | `text-align:center` |
| `italic`, `underline` | `font-style:italic`, `decoration-line:underline` |
| `leading-6` | `line-height:1.5rem` |
| `tracking-tight`, `tracking-wide` | `letter-spacing:tight`, `letter-spacing:wide` |
| `rounded-lg`, `rounded-full` | `rd:4x` (8px); `rd:50%` for a circle or `rd:9999px` for a pill (there is no `full` value) |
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

Check these value differences:

- `scale:1.05` means `1.05%`; write `scale:105` for a 1.05 factor.
- `line-height:6` is a multiplier, not spacing. Use `line-height:1.5`,
  `line-height:4x`, or `line-height:1.5rem`.
- `@sm` starts at `768px`; `@md` starts at `1024px`. Use `@min-[768px]` when
  translating an exact viewport threshold.
- Color steps are `000 100 150 200 300 400 500 600 700 800 850 900 950`;
  `gray-50`, `red-250`, and other steps do not match.
- `w:full`, `rd:full`, and `transition:full` do not match; replace them
  with `w:100%`, `rd:9999px` or `rd:50%`, or
  `transition-property:all transition-timing:ease transition-duration:150`.
- Fractions are containing-block percentages: `m:1/2` and `w:1/2` mean `50%`.
  Length-only properties such as `scroll-m:` reject fractions.

## Constant tables

Import constants from `@teacss/preset-standard/constants`:

```ts
import { breakpointKeywords, primaryColors } from "@teacss/preset-standard/constants";
```

The `teacss` package has no root entry and no `teacss/constants` entry.
