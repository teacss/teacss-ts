# `rule-color`

Sets the color used by rule.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `rule-color:`, `rule-column-color:`, `rule-row-color:` | palette `<family>-<step>` ([families and roles](../../palette.md)); palette opacity `<family>-<step>/<opacity>` (e.g. `red-500/50`); named forms `transparent`, `current`, `black`, `white`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `rule-color:gray-100`, `rule-color:red-500/50`, `rule-color:[#abc]` |

## Notes

- Tier: `experimental`
- Browser gate: CSS gap decorations are a draft feature with limited browser support.
