# Standard Preset

Standard supplies utilities, theme/colors, conditions, and preflight—not
shortcuts or element-local reset profiles.

The root `teacss` entry re-exports Standard constant tables such as
`breakpointKeywords` and `primaryColors`:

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

The spacing scale is not a linear numeric sequence after `4x`; `5x` is `1.5rem`.
Radius values are multiplied by `--T-radius-factor` (default `1`). The `1c…9c`
scale sizes elements; it is not the breakpoint scale.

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

The opacity suffix works only on color-aware prefixes that document it. Dark
mode changes the underlying variables; the class name stays the same.

### Choosing a family

```txt
neutrals  gray mauve slate sage olive sand
accents   tomato red ruby crimson pink plum purple violet iris indigo blue
          cyan teal jade green grass brown bronze gold sky mint lime yellow
          amber orange
```

Build surfaces, borders, and body text from one neutral family per
application: `gray` is pure; `mauve`, `slate`, `sage`, `olive`, and `sand`
are tinted toward purple, blue, green, lime, and yellow hues. Pick the
neutral whose tint matches the dominant accent and use it consistently —
mixing neutral families in one interface produces visibly mismatched grays.

Use accent families for interactive and brand elements, and follow the
common status conventions: `red`/`tomato` for danger and errors, `green` /
`grass` for success, `amber`/`yellow` for warnings, `blue`/`indigo` for
information and links.

### Choosing a step

Every family shares the same semantic steps; select by role, not by how the
color looks in light mode:

| Step | Intended role |
| --- | --- |
| `100`, `150` | application and subtle backgrounds |
| `200`, `300`, `400` | normal, hovered, and selected UI backgrounds |
| `500`, `600`, `700` | subtle, normal, and hovered borders |
| `800`, `850` | solid and hovered solid backgrounds |
| `900`, `950` | low- and high-contrast text |

Interaction states step through adjacent values of the same role band —
background `200 -> 300` on hover `-> 400` when selected; border
`500 -> 600 -> 700`; solid `800 -> 850`:

```html
<div class="bg-color:gray-100 text-color:gray-950">
  <article class="bg-color:gray-150 border-width:1 border-color:gray-500 rd:4x">
    <h3 class="text-color:gray-950">Title</h3>
    <p class="text-color:gray-900">Secondary text</p>
    <button class="bg-color:iris-800 bg-color:iris-850@hover text-color:white rd:2x">
      Confirm
    </button>
    <button class="bg-color:gray-200 bg-color:gray-300@hover border-color:gray-600 rd:2x">
      Cancel
    </button>
  </article>
</div>
```

Solid `800`/`850` backgrounds pair with `white` text in most families; the
bright families `sky`, `mint`, `lime`, `yellow`, and `amber` need a dark
foreground instead.

### Dark mode

Palette variables flip automatically — `100` stays the darkest background
and `950` the highest-contrast text in both modes — so role-driven classes
are already dark-ready. Do not hand-write `@dark` overrides that swap
palette steps (`bg-color:gray-100 bg-color:gray-900@dark` inverts the design
instead of preserving it).

Literal colors never flip: `white`, `black`, CSS named colors, hex, and
color functions emit exactly what was written in both modes. Use palette
steps for any surface that must adapt; reserve literals for values that must
stay fixed, such as `white` text on a solid accent.

### Semantic roles and custom palettes

Standard defines the role variables `--color-background`, `--color-foreground`,
`--color-border`, and `--color-emphasis` (neutral-backed). Consume them
through the variable form:

```txt
bg-color:$color-background
text-color:$color-foreground
```

Register a custom family in the CSS entry before using it; registered steps
resolve to theme variables, and `@custom dark` overrides them per mode:

```css
@custom { --color-brand-500: #0f766e; }
@custom dark { --color-brand-500: #2dd4bf; }
```

```txt
bg-color:brand-500      -> background-color: var(--color-brand-500)
bg-color:brand-500/50   -> 50% opacity via color-mix
```

Color prefixes accept colors only: a registered palette family-step, a CSS
named or system color, `current`, a hex value, a color function, an arbitrary
`[…]` value, a variable, or a CSS-wide keyword. Everything else emits nothing
— an unregistered family (`bg-color:brand-500` before `@custom`), a missing
step of a registered family (`brand-700` when only `500` and `600` exist), a
bare semantic role name (`bg-color:background`, which needs the
`$color-<role>` variable form), and a non-color value such as `bg-color:10px`.

Variable fallbacks are raw CSS, not palette references: `bg-color:$brand|red-500`
emits `var(--brand, red-500)`, which is invalid. Write a real CSS color such
as `bg-color:$brand|#0f766e`.

## Bare utilities

Bare names are reserved for shortcuts. The following existing Standard rules
are pending migration and remain supported until replacements ship:

```txt
mask-g-linear mask-g-radial mask-g-conic
divide-x divide-y
space-x-reverse space-y-reverse space-a-reverse space-c-reverse
```

These rules do not meet the shortcut-only naming policy. Standard registers no
shortcuts; applications define reusable compositions with `@shortcut` as described in
[syntax](syntax.md#shortcuts), or explicitly select the optional structural
catalogue described in [presets](presets.md#structural-shortcuts). Do not infer
another bare token from a CSS keyword. One dynamic family also awaits migration:
`theme-<name>` matches only variants declared via `@custom theme`
([setup](setup.md)); undeclared names emit nothing.

| Token | Behavior |
| --- | --- |
| `mask-g-linear`, `mask-g-radial`, `mask-g-conic` | activate composable mask-gradient layers; use the matching `mask-g-*:` components to configure each layer |
| `divide-x`, `divide-y` | add a solid, current-color, `1px` right or bottom divider to every non-last child |
| `space-x-reverse`, `space-y-reverse`, `space-a-reverse`, `space-c-reverse` | reverse the edge used by the matching sibling `space-*:<size>` utility; they do not create a gap alone |

Subject conditions on `space-*` and `divide-*` apply to the container, not
its children: `space-x:2@hover` spaces children while the container is hovered.

## Preflight

Low-specificity reset: border-box, zero spacing, zero-width solid borders.
Headings inherit size/weight; links inherit color/decoration; lists lose markers;
media is block; images/videos fit. Root/mono/control type, tables and rules are
normalized. Small: 80%; sub/sup: 75%, zero line-height; titled abbr:
dotted underline; progress: baseline; dialog/popover: auto margins. File buttons
inherit type/color; fieldsets shrink (size children separately).
Grouped options in multiple/size selects indent 20px inline-start.
Native appearance, focus, disabled/disclosure behavior remain. Audio without
controls and `hidden` stay hidden; `until-found` (case-insensitive) keeps discovery.
Utilities override the reset.

Use Official's `prose` family. Marker-free lists need `role="list"` for Safari/VoiceOver.
Brand/motion stay local; `reset-*` belongs to Official.

`presetStandard()` options:

- `preflight: true` (default): reset + all theme variables;
- `preflight: "on-demand"`: reset + used variables, including sans/mono;
- `preflight: false`: neither.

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

Common utilities whose Tailwind spelling does not survive translation:

| Tailwind habit | TeaCSS form |
| --- | --- |
| `flex`, `grid`, `block`, `inline-block`, `hidden` | `d:flex`, `d:grid`, `d:block`, `d:inline-block`, `d:none` |
| `items-center`, `justify-between` | `align-items:center`, `justify-content:space-between` (full CSS values) |
| `text-sm`, `text-base`, `text-lg` | `font-size:2x`, `font-size:3x`, `font-size:4x` |
| `font-semibold`, `font-bold` | `font-weight:600`, `font-weight:700` (no `semibold` name) |
| `text-center` | `text-align:center` |
| `italic`, `underline` | `font-style:italic`, `decoration-line:underline` |
| `leading-6` | `line-height:1.5rem` (see false friends below) |
| `tracking-tight`, `tracking-wide` | `letter-spacing:tight`, `letter-spacing:wide` |
| `rounded-lg`, `rounded-full` | `rd:4x` (8px); `rd:100%` for a circle or `rd:9999px` for a pill (there is no `full` value) |
| `border`, `border-gray-200` | `border-width:1`, `border-color:gray-200` (preflight supplies the solid style) |
| `border-none`, `outline-none` | `border-width:0`, `outline-style:none` (`border:none` and `outline:none` do not match) |
| `shadow-md`, `shadow-none` | `shadow:1x…6x` by size, `shadow:none` (no `sm`/`md`/`lg` names) |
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
| `scale-105` | `scale:105` (see false friends below) |
| `bg-gradient-to-r from-red-500 to-blue-500` | `bg-g:linear g-to:right g-1-color:red-500 g-9-color:blue-500` |

In the gradient engine `g-to:` is the linear direction (`g-to:right`) and
`g-from:` is the conic start angle (`g-from:45deg`). Neither ever takes a
color; stop colors always use numbered components such as `g-1-color:red-500`.

### False friends

These tokens match and generate CSS whose meaning differs from the habit that
produced them:

- `scale:1.05` means `1.05%`, not a 1.05 factor. Scale values are
  percentages: write `scale:105`.
- `line-height:6` is the unitless CSS multiplier `6`, not a spacing step.
  Write `line-height:1.5`, `line-height:4x`, or a length such as
  `line-height:1.5rem`.
- `@sm` means `768px` and wider, not small screens, and TeaCSS breakpoint
  widths differ from Tailwind's throughout.
- Color steps are the closed set `100 150 200 300 400 500 600 700 800 850
  900 950`; `gray-50`, `red-250`, and other Tailwind steps do not match.
- An unregistered palette family and a bare semantic role name emit nothing
  ([semantic roles and custom palettes](#semantic-roles-and-custom-palettes)).
- The opacity suffix takes a plain percentage number: `red-500/50` works,
  `red-500/[0.35]` does not match.
- `full` is not a TeaCSS value; `w:full`, `rd:full`, and `transition:full`
  match nothing. Write `w:100%`, `rd:100%`, or
  `transition-property:all transition-timing:ease transition-duration:150`.
- A fraction is always a containing-block percentage, never a spacing
  multiplier — `m:1/2` and `w:1/2` are both `50%`. Length-only properties
  such as `scroll-m:` reject fractions.
