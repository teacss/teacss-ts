# `font-feature-settings`

Controls font feature settings, one part of text face selection or glyph rendering.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `font-feature:` | named forms `normal`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `font-feature:normal`, `font-feature:["liga"_1]`, `font-feature:$features` |
