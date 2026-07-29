# `justify-items`

Controls justify items, positioning items or tracks along an alignment axis. TeaCSS exposes it through the justify-items: token prefix.

Standard category: [alignments](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `justify-items:` | named forms `center`, `safe-center`, `start`, `end`, `safe-end`, `normal`, `stretch`; arbitrary CSS `[value]` (e.g. `[legacy_center]`); variable `$name` (e.g. `$alignment`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `justify-items:center`, `justify-items:[legacy_center]`, `justify-items:$alignment` |
