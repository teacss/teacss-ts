# `shadow`

Adds a themed or complete outer-shadow layer to TeaCSS's composed box-shadow stack.

See [shadow composition](../composition.md#shadows) before combining this form with related utilities.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `shadow:` | theme scale `1x…6x`; named forms `none`, `px`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `shadow:none`, `shadow:[0_6px_18px_#0003]`, `shadow:$shadow` |

## Notes

- Rule kind: `mixed`
- Token kinds: `composer`, `direct`
