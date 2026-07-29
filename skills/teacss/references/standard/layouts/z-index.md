# `z-index`

Controls stacking order for positioned and overlapping elements. TeaCSS exposes it through the z-index: token prefix.

Standard category: [layouts](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `z-index:` | named forms `auto`; numbers such as `1`, `10`, `100`; arbitrary CSS `[value]` (e.g. `[5]`); variable `$name` (e.g. `$layer`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `z-index:auto`, `z-index:[5]`, `z-index:$layer` |
