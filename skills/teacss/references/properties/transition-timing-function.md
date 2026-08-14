# `transition-timing-function`

Controls transition timing function, one part of how property changes animate between states.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `transition-timing:` | named forms `linear`, `ease`, `ease-in`, `ease-out`, `ease-in-out`, `step-start`, `step-end`, `accelerate`, `decelerate`, `smooth`, `tooltip`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `transition-timing:linear`, `transition-timing:[cubic-bezier(.2,0,.1,1)]`, `transition-timing:$timing` |

Bare `transition-*` shortcuts set this property to `ease`. A normal utility
such as `transition-timing:decelerate` is explicit and emits later in the
utilities layer.
