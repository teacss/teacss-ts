# `grid-auto-columns`

Controls grid auto columns, one part of CSS Grid track sizing or item placement. TeaCSS exposes it through the grid-auto-columns: token prefix.

Standard category: [grids](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `grid-auto-columns:` | named forms `auto`, `min`, `max`, `fr`; arbitrary CSS `[value]` (e.g. `[minmax(0,_1fr)]`); variable `$name` (e.g. `$track`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `grid-auto-columns:auto`, `grid-auto-columns:[minmax(0,_1fr)]`, `grid-auto-columns:$track` |
