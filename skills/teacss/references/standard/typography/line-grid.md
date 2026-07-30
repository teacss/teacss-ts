# `line-grid`

Defines whether a block creates its own baseline grid or follows the parent grid.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `line-grid:` | named forms `match-parent`, `create`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `line-grid:match-parent`, `line-grid:[create]`, `line-grid:$grid` |

## Notes

- Tier: `experimental`
- Browser gate: CSS Rhythmic Sizing draft feature with limited browser support.
