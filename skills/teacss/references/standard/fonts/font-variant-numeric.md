# `font-variant-numeric`

Controls font variant numeric, one part of text face selection or glyph rendering.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `font-variant-numeric:` | named forms `normal`, `ordinal`, `slashed-zero`, `lining-nums`, `oldstyle-nums`, `proportional-nums`, `tabular-nums`, `diagonal-fractions`, `stacked-fractions`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `font-variant-numeric:normal`, `font-variant-numeric:[lining-nums_tabular-nums]`, `font-variant-numeric:$numeric` |
