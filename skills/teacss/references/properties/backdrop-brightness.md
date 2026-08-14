# `backdrop-brightness`

Applies a brightness backdrop filter to pixels behind the element, useful for glassy overlays and frosted panels.

See [filter composition](../composition.md#filters) before combining this form with related utilities.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `backdrop-brightness:` | nonnegative bare CSS numbers, including decimals and exponent notation, use the percentage scale; explicit percentages; arbitrary `[value]` for a native factor; variable `$name` / `$name\|fallback` | `backdrop-brightness:50`, `backdrop-brightness:.5`, `backdrop-brightness:1e2`, `backdrop-brightness:[0.5]` |
