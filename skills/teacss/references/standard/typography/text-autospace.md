# `text-autospace`

Controls automatic spacing inserted between ideographs, Latin text, numbers, and punctuation.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `text-autospace:` | named forms `normal`, `auto`, `no-autospace`, `ideograph-alpha`, `ideograph-numeric`, `punctuation`, `insert`, `replace`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `text-autospace:normal`, `text-autospace:[ideograph-alpha_ideograph-numeric_replace]`, `text-autospace:$autospace` |
