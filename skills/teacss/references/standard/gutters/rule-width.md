# `rule-width`

Sets the width used by rule. TeaCSS exposes it through the rule-width:, rule-column-width:, and rule-row-width: token prefixes.

Standard category: [gutters](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `rule-width:`, `rule-column-width:`, `rule-row-width:` | named forms `thin`, `medium`, `thick`; numbers such as `1`, `2`; arbitrary CSS `[value]` (e.g. `[1px,_2px]`, `[repeat(2,_1px,_3px)]`); variable `$name` (e.g. `$ruleWidth`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `rule-width:thin`, `rule-width:[1px,_2px]`, `rule-width:$ruleWidth` |

## Notes

- Tier: `experimental`
- Browser gate: CSS gap decorations are a draft feature with limited browser support.
