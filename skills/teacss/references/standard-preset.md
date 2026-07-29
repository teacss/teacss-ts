# Standard Preset

Use this reference when selecting standard preset utilities or translating
Tailwind classes.

## Vocabulary Principle

TeaCSS prefers explicit one-prefix-to-one-property mappings. If brevity makes
the emitted CSS harder to predict, choose the clearer spelling.

Examples:

```txt
bg-color:red-500       background-color
text-color:slate-950   color
font-weight:bold       font-weight
grid-columns:3         grid-template-columns
position-area:top      position-area
```

Do not assume shorthand aliases when the emitted CSS would require
context-dependent guessing.

Property value data is available from
`@teacss/preset-standard/constants`. Its `*Values` exports contain only common
values for each property; `globalKeywords` is exported separately. The preset
rule layer adds CSS-wide keywords centrally when generating utilities. Use
`multiplierKeywords` for the `1x` through `9x` scale; the old misspelled
`multiplerKeywords` name is a deprecated compatibility alias.

TeaCSS does not retain withdrawn draft property names as compatibility
utilities. Use `scroll-initial-target:*`, not `scroll-start-target:*`; the
removed Grid 3 proposal names `item-direction:*`, `item-track:*`,
`item-wrap:*`, `item-cross:*`, and `item-pack:*` generate no CSS.

## Layout Shortcuts

Official preset-owned shortcuts use bare class names without `:`. Use these
fixed shortcuts for the four implemented flexbox arrangements:

| Shortcut | Expansion |
| --- | --- |
| `hstack` | `d:flex flex-direction:row align-items:center` |
| `vstack` | `d:flex flex-direction:column` |
| `center` | `d:flex align-items:center justify-content:center` |
| `inline-center` | `d:inline-flex align-items:center justify-content:center` |

They emit in the built-in `shortcuts` layer. Add spacing, sizing, wrapping,
responsive conditions, or explicit alignment with ordinary utilities, which
emit later and can override the shortcut defaults:

```txt
hstack gap:3x
vstack max-w:[40rem]
center min-h:[12rem]
inline-center min-h:[2rem]
hstack flex-direction:column@sm
```

The four layout shortcuts are one mutually exclusive merge family when their
conditions and importance are equal. Do not invent additional layout shortcut
names, gap or size variants, wrapping variants, breakpoint variants, or
alignment variants.

## Text Shortcut

Use the bare `truncate` Shortcut for fixed single-line truncation:

```txt
truncate -> overflow:hidden text-overflow:ellipsis white-space:nowrap
```

It emits in the built-in `shortcuts` layer. Later ordinary utilities can
override any of the three defaults. The existing `text-overflow:truncate`
utilities-layer composite utility remains supported. Do not invent
`text-truncate`, `truncate:*`, or multi-line variants.

## Skeleton Shortcut

Use the bare `skeleton` Shortcut for a visual loading placeholder. Its exact
TeaCSS expansion is:

```txt
radius:1x
border-style:none!
bg-image:none!
bg-clip:border-box!
shadow:none!
box-decoration-break:clone!
text-color:transparent!
outline-style:none!
user-select:none!
pointer-events:none!
cursor:default!
animation:skeleton!

vis:hidden!@::after
vis:hidden!@::before
vis:hidden!@>*

d:block@empty
h:3x@empty

radius-l:inherit@[:where(:first-child)]
radius-r:inherit@[:where(:nth-last-child(2))]

line-height:1@[:where([data-inline-skeleton])]
font-family:sans@[:where([data-inline-skeleton])]
```

```html
<div aria-busy="true">
  <span class="skeleton" aria-hidden="true"></span>
</div>

<span class="skeleton" data-inline-skeleton aria-hidden="true">Loading</span>
```

An empty skeleton becomes a block with a `3x` height. Direct children and both
pseudo-elements are hidden. `data-inline-skeleton` applies line height `1` and
the standard sans family when inline text supplies the placeholder shape. The
first-child and second-to-last-child conditions inherit the corresponding edge
radii.

The visual reset and `animation:skeleton!` declarations are important. Add
loading and accessibility semantics in the component; CSS does not synthesize
`aria-busy`, `aria-hidden`, `inert`, or replacement content. Do not invent
`skeleton:*` variants, aliases, size variants, or color variants.

Use `shadow:` for outer shadows. Theme steps such as `shadow:3x`, complete
values such as `shadow:[0_6px_18px_#0003]`, variables such as `shadow:$value`,
and CSS-wide keywords emit the composed standard `box-shadow` declaration.
`shadow-color:` recolors the generated or themed outer-shadow layer. The
standard `box-shadow:` spelling and its CSS Borders 4 longhands are reserved as
Planned and are not current utilities.

Use the explicit `inset-shadow` spelling for inset shadow layers and inside
shadow outlines: `inset-shadow:`, `inset-shadow-color:`,
`inset-shadow-outline-width:`, and `inset-shadow-outline-color:`. Their internal
composition variables use the same spelling, including `--T-inset-shadow`,
`--T-inset-shadow-color`, `--T-inset-shadow-outline-shadow`, and
`--T-inset-shadow-outline-color`. Custom inset-shadow theme steps use
`theme.insetShadow` and the `--inset-shadow-*` namespace. `i-shadow*` and
`inset-ring*` are not supported spellings.

A shadow theme-step opacity modifier such as `shadow:2x/20` keeps the selected
step's default color and applies TeaCSS's 20% opacity mix to it. The same
behavior applies to `inset-shadow:` and `text-shadow:` theme steps.

## Preflight Reset

The standard preset emits a low-specificity foundational reset through its
default preflight: every element and its `::before` and `::after`
pseudo-elements use `border-box`, `::backdrop` uses `border-box`, and every
element starts with zero margin, zero padding, and a zero-width solid border.
The document root and shadow host also receive a `1.5` line height, text-size and
tab normalization, the configurable `--font-family-sans` stack, normal font
feature and variation settings, and a transparent tap highlight. Programmatic
`preflight: "on-demand"` keeps the reset and only emits variables referenced by
generated utilities or the reset itself; `preflight: false` disables both reset
and theme preflights. Element-local `reset:*` profiles are explicit opt-in
deltas layered on that baseline rather than automatic preflight styles. They
still generate when preflights are disabled, but then contain only the
element-specific declarations.

The box-shadow-based outline component uses only the explicit
`shadow-outline-width:` and `inset-shadow-outline-width:` forms. Bare
`shadow-outline` and bare `inset-shadow-outline` are not utilities. Colors remain
separate through `shadow-outline-color:` and `inset-shadow-outline-color:`, while
an outside gap uses `shadow-outline-offset:` and
`shadow-outline-offset-color:`. `ring-*`, `i-ring-*`, `boxrim-*`, and
`i-boxrim-*` are not supported utility spellings.

## Major Utility Families

| Family | Examples |
| --- | --- |
| variable | `$gap:1rem`, `$brand:#0f766e`, `$x:$y|1rem` |
| reset | `reset:h1` through `reset:h6`, `reset:a`, `reset:button`, `reset:select`, `reset:input-text`, `reset:textarea`, `reset:li`, `reset:ol`, `reset:ul`, `reset:menu` |
| spacing | `p:4`, `p-x:4`, `p-a:4`, `p-s:1x`, `m:auto`, `m:-4`, `m-a:auto`, `space-x:4`, `space-a:4`, `i-x:4`, `i-a:4`, `i-s:1x`, `i-t:4` |
| sizing | `w:4`, `w:1/2`, `w:contain`, `h:screen`, `max-w:none`, `inline-size:full`, `min-block-size:auto` |
| layouts | `d:flex`, `d:none`, `box-sizing:border-box`, `float:left`, `z-index:10`, `anchor-name:--menu`, `position-anchor:--menu`, `position-vis:anchor-visible`, `position-try:flip-block` |
| flexbox/grids/gutters | `flex-direction:row`, `flex:1`, `flex-basis:1/2`, `gap:4`, `gap-column:2`, `gap-row:4`, `rule-inset-junction:2`, `rule-row-inset-junction:[10%]`, `grid-columns:3`, `grid-area:[a]` |
| alignments | `justify-content:center`, `align-items:$alignment`, `place-content:[center_space-between]`, `place-self:end` |
| fonts/typography/decorations/contents | `font-size:2x`, `line-height:2x`, `font-weight:bold`, `text-color:red-800`, `block-step:[24px_padding-box_start_nearest]`, `block-step-size:6`, `decoration-line:underline`, `decoration-line:line-through`, `decoration-skip-ink:auto`, `underline-position:under`, `text-emphasis:filled`, `text-emphasis:[filled_red]`, `text-emphasis-skip:spaces`, `text-stroke:[2px_red]`, `text-stroke-width:2`, `text-stroke-color:red-500`, `content:[attr(data-label)]` |
| gradients | `bg-g:linear`, `border-g:conic`, `mask-g:radial`, `mask-g-radial`, `g-to:right`, `g-angle:45deg`, `g-pivot:center`, `g-in:oklab`, `g-1-color:teal-500`, `mask-g-linear-to:right`, `mask-g-radial-shape:circle`, `mask-g-conic-from:45deg` |
| backgrounds/borders | `bg-color:red-500`, `bg-image:[url(/x.png)]`, `radius:2x`, `radius-ss:2x`, `corner-t:[12px_bevel]`, `corner-se:[12px_bevel]`, `border-s-width:2`, `border-color:red-500` |
| shadows/graphics/svgs/filters/transforms | `shadow:3x`, `inset-shadow:2x`, `inset-shadow-outline-width:2`, `will-change:transform`, `fill-color:red-500`, `blur:2x`, `scale:110` |
| transitions/motions/animations | `transition:colors`, `transition-duration:200`, `view-transition-name:card`, `animation:spin` |
| scrolling/scrollbars/tables/adjustments/navigations | `scroll:smooth`, `overscroll:auto`, `scroll-m-s:4`, `scroll-p-s:4`, `scrollbar-width:thin`, `border-collapse:collapse`, `cursor:pointer`, `sr:only` |

`reset:<profile>` applies its declarations to the element carrying that class;
it does not create a tag or descendant selector. The reset profiles form one
opaque merge family, so one `reset:*` replaces another without claiming
conflicts against ordinary utilities. CSS-wide reset keywords and variables are
not reset profiles, and `all:*` is not a supported token prefix.

Profiles do not repeat the preflight's shared `box-sizing:border-box`, zero
margin and padding, zero-width solid border, or inherited transparent tap
highlight. Each profile contains only the declarations needed by its element
family:

- `reset:h1` through `reset:h6` remove heading typography defaults; the
  preflight clears their margins.
- `reset:a` inherits color and removes text decoration.
- `reset:button`, `reset:select`, `reset:input-text`, and `reset:textarea`
  neutralize native appearance, border radius, backgrounds, and control
  typography. The preflight supplies their shared spacing and zero-width solid
  border. They emit no focus, placeholder, or state selector rules, and do not
  reset `outline`. Use `reset:input-text` only for text-like inputs and
  `reset:button` for button-like input types. Generic `reset:input` is
  unsupported so callers do not apply one broad profile across specialized
  controls.
- `reset:li` uses `display:block` and `text-align:unset`; `reset:ol`,
  `reset:ul`, and `reset:menu` remove list markers.

With `preflight: false`, provide an equivalent shared baseline when a complete
reset is required; the named profiles still emit only their element-specific
deltas.

These profiles are a TeaCSS-specific subset inspired by the
[Radix Themes 3.3.0 Reset](https://github.com/radix-ui/themes/blob/3.3.0/packages/radix-ui-themes/src/components/reset.css),
implemented as explicit named rules instead of a generic `all` reset. The
document-root and shadow-host baseline is automatic when preflights are enabled
and has no reset profile.

`flex:<non-negative-number>` is a normalized numeric shorthand: for example,
`flex:2` emits `flex:2 1 0%`. Use `flex:[2_2_0%]` for a complete explicit
shorthand or `flex:$value` when a CSS variable stores the complete shorthand.
Use `flex-grow:`, `flex-shrink:`, and `flex-basis:` when the components need to
cascade independently.

Border, outline, gap-rule, and block-step shorthands require explicit values.
Use longhands or complete forms such as `border:[1px_solid_red]`,
`outline:$focusRing`, `rule:[1px_solid_currentColor]`, and
`block-step:[24px_padding-box_start_nearest]`. Bare shorthand defaults are not
standard-preset utilities.

Named `transition:` values such as `transition:colors` remain TeaCSS presets.
Use `transition:[opacity_200ms_ease]` or `transition:$value` when the value is a
complete CSS `transition` shorthand; CSS-wide keywords are accepted there too.

`animation:<theme-name>` emits the complete named animation and its matching
top-level `@keyframes`. `animation-name:<name>` only emits the
`animation-name` declaration and references keyframes that are already defined;
it never generates a keyframes resource. TeaCSS does not provide a
`keyframes:*` utility. Define external keyframes as raw `@keyframes` at the
stylesheet top level, or use a named `animation:<theme-name>` utility when
TeaCSS should emit matching theme keyframes.

`fill-color:` and `stroke-color:` are color-only utilities that emit the SVG
`fill` and `stroke` properties, respectively. Each accepts one color, not
non-color paint values such as `none`, `url()`, `context-fill`, or
`context-stroke`. Use `fill-color:transparent` when a transparent fill is the
intended result.

There is no bare `text-stroke` utility. Use `text-stroke:[2px_red]` for a
complete explicit shorthand, `text-stroke:$value` for a complete value stored
in a CSS variable, and `text-stroke-width:` or `text-stroke-color:` when one
component must cascade independently.

There is no bare `text-emphasis` utility. A direct style such as
`text-emphasis:filled` emits
`text-emphasis: filled var(--color-emphasis, #D9D9D9)`. The default
`--color-emphasis` semantic role points to `--color-gray-500`; override
`theme.semanticColors.emphasis` to change it, or set it to `currentColor` to
retain inherited text color. Use
`text-emphasis:[filled_red]` for a complete explicit shorthand,
`text-emphasis:$value` for a complete value stored in a CSS variable, and the
`text-emphasis-*:` longhands when one component must cascade independently.

There is no bare `block-step` utility. Use
`block-step:[24px_padding-box_start_nearest]` for a complete explicit shorthand,
`block-step:$value` for a complete value stored in a CSS variable, and
`block-step-size:`, `block-step-insert:`, `block-step-align:`, or
`block-step-round:` when one component must cascade independently.

```txt
block-step:[24px_padding-box_start_nearest]  -> block-step: 24px padding-box start nearest
block-step:$value                            -> block-step: var(--value)
```

For text stroke and block step, direct component values such as
`text-stroke:2px` or `block-step:6` remain intentionally unsupported. Put the
complete CSS grammar in `[…]` or `$value`, or use the matching longhand.

## Generated Gradients

Use `bg-g:*`, `border-g:*`, or `mask-g:*` to select one generated gradient for that surface. Use the additive `mask-g-linear`, `mask-g-radial`, and `mask-g-conic` activators to enable one or more families in the fixed mask stack. Gradient state has shared, surface, and mask-family scopes:

```txt
g-*          shared by background, border, and mask
bg-g-*       background override
border-g-*   border override
mask-g-*     mask override
mask-g-<family>-*  mask family override
```

The colon immediately after `g` selects one type (`bg-g:linear`, `mask-g:linear`); selectors for the same surface are last-token-wins. Mask family activators are bare keys (`mask-g-linear`), matching their `mask-g-linear-*`, `mask-g-radial-*`, and `mask-g-conic-*` family scopes, and different bare families coexist. The colon and bare mask forms are distinct behaviors, not aliases. A value-bearing dash form such as `mask-g-angle:45deg` or `mask-g-5:none` starts a mask-surface override. Background and border accept linear, radial, conic, and their repeating variants. Mask accepts only linear, radial, and conic.

Examples:

```txt
bg-g:linear g-to:right g-1-color:teal-500 g-9-color:pink-500
bg-g:linear g-angle:45deg g-in:oklab bg-g-angle:90deg
border-g:conic border-g-from:90deg border-g-pivot:center border-g-5-angle:180deg
border-g:conic border-g-in:oklch-longer
bg-g:linear g-to:$to|[to_right]
bg-g:linear g-angle:$angle|45deg
border-g:conic g-from:$from|[from_45deg] g-pivot:$pivot|[at_center]
bg-g:radial g-shape:$shape|[circle_closest-side]
border-g:linear g-in:$in|[in_oklab]
mask-g:linear g-to:right g-1-color:black g-9-color:transparent
mask-g-linear g-to:right g-1-color:black g-9-color:transparent
mask-g-radial g-shape:circle g-at:center mask-g-at:top-right
mask-g-conic g-from:90deg g-pivot:center mask-g-pivot:top-right g-1-angle:0deg g-9-angle:360deg
mask-g-linear g-1-color:black mask-g-5-position:50% mask-g-5:none g-9-color:transparent
```

`g-to:` accepts only a linear side/corner direction and emits a complete `to ...` fragment. `g-angle:` accepts only a linear angle; both components own the same linear-direction state and later tokens win. `g-at:` sets only the radial center, while `g-pivot:` sets only the conic center; they own separate states and can coexist. Component variables contain complete CSS grammar fragments such as `to right`, `45deg`, `from 45deg`, `at center`, `circle closest-side`, or `in oklab`. Use bracket syntax for a multiword fallback, as shown above; incomplete explicit fallbacks do not match. `g-shape:` contains only the radial shape/size fragment — never `at`, position, or `in`. Literal `g-in:` values select the interpolation color space and may include a hue method, such as `g-in:oklch-longer`.

The surface-prefixed form overrides the matching shared component only for that surface. Indexed stop fields use `*-color:*`, `*-position:<length-percentage>`, `*-angle:<angle-percentage>`, and `*:none`. `position` serves linear/radial gradients; `angle` serves conic gradients. Percentage and CSS-variable positions stay in the explicitly named field. Generated gradients accept indexes 1 through 9. Indexes 1 and 9 are active by default at 0% and 100%; indexes 2 through 8 activate when a field is authored. Index 5 is the 50% middle anchor, while the other intermediate indexes keep their tens-percentage defaults. Default stop colors are transparent on every surface, so a visible mask should explicitly author opaque and transparent colors.

Bare generated masks use a fixed linear → radial → conic layer stack. `mask-g-linear`, `mask-g-radial`, and `mask-g-conic` activate only their matching family layer; different families coexist and intersect through `mask-composite:intersect`. Colon selectors `mask-g:linear`, `mask-g:radial`, and `mask-g:conic` instead generate one layer and are last-token-wins. Family components and stops use `mask-g-linear-*`, `mask-g-radial-*`, and `mask-g-conic-*`, with fallback through mask-surface, shared, then default state. Repeating mask gradients are not supported. Background and border generated gradients remain single-layer and last-token-wins.

The old `g-to:<angle>`, `g-space:*`, `*-offset:*`, `mask-gradient:*`, and slash-scoped spellings such as `g-to/bg:*` and `g-5/border:0` are not supported.

## Mask Gradient Layers and Edges

Use family-local generated tokens when more than one mask gradient family is active:

```txt
mask-g-linear mask-g-linear-to:right mask-g-linear-1-color:black mask-g-linear-9-color:transparent
mask-g-radial mask-g-radial-shape:circle mask-g-radial-at:center mask-g-radial-1-color:black mask-g-radial-9-color:transparent
mask-g-conic mask-g-conic-from:45deg mask-g-conic-pivot:center mask-g-conic-1-color:black mask-g-conic-9-color:transparent
```

Linear and radial stops use `color` / `position`; conic stops use `color` / `angle`. All indexes 1 through 9 are available, and `mask-g-<family>-N:none` disables one family-local stop. For a custom complete mask image, use `mask-image:[…]` with the CSS gradient function included.

Directional edge masks are a separate binary stop family:

```txt
mask-t-1-color:black mask-t-1-position:20% mask-t-9-color:transparent mask-t-9-position:80%
mask-x-1-color:transparent mask-x-9-color:black
```

Edge indexes are only `1` and `9`. Directions are the physical single edges `t/r/b/l` and the physical pairs `x/y`; there are no logical-edge aliases or middle stops.

## Colors

- `theme.colors` defines palette colors as `name-step`, with steps
  `100`, `150`, `200`, `300`, `400`, `500`, `600`, `700`, `800`, `850`,
  `900`, `950`.
- `theme.semanticColors` defines role variables such as `--color-background`,
  `--color-foreground`, `--color-border`, and `--color-emphasis`.
- `@custom --color-brand-500` registers a palette value; `@custom
  --color-border` registers a semantic color role. Avoid semantic roles ending
  in numeric palette steps.
- Raw CSS colors pass through when accepted by the rule:
  `text-color:red`, `text-color:transparent`, `text-color:#fff`.
- `current` maps to `currentColor`.
- `/NN` applies integer opacity from `0` through `100` via color mixing; invalid or out-of-range modifiers emit no CSS.

```txt
bg-color:red-500
text-color:slate-950
border-color:blue-600/50
text-color:$ink|black
```

## Spacing And Sizing

Spacing and many size rules consume the spacing scale:

```txt
p:4 p-x:4 p-y:2 p-a:4 p-c:2 p-t:1 p-b:1 p-s:2 p-n:2
m:4 m-x:auto m-a:auto m-t:-2 m-s:4
space-x:4 space-y:2 space-a:4 space-c:2 space-x-reverse
i:4 i-x:4 i-y:2 i-a:4 i-c:2 i-s:1x i-t:4
w:4 w:1/2 w:full h:screen inline-size:full block-size:screen
```

Padding is nonnegative: `p:*`, its axis forms, and its edge forms reject
`auto`, negative literals, and negative fractions. Margin and inset retain
their own grammars, including supported `auto` and negative forms. Typed CSS
math functions in arbitrary values remain available; CSS applies a property's
nonnegative range restriction after evaluating the math expression. Retiring
the built-in `:a` alias does not reserve the theme key: a custom
`--spacing-a` remains usable as `p:a`, `m:a`, or `i:a` where valid.

Preferred and minimum sizes accept `auto`; maximum sizes accept `none` instead.
All size families reject definite negative literals and fractions. The
intrinsic keyword `contain` passes through as CSS `contain`, and
`flex-basis:1/2` emits `flex-basis: 50%` rather than multiplying the spacing
scale. `w:screen` / `h:screen` resolve to `100vw` / `100vh`, while logical
`inline-size:screen` / `block-size:screen` resolve to `100vi` / `100vb`.

`flex:*`, `flex-grow:*`, and `flex-shrink:*` accept nonnegative numeric forms;
definite negative numeric components are rejected. `order:*` and `z-index:*`
accept integers (including signed integers), not decimal literals. CSS-wide
keywords, CSS variables, and appropriately typed arbitrary math remain
available where the underlying property grammar permits them.

Anchor positioning uses current singular visibility keywords:
`position-vis:anchor-valid`, `position-vis:anchor-visible`, and
`position-vis:[anchor-valid_no-overflow]`. A `position-try` order such as
`most-height` is not a complete shorthand by itself; pair it with a fallback in
an arbitrary value, for example `position-try:[most-height_flip-block]`.
Direct `anchor-name:*` names and named `position-anchor:*` values must be CSS
dashed identifiers such as `--menu`. `position-anchor:*` also accepts
`normal`, `none`, `auto`, and `match-parent`. The old plural
`position-vis:anchors-valid` and `position-vis:anchors-visible` spellings, including
plural components inside bracket combinations, are not compatibility aliases.

Named spacing keys such as `1x` through `9x` and container keys such as `1c`
through `9c` are common preset vocabulary, but support is rule-specific. When in
doubt, prefer the explicit examples documented for that utility family.

`x` / `y` mean physical x / y pairs across this surface. `p-x:` / `m-x:`
write left + right, while `p-y:` / `m-y:` write top + bottom. In paired
spacing and inset families, `a` / `c` mean logical inline / block axes: use
`p-a:` / `p-c:`, `m-a:` / `m-c:`, and `i-a:` / `i-c:`. Logical sizing keeps
the complete CSS property names: `inline-size:` and `block-size:`.
Logical edges use `s` /
`e` / `u` / `n` for inline-start / inline-end / block-start / block-end:
`p-s:`, `p-e:`, `p-u:`, `p-n:`, `m-s:`, `m-e:`,
`m-u:`, `m-n:`. Physical sides use family + hyphen + edge, with `t` / `r` /
`b` / `l` for top / right / bottom / left: `p-t:`, `p-r:`, `m-b:`, `m-l:`.
Compact physical edge aliases such as `pt:` or `mt:` are not part of the
standard preset.

`space-x:` and `space-y:` are physical child-spacing shorthands for x and y
pairs. `space-a:` and `space-c:` are the logical child-spacing shorthands for
inline and block axes. Use `space-*-reverse` for reversed child flow on the
same axis.

Inside the inset spacing family, logical tokens use compact `i` syntax with the same axis contract:
`i-a:`, `i-c:`, `i-s:`, `i-e:`, `i-u:`, and
`i-n:`. Physical positioned pairs use `i-x:` / `i-y:`, and physical edges use `i-t:`, `i-r:`,
`i-b:`, and `i-l:`. Direct CSS property tokens `top:`, `right:`,
`bottom:`, and `left:` are not supported.

The same direction contract is used by helper-backed directional families such
as border lines, dividers, overflow clip margin, scroll margin, and scroll padding:
`border-a-width:`, `border-c-style:`, `border-s-width:`, `border-e-style:`,
`border-u-color:`, `overflow-m-a:`, `overflow-m-c:`, `overflow-m-s:`,
`overflow-m-n:`, `scroll-m-a:`, `scroll-m-c:`, `scroll-m-s:`, `scroll-m-e:`,
`scroll-p-a:`, `scroll-p-c:`, `scroll-p-s:`, and `scroll-p-n:`. Older helper-level logical abbreviations such
as `border-is:`, `overflow-mie:`, `overflow-ms:`, `scroll-mis:`, and `scroll-pbe:` are not
standard preset aliases.

Divider axes are physical: `divide-x` / `divide-x-width:*` write right-side
separators, and `divide-y` / `divide-y-width:*` write bottom-side separators.
Direct length tokens recognize the standard preset's shared modern unit set,
including `q`, root-font-relative units, logical and dynamic viewport units,
and container-query units; individual properties still enforce their own sign
and percentage rules.
Scroll margin accepts lengths, including negative lengths, but not `auto` or
percentages. `scroll-m:[…]` accepts one to four lengths; the logical `-a` / `-c`
forms accept one or two, while physical axis and edge forms accept one.

CSS Borders 4 `corner` and `corner-shape` use the same direction contract as
radius. Use `corner-t:` / `corner-t-shape:` for `corner-top` /
`corner-top-shape`, `corner-s:` for `corner-inline-start`, and `corner-tl:` for
`corner-top-left`. Logical single-corner tokens use CSS logical corner pair
codes: `ss`, `se`, `es`, and `ee`. Use `radius-ss:` for
`border-start-start-radius`, `corner-se:` for `corner-start-end`, and
`corner-ee-shape:` for `corner-end-end-shape`; do not use `bs-is`, `bs-ie`,
`be-is`, or `be-ie` combinations as public TeaCSS token suffixes. Full
directional property names such as `corner-top:`, `corner-inline-start:`, and
`corner-top-left:` are not TeaCSS aliases once the short form exists.

## Built-in Bare Tokens

The standard preset owns a closed, deliberate bare-token vocabulary:

```txt
static relative absolute fixed sticky
hstack vstack center inline-center
truncate skeleton
mask-g-linear mask-g-radial mask-g-conic
divide-x divide-y
backdrop-grayscale backdrop-invert backdrop-sepia
space-x-reverse space-y-reverse space-a-reverse space-c-reverse
```

- `static`, `relative`, `absolute`, `fixed`, and `sticky` directly set
  `position`; the corresponding `position:*` forms remain supported.
- `hstack`, `vstack`, `center`, and `inline-center` are the fixed layout
  shortcuts above.
- `truncate` is the fixed single-line text Shortcut above.
- `skeleton` is the fixed visual loading-placeholder Shortcut above.
- The three `mask-g-*` activators enable additive generated-mask families.
- `divide-x` and `divide-y` create `1px` physical separators. Use
  `divide-x-width:*` or `divide-y-width:*` for an explicit width.
- The three bare `backdrop-*` defaults apply their filter at `100%`; their
  explicit `:100` forms are also available.
- The four `space-*-reverse` modifiers reverse the matching child-spacing axis
  and coexist with `space-*:<size>`.

This finite inventory does not make CSS property values generally available as
bare tokens. Display and visibility use `d:flex`, `d:block`, `d:grid`, and
`vis:hidden`; box sizing uses `box-sizing:border-box` or
`box-sizing:content-box`. Do not infer corresponding bare CSS keywords.

## Tailwind Translation Pattern

Use these mental conversions:

```txt
p-4                 -> p:4
-mt-2               -> m-t:-2
bg-red-500          -> bg-color:red-500
text-slate-950      -> text-color:slate-950
hover:bg-red-600    -> bg-color:red-600@hover@media(hover:hover)
md:p-4              -> p:4@min-[768px]
w-[50%]             -> w:[50%]
size-4              -> w:4 h:4
```

Never copy Tailwind syntax directly into TeaCSS.
