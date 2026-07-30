# `zoom`

Controls zoom, one part of how CSS transforms alter the element's rendered geometry.

See [transform composition](../composition.md#transforms) before combining this form with related utilities.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `zoom:` | numbers such as `0.5`, `1`, `1.5`; percentages such as `50%`, `100%`, `150%`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `zoom:0.5`, `zoom:[calc(1_+_0.25)]`, `zoom:$zoom` |
