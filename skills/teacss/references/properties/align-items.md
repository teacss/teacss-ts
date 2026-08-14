# `align-items`

Controls align items, positioning items or tracks along an alignment axis.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `align-items:` | named forms `center`, `safe-center`, `start`, `end`, `flex-start`, `flex-end`, `safe-end`, `baseline`, `last`, `stretch`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `align-items:start`, `align-items:flex-start`, `align-items:[unsafe_end]` |

`start` and `end` emit those CSS values unchanged. Use the explicit
`flex-start` or `flex-end` form when flex-relative alignment is intended.
