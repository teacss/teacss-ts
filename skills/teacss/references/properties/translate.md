# `translate`

Moves an element visually along one or more axes without changing the surrounding layout flow.

See [transform composition](../composition.md#transforms) before combining this form with related utilities.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `translate:` | named forms `none`; numbers such as `1`; fractions such as `1/2`; lengths such as `10px`; percentages such as `10%`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `translate:none`, `translate:1/2`, `translate:[8px_4px]` |

## Notes

- `translate:` always writes the complete native `translate` property. Use
  `translate-x:`, `translate-y:`, and `translate-z:` when independently
  composable axis slots are required.
