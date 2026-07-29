# `text-group-align`

Aligns groups of text, useful for layout-sensitive inline typography. TeaCSS exposes it through the text-group-align: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `text-group-align:` | named forms `none`, `start`, `end`, `left`, `right`, `center`; arbitrary CSS `[value]` (e.g. `[end]`); variable `$name` (e.g. `$groupAlign`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `text-group-align:none`, `text-group-align:[end]`, `text-group-align:$groupAlign` |

## Notes

- Tier: `experimental`
- Browser gate: CSS Text Level 4 draft feature with limited browser support.
