# Standard Property Index

The standard preset documents 454 focused property pages across 37 categories.

Search directly when you know the CSS property or TeaCSS prefix; use a category index only when exploring a whole CSS area. Each property page gives prefix-specific value families, safe spellings, examples, and non-default status. From the skill directory:

```sh
rg --files references/standard | rg '/border-radius\.md$'
rg -l --glob '!**/index.md' --fixed-strings '`radius:`' references/standard
```

| Category | Properties | Representative concerns |
| --- | ---: | --- |
| [bases](bases/index.md) | 2 | `variable`, `reset` |
| [spacing](spacing/index.md) | 4 | `padding`, `margin`, `space` |
| [sizing](sizing/index.md) | 4 | `width`, `height`, `inline-size` |
| [layouts](layouts/index.md) | 13 | `display`, `visibility`, `position` |
| [flexbox](flexbox/index.md) | 7 | `flex`, `flex-direction`, `flex-wrap` |
| [grids](grids/index.md) | 15 | `grid-areas`, `grid-columns`, `grid-rows` |
| [alignments](alignments/index.md) | 9 | `justify-content`, `justify-items`, `justify-self` |
| [gutters](gutters/index.md) | 13 | `gap`, `rule`, `rule-break` |
| [gradients](gradients/index.md) | 4 | `background-gradient`, `border-gradient`, `mask-gradient` |
| [backgrounds](backgrounds/index.md) | 8 | `background-color`, `background-image`, `background-position` |
| [masking](masking/index.md) | 10 | `clip-path`, `mask-image`, `mask-position` |
| [borders](borders/index.md) | 14 | `border`, `border-width`, `border-style` |
| [outlines](outlines/index.md) | 5 | `outline`, `outline-width`, `outline-style` |
| [dividers](dividers/index.md) | 3 | `divide-width`, `divide-style`, `divide-color` |
| [containments](containments/index.md) | 10 | `contain`, `content-visibility`, `container-type` |
| [tables](tables/index.md) | 5 | `table-layout`, `border-collapse`, `border-spacing` |
| [publishing](publishing/index.md) | 20 | `columns`, `column-count`, `column-height` |
| [wrapping](wrapping/index.md) | 7 | `shape-outside`, `shape-inside`, `shape-margin` |
| [overflows](overflows/index.md) | 5 | `overflow`, `overflow-anchor`, `overflow-clip-margin` |
| [scrolling](scrolling/index.md) | 16 | `scroll-behavior`, `overscroll-behavior`, `scroll-margin` |
| [scrollbars](scrollbars/index.md) | 5 | `scrollbar-width`, `scrollbar-color`, `scrollbar-thumb` |
| [fonts](fonts/index.md) | 23 | `font-family`, `font-size`, `font-size-adjust` |
| [typography](typography/index.md) | 65 | `text-align`, `text-align-last`, `text-align-all` |
| [decorations](decorations/index.md) | 18 | `text-decoration-line`, `text-decoration-color`, `text-decoration-style` |
| [contents](contents/index.md) | 10 | `content`, `quotes`, `string-set` |
| [speech](speech/index.md) | 15 | `speak`, `voice-family`, `voice-rate` |
| [shadows](shadows/index.md) | 12 | `shadow`, `shadow-color`, `shadow-outline-width` |
| [graphics](graphics/index.md) | 8 | `aspect-ratio`, `object-fit`, `object-position` |
| [svgs](svgs/index.md) | 16 | `fill-color`, `fill-opacity`, `fill-rule` |
| [filters](filters/index.md) | 25 | `blur`, `brightness`, `contrast` |
| [compositing](compositing/index.md) | 4 | `opacity`, `mix-blend-mode`, `background-blend-mode` |
| [transforms](transforms/index.md) | 23 | `transform`, `transform-origin`, `transform-box` |
| [motions](motions/index.md) | 5 | `offset-path`, `offset-distance`, `offset-rotate` |
| [transitions](transitions/index.md) | 10 | `transition`, `transition-property`, `transition-duration` |
| [animations](animations/index.md) | 13 | `animation`, `animation-name`, `animation-duration` |
| [adjustments](adjustments/index.md) | 18 | `cursor`, `pointer-events`, `user-select` |
| [navigations](navigations/index.md) | 10 | `screen-reader`, `reading-flow`, `reading-order` |

For common value grammar and non-property Standard features, read [Standard preset](../standard-preset.md), [palette](../palette.md), [conditions](../conditions.md), [responsive design](../responsive.md), and [shortcuts](../standard-shortcuts.md).
