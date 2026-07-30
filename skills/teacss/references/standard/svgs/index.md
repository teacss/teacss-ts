# Standard: svgs

This category contains 16 focused property references. Stable, direct rules are the default; the Notes column shows exceptions.

| Property | Public forms | Notes |
| --- | --- | --- |
| [`fill-color`](fill-color.md) | `fill-color:` | — |
| [`fill-opacity`](fill-opacity.md) | `fill-opacity:` | — |
| [`fill-rule`](fill-rule.md) | `fill-rule:` | — |
| [`stroke-color`](stroke-color.md) | `stroke-color:` | — |
| [`stroke-width`](stroke-width.md) | `stroke-width:` | — |
| [`stroke-opacity`](stroke-opacity.md) | `stroke-opacity:` | — |
| [`stroke-dasharray`](stroke-dasharray.md) | `stroke-dasharray:` | — |
| [`stroke-dashoffset`](stroke-dashoffset.md) | `stroke-dashoffset:` | — |
| [`stroke-linecap`](stroke-linecap.md) | `stroke-linecap:` | — |
| [`stroke-linejoin`](stroke-linejoin.md) | `stroke-linejoin:` | — |
| [`stroke-miterlimit`](stroke-miterlimit.md) | `stroke-miterlimit:` | — |
| [`clip-rule`](clip-rule.md) | `clip-rule:` | — |
| [`paint-order`](paint-order.md) | `paint-order:` | — |
| [`marker-start`](marker-start.md) | `marker-start:` | — |
| [`marker-mid`](marker-mid.md) | `marker-mid:` | — |
| [`marker-end`](marker-end.md) | `marker-end:` | — |

## Paint boundaries

`fill-color:*` and `stroke-color:*` are color-only utilities. Each accepts one color and writes the CSS `fill` or `stroke` property. Palette colors, CSS colors, `current` → `currentColor`, variables, arbitrary colors, and `/NN` opacity are supported where the focused property page says so.

These color aliases do not accept `none`, `url(#paint-server)`, or paint/color lists; use an SVG attribute or authored CSS for those values. Stroke geometry does not create visible paint by itself, so pair it with `stroke-color:` and `stroke-width:`. Add `fill-color:transparent` when the shape should remain hollow.

`marker-start:`, `marker-mid:`, and `marker-end:` only reference an existing `<marker id>`; they do not create `<defs>` or marker resources.

Example: put `text-color:teal-700` on the parent and use `fill-color:transparent stroke-color:current stroke-width:2` on the path.

[Back to the Standard property index](../index.md).
