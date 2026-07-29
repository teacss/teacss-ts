# `ruby-position`

Places ruby annotation text above, below, alternate, or between base characters. TeaCSS exposes it through the ruby-position: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `ruby-position:` | named forms `alternate`, `over`, `under`, `inter-character`; arbitrary CSS `[value]` (e.g. `[alternate_under]`); variable `$name` (e.g. `$position`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `ruby-position:alternate`, `ruby-position:[alternate_under]`, `ruby-position:$position` |
