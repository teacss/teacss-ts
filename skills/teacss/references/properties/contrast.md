# `contrast`

Applies a contrast filter to the element, changing rendered pixels without changing layout.

See [filter composition](../composition.md#filters) before combining this form with related utilities.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `contrast:` | nonnegative bare CSS numbers, including decimals and exponent notation, use the percentage scale; explicit percentages; arbitrary `[value]` for a native factor; variable `$name` / `$name\|fallback` | `contrast:50`, `contrast:.5`, `contrast:1e2`, `contrast:[0.5]` |
