# `place-self`

Controls place self, positioning items or tracks along an alignment axis. TeaCSS exposes it through the place-self: token prefix.

Standard category: [alignments](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `place-self:` | named forms `auto`, `center`, `safe-center`, `start`, `end`, `safe-end`, `stretch`; arbitrary CSS `[value]` (e.g. `[auto_center]`); variable `$name` (e.g. `$alignment`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `place-self:auto`, `place-self:[auto_center]`, `place-self:$alignment` |
