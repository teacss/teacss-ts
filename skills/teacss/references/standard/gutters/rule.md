# `rule`

Controls CSS rule, column-rule, and row-rule. Use these classes when that property needs to be set directly from markup.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `rule:`, `rule-column:`, `rule-row:` | arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `rule:[2px_solid_red]`, `rule:$rule`, `rule:[thin_dashed_currentColor]` |

## Notes

- Tier: `experimental`
- Browser gate: CSS gap decorations are a draft feature with limited browser support.
