# `skew`

Skews an element visually along one or more axes without changing the surrounding layout flow.

See [transforms composition](index.md) before combining this form with related utilities.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `skew:` | numbers such as `3`, `6`, `12`; arbitrary `[value]`; variable `$name` / `$name\|fallback` | `skew:3`, `skew:[12deg_6deg]`, `skew:$skew` |

## Notes

- Rule kind: `composer`
