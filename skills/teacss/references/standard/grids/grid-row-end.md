# `grid-row-end`

Controls grid row end, one part of CSS Grid track sizing or item placement. TeaCSS exposes it through the grid-row-end: token prefix.

Standard category: [grids](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `grid-row-end:` | named forms `auto`; numbers such as `1`, `3`, `-1`; arbitrary CSS `[value]` (e.g. `[span_2]`); variable `$name` (e.g. `$line`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `grid-row-end:1`, `grid-row-end:[span_2]`, `grid-row-end:$line` |
