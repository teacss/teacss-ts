# `animation-range-end`

Controls animation range end, one part of how CSS animations run over time.

See [animations composition](index.md) before combining this form with related utilities.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `animation-range-end:` | named forms `normal`, `cover`, `contain`, `entry`, `exit`, `entry-crossing`, `exit-crossing`, `scroll`; percentages such as `90%`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `animation-range-end:normal`, `animation-range-end:[exit_80%]`, `animation-range-end:$rangeEnd` |
