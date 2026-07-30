# `text-decoration-skip-self`

Controls which decoration lines propagated from an ancestor should skip the target element.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `decoration-skip-self:` | named forms `auto`, `skip-all`, `skip-underline`, `skip-overline`, `skip-line-through`, `no-skip`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `decoration-skip-self:auto`, `decoration-skip-self:[skip-underline_skip-overline]`, `decoration-skip-self:$skip` |

## Notes

- Tier: `experimental`
- Browser gate: CSS Text Decoration Level 4 properties have limited browser support.
