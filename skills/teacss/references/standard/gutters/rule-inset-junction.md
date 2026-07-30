# `rule-inset-junction`

Controls CSS rule-inset-junction, column-rule-inset-junction, and row-rule-inset-junction. Use these classes when that property needs to be set directly from markup.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `rule-inset-junction:`, `rule-column-inset-junction:`, `rule-row-inset-junction:` | theme scale `1x`; named forms `overlap-join`; numbers such as `0`, `1`, `2`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `rule-inset-junction:0`, `rule-inset-junction:[10%]`, `rule-inset-junction:$inset` |

## Notes

- Tier: `experimental`
- Browser gate: CSS gap decorations are a draft feature with limited browser support.
