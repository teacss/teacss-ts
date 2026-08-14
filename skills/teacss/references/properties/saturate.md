# `saturate`

Applies a saturate filter to the element, changing rendered pixels without changing layout.

See [filter composition](../composition.md#filters) before combining this form with related utilities.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `saturate:` | nonnegative bare CSS numbers, including decimals and exponent notation, use the percentage scale; explicit percentages; arbitrary `[value]` for a native factor; variable `$name` / `$name\|fallback` | `saturate:50`, `saturate:.5`, `saturate:1e2`, `saturate:[0.5]` |
