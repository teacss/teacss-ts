# `transition-timing-function`

Controls transition timing function, one part of how property changes animate between states.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `transition-timing:` | named forms `linear`, `ease`, `ease-in`, `ease-out`, `ease-in-out`, `step-start`, `step-end`, `accelerate`, `decelerate`, `smooth`, `tooltip`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `transition-timing:linear`, `transition-timing:[cubic-bezier(.2,0,.1,1)]`, `transition-timing:$timing` |
