# `transform-box`

Controls transform box, one part of how CSS transforms alter the element's rendered geometry.

See [transform composition](../composition.md#transforms) before combining this form with related utilities.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `transform-box:` | named forms `border-box`, `content-box`, `fill-box`, `stroke-box`, `view-box`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `transform-box:border-box`, `transform-box:[fill-box]`, `transform-box:$transformBox` |
