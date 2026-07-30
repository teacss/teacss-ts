# `rule-overlap`

Chooses whether row-direction or column-direction gap decorations paint on top at intersections.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `rule-overlap:` | named forms `row-over-column`, `column-over-row`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `rule-overlap:row-over-column`, `rule-overlap:column-over-row` |

## Notes

- Tier: `experimental`
- Browser gate: CSS gap decorations are a draft feature with limited browser support.
