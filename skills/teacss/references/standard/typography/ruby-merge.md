# `ruby-merge`

Controls whether adjacent ruby annotations stay separate or merge across bases.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `ruby-merge:` | named forms `separate`, `merge`, `auto`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `ruby-merge:separate`, `ruby-merge:[merge]`, `ruby-merge:$merge` |
