# `scale`

Scales an element visually along one or more axes without changing the surrounding layout flow.

See [transforms composition](index.md) before combining this form with related utilities.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `scale:` | named forms `none`; numbers such as `50`, `100`, `150`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `scale:none`, `scale:[1.25]`, `scale:$scale` |

## Notes

- Rule kind: `mixed`
- Token kinds: `direct`, `composer`
