# `overscroll-behavior`

Controls whether scroll gestures chain to a parent scroller when this scroller reaches an edge.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `overscroll-behavior:`, `overscroll-behavior-x:`, `overscroll-behavior-y:`, `overscroll-behavior-inline:`, `overscroll-behavior-block:` | named forms `auto`, `contain`, `none`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `overscroll-behavior:contain`, `overscroll-behavior-x:none`, `overscroll-behavior-inline:auto` |

Every form spells the CSS property out, so the logical axes are
`overscroll-behavior-inline:` and `overscroll-behavior-block:`, not the `a` / `c`
direction codes used by positional families such as `scroll-m-*`.
