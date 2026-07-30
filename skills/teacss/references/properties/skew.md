# `skew`

Skews an element visually along one or more axes without changing the surrounding layout flow.

See [transform composition](../composition.md#transforms) before combining this form with related utilities.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `skew:` | numbers such as `3`, `6`, `12`; arbitrary `[value]`; variable `$name` / `$name\|fallback` | `skew:3`, `skew:[12deg_6deg]`, `skew:$skew` |

## Notes

- Rule kind: `composer`
