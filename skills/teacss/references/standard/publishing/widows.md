# `widows`

Sets the minimum number of lines that must remain after a page or column break. TeaCSS exposes it through the widows: token prefix.

Standard category: [publishing](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `widows:` | numbers such as `1`, `2`, `3`; variable `$name` (e.g. `$lines`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `widows:1`, `widows:$lines`, `widows:2` |
