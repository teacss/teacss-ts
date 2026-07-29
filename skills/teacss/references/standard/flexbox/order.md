# `order`

Changes the visual order of a flex or grid item without changing the source order. TeaCSS exposes it through the order: token prefix.

Standard category: [flexbox](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `order:` | named forms `first`, `last`; numbers such as `0`, `1`, `-2`; arbitrary CSS `[value]` (e.g. `[3]`); variable `$name` (e.g. `$order`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `order:first`, `order:[3]`, `order:$order` |
