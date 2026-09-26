# Standard Preset

Standard supplies atomic utilities, theme/colors, conditions, and preflight.
Find exact accepted values in the [property index](properties/index.md).

## Values

Each prefix accepts its own combination of names, numbers, lengths, fractions,
arbitrary CSS, variables, and CSS-wide keywords; see [value syntax](syntax.md#tokens-and-values).

Numeric spacing scales `--spacing`: `p:4` emits `calc(var(--spacing) * 4)`.
Named spacing selects a token: `p:4x` emits `var(--spacing-4x)`.
`p:DEFAULT` reads `var(--spacing)`. Other scales with a configured `DEFAULT`
also use their unsuffixed variable. Supply these variables yourself when
preflight is disabled; use brackets for a fixed literal value.

The default named scales are:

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

Spacing stops being linear after `4x`: `5x` is `1.5rem`. Radius values multiply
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

| Suffix | Axis or edge |
| --- | --- |
| `x`, `y` | physical horizontal, vertical |
| `a`, `c` | logical inline, block |
| `s`, `e` | inline start, end |
| `u`, `n` | block start, end |
| `t`, `r`, `b`, `l` | physical edges |

```txt
p-x:4 p-a:4 m-n:2 i-t:0 scroll-m-s:4
border-u-color:red-500
```

Compact physical aliases such as `pt:` and `mt:` are not Standard utilities.
Logical corners use `ss`, `se`, `es`, and `ee` where the focused property
supports them.

## Colors

Use `<family>-<step>` after an accepted color prefix:

```txt
bg-color:red-500
text-color:teal-950
border-color:blue-600/50
```

Color-aware prefixes may accept an opacity suffix such as `/50`. It takes a
plain percentage number, not brackets or a fraction.

### Choosing a family

```txt
neutrals  gray mauve slate sage olive sand
accents   tomato red ruby crimson pink plum purple violet iris indigo blue
          cyan teal jade green grass brown bronze gold sky mint lime yellow
          amber orange
```

Use one neutral family for surfaces, borders, and body text. `gray` is pure;
`mauve`, `slate`, `sage`, `olive`, and `sand` lean purple, blue, green, lime, and
yellow. Choose accents for interaction and brand.

### Choosing a step

Families share semantic steps:

| Step | Intended role |
| --- | --- |
| `100`, `150` | application and subtle backgrounds |
| `200`, `300`, `400` | normal, hovered, and selected UI backgrounds |
| `500`, `600`, `700` | subtle, normal, and hovered borders |
| `800`, `850` | solid and hovered solid backgrounds |
| `900`, `950` | low- and high-contrast text |

Move within a role band for interaction states:

```txt
bg-color:gray-100 text-color:gray-950
bg-color:iris-800 bg-color:iris-850@hover text-color:white
```

Solid `800`/`850` backgrounds usually pair with `white` text. The bright
families `sky`, `mint`, `lime`, `yellow`, and `amber` need a dark foreground.

### Dark mode

Palette variables adapt to mode while preserving semantic roles: `100` stays
the page surface and `950` the highest-contrast text. Keep those steps rather
than swapping them with `@dark`. Literal colors (`white`, `black`, CSS names,
hex, functions) stay fixed.

### Semantic roles and custom palettes

Standard has seven numbered roles: primary (gray), neutral (sage), focused
(follows neutral), success (jade), warning (amber), failure (red), general (blue), each with all 12 steps. It supplies
no semantic defaults. Enable Official for `$color-background` / `$color-foreground`
or define them in application `@custom`. See [role configuration](setup.md#role-palettes-and-mode-regions).

```txt
bg-color:$color-background
text-color:$color-foreground
```

Register custom palette steps in the CSS entry; `@custom dark` supplies mode
overrides:

```css
@custom { --color-brand-500: #0f766e; }
@custom dark { --color-brand-500: #2dd4bf; }
```

```txt
bg-color:brand-500      -> background-color: var(--color-brand-500)
bg-color:brand-500/50   -> 50% opacity via color-mix
```

Unregistered families, missing steps, bare semantic roles such as
`bg-color:background`, and non-color values such as `bg-color:10px` emit
nothing. Use `$color-background` for the semantic role.

Variable fallbacks are literal CSS: use `bg-color:$brand|#0f766e`.
`bg-color:$brand|red-500` emits the invalid `var(--brand, red-500)`.

## Explicit activators

These switches activate composed behavior:

| Token | Behavior |
| --- | --- |
| `mask-g-linear:on`, `mask-g-radial:on`, `mask-g-conic:on` | activate additive mask-gradient layers; configure each with its `mask-g-*:` components |
| `space-x-reverse:on`, `space-y-reverse:on`, `space-a-reverse:on`, `space-c-reverse:on` | reverse the edge used by matching sibling `space-*:<size>`; do not create a gap alone |

These activators accept only `on`, with optional `!` and suffix conditions.
Bare names, `off`, `true`, arbitrary values, variables, and globals are unmatched.

Divider widths activate their own border: `divide-x-width:1` /
`divide-y-width:1` adds a solid, current-color, `1px` right/bottom border to
every non-last child.

Subject conditions on `space-*` and `divide-*` apply to the container:
`space-x:2@hover` spaces children while the container is hovered.
Mode conditions use each final styled child's region.

## Preflight

The low-specificity reset gives elements border-box sizing, zero spacing, and
zero-width solid borders. Utilities override its ordinary declarations.

- Headings inherit size/weight, links inherit color/decoration, and lists lose
  markers. Use Official's `prose` for long-form content. Marker-free lists need
  `role="list"` for Safari/VoiceOver.
- Media is block; images/videos fit. Typography, tables, rules, and form-control
  text are normalized. Fieldsets can shrink; size their children separately.
- Native appearance, focus, disabled state, and disclosure behavior remain.
  Audio without controls stays hidden.
- `[hidden]` uses `display:none!important`; case-insensitive `until-found` uses
  `display:revert!important` to restore native tag display. Remove `hidden` to
  show an element: ordinary display utilities, component CSS and inline styles
  cannot reveal it. Explicit `!important` declarations follow the cascade.
  For discoverable content, use `<section hidden="until-found">…</section>` or
  a `div`; discovery depends on the tag and browser.

Keep brand and motion styles in the application; `reset-*` belongs to Official.

`presetStandard()` options:

- `preflight: true` (default): reset + all theme variables;
- `preflight: "on-demand"`: reset + used variables, including sans/mono;
- `preflight: false`: neither; supply application hiding rules.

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
| `border`, `border-gray-200` | `border-width:1`, `border-color:gray-200` (preflight supplies the solid style) |
| `border-none`, `outline-none` | `border-width:0`, `outline-style:none` (`border:none` and `outline:none` do not match) |
| `shadow-md`, `shadow-none` | choose `shadow:1x` through `shadow:6x`; `shadow:none` |
| `ring-2 ring-blue-500` | `shadow-outline-width:2 shadow-outline-color:blue-500` |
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
| `bg-gradient-to-r from-red-500 to-blue-500` | `bg-g:linear g-to:right g-1-color:red-500 g-9-color:blue-500` |

See [composition](composition.md) for gradients, shadows, filters, and transforms.

### False friends

These valid tokens can differ from familiar conventions:

- `scale:1.05` means `1.05%`, not a 1.05 factor. Scale values are
  percentages: write `scale:105`.
- `line-height:6` is the unitless CSS multiplier `6`, not a spacing step.
  Write `line-height:1.5`, `line-height:4x`, or a length such as
  `line-height:1.5rem`.
- `@sm` starts at `768px`; `@md` starts at `1024px`. Use `@min-[768px]` when
  translating an exact viewport threshold.
- Color steps are the closed set `100 150 200 300 400 500 600 700 800 850
  900 950`; `gray-50`, `red-250`, and other Tailwind steps do not match.
- `full` is not a TeaCSS value; `w:full`, `rd:full`, and `transition:full`
  match nothing. Write `w:100%`, `rd:100%`, or
  `transition-property:all transition-timing:ease transition-duration:150`.
- A fraction is always a containing-block percentage, never a spacing
  multiplier — `m:1/2` and `w:1/2` are both `50%`. Length-only properties
  such as `scroll-m:` reject fractions.

## Constant tables

Import Standard constants from `teacss` or `@teacss/preset-standard/constants`:

```ts
import { breakpointKeywords, primaryColors } from "teacss";
```

There is no `teacss/constants` entry.
