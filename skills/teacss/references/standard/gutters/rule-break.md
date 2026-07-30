# `rule-break`

Controls CSS rule-break, column-rule-break, and row-rule-break. Use these classes when that property needs to be set directly from markup.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `rule-break:`, `rule-column-break:`, `rule-row-break:` | named forms `normal`, `none`, `intersection`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `rule-break:normal`, `rule-break:none`, `rule-break:intersection` |

## Notes

- Tier: `experimental`
- Browser gate: CSS gap decorations are a draft feature with limited browser support.
