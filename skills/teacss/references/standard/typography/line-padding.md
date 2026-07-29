# `line-padding`

Adds inline padding at the start and end of each formatted text line. TeaCSS exposes it through the line-padding: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `line-padding:` | numbers such as `0`, `2`; lengths such as `0.5em`; arbitrary CSS `[value]` (e.g. `[0.5em]`); variable `$name` (e.g. `$linePadding`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `line-padding:0`, `line-padding:[0.5em]`, `line-padding:$linePadding` |
