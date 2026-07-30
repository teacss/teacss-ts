# `anchor-name`

Names an element as a CSS anchor so other positioned elements can refer to it.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `anchor-name:` | named forms `none`, `--anchor`, `--tooltip`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `anchor-name:none`, `anchor-name:[--anchor,_--tooltip]`, `anchor-name:$anchor` |
