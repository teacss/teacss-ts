# `text-spacing`

Sets the CSS Text spacing shorthand for trimming and automatic inter-script spacing. TeaCSS exposes it through the text-spacing: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `text-spacing:` | named forms `none`, `auto`, `normal`, `space-all`, `space-first`, `trim-start`, `trim-both`, `trim-all`, `no-autospace`, `ideograph-alpha`, `ideograph-numeric`, `punctuation`, `insert`, `replace`; arbitrary CSS `[value]` (e.g. `[trim-both_ideograph-alpha]`); variable `$name` (e.g. `$spacing`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `text-spacing:none`, `text-spacing:[trim-both_ideograph-alpha]`, `text-spacing:$spacing` |
