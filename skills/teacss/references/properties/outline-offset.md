# `outline-offset`

Moves the outline inward or outward from the border edge.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `outline-offset:` | numbers such as `0`, `1`, `-2`; lengths such as `10px`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `outline-offset:0`, `outline-offset:-1`, `outline-offset:$distance` |
| `outline-offset:[value]` | structurally valid raw CSS | `outline-offset:[calc(1px_+_2px)]`, `outline-offset:[10%]` |

Bare percentages are unmatched because CSS `outline-offset` accepts a length, not a percentage. Brackets are the raw escape hatch and leave support validation to the renderer.
