# `text-decoration-skip-box`

Controls how a decoration line propagated from an ancestor crosses the target element's margin, border, padding, and content boxes.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `decoration-skip-box:` | named forms `none`, `all`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `decoration-skip-box:none`, `decoration-skip-box:[all]`, `decoration-skip-box:$skip` |

## Notes

- Tier: `experimental`
- Browser gate: CSS Text Decoration Level 4 properties have limited browser support.
