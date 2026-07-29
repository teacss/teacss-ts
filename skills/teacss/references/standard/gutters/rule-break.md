# `rule-break`

Controls CSS rule-break, column-rule-break, and row-rule-break. Use these classes when that property needs to be set directly from markup. TeaCSS exposes it through the rule-break:, rule-column-break:, and rule-row-break: token prefixes.

Standard category: [gutters](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `rule-break:`, `rule-column-break:`, `rule-row-break:` | named forms `normal`, `none`, `intersection` | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `rule-break:normal`, `rule-break:none`, `rule-break:intersection` |

## Notes

- Tier: `experimental`
- Browser gate: CSS gap decorations are a draft feature with limited browser support.
