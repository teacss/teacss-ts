# `string-set`

Captures text into a named string that paged media can reuse in running headers or footers.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `string-set:` | named forms `none`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `string-set:none`, `string-set:[heading_content(text)]`, `string-set:$strings` |
