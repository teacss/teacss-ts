# `place-content`

Controls place content, positioning items or tracks along an alignment axis. TeaCSS exposes it through the place-content: token prefix.

Standard category: [alignments](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `place-content:` | named forms `center`, `safe-center`, `start`, `end`, `safe-end`, `space-between`, `space-around`, `space-evenly`, `stretch`; arbitrary CSS `[value]` (e.g. `[center_space-between]`); variable `$name` (e.g. `$alignment`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `place-content:center`, `place-content:[center_space-between]`, `place-content:$alignment` |
