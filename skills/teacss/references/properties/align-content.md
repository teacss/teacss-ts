# `align-content`

Controls align content, positioning items or tracks along an alignment axis.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `alc:` | named forms `center`, `start`, `end`, `flex-start`, `flex-end`, `normal`, `space-between`, `space-around`, `space-evenly`, `baseline`, `stretch`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `alc:start`, `alc:flex-start`, `alc:[safe_center]` |

`start` and `end` emit those CSS values unchanged. Use the explicit
`flex-start` or `flex-end` form when flex-relative alignment is intended.
