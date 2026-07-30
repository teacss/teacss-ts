# `touch-action`

Controls touch action, changing how users can interact with the element.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `touch-action:` | named forms `auto`, `none`, `pan-x`, `pan-y`, `pan-left`, `pan-right`, `pan-up`, `pan-down`, `pinch-zoom`, `manipulation`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `touch-action:auto`, `touch-action:[pan-x_pinch-zoom]`, `touch-action:$touchAction` |
