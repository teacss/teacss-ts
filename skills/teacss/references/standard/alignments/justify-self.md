# `justify-self`

Controls justify self, positioning items or tracks along an alignment axis. TeaCSS exposes it through the justify-self: token prefix.

Standard category: [alignments](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `justify-self:` | named forms `auto`, `center`, `safe-center`, `start`, `end`, `safe-end`, `stretch`; arbitrary CSS `[value]` (e.g. `[self-start]`); variable `$name` (e.g. `$alignment`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `justify-self:auto`, `justify-self:[self-start]`, `justify-self:$alignment` |
