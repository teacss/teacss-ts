# `rule-inset`

Controls CSS rule-inset, column-rule-inset, and row-rule-inset. Use these classes when that property needs to be set directly from markup.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `rule-inset:`, `rule-column-inset:`, `rule-row-inset:` | theme scale `1x`; named forms `overlap-join`; numbers such as `0`, `1`, `2`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `rule-inset:0`, `rule-inset:[2px_4px/6px_8px]`, `rule-inset:[10%]` |

## Notes

- Tier: `experimental`
- Browser gate: CSS gap decorations are a draft feature with limited browser support.
