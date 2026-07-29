# `align-content`

Controls align content, positioning items or tracks along an alignment axis. TeaCSS exposes it through the align-content: token prefix.

Standard category: [alignments](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `align-content:` | named forms `center`, `start`, `end`, `normal`, `space-between`, `space-around`, `space-evenly`, `baseline`, `stretch`; arbitrary CSS `[value]` (e.g. `[safe_center]`); variable `$name` (e.g. `$alignment`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `align-content:center`, `align-content:[safe_center]`, `align-content:$alignment` |
