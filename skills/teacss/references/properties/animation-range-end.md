# `animation-range-end`

Controls animation range end, one part of how CSS animations run over time.

See [animation composition](../composition.md#animation) before combining this form with related utilities.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `animation-range-end:` | named forms `normal`, `cover`, `contain`, `entry`, `exit`, `entry-crossing`, `exit-crossing`, `scroll`; percentages such as `90%`; lengths such as `10px`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `animation-range-end:normal`, `animation-range-end:[exit_80%]`, `animation-range-end:$rangeEnd` |
