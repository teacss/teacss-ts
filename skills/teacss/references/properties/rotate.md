# `rotate`

Rotates an element visually around its transform origin without changing the surrounding layout flow.

See [transform composition](../composition.md#transforms) before combining this form with related utilities.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `rotate:` | named forms `none`; numbers such as `0`, `45`, `90`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `rotate:none`, `rotate:[x_45deg]`, `rotate:$rotate` |

## Notes

- The `rotate` property grammar has no unitless zero, so a bare `0` angle (`rotate:0`, `rotate:[x_0]`) is emitted as `0deg`.
