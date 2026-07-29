# `rule-overlap`

Chooses whether row-direction or column-direction gap decorations paint on top at intersections. TeaCSS exposes it through the rule-overlap: token prefix.

Standard category: [gutters](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `rule-overlap:` | named forms `row-over-column`, `column-over-row` | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `rule-overlap:row-over-column`, `rule-overlap:column-over-row` |

## Notes

- Tier: `experimental`
- Browser gate: CSS gap decorations are a draft feature with limited browser support.
