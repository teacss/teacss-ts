# `writing-mode`

Controls whether text and layout flow horizontally or vertically.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `writing-mode:` | named forms `horizontal-tb`, `vertical-rl`, `vertical-lr`, `sideways-rl`, `sideways-lr`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `writing-mode:horizontal-tb`, `writing-mode:[vertical-rl]`, `writing-mode:$writingMode` |
