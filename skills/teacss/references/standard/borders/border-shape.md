# `border-shape`

Replaces the normal rectangular border path with one or two CSS basic shapes. It is separate from border-radius and corner-shape.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `border-shape:` | named forms `none`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `border-shape:none`, `border-shape:[circle(50%)]`, `border-shape:$borderShape` |

## Notes

- Tier: `experimental`
- Browser gate: CSS Borders Level 4 shape controls have limited browser support.
