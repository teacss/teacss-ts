# `sepia`

Applies a sepia filter to the element, changing rendered pixels without changing layout.

See [filter composition](../composition.md#filters) before combining this form with related utilities.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `sepia:` | nonnegative bare CSS numbers, including decimals and exponent notation, use the percentage scale; explicit percentages; arbitrary `[value]` for a native factor; variable `$name` / `$name\|fallback` | `sepia:50`, `sepia:.5`, `sepia:1e2`, `sepia:[0.5]` |
