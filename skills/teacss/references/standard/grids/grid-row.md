# `grid-row`

Controls grid row, one part of CSS Grid track sizing or item placement. TeaCSS exposes it through the grid-row: token prefix.

Standard category: [grids](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `grid-row:` | named forms `auto`; arbitrary CSS `[value]` (e.g. `[1/3]`, `[span_2/auto]`); variable `$name` (e.g. `$line`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `grid-row:auto`, `grid-row:[1/3]`, `grid-row:$line` |
