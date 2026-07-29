# Standard: svgs

This category contains 16 focused property references. Open only the property needed for the current task.

## Paint boundaries

`fill-color:*` and `stroke-color:*` are color-only utilities. Each accepts one color and writes the CSS `fill` or `stroke` property. Palette colors, CSS colors, `current` → `currentColor`, variables, arbitrary colors, and `/NN` opacity are supported where the focused property page says so.

These color aliases do not accept `none`, `url(#paint-server)`, or paint/color lists; use an SVG attribute or authored CSS for those values. Stroke geometry does not create visible paint by itself, so pair it with `stroke-color:` and `stroke-width:`. Add `fill-color:transparent` when the shape should remain hollow.

`marker-start:`, `marker-mid:`, and `marker-end:` only reference an existing `<marker id>`; they do not create `<defs>` or marker resources.

Example: put `text-color:teal-700` on the parent and use `fill-color:transparent stroke-color:current stroke-width:2` on the path.

| Property | Tier | Kind |
| --- | --- | --- |
| [`fill-color`](fill-color.md) | `stable` | `direct` |
| [`fill-opacity`](fill-opacity.md) | `stable` | `direct` |
| [`fill-rule`](fill-rule.md) | `stable` | `direct` |
| [`stroke-color`](stroke-color.md) | `stable` | `direct` |
| [`stroke-width`](stroke-width.md) | `stable` | `direct` |
| [`stroke-opacity`](stroke-opacity.md) | `stable` | `direct` |
| [`stroke-dasharray`](stroke-dasharray.md) | `stable` | `direct` |
| [`stroke-dashoffset`](stroke-dashoffset.md) | `stable` | `direct` |
| [`stroke-linecap`](stroke-linecap.md) | `stable` | `direct` |
| [`stroke-linejoin`](stroke-linejoin.md) | `stable` | `direct` |
| [`stroke-miterlimit`](stroke-miterlimit.md) | `stable` | `direct` |
| [`clip-rule`](clip-rule.md) | `stable` | `direct` |
| [`paint-order`](paint-order.md) | `stable` | `direct` |
| [`marker-start`](marker-start.md) | `stable` | `direct` |
| [`marker-mid`](marker-mid.md) | `stable` | `direct` |
| [`marker-end`](marker-end.md) | `stable` | `direct` |

[Back to the Standard property index](../index.md).
