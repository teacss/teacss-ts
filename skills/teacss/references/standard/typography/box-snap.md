# `box-snap`

Controls how block boxes align to a baseline grid.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `box-snap:` | named forms `none`, `block-start`, `block-end`, `center`, `baseline`, `last-baseline`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `box-snap:none`, `box-snap:[baseline]`, `box-snap:$snap` |

## Notes

- Tier: `experimental`
- Browser gate: CSS Rhythmic Sizing draft feature with limited browser support.
