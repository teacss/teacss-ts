# `line-clamp`

Limits text to a fixed number of lines and clips the overflow.

See [overflows composition](index.md) before combining this form with related utilities.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `line-clamp:` | numbers such as `1`, `2`, `3`; variable `$name` / `$name\|fallback` | `line-clamp:1`, `line-clamp:2`, `line-clamp:3` |

## Notes

- Tier: `advanced`
- Rule kind: `composite`
- Browser gate: Uses the legacy WebKit clamp composite utility; it is not the standard line-clamp shorthand.
