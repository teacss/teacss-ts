# Standard: scrollbars

This category contains 5 focused property references. Stable, direct rules are the default; the Notes column shows exceptions.

| Property | Public forms | Notes |
| --- | --- | --- |
| [`scrollbar-width`](scrollbar-width.md) | `scrollbar-width:` | — |
| [`scrollbar-color`](scrollbar-color.md) | `scrollbar-color:` | — |
| [`scrollbar-thumb`](scrollbar-thumb.md) | `scrollbar-thumb:` | `composer` |
| [`scrollbar-track`](scrollbar-track.md) | `scrollbar-track:` | `composer` |
| [`scrollbar-gutter`](scrollbar-gutter.md) | `scrollbar-gutter:` | — |

## Element and value model

Put scrollbar classes on the element that actually scrolls. These utilities write the standard element-level `scrollbar-*` properties; they do not generate or rewrite `::-webkit-scrollbar*` pseudo-elements.

`scrollbar-color:` accepts a complete W3C value: `auto`, a bracketed two-color pair ordered thumb then track, a complete variable, or a CSS-wide keyword. It does not accept one palette color. To choose the colors independently, combine `scrollbar-thumb:*` and `scrollbar-track:*`; their internal variables emit one `scrollbar-color`, and a missing side falls back to transparent.

Scrollbar appearance varies by browser and by platforms that use overlay scrollbars. `scrollbar-width:none` hides the scrollbar UI but leaves the element scrollable.

Example: `overflow-y:auto scrollbar-width:thin scrollbar-thumb:teal-500 scrollbar-track:teal-100`. Complete-value form: `scrollbar-color:[#0f766e_#ccfbf1]`.

[Back to the Standard property index](../index.md).
