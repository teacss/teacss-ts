# `view-transition-scope`

Limits the scope that contributes to a View Transition.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `view-transition-scope:` | named forms `none`, `all`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `view-transition-scope:none`, `view-transition-scope:[none]`, `view-transition-scope:$viewTransitionScope` |

## Notes

- Tier: `experimental`
- Browser gate: CSS View Transitions Level 2 scoped transitions have limited browser support.
