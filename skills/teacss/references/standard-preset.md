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

## Major Utility Families

| Family | Examples |
| --- | --- |
| variable | `$gap:1rem`, `$brand:#0f766e`, `$x:$y|1rem` |
| spacing | `p:4`, `p-x:4`, `p-a:4`, `p-s:1x`, `m:auto`, `m:-4`, `m-a:auto`, `space-x:4`, `space-a:4`, `i-x:4`, `i-a:4`, `i-s:1x`, `i-t:4` |
| sizing | `w:4`, `w:1/2`, `h:screen`, `a-size:full`, `min-c-size:4` |
| layouts | `d:flex`, `d:none`, `box-sizing:border`, `float:left`, `z-index:10`, `anchor-name:--menu`, `position-try:flip-block` |
| flexbox/grids/gutters | `flex-direction:row`, `flex:1`, `gap:4`, `gap-column:2`, `gap-row:4`, `rule-inset-junction:2`, `rule-row-inset-junction:[10%]`, `grid-columns:3`, `grid-area:[a]` |
| alignments | `justify-content:center`, `align-items:center`, `place-self:end` |
| fonts/typography/decorations/contents | `text:sm`, `font-weight:bold`, `text-color:red-800`, `underline`, `content:[attr(data-label)]` |
| gradients | `bg-g:linear`, `border-g:conic`, `mask-g:radial`, `g-to:right`, `g-angle:45deg`, `g-pivot:center`, `g-in:oklab`, `g-1-color:teal-500`, `mask-linear-to:right`, `mask-radial-shape:circle`, `mask-conic-from:45deg`, `mask-linear:[45deg,black,transparent]` |
| backgrounds/borders | `bg-color:red-500`, `bg-image:[url(/x.png)]`, `radius:2x`, `radius-ss:2x`, `corner-t:[12px_bevel]`, `corner-se:[12px_bevel]`, `border-s-width:2`, `border-color:red-500` |
| shadows/graphics/svgs/filters/transforms | `box-shadow:md`, `will-change:transform`, `fill-color:red-500`, `blur:sm`, `scale:110` |
| transitions/motions/animations | `transition:colors`, `duration:200`, `view-transition-name:card`, `animation:spin` |
| scrolling/scrollbars/tables/adjustments/navigations | `scroll:smooth`, `overscroll:auto`, `scroll-m-s:4`, `scroll-p-s:4`, `scrollbar-width:thin`, `border-collapse`, `cursor:pointer`, `sr-only` |

## Generated Gradients

Use `bg-g:*`, `border-g:*`, or `mask-g:*` to select a single generated gradient for that surface. Gradient state has one shared layer and three surface override layers:

```txt
g-*          shared by background, border, and mask
bg-g-*       background override
border-g-*   border override
mask-g-*     mask override
```

The colon immediately after `g` selects a type (`mask-g:linear`); a dash after `g` starts a surface override (`mask-g-angle:45deg` or `mask-g-5:none`). Background and border accept linear, radial, conic, and their repeating variants. Mask accepts only linear, radial, and conic.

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
mask-g:radial g-shape:circle g-at:center mask-g-at:top-right
mask-g:conic g-from:90deg g-pivot:center mask-g-pivot:top-right g-1-angle:0deg g-9-angle:360deg
mask-g:linear g-1-color:black mask-g-5-position:50% mask-g-5:none g-9-color:transparent
```

`g-to:` accepts only a linear side/corner direction and emits a complete `to ...` fragment. `g-angle:` accepts only a linear angle; both components own the same linear-direction state and later tokens win. `g-at:` sets only the radial center, while `g-pivot:` sets only the conic center; they own separate states and can coexist. Component variables contain complete CSS grammar fragments such as `to right`, `45deg`, `from 45deg`, `at center`, `circle closest-side`, or `in oklab`. Use bracket syntax for a multiword fallback, as shown above; incomplete explicit fallbacks do not match. `g-shape:` contains only the radial shape/size fragment — never `at`, position, or `in`. Literal `g-in:` values select the interpolation color space and may include a hue method, such as `g-in:oklch-longer`.

The surface-prefixed form overrides the matching shared component only for that surface. Indexed stop fields use `*-color:*`, `*-position:<length-percentage>`, `*-angle:<angle-percentage>`, and `*:none`. `position` serves linear/radial gradients; `angle` serves conic gradients. Percentage and CSS-variable positions stay in the explicitly named field. Generated gradients accept indexes 1 through 9. Indexes 1 and 9 are active by default at 0% and 100%; indexes 2 through 8 activate when a field is authored. Index 5 is the 50% middle anchor, while the other intermediate indexes keep their tens-percentage defaults. Default stop colors are transparent on every surface, so a visible mask should explicitly author opaque and transparent colors.

Each `mask-g:*` token produces one `mask-image` layer. Multiple mask types are last-token-wins, and `mask-g:*` does not write `mask-composite`. The existing `mask-linear` / `mask-radial` / `mask-conic` multi-slot engine remains separate; mixing it with `mask-g:*` selects the later source family. Repeating `mask-g:*` types and future `mask-g-linear` / `mask-g-radial` / `mask-g-conic` multi-layer entries are not supported.

The old `g-to:<angle>`, `g-space:*`, `*-offset:*`, `mask-gradient:*`, and slash-scoped spellings such as `g-to/bg:*` and `g-5/border:none` are not supported.

## Multi-slot Mask Gradients

The separate `mask-linear`, `mask-radial`, and `mask-conic` engine has one fixed slot for each type, always ordered linear, radial, then conic. Use a bare token for the default setup, or use an explicitly named setup component:

```txt
mask-linear mask-linear-1-color:black mask-linear-9-color:transparent
mask-linear-to:right mask-linear-1-color:black mask-linear-9-color:transparent
mask-linear-to:$direction|[to_right] mask-linear-1-color:black mask-linear-9-color:transparent

mask-radial-shape:circle mask-radial-at:center mask-radial-1-color:black mask-radial-5-color:transparent mask-radial-5-position:50% mask-radial-9-color:black
mask-radial-shape:$shape|[circle_100px] mask-radial-at:top-right mask-radial-1-color:black mask-radial-9-color:transparent

mask-conic-from:45deg mask-conic-at:center mask-conic-1-color:black mask-conic-5-color:transparent mask-conic-5-angle:180deg mask-conic-9-color:black
mask-conic-from:$start|[45deg] mask-conic-1-color:black mask-conic-9-color:transparent
```

`mask-linear-to:` accepts a side/corner, angle, arbitrary value, or CSS variable containing the complete CSS direction fragment. Literal `right` becomes `to right`; a variable or fallback contains `to right` or `45deg`. `mask-radial-shape:` owns the complete shape/size fragment, such as `circle`, `closest-side`, or `[ellipse_100px_50px]`; it never contains `at` or `in`, and there is no separate `mask-radial-size:`. `mask-conic-from:` accepts a start angle, not a color-stop value. The `to`, `shape`, and `from` setup components activate their slot with the default endpoint stops.

`mask-radial-at:*` and `mask-conic-at:*` configure the center of structured assembly but do not activate a slot by themselves. Indexed stop fields do activate their family. Linear and radial use `color` / `position`; conic uses `color` / `angle`. For all three families, `1` is the first endpoint, `5` is the optional middle stop, and `9` is the last endpoint. A two-stop mask uses `1` and `9`; index `5` activates only when one of its fields is authored. Do not use other indexes, `none`, or `position` for conic stop locations.

When component tokens are too restrictive, supply the complete argument list for exactly one typed slot with a non-empty bracket value. Omit the outer CSS function name; TeaCSS adds it:

```txt
mask-linear:[70deg,transparent_10%,black,transparent_80%]
mask-radial:[circle_at_center,black_0%,transparent_100%]
mask-conic:[from_45deg_at_center,black_0deg,transparent_1turn]
```

This is the only complete-slot custom form. Plain `mask-linear:45deg`, `mask-radial:circle`, and `mask-conic:45deg`, variable argument forms such as `mask-radial:$args`, and empty brackets do not match. A bracket value owns the complete source for its family and does not read that family's setup or indexed stops. Do not mix structured tokens and complete arguments for the same family: important wins, otherwise the later source wins. Different typed families coexist. Linear complete arguments and directional edge masks share the linear source and conflict by the same rule.

The former typed `from` / `via` / `to` stop spellings are not supported. Use indexed explicit stop fields instead. In particular, `mask-linear-to:` now only means direction/angle setup, and `mask-conic-from:` now only means start-angle setup:

```txt
mask-linear-9-color:transparent
mask-linear-9-position:80%
mask-radial-5-color:black
mask-radial-5-position:50%
mask-conic-1-color:black
mask-conic-1-angle:30%
```

Directional edge masks use a smaller binary stop family:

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
  `--color-foreground`, and `--color-border`.
- `@custom --color-brand-500` registers a palette value; `@custom
  --color-border` registers a semantic color role. Avoid semantic roles ending
  in numeric palette steps.
- Raw CSS colors pass through when accepted by the rule:
  `text-color:red`, `text-color:transparent`, `text-color:#fff`.
- `current` maps to `currentColor`.
- `/NN` applies opacity through color mixing.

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
space-x:4 space-y:2 space-a:4 space-c:2 space-x:reverse
i:4 i-x:4 i-y:2 i-a:4 i-c:2 i-s:1x i-t:4
w:4 w:1/2 w:full h:screen a-size:full c-size:screen
```

Named spacing keys such as `1x` through `9x` and container keys such as `1c`
through `9c` are common preset vocabulary, but support is rule-specific. When in
doubt, prefer the explicit examples documented for that utility family.

`x` / `y` mean physical x / y pairs across this surface. `p-x:` / `m-x:`
write left + right, while `p-y:` / `m-y:` write top + bottom. `a` / `c`
mean logical inline / block axes: use `p-a:` / `p-c:`, `m-a:` / `m-c:`,
`i-a:` / `i-c:`, and `a-size:` / `c-size:` for logical-axis output.
Logical edges use `s` /
`e` / `u` / `n` for inline-start / inline-end / block-start / block-end:
`p-s:`, `p-e:`, `p-u:`, `p-n:`, `m-s:`, `m-e:`,
`m-u:`, `m-n:`. Physical sides use family + hyphen + edge, with `t` / `r` /
`b` / `l` for top / right / bottom / left: `p-t:`, `p-r:`, `m-b:`, `m-l:`.
Compact physical edge aliases such as `pt:` or `mt:` are not part of the
standard preset.

`space-x:` and `space-y:` are physical child-spacing shorthands for x and y
pairs. `space-a:` and `space-c:` are the logical child-spacing shorthands for
inline and block axes. Use `space-*:reverse` for reversed child flow on the
same axis.

Inside the inset spacing family, logical tokens use compact `i` syntax with the same axis contract:
`i-a:`, `i-c:`, `i-s:`, `i-e:`, `i-u:`, and
`i-n:`. Physical positioned pairs use `i-x:` / `i-y:`, and physical edges use `i-t:`, `i-r:`,
`i-b:`, and `i-l:`. Direct CSS property tokens `top:`, `right:`,
`bottom:`, and `left:` are not supported.

The same direction contract is used by helper-backed directional families such
as border lines, overflow clip margin, scroll margin, and scroll padding:
`border-a-width:`, `border-c-style:`, `border-s-width:`, `border-e-style:`,
`border-u-color:`, `overflow-m-a:`, `overflow-m-c:`, `overflow-m-s:`,
`overflow-m-n:`, `scroll-m-a:`, `scroll-m-c:`, `scroll-m-s:`, `scroll-m-e:`,
`scroll-p-a:`, `scroll-p-c:`, `scroll-p-s:`, and `scroll-p-n:`. Older helper-level logical abbreviations such
as `border-is:`, `overflow-mie:`, `overflow-ms:`, `scroll-mis:`, and `scroll-pbe:` are not
standard preset aliases.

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

## Bare Keywords

Some static utilities are bare keywords:

```txt
flex block grid hidden border-box content-box truncate sr-only
```

Bare values should be reserved for highly predictable CSS keyword utilities.
When a value could target multiple properties, use the explicit property prefix.

## Tailwind Translation Pattern

Use these mental conversions:

```txt
p-4                 -> p:4
-mt-2               -> m-t:-2
bg-red-500          -> bg-color:red-500
text-slate-950      -> text-color:slate-950
hover:bg-red-600    -> bg-color:red-600@hover
md:p-4              -> p:4@md
w-[50%]             -> w:[50%]
size-4              -> w:4 h:4
```

Never copy Tailwind syntax directly into TeaCSS.
