# `opacity`

Sets the transparency of the whole element, including its descendants.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `opacity:` | integers such as `0`, `50`, `100` become percentages; decimals such as `0.5` stay numbers; explicit percentages such as `50%`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `opacity:50`, `opacity:0.5`, `opacity:[calc(1_-_var(--muted))]` |
