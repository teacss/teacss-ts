# `corner-shape`

Changes the curve used inside nonzero border-radius corners, such as bevel, notch, scoop, squircle, or superellipse().

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `corner-shape:`, `corner-t-shape:`, `corner-r-shape:`, `corner-b-shape:`, `corner-l-shape:`, `corner-s-shape:`, `corner-e-shape:`, `corner-u-shape:`, `corner-n-shape:`, `corner-tl-shape:`, `corner-tr-shape:`, `corner-br-shape:`, `corner-bl-shape:`, `corner-ss-shape:`, `corner-se-shape:`, `corner-es-shape:`, `corner-ee-shape:` | named forms `round`, `scoop`, `bevel`, `notch`, `square`, `squircle`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `corner-shape:round`, `corner-shape:[round_scoop]`, `corner-shape:$cornerShape` |

## Notes

- Tier: `experimental`
- Browser gate: CSS Borders Level 4 shape controls have limited browser support.
