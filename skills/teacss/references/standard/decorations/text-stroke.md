# `text-stroke`

Controls text stroke, one part of inline text layout, decoration, or rendering.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `text-stroke:` | arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `text-stroke:[1px_currentColor]`, `text-stroke:$value`, `text-stroke:[2px_red]` |

## Notes

- Tier: `advanced`
- Rule kind: `shorthand`
- Browser gate: Non-standard WebKit-prefixed shorthand; confirm browser support before production use.
