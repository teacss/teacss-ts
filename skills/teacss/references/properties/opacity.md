# `opacity`

Sets the transparency of the whole element, including its descendants.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `opacity:` | every bare CSS number, including decimals and exponent notation, uses the percentage scale; explicit percentages; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `opacity:50`, `opacity:0.5`, `opacity:1e2`, `opacity:[0.5]` |

Use brackets for a native unitless alpha factor. For example, `opacity:[0.5]`
is native `0.5`, while the compact bare form `opacity:0.5` is `0.5%`.
