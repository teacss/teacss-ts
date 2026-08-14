# `justify-content`

Controls justify content, positioning items or tracks along an alignment axis.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `justify-content:` | named forms `center`, `safe-center`, `start`, `end`, `flex-start`, `flex-end`, `safe-end`, `normal`, `space-between`, `space-around`, `space-evenly`, `stretch`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `justify-content:start`, `justify-content:flex-start`, `justify-content:[safe_start]` |

`start` and `end` emit those CSS values unchanged. Use the explicit
`flex-start` or `flex-end` form when flex-relative alignment is intended.
