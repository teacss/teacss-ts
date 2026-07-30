# `view-transition-name`

Names an element for the View Transitions API so old and new states can be matched.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `view-transition-name:` | named forms `none`, `auto`, `match-element`, `header`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `view-transition-name:none`, `view-transition-name:[hero-card]`, `view-transition-name:$viewTransitionName` |

## Notes

- `view-transition-name:auto`: `experimental` — CSS View Transitions Level 2 automatic naming has limited browser support.
