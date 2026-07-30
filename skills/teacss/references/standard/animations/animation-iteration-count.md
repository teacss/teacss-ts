# `animation-iteration-count`

Controls animation iteration count, one part of how CSS animations run over time.

See [animations composition](index.md) before combining this form with related utilities.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `animation-iteration:` | named forms `infinite`; numbers such as `0`, `1`, `2`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `animation-iteration:infinite`, `animation-iteration:[2,_infinite]`, `animation-iteration:$iterations` |
