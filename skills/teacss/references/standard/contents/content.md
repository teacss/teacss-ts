# `content`

Sets generated content for pseudo-elements, such as labels, icons, or quoted strings.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `content:` | named forms `normal`, `none`, `open-quote`, `close-quote`, `no-open-quote`, `no-close-quote`, `empty`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `content:normal`, `content:[attr(data-label)]`, `content:$content` |
