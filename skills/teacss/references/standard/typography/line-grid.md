# `line-grid`

Defines whether a block creates its own baseline grid or follows the parent grid. TeaCSS exposes it through the line-grid: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `line-grid:` | named forms `match-parent`, `create`; arbitrary CSS `[value]` (e.g. `[create]`); variable `$name` (e.g. `$grid`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `line-grid:match-parent`, `line-grid:[create]`, `line-grid:$grid` |

## Notes

- Tier: `experimental`
- Browser gate: CSS Rhythmic Sizing draft feature with limited browser support.
