# `ruby-overhang`

Controls whether ruby annotation text may overhang adjacent base text. TeaCSS exposes it through the ruby-overhang: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `ruby-overhang:` | named forms `auto`, `spaces`, `none`; arbitrary CSS `[value]` (e.g. `[auto]`); variable `$name` (e.g. `$overhang`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `ruby-overhang:auto`, `ruby-overhang:[auto]`, `ruby-overhang:$overhang` |
