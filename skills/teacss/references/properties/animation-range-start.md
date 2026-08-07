# `animation-range-start`

Controls animation range start, one part of how CSS animations run over time.

See [animation composition](../composition.md#animation) before combining this form with related utilities.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `animation-range-start:` | named forms `normal`, `cover`, `contain`, `entry`, `exit`, `entry-crossing`, `exit-crossing`, `scroll`; percentages such as `10%`; lengths such as `10px`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `animation-range-start:normal`, `animation-range-start:[entry_20%]`, `animation-range-start:$rangeStart` |
