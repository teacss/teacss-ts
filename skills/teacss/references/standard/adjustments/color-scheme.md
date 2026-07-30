# `color-scheme`

Advertises which color schemes this subtree supports for native UI and form controls.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `color-scheme:` | named forms `normal`, `dark`, `light`, `light-dark`, `dark-light`, `only-dark`, `only-light`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `color-scheme:normal`, `color-scheme:[light_dark_only]`, `color-scheme:$colorScheme` |
