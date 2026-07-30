# `line-snap`

Controls whether line boxes snap their baselines or containment edges to a line grid.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `line-snap:` | named forms `none`, `baseline`, `contain`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `line-snap:none`, `line-snap:[baseline]`, `line-snap:$snap` |

## Notes

- Tier: `experimental`
- Browser gate: CSS Rhythmic Sizing draft feature with limited browser support.
