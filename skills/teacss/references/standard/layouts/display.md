# `display`

Chooses the element's outer and inner layout mode, such as block, inline, flex, grid, or none. TeaCSS exposes it through the d: token prefix.

Standard category: [layouts](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `d:` | documented names (27); `inline` name group (5; e.g. `inline`, `inline-block`, `inline-flex`); `table` name group (9; e.g. `table`, `table-caption`, `table-cell`); `ruby` name group (5; e.g. `ruby`, `ruby-base`, `ruby-text`); `block`, `flex`, `grid`, `flow`, `flow-root`, `list-item`, `contents`, `none`; arbitrary CSS `[value]` (e.g. `[inline_flow-root]`); variable `$name` (e.g. `$display`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `d:block`, `d:[inline_flow-root]`, `d:$display` |

## Usage notes

`block`, `inline`, flex/grid, table, and ruby forms choose box behavior. `contents` removes the element's own box while keeping descendants; `none` removes the element from layout and painting.
