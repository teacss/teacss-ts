# `rule-inset-start`

Controls CSS rule-inset-start, column-rule-inset-start, and row-rule-inset-start. Use these classes when that property needs to be set directly from markup.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `rule-inset-start:`, `rule-column-inset-start:`, `rule-row-inset-start:` | theme scale `1x`; named forms `overlap-join`; numbers such as `0`, `1`, `2`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `rule-inset-start:0`, `rule-inset-start:[10%]`, `rule-inset-start:$inset` |

## Notes

- Tier: `experimental`
- Browser gate: CSS gap decorations are a draft feature with limited browser support.
