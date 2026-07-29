# `wrap-flow`

Turns a block-level element into an exclusion that inline content can flow around. TeaCSS exposes it through the wrap-flow: token prefix.

Standard category: [wrapping](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `wrap-flow:` | named forms `auto`, `both`, `start`, `end`, `minimum`, `maximum`, `clear`; arbitrary CSS `[value]` (e.g. `[both]`); variable `$name` (e.g. `$flow`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `wrap-flow:auto`, `wrap-flow:[both]`, `wrap-flow:$flow` |
