# `grid-column-start`

Controls grid column start, one part of CSS Grid track sizing or item placement. TeaCSS exposes it through the grid-column-start: token prefix.

Standard category: [grids](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `grid-column-start:` | named forms `auto`; numbers such as `1`, `2`, `-1`; arbitrary CSS `[value]` (e.g. `[span_2]`); variable `$name` (e.g. `$line`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `grid-column-start:1`, `grid-column-start:[span_2]`, `grid-column-start:$line` |
