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

The table describes the currently implemented direction suffixes. Check the
property reference before using a suffix; not every family supports every axis
or edge.

| Suffix | Fixed axis or edge |
| --- | --- |
| `x`, `y` | physical horizontal, vertical |
| `a`, `c` | logical inline, block |
| `s` | `inline-start` |
| `e` | `inline-end` |
| `u` | `block-start` |
| `n` | `block-end` |
| `t`, `r`, `b`, `l` | physical top, right, bottom, left |

**The four logical edge mappings are fixed pairs across property families.**
`s/e` always select the inline axis; `u/n` always select the block axis.
They do not mean generic start/end on a surrounding or inferred axis. Do not
reinterpret `u/n` as physical top/bottom or replace these suffixes with
`is/ie/bs/be`. Direction and writing mode change the physical edge a logical
property maps to, not the suffix's meaning.

```txt
p-s:4 p-e:2 p-u:3 p-n:1
m-s:auto i-e:0 scroll-m-u:4 border-n-width:1
```

The four padding tokens target `padding-inline-start`, `padding-inline-end`,
`padding-block-start`, and `padding-block-end`, respectively. Use logical
properties for text-flow layout and physical properties for fixed geometry.
For axes, current examples include `p-x:4 p-a:4`; an unimplemented naming
proposal is not an accepted utility.

Compact physical aliases such as `pt:` and `mt:` are not Standard utilities.
Logical corners use `ss`, `se`, `es`, and `ee` where the focused property
supports them; corner pairs are distinct from the fixed single-edge suffixes.

## Colors

Primary creates emphasis. Neutral builds the interface. Semantic colors communicate state.

### Semantic roles and custom palettes

Use these seven roles directly in component classes:

| Role | Purpose | Default palette |
| --- | --- | --- |
| `primary` | Main actions and emphasis | `gray` |
| `neutral` | Surfaces, borders, and ordinary text | `sage` |
| `focused` | Keyboard/operation focus | resolved `neutral` |
| `success` | Successful state | `jade` |
| `warning` | Warning state | `amber` |
| `failure` | Error or destructive state | `red` |
| `general` | Informational state (instead of `info`) | `blue` |

Every role has the same 12 steps. Write `<role>-<step>`; a `/50` suffix means
50% opacity (no brackets):

```txt
bg-color:primary-200
text-color:neutral-950
border-color:neutral-600/50
```

**Component convention:** no additional background, hover, or foreground aliases;
no component color tokens, fixed literal colors, or physical palette names.
Neither Standard nor Official supplies those aliases. Keep palette selection in
the CSS entry and switch root attributes as shown in
[setup](setup.md#role-palettes-and-mode-regions).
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

Use the number for purpose and a suffix for state:

```txt
bg-color:neutral-100 text-color:neutral-950
bg-color:primary-200 bg-color:primary-300@hover bg-color:primary-400@active text-color:primary-950
```

Prefer `200` backgrounds with `950` text for reusable controls. Check contrast
for each enabled palette and mode, especially solid `800`/`850` fills; fixed white
is not a universal foreground. Inverted `900`/`100` pairs also need checking.

### Dark mode

Keep the same step numbers: `100` remains a page surface and `950` body text.
Palette values change with the mode. Do not invert numbers or add separate dark
color classes merely to switch modes.

### Choosing a family

Choose physical palettes in configuration, not in component classes:

```txt
neutrals  gray mauve slate sage olive sand
accents   tomato red ruby crimson pink plum purple violet iris indigo blue
          cyan teal jade green grass brown bronze gold sky mint lime yellow
          amber orange
```

Gray is pure; the other neutral families lean purple, blue, green, lime and
yellow respectively. `primary` can also use gray, as its default does.

### Customization and accepted values

The engine supports physical colors, custom palettes, literal CSS and variables;
this capability does not change the component convention above. In central
configuration, register palette steps with `@custom` and mode overrides with
`@custom dark`. For example, a partial custom palette can define:

```css
@custom { --color-brand-500: #0f766e; }
@custom dark { --color-brand-500: #2dd4bf; }
```

It makes `bg-color:brand-500` emit `var(--color-brand-500)`. To select `brand`
through a role directive, define **all 12 base steps** and list it in that directive.
Partial palettes are not selectable. Component classes continue to use the role.

Unregistered families, missing steps, bare roles (`bg-color:primary`), absent
aliases (`bg-color:background`), and non-colors (`bg-color:10px`) emit nothing.
Explicit `$name` variables work when supplied by application CSS. Variable
fallbacks are literal CSS: `$brand|#0f766e` is valid; `$brand|red-500` emits the
invalid `var(--brand, red-500)`. Literal colors do not switch with the theme.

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

Import Standard constants directly from `@teacss/preset-standard/constants` in
application code. The `teacss` root also exports them for development tools:

```ts
import { breakpointKeywords, primaryColors } from "@teacss/preset-standard/constants";
```

There is no `teacss/constants` entry.
