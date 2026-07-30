# `will-change`

Hints that a property is likely to change soon, letting the browser prepare optimizations carefully.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `will-change:` | named forms `auto`, `scroll-position`, `contents`, `transform`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `will-change:auto`, `will-change:[transform,opacity]`, `will-change:scroll-position` |
