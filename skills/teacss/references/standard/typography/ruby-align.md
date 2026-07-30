# `ruby-align`

Aligns ruby annotations against their base text.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `ruby-align:` | named forms `start`, `center`, `space-between`, `space-around`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `ruby-align:start`, `ruby-align:[center]`, `ruby-align:$align` |
