# `justify-content`

Controls justify content, positioning items or tracks along an alignment axis. TeaCSS exposes it through the justify-content: token prefix.

Standard category: [alignments](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `justify-content:` | named forms `center`, `safe-center`, `start`, `end`, `safe-end`, `normal`, `space-between`, `space-around`, `space-evenly`, `stretch`; arbitrary CSS `[value]` (e.g. `[safe_start]`); variable `$name` (e.g. `$alignment`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `justify-content:center`, `justify-content:[safe_start]`, `justify-content:$alignment` |
