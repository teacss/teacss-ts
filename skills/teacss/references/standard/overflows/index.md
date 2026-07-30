# Standard: overflows

This category contains 5 focused property references. Stable, direct rules are the default; the Notes column shows exceptions.

| Property | Public forms | Notes |
| --- | --- | --- |
| [`overflow`](overflow.md) | `overflow:`, `overflow-x:`, `overflow-y:`, `overflow-a:`, `overflow-c:` | — |
| [`overflow-anchor`](overflow-anchor.md) | `overflow-anchor:` | — |
| [`overflow-clip-margin`](overflow-clip-margin.md) | `overflow-m:`, `overflow-m-x:`, `overflow-m-y:`, `overflow-m-a:`, `overflow-m-c:`, `overflow-m-t:`, `overflow-m-r:`, `overflow-m-b:`, `overflow-m-l:`, `overflow-m-s:`, `overflow-m-e:`, `overflow-m-u:`, `overflow-m-n:` | — |
| [`text-overflow`](text-overflow.md) | `text-overflow:` | `mixed` |
| [`line-clamp`](line-clamp.md) | `line-clamp:` | `advanced`, `composite`, `browser-gated` |

## Truncation composition

`text-overflow:clip` and `text-overflow:ellipsis` only choose the overflow marker. Visible truncation also needs a constrained inline size, clipped or hidden overflow, and no wrapping.

`text-overflow:truncate` is a utilities-layer composite that emits `overflow:hidden; text-overflow:ellipsis; white-space:nowrap`. It still needs a shrinkable or constrained width. The bare `truncate` shortcut emits the same declarations in the shortcuts layer, but it is a different public token; there is no `text-truncate` utility.

`line-clamp:N` is a multi-line compatibility composite that writes overflow, legacy WebKit box display and orientation, and the clamp count. Prefer `text-overflow:truncate` for exactly one line, and keep the complete content available to assistive technology.

Examples: `text-overflow:truncate w:full max-w:[260px]` and `line-clamp:3 max-w:[250px]`.

[Back to the Standard property index](../index.md).
