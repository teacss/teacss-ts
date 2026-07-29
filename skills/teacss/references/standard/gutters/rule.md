# `rule`

Controls CSS rule, column-rule, and row-rule. Use these classes when that property needs to be set directly from markup. TeaCSS exposes it through the rule:, rule-column:, and rule-row: token prefixes.

Standard category: [gutters](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `rule:`, `rule-column:`, `rule-row:` | arbitrary CSS `[value]` (e.g. `[2px_solid_red]`, `[thin_dashed_currentColor]`, `[repeat(2,_1px_solid_red,_3px_dotted_blue)]`); variable `$name` (e.g. `$rule`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `rule:[2px_solid_red]`, `rule:$rule`, `rule:[thin_dashed_currentColor]` |

## Notes

- Tier: `experimental`
- Browser gate: CSS gap decorations are a draft feature with limited browser support.
