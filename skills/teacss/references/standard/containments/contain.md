# `contain`

Limits how much the element's layout, paint, size, and style work can affect the rest of the page.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `contain:` | named forms `none`, `strict`, `content`, `size`, `inline-size`, `layout`, `style`, `paint`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `contain:none`, `contain:strict`, `contain:content` |
