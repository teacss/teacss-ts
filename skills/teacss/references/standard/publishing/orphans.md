# `orphans`

Sets the minimum number of lines that must remain before a page or column break. TeaCSS exposes it through the orphans: token prefix.

Standard category: [publishing](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `orphans:` | numbers such as `1`, `2`, `3`; variable `$name` (e.g. `$lines`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `orphans:1`, `orphans:$lines`, `orphans:2` |
