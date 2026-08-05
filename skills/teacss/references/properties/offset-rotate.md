# `offset-rotate`

Controls how the element rotates while it follows its motion path.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `offset-rotate:` | named forms `auto`, `reverse`; numbers such as `90`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `offset-rotate:auto`, `offset-rotate:[auto_90deg]`, `offset-rotate:reverse` |

## Notes

- The `offset-rotate` grammar has no unitless zero, so a bare `0` angle (`offset-rotate:0`, `offset-rotate:[auto_0]`) is emitted as `0deg`.
