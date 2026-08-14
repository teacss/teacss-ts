# `box-shadow`

Replaces the complete box-shadow surface, including every composed outer,
inset, and shadow-outline slot.

See [shadow composition](../composition.md#shadows) before combining this form with related utilities.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `box-shadow:` | arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `box-shadow:[none]`, `box-shadow:[0_6px_18px_#0003]`, `box-shadow:$shadow`, `box-shadow:inherit` |

## Notes

- This is a complete-property escape hatch, not a theme scale. Bare values such
  as `box-shadow:none` and `box-shadow:2x` are unmatched; use
  `box-shadow:[none]` or the composed `shadow:` utilities instead.
