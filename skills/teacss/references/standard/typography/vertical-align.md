# `vertical-align`

Aligns an inline-level or table-cell box relative to its line or table row. TeaCSS exposes it through the vertical-align: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `vertical-align:` | named forms `baseline`, `sub`, `super`, `text-top`, `text-bottom`, `middle`, `top`, `bottom`; percentages such as `50%`; lengths such as `10px`, `-0.2em`; arbitrary CSS `[value]` (e.g. `[middle]`); variable `$name` (e.g. `$verticalAlign`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `vertical-align:baseline`, `vertical-align:[middle]`, `vertical-align:$verticalAlign` |
