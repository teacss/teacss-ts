# `animation-timing-function`

Controls animation timing function, one part of how CSS animations run over time.

See [animations composition](index.md) before combining this form with related utilities.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `animation-timing:` | named forms `linear`, `ease`, `ease-in`, `ease-out`, `ease-in-out`, `step-start`, `step-end`, `accelerate`, `decelerate`, `smooth`, `tooltip`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `animation-timing:linear`, `animation-timing:[cubic-bezier(.2,0,.1,1)]`, `animation-timing:$timing` |
