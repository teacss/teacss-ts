# `rule-inset-end`

Controls CSS rule-inset-end, column-rule-inset-end, and row-rule-inset-end. Use these classes when that property needs to be set directly from markup. TeaCSS exposes it through the rule-inset-end:, rule-column-inset-end:, and rule-row-inset-end: token prefixes.

Standard category: [gutters](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `rule-inset-end:`, `rule-column-inset-end:`, `rule-row-inset-end:` | theme scale `1x`; named forms `overlap-join`; numbers such as `0`, `1`, `2`; arbitrary CSS `[value]` (e.g. `[10%]`, `[-5px]`, `[2px]`); variable `$name` (e.g. `$inset`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `rule-inset-end:0`, `rule-inset-end:[10%]`, `rule-inset-end:$inset` |

## Notes

- Tier: `experimental`
- Browser gate: CSS gap decorations are a draft feature with limited browser support.
