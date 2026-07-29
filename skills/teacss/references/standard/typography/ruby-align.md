# `ruby-align`

Aligns ruby annotations against their base text. TeaCSS exposes it through the ruby-align: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `ruby-align:` | named forms `start`, `center`, `space-between`, `space-around`; arbitrary CSS `[value]` (e.g. `[center]`); variable `$name` (e.g. `$align`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `ruby-align:start`, `ruby-align:[center]`, `ruby-align:$align` |
