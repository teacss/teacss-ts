# W3C Property Coverage

Coverage snapshot: 2026-07-15

W3C properties: 725

TeaCSS provided: 572

Treat the [Standard property index](standard/index.md) as the current support whitelist. Open a focused property file for prefixes, value families, escape hatches, status, and examples. Do not invent a TeaCSS token from a W3C property name.

## Summary

| Measure | Count | Meaning |
| --- | ---: | --- |
| Supported | 572 | Implemented as a direct, alias, composite, or compatibility utility |
| Direct | 567 | TeaCSS maps a focused utility to the property |
| Alias | 2 | TeaCSS uses a deliberately different, documented prefix |
| Composite | 2 | One utility coordinates multiple declarations |
| Compatibility | 1 | A utility intentionally bridges a compatibility pattern |
| Planned | 6 | Reserved for future work; no current utility should be emitted |
| Unsupported | 146 | Intentionally not provided by the current Standard preset |
| Pending | 1 | Coverage decision is not yet settled |
| W3C modules | 85 | Source modules included in the snapshot |

Directly supported properties are represented by focused Standard files instead of being copied into a second matrix.

## Special supported mappings

| W3C property | Relation | TeaCSS syntax |
| --- | --- | --- |
| `clip` | `composite` | `sr:` |
| `-webkit-line-clamp` | `compatibility` | `line-clamp:` |
| `line-clamp` | `composite` | `line-clamp:` |
| `fill` | `alias` | `fill-color:` |
| `stroke` | `alias` | `stroke-color:` |

TeaCSS `fill-color:` and `stroke-color:` are aliases for the CSS `fill` and `stroke` properties. The separate draft properties named `fill-color` and `stroke-color` remain unsupported.

Planned, pending, and unsupported properties below have no current Standard token. Do not generate them; choose an existing focused utility, arbitrary authored CSS outside the Standard vocabulary, or wait for implementation.

## Planned (6)

- `css-borders-4`: `box-shadow`, `box-shadow-blur`, `box-shadow-color`, `box-shadow-offset`, `box-shadow-position`, `box-shadow-spread`

## Pending (1)

- `css-link-params-1`: `link-parameters`

## Unsupported (146)

- `2011`: `azimuth`, `elevation`, `pitch`, `pitch-range`, `play-during`, `richness`, `speak-header`, `speak-numeral`, `speak-punctuation`, `speech-rate`, `stress`, `volume`
- `css-anchor-position-1`: `position-try-fallbacks`, `position-try-order`
- `css-backgrounds-4`: `background`, `background-position-block`, `background-position-inline`, `background-position-x`, `background-position-y`, `background-repeat-block`, `background-repeat-inline`, `background-repeat-x`, `background-repeat-y`, `background-tbd`
- `css-borders-4`: `border-block-clip`, `border-block-end-clip`, `border-block-end-radius`, `border-block-start-clip`, `border-block-start-radius`, `border-bottom-clip`, `border-bottom-radius`, `border-clip`, `border-inline-clip`, `border-inline-end-clip`, `border-inline-end-radius`, `border-inline-start-clip`, `border-inline-start-radius`, `border-left-clip`, `border-left-radius`, `border-limit`, `border-right-clip`, `border-right-radius`, `border-top-clip`, `border-top-radius`
- `css-box-4`: `margin-trim`
- `css-break-4`: `margin-break`
- `css-cascade-5`: `all`
- `css-color-adjust-1`: `color-adjust`
- `css-conditional-5`: `container`
- `css-flexbox-1`: `flex-flow`
- `css-fonts-4`: `font`, `font-synthesis`, `font-synthesis-position`, `font-variant`, `font-width`
- `css-forms-1`: `input-security`, `slider-orientation`
- `css-gaps-1`: `column-rule-inset-cap-end`, `column-rule-inset-cap-start`, `column-rule-inset-junction-end`, `column-rule-inset-junction-start`, `row-rule-inset-cap-end`, `row-rule-inset-cap-start`, `row-rule-inset-junction-end`, `row-rule-inset-junction-start`
- `css-grid-2`: `grid`, `grid-template`
- `css-grid-3`: `flow-tolerance`, `item-cross`, `item-direction`, `item-flow`, `item-pack`, `item-track`, `item-wrap`
- `css-image-animation-1`: `image-animation`
- `css-images-3`: `image-orientation`
- `css-inline-3`: `text-box`
- `css-lists-3`: `list-style`
- `css-masking-1`: `mask`, `mask-border`, `mask-border-mode`, `mask-border-outset`, `mask-border-repeat`, `mask-border-slice`, `mask-border-source`, `mask-border-width`
- `css-overflow-4`: `block-ellipsis`, `continue`, `max-lines`
- `css-page-floats-3`: `float-defer`, `float-offset`, `float-reference`
- `css-position-4`: `overlay`
- `css-regions-1`: `flow-from`, `flow-into`, `region-fragment`
- `css-scroll-snap-2`: `scroll-start-target`
- `css-sizing-4`: `contain-intrinsic-size`, `frame-sizing`
- `css-speech-1`: `cue`, `pause`, `rest`, `speak-as`
- `css-template-3`: `chains`, `flow`
- `css-text-4`: `hanging-punctuation`
- `css-text-decor-3`: `text-decoration`
- `css-text-decor-4`: `text-decoration-inset`, `text-decoration-skip`, `text-decoration-skip-inset`
- `css-ui-4`: `caret`, `interest-delay`
- `css-writing-modes-3`: `glyph-orientation-vertical`
- `css2`: `page-break-after`, `page-break-before`, `page-break-inside`, `property-name`
- `fill-stroke-3`: `fill-break`, `fill-color`, `fill-image`, `fill-origin`, `fill-position`, `fill-repeat`, `fill-size`, `stroke-align`, `stroke-break`, `stroke-color`, `stroke-dash-corner`, `stroke-dash-justify`, `stroke-image`, `stroke-origin`, `stroke-position`, `stroke-repeat`, `stroke-size`
- `motion-1`: `offset`
- `scroll-animations-1`: `animation-range`, `scroll-timeline`, `view-timeline`
- `svg-markers`: `marker`, `marker-knockout-left`, `marker-knockout-right`, `marker-pattern`, `marker-segment`
- `svg-strokes`: `stroke-alignment`, `stroke-dashadjust`, `stroke-dashcorner`
