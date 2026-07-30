# `inset-shadow`

Adds inset shadow layers inside the element's box.

See [shadows composition](index.md) before combining this form with related utilities.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `inset-shadow:` | theme scale `1x…3x`; named forms `none`, `px`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `inset-shadow:none`, `inset-shadow:[inset_0_2px_4px_#0003]`, `inset-shadow:$insetShadow` |

## Notes

- Rule kind: `mixed`
- Token kinds: `composer`, `direct`
