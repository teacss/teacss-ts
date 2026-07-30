# `font-palette`

Selects which palette a color font should use, including named palettes and palette mixes.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `font-palette:` | named forms `normal`, `light`, `dark`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `font-palette:normal`, `font-palette:[--brand]`, `font-palette:$palette` |
