# `box-shadow`

Replaces the complete box-shadow surface, including every composed outer,
inset, and shadow-outline slot.

See [shadow composition](../composition.md#shadows) before combining this form with related utilities.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `box-shadow:` | `none`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `box-shadow:none`, `box-shadow:[0_6px_18px_#0003]`, `box-shadow:$shadow`, `box-shadow:inherit` |

## Notes

- `box-shadow:none` emits native `box-shadow: none`, clearing the complete
  composed surface when it wins the cascade. `shadow:none` and
  `inset-shadow:none` clear only their respective slots.
- Theme steps such as `box-shadow:2x` are unmatched; use the composed `shadow:`
  or `inset-shadow:` utilities for theme values.
