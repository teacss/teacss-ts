# TeaCSS Workspace

TeaCSS is a Bun workspace for the core language, CLI, presets, transformers, and integration packages.

## Structure

- `packages/*`: workspace packages, including publishable packages such as `@teacss/core`, `@teacss/cli`, `@teacss/postcss`, and shared helpers used across the repo.
- `stories`: Storybook stories for workspace packages.
- `examples`: small example entrypoints and experiments.

## Commands

- `bun run start`: start Storybook on port `3000`.
- `bun run build`: build all workspace packages.
- `bun test`: run the workspace test suite.
- `bun run lint`: run Biome checks across the repository.
- `bun run typecheck`: run the TypeScript type checker from the workspace root.
- `bun run release`: run the standard Nx release flow for the workspace.

## Release

This workspace uses Nx release with a fixed version strategy, so the releasable packages listed in `nx.json` are versioned together.

- Release defaults live in `nx.json`, including the publish dist-tag.
- The release flow runs `bun test` and `bun run build` before publishing.

For the first tagged release, run `bun run release -- patch --first-release`.

## Rules coverage

Grouped by the structure of `packages/preset-standard/src/rules/`; each property entry counts as one item. See [docs/vocabulary.md](docs/vocabulary.md) for details. A checkmark means the entry has been reviewed and confirmed.

### spacings.ts
- [x] `padding`(`p*`)
- [x] `margin`(`m*`)
- [x] `space-x`
- [x] `space-y`

### sizing.ts
- [x] `width`(`w`)
- [x] `height`(`h`)
- [x] `min-width`(`min-w`)
- [x] `max-width`(`max-w`)
- [x] `min-height`(`min-h`)
- [x] `max-height`(`max-h`)
- [x] `size`
- [x] `min-size`
- [x] `max-size`
- [x] `inline-size`
- [x] `block-size`
- [x] `min-inline-size`
- [x] `max-inline-size`
- [x] `min-block-size`
- [x] `max-block-size`

### accessibility.ts
- [x] `forced-color-adjust`
- [x] `screen-reader`(`sr`)

### layouts.ts
- [x] `columns`
- [x] `column-span`
- [x] `direction`
- [x] `break-before`
- [x] `break-after`
- [x] `break-inside`
- [x] `box-decoration-break`(`box`)
- [x] `box-sizing`(bare `border-box` / `content-box`)
- [x] `display`(`d`, bare `flex` / `block` / `grid` …)
- [x] `float`
- [x] `clear`
- [x] `isolation`(`iso`)
- [x] `object-fit`(`object`)
- [x] `object-position`(`object`)
- [x] `overflow`
- [x] `overflow-x`
- [x] `overflow-y`
- [x] `position`(bare `static` / `relative` / `absolute` / `fixed` / `sticky`)
- [x] `visibility`(`vis`)
- [x] `z-index`(`z`)
- [x] `container-type`
- [x] `container-name`
- [x] `overflow-anchor`
- [x] `overflow-clip-margin`
- [x] `anchor-name`
- [x] `position-anchor`
- [x] `position-area`
- [x] `aspect-ratio`(`aspect`)
- [x] `inset`
- [x] `inset-x`
- [x] `inset-y`
- [x] `top`
- [x] `right`
- [x] `bottom`
- [x] `left`
- [x] `start`
- [x] `end`

### flexbox.ts
- [x] `flex`
- [x] `flex-direction`(bare `flex-row` / `flex-column` / `flex-*-reverse`)
- [x] `flex-wrap`(bare `flex-wrap` / `flex-nowrap` / `flex-wrap-reverse`)
- [x] `flex-basis`(`basis`)
- [x] `flex-grow`(`grow`)
- [x] `flex-shrink`(`shrink`)
- [x] `order`
- [x] `gap`
- [x] `gap-x`
- [x] `gap-y`
- [x] `grid-template-columns`(`grid-columns`)
- [x] `grid-template-rows`(`grid-rows`)
- [x] `grid-column`
- [x] `grid-column-span`
- [x] `grid-column-start`
- [x] `grid-column-end`
- [x] `grid-row`
- [x] `grid-row-span`
- [x] `grid-row-start`
- [x] `grid-row-end`
- [x] `grid-auto-flow`(`auto-flow`)
- [x] `grid-auto-columns`(`auto-columns`)
- [x] `grid-auto-rows`(`auto-rows`)
- [x] `grid-area`
- [x] `justify-content`(`justify-c`)
- [x] `justify-items`(`justify-i`)
- [x] `justify-self`(`justify-s`)
- [x] `align-content`(`align-c`)
- [x] `align-items`(`align-i`)
- [x] `align-self`(`align-s`)
- [x] `place-content`(`place-c`)
- [x] `place-items`(`place-i`)
- [x] `place-self`(`place-s`)

### fonts.ts
- [x] `font-style`(`fsy`)
- [x] `font-size`(`fsz`)
- [x] `font-weight`(`fwt`)
- [x] `font-family`(`ffm`)
- [x] `font-stretch`
- [x] `font-variant-numeric`(`font-numeric` / `fvn`, bare `tabular-nums` / `slashed-zero` …)
- [x] `font-feature-settings`(`font-feature` / `ffs`)
- [x] `font-smoothing`(`fsm`)
- [x] `font-synthesis`(`fsn`)

### texts.ts
- [x] `text-align`(`text`)
- [x] `text-transform`(`text`)
- [x] `text-wrap`(`text`)
- [x] `text-overflow`(`text`)
- [x] `text-orientation`(`text`)
- [x] `text-color`(`text`)
- [x] `text-indent`
- [x] `text-decoration-line`(`decoration-line` / `decoration`)
- [x] `text-decoration-style`(`decoration-style` / `decoration`)
- [x] `text-decoration-color`(`decoration-color` / `decoration`)
- [x] `text-decoration-thickness`(`decoration-thickness` / `decoration:auto`)
- [x] `text-underline-offset`(`underline-offset`)
- [x] `text-stroke`
- [x] `text-stroke-width`
- [x] `text-stroke-color`
- [x] `text-align-last`
- [x] `text-emphasis-style`
- [x] `text-emphasis-color`
- [x] `text-emphasis-position`
- [x] `text-emphasis`

### typography.ts
- [x] `line-height`(`line-h`)
- [x] `line-clamp`(`line-c`)
- [x] `list-style-position`(`list-style`)
- [x] `list-style-type`(`list-style`)
- [x] `list-style-image`(`list-image`)
- [x] `letter-spacing`(`lsp`)
- [x] `word-spacing`(`wsp`)
- [x] `word-break`
- [x] `overflow-wrap`
- [x] `white-space`
- [x] `vertical-align`(`align`)
- [x] `writing-mode`
- [x] `hyphens`
- [x] `counter-reset`
- [x] `counter-increment`
- [x] `counter-set`
- [x] `content-visibility`(`content-vis`)
- [x] `content`
- [x] `tab-size`(`tab`)

### backgrounds.ts
- [x] `bg-color`(`bg`)
- [x] `bg-position`(`bg`)
- [x] `bg-origin`
- [x] `bg-clip`
- [x] `bg-repeat`
- [x] `bg-image`
- [x] `bg-attach`
- [x] `bg-blend`
- [x] `bg-size`

### background-gradients.ts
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

### borders.ts
- [x] `border-width`(`border`)
- [x] `border-color`(`border`)
- [x] `border-style`(`border`)
- [x] `border-radius`(`rounded`)
- [x] `outline-width`(`outline`)
- [x] `outline-offset`
- [x] `outline-color`(`outline`)
- [x] `outline-style`(`outline`)
- [x] `divide-x`(overloaded: width / style / color)
- [x] `divide-y`(overloaded: width / style / color)
- [x] `divide-x-width` / `divide-y-width`
- [x] `divide-color`
- [x] `divide-style`
- [x] `border-image-source`
- [x] `border-image-slice`
- [x] `border-image-width`
- [x] `border-image-outset`
- [x] `border-image-repeat`
- [x] `border-image`

### effects.ts
- [x] `opacity`(`op`)
- [x] `mix-blend-mode`(`mix-blend`)

### shadow.ts
- [x] `box-shadow`(`shadow`)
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

### masks.ts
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

### mask-gradients.ts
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

### filters.ts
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

### transforms.ts
- [x] `translate`
- [x] `rotate`
- [x] `scale`
- [x] `skew`(`skew-x` / `skew-y`)
- [x] `backface-visibility`(`backface-vis`)
- [x] `perspective`
- [x] `perspective-origin`
- [x] `transform-origin`
- [x] `transform-box`
- [x] `transform-style`
- [x] `transform`
- [x] `zoom`

### transitions.ts
- [x] `transition`
- [x] `transition-property`(`property`)
- [x] `transition-behavior`
- [x] `transition-duration`(`duration`)
- [x] `transition-delay`(`delay`)
- [x] `transition-timing-function`(`timing`)

### animations.ts
- [x] `animation`
- [x] `animation-name`
- [x] `animation-duration`
- [x] `animation-delay`
- [x] `animation-timing-function`(`animation-timing`)
- [x] `animation-iteration-count`(`animation-count`)
- [x] `animation-direction`
- [x] `animation-fill-mode`(`animation-fill`)
- [x] `animation-play-state`(`animation-play`)
- [x] `animation-composition`
- [x] `animation-timeline`
- [x] `animation-range`
- [x] `animation-range-start`
- [x] `animation-range-end`

### tables.ts
- [x] `border-collapse`(bare `border-collapse` / `border-separate`)
- [x] `table-layout`
- [x] `caption-side`
- [x] `empty-cells`(prefix `cells-empty`)
- [x] `border-spacing`(`bsp`)
- [x] `border-spacing-x`(`bsp-x`)
- [x] `border-spacing-y`(`bsp-y`)

### svg.ts
- [x] `fill`
- [x] `stroke-width`(`stroke`)
- [x] `stroke-color`(`stroke`)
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

### interactivity.ts
- [x] `appearance`
- [x] `accent-color`(`accent`)
- [x] `caret-color`(`caret`)
- [x] `color-scheme`(`scheme`)
- [x] `cursor`
- [x] `field-sizing`
- [x] `pointer-events`
- [x] `resize`
- [x] `touch-action`
- [x] `user-select`
- [x] `user-drag`
- [x] `caret-shape`
- [x] `print-color-adjust`

### optimization.ts
- [x] `will-change`
- [x] `contain`
- [x] `text-rendering`
- [x] `image-rendering`

### scroll.ts
- [x] `scroll-behavior`(`scroll`)
- [x] `overscroll-behavior`(`overscroll`)
- [x] `overscroll-behavior-x`(`overscroll-x`)
- [x] `overscroll-behavior-y`(`overscroll-y`)
- [x] `scroll-snap-type`(`snap-type`)
- [x] `scroll-snap-align`(`snap-align`)
- [x] `scroll-snap-stop`(`snap-stop`)
- [x] `scroll-margin`(`scroll-m*`)
- [x] `scroll-padding`(`scroll-p*`)
- [x] `scrollbar-width`(`scrollbar`)
- [x] `scrollbar-color`(`scrollbar`)
- [x] `scrollbar-gutter`
- [x] `scroll-timeline-name`
- [x] `scroll-timeline-axis`
- [x] `scroll-timeline`
- [x] `view-timeline-name`
- [x] `view-timeline-axis`
- [x] `view-timeline-inset`
- [x] `view-timeline`

### variable.ts
- [x] `$name:value` (custom property definition / value-side reference)

## License

MIT © BILLGO. See LICENSE for details.
