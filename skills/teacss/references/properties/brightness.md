# `brightness`

Applies a brightness filter to the element, changing rendered pixels without changing layout.

See [filter composition](../composition.md#filters) before combining this form with related utilities.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `brightness:` | nonnegative bare CSS numbers, including decimals and exponent notation, use the percentage scale; explicit percentages; arbitrary `[value]` for a native factor; variable `$name` / `$name\|fallback` | `brightness:50`, `brightness:.5`, `brightness:1e2`, `brightness:[0.5]` |
