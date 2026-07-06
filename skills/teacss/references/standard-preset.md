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
| spacing | `p:4`, `px:4`, `padding-inline-start:1x`, `m:auto`, `m:-4`, `space-x:4`, `space-inline:4`, `inset-inline:4`, `inset-inline-start:1x`, `top:4` |
| sizing | `w:4`, `w:1/2`, `h:screen`, `inline-size:full`, `min-block-size:4` |
| layouts | `display:flex`, `hidden`, `box-sizing:border`, `float:left`, `z-index:10`, `anchor-name:--menu` |
| flexbox/grids/gutters | `flex-direction:row`, `flex:1`, `gap:4`, `column-gap:2`, `row-gap:4`, `grid-columns:3`, `grid-area:[a]` |
| alignments | `justify-content:center`, `align-items:center`, `place-self:end` |
| fonts/typography/decorations/contents | `text:sm`, `font-weight:bold`, `text-color:red-800`, `underline`, `content:[attr(data-label)]` |
| backgrounds/borders | `bg-color:red-500`, `bg-image:[url(/x.png)]`, `radius:2x`, `border-color:red-500` |
| shadows/graphics/svgs/filters/transforms | `box-shadow:md`, `will-change:transform`, `fill-color:red-500`, `blur:sm`, `scale:110` |
| transitions/motions/animations | `transition:colors`, `duration:200`, `view-transition-name:card`, `animation:spin` |
| scrolling/scrollbars/tables/adjustments/navigations | `overscroll:auto`, `scrollbar-width:thin`, `border-collapse`, `cursor:pointer`, `sr-only` |

## Colors

- Palette colors use `name-step`, with steps `100`, `150`, `200`, `300`,
  `400`, `500`, `600`, `700`, `800`, `850`, `900`, `950`.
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
p:4 px:4 py:2 pt:1 pb:1 padding-inline:4 padding-inline-start:2
m:4 mx:auto mt:-2 margin-inline-start:4
space-x:4 space-y:2 space-inline:4 space-x:reverse
inset:4 inset-inline:4 inset-block:2 inset-inline-start:1x top:4
w:4 w:1/2 w:full h:screen inline-size:full
```

Named spacing keys such as `1x` through `9x` and container keys such as `1c`
through `9c` are common preset vocabulary, but support is rule-specific. When in
doubt, prefer the explicit examples documented for that utility family.

`px:` / `py:` and `mx:` / `my:` are physical pair shorthands: horizontal
maps to left + right, and vertical maps to top + bottom. Logical padding and
margin use full CSS logical property names such as `padding-inline:` and
`margin-block-start:`.

`space-x:` and `space-y:` are physical child-spacing shorthands. Use
`space-inline:` and `space-block:` for logical child spacing.

Inside the inset spacing family, logical tokens use full CSS logical property
names: `inset-inline:`, `inset-block:`, `inset-inline-start:`, and
`inset-block-end:`. Physical pairs should be written explicitly, such as
`left:4 right:4`.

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
-mt-2               -> mt:-2
bg-red-500          -> bg-color:red-500
text-slate-950      -> text-color:slate-950
hover:bg-red-600    -> bg-color:red-600@hover
md:p-4              -> p:4@md
w-[50%]             -> w:[50%]
size-4              -> w:4 h:4
```

Never copy Tailwind syntax directly into TeaCSS.
