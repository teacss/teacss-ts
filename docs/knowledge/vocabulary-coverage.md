# 词汇覆盖

跟踪 `@teacss/preset-standard` 已审阅的工具覆盖情况。

按 `packages-presets/preset-standard/src/rules/` 的 29 组结构分组,每个属性条目算一项。明细见 [vocabulary.md](./vocabulary.md)。打勾表示该条目已审阅并确认。

## variable.ts

- [x] `$name:value` (custom property definition / value-side reference)

## spacing.ts

- [x] `padding` (`p*`)
- [x] `margin` (`m*`)
- [x] `space-x`
- [x] `space-y`

## sizing.ts

- [x] `width` (`w`)
- [x] `height` (`h`)
- [x] `min-width` (`min-w`)
- [x] `max-width` (`max-w`)
- [x] `min-height` (`min-h`)
- [x] `max-height` (`max-h`)
- [x] `square`
- [x] `min-square`
- [x] `max-square`
- [x] `inline-size`
- [x] `block-size`
- [x] `min-inline-size`
- [x] `max-inline-size`
- [x] `min-block-size`
- [x] `max-block-size`

## positioning.ts

- [x] `box-decoration-break` (`box-decoration`)
- [x] `box-sizing` (bare `border-box` / `content-box`)
- [x] `display` (bare `flex` / `block` / `grid` …)
- [x] `visibility` (`vis`; bare `visible` / `invisible`→hidden / `collapse`)
- [x] `float`
- [x] `clear`
- [x] `position` (bare `static` / `relative` / `absolute` / `fixed` / `sticky`)
- [x] `z-index` (`z`)
- [x] `anchor-name`
- [x] `position-anchor`
- [x] `position-area`
- [x] `inset`
- [x] `inset-x`
- [x] `inset-y`
- [x] `top`
- [x] `right`
- [x] `bottom`
- [x] `left`
- [x] `start`
- [x] `end`

## flexbox.ts

- [x] `flex`
- [x] `flex-direction` (bare `flex-row` / `flex-column` / `flex-*-reverse`)
- [x] `flex-wrap` (bare `flex-wrap` / `flex-nowrap` / `flex-wrap-reverse`)
- [x] `flex-basis`
- [x] `flex-grow`
- [x] `flex-shrink`
- [x] `order`
- [x] `gap`
- [x] `gap-x`
- [x] `gap-y`

## grid.ts

- [x] `grid-template-columns` (`grid-columns`)
- [x] `grid-template-rows` (`grid-rows`)
- [x] `grid-column`
- [x] `grid-column-span`
- [x] `grid-column-start`
- [x] `grid-column-end`
- [x] `grid-row`
- [x] `grid-row-span`
- [x] `grid-row-start`
- [x] `grid-row-end`
- [x] `grid-auto-flow`
- [x] `grid-auto-columns`
- [x] `grid-auto-rows`
- [x] `grid-area`
- [x] `grid-template-areas`

## alignments.ts

- [x] `justify-content`
- [x] `justify-items`
- [x] `justify-self`
- [x] `align-content`
- [x] `align-items`
- [x] `align-self`
- [x] `place-content`
- [x] `place-items`
- [x] `place-self`

## layout.ts

- [x] `columns`
- [x] `column-span`
- [x] `break-before`
- [x] `break-after`
- [x] `break-inside`
- [x] `object-fit`
- [x] `object-position`
- [x] `overflow`
- [x] `overflow-x`
- [x] `overflow-y`
- [x] `overflow-anchor`
- [x] `overflow-clip-margin`
- [x] `aspect-ratio`
- [x] `shape-outside`
- [x] `shape-margin`
- [x] `shape-image-threshold`

## containment.ts

- [x] `container-type`
- [x] `container-name`
- [x] `content-visibility` (`content-vis`)
- [x] `contain`
- [x] `contain-intrinsic-size`
- [x] `contain-intrinsic-width`
- [x] `contain-intrinsic-height`
- [x] `contain-intrinsic-block-size`
- [x] `contain-intrinsic-inline-size`

## fonts.ts

- [x] `font-style`
- [x] `font-size`
- [x] `font-weight`
- [x] `font-family`
- [x] `font-stretch`
- [x] `font-variant` (简写)
- [x] `font-variant-numeric`
- [x] `font-variant-caps`
- [x] `font-variant-ligatures`
- [x] `font-variant-east-asian`
- [x] `font-variant-alternates`
- [x] `font-variant-position`
- [x] `font-feature-settings` (`font-feature`)
- [x] `font-variation-settings` (`font-variation`)
- [x] `font-smoothing`
- [x] `font-synthesis`
- [x] `font-kerning`
- [x] `font-optical-sizing`
- [x] `font-size-adjust`

## typography.ts

- [x] `line-height`
- [x] `line-clamp`
- [x] `letter-spacing`
- [x] `word-spacing`
- [x] `word-break`
- [x] `line-break`
- [x] `overflow-wrap`
- [x] `white-space`
- [x] `white-space-collapse`
- [x] `vertical-align` (`align`)
- [x] `direction`
- [x] `writing-mode`
- [x] `text-combine-upright`
- [x] `hanging-punctuation`
- [x] `hyphens`
- [x] `hyphenate-character`
- [x] `initial-letter`
- [x] `tab-size`

## text.ts

- [x] `text-align`
- [x] `text-transform`
- [x] `text-wrap`
- [x] `text-wrap-mode`
- [x] `text-wrap-style`
- [x] `text-justify`
- [x] `text-overflow`
- [x] `text-orientation`
- [x] `text-color`
- [x] `text-indent`
- [x] `text-decoration-line` (`decoration-line` + 裸值 `underline`/`overline`/`strikeline`/`blinkline`/`noneline`)
- [x] `text-decoration-style` (`decoration-style`)
- [x] `text-decoration-color` (`decoration-color`)
- [x] `text-decoration-thickness` (`decoration-thickness`)
- [x] `text-underline-offset` (`underline-offset`)
- [x] `text-decoration-skip-ink`
- [x] `text-stroke`
- [x] `text-stroke-width`
- [x] `text-stroke-color`
- [x] `text-align-last`
- [x] `text-emphasis-style` (`emphasis-style`)
- [x] `text-emphasis-color` (`emphasis-color`)
- [x] `text-emphasis-position` (`emphasis-position`)
- [x] `text-emphasis` (`emphasis`)

## counters.ts

- [x] `list-style-position`
- [x] `list-style-type`
- [x] `list-style-image`
- [x] `counter-reset`
- [x] `counter-increment`
- [x] `counter-set`
- [x] `content`
- [x] `quotes`

## backgrounds.ts

- [x] `bg-color`
- [x] `bg-position`
- [x] `bg-origin`
- [x] `bg-clip`
- [x] `bg-repeat`
- [x] `bg-image`
- [x] `bg-attachment`
- [x] `bg-size`
- [x] `bg-linear`
- [x] `bg-linear-to`
- [x] `bg-radial`
- [x] `bg-radial-at`
- [x] `bg-conic`
- [x] `bg-conic-at`
- [x] `bg-from`
- [x] `bg-via`
- [x] `bg-to`
- [x] `bg-from-position`
- [x] `bg-via-position`
- [x] `bg-to-position`

## borders.ts

- [x] `border-width`
- [x] `border-color`
- [x] `border-style`
- [x] `border-radius` (`rounded`)
- [x] `outline-width`
- [x] `outline-offset`
- [x] `outline-color`
- [x] `outline-style`
- [x] `divide-x`
- [x] `divide-y`
- [x] `divide-x-width` / `divide-y-width`
- [x] `divide-color`
- [x] `divide-style`
- [x] `border-image-source`
- [x] `border-image-slice`
- [x] `border-image-width`
- [x] `border-image-outset`
- [x] `border-image-repeat` (前缀 `border-repeat:`)
- [x] `border-image`
- [x] gradient borders → `border-image-source` (composable `--T-border-gradient-*`)
  - [x] `border-linear` (+ `border-linear-to:`)
  - [x] `border-radial` (+ `border-radial-at:`)
  - [x] `border-conic` (+ `border-conic-at:`)
  - [x] `border-from` / `border-via` / `border-to` (+ `border-*-position:`)

## shadows.ts

- [x] `box-shadow`
- [x] `shadow-color`
- [x] `inset-shadow`
- [x] `text-shadow`
- [x] `ring`
- [x] `ring-width`
- [x] `ring-color`
- [x] `inset-ring`
- [x] `inset-ring-width`
- [x] `inset-ring-color`
- [x] `ring-offset`
- [x] `ring-offset-color`

## filters.ts

- [x] `filter` (compound)
- [x] `backdrop-filter` (compound)
- [x] `blur`
- [x] `brightness`
- [x] `contrast`
- [x] `grayscale`
- [x] `hue-rotate`
- [x] `invert`
- [x] `saturate`
- [x] `sepia`
- [x] `drop-shadow`
- [x] `backdrop-opacity`

## compositing.ts

- [x] `opacity`
- [x] `mix-blend-mode` (`mix-blend`)
- [x] `isolation`
- [x] `bg-blend`

## masking.ts

- [x] `clip-path`
- [x] `mask-clip`
- [x] `mask-origin`
- [x] `mask-repeat`
- [x] `mask-type`
- [x] `mask-mode`
- [x] `mask-size`
- [x] `mask-position`
- [x] `mask-composite`
- [x] `mask-image`
- [x] `mask-border-source`
- [x] `mask-border-slice`
- [x] `mask-border-width`
- [x] `mask-border-outset`
- [x] `mask-border-repeat`
- [x] `mask-border-mode`
- [x] `mask-linear`
- [x] `mask-linear-from`
- [x] `mask-linear-to`
- [x] `mask-linear-via`
- [x] `mask-radial`
- [x] `mask-radial-at`
- [x] `mask-radial-from`
- [x] `mask-radial-to`
- [x] `mask-radial-via`
- [x] `mask-conic`
- [x] `mask-conic-at`
- [x] `mask-conic-from`
- [x] `mask-conic-to`
- [x] `mask-conic-via`
- [x] `mask-t`
- [x] `mask-r`
- [x] `mask-b`
- [x] `mask-l`
- [x] `mask-x`
- [x] `mask-y`

## transforms.ts

- [x] `translate`
- [x] `rotate`
- [x] `scale`
- [x] `skew` (`skew-x` / `skew-y`)
- [x] `backface-visibility` (`backface-vis`)
- [x] `perspective`
- [x] `perspective-origin`
- [x] `transform-origin`
- [x] `transform-box`
- [x] `transform-style`
- [x] `transform`
- [x] `zoom`
- [x] `offset-path`
- [x] `offset-distance`
- [x] `offset-rotate`
- [x] `offset-anchor`
- [x] `offset-position`

## transitions.ts

- [x] `transition`
- [x] `transition-property`
- [x] `transition-behavior`
- [x] `transition-duration`
- [x] `transition-delay`
- [x] `transition-timing-function` (`transition-timing`)

## animations.ts

- [x] `animation`
- [x] `animation-name`
- [x] `animation-duration`
- [x] `animation-delay`
- [x] `animation-timing-function` (`animation-timing`)
- [x] `animation-iteration-count` (`animation-iteration`)
- [x] `animation-direction`
- [x] `animation-fill-mode` (`animation-fill`)
- [x] `animation-play-state` (`animation-play`)
- [x] `animation-composition`
- [x] `animation-timeline`
- [x] `animation-range`
- [x] `animation-range-start`
- [x] `animation-range-end`

## scrolling.ts

- [x] `scroll-behavior`
- [x] `overscroll-behavior`
- [x] `overscroll-behavior-x`
- [x] `overscroll-behavior-y`
- [x] `scroll-snap-type` (`snap-type`)
- [x] `scroll-snap-align` (`snap-align`)
- [x] `scroll-snap-stop` (`snap-stop`)
- [x] `scroll-margin` (`scroll-m*`)
- [x] `scroll-padding` (`scroll-p*`)
- [x] `scrollbar-width`
- [x] `scrollbar-color`
- [x] `scrollbar-thumb` (TeaCSS: `scrollbar-color` thumb 半,可组合)
- [x] `scrollbar-track` (TeaCSS: `scrollbar-color` track 半,可组合)
- [x] `scrollbar-gutter`
- [x] `scroll-timeline-name`
- [x] `scroll-timeline-axis`
- [x] `scroll-timeline`
- [x] `view-timeline-name`
- [x] `view-timeline-axis`
- [x] `view-timeline-inset`
- [x] `view-timeline`

## tables.ts

- [x] `border-collapse` (bare `border-collapse` / `border-separate`)
- [x] `table-layout`
- [x] `caption-side`
- [x] `empty-cells` (prefix `cells-empty`)
- [x] `border-spacing`
- [x] `border-spacing-x`
- [x] `border-spacing-y`

## interactivity.ts

- [x] `appearance`
- [x] `accent-color`
- [x] `caret-color`
- [x] `color-scheme`
- [x] `cursor`
- [x] `field-sizing`
- [x] `pointer-events`
- [x] `resize`
- [x] `touch-action`
- [x] `user-select`
- [x] `user-drag`
- [x] `caret-shape`
- [x] `print-color-adjust`

## svg.ts

- [x] `fill-color`
- [x] `stroke-width`
- [x] `stroke-color`
- [x] `stroke-dasharray`
- [x] `stroke-dashoffset`
- [x] `stroke-linecap`
- [x] `stroke-linejoin`
- [x] `stroke-miterlimit`
- [x] `fill-opacity`
- [x] `stroke-opacity`
- [x] `fill-rule`
- [x] `clip-rule`
- [x] `paint-order`

## rendering.ts

- [x] `will-change`
- [x] `text-rendering`
- [x] `image-rendering`
- [x] `image-orientation`
- [x] `view-transition-name`

## a11y.ts

- [x] `forced-color-adjust`
- [x] `screen-reader` (`sr`)
</content>
</invoke>
