# `grid-rows`

Controls grid rows, one part of CSS Grid track sizing or item placement. TeaCSS exposes it through the grid-rows: token prefix.

Standard category: [grids](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `grid-rows:` | named forms `none`, `subgrid`, `stretch`; numbers such as `1`, `2`, `3`; arbitrary CSS `[value]` (e.g. `[auto_1fr]`); variable `$name` (e.g. `$tracks`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `grid-rows:none`, `grid-rows:[auto_1fr]`, `grid-rows:$tracks` |
