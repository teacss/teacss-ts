# `shape-inside`

Shapes content inside a block, including fitting content to a round display edge. TeaCSS exposes it through the shape-inside: token prefix.

Standard category: [wrapping](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `shape-inside:` | named forms `auto`, `outside-shape`, `display`, `margin-box`, `border-box`, `padding-box`, `content-box`; arbitrary CSS `[value]` (e.g. `[circle(50%)]`, `[circle(50%)_border-box]`, `[url(mask.png)]`); variable `$name` (e.g. `$shape`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `shape-inside:auto`, `shape-inside:[circle(50%)]`, `shape-inside:$shape` |
