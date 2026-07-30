# `font-variant-ligatures`

Controls font variant ligatures, one part of text face selection or glyph rendering.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `font-variant-ligatures:` | named forms `normal`, `none`, `common-ligatures`, `no-common-ligatures`, `discretionary-ligatures`, `no-discretionary-ligatures`, `historical-ligatures`, `no-historical-ligatures`, `contextual`, `no-contextual`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `font-variant-ligatures:normal`, `font-variant-ligatures:[common-ligatures_no-contextual]`, `font-variant-ligatures:$ligatures` |
