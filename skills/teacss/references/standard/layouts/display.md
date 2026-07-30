# `display`

Chooses the element's outer and inner layout mode, such as block, inline, flex, grid, or none.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `d:` | documented names (27); `inline` name group (5; e.g. `inline`, `inline-block`, `inline-flex`); `table` name group (9; e.g. `table`, `table-caption`, `table-cell`); `ruby` name group (5; e.g. `ruby`, `ruby-base`, `ruby-text`); `block`, `flex`, `grid`, `flow`, `flow-root`, `list-item`, `contents`, `none`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `d:block`, `d:[inline_flow-root]`, `d:$display` |

## Usage notes

`block`, `inline`, flex/grid, table, and ruby forms choose box behavior. `contents` removes the element's own box while keeping descendants; `none` removes the element from layout and painting.
