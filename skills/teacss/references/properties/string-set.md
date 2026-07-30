# `string-set`

Captures text into a named string that paged media can reuse in running headers or footers.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `string-set:` | named forms `none`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `string-set:none`, `string-set:[heading_content(text)]`, `string-set:$strings` |
