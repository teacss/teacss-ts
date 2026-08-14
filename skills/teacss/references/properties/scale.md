# `scale`

Scales an element visually along one or more axes without changing the surrounding layout flow.

See [transform composition](../composition.md#transforms) before combining this form with related utilities.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `scale:` | named forms `none`; numbers such as `50`, `100`, `150`; percentages such as `10%`; fractions such as `1/2`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `scale:none`, `scale:[1.25]`, `scale:$scale` |

## Notes

- `scale:` always writes the complete native `scale` property. Use `scale-x:`,
  `scale-y:`, and `scale-z:` when independently composable axis slots are
  required.
