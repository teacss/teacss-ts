# `grayscale`

Applies a grayscale filter to the element, changing rendered pixels without changing layout.

See [filter composition](../composition.md#filters) before combining this form with related utilities.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `grayscale:` | nonnegative bare CSS numbers, including decimals and exponent notation, use the percentage scale; explicit percentages; arbitrary `[value]` for a native factor; variable `$name` / `$name\|fallback` | `grayscale:50`, `grayscale:.5`, `grayscale:1e2`, `grayscale:[0.5]` |
