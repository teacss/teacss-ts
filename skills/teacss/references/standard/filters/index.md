# Standard: filters

This category contains 25 focused property references. Open only the property needed for the current task.

## Composition

Foreground component utilities compose into one fixed pipeline: blur → brightness → contrast → grayscale → hue-rotate → invert → opacity → saturate → sepia → drop-shadow. Backdrop components use the same order without drop-shadow. Class order does not reorder these functions; use `filter:[…]` or `backdrop-filter:[…]` when an exact authored order is required.

`filter:none`, `filter:[…]`, and `filter:$value` are complete foreground pipelines. Within one `cn()` scope, a later complete form replaces earlier foreground components, while a later component starts the Standard composed pipeline again. `backdrop-filter:*` follows the same rule independently. The bare `filter` and `backdrop-filter` tokens are not provided.

`filter-opacity:` and `backdrop-opacity:` insert CSS `opacity()` at their fixed pipeline positions. They affect the intermediate filtered image, not the element-level `opacity` property.

Use `drop-shadow:` for an alpha-aware shadow on icons, clipped shapes, and transparent images; use `shadow:` for the element box. `color-interpolation-filters:`, `flood-color:`, `flood-opacity:`, and `lighting-color:` target SVG filter primitives and do not join either CSS filter pipeline.

Examples: `blur:3x brightness:150 saturate:150`, `filter:[brightness(1.5)_blur(8px)]`, and `backdrop-blur:4x backdrop-saturate:150`.

| Property | Tier | Kind |
| --- | --- | --- |
| [`blur`](blur.md) | `stable` | `composer` |
| [`brightness`](brightness.md) | `stable` | `composer` |
| [`contrast`](contrast.md) | `stable` | `composer` |
| [`grayscale`](grayscale.md) | `stable` | `composer` |
| [`invert`](invert.md) | `stable` | `composer` |
| [`filter-opacity`](filter-opacity.md) | `stable` | `composer` |
| [`saturate`](saturate.md) | `stable` | `composer` |
| [`sepia`](sepia.md) | `stable` | `composer` |
| [`hue-rotate`](hue-rotate.md) | `stable` | `composer` |
| [`drop-shadow`](drop-shadow.md) | `stable` | `composer` |
| [`filter`](filter.md) | `stable` | `direct` |
| [`backdrop-blur`](backdrop-blur.md) | `stable` | `composer` |
| [`backdrop-brightness`](backdrop-brightness.md) | `stable` | `composer` |
| [`backdrop-contrast`](backdrop-contrast.md) | `stable` | `composer` |
| [`backdrop-grayscale`](backdrop-grayscale.md) | `stable` | `composer` |
| [`backdrop-invert`](backdrop-invert.md) | `stable` | `composer` |
| [`backdrop-saturate`](backdrop-saturate.md) | `stable` | `composer` |
| [`backdrop-sepia`](backdrop-sepia.md) | `stable` | `composer` |
| [`backdrop-hue-rotate`](backdrop-hue-rotate.md) | `stable` | `composer` |
| [`backdrop-opacity`](backdrop-opacity.md) | `stable` | `composer` |
| [`backdrop-filter`](backdrop-filter.md) | `stable` | `direct` |
| [`color-interpolation-filters`](color-interpolation-filters.md) | `stable` | `direct` |
| [`flood-color`](flood-color.md) | `stable` | `direct` |
| [`flood-opacity`](flood-opacity.md) | `stable` | `direct` |
| [`lighting-color`](lighting-color.md) | `stable` | `direct` |

[Back to the Standard property index](../index.md).
