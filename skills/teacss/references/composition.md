# Composing Standard Utilities

Some Standard utilities coordinate through shared CSS variables or generated
resources. Their output cannot be understood as isolated declarations.

## Gradients

A gradient activator selects output; component and stop utilities configure
it. Shared state can feed background, border, and mask gradients:

```txt
g-* -> {bg|border|mask}-g-* -> mask-g-{linear|radial|conic}-*
```

```html
<div class="bg-g:linear g-to:right g-1-color:blue-500 g-9-color:violet-500">
  ...
</div>
```

Stops use indexes `1` through `9`; there is no `0`. Linear and radial stops use
positions, while conic stops may use angles. `N:none` disables one stop in its
current scope.

`bg-g:*` and `border-g:*` accept linear, radial, conic, and repeating forms. A
border gradient also needs visible border width and style.

`mask-g:<type>` selects one mask layer. The bare `mask-g-linear`,
`mask-g-radial`, and `mask-g-conic` are additive activators whose output order
is always linear, radial, then conic. Complete `mask-image:*` values replace
generated mask sources under normal merge rules.

## Filters

Foreground filter components use a fixed pipeline:

```txt
blur -> brightness -> contrast -> grayscale -> hue-rotate -> invert ->
opacity -> saturate -> sepia -> drop-shadow
```

Backdrop components use the same order without drop-shadow. Class order does
not change this function order. Use `filter:[…]` or `backdrop-filter:[…]` when
the authored order matters.

`filter:none`, `filter:[…]`, and `filter:$value` are complete foreground
pipelines. A later complete value replaces earlier components; a later
component starts the composed pipeline again. Backdrop filters merge
independently. There are no bare `filter` or `backdrop-filter` tokens.

`filter-opacity:` and `backdrop-opacity:` insert CSS `opacity()` into their
pipelines; they do not set the element-level `opacity` property.

## Shadows

`shadow:`, `inset-shadow:`, the outer shadow outline, and the inset shadow
outline occupy independent slots in one composed `box-shadow`. `text-shadow:`
is separate.

```txt
shadow:4x shadow-color:teal-700
inset-shadow:2x inset-shadow-color:teal-500
text-shadow:4x text-shadow-color:pink-500
```

`shadow:none` and `inset-shadow:none` clear only their slots. Use
`shadow:[…]`, `inset-shadow:[…]`, or `text-shadow:[…]` for complete custom
layers. `box-shadow:` is not a Standard utility.

## Transforms

CSS individual transforms `translate:`, `rotate:`, and `scale:` coexist with
`transform:[…]`. CSS applies them in translate, rotate, scale order before the
authored transform-function list. `transform:none` clears only that list.

Axis utilities compose into Standard's fixed declarations or function chain:

```txt
translate-x:4 translate-y:-2 rotate:12 scale:110
transform:[translateX(6px)_rotate(12deg)_scale(1.1)]
```

Use the complete arbitrary form when function order matters. `zoom:` changes
layout footprint; `scale:` changes painting only.

For visible 3D depth, put `perspective:` on an ancestor, use
`transform-style:preserve-3d` on the group, and transform its descendants.

## Animation

`animation:<name>` is a theme-resource shorthand. It reads the named animation
theme resource, emits its element declaration, and materializes the matching
top-level `@keyframes` only when used. Conditions and `!` affect the element
declaration, not the generated keyframes.

`animation:[…]` and `animation:$value` are literal shorthands and do not
generate keyframes. `animation-name:<name>` only references existing
keyframes. Define raw keyframes at stylesheet top level or use the themed
`animation:<name>` resource. There is no public `keyframes:<name>` utility.

The element declaration always contains only `animation`. Theme animation
data cannot inject `transform-origin`, `backface-visibility`, or another
property; compose those explicitly when an effect needs them.

## Transitions

`transition:none`, `transition:[…]`, and `transition:$value` are complete
native shorthands. The Standard convenience sets are bare shortcuts:

```txt
transition-none transition-all transition-colors
transition-opacity transition-shadow transition-transform
```

Each shortcut expands to an explicit `transition-property`, `150ms` duration,
and `ease` timing function. Use `transition-property:`,
`transition-duration:`, and `transition-timing:` directly for another
combination. Property-shaped forms such as `transition:colors` are unmatched.

## Directional marks

The eight bare arrow shortcuts draw a mark on the host's `::after`:

```txt
chevron-up chevron-down chevron-left chevron-right
triangle-up triangle-down triangle-left triangle-right
```

A chevron is a small square showing only its right and bottom borders, rotated
until that corner points where the name says; a triangle is the same box filled
and clipped to three corners. Both transition the transform group, so a rotation
composes into a disclosure toggle:

```txt
chevron-right rotate:90@::after@[[aria-expanded="true"]&]
```

Utilities aimed at the mark carry `@::after`; without it they style the host
box. `text-color` is the exception — set on the host, the mark inherits it.

## Truncation and overflow

`text-overflow:clip` and `text-overflow:ellipsis` choose only the marker.
Visible one-line truncation also needs constrained inline space, hidden
overflow, and no wrapping.

The bare `truncate` shortcut emits those three declarations:

```txt
truncate w:100% max-w:[260px]
```

`text-overflow:truncate` is unmatched so every `text-overflow:*` utility
continues to represent only the native `text-overflow` property.

`line-clamp:N` is the multi-line compatibility composite.

## Scrollbars

Put scrollbar classes on the element that scrolls. Standard writes
element-level `scrollbar-*` properties and does not generate
`::-webkit-scrollbar*` selectors.

`scrollbar-color:` accepts a complete value such as `auto`, a bracketed
thumb/track pair, a variable, or a CSS-wide keyword. It does not accept one
palette color. For independent colors, combine:

```txt
overflow-y:auto scrollbar-width:thin
scrollbar-thumb:teal-500 scrollbar-track:teal-100
```

`scrollbar-width:none` hides the UI but leaves the element scrollable.

## SVG paint

`fill-color:*` and `stroke-color:*` accept one color. They do not accept
`none`, `url(#paint-server)`, or paint lists; use an SVG attribute or authored
CSS for those values.

Stroke geometry needs visible paint:

```txt
fill-color:transparent stroke-color:current stroke-width:2
```

`marker-start:`, `marker-mid:`, and `marker-end:` reference existing
`<marker id>` resources. They do not create `<defs>` or markers.
