# `grid-area`

Controls grid area, one part of CSS Grid track sizing or item placement. TeaCSS exposes it through the grid-area: token prefix.

Standard category: [grids](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `grid-area:` | named forms `auto`; arbitrary CSS `[value]` (e.g. `[1/1/2/3]`, `[a]`); variable `$name` (e.g. `$area`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `grid-area:auto`, `grid-area:[1/1/2/3]`, `grid-area:$area` |
