# `rule-inset-end`

Controls CSS rule-inset-end, column-rule-inset-end, and row-rule-inset-end. Use these classes when that property needs to be set directly from markup.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `rule-inset-end:`, `rule-column-inset-end:`, `rule-row-inset-end:` | theme scale `1x`; named forms `overlap-join`; numbers such as `0`, `1`, `2`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `rule-inset-end:0`, `rule-inset-end:[10%]`, `rule-inset-end:$inset` |

## Notes

- Tier: `experimental`
- Browser gate: CSS gap decorations are a draft feature with limited browser support.
