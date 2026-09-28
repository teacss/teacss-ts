# `divide-width`

Sets the width used by divide.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `divide-x-width:`, `divide-y-width:`, `divide-inline-width:`, `divide-block-width:` | nonnegative numbers such as `0`, `1`, `2`; nonnegative lengths such as `10px`; arbitrary `[length]`; variable `$name` / `$name\|fallback` | `divide-x-width:1`, `divide-inline-width:[3px]`, `divide-block-width:$width` |

CSS-wide keywords are not accepted on this composed slot.
Each width draws only its own right, bottom, inline-end, or block-end border.
