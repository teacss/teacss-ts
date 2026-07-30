# `translate`

Moves an element visually along one or more axes without changing the surrounding layout flow.

See [transforms composition](index.md) before combining this form with related utilities.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `translate:` | named forms `full`, `none`; numbers such as `1`; fractions such as `1/2`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `translate:full`, `translate:1/2`, `translate:[8px_4px]` |

## Notes

- Rule kind: `mixed`
- Token kinds: `composer`, `direct`
