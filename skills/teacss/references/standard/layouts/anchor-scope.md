# `anchor-scope`

Limits which named anchors are visible to descendants for CSS anchor positioning. TeaCSS exposes it through the anchor-scope: token prefix.

Standard category: [layouts](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `anchor-scope:` | named forms `none`, `all`, `--anchor`; arbitrary CSS `[value]` (e.g. `[--anchor,_--tooltip]`); variable `$name` (e.g. `$scope`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `anchor-scope:none`, `anchor-scope:[--anchor,_--tooltip]`, `anchor-scope:$scope` |
