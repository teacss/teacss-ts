# `anchor-name`

Names an element as a CSS anchor so other positioned elements can refer to it. TeaCSS exposes it through the anchor-name: token prefix.

Standard category: [layouts](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `anchor-name:` | named forms `none`, `--anchor`, `--tooltip`; arbitrary CSS `[value]` (e.g. `[--anchor,_--tooltip]`); variable `$name` (e.g. `$anchor`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `anchor-name:none`, `anchor-name:[--anchor,_--tooltip]`, `anchor-name:$anchor` |
