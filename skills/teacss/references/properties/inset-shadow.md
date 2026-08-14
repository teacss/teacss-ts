# `inset-shadow`

Adds inset shadow layers inside the element's box.

See [shadow composition](../composition.md#shadows) before combining this form with related utilities.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `inset-shadow:` | theme scale `1x…3x`; named forms `none`, `px`; arbitrary `[value]`; variable `$name` / `$name\|fallback` | `inset-shadow:none`, `inset-shadow:[inset_0_2px_4px_#0003]`, `inset-shadow:$insetShadow` |

## Notes

- `inset-shadow:` controls only the composed inset-shadow slot. It rejects
  CSS-wide keywords; use `box-shadow:<css-wide>` to reset the complete surface.
- Size tokens do not accept `/opacity`. Set opacity through an explicit color,
  for example `inset-shadow:2x inset-shadow-color:black/50`.
