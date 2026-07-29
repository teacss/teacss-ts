# `rule-inset-start`

Controls CSS rule-inset-start, column-rule-inset-start, and row-rule-inset-start. Use these classes when that property needs to be set directly from markup. TeaCSS exposes it through the rule-inset-start:, rule-column-inset-start:, and rule-row-inset-start: token prefixes.

Standard category: [gutters](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `rule-inset-start:`, `rule-column-inset-start:`, `rule-row-inset-start:` | theme scale `1x`; named forms `overlap-join`; numbers such as `0`, `1`, `2`; arbitrary CSS `[value]` (e.g. `[10%]`, `[-5px]`, `[2px]`); variable `$name` (e.g. `$inset`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `rule-inset-start:0`, `rule-inset-start:[10%]`, `rule-inset-start:$inset` |

## Notes

- Tier: `experimental`
- Browser gate: CSS gap decorations are a draft feature with limited browser support.
