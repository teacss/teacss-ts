# `grid-areas`

Controls grid areas, one part of CSS Grid track sizing or item placement. TeaCSS exposes it through the grid-areas: token prefix.

Standard category: [grids](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `grid-areas:` | named forms `none`; arbitrary CSS `[value]` (e.g. `[quoted:a_a]`); variable `$name` (e.g. `$layout`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `grid-areas:none`, `grid-areas:[quoted:a_a]`, `grid-areas:$layout` |
