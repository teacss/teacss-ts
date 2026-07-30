# `border-shape`

Replaces the normal rectangular border path with one or two CSS basic shapes. It is separate from border-radius and corner-shape.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `border-shape:` | named forms `none`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `border-shape:none`, `border-shape:[circle(50%)]`, `border-shape:$borderShape` |

## Notes

- Tier: `experimental`
- Browser gate: CSS Borders Level 4 shape controls have limited browser support.
