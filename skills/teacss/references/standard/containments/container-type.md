# `container-type`

Declares which axes of this element can be queried by container queries.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `container-type:` | named forms `normal`, `size`, `inline-size`, `scroll-state`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `container-type:normal`, `container-type:[inline-size_scroll-state]`, `container-type:size` |

## Notes

- `container-type:scroll-state`: `experimental` — CSS Conditional Rules Level 5 scroll-state containers have limited browser support.
- `container-type:[inline-size_scroll-state]`: `experimental` — CSS Conditional Rules Level 5 scroll-state containers have limited browser support.
