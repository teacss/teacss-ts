# `shadow`

Adds a themed or complete outer-shadow layer to TeaCSS's composed box-shadow stack.

See [shadows composition](index.md) before combining this form with related utilities.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `shadow:` | theme scale `1x…6x`; named forms `none`, `px`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `shadow:none`, `shadow:[0_6px_18px_#0003]`, `shadow:$shadow` |

## Notes

- Rule kind: `mixed`
- Token kinds: `composer`, `direct`
