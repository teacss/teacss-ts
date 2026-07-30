# `anchor-scope`

Limits which named anchors are visible to descendants for CSS anchor positioning.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `anchor-scope:` | named forms `none`, `all`, `--anchor`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `anchor-scope:none`, `anchor-scope:[--anchor,_--tooltip]`, `anchor-scope:$scope` |
