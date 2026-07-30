# `contain-intrinsic-width`

Provides fallback intrinsic width information while contained content is skipped.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `contain-intrinsic-w:` | theme scale `4x`; container scale `1c`; named forms `none`; lengths such as `300px`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `contain-intrinsic-w:none`, `contain-intrinsic-w:[auto_300px]`, `contain-intrinsic-w:1c` |
