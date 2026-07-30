# Standard Preset

The Standard preset provides TeaCSS's default utility vocabulary, theme, color
palette, conditions, shortcuts, preflight, and element reset profiles.

For programmatic tooling, the root `teacss` entry re-exports Standard constant
tables such as `breakpointKeywords` and `primaryColors`:

```ts
import { breakpointKeywords, primaryColors } from "teacss";
```

These are the same exports as `@teacss/preset-standard/constants`. Do not
invent a `teacss/constants` subpath.

## Values

Accepted values are prefix-specific. A utility may accept only some of:

| Value form | Example |
| --- | --- |
| named or theme value | `d:flex`, `p:2x` |
| numeric scale expression | `p:4` |
| number with a unit | `w:10px` |
| fraction | `w:1/2` |
| arbitrary CSS | `w:[calc(100%_-_1rem)]` |
| variable | `w:$size` |
| variable with fallback | `w:$size|10rem` |
| CSS-wide keyword | `w:inherit` |

A bare spacing number uses the base spacing variable:

```txt
p:4 -> calc(var(--spacing) * 4)
```

An `Nx` value such as `p:4x` selects a named theme token:

```txt
p:4x -> var(--spacing-4x)
```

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

The spacing scale is not a linear numeric sequence after `4x`; for example,
`5x` is `1.5rem`. Radius values are multiplied by `--T-radius-factor`, whose
default is `1`. The `1c…9c` scale is a sizing scale, not the responsive
breakpoint scale.

Unqualified numbers also have prefix-specific meaning:

| Property family | Example meaning |
| --- | --- |
| spacing | `p:4` → `calc(var(--spacing) * 4)` |
| size | `w:4` → `calc(var(--spacing) * 4)`; sizing also accepts `4x`, `4c`, and fractions where listed |
| time | `transition-duration:75` → `75ms` |
| angle | `rotate:45` → `45deg` |
| pixel width | `border-width:2` → `2px` |
| percentage-like filter | `brightness:50` → `50%` |

Do not transfer one row's numeric meaning to another prefix.

The CSS-wide keywords are `inherit`, `initial`, `revert`, `revert-layer`, and
`unset`. The [property reference](properties/index.md) is authoritative for
each prefix's built-in named values and open value forms. Do not infer an
unlisted named value. Arbitrary values, variables, globals, negatives,
percentages, fractions, `auto`, and `none` remain prefix-specific.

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

The opacity suffix is supported only by color-aware prefixes that document it.
The theme changes the underlying variables in dark mode; the class name stays
the same.

Families:

```txt
gray mauve slate sage olive sand tomato red ruby crimson pink plum purple
violet iris indigo blue cyan teal jade green grass brown bronze gold sky
mint lime yellow amber orange
```

Semantic steps:

| Step | Intended role |
| --- | --- |
| `100`, `150` | application and subtle backgrounds |
| `200`, `300`, `400` | normal, hovered, and selected UI backgrounds |
| `500`, `600`, `700` | subtle, normal, and hovered borders |
| `800`, `850` | solid and hovered solid backgrounds |
| `900`, `950` | low- and high-contrast text |

## Bare utilities and shortcuts

The complete Standard no-colon vocabulary is:

```txt
static relative absolute fixed sticky
hstack vstack center inline-center
truncate skeleton
mask-g-linear mask-g-radial mask-g-conic
divide-x divide-y
backdrop-grayscale backdrop-invert backdrop-sepia
space-x-reverse space-y-reverse space-a-reverse space-c-reverse
```

Do not infer another bare token from a CSS keyword.

| Token | Behavior |
| --- | --- |
| `hstack` | `d:flex flex-direction:row align-items:center` |
| `vstack` | `d:flex flex-direction:column` |
| `center` | `d:flex align-items:center justify-content:center` |
| `inline-center` | `d:inline-flex align-items:center justify-content:center` |
| `truncate` | single-line `overflow:hidden`, ellipsis, and no wrapping |
| `skeleton` | visual loading-placeholder reset and animation |
| `static`, `relative`, `absolute`, `fixed`, `sticky` | set the matching CSS `position` value |
| `mask-g-linear`, `mask-g-radial`, `mask-g-conic` | activate composable mask-gradient layers; use the matching `mask-g-*:` components to configure each layer |
| `divide-x`, `divide-y` | add a solid, current-color, `1px` right or bottom divider to every non-last child |
| `backdrop-grayscale`, `backdrop-invert`, `backdrop-sepia` | apply the matching backdrop filter at `100%` |
| `space-x-reverse`, `space-y-reverse`, `space-a-reverse`, `space-c-reverse` | reverse the edge used by the matching sibling `space-*:<size>` utility; they do not create a gap alone |

Conditions and importance apply to the complete shortcut:

```txt
hstack@md truncate@hover vstack!
```

Ordinary utility declarations emit after shortcut declarations and can
override them:

```txt
hstack flex-direction:column
truncate overflow:visible
```

`truncate` still needs constrained or shrinkable inline space. `skeleton`
provides visuals only; add loading and accessibility semantics in markup. It
hides descendants and renders an empty element as a block; add
`data-inline-skeleton` when an inline text-shaped placeholder is required.

## Preflight and element resets

Standard emits foundational preflight and theme variables by default. The
reset applies border-box sizing, removes default margins and padding, gives
borders a predictable zero-width solid baseline, and establishes root
typography and rendering defaults. Element-specific semantics remain opt-in
through `reset:<profile>`.

Programmatic `presetStandard()` users can choose:

- default or `preflight: true`: reset and all theme variables;
- `preflight: "on-demand"`: reset and referenced theme variables;
- `preflight: false`: neither.

`reset:<profile>` applies an element-local profile and remains available when
preflight is disabled. Current profiles cover `h1` through `h6`, `a`,
`button`, `select`, `input-text`, `textarea`, `li`, `ol`, `ul`, and `menu`.
They are not a generic CSS `all` reset. Use `reset:input-text` only for
text-like inputs; `reset:input` is unsupported.

## Translating Tailwind intent

```txt
p-4              -> p:4
-mt-2            -> m-t:-2
bg-red-500       -> bg-color:red-500
text-slate-950   -> text-color:slate-950
hover:bg-red-600 -> bg-color:red-600@hover
md:p-4           -> p:4@md
w-[50%]          -> w:[50%]
size-4           -> w:4 h:4
```

Translate the intent, then confirm the exact TeaCSS prefix and values. Do not
assume every Tailwind shorthand has one TeaCSS alias. Breakpoint labels are
not portable semantics: TeaCSS `@md` starts at `1024px`. If the source system
uses a different width, preserve it with a suffix such as `@min-[768px]`.
