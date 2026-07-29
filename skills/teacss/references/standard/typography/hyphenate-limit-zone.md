# `hyphenate-limit-zone`

Sets the end-of-line zone where the browser may prefer hyphenation over extra spacing. TeaCSS exposes it through the hyphenate-limit-zone: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `hyphenate-limit-zone:` | numbers such as `0`, `2`; percentages such as `25%`; arbitrary CSS `[value]` (e.g. `[4em]`); variable `$name` (e.g. `$zone`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `hyphenate-limit-zone:0`, `hyphenate-limit-zone:[4em]`, `hyphenate-limit-zone:$zone` |
