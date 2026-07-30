# Standard: filters

This category contains 25 focused property references. Stable, direct rules are the default; the Notes column shows exceptions.

| Property | Public forms | Notes |
| --- | --- | --- |
| [`blur`](blur.md) | `blur:` | `composer` |
| [`brightness`](brightness.md) | `brightness:` | `composer` |
| [`contrast`](contrast.md) | `contrast:` | `composer` |
| [`grayscale`](grayscale.md) | `grayscale:` | `composer` |
| [`invert`](invert.md) | `invert:` | `composer` |
| [`filter-opacity`](filter-opacity.md) | `filter-opacity:` | `composer` |
| [`saturate`](saturate.md) | `saturate:` | `composer` |
| [`sepia`](sepia.md) | `sepia:` | `composer` |
| [`hue-rotate`](hue-rotate.md) | `hue-rotate:` | `composer` |
| [`drop-shadow`](drop-shadow.md) | `drop-shadow:` | `composer` |
| [`filter`](filter.md) | `filter:` | — |
| [`backdrop-blur`](backdrop-blur.md) | `backdrop-blur:` | `composer` |
| [`backdrop-brightness`](backdrop-brightness.md) | `backdrop-brightness:` | `composer` |
| [`backdrop-contrast`](backdrop-contrast.md) | `backdrop-contrast:` | `composer` |
| [`backdrop-grayscale`](backdrop-grayscale.md) | `backdrop-grayscale:` | `composer` |
| [`backdrop-invert`](backdrop-invert.md) | `backdrop-invert:` | `composer` |
| [`backdrop-saturate`](backdrop-saturate.md) | `backdrop-saturate:` | `composer` |
| [`backdrop-sepia`](backdrop-sepia.md) | `backdrop-sepia:` | `composer` |
| [`backdrop-hue-rotate`](backdrop-hue-rotate.md) | `backdrop-hue-rotate:` | `composer` |
| [`backdrop-opacity`](backdrop-opacity.md) | `backdrop-opacity:` | `composer` |
| [`backdrop-filter`](backdrop-filter.md) | `backdrop-filter:` | — |
| [`color-interpolation-filters`](color-interpolation-filters.md) | `color-interpolation-filters:` | — |
| [`flood-color`](flood-color.md) | `flood-color:` | — |
| [`flood-opacity`](flood-opacity.md) | `flood-opacity:` | — |
| [`lighting-color`](lighting-color.md) | `lighting-color:` | — |

## Composition

Foreground component utilities compose into one fixed pipeline: blur → brightness → contrast → grayscale → hue-rotate → invert → opacity → saturate → sepia → drop-shadow. Backdrop components use the same order without drop-shadow. Class order does not reorder these functions; use `filter:[…]` or `backdrop-filter:[…]` when an exact authored order is required.

`filter:none`, `filter:[…]`, and `filter:$value` are complete foreground pipelines. Within one `cn()` scope, a later complete form replaces earlier foreground components, while a later component starts the Standard composed pipeline again. `backdrop-filter:*` follows the same rule independently. The bare `filter` and `backdrop-filter` tokens are not provided.

`filter-opacity:` and `backdrop-opacity:` insert CSS `opacity()` at their fixed pipeline positions. They affect the intermediate filtered image, not the element-level `opacity` property.

Use `drop-shadow:` for an alpha-aware shadow on icons, clipped shapes, and transparent images; use `shadow:` for the element box. `color-interpolation-filters:`, `flood-color:`, `flood-opacity:`, and `lighting-color:` target SVG filter primitives and do not join either CSS filter pipeline.

Examples: `blur:3x brightness:150 saturate:150`, `filter:[brightness(1.5)_blur(8px)]`, and `backdrop-blur:4x backdrop-saturate:150`.

[Back to the Standard property index](../index.md).
