# `rule-width`

Sets the width used by rule.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `rule-width:`, `rule-column-width:`, `rule-row-width:` | named forms `thin`, `medium`, `thick`; numbers such as `1`, `2`; lengths such as `10px`; percentages such as `10%`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `rule-width:thin`, `rule-width:[1px,_2px]`, `rule-width:$ruleWidth` |

## Notes

- Tier: `experimental`
- Browser gate: CSS gap decorations are a draft feature with limited browser support.
