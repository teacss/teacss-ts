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

The default named scales at the default `--spacing: 0.25rem` are:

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

Spacing stops being linear after `4x`: `5x` is six base units.
The base is `--spacing: 0.25rem`, the only distance knob; override it on html
(see [root distances](setup.md#root-distances-and-size)). Fixed overrides stay fixed;
custom steps can reference the base. Radius values multiply `--T-radius-factor`
(default `1`), the only shape knob. The `1c…9c` scale sizes elements, independently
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

## Density

Data-dense screens keep every scale and fix the combinations; every row, control
and gap is a multiple of 4px (1px lines excluded). Density is an explicit class,
never a multiplier, so one table can be compact inside a comfortable page.

| Use | Write | Desktop (≥ `sm`) |
| --- | --- | --- |
| Controls, lists | `text-control` | 14 / 20 |
| Table cells | Official `table` (`font-size:2x line-height:2x`) | 14 / 20 |
| Paragraphs | `text-body` | 14 / 24 |
| Labels, captions, table headers | `text-caption` | 12 / 20 |
| Badges, kbd | `text-dense` | 12 / 16 |
| Page / panel title | `heading-5x` / `heading-3x`, `font-weight:6x` | 20 / 26, 16 / 22 |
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

Radii follow three classes: controls, tabs and popup rows (menu, listbox, select
options) `rd:2x` (4px), small parts such as badges, kbd, checkboxes and tree rows
`rd:1x` (3px), surfaces such as cards, panels and popovers `rd:4x` (8px). Change the look with `--T-radius-factor`, not
by changing steps. Dense panels use `d:grid alc:start` so stretched siblings do
not stretch their rows.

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

No color aliases, component tokens, literals or physical palettes in components;
configure palettes in [setup](setup.md#global-role-palettes-and-color-scheme).
`transparent` and `current` keep their CSS meaning. `focused` selects a color;
`@focus-visible` or `@focus` selects the state.

### Choosing a step

Structure is `neutral`, the signal is `primary`, state is the four state roles.
Other families enter only through root role lists or charts. Steps follow the
Radix Colors scale; where color may appear follows Blueprint: neutral uses every
step, signal roles appear only in fixed forms.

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
| Brand face | `bg-color:primary-800 text-color:primary-000 bg-color:primary-850@hover` | the primary button; one per view |
| Value | `primary-900`; marks on it `neutral-100` | link, icon, tab indicator, checked checkbox/switch/radio fill, progress, meter, key figure |
| Selection | `bg-color:primary-200`, `primary-300` hovered; text `neutral-950`, or `primary-950` on chips | selected row/cell, selected chip, current page, current nav item |
| Focus | `outline-color:focused-900`; `focused-950` on reduced-opacity parts or over artwork | keyboard focus, including the current table row |

**States (`success` `warning` `failure` `general`): three forms.**

| Form | Write | Where |
| --- | --- | --- |
| Value | `<state>-900` | status text, icon, validation border, callout bar, rating, delta |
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

| Layer | Write |
| --- | --- |
| Page | `bg-color:neutral-150` |
| Panel, table, form | `bg-color:neutral-100`, no border; corners with `rd:*` |
| Sunken (code, read-only) | `bg-color:neutral-150` |
| Overlay | `bg-color:neutral-100 shadow:4x`, no colored border |
| Header, toolbar | `bg-color:neutral-150 border-b-width:1 border-b-color:neutral-500` |
| Row | `bg-color:neutral-300@hover`; selected `bg-color:primary-200@aria-selected bg-color:primary-300@aria-selected@hover` |

Panels rise by lightness, not borders. Sparse pages may keep bordered cards
(`border-color:neutral-500`).

### Dark mode

Modes change values, not steps: one step serves both appearances. Do not invert
steps or add dark color classes; if a pair misses contrast, the palette changes.

### Charts

Charts write families, never roles, so a series never reads as a signal or a
state: `fill-color:indigo-900`, `stroke-color:teal-900`. Avoid `lime` and the
state defaults `jade amber red blue`. Categorical: `indigo teal gold plum sky
crimson grass brown` at `900`. Sequential: one family, `300` → `900`. Diverging:
two families' `900` around `neutral-150`. Chart libraries read
`var(--color-<family>-<step>)`.

### Choosing a family

Configure physical palettes centrally:

```txt
neutrals  gray mauve slate sage olive sand
accents   ink tomato red ruby crimson pink plum purple violet iris indigo blue
          cyan teal jade green grass brown bronze gold sky mint lime yellow
          amber orange
```

Gray is pure; mauve/slate/sage/olive/sand lean purple/blue/green/lime/yellow.
`lime` is Yiplex's brand lime: `800` is #BAC836.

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

These valid tokens can differ from familiar conventions:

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

Import application constants from `@teacss/preset-standard/constants`.
The `teacss` root re-exports them for development tools:

```ts
import { breakpointKeywords, primaryColors } from "@teacss/preset-standard/constants";
```

There is no `teacss/constants` entry.
