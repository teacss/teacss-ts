# `display`

Chooses the element's outer and inner layout mode, such as block, inline, flex, grid, or none.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `d:` | named forms `block`, `inline`, `inline-block`, `inline-flex`, `inline-grid`, `inline-table`, `flex`, `grid`, `table`, `table-caption`, `table-cell`, `table-column`, `table-column-group`, `table-footer-group`, `table-header-group`, `table-row`, `table-row-group`, `flow`, `flow-root`, `ruby`, `ruby-base`, `ruby-text`, `ruby-base-container`, `ruby-text-container`, `list-item`, `contents`, `none`, `run-in`, `math`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `d:block`, `d:inline-flex`, `d:[inline_flow-root]` |

## Usage notes

`block`, `inline`, flex/grid, table, and ruby forms choose box behavior. `contents` removes the element's own box while keeping descendants; `none` removes the element from layout and painting.
