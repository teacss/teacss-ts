# `animation-composition`

Controls animation composition, one part of how CSS animations run over time.

See [animations composition](index.md) before combining this form with related utilities.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `animation-composition:` | named forms `replace`, `add`, `accumulate`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `animation-composition:replace`, `animation-composition:[replace,_add]`, `animation-composition:$composition` |
