# `animation-range-start`

Controls animation range start, one part of how CSS animations run over time.

See [animations composition](index.md) before combining this form with related utilities.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `animation-range-start:` | named forms `normal`, `cover`, `contain`, `entry`, `exit`, `entry-crossing`, `exit-crossing`, `scroll`; percentages such as `10%`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `animation-range-start:normal`, `animation-range-start:[entry_20%]`, `animation-range-start:$rangeStart` |
