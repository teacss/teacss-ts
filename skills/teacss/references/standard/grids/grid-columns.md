# `grid-columns`

Controls grid columns, one part of CSS Grid track sizing or item placement.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `grid-columns:` | named forms `none`, `subgrid`, `stretch`; numbers such as `1`, `2`, `3`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `grid-columns:none`, `grid-columns:[1fr_2fr]`, `grid-columns:$tracks` |
