# `column-wrap`

Controls CSS column-wrap. Use these classes when that property needs to be set directly from markup. TeaCSS exposes it through the column-wrap: token prefix.

Standard category: [publishing](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `column-wrap:` | named forms `auto`, `nowrap`, `wrap`; variable `$name` (e.g. `$wrap`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `column-wrap:auto`, `column-wrap:$wrap`, `column-wrap:nowrap` |

## Notes

- Tier: `experimental`
- Browser gate: CSS Multi-column Layout Level 2 properties have limited browser support.
