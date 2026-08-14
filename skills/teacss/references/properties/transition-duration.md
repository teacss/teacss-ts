# `transition-duration`

Controls transition duration, one part of how property changes animate between states.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `transition-duration:` | numbers such as `0`, `75`, `100`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `transition-duration:0`, `transition-duration:[250ms]`, `transition-duration:$duration` |

Bare `transition-*` shortcuts set this property to `150ms`. A normal utility
such as `transition-duration:300` is explicit and emits later in the utilities
layer.
