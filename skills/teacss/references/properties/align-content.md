# `align-content`

Controls align content, positioning items or tracks along an alignment axis.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `align-content:` | named forms `center`, `start`, `end`, `flex-start`, `flex-end`, `normal`, `space-between`, `space-around`, `space-evenly`, `baseline`, `stretch`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `align-content:start`, `align-content:flex-start`, `align-content:[safe_center]` |

`start` and `end` emit those CSS values unchanged. Use the explicit
`flex-start` or `flex-end` form when flex-relative alignment is intended.
