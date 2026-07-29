# Standard: overflows

This category contains 5 focused property references. Open only the property needed for the current task.

## Truncation composition

`text-overflow:clip` and `text-overflow:ellipsis` only choose the overflow marker. Visible truncation also needs a constrained inline size, clipped or hidden overflow, and no wrapping.

`text-overflow:truncate` is a utilities-layer composite that emits `overflow:hidden; text-overflow:ellipsis; white-space:nowrap`. It still needs a shrinkable or constrained width. The bare `truncate` shortcut emits the same declarations in the shortcuts layer, but it is a different public token; there is no `text-truncate` utility.

`line-clamp:N` is a multi-line compatibility composite that writes overflow, legacy WebKit box display and orientation, and the clamp count. Prefer `text-overflow:truncate` for exactly one line, and keep the complete content available to assistive technology.

Examples: `text-overflow:truncate w:full max-w:[260px]` and `line-clamp:3 max-w:[250px]`.

| Property | Tier | Kind |
| --- | --- | --- |
| [`overflow`](overflow.md) | `stable` | `direct` |
| [`overflow-anchor`](overflow-anchor.md) | `stable` | `direct` |
| [`overflow-clip-margin`](overflow-clip-margin.md) | `stable` | `direct` |
| [`text-overflow`](text-overflow.md) | `stable` | `mixed` |
| [`line-clamp`](line-clamp.md) | `advanced` | `composite` |

[Back to the Standard property index](../index.md).
