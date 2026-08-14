# `align-self`

Controls align self, positioning items or tracks along an alignment axis.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `align-self:` | named forms `auto`, `center`, `safe-center`, `start`, `end`, `flex-start`, `flex-end`, `safe-end`, `baseline`, `last`, `stretch`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `align-self:start`, `align-self:flex-start`, `align-self:[self-start]` |

`start` and `end` emit those CSS values unchanged. Use the explicit
`flex-start` or `flex-end` form when flex-relative alignment is intended.
