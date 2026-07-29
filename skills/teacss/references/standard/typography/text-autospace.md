# `text-autospace`

Controls automatic spacing inserted between ideographs, Latin text, numbers, and punctuation. TeaCSS exposes it through the text-autospace: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `text-autospace:` | named forms `normal`, `auto`, `no-autospace`, `ideograph-alpha`, `ideograph-numeric`, `punctuation`, `insert`, `replace`; arbitrary CSS `[value]` (e.g. `[ideograph-alpha_ideograph-numeric_replace]`); variable `$name` (e.g. `$autospace`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `text-autospace:normal`, `text-autospace:[ideograph-alpha_ideograph-numeric_replace]`, `text-autospace:$autospace` |
