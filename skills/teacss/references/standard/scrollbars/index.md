# Standard: scrollbars

This category contains 5 focused property references. Open only the property needed for the current task.

## Element and value model

Put scrollbar classes on the element that actually scrolls. These utilities write the standard element-level `scrollbar-*` properties; they do not generate or rewrite `::-webkit-scrollbar*` pseudo-elements.

`scrollbar-color:` accepts a complete W3C value: `auto`, a bracketed two-color pair ordered thumb then track, a complete variable, or a CSS-wide keyword. It does not accept one palette color. To choose the colors independently, combine `scrollbar-thumb:*` and `scrollbar-track:*`; their internal variables emit one `scrollbar-color`, and a missing side falls back to transparent.

Scrollbar appearance varies by browser and by platforms that use overlay scrollbars. `scrollbar-width:none` hides the scrollbar UI but leaves the element scrollable.

Example: `overflow-y:auto scrollbar-width:thin scrollbar-thumb:teal-500 scrollbar-track:teal-100`. Complete-value form: `scrollbar-color:[#0f766e_#ccfbf1]`.

| Property | Tier | Kind |
| --- | --- | --- |
| [`scrollbar-width`](scrollbar-width.md) | `stable` | `direct` |
| [`scrollbar-color`](scrollbar-color.md) | `stable` | `direct` |
| [`scrollbar-thumb`](scrollbar-thumb.md) | `stable` | `composer` |
| [`scrollbar-track`](scrollbar-track.md) | `stable` | `composer` |
| [`scrollbar-gutter`](scrollbar-gutter.md) | `stable` | `direct` |

[Back to the Standard property index](../index.md).
