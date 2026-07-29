# `align-self`

Controls align self, positioning items or tracks along an alignment axis. TeaCSS exposes it through the align-self: token prefix.

Standard category: [alignments](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `align-self:` | named forms `auto`, `center`, `safe-center`, `start`, `end`, `safe-end`, `baseline`, `last`, `stretch`; arbitrary CSS `[value]` (e.g. `[self-start]`); variable `$name` (e.g. `$alignment`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `align-self:auto`, `align-self:[self-start]`, `align-self:$alignment` |
