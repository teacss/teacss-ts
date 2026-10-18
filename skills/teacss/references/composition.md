# Composing Standard Utilities

Use this page when utilities share CSS state or need supporting declarations.
The [property index](properties/index.md) lists accepted values;
[runtime classes](classes.md) explains `cn` conflict resolution. Replacement
examples below assume identical condition sequences and equal importance.

## Gradients

A gradient activator selects output; components and stops configure it.
More specific state overrides shared state:

```txt
g-* -> {bg|border|mask}-g-* -> mask-g-{linear|radial|conic}-*
```

```html
<div class="bg-g:linear g-to:right g-1-color:primary-500 g-9-color:general-500">
  ...
</div>
```

- Stops are numbered `1` through `9`. Linear/radial stops take positions;
  conic stops may take angles. `g-5:none` disables shared stop 5; use the
  corresponding surface prefix to disable it locally.
- `g-to:` sets linear direction (`g-to:right`); `g-from:` sets the conic start
  angle (`g-from:45deg`). Colors use numbered stops such as `g-1-color:primary-500`.

`bg-g:*` and `border-g:*` accept linear, radial, conic, and repeating forms.
A border gradient also needs visible border width and style.

`mask-g:<type>` selects one mask layer. To combine layers, use `mask-g-linear:on`,
`mask-g-radial:on`, and `mask-g-conic:on`; they output in that order. In `cn`,
a later complete `mask-image:*` value replaces earlier generated mask sources.

## Filters

Foreground filter components use a fixed pipeline:

```txt
blur -> brightness -> contrast -> grayscale -> hue-rotate -> invert ->
opacity -> saturate -> sepia -> drop-shadow
```

Backdrop components use the same order without drop-shadow. Class order cannot
change the pipeline; use `filter:[…]` or `backdrop-filter:[…]` for custom order.

`filter:none`, `filter:[…]`, and `filter:$value` supply complete pipelines.
In `cn`, a later complete value replaces earlier components; a later component
restores composition. Backdrop filters merge independently.

`filter-opacity:` / `backdrop-opacity:` control the pipeline's `opacity()`
function. Use `opacity:` for element opacity.

## Shadows

`shadow:`, `inset-shadow:`, and their shadow outlines occupy independent slots
in one `box-shadow`. `text-shadow:` is separate.

```txt
shadow:4x shadow-color:neutral-700
inset-shadow:2x inset-shadow-color:neutral-500
text-shadow:4x text-shadow-color:neutral-500
```

`shadow:none` / `inset-shadow:none` clear one slot; `shadow:[…]` sets it.
`box-shadow:none` clears the surface; `box-shadow:[…]` / `box-shadow:$value`
replaces it, subject to the CSS cascade.

Named shadows select global templates; color utilities override colors locally
without inheritance. Role selection never changes template geometry. Explicit
`shadow:$shadow-card` values remain raw CSS. With preflight disabled, literal
templates still work and the application supplies referenced variables.

## Transforms

CSS applies individual `translate:`, `rotate:`, and `scale:` properties in that
order, then the `transform:[…]` function list. `transform:none` clears only
the function list.

Axis utilities compose into fixed declarations or a fixed function chain:

```txt
translate-x:4 translate-y:-2 rotate:12 scale:110
transform:[translateX(6px)_rotate(12deg)_scale(1.1)]
```

Use the complete arbitrary form when function order matters. `zoom:` changes
layout footprint; `scale:` changes painting only.

For visible 3D depth, put `perspective:` on an ancestor, use
`transform-style:preserve-3d` on the group, and transform its descendants.

## Animation

| Form | Keyframes |
| --- | --- |
| [`animation:<name>`](properties/animation.md) | loads the theme animation and emits its top-level `@keyframes` when used |
| `animation:[…]`, `animation:$value` | literal shorthand; define keyframes separately |
| `animation-name:<name>` | references existing keyframes |

Conditions and `!` affect only the element's `animation` declaration.
Named animations safely quote keyword-like names and retain zero iterations.
Compose supporting properties such as `transform-origin` explicitly; theme
animation data cannot add them. Author raw keyframes at stylesheet top level;
there is no `keyframes:<name>` utility.

## Transitions

`transition:none`, `transition:[…]`, and `transition:$value` are complete native
shorthands. Compose common transitions with explicit components:

```txt
transition-property:colors transition-duration:150 transition-timing:ease
```

`transition:colors` and bare transition names are unmatched.

`animation-timing:[linear(0)]` and `transition-timing:[linear(0)]` match the
current CSS Easing editor's draft, but Chromium 153, Firefox 155 and WebKit 26.6
reject the single-stop value. Use `animation-timing:[linear(0,0)]` or
`transition-timing:[linear(0,0)]` for constant zero output in those browsers.
The `linear` keyword produces 0→1 progress and is not equivalent. TeaCSS emits
the authored `linear()` easing without a browser fallback or rewrite.

Literal `steps()` counts must be positive integer tokens (at least two for `jump-none`).
`cubic-bezier()` takes four numbers; only the first and third are restricted to
`[0,1]`. Calculations can round or clamp in CSS, so acceptance does not guarantee
browser support. Escaped function names, comments around arguments,
`animation-timing:[steps(2,var(--position))]`, and
`transition-timing:[cubic-bezier(var(--points))]` are supported. Define `--points`
as all four comma-separated numbers; partial argument-list expansion is not
supported. For consistent output across browsers, prefer literal in-range counts
and x coordinates. Y coordinates may overshoot.

Standard emits calculated Bézier x coordinates as `clamp(0,<math>,1)` in timing,
shorthand and keyframe declarations. For example, `calc(-1)` becomes
`clamp(0,calc(-1),1)`, preserving the CSS-required zero bound when Lightning CSS
folds calculations. Literal x values, y coordinates, direct `var()` arguments
and custom-property definitions are unchanged. Utility syntax needs no migration.

## Directional marks

Use an icon preset, inline SVG, or an application `@shortcut`. Standard has no
directional-mark shortcuts.

## Truncation and overflow

`text-overflow:clip` / `text-overflow:ellipsis` choose the marker. One-line
truncation also needs constrained width, hidden overflow, and no wrapping:

```txt
overflow:hidden text-overflow:ellipsis white-space:nowrap w:100% max-w:[260px]
```

Use these utilities or an application shortcut; `text-overflow:truncate` is
unmatched. Use `line-clamp:N` for multi-line truncation.

## Scrollbars

Put scrollbar utilities on the scrolling element. They write native
`scrollbar-*` properties without `::-webkit-scrollbar*` selectors.

`scrollbar-color:` takes `auto`, a bracketed thumb/track pair, a variable, or a
CSS-wide keyword. To set palette colors independently:

```txt
overflow-y:auto scrollbar-width:thin
scrollbar-thumb:neutral-600 scrollbar-track:neutral-100
```

`scrollbar-width:none` hides the UI but leaves the element scrollable.

## SVG paint

`fill-color:*` / `stroke-color:*` accept one color. Use SVG attributes or
authored CSS for `none`, `url(#paint-server)`, or paint lists.

Stroke geometry needs visible paint:

```txt
fill-color:transparent stroke-color:current stroke-width:2
```

`marker-start:`, `marker-mid:`, and `marker-end:` reference existing `<marker id>`
resources; they do not create `<defs>` or markers.
