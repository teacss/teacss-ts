# `rule-style`

Sets the visual style used by rule.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `rule-style:`, `rule-column-style:`, `rule-row-style:` | named forms `solid`, `dashed`, `dotted`, `double`, `groove`, `ridge`, `inset`, `outset`, `hidden`, `none`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `rule-style:solid`, `rule-style:[solid,_dashed]`, `rule-style:$ruleStyle` |

## Notes

- Tier: `experimental`
- Browser gate: CSS gap decorations are a draft feature with limited browser support.
